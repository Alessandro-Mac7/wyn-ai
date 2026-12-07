/**
 * Centralized application constants
 * Avoid magic numbers scattered throughout the codebase
 */

/** Default page size for wine listing */
export const WINES_PAGE_SIZE = 50

/** Maximum wines allowed in bulk import */
export const BULK_IMPORT_MAX_SIZE = 100

/** Debounce delay for search input (milliseconds) */
export const SEARCH_DEBOUNCE_MS = 300

/** Requests allowed per window, by kind of endpoint. */
export const RATE_LIMITS = {
  /** Pairing at the table */
  pairing: { limit: 30, windowSeconds: 60 },

  /** Dishes written in free text: each one calls the model */
  describe: { limit: 10, windowSeconds: 60 },

  /** Venue search while the guest types */
  search: { limit: 60, windowSeconds: 60 },

  /** Auth endpoints (stricter for security) */
  auth: { limit: 10, windowSeconds: 60 },

  /** Bulk operations */
  bulk: { limit: 5, windowSeconds: 60 },
} as const
