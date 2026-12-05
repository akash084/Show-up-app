// Placeholder habits until they come from the backend. One shape is shared by Today and Habits:
// { id, name, cat, std, ch, su, level: 'standard'|'challenge'|'showup', streak, paused?, checked? }
export const seedHabits = [
  { id: 'read', name: 'Read', cat: 'Mind', std: '10 pages', ch: '20 pages', su: '1 page', level: 'standard', streak: 4, checked: false },
  { id: 'stretch', name: 'Stretch', cat: 'Body', std: '10 minutes', ch: '15 minutes', su: '2 minutes', level: 'challenge', streak: 6, checked: true },
  { id: 'journal', name: 'Journal', cat: 'Mind', std: '3 lines', ch: '5 lines', su: '1 line', level: 'showup', streak: 0, checked: false },
  { id: 'walk', name: 'Walk outside', cat: 'Body', std: '20 minutes', ch: '30 minutes', su: '2 minutes', level: 'standard', streak: 1, checked: true },
  { id: 'call', name: 'Call a friend', cat: 'People', std: '10 minutes', ch: '20 minutes', su: '2 minutes', level: 'standard', streak: 3, checked: false, paused: true },
]

/** The target text a habit shows for its current level. */
export const targetFor = (h) => ({ standard: h.std, challenge: h.ch, showup: h.su })[h.level]
