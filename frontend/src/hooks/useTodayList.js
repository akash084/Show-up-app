import { useCallback, useEffect, useState } from 'react'

// Today's list (DESIGN.md section 14): a small list for one day, never overdue.
// Task: { id, name, mins, tiny, done, byTimer, top }
// Stored as { date, tasks, leftover } under showup:tasks. On a new day, unfinished tasks move to `leftover`
// for the morning prompt and finished ones are dropped.
const KEY = 'showup:tasks'
export const MAX_TASKS = 5

const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`

const load = () => {
  let saved = null
  try {
    saved = JSON.parse(localStorage.getItem(KEY))
  } catch {
    // Unreadable or missing: start empty.
  }
  const today = dayKey()
  if (!saved) return { date: today, tasks: [], leftover: [] }
  if (saved.date === today) return { leftover: [], ...saved }
  const left = saved.tasks.filter((t) => !t.done).map((t) => ({ ...t, byTimer: false }))
  return { date: today, tasks: [], leftover: left }
}

export default function useTodayList() {
  const [state, setState] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      // Storage unavailable: the list just lasts for this session.
    }
  }, [state])

  const { tasks, leftover } = state
  const update = (fn) => setState((s) => ({ ...s, tasks: fn(s.tasks) }))

  /** The first task added (to an empty list) is the most important one. Returns the new task's id. */
  const add = useCallback(({ name, mins = 0, tiny = false }) => {
    const id = `t${Date.now()}`
    setState((s) => {
      if (s.tasks.length >= MAX_TASKS) return s
      const task = { id, name, mins, tiny, done: false, byTimer: false, top: s.tasks.length === 0 }
      return { ...s, tasks: [...s.tasks, task] }
    })
    return id
  }, [])

  const remove = useCallback((id) => update((ts) => ts.filter((t) => t.id !== id)), [])
  const toggle = useCallback((id) => update((ts) => ts.map((t) => (t.id === id ? { ...t, done: !t.done, byTimer: false } : t))), [])
  const finishByTimer = useCallback((id) => update((ts) => ts.map((t) => (t.id === id ? { ...t, done: true, byTimer: true } : t))), [])
  const uncheck = useCallback((id) => update((ts) => ts.map((t) => (t.id === id ? { ...t, done: false, byTimer: false } : t))), [])

  /** Bring yesterday's unfinished tasks in front of today's, within the 5 cap. */
  const carryOver = useCallback(() => {
    setState((s) => {
      const merged = [...s.leftover, ...s.tasks].slice(0, MAX_TASKS)
      // Keep a single star: the first starred task, or the first task if none is starred.
      const star = Math.max(0, merged.findIndex((t) => t.top))
      return { ...s, tasks: merged.map((t, i) => ({ ...t, top: i === star })), leftover: [] }
    })
  }, [])
  const letGo = useCallback(() => setState((s) => ({ ...s, leftover: [] })), [])

  return { tasks, leftover, add, remove, toggle, finishByTimer, uncheck, carryOver, letGo }
}
