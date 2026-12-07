// ============================================
// WYN - Core Types
// ============================================

export type WineType = 'red' | 'white' | 'rose' | 'sparkling' | 'dessert'

// Re-export wine registry types
export * from './registry'
export * from './pairing'

// ============================================
// DATABASE ENTITIES
// ============================================

export interface Venue {
  id: string
  slug: string
  name: string
  description: string | null
  email: string | null
  latitude: number | null
  longitude: number | null
  address: string | null
  city: string | null
  created_at: string
  updated_at: string
}

export interface Wine {
  id: string
  venue_id: string
  name: string
  wine_type: WineType
  price: number
  price_glass: number | null
  producer: string | null
  region: string | null
  denomination: string | null
  grape_varieties: string[] | null
  year: number | null
  description: string | null
  available: boolean
  recommended: boolean
  /** Registry link, set once the list row is matched to a label (migration 010). */
  label_id?: string | null
  vintage_id?: string | null
  created_at: string
  updated_at: string
}

export interface WineRating {
  id: string
  wine_id: string
  guide_id: string
  guide_name: string
  score: string
  confidence: number
  year: number | null
  source_url: string | null
  created_at: string
}

export interface WineWithRatings extends Wine {
  ratings: WineRating[]
}

export interface WineCreateInput {
  name: string
  wine_type: WineType
  price: number
  price_glass?: number
  producer?: string
  region?: string
  denomination?: string
  grape_varieties?: string[]
  year?: number
  description?: string
}

export interface WineUpdateInput extends Partial<WineCreateInput> {
  available?: boolean
  recommended?: boolean
}

// ============================================
// CSV UPLOAD TYPES
// ============================================

export interface CsvWineRow {
  name: string
  wine_type: string
  price: string
  producer: string
  year?: string
  region?: string
  denomination?: string
  grape_varieties?: string
  description?: string
  price_glass?: string
}

export interface CsvValidationError {
  field: string
  message: string
  value?: string
}

export interface ParsedCsvWine {
  rowNumber: number
  data: WineCreateInput
  errors: CsvValidationError[]
  isValid: boolean
}

export interface CsvParseResult {
  wines: ParsedCsvWine[]
  totalRows: number
  validCount: number
  errorCount: number
  headers: string[]
}

export interface BulkImportRequest {
  wines: WineCreateInput[]
}

export interface BulkImportResponse {
  imported: number
  failed: number
  wines: Wine[]
  errors: Array<{
    index: number
    name: string
    error: string
  }>
}

// ============================================
// LABEL SCAN TYPES
// ============================================

export interface ScanResult {
  name: string | null
  producer: string | null
  year: number | null
  wine_type: 'red' | 'white' | 'rose' | 'sparkling' | 'dessert' | null
  region: string | null
  denomination: string | null
  grape_varieties: string[] | null
  confidence: number
}

export interface FoodPairing {
  category: string
  dishes: string[]
  match_quality: 'excellent' | 'very_good' | 'good'
  notes?: string
}

export interface GuideRating {
  guide: string
  rating: string
  year?: number
  confidence: number
}

export interface UserRating {
  platform: string
  rating: number
  review_count?: number
  confidence: number
}

