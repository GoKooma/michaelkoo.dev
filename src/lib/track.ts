/**
 * Sends a custom event to Google Analytics when it's loaded (live site only); otherwise does
 * nothing. Events in use:
 *   contact_sent   the contact form went through
 *   hero_move      a visitor clicked the hero to move B (once per page view)
 */
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

export function track(name: string, params: Record<string, string | number> = {}) {
  window.gtag?.('event', name, params)
}
