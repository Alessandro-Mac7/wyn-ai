import { describe, expect, it } from 'vitest'
import { matchLabel, type LabelCandidate } from './match'

const labels: LabelCandidate[] = [
  { id: 'ciro-rosso', name: 'Cirò Rosso', wine_type: 'red', producer_name: 'Caparra & Siciliani' },
  { id: 'ciro-riserva', name: 'Cirò Rosso Riserva Volvito', wine_type: 'red', producer_name: 'Caparra & Siciliani' },
  { id: 'ciro-bianco', name: 'Cirò Bianco', wine_type: 'white', producer_name: 'Caparra & Siciliani' },
  { id: 'other-ciro', name: 'Cirò Rosso', wine_type: 'red', producer_name: 'Cantine De Luca' },
  { id: 'quarto', name: 'Quarto', wine_type: 'red', producer_name: 'Colacino Wines' },
  { id: 'savuto-a', name: 'Sì Savuto', wine_type: 'red', producer_name: 'Colacino Wines' },
]

describe('matchLabel', () => {
  it('links the same wine of the same producer', () => {
    expect(matchLabel({ name: 'Cirò Rosso', producer: 'Caparra & Siciliani', wine_type: 'red' }, labels)).toBe('ciro-rosso')
  })

  it('ignores accents, the vintage, the denomination and company words', () => {
    expect(matchLabel({ name: 'Ciro rosso DOC 2022', producer: 'Cantina Caparra e Siciliani', wine_type: 'red' }, labels)).toBe('ciro-rosso')
    expect(matchLabel({ name: 'Quarto', producer: 'Colacino', wine_type: 'red' }, labels)).toBe('quarto')
  })

  it('prefers the label with the longer name when the entry holds both', () => {
    expect(matchLabel({ name: 'Cirò Rosso Riserva Volvito', producer: 'Caparra & Siciliani', wine_type: 'red' }, labels)).toBe('ciro-riserva')
  })

  it('keeps producers apart', () => {
    expect(matchLabel({ name: 'Cirò Rosso', producer: 'De Luca', wine_type: 'red' }, labels)).toBe('other-ciro')
    expect(matchLabel({ name: 'Cirò Rosso', producer: 'Librandi', wine_type: 'red' }, labels)).toBeNull()
  })

  it('does not link across types, without a producer, or when two labels fit equally', () => {
    expect(matchLabel({ name: 'Cirò Rosso', producer: 'Caparra & Siciliani', wine_type: 'rose' }, labels)).toBeNull()
    expect(matchLabel({ name: 'Cirò Rosso', producer: null, wine_type: 'red' }, labels)).toBeNull()
    expect(matchLabel({ name: 'Quarto Sì Savuto', producer: 'Colacino', wine_type: 'red' }, labels)).toBe('savuto-a')
    const twins = [...labels, { id: 'quinto', name: 'Quinto', wine_type: 'red' as const, producer_name: 'Colacino Wines' }]
    expect(matchLabel({ name: 'Quarto Quinto', producer: 'Colacino', wine_type: 'red' }, twins)).toBeNull()
  })
})
