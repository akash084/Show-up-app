import { useCallback, useEffect, useState } from 'react'
import { startTimeTint } from '../lib/timeTint.js'

const KEY = 'showup:time-tint'

const read = () => {
  try {
    return localStorage.getItem(KEY) === 'on'
  } catch {
    return false
  }
}

/** 11 Time-of-day warmth setting (default off). Re-applies when the theme changes. */
export default function useTimeTint(theme) {
  const [on, setOnState] = useState(read)

  useEffect(() => (on ? startTimeTint() : undefined), [on, theme])

  const setOn = useCallback((next) => {
    try {
      localStorage.setItem(KEY, next ? 'on' : 'off')
    } catch {
      // Storage unavailable: lasts for this session.
    }
    setOnState(next)
  }, [])

  return [on, setOn]
}
