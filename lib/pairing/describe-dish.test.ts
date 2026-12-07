import { describe, expect, it } from 'vitest'
import { DISH_SCALES } from '@/types'
import { readDishes } from './describe-dish'
import { MAX_DISHES } from './limits'

const scales = (value: number) => Object.fromEntries(DISH_SCALES.map((scale) => [scale, value]))

describe('readDishes', () => {
  it('reads a well-formed answer', () => {
    const [dish] = readDishes({ dishes: [{ label: 'Tagliata di manzo', ...scales(2), succulence: 4, traits: [] }] })
    expect(dish.label).toBe('Tagliata di manzo')
    expect(dish.profile.succulence).toBe(4)
    expect(dish.profile.traits).toEqual([])
  })

  it('drops dishes with a scale missing or out of range, and unknown traits', () => {
    const dishes = readDishes({
      dishes: [
        { label: 'Fuori scala', ...scales(2), fatness: 7, traits: [] },
        { label: 'Senza nome'.slice(0, 0), ...scales(2), traits: [] },
        { label: 'Frittura', ...scales(2), traits: ['fried', 'made_up'] },
      ],
    })
    expect(dishes.map((dish) => dish.label)).toEqual(['Frittura'])
    expect(dishes[0].profile.traits).toEqual(['fried'])
  })

  it('reads at most the allowed number of dishes and survives a malformed answer', () => {
    const many = Array.from({ length: MAX_DISHES + 2 }, (_, i) => ({ label: `Piatto ${i}`, ...scales(3), traits: [] }))
    expect(readDishes({ dishes: many })).toHaveLength(MAX_DISHES)
    expect(readDishes(null)).toEqual([])
    expect(readDishes({ dishes: 'no' })).toEqual([])
  })
})
