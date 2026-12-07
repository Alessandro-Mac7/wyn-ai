import { describe, expect, it } from 'vitest'
import { DISH_GROUPS, kitchenGroups, type DishChoice } from './questions'

const ids = (enabled: string[] | null, house: DishChoice[] = []) => kitchenGroups(enabled, house).map((group) => group.id)

describe('kitchenGroups', () => {
  it('leaves pizza out until the venue asks for it', () => {
    expect(ids(null)).not.toContain('pizza')
    expect(ids(null)).toContain('meat')
  })

  it('offers only the groups the venue keeps, in the standard order', () => {
    expect(ids(['dessert', 'pizza'])).toEqual(['pizza', 'dessert'])
    expect(ids(['unknown'])).toEqual([])
  })

  it("puts the venue's own dishes first", () => {
    const own: DishChoice = { ...DISH_GROUPS[0].dishes[0], id: 'house-1', label: 'Nduja e cipolla', name: 'Nduja e cipolla' }
    const groups = kitchenGroups(['pizza'], [own])
    expect(groups.map((group) => group.id)).toEqual(['house', 'pizza'])
    expect(groups[0].dishes).toEqual([own])
  })
})
