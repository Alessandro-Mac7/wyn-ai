// Loads the research files in data/registry/ into the wine registry.
//
//   node scripts/registry-load.mjs                      check every file, write nothing
//   node --env-file=.env.local scripts/registry-load.mjs --write --model <model id>
//
// Denominations: data/registry/denominations/*.json (arrays).
// Producers:     data/registry/producers/**/*.json (one sheet each, see lib/registry/sheet.ts).
// A sheet with errors is skipped whole. Labels a person has verified are never overwritten.
// Needs Node 24+ and, to write, NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { canonicalKey, checkSheet } from '../lib/registry/sheet.ts'

const root = fileURLToPath(new URL('../data/registry/', import.meta.url))
const args = process.argv.slice(2)
const write = args.includes('--write')
const model = args[args.indexOf('--model') + 1]

const jsonFiles = (dir) =>
  !existsSync(dir)
    ? []
    : readdirSync(dir, { withFileTypes: true, recursive: true })
        .filter((e) => e.isFile() && e.name.endsWith('.json'))
        .map((e) => join(e.parentPath, e.name))
        .sort()
const read = (file) => JSON.parse(readFileSync(file, 'utf8'))

const denominations = jsonFiles(join(root, 'denominations')).flatMap(read)
const sheets = jsonFiles(join(root, 'producers')).map((file) => ({ file: relative(root, file), sheet: read(file) }))

// ---------- check ----------
const slugs = new Set(denominations.map((d) => d.slug))
let errors = 0
let warnings = 0
const loadable = []
for (const { file, sheet } of sheets) {
  const issues = checkSheet(sheet, slugs)
  for (const issue of issues) console.log(`${issue.level.padEnd(7)} ${file} · ${issue.where}: ${issue.message}`)
  const failed = issues.some((i) => i.level === 'error')
  errors += issues.filter((i) => i.level === 'error').length
  warnings += issues.length - issues.filter((i) => i.level === 'error').length
  if (!failed) loadable.push(sheet)
}
const labelCount = loadable.reduce((n, s) => n + s.labels.length, 0)
console.log(
  `\n${denominations.length} denominations, ${sheets.length} producer sheets: ` +
    `${loadable.length} loadable (${labelCount} labels), ${errors} errors, ${warnings} warnings`
)
if (!write) process.exit(errors ? 1 : 0)

// ---------- write ----------
if (!model) throw new Error('--write needs --model <id of the model that deduced the profiles>')
const { createClient } = await import('@supabase/supabase-js')
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
})
const must = async (query, what) => {
  const { data, error } = await query
  if (error) throw new Error(`${what}: ${error.message}`)
  return data
}
const now = new Date().toISOString()

const savedDenominations = await must(
  db
    .from('denominations')
    .upsert(
      denominations.map(({ confidence_note, allowed_grapes, ...d }) => ({ ...d, allowed_grapes: allowed_grapes ?? null })),
      { onConflict: 'slug' }
    )
    .select('id, slug'),
  'denominations'
)
const denominationId = new Map(savedDenominations.map((d) => [d.slug, d.id]))

const sourceRows = (entity_type, entity_id, sources) =>
  Object.entries(sources).map(([field, source]) => ({
    entity_type,
    entity_id,
    field,
    source_type: typeof source === 'string' ? 'producer_sheet' : source.type,
    source_url: typeof source === 'string' ? source : (source.url ?? null),
    retrieved_at: now,
  }))
const saveSources = (rows) =>
  rows.length === 0
    ? null
    : must(db.from('field_sources').upsert(rows, { onConflict: 'entity_type,entity_id,field' }), 'field_sources')

let written = 0
let keptVerified = 0
for (const sheet of loadable) {
  const [producer] = await must(
    db.from('producers').upsert({ region: 'Calabria', ...sheet.producer }, { onConflict: 'slug' }).select('id, slug'),
    `producer ${sheet.producer.slug}`
  )
  await saveSources(sourceRows('producer', producer.id, sheet.producer_sources ?? {}))

  for (const { denomination, sources, profile, aromas = [], vintages = [], ...facts } of sheet.labels) {
    const canonical_key = canonicalKey(producer.slug, facts.name)
    const existing = await must(
      db.from('wine_labels').select('id, status').eq('canonical_key', canonical_key).maybeSingle(),
      canonical_key
    )
    if (existing?.status === 'verified') {
      keptVerified++
      continue
    }
    const [label] = await must(
      db
        .from('wine_labels')
        .upsert(
          {
            ...facts,
            canonical_key,
            producer_id: producer.id,
            denomination_id: denomination ? denominationId.get(denomination) : null,
            status: profile ? 'enriched' : 'draft',
          },
          { onConflict: 'canonical_key' }
        )
        .select('id'),
      canonical_key
    )
    await saveSources(sourceRows('label', label.id, sources ?? {}))

    if (profile) {
      // The profile is a deduction: its origin is the model named on the row itself.
      await must(
        db.from('wine_profiles').upsert({ ...profile, label_id: label.id, generated_by: model, generated_at: now }),
        `profile ${canonical_key}`
      )
    }
    await must(db.from('wine_aromas').delete().eq('label_id', label.id), `aromas ${canonical_key}`)
    if (aromas.length > 0) {
      await must(
        db.from('wine_aromas').insert(aromas.map((a, position) => ({ ...a, label_id: label.id, position }))),
        `aromas ${canonical_key}`
      )
    }
    if (vintages.length > 0) {
      await must(
        db.from('wine_vintages').upsert(
          vintages.map((v) => ({ ...v, label_id: label.id })),
          { onConflict: 'label_id,year' }
        ),
        `vintages ${canonical_key}`
      )
    }
    written++
  }
}
console.log(`written: ${savedDenominations.length} denominations, ${loadable.length} producers, ${written} labels` +
  (keptVerified ? `; ${keptVerified} verified labels left untouched` : ''))
