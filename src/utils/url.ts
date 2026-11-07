const SAFE_PROTOCOLS = new Set(['http:', 'https:'])

/**
 * The URL, if it's safe to open from a link or `window.open`: http(s) only, so a `javascript:` or
 * `data:` URL stored in a record (an attachment, a logo) can never run in the app. Returns
 * undefined for anything else, including text that isn't a URL.
 */
export function safeUrl(value: string | null | undefined): string | undefined {
  if (!value) {
    return undefined
  }

  try {
    const url = new URL(value, window.location.origin)

    return SAFE_PROTOCOLS.has(url.protocol) ? url.href : undefined
  } catch {
    return undefined
  }
}
