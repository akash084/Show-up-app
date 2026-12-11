// Placeholder habits until they come from the backend. One shape is shared by Today, Week and Habits:
// { id, name, cat, std, ch, su, level: 'standard'|'challenge'|'showup', streak, paused?, checked?, past? }
// past: one letter per earlier day, yesterday first: d done, c done at Challenge, s done in Show Up Mode, m missed.
// Today's state is `checked`; days older than `past` have no record (for example, before the habit was added).
export const seedHabits = [
  { id: 'read', name: 'Read', cat: 'Mind', std: '10 pages', ch: '20 pages', su: '1 page', level: 'standard', streak: 4, checked: false, past: 'ddddmddddmdddddddmdd' },
  { id: 'stretch', name: 'Stretch', cat: 'Body', std: '10 minutes', ch: '15 minutes', su: '2 minutes', level: 'challenge', streak: 6, checked: true, past: 'cccccmdccccdcccccdcc' },
  { id: 'journal', name: 'Journal', cat: 'Mind', std: '3 lines', ch: '5 lines', su: '1 line', level: 'showup', streak: 0, checked: false, past: 'mmsdsdmmdsddsmdddsdd' },
  { id: 'walk', name: 'Walk outside', cat: 'Body', std: '20 minutes', ch: '30 minutes', su: '2 minutes', level: 'standard', streak: 1, checked: true, past: 'mdddmddmdddmddddmddd' },
  { id: 'call', name: 'Call a friend', cat: 'People', std: '10 minutes', ch: '20 minutes', su: '2 minutes', level: 'standard', streak: 3, checked: false, paused: true, past: 'dddmdddmdddd' },
]

/** The target text a habit shows for its current level. */
export const targetFor = (h) => ({ standard: h.std, challenge: h.ch, showup: h.su })[h.level]

/** The leading number of a target ("10 pages" -> 10), or null when there isn't one. Cards show this alone. */
export const targetNumber = (text = '') => {
  const m = String(text).match(/\d+(?:\.\d+)?/)
  return m ? Number(m[0]) : null
}

const MINUTES = /^\s*(\d+(?:\.\d+)?)\s*(m|min|mins|minute|minutes)\b/i

/**
 * Minutes a habit's timer runs for at its current level: the target itself when it is in minutes
 * (Stretch 15, Walk 20), otherwise 2 in Show Up Mode (about two minutes), otherwise 0 (no timer).
 */
export const timerMinutesFor = (h) => {
  const m = String(targetFor(h) ?? '').match(MINUTES)
  if (m) return Number(m[1])
  return h.level === 'showup' ? 2 : 0
}
