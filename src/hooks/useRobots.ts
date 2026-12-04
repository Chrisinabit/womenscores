import { useEffect } from 'react'

/**
 * Keeps a page out of the index while it is mounted — used by draft articles so
 * unpublished copy can be previewed in development without being picked up.
 * Removes any tag it did not create, then restores the page as it found it.
 */
export default function useRobots(noindex: boolean) {
  useEffect(() => {
    if (!noindex) return

    const existing = document.head.querySelector('meta[name="robots"]')
    const previous = existing?.getAttribute('content') ?? null

    if (existing) {
      existing.setAttribute('content', 'noindex, nofollow')
    } else {
      const meta = document.createElement('meta')
      meta.name = 'robots'
      meta.content = 'noindex, nofollow'
      document.head.appendChild(meta)
    }

    return () => {
      if (existing) {
        if (previous === null) existing.remove()
        else existing.setAttribute('content', previous)
        return
      }

      document.head.querySelector('meta[name="robots"]')?.remove()
    }
  }, [noindex])
}
