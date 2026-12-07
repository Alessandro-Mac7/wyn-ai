// Writes the logo files in public/brand from lib/brand/geometry.ts.
// Run with: node scripts/build-brand-assets.mjs   (Node 24+)
import { mkdirSync, writeFileSync } from 'node:fs'
import {
  BRAND, EGO, GLASS, GLYPH_VIEWBOX, LETTER_N, LETTER_W, LOGO_VIEWBOX, RING, RING_BOLD,
} from '../lib/brand/geometry.ts'

const out = new URL('../public/brand/', import.meta.url)
mkdirSync(out, { recursive: true })

const paths = (list, fill) => list.map((d) => `<path fill="${fill}" d="${d}"/>`).join('')
const c = GLASS.bowlClip
const glass = (ink, ring) =>
  `<clipPath id="cup"><rect x="${c.x}" y="${c.y}" width="${c.width}" height="${c.height}"/></clipPath>` +
  `<g transform="${GLASS.bowlTransform}"><path clip-path="url(#cup)" fill="${ink}" fill-rule="evenodd" d="${GLASS.bowl}"/></g>` +
  `<path fill="${ink}" d="${GLASS.stemAndFoot}"/>` +
  `<g transform="${EGO.transform}"><path fill="${ring}" fill-rule="evenodd" d="${RING_BOLD}"/></g>`

const svg = (viewBox, body, size = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${size}>${body}</svg>\n`

const wordmark = (ink, ring) =>
  svg(`0 0 ${LOGO_VIEWBOX.width} ${LOGO_VIEWBOX.height}`,
    `<title>WYN</title>${paths(LETTER_W, ink)}${glass(ink, ring)}${paths(LETTER_N, ink)}`)

const g = GLYPH_VIEWBOX
const glyphBox = `${g.x} ${g.y} ${g.width} ${g.height}`
// The glass centred in a square, with room around it.
const tile = (size, radius, body) =>
  svg(`0 0 ${size} ${size}`,
    `<rect width="${size}" height="${size}" rx="${radius}" fill="${BRAND.bordeaux}"/>${body}`,
    ` width="${size}" height="${size}"`)
const glyphIn = (size, share) => {
  const h = size * share
  const w = (h * g.width) / g.height
  return `<svg x="${(size - w) / 2}" y="${(size - h) / 2}" width="${w}" height="${h}" viewBox="${glyphBox}">${glass(BRAND.carta, BRAND.cerasuolo)}</svg>`
}
const ringIn = (size, share, d, fill) => {
  const s = size * share
  return `<svg x="${(size - s) / 2}" y="${(size - s) / 2}" width="${s}" height="${s}" viewBox="0 0 100 100"><path fill="${fill}" fill-rule="evenodd" d="${d}"/></svg>`
}

const files = {
  'wyn-logo.svg': wordmark(BRAND.uvaNera, BRAND.rosso),
  'wyn-logo-on-dark.svg': wordmark(BRAND.carta, BRAND.cerasuolo),
  'wyn-logo-mono.svg': wordmark(BRAND.uvaNera, BRAND.uvaNera),
  'wyn-logo-mono-white.svg': wordmark('#FFFFFF', '#FFFFFF'),
  'wyn-glyph.svg': svg(glyphBox, glass(BRAND.uvaNera, BRAND.rosso)),
  'wyn-glyph-on-dark.svg': svg(glyphBox, glass(BRAND.carta, BRAND.cerasuolo)),
  'wyn-ring.svg': svg('0 0 100 100', `<path fill="${BRAND.rosso}" fill-rule="evenodd" d="${RING}"/>`),
  // Full-bleed square: the system rounds the corners. The glass stays inside the maskable safe area.
  'app-icon.svg': tile(512, 0, glyphIn(512, 0.56)),
  // Small sizes: the ring alone.
  'favicon.svg': tile(64, 14, ringIn(64, 0.7, RING_BOLD, BRAND.cerasuolo)),
}
for (const [name, content] of Object.entries(files)) writeFileSync(new URL(name, out), content)
console.log(`Wrote ${Object.keys(files).length} files to public/brand`)
