import DateHeader from './home/DateHeader.jsx'
import ProgressSummary from './home/ProgressSummary.jsx'
import TodayNote from './home/TodayNote.jsx'
import HabitCard from './home/HabitCard.jsx'
import { targetFor } from '../data/seedHabits.js'

/** Today page (main column). Paused habits stay off Today. */
const Home = ({ habits: all, onToggle, onAdd }) => {
  const habits = all.filter((h) => !h.paused)
  const done = habits.filter((h) => h.checked).length

  return (
    <main className="flex min-w-0 flex-[999_1_560px] flex-col gap-8 px-12 pb-16 pt-10">
      <DateHeader weekday="Thursday" date="19 November" onAdd={onAdd} />
      <ProgressSummary done={done} total={habits.length} />
      <TodayNote
        text="Showing up on a busy day is the whole game. You're already halfway there."
        challenge="do the next one before you open your phone."
      />
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4 p-0">
        {habits.map((h) => (
          <li key={h.id}>
            <HabitCard name={h.name} target={targetFor(h)} mode={h.level} streak={h.streak} checked={h.checked} onToggle={() => onToggle(h.id)} />
          </li>
        ))}
      </ul>
    </main>
  )
}

export default Home
