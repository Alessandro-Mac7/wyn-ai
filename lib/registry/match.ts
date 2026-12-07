// ============================================
// WYN - Matching a venue's list entry to a registry label
// A restaurateur writes "Cirò Riserva Duca Sanfelice, Librandi"; the registry
// holds the label "Duca Sanfelice" of the producer "Librandi". The match is
// deliberately strict: a wrong link would put another wine's profile on the
// table, a missing one only leaves the wine without a profile.
// ============================================

import type { WineType } from '@/types'
import { slugify } from './sheet'

export interface ListEntry {
  name: string
  producer: string | null
  wine_type: WineType
}

export interface LabelCandidate {
  id: string
  name: string
  wine_type: WineType
  producer_name: string
}

/** Words that say what a company is, not which one. */
const COMPANY_WORDS = new Set([
  'cantina', 'cantine', 'azienda', 'agricola', 'vinicola', 'vitivinicola', 'vini', 'wines', 'tenuta', 'tenute',
  'vigneti', 'vignaioli', 'societa', 'srl', 'e',
])
/** Words a list adds around the name of the wine. */
const LIST_WORDS = new Set(['doc', 'docg', 'igt', 'igp', 'dop', 'vino'])

function words(text: string, drop: Set<string>): Set<string> {
  return new Set(
    slugify(text)
      .split('-')
      .filter((word) => word && !drop.has(word) && !/^(19|20)\d\d$/.test(word))
  )
}

const within = (inner: Set<string>, outer: Set<string>) => inner.size > 0 && Array.from(inner).every((word) => outer.has(word))

/**
 * The label a list entry stands for, or null when none or more than one fits.
 * The producer must be the same company; then the label whose name is wholly
 * contained in the entry wins, the longest name first.
 */
export function matchLabel(entry: ListEntry, labels: LabelCandidate[]): string | null {
  if (!entry.producer) return null
  const producer = words(entry.producer, COMPANY_WORDS)
  const name = words(`${entry.name} ${entry.producer}`, LIST_WORDS)

  const fits = labels
    .filter((label) => label.wine_type === entry.wine_type)
    .filter((label) => {
      const theirs = words(label.producer_name, COMPANY_WORDS)
      return within(producer, theirs) || within(theirs, producer)
    })
    .map((label) => ({ id: label.id, words: words(label.name, LIST_WORDS) }))
    .filter((label) => within(label.words, name))
    .sort((a, b) => b.words.size - a.words.size)

  if (fits.length === 0) return null
  if (fits.length > 1 && fits[1].words.size === fits[0].words.size) return null
  return fits[0].id
}
