/**
 * Wine Image Search Module
 * Attempts to find bottle images from web sources
 */

import type { ScanResult } from '@/types'

/**
 * Build a search query from scan result
 */
function buildSearchQuery(scan: ScanResult): string {
  const parts: string[] = []

  if (scan.name) parts.push(scan.name)
  if (scan.producer) parts.push(scan.producer)
  if (scan.year) parts.push(String(scan.year))

  return parts.join(' ').trim()
}

/**
 * Attempt to find a wine bottle image URL
 *
 * Strategy:
 * 1. Try to fetch from a known wine database API (if available)
 * 2. Fallback to constructed search URL
 *
 * For MVP, we return a search URL that the frontend can use
 * to potentially fetch or display a "search on Vivino" link
 */
export async function searchWineImage(scan: ScanResult): Promise<string | null> {
  const query = buildSearchQuery(scan)
  if (!query) return null

  try {
    // Try Vivino API (unofficial, may not work)
    // Note: Vivino doesn't have a public API, so this is best-effort
    const vivinoSearchUrl = `https://www.vivino.com/api/explore/explore?q=${encodeURIComponent(query)}&limit=1`

    const response = await fetch(vivinoSearchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WYN Wine App)',
        'Accept': 'application/json',
      },
      // Short timeout to not block the response
      signal: AbortSignal.timeout(3000),
    })

    if (response.ok) {
      const data = await response.json()
      // Vivino API structure (unofficial)
      const firstMatch = data?.explore_vintage?.matches?.[0]?.vintage?.image?.location
      if (firstMatch) {
        return firstMatch
      }
    }
  } catch {
    // Vivino API failed (expected - it's unofficial)
    // Continue to fallback
  }

  // Fallback: Try Wine-Searcher (also unofficial)
  try {
    const wsUrl = `https://www.wine-searcher.com/images/labels/${encodeURIComponent(
      query.toLowerCase().replace(/\s+/g, '-')
    )}`

    // Just check if URL might exist (HEAD request)
    const response = await fetch(wsUrl, {
      method: 'HEAD',
      signal: AbortSignal.timeout(2000),
    })

    if (response.ok) {
      return wsUrl
    }
  } catch {
    // Wine-Searcher also failed
  }

  // No image found from APIs
  return null
}

