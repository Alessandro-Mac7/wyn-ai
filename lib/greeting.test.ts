import { describe, expect, it } from 'vitest'
import { greetingAt } from './greeting'

describe('greetingAt', () => {
  it('says good morning at lunch in Italy', () => {
    expect(greetingAt(new Date('2026-12-07T12:00:00Z'))).toBe('Buongiorno')
  })

  it('says good evening at dinner', () => {
    expect(greetingAt(new Date('2026-12-07T19:30:00Z'))).toBe('Buonasera')
  })

  it('follows Italian time, not UTC', () => {
    // 17:30 UTC in winter is 18:30 in Rome.
    expect(greetingAt(new Date('2026-12-07T17:30:00Z'))).toBe('Buonasera')
  })

  it('stays on good evening after midnight', () => {
    expect(greetingAt(new Date('2026-12-07T00:30:00Z'))).toBe('Buonasera')
  })
})
