/**
 * Embeddings module for text vectorization
 * Uses OpenAI text-embedding-3-small for semantic search and similarity
 */

import { createHash } from 'crypto'
import {
  EMBEDDING_MODEL,
  EMBEDDING_MAX_RETRIES,
  EMBEDDING_RETRY_DELAY_MS,
} from '@/config/constants'

// ============================================
// TYPES
// ============================================

interface EmbeddingResponse {
  object: string
  data: Array<{
    object: string
    embedding: number[]
    index: number
  }>
  model: string
  usage: {
    prompt_tokens: number
    total_tokens: number
  }
}

// ============================================
// OPENAI EMBEDDINGS CLIENT
// ============================================

/**
 * Calls OpenAI Embeddings API with retry logic
 */
async function callEmbeddingsAPI(
  texts: string[],
  attempt: number = 0
): Promise<number[][]> {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY not configured')
  }

  try {
    const response = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: EMBEDDING_MODEL,
        input: texts,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('OpenAI Embeddings API error:', response.status, errorText)

      // Don't retry on client errors (4xx)
      if (response.status >= 400 && response.status < 500) {
        throw new Error(`OpenAI Embeddings API error: ${response.status}`)
      }

      // Retry on server errors (5xx) or rate limits (429)
      if (attempt < EMBEDDING_MAX_RETRIES - 1) {
        const delay = EMBEDDING_RETRY_DELAY_MS * Math.pow(2, attempt)
        console.error(
          `Embeddings API call failed (attempt ${attempt + 1}/${EMBEDDING_MAX_RETRIES}), retrying in ${delay}ms...`
        )
        await new Promise((resolve) => setTimeout(resolve, delay))
        return callEmbeddingsAPI(texts, attempt + 1)
      }

      throw new Error(`OpenAI Embeddings API error: ${response.status}`)
    }

    const data: EmbeddingResponse = await response.json()

    if (!data.data || !Array.isArray(data.data)) {
      throw new Error('Invalid OpenAI Embeddings response format')
    }

    // Sort by index to ensure correct order (API may return out of order)
    const sortedData = data.data.sort((a, b) => a.index - b.index)

    // Extract embeddings
    return sortedData.map((item) => item.embedding)
  } catch (error) {
    // If we've exhausted retries, throw the error
    if (attempt >= EMBEDDING_MAX_RETRIES - 1) {
      throw error
    }

    // Check if error is retryable
    const message = error instanceof Error ? error.message : String(error)
    if (message.includes('400') || message.includes('401') || message.includes('403')) {
      throw error
    }

    // Retry on network errors or server errors
    const delay = EMBEDDING_RETRY_DELAY_MS * Math.pow(2, attempt)
    console.error(
      `Embeddings API call failed (attempt ${attempt + 1}/${EMBEDDING_MAX_RETRIES}), retrying in ${delay}ms...`
    )
    await new Promise((resolve) => setTimeout(resolve, delay))
    return callEmbeddingsAPI(texts, attempt + 1)
  }
}

// ============================================
// PUBLIC API
// ============================================

/**
 * Embeds a single text using OpenAI text-embedding-3-small
 *
 * @param text - Text to embed
 * @returns 1536-dimensional embedding vector
 * @throws Error if API call fails after retries
 */
export async function embedText(text: string): Promise<number[]> {
  if (!text || text.trim().length === 0) {
    throw new Error('Cannot embed empty text')
  }

  const embeddings = await callEmbeddingsAPI([text])
  return embeddings[0]
}

/**
 * Generates a SHA-256 hash of text content for change detection
 * Use this to detect if content has changed and needs re-embedding
 *
 * @param text - Text to hash
 * @returns Hex string hash
 */
export function generateContentHash(text: string): string {
  return createHash('sha256').update(text.trim()).digest('hex')
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Checks if OpenAI API key is configured
 * Useful for feature availability checks
 */
export function isEmbeddingAvailable(): boolean {
  return !!process.env.OPENAI_API_KEY
}
