import { useState } from 'react'
import Sidebar from './layout/Sidebar.jsx'
import DateHeader from './home/DateHeader.jsx'
import ProgressSummary from './home/ProgressSummary.jsx'
import TodayNote from './home/TodayNote.jsx'
import HabitCard from './home/HabitCard.jsx'
import useTheme from '../hooks/useTheme.js'

// Placeholder seed data until habits come from the backend.
const initialHabits = [
  { id: 'read', name: 'Read', target: '10 pages', mode: 'standard', streak: 4, checked: false },
  { id: 'stretch', name: 'Stretch', target: '15 minutes', mode: 'challenge', streak: 6, checked: true },
  { id: 'journal', name: 'Journal', target: '1 line', mode: 'showup', streak: 0, checked: false },
  { id: 'walk', name: 'Walk outside', target: '20 minutes', mode: 'standard', streak: 1, checked: true },
]

const Home = () => {
  const [theme, setTheme] = useTheme()
  const [habits, setHabits] = useState(initialHabits)

  const toggleHabit = (id) =>
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, checked: !h.checked } : h)))

  const done = habits.filter((h) => h.checked).length

  return (
    <div className="flex min-h-dvh flex-wrap">
      <Sidebar theme={theme} onThemeChange={setTheme} />
      <main className="flex min-w-0 flex-[999_1_560px] flex-col gap-8 px-12 pb-16 pt-10">
        <DateHeader weekday="Thursday" date="19 November" />
        <ProgressSummary done={done} total={habits.length} />
        <TodayNote
          text="Showing up on a busy day is the whole game. You're already halfway there."
          challenge="do the next one before you open your phone."
        />
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4 p-0">
          {habits.map(({ id, ...habit }) => (
            <li key={id}>
              <HabitCard {...habit} onToggle={() => toggleHabit(id)} />
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}

export default Home
