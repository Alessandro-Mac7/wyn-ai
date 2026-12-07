import { describe, expect, it } from 'vitest'
import { GLASS, LETTER_N, LETTER_W, RING, RING_BOLD, ringPath, strokePath, wineRingPath } from './geometry'

const numbers = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number)

describe('ringPath', () => {
  it('draws two closed outlines', () => {
    expect(RING.match(/M/g)).toHaveLength(2)
    expect(RING.match(/Z/g)).toHaveLength(2)
  })

  it('stays inside its 100 x 100 box', () => {
    for (const n of numbers(RING_BOLD)) {
      expect(n).toBeGreaterThanOrEqual(0)
      expect(n).toBeLessThanOrEqual(100)
    }
  })

  it('is deterministic', () => {
    expect(ringPath(30, 5)).toBe(RING_BOLD)
  })

  it('gets heavier as the inner outline shrinks', () => {
    expect(ringPath(30, 5)).not.toBe(ringPath(35.5, 3.6))
  })
})

describe('wineRingPath', () => {
  const holeWidth = (d: string) => {
    const xs = numbers(d.slice(d.indexOf('Z') + 1)).filter((_, i) => i % 2 === 0)
    return Math.max(...xs) - Math.min(...xs)
  }

  it('stays inside its box at both ends of the scale', () => {
    for (const d of [wineRingPath(1, 1), wineRingPath(5, 5)]) {
      for (const n of numbers(d)) {
        expect(n).toBeGreaterThanOrEqual(0)
        expect(n).toBeLessThanOrEqual(100)
      }
    }
  })

  it('thickens the band as body grows', () => {
    expect(holeWidth(wineRingPath(5, 3))).toBeLessThan(holeWidth(wineRingPath(1, 3)))
  })

  it('draws a smooth circle when tannin is lowest', () => {
    const outer = wineRingPath(3, 1).split('Z')[0]
    const xs = numbers(outer).filter((_, i) => i % 2 === 0)
    expect(Math.max(...xs)).toBeCloseTo(95, 1)
  })
})

describe('strokePath', () => {
  it('ends flat on the two horizontal lines it joins', () => {
    const d = strokePath(10, 20, 40, 110, 12, 6, 0)
    const [x0, y0] = numbers(d)
    expect(y0).toBe(20)
    expect(x0).toBeLessThan(10)
    expect(d.endsWith('Z')).toBe(true)
  })

  it('is wider where the width is larger', () => {
    const d = numbers(strokePath(50, 0, 50, 100, 20, 4, 0))
    // first point is the top-left corner, sixth pair is the top-right corner
    const topLeft = d[0]
    const topRight = d[d.length - 2]
    expect(topRight - topLeft).toBeCloseTo(20)
  })
})

describe('logo parts', () => {
  it('has four strokes for W and three for N', () => {
    expect(LETTER_W).toHaveLength(4)
    expect(LETTER_N).toHaveLength(3)
  })

  it('has a bowl, a stem and a foot', () => {
    expect(GLASS.bowl.length).toBeGreaterThan(0)
    expect(GLASS.stemAndFoot.match(/Z/g)).toHaveLength(2)
  })
})
