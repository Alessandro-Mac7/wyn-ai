import { describe, expect, it } from 'vitest'
import { evolutionState } from './evolution'

describe('evolutionState', () => {
  // A wine to drink from 2024 to 2036.
  const at = (year: number) => evolutionState(2024, 2036, year)

  it('walks through the five states of a long-lived wine', () => {
    expect(at(2022)).toBe('immature')
    expect(at(2025)).toBe('young')
    expect(at(2030)).toBe('ready')
    expect(at(2035)).toBe('mature')
    expect(at(2038)).toBe('old')
  })

  it('treats both ends of the window as inside it', () => {
    expect(at(2024)).toBe('young')
    expect(at(2036)).toBe('mature')
  })

  it('calls a wine with a short window ready throughout', () => {
    expect(evolutionState(2025, 2026, 2025)).toBe('ready')
    expect(evolutionState(2025, 2026, 2026)).toBe('ready')
  })

  it('has no opinion without a window', () => {
    expect(evolutionState(null, 2030, 2026)).toBeNull()
    expect(evolutionState(2030, 2020, 2026)).toBeNull()
  })
})
