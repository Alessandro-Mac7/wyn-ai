// ============================================
// WYN - Brand geometry
// The logo is drawn, not typeset: every shape comes from the two
// functions below, so the React components and the exported SVG
// files always match.
// ============================================

const f = (n: number) => n.toFixed(2)

/**
 * The ring: two irregular outlines with offset centres, filled with the
 * even-odd rule. The band is heavy on the lower left and thin on the
 * upper right. Drawn in a 100 x 100 box.
 */
export function ringPath(inner: number, offset: number): string {
  const outline = (
    r: number,
    cx: number,
    cy: number,
    a2: number,
    p2: number,
    a3: number,
    p3: number
  ) => {
    let d = ''
    for (let i = 0; i < 160; i++) {
      const t = (i / 160) * Math.PI * 2
      const rr = r * (1 + a2 * Math.cos(2 * t + p2) + a3 * Math.cos(3 * t + p3))
      d += `${i ? 'L' : 'M'}${f(cx + rr * Math.cos(t))} ${f(cy + rr * Math.sin(t))}`
    }
    return `${d}Z`
  }
  return (
    outline(46, 50, 50, 0.035, 0.6, 0.018, 1.9) +
    outline(inner, 50 + offset, 50 - offset * 0.8, 0.03, 2.1, 0.022, 0.4)
  )
}

/**
 * A wine's own ring. The band thickens with body and the outer edge
 * roughens with tannin, both on the 1-5 scale. Drawn in a 100 x 100 box.
 */
export function wineRingPath(body: number, tannin: number): string {
  const inner = 39 - body * 4.2
  const rough = (tannin - 1) * 0.85
  let outer = ''
  let hole = ''
  for (let i = 0; i < 160; i++) {
    const t = (i / 160) * Math.PI * 2
    const r =
      45 +
      rough *
        (0.5 * Math.sin(5 * t + body) +
          0.3 * Math.sin(8 * t + tannin * 2) +
          0.2 * Math.sin(13 * t + body * 3))
    outer += `${i ? 'L' : 'M'}${f(50 + r * Math.cos(t))} ${f(50 + r * Math.sin(t))}`
    hole += `${i ? 'L' : 'M'}${f(51.5 + inner * Math.cos(t))} ${f(48.5 + inner * Math.sin(t))}`
  }
  return `${outer}Z${hole}Z`
}

/**
 * A letter stroke that swells and tapers, with flat horizontal ends.
 * `wa` and `wb` are the widths at the two ends; `bow` bends it slightly.
 */
export function strokePath(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  wa: number,
  wb: number,
  bow: number
): string {
  const dx = bx - ax
  const dy = by - ay
  const len = Math.hypot(dx, dy)
  const k = len / Math.abs(dy)
  const ha = (wa / 2) * k
  const hb = (wb / 2) * k
  const hm = (ha + hb) / 2
  const mx = (ax + bx) / 2 - (dy / len) * bow
  const my = (ay + by) / 2 + (dx / len) * bow
  return (
    `M${f(ax - ha)} ${f(ay)}Q${f(mx - hm)} ${f(my)} ${f(bx - hb)} ${f(by)}` +
    `L${f(bx + hb)} ${f(by)}Q${f(mx + hm)} ${f(my)} ${f(ax + ha)} ${f(ay)}Z`
  )
}

/** Wordmark canvas. */
export const LOGO_VIEWBOX = { width: 302, height: 130 } as const
/** Canvas of the glass on its own, used for the app icon. */
export const GLYPH_VIEWBOX = { x: 116, y: 6, width: 98, height: 112 } as const

/** The ring at display sizes. */
export const RING = ringPath(35.5, 3.6)
/** A heavier ring for small sizes and for the logo. */
export const RING_BOLD = ringPath(30, 5)
/** The hole of the bold ring on its own: what the ring holds when it is used as a vessel. */
export const RING_BOLD_HOLE = RING_BOLD.slice(RING_BOLD.indexOf('Z') + 1)

/** Each stroke is its own path so overlaps stay solid. */
export const LETTER_W = [
  strokePath(15, 20, 39.5, 110, 12.5, 7.5, 1.4),
  strokePath(39.5, 110, 61, 44, 4.6, 5.2, -1),
  strokePath(61, 44, 84.5, 110, 12, 7.5, 1.4),
  strokePath(84.5, 110, 106.5, 20, 4.6, 5.6, -1),
]

export const LETTER_N = [
  strokePath(223, 110, 223, 20, 4.8, 5.4, 0.6),
  strokePath(228.2, 20, 284.4, 110, 12.5, 8.5, 1.4),
  strokePath(287, 110, 287, 20, 5.4, 4.8, -0.6),
]

/** The glass: a bowl cut from a larger ring, a stem and a foot. */
export const GLASS = {
  /** Drawn in the ring's 100 x 100 box; place it with `bowlTransform`. */
  bowl: ringPath(38.4, 3),
  bowlTransform: 'translate(122 1) scale(.86)',
  /** Keeps the lower part of the bowl ring, in the bowl's own box. */
  bowlClip: { x: -10, y: 47, width: 120, height: 90 },
  stemAndFoot:
    strokePath(165, 82, 165, 109, 5.6, 4.2, 0) +
    'M143 110.6Q165 101.4 187 110.6Q165 114.2 143 110.6Z',
} as const

/** Where the ring sits in the glass: a 58-unit ring centred on x = 165. */
export const EGO = {
  size: 58,
  transform: 'translate(136 12) scale(.58)',
} as const

/** Brand colours. */
export const BRAND = {
  rosso: '#A81D42',
  bordeaux: '#4A0E22',
  uvaNera: '#2A111D',
  cerasuolo: '#F6A5AC',
  paglierino: '#D9A93F',
  carta: '#F6EFE6',
} as const
