#!/usr/bin/env node
// ============================================
// WYN - Map shapes for a region
// Turns the official administrative limits (ISTAT, CC-BY 4.0, as published
// by openpolis/geojson-italy) into the small drawings the guest's screens
// use: the outline of the region, and the shape and centre of each of its
// municipalities.
//
//   node scripts/geo-build.mjs calabria 18
//
// Writes data/geo/<region>.outline.json (sent to the browser) and
// data/geo/<region>.municipalities.json (read on the server only).
// ============================================

import { writeFileSync } from 'node:fs'
import { slugify } from '../lib/registry/sheet.ts'

const [region, istatCode] = process.argv.slice(2)
if (!region || !istatCode) throw new Error('usage: node scripts/geo-build.mjs <region-slug> <istat region code>')

const SOURCE = 'https://raw.githubusercontent.com/openpolis/geojson-italy/master/geojson'
/** Drawing units per degree of latitude. */
const SCALE = 150
const MARGIN = 6

const fetchJson = async (file) => {
  const response = await fetch(`${SOURCE}/${file}`)
  if (!response.ok) throw new Error(`${file}: ${response.status}`)
  return response.json()
}

/** The largest ring of a shape: small islands are left out. */
const mainRing = (geometry) =>
  (geometry.type === 'MultiPolygon' ? geometry.coordinates : [geometry.coordinates])
    .map((polygon) => polygon[0])
    .reduce((a, b) => (b.length > a.length ? b : a))

/** Douglas-Peucker on an open line. */
function simplify(points, tolerance) {
  if (points.length < 3) return points
  const keep = new Uint8Array(points.length)
  keep[0] = keep[points.length - 1] = 1
  const stack = [[0, points.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop()
    const [ax, ay] = points[a]
    const dx = points[b][0] - ax
    const dy = points[b][1] - ay
    const length = Math.hypot(dx, dy) || 1e-9
    let worst = 0
    let at = -1
    for (let i = a + 1; i < b; i++) {
      const distance = Math.abs((points[i][0] - ax) * dy - (points[i][1] - ay) * dx) / length
      if (distance > worst) [worst, at] = [distance, i]
    }
    if (at >= 0 && worst > tolerance) {
      keep[at] = 1
      stack.push([a, at], [at, b])
    }
  }
  return points.filter((_, i) => keep[i])
}

/** A closed ring, simplified in two halves so its start does not collapse. */
function ringPath(points, tolerance) {
  const far = points.reduce((best, p, i) => (Math.hypot(p[0] - points[0][0], p[1] - points[0][1]) > Math.hypot(points[best][0] - points[0][0], points[best][1] - points[0][1]) ? i : best), 0)
  const kept = [...simplify(points.slice(0, far + 1), tolerance), ...simplify(points.slice(far), tolerance).slice(1, -1)]
  return `M${kept.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`
}

const regions = await fetchJson('limits_IT_regions.geojson')
const shape = regions.features.find((feature) => feature.properties.reg_istat_code_num === Number(istatCode))
if (!shape) throw new Error(`no region with ISTAT code ${istatCode}`)

const ring = mainRing(shape.geometry)
const west = Math.min(...ring.map((p) => p[0]))
const east = Math.max(...ring.map((p) => p[0]))
const north = Math.max(...ring.map((p) => p[1]))
const south = Math.min(...ring.map((p) => p[1]))
const squeeze = Math.cos(((north + south) / 2) * (Math.PI / 180))
const project = ([lon, lat]) => [(lon - west) * squeeze * SCALE + MARGIN, (north - lat) * SCALE + MARGIN]
const round = (n) => Math.round(n * 10) / 10

writeFileSync(
  `data/geo/${region}.outline.json`,
  JSON.stringify({
    width: Math.ceil((east - west) * squeeze * SCALE + MARGIN * 2),
    height: Math.ceil((north - south) * SCALE + MARGIN * 2),
    outline: ringPath(ring.map(project), 0.5),
  }) + '\n'
)

const limits = await fetchJson(`limits_R_${istatCode}_municipalities.geojson`)
const municipalities = {}
for (const feature of limits.features) {
  const points = mainRing(feature.geometry).map(project)
  municipalities[slugify(feature.properties.name)] = {
    name: feature.properties.name,
    centre: [round(points.reduce((sum, p) => sum + p[0], 0) / points.length), round(points.reduce((sum, p) => sum + p[1], 0) / points.length)],
    shape: ringPath(points, 0.25),
  }
}
writeFileSync(`data/geo/${region}.municipalities.json`, JSON.stringify(municipalities) + '\n')
console.log(`${region}: outline and ${Object.keys(municipalities).length} municipalities`)
