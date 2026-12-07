import { describe, expect, it } from 'vitest'
import { placeOf } from './place'

const ciro = { slug: 'ciro', name: 'Cirò' }

describe('placeOf', () => {
  it('puts the producer on the map and draws the zone of its denomination', () => {
    const place = placeOf({ region: 'Calabria', municipality: 'Cirò Marina', denomination: ciro })
    expect(place?.region).toBe('calabria')
    expect(place?.name).toBe('Cirò Marina')
    expect(place?.point).toHaveLength(2)
    expect(place?.zone?.core.startsWith('M')).toBe(true)
    expect(place?.zone?.partly.startsWith('M')).toBe(true)
  })

  it('points at the heart of the zone when the producer has no known town', () => {
    const place = placeOf({ region: 'Calabria', municipality: null, denomination: ciro })
    expect(place?.name).toBe('Cirò')
    expect(place?.point).toHaveLength(2)
  })

  it('shows only the region when nothing narrower is known', () => {
    expect(placeOf({ region: 'Calabria', municipality: null, denomination: { slug: 'calabria', name: 'Calabria' } })).toEqual({
      region: 'calabria',
      name: 'Calabria',
      point: null,
      zone: null,
    })
    expect(placeOf({ region: 'Calabria', municipality: 'Atlantide', denomination: null })?.point).toBeNull()
  })

  it('draws nothing for a region without shapes', () => {
    expect(placeOf({ region: 'Piemonte', municipality: 'Barolo', denomination: null })).toBeNull()
    expect(placeOf({ region: null, municipality: null, denomination: null })).toBeNull()
  })
})
