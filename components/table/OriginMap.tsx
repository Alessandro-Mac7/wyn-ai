import type { CSSProperties } from 'react'
import { REGIONS } from '@/lib/geo/regions'
import type { WinePlace } from '@/types'

/** How far the map closes in on the place once the region is drawn. */
const ZOOM = 2.3

/** The wine's region drawing itself, then closing in on where the wine is from. */
export function OriginMap({ place }: { place: WinePlace }) {
  const region = REGIONS[place.region]
  if (!region) return null

  const [x, y] = place.point ?? [0, 0]
  const view = place.point
    ? ({ '--x': `${region.width / 2 - ZOOM * x}px`, '--y': `${region.height / 2 - ZOOM * y}px`, '--zoom': ZOOM } as CSSProperties)
    : undefined
  const left = x > region.width / 2

  return (
    <svg viewBox={`0 0 ${region.width} ${region.height}`} role="img" aria-label={`${place.name} sulla mappa`} className="wyn-map h-full w-full">
      <g className={place.point ? 'wyn-map__view' : undefined} style={view}>
        <path className="wyn-map__land" d={region.outline} />
        <path className="wyn-map__outline" pathLength={1} d={region.outline} />
        {place.zone?.partly && <path className="wyn-map__zone wyn-map__zone--partly" d={place.zone.partly} />}
        {place.zone?.core && <path className="wyn-map__zone" d={place.zone.core} />}
        {region.seas.map((sea) => (
          <text key={sea.name} className="wyn-map__sea" x={sea.x} y={sea.y}>
            {sea.name}
          </text>
        ))}
        {place.point && (
          <>
            <circle className="wyn-map__pulse" cx={x} cy={y} r={5} />
            <circle className="wyn-map__point" cx={x} cy={y} r={1.6} />
            <text className="wyn-map__name" x={left ? x - 8 : x + 8} y={y + 2} textAnchor={left ? 'end' : 'start'}>
              {place.name}
            </text>
          </>
        )}
      </g>
    </svg>
  )
}
