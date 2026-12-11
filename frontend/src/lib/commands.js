// Command menu items and filtering (DESIGN.md 16; reference boards CmdKOpen / CmdKTyping / CmdKNoResults).
// An item: { g: group, label, hint, kbd, d: icon path, tone: '' | 'ok' | 'go', kw: extra search words,
//            sugg: shown on an empty query, fn: what it does }

export const ICONS = {
  check: 'M8.5 12.3l2.4 2.4 4.6-4.9M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z',
  play: 'M8 5.5v13l10.5-6.5z',
  pause: 'M8 5.5v13M16 5.5v13',
  stop: 'M7 7h10v10H7z',
  plus: 'M12 5v14M5 12h14',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v2M12 19v2M3 12h2M19 12h2',
  side: 'M4 5h16v14H4zM9 5v14',
  go: 'M5 12h14M13 6l6 6-6 6',
  undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-2',
}

const ORDER = ['Timer', 'Habits', "Today's list", 'Actions', 'Go to']

/**
 * Every command for the app's current state.
 * ctx: { timer: { name, paused, leftText } | null, timingId, habits: [{ id, name, checked, mins }],
 *        tasks: [{ id, name, done, mins }], theme, collapsed, pages: [[label, kbd]], run: { ...handlers } }
 */
export function buildCommands(ctx) {
  const { timer, timingId, habits, tasks, theme, collapsed, pages, run } = ctx
  const all = []
  if (timer) {
    all.push({ g: 'Timer', label: (timer.paused ? 'Resume ' : 'Pause ') + timer.name, hint: timer.leftText + (timer.paused ? ' paused' : ' left'), d: timer.paused ? ICONS.play : ICONS.pause, tone: 'go', kw: 'timer', sugg: true, fn: timer.paused ? run.resume : run.pause })
    all.push({ g: 'Timer', label: 'Add 5 minutes', hint: '+5', d: ICONS.plus, kw: 'timer more extend', fn: run.plus })
    all.push({ g: 'Timer', label: 'Stop timer', d: ICONS.stop, kw: 'timer cancel end', fn: run.stop })
  }
  habits.forEach((h) => {
    all.push({ g: 'Habits', label: h.name, hint: h.checked ? 'Undo check-off' : 'Check off', d: h.checked ? ICONS.undo : ICONS.check, tone: h.checked ? '' : 'ok', sugg: !h.checked, fn: () => run.toggleHabit(h.id) })
    if (h.mins && !h.checked && timingId !== `h:${h.id}`)
      all.push({ g: 'Timer', label: 'Start ' + h.name, hint: `${h.mins}:00`, d: ICONS.play, kw: 'timer start', fn: () => run.start('habit', h.id, h.name, h.mins) })
  })
  tasks.forEach((t) => {
    all.push({ g: "Today's list", label: t.name, hint: t.done ? 'Undo check-off' : 'Check off', d: t.done ? ICONS.undo : ICONS.check, tone: t.done ? '' : 'ok', sugg: !t.done, fn: () => run.toggleTask(t.id) })
    if (t.mins && !t.done && timingId !== t.id)
      all.push({ g: 'Timer', label: 'Start ' + t.name, hint: `${t.mins}:00`, d: ICONS.play, kw: 'timer start', fn: () => run.start('task', t.id, t.name, t.mins) })
  })
  all.push({ g: 'Actions', label: 'Add a task', kbd: 'T', d: ICONS.plus, kw: 'new todo', sugg: true, fn: run.addTask })
  all.push({ g: 'Actions', label: 'Add a habit', kbd: 'H', d: ICONS.plus, kw: 'new', sugg: true, fn: run.addHabit })
  all.push({ g: 'Actions', label: theme === 'light' ? 'Switch to dark' : 'Switch to light', d: theme === 'light' ? ICONS.moon : ICONS.sun, kw: 'theme appearance mode', fn: run.toggleTheme })
  all.push({ g: 'Actions', label: collapsed ? 'Expand sidebar' : 'Collapse sidebar', d: ICONS.side, kw: 'sidebar rail', fn: run.toggleSidebar })
  pages.forEach(([label, kbd]) =>
    all.push({ g: 'Go to', label, kbd, d: ICONS.go, kw: label === 'Climb' ? 'page navigate open climb rank progress dashboard' : 'page navigate', fn: () => run.go(label) }),
  )
  return all
}

/**
 * What the menu shows for a query: groups in the spec's order, the flat list for keyboard moves, and whether
 * nothing matched. canAddTask: fewer than 5 tasks, so the last item may be Add "<text>" as a task.
 */
export function filterCommands(all, rawQuery, { canAddTask, addTask }) {
  const raw = rawQuery.trim()
  const q = raw.toLowerCase()
  let list = q
    ? all.filter((it) => `${it.label} ${it.kw ?? ''} ${it.g}`.toLowerCase().includes(q))
    : all.filter((it) => it.sugg)
  const none = !!q && list.length === 0
  if (q && canAddTask && !all.some((it) => it.label.toLowerCase() === q))
    list = [...list, { g: 'Actions', label: `Add “${raw}” as a task`, d: ICONS.plus, tone: 'go', fn: () => addTask(raw) }]

  const groups = []
  const flat = []
  ORDER.forEach((g) => {
    const items = list.filter((it) => it.g === g)
    if (!items.length) return
    groups.push({ name: !q && g === 'Actions' ? 'Quick add' : g, items })
    flat.push(...items)
  })
  return { groups, flat, none, q, raw }
}
