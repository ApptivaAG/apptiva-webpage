export function portableTextLinkTarget(href?: string): '_blank' | undefined {
  if (!href?.startsWith('http')) return undefined

  try {
    const url = new URL(href)
    if (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      (url.hostname === 'apptiva.ch' || url.hostname === 'www.apptiva.ch')
    ) {
      return undefined
    }
  } catch {
    // Preserve the existing new-tab behavior for malformed HTTP links.
  }

  return '_blank'
}
