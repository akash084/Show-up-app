// One timer at a time for habits and Today's list (DESIGN.md section 14). Stores the end time, not a counter,
// so it stays accurate in background tabs and survives a reload.
// Timer shape: { kind: 'habit' | 'task', id, name, totalMs, endsAt, pausedLeftMs, speed }
// speed > 1 runs timer time faster than the clock (the landing demo uses 30x); endsAt stays real time.
import { useCallback, useEffect, useRef, useState } from 'react'

const KEY = 'showup:timer'

const load = () => {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const save = (t) => {
  try {
    if (t) localStorage.setItem(KEY, JSON.stringify(t))
    else localStorage.removeItem(KEY)
  } catch {
    // Storage unavailable: the timer just lasts for this session.
  }
}

export const leftMs = (t, now = Date.now()) => {
  if (!t) return 0
  if (t.pausedLeftMs !== null) return t.pausedLeftMs
  return Math.max(0, ((t.endsAt ?? now) - now) * (t.speed ?? 1))
}

/** 552000 -> "9:12" */
export const fmt = (ms) => {
  const s = Math.ceil(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** "9:12" -> "9 minutes 12 seconds" for accessible names. */
export const spokenTime = (ms) => {
  const s = Math.ceil(ms / 1000)
  const m = Math.floor(s / 60)
  const r = s % 60
  const parts = []
  if (m) parts.push(`${m} minute${m === 1 ? '' : 's'}`)
  if (r || !m) parts.push(`${r} second${r === 1 ? '' : 's'}`)
  return parts.join(' ')
}

/**
 * onFinish(timer) runs once when time is up (also on load, if it ran out while the app was closed);
 * use it to check the item off and show the "Done: … · Undo" toast. onHalfway(timer, leftMs) runs once per timer.
 */
export function useTimer({ onFinish, onHalfway, persist = true, speed = 1 } = {}) {
  // persist: false keeps the timer in memory only and leaves the tab title alone (sample data, e.g. the landing demo).
  const [timer, setTimer] = useState(() => (persist ? load() : null))
  const [now, setNow] = useState(() => Date.now())
  const cb = useRef({ onFinish, onHalfway })
  useEffect(() => {
    cb.current = { onFinish, onHalfway }
  })
  // Guards so StrictMode's double effects (and the 250ms tick) never fire the same moment twice.
  const finished = useRef(null)
  const halfway = useRef(null)
  const prevLeft = useRef(0)

  useEffect(() => {
    if (persist) save(timer)
  }, [timer, persist])

  useEffect(() => {
    if (!timer || timer.pausedLeftMs !== null) return
    const key = `${timer.id}:${timer.endsAt}`
    const tick = () => {
      const n = Date.now()
      setNow(n)
      const left = leftMs(timer, n)
      if (left <= 0) {
        if (finished.current === key) return
        finished.current = key
        setTimer(null)
        cb.current.onFinish?.(timer)
        return
      }
      // Only when crossing the midpoint while open, not when a reload lands past it.
      const half = timer.totalMs / 2
      if (prevLeft.current > half && left <= half && halfway.current !== key) {
        halfway.current = key
        cb.current.onHalfway?.(timer, left)
      }
      prevLeft.current = left
    }
    prevLeft.current = leftMs(timer)
    tick()
    const id = window.setInterval(tick, Math.max(50, 250 / (timer.speed ?? 1)))
    return () => window.clearInterval(id)
  }, [timer])

  // Countdown in the tab title while a timer exists ("9:12 · Show Up").
  const label = fmt(leftMs(timer, now))
  useEffect(() => {
    if (!timer || !persist) return
    const base = document.title.replace(/^\d+:\d{2} · /, '')
    document.title = `${label} · ${base}`
    return () => {
      document.title = base
    }
  }, [timer, label, persist])

  const start = useCallback((target, minutes) => {
    const totalMs = minutes * 60_000
    setNow(Date.now())
    setTimer({ ...target, totalMs, endsAt: Date.now() + totalMs / speed, pausedLeftMs: null, speed })
  }, [speed])
  const pause = useCallback(
    () => setTimer((t) => (t && t.pausedLeftMs === null ? { ...t, pausedLeftMs: leftMs(t), endsAt: null } : t)),
    [],
  )
  const resume = useCallback(() => {
    setNow(Date.now())
    setTimer((t) => (t && t.pausedLeftMs !== null ? { ...t, endsAt: Date.now() + t.pausedLeftMs / (t.speed ?? 1), pausedLeftMs: null } : t))
  }, [])
  const addMinutes = useCallback(
    (m = 5) =>
      setTimer((t) => {
        if (!t) return t
        const add = m * 60_000
        return t.pausedLeftMs !== null
          ? { ...t, totalMs: t.totalMs + add, pausedLeftMs: t.pausedLeftMs + add }
          : { ...t, totalMs: t.totalMs + add, endsAt: (t.endsAt ?? Date.now()) + add / (t.speed ?? 1) }
      }),
    [],
  )
  const stop = useCallback(() => setTimer(null), [])

  const left = leftMs(timer, now)
  return {
    timer,
    left,
    label,
    progress: timer ? 1 - left / timer.totalMs : 0,
    isRunning: !!timer && timer.pausedLeftMs === null,
    isPaused: !!timer && timer.pausedLeftMs !== null,
    start,
    pause,
    resume,
    addMinutes,
    stop,
  }
}
