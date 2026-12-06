import { useState } from 'react'
import Button from '../ui/Button.jsx'
import HabitsTable from './HabitsTable.jsx'
import EditHabitDrawer from './EditHabitDrawer.jsx'

const filters = ['All', 'Mind', 'Body', 'Home', 'People']

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
)

/** Habits page (main column only; the sidebar lives in App). */
const HabitsPage = ({ habits, setHabits, onAdd, onNotify }) => {
  const [filter, setFilter] = useState('All')
  const [editingId, setEditingId] = useState(null)

  const active = habits.filter((h) => !h.paused).length
  const count = (c) => (c === 'All' ? habits.length : habits.filter((h) => h.cat === c).length)
  const shown = filter === 'All' ? habits : habits.filter((h) => h.cat === filter)
  // Paused habits sort to the bottom (stable, so the rest keep their order).
  const visible = [...shown.filter((h) => !h.paused), ...shown.filter((h) => h.paused)]
  const editing = habits.find((h) => h.id === editingId) ?? null

  const togglePause = (id) => setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, paused: !h.paused } : h)))
  const save = (next) => {
    setHabits((prev) => prev.map((h) => (h.id === next.id ? next : h)))
    setEditingId(null)
  }

  const remove = (id) => {
    const index = habits.findIndex((h) => h.id === id)
    const habit = habits[index]
    setHabits((prev) => prev.filter((h) => h.id !== id))
    setEditingId(null)
    onNotify(`Deleted ${habit.name}`, () =>
      setHabits((prev) => {
        const next = [...prev]
        next.splice(Math.min(index, next.length), 0, habit)
        return next
      }),
    )
  }

  return (
    <main className="flex min-w-0 flex-[999_1_560px] flex-col gap-7 px-12 pb-16 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-bold uppercase tracking-[0.1em] text-ink-2">Manage</span>
          <h1 className="m-0 font-display text-5xl font-normal leading-[52px] tracking-[-0.02em]">Habits</h1>
          <p className="m-0 mt-1 text-[15px] text-ink-2" aria-live="polite">
            <span className="font-display text-xl font-semibold text-ink">{active}</span> active ·{' '}
            <span className="font-display text-xl font-semibold text-ink">{habits.length - active}</span> paused
          </p>
        </div>
        <Button onClick={onAdd}>
          <PlusIcon />
          Add a habit
        </Button>
      </div>

      <div role="radiogroup" aria-label="Filter by category" className="flex flex-wrap gap-2">
        {filters.map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={filter === c}
            onClick={() => setFilter(c)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-line px-4 text-[15px] font-bold transition hover:bg-surface aria-checked:border-ink aria-checked:bg-ink aria-checked:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          >
            {c}
            <span className="text-[13px] font-normal opacity-80">{count(c)}</span>
          </button>
        ))}
      </div>

      <HabitsTable habits={visible} onEdit={setEditingId} onTogglePause={togglePause} />

      <div className="flex flex-wrap gap-x-8 gap-y-3 text-[13px] leading-[19px] text-ink-2">
        <p className="m-0 max-w-[380px]">Paused habits keep their streak history and stay off Today until you resume them.</p>
        <p className="m-0 max-w-[380px]">
          After 2 missed days a habit switches to its Show Up Mode target. After 5 days in a row, it offers the Challenge.
        </p>
      </div>

      <EditHabitDrawer habit={editing} onSave={save} onDelete={remove} onClose={() => setEditingId(null)} />
    </main>
  )
}

export default HabitsPage
