import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BRAND } from './geometry'

// The app reads brand colours from CSS tokens (HSL channels in globals.css);
// the exported SVG files need them as hex. This keeps the two in step.
const css = readFileSync(new URL('../../app/globals.css', import.meta.url), 'utf8')

const TOKEN: Record<keyof typeof BRAND, string> = {
  rosso: '--wyn-rosso',
  bordeaux: '--wyn-bordeaux',
  uvaNera: '--wyn-uva-nera',
  cerasuolo: '--wyn-cerasuolo',
  paglierino: '--wyn-paglierino',
  carta: '--wyn-carta',
}

function hexToHsl(hex: string): [number, number, number] {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  let h = 0
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
  }
  return [(h * 60 + 360) % 360, s * 100, l * 100]
}

describe('brand colours', () => {
  it.each(Object.entries(TOKEN))('%s matches its CSS token', (name, token) => {
    const match = css.match(new RegExp(`${token}:\\s*([\\d.]+) ([\\d.]+)% ([\\d.]+)%`))
    expect(match, `${token} not found in globals.css`).not.toBeNull()
    const [h, s, l] = hexToHsl(BRAND[name as keyof typeof BRAND])
    const [, ch, cs, cl] = match!.map(Number)
    expect(Math.abs(ch - h)).toBeLessThanOrEqual(1)
    expect(Math.abs(cs - s)).toBeLessThanOrEqual(1)
    expect(Math.abs(cl - l)).toBeLessThanOrEqual(1)
  })
})
