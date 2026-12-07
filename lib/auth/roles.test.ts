import { describe, expect, it } from 'vitest'
import { homeForRoles } from './roles'

describe('homeForRoles', () => {
  it('sends a venue admin to the wine list', () => {
    expect(homeForRoles(['venue_admin'])).toBe('/admin/dashboard')
  })

  it('sends a super admin to the venues page, even with both roles', () => {
    expect(homeForRoles(['venue_admin', 'super_admin'])).toBe('/internal/venues')
  })

  it('returns null without a back-office role', () => {
    expect(homeForRoles([])).toBeNull()
    expect(homeForRoles(['guest'])).toBeNull()
  })
})
