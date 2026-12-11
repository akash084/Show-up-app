import DateHeader from './home/DateHeader.jsx'
import ProgressSummary from './home/ProgressSummary.jsx'
import TodayNote from './home/TodayNote.jsx'
import HabitCard from './home/HabitCard.jsx'
import EmptyToday from './home/EmptyToday.jsx'
import TodayList from './home/TodayList.jsx'
import { chipClass } from '../lib/chip.js'
import { targetFor, targetNumber, timerMinutesFor } from '../data/seedHabits.js'
import useDailyNote from '../hooks/useDailyNote.js'

/**
 * Today page content (App renders the main column and the sticky top bar). Paused habits stay off Today.
 * enteringId: a just-added habit, whose card slides in. timerFor / timerActions / justId / pending come from
 * App's single timer (DESIGN.md 14); list is useTodayList().
 */
const Home = ({ habits: all, onToggle, onAdd, enteringId, timerFor, timerActions, justId, pending, list, taskInputRef }) => {
  const habits = all.filter((h) => !h.paused)
  const done = habits.filter((h) => h.checked).length
  const today = new Date()
  const { note, refresh, refreshesLeft } = useDailyNote()

  return (
    <>
      <DateHeader
        weekday={today.toLocaleDateString('en-GB', { weekday: 'long' })}
        date={today.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}
      />

      {pending && (
        <div
          role="alertdialog"
          aria-label="Switch timer"
          className="flex flex-wrap items-center justify-between gap-2.5 rounded-[14px] border-[1.5px] border-accent bg-surface py-2.5 pl-4 pr-3 text-sm font-bold"
        >
          <span>
            Stop the {pending.current} timer and start {pending.next}?
          </span>
          <span className="flex gap-1.5">
            <button type="button" className={chipClass('quiet')} onClick={pending.keep}>
              Keep current
            </button>
            <button type="button" className={chipClass('go')} onClick={pending.go} autoFocus>
              Switch
            </button>
          </span>
        </div>
      )}

      {habits.length === 0 ? (
        <EmptyToday onAdd={onAdd} />
      ) : (
        <>
          <ProgressSummary done={done} total={habits.length} />
          <TodayNote text={note.text} challenge={note.challenge} onRefresh={refresh} refreshesLeft={refreshesLeft} />
          <ul aria-label="Habits" className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4 p-0">
            {habits.map((h) => {
              const mins = timerMinutesFor(h)
              return (
                <li key={h.id} className={`rounded-[18px] ${h.id === enteringId ? 'card-enter' : ''}`}>
                  <HabitCard
                    name={h.name}
                    target={targetFor(h)}
                    number={targetNumber(targetFor(h))}
                    baseNumber={targetNumber(h.level === 'challenge' ? h.ch : h.std)}
                    showupNumber={targetNumber(h.su)}
                    mode={h.level}
                    streak={h.streak}
                    checked={h.checked}
                    onToggle={() => onToggle(h.id)}
                    timer={mins > 0 ? timerFor('habit', h.id, mins, h.checked) : undefined}
                    timerActions={timerActions('habit', h.id, h.name, mins)}
                    just={justId === `h:${h.id}`}
                  />
                </li>
              )
            })}
          </ul>
        </>
      )}

      <TodayList ref={taskInputRef} list={list} timerFor={timerFor} timerActions={timerActions} justId={justId} />
    </>
  )
}

export default Home
