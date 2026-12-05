// Date helpers and per-day check-in state for the Week page. Weeks run Monday to Sunday.

export const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const DAY_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const MS_DAY = 86_400_000

export const startOfDay = (date) => {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

export const addDays = (date, n) => {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

/** Monday of the week containing `date`. */
export const startOfWeek = (date) => {
  const d = startOfDay(date)
  return addDays(d, -((d.getDay() + 6) % 7))
}

/** Whole days from `a` to `b` (rounded, so clock changes don't matter). */
export const daysBetween = (a, b) => Math.round((startOfDay(b) - startOfDay(a)) / MS_DAY)

const month = (d) => d.toLocaleDateString('en-GB', { month: 'long' })

/** "16 – 22 November", or "30 November – 6 December" across a month boundary. */
export const formatRange = (start) => {
  const end = addDays(start, 6)
  return start.getMonth() === end.getMonth()
    ? `${start.getDate()} – ${end.getDate()} ${month(end)}`
    : `${start.getDate()} ${month(start)} – ${end.getDate()} ${month(end)}`
}

const DONE_KIND = { standard: 'd', challenge: 'c', showup: 's' }

/**
 * State of one habit on one day:
 * 'd' done · 'c' done at Challenge · 's' done in Show Up Mode · 'm' missed ·
 * 't' today, not yet · 'f' still to come · null no record.
 */
export const dayStatus = (habit, day, today) => {
  const ago = daysBetween(day, today)
  if (ago < 0) return 'f'
  if (ago === 0) return habit.checked ? DONE_KIND[habit.level] : 't'
  return habit.past?.[ago - 1] ?? null
}

export const isDone = (status) => status === 'd' || status === 'c' || status === 's'

/** How many days back any habit has a record. */
export const historyDays = (habits) => Math.max(0, ...habits.map((h) => h.past?.length ?? 0))
