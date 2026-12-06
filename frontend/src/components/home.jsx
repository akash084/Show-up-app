import DateHeader from './home/DateHeader.jsx'
import ProgressSummary from './home/ProgressSummary.jsx'
import TodayNote from './home/TodayNote.jsx'
import HabitCard from './home/HabitCard.jsx'
import EmptyToday from './home/EmptyToday.jsx'
import { targetFor } from '../data/seedHabits.js'
import useDailyNote from '../hooks/useDailyNote.js'

/** Today page (main column). Paused habits stay off Today. enteringId: a just-added habit, whose card slides in. */
const Home = ({ habits: all, onToggle, onAdd, enteringId }) => {
  const habits = all.filter((h) => !h.paused)
  const done = habits.filter((h) => h.checked).length
  const today = new Date()
  const { note, refresh, refreshesLeft } = useDailyNote()

  return (
    <main className="flex min-w-0 flex-[999_1_560px] flex-col gap-8 px-12 pb-16 pt-10">
      <DateHeader
        weekday={today.toLocaleDateString('en-GB', { weekday: 'long' })}
        date={today.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}
        onAdd={onAdd}
      />
      {habits.length === 0 ? (
        <EmptyToday onAdd={onAdd} />
      ) : (
        <>
          <ProgressSummary done={done} total={habits.length} />
          <TodayNote text={note.text} challenge={note.challenge} onRefresh={refresh} refreshesLeft={refreshesLeft} />
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4 p-0">
            {habits.map((h) => (
              <li key={h.id} className={`rounded-[18px] ${h.id === enteringId ? 'card-enter' : ''}`}>
                <HabitCard
                  name={h.name}
                  target={targetFor(h)}
                  baseTarget={h.level === 'challenge' ? h.ch : h.std}
                  showupTarget={h.su}
                  mode={h.level}
                  streak={h.streak}
                  checked={h.checked}
                  onToggle={() => onToggle(h.id)}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}

export default Home
