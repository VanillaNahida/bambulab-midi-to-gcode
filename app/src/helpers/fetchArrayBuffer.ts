const DEFAULT_TIMEOUT_MS = 20000

/**
 * fetch() with a timeout.
 *
 * Startup awaits the default SoundFont, so a blackholed connection (for
 * example a blocked CDN) must never leave the app hanging on "Initializing...".
 */
export async function fetchArrayBuffer(
  url: string,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<ArrayBuffer> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) {
      throw new Error(`Failed to fetch ${url}: HTTP ${response.status}`)
    }
    return await response.arrayBuffer()
  } finally {
    clearTimeout(timer)
  }
}
