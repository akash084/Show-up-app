import { useCallback, useState } from 'react'
import { notes } from '../data/notes.js'

const KEY = 'showup:note'
const MAX_REFRESHES = 3 // per day (DESIGN.md section 5)

const todayKey = () => {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

// Same starting note all day, different from day to day.
const dailyIndex = (key) => [...key].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % notes.length

const load = () => {
  const date = todayKey()
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved?.date === date && saved.index < notes.length) return saved
  } catch {
    // Missing or unreadable: start fresh.
  }
  return { date, index: dailyIndex(date), refreshes: 0 }
}

const save = (state) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage unavailable: the note just lasts for this session.
  }
}

/** Today's note, kept for the whole day, plus a refresh that swaps it for another (3 times a day). */
export default function useDailyNote() {
  const [state, setState] = useState(load)

  const refresh = useCallback(() => {
    setState((prev) => {
      const cur = prev.date === todayKey() ? prev : load()
      if (cur.refreshes >= MAX_REFRESHES) return cur
      let index = Math.floor(Math.random() * (notes.length - 1))
      if (index >= cur.index) index += 1 // never the same note twice in a row
      const next = { date: cur.date, index, refreshes: cur.refreshes + 1 }
      save(next)
      return next
    })
  }, [])

  return {
    note: notes[state.index],
    refresh,
    refreshesLeft: MAX_REFRESHES - state.refreshes,
  }
}
