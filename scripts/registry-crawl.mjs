// Downloads the wine pages and technical sheets of producers' own websites
// into data/registry/cache/<slug>/, as plain text, so they can be read later
// without going back to the site. No model is involved.
//
//   node scripts/registry-crawl.mjs                  every producer without a sheet
//   node scripts/registry-crawl.mjs --only a,b       these producers, again
//   node scripts/registry-crawl.mjs --limit 10       stop after ten producers
//   node scripts/registry-crawl.mjs --status         what is downloaded and still without a sheet
//
// Next to the raw text it writes digest.md: only the documents that talk about
// wine, without the menus and footers every page repeats. That is the file a
// person or a model reads to compile the producer's sheet.
//
// One request per second per site, a robots.txt that closes the site is obeyed.

import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { promisify } from 'node:util'

const run = promisify(execFile)
const ROOT = new URL('..', import.meta.url).pathname
const WORKLIST = join(ROOT, 'data/registry/calabria-producers.json')
const SHEETS = join(ROOT, 'data/registry/producers/calabria')
const CACHE = join(ROOT, 'data/registry/cache')

/** Producers whose site gave nothing to compile: slug -> reason. Not downloaded again. */
const SKIPPED = join(ROOT, 'data/registry/skipped.json')

const MAX_PAGES = 80
const MAX_PDFS = 40
const MAX_BYTES = 12 * 1024 * 1024
const PAUSE_MS = 1000
const TIMEOUT_MS = 20000
/** A digest longer than this is cut: about 15,000 tokens. */
const MAX_DIGEST = 60000
const MAX_DOCUMENT = 4000
const AGENT = 'Mozilla/5.0 (compatible; wine-registry-research)'

/** Links worth following first: they tend to lead to the wines. */
const WINE_LINK = /vin[io]|wine|prodott|product|shop|etichett|catalog|collezion|linea|rosso|bianco|rosat|spumant|passit|scheda|cantina|azienda|chi-siamo|about|storia/i
/** Links that never hold wine facts. */
const SKIP_LINK = /\.(jpe?g|png|gif|webp|svg|css|js|ico|zip|mp4|woff2?)(\?|$)|\/(cart|carrello|checkout|account|login|wp-json|wp-admin|feed|tag|author|privacy|cookie)\b|[?&](add-to-cart|orderby|filter|lang)=/i

const args = process.argv.slice(2)
const flag = (name) => {
  const at = args.indexOf(`--${name}`)
  return at === -1 ? null : args[at + 1] ?? ''
}
const only = flag('only')?.split(',').filter(Boolean)
const limit = Number(flag('limit')) || Infinity

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function get(url) {
  try {
    const response = await fetch(url, { headers: { 'User-Agent': AGENT, 'Accept-Language': 'it,en;q=0.5' }, redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT_MS) })
    if (!response.ok) throw new Error(`status ${response.status}`)
    const bytes = Buffer.from(await response.arrayBuffer())
    if (bytes.length > MAX_BYTES) throw new Error('too large')
    return { bytes, type: response.headers.get('content-type') ?? '', url: response.url }
  } catch (error) {
    if (error.message !== 'fetch failed') throw error
    return getWithCurl(url)
  }
}

/** Some old servers refuse Node's connection and accept curl's: same request, second way. */
async function getWithCurl(url) {
  const { stdout } = await run(
    'curl',
    ['-sSL', '--http1.1', '--fail', '--max-time', String(TIMEOUT_MS / 1000), '--max-filesize', String(MAX_BYTES), '-A', AGENT, '-w', '\n%{content_type}\n%{url_effective}', '--', url],
    { encoding: 'buffer', maxBuffer: MAX_BYTES + 4096 }
  )
  const tail = stdout.lastIndexOf('\n', stdout.lastIndexOf('\n') - 1)
  const [type, finalUrl] = stdout.subarray(tail + 1).toString('utf8').split('\n')
  return { bytes: stdout.subarray(0, tail), type, url: finalUrl }
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', egrave: 'è', eacute: 'é', agrave: 'à', igrave: 'ì', ograve: 'ò', ugrave: 'ù', deg: '°', euro: '€', rsquo: '’', lsquo: '‘', ndash: '–', mdash: '—', hellip: '…' }

function decode(text) {
  return text
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name.toLowerCase()] ?? whole)
}

