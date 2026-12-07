import { describe, expect, it } from 'vitest'
import { greetingAt, skyAt } from './greeting'

describe('greetingAt', () => {
  it('follows the table through the day', () => {
    expect(greetingAt(new Date('2026-12-07T09:00:00Z'))).toBe('Buongiorno')
    expect(greetingAt(new Date('2026-12-07T12:00:00Z'))).toBe('Buon pranzo')
    expect(greetingAt(new Date('2026-12-07T15:00:00Z'))).toBe('Buon pomeriggio')
    expect(greetingAt(new Date('2026-12-07T19:30:00Z'))).toBe('Buonasera')
  })

  it('follows Italian time, not UTC', () => {
    // 17:30 UTC in winter is 18:30 in Rome.
    expect(greetingAt(new Date('2026-12-07T17:30:00Z'))).toBe('Buon aperitivo')
  })

  it('stays on good evening after midnight', () => {
    expect(greetingAt(new Date('2026-12-07T00:30:00Z'))).toBe('Buonasera')
  })
})

describe('skyAt', () => {
  it('goes from 0 at lunch to 1 at night and stays there', () => {
    expect(skyAt(new Date('2026-12-07T11:30:00Z'))).toBe(0)
    expect(skyAt(new Date('2026-12-07T15:30:00Z'))).toBeCloseTo(4 / 9)
    expect(skyAt(new Date('2026-12-07T21:00:00Z'))).toBe(1)
    expect(skyAt(new Date('2026-12-07T01:00:00Z'))).toBe(1)
  })
})
