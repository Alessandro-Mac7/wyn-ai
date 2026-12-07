import { describe, expect, it } from 'vitest'
import { canonicalKey, checkSheet, slugify, type ProducerSheet, type SheetLabel } from './sheet'

const URL = 'https://cantina.example/vino'
const DENOMINATIONS = new Set(['ciro'])

const label = (over: Partial<SheetLabel> = {}): SheetLabel => ({
  name: 'Rosso di prova',
  wine_type: 'red',
  denomination: 'ciro',
  sources: {},
  ...over,
})

const sheet = (labels: SheetLabel[], producer: Partial<ProducerSheet['producer']> = {}): ProducerSheet => ({
  producer: { name: 'Cantina di prova', slug: 'cantina-di-prova', ...producer },
  producer_sources: {},
  labels,
})

const messages = (s: ProducerSheet, level: 'error' | 'warning') =>
  checkSheet(s, DENOMINATIONS)
    .filter((i) => i.level === level)
    .map((i) => i.message)

describe('slugify and canonicalKey', () => {
  it('drops accents and punctuation', () => {
    expect(slugify("Cirò Rosso Classico Sup. 'Riserva'")).toBe('ciro-rosso-classico-sup-riserva')
  })

  it('joins producer and label', () => {
    expect(canonicalKey('cantina-di-prova', 'Cirò Rosso')).toBe('cantina-di-prova|ciro-rosso')
  })
})

describe('checkSheet', () => {
  it('accepts a minimal sheet', () => {
    expect(checkSheet(sheet([label()]), DENOMINATIONS)).toEqual([])
  })

  it('refuses a fact with no source', () => {
    expect(messages(sheet([label({ aging_months: 12 })]), 'error')).toContain('aging_months has no source')
  })

  it('refuses a fact presented as a deduction', () => {
    const l = label({ aging_months: 12, sources: { aging_months: { type: 'model_inference' } } })
    expect(messages(sheet([l]), 'error')).toContain('aging_months is a fact and cannot be a deduction')
  })

  it('refuses a source without a link, unless a person entered it', () => {
    const noLink = label({ oak: 'barrique', sources: { oak: { type: 'producer_sheet' } } })
    const byHand = label({ oak: 'barrique', sources: { oak: { type: 'human' } } })
    expect(messages(sheet([noLink]), 'error')).toContain('oak: source has no link')
    expect(messages(sheet([byHand]), 'error')).toEqual([])
  })

  it('accepts a sourced fact and ignores empty fields', () => {
    const l = label({ oak: 'barrique', soil: [], subzone: null, sources: { oak: { type: 'producer_sheet', url: URL } } })
    expect(checkSheet(sheet([l]), DENOMINATIONS)).toEqual([])
  })

  it('refuses values outside the vocabularies', () => {
    const l = label({
      oak: 'botte' as never,
      sources: { oak: { type: 'producer_sheet', url: URL } },
      profile: { tannin: 6 as never, color: 'rosso' as never },
      aromas: [{ family: 'fruit' as never, origin: 'primary', descriptor: null }],
    })
    const errors = messages(sheet([l]), 'error')
    expect(errors).toContain('oak "botte" is not in the vocabulary')
    expect(errors).toContain('profile tannin must be 1-5')
    expect(errors).toContain('profile color "rosso" is not in the vocabulary')
    expect(errors).toContain('aroma family "fruit" is not in the vocabulary')
  })

  it('refuses an unknown denomination, a repeated label and a repeated vintage', () => {
    const errors = messages(
      sheet([label({ denomination: 'altrove' }), label({ vintages: [{ year: 2021 }, { year: 2021 }] })]),
      'error'
    )
    expect(errors).toContain('denomination "altrove" is not in the registry')
    expect(errors).toContain('appears twice in this sheet')
    expect(errors).toContain('vintage 2021 appears twice')
  })

  it('refuses a producer fact with no link', () => {
    expect(messages(sheet([], { hectares: 12 }), 'error')).toContain('hectares has no source link')
  })

  it('warns when the profile does not fit the wine', () => {
    const white = label({ name: 'Bianco', wine_type: 'white', profile: { tannin: 4 } })
    const red = label({ name: 'Rosso', profile: { tannin: 1 } })
    const warnings = messages(sheet([white, red]), 'warning')
    expect(warnings).toContain('tannin 4 is high for a white wine')
    expect(warnings).toContain('tannin 1 is unusually low for a red')
  })

  it('checks the chapters of the story', () => {
    const told = { title: 'Calcare e argilla', text: 'La terra sotto queste vigne.' }
    expect(messages(sheet([label({ profile: { narrative: { land: told } } })]), 'error')).toEqual([])
    expect(messages(sheet([label({ profile: { narrative: { legend: told } as never } })]), 'error')).toContain('narrative "legend" is not a chapter')
    expect(messages(sheet([label({ profile: { narrative: { land: { title: '', text: 'x' } } } })]), 'error')).toContain('narrative land needs a title and a text')
    expect(messages(sheet([label({ profile: { narrative: { land: { ...told, text: 'x'.repeat(300) } } } })]), 'warning')).toContain(
      'narrative land is too long for the screen'
    )
  })

  it('warns when grape shares do not add up', () => {
    const l = label({
      grape_varieties: [{ name: 'Gaglioppo', percent: 80 }, { name: 'Magliocco', percent: 10 }],
      sources: { grape_varieties: { type: 'producer_sheet', url: URL } },
    })
    expect(messages(sheet([l]), 'warning')).toContain('grape shares add up to 90%')
  })

  it('refuses an implausible vintage', () => {
    const l = label({ vintages: [{ year: 2021, abv: 40, drink_from: 2030, drink_until: 2025 }] })
    const errors = messages(sheet([l]), 'error')
    expect(errors).toContain('alcohol 40% is not plausible')
    expect(errors).toContain('vintage 2021: drink window is inverted')
  })
})
