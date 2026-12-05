import { useCallback, useState } from 'react'

const KEY = 'showup:sidebar'

const read = () => {
  try {
    return localStorage.getItem(KEY) === 'collapsed'
  } catch {
    return false
  }
}

/** Whether the sidebar is collapsed to its icon rail, and a toggle that remembers the choice. Default: open. */
export default function useSidebar() {
  const [collapsed, setCollapsed] = useState(read)

  const toggle = useCallback(() => {
    setCollapsed((was) => {
      const next = !was
      try {
        localStorage.setItem(KEY, next ? 'collapsed' : 'open')
      } catch {
        // Storage unavailable: the choice just lasts for this session.
      }
      return next
    })
  }, [])

  return [collapsed, toggle]
}