/** The readable text of a page: no scripts, menus or footers, one block per line. */
export function htmlToText(html) {
  const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '').trim()
  const body = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg|nav|footer|form|iframe|select)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr|\/td|\/th|\/dt|\/dd|\/section)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
  const text = decode(body)
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
  return { title, text }
}

function links(html, base) {
  const found = new Set()
  for (const match of html.matchAll(/href\s*=\s*["']([^"'#]+)["']/gi)) {
    try {
      const url = new URL(decode(match[1]), base)
      url.hash = ''
      if (url.protocol.startsWith('http')) found.add(url.href)
    } catch {
      // not a link
    }
  }
  return [...found]
}

const host = (url) => new URL(url).hostname.replace(/^www\./, '')

async function closedByRobots(site) {
  try {
    const { bytes } = await get(new URL('/robots.txt', site).href)
    const rules = bytes.toString('utf8').split(/\n\s*\n/).find((block) => /user-agent:\s*\*/i.test(block)) ?? ''
    return /^disallow:\s*\/\s*$/im.test(rules)
  } catch {
    return false
  }
}

async function pdfText(bytes, folder, index) {
  const file = join(folder, `sheet-${index}.pdf`)
  writeFileSync(file, bytes)
  try {
    const { stdout } = await run('pdftotext', ['-layout', '-enc', 'UTF-8', file, '-'], { maxBuffer: MAX_BYTES })
    return stdout.split('\n').map((line) => line.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n')
  } catch {
    return ''
  } finally {
    rmSync(file, { force: true })
  }
}

const WINE_WORDS = /vitign|uve\b|uvaggio|affinament|vinificazion|gradazion|alcol|denominazion|d\.?o\.?c|i\.?g\.?[tp]|vendemmia|abbinament|temperatura di servizio/gi
const ABOUT_PAGE = /storia|chi-siamo|about|azienda|cantina|famiglia|tenuta|contatt/i
const OTHER_LANGUAGE = /\/(en|de|fr|es|zh|ja|ru)(\/|$)/i

/**
 * The part of a site worth reading to compile a sheet: wine pages and
 * technical sheets first, then the pages about the estate. Lines that most
 * pages share (menus, cart, footer) are dropped.
 */
export function digest(documents) {
  const pages = documents.filter((doc) => doc.kind === 'page' && !OTHER_LANGUAGE.test(new URL(doc.url).pathname))
  const repeats = new Map()
  for (const page of pages) for (const line of new Set(page.text.split('\n'))) repeats.set(line, (repeats.get(line) ?? 0) + 1)
  const shared = (line) => pages.length >= 4 && repeats.get(line) > pages.length * 0.3
  const clean = (doc) => (doc.kind === 'pdf' ? doc.text : doc.text.split('\n').filter((line) => !shared(line)).join('\n'))

  const seen = new Set()
  const kept = [...documents.filter((doc) => doc.kind === 'pdf'), ...pages]
    .map((doc) => ({ ...doc, text: clean(doc).slice(0, MAX_DOCUMENT) }))
    .map((doc) => ({ ...doc, wine: (doc.text.match(WINE_WORDS) ?? []).length, about: ABOUT_PAGE.test(doc.url) }))
    .filter((doc) => (doc.wine >= 3 || doc.about) && doc.text.length > 120 && !seen.has(doc.text) && seen.add(doc.text))
    .sort((a, b) => b.wine - a.wine)

  let out = ''
  let wineDocuments = 0
  for (const doc of kept) {
    const block = `## ${doc.url}\n${doc.text}\n\n`
    if (out.length + block.length > MAX_DIGEST) break
    out += block
    if (doc.wine >= 3) wineDocuments += 1
  }
  return { text: out, wineDocuments }
}

async function crawl(producer) {
  const folder = join(CACHE, producer.slug)
  rmSync(folder, { recursive: true, force: true })
  mkdirSync(folder, { recursive: true })

  if (await closedByRobots(producer.website)) return { pages: 0, pdfs: 0, note: 'closed by robots.txt' }

  const site = host(producer.website)
  const queue = [producer.website]
  const seen = new Set(queue)
  const documents = []
  let pdfs = 0

  while (queue.length && documents.length < MAX_PAGES) {
    // Wine-looking links first, so a large site still yields its wines within the page limit.
    queue.sort((a, b) => Number(WINE_LINK.test(b)) - Number(WINE_LINK.test(a)))
    const url = queue.shift()
    await sleep(PAUSE_MS)
    try {
      const isPdf = /\.pdf(\?|$)/i.test(url)
      if (isPdf && pdfs >= MAX_PDFS) continue
      const fetched = await get(url)
      if (isPdf || fetched.type.includes('pdf')) {
        pdfs += 1
        const text = await pdfText(fetched.bytes, folder, pdfs)
        if (text.length > 80) documents.push({ url, kind: 'pdf', title: decodeURIComponent(url.split('/').pop() ?? ''), text })
        continue
      }
      if (!fetched.type.includes('html')) continue
      const html = fetched.bytes.toString('utf8')
      const { title, text } = htmlToText(html)
      if (text.length > 80) documents.push({ url, kind: 'page', title, text })
      for (const link of links(html, fetched.url)) {
        if (seen.has(link) || SKIP_LINK.test(link)) continue
        // Technical sheets are often hosted elsewhere; pages are followed only on the producer's own site.
        if (host(link) !== site && !/\.pdf(\?|$)/i.test(link)) continue
        seen.add(link)
        queue.push(link)
      }
    } catch (error) {
      if (documents.length === 0 && url === producer.website) return { pages: 0, pdfs: 0, note: `site unreachable: ${error.message}` }
    }
  }

  writeFileSync(join(folder, 'documents.json'), JSON.stringify({ producer: producer.slug, website: producer.website, fetched_at: new Date().toISOString(), documents }, null, 1))
  const { text, wineDocuments } = digest(documents)
  if (wineDocuments > 0) writeFileSync(join(folder, 'digest.md'), `# ${producer.name}\nSite: ${producer.website}\n\n${text}`)
  return {
    pages: documents.filter((d) => d.kind === 'page').length,
    pdfs: documents.filter((d) => d.kind === 'pdf').length,
    note: wineDocuments > 0 ? undefined : 'no wine information found',
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const worklist = JSON.parse(readFileSync(WORKLIST, 'utf8'))
  const skipped = existsSync(SKIPPED) ? JSON.parse(readFileSync(SKIPPED, 'utf8')) : {}
  const hasSheet = (producer) => existsSync(join(SHEETS, `${producer.slug}.json`))
  const hasDigest = (producer) => existsSync(join(CACHE, producer.slug, 'digest.md'))
  const open = worklist.filter((producer) => producer.website && !hasSheet(producer) && !skipped[producer.slug])

  if (args.includes('--status')) {
    const ready = open.filter(hasDigest)
    console.log(`${worklist.filter(hasSheet).length} with a sheet, ${Object.keys(skipped).length} skipped, ${ready.length} downloaded and ready to compile, ${open.length - ready.length} still to download`)
    for (const producer of ready) console.log(`ready: ${producer.slug}`)
  } else {
    const todo = (only ? worklist.filter((producer) => only.includes(producer.slug)) : open.filter((producer) => !hasDigest(producer))).slice(0, limit)
    console.log(`${todo.length} producers to download`)
    for (const producer of todo) {
      const result = await crawl(producer)
      console.log(`${producer.slug}: ${result.pages} pages, ${result.pdfs} technical sheets${result.note ? ` (${result.note})` : ''}`)
      if (result.note && !only) {
        skipped[producer.slug] = result.note
        writeFileSync(SKIPPED, `${JSON.stringify(skipped, null, 2)}\n`)
      }
    }
  }
}
