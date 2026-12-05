import { useEffect, useState } from 'react'

// Add ?splash to the URL to hold the loading screen for this long (to preview the animation).
const PREVIEW_MS = 3000

/** True once the web fonts have loaded, so the page never paints in fallback fonts behind the splash. */
export default function useAppReady() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    const preview = new URLSearchParams(location.search).has('splash')
    const fonts = document.fonts?.ready ?? Promise.resolve()
    const hold = new Promise((r) => setTimeout(r, preview ? PREVIEW_MS : 0))
    Promise.all([fonts, hold]).then(() => {
      if (!cancelled) setReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  return ready
}
