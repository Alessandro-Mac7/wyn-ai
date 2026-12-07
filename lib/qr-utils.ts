/**
 * QR Code Utility Functions
 *
 * Provides utilities for generating venue chat URLs and handling QR code operations
 * (download, copy to clipboard).
 */

/**
 * Generate venue chat URL
 */
export function getVenueChatUrl(slug: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://wyn.app'
  return `${baseUrl}/v/${slug}`
}

/**
 * Download QR code as PNG from canvas
 */
export function downloadQrCode(
  canvasRef: HTMLCanvasElement,
  fileName: string
): void {
  const url = canvasRef.toDataURL('image/png')
  const link = document.createElement('a')
  link.download = `${fileName}-qr.png`
  link.href = url
  link.click()
}

/**
 * Copy URL to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
