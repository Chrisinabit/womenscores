import { useEffect } from 'react'

/**
 * Injects a JSON-LD block into <head> for the lifetime of the route and removes
 * it on unmount, so SPA navigation never leaves a stale Article behind or stacks
 * duplicates. The static WebSite entity in index.html is unaffected — this is for
 * per-page entities that only exist once the route has rendered.
 */
export default function useStructuredData(id: string, data: Record<string, unknown> | null) {
  // Serialise outside the effect: an object literal is a new identity on every
  // render, which would tear the script down and rebuild it continuously.
  const payload = data === null ? null : JSON.stringify(data)

  useEffect(() => {
    if (payload === null) return

    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.id = id
    script.textContent = payload
    document.head.appendChild(script)

    return () => {
      script.remove()
    }
  }, [id, payload])
}
