import { useCallback, useState } from 'react'

const KEY = 'showup:theme'

// index.html sets data-theme before first paint; read it back as the initial state.
const readTheme = () => document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'

/** Current theme ('light' | 'dark') and a setter that applies and remembers it. */
export default function useTheme() {
  const [theme, setThemeState] = useState(readTheme)

  const setTheme = useCallback((next) => {
    document.documentElement.setAttribute('data-theme', next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // Storage unavailable: the choice just lasts for this session.
    }
    setThemeState(next)
  }, [])

  return [theme, setTheme]
}
