// ============================================
// lib/venue-flow.ts
// Utilities for QR code to venue chat flow
// ============================================

const PENDING_VENUE_KEY = 'wyn_pending_venue'

/**
 * Get and clear pending venue (called by PWA on launch)
 */
export function getPendingVenue(): string | null {
  if (typeof window === 'undefined') return null
  const slug = localStorage.getItem(PENDING_VENUE_KEY)
  if (slug) {
    localStorage.removeItem(PENDING_VENUE_KEY)
  }
  return slug
}

