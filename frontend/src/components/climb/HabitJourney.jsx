// One habit's journey (route /climb/<habit id>), opened from its mountain on Your climb.
// Its mountain at full size with named camps, where it stands on the climb, numbers from its record, the camps
// one by one, and every recorded day as a trail of check-ins. Reads `past` (data/seedHabits.js): one letter per
// earlier day, yesterday first. Styles: src/styles/climb.css (.cp-j*).
import { useEffect, useRef } from 'react'
import MountainScene from './MountainScene.jsx'
import ModeBadge from '../ui/ModeBadge.jsx'
import { href } from '../../lib/paths.js'
import { Circle } from '../week/WeekGrid.jsx'
import { SUMMIT_DAY, CAMPS, plural } from '../../lib/climb.js'
import { targetFor } from '../../data/seedHabits.js'
import { addDays, isDone, startOfDay } from '../../data/week.js'

const DONE_KIND = { standard: 'd', challenge: 'c', showup: 's' }
const WORDS = { d: 'done', c: 'done at Challenge', s: 'done in Show Up Mode', m: 'missed', t: 'not done yet' }

const WAYPOINTS = [
  { day: CAMPS[0], name: 'Camp 1', line: 'One full week. The start is behind you.' },
  { day: CAMPS[1], name: 'Camp 2', line: 'Three weeks. The routine has a shape now.' },
  { day: CAMPS[2], name: 'Camp 3', line: 'Forty days. Past the long middle, where most climbs stall.' },
  { day: SUMMIT_DAY, name: 'Summit', line: 'Day 66: the median time for a daily habit to feel automatic (Lally et al., 2010).' },
]

const dayLabel = (d) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

/** Numbers from the record: days oldest first, ending today. */
function readRecord(habit) {
  const today = startOfDay(new Date())
  const todayStatus = habit.checked ? DONE_KIND[habit.level] : 't'
  const states = [...(habit.past ?? '')].reverse().concat(todayStatus)
  const days = states.map((status, i) => ({ status, date: addDays(today, i - (states.length - 1)) }))
  // Today not done yet is still open, so it never counts against the record.
  const closed = todayStatus === 't' ? states.slice(0, -1) : states

  let run = 0
  let best = 0
  let missedTwice = 0
  closed.forEach((s, i) => {
    run = isDone(s) ? run + 1 : 0
    best = Math.max(best, run)
    if (s === 'm' && closed[i - 1] === 'm') missedTwice++
  })
  const done = closed.filter(isDone).length
  return {
    days,
    best: Math.max(best, habit.streak),
    done,
    recorded: closed.length,
    showup: closed.filter((s) => s === 's').length,
    challenge: closed.filter((s) => s === 'c').length,
    missedTwice,
  }
}

export default function HabitJourney({ habit, onBack, onNavigate }) {
  const heading = useRef(null)
  // Arriving from a card: start at the top, with focus on the page's heading.
  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [habit?.id])

  const back = (
    <a
      href={href('/climb')}
      className="cp-j-back"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        e.preventDefault()
        onBack()
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 12H5M11 6l-6 6 6 6" />
      </svg>
      Your climb
    </a>
  )

  if (!habit) {
    return (
      <>
        {back}
        <h1 ref={heading} tabIndex={-1}>
          This habit isn&apos;t here
        </h1>
        <p className="cp-sub">It may have been removed. Every habit you track has a mountain on Your climb.</p>
      </>
    )
  }

  const streak = habit.streak
  const up = streak >= SUMMIT_DAY
  const next = WAYPOINTS.find((w) => streak < w.day)
  const r = readRecord(habit)
  const pct = Math.min(100, Math.round((streak / SUMMIT_DAY) * 100))
  // First day of the current climb: today if it is already ticked, otherwise the run ended yesterday.
  const startedOn = streak > 0 ? addDays(startOfDay(new Date()), -(streak - (habit.checked ? 1 : 0))) : null

  return (
    <>
      {back}
      <header className="cp-top">
        <div>
          <p className="cp-j-eyebrow">
            {habit.cat ? `${habit.cat} · ` : ''}
            <ModeBadge mode={habit.level} paused={habit.paused} className="gap-1.5 text-[13px]" />
          </p>
          <h1 ref={heading} tabIndex={-1}>
            {habit.name}
          </h1>
          <p className="cp-sub">
            {targetFor(habit)} a day.{' '}
            {startedOn ? `On this climb since ${dayLabel(startedOn)}.` : 'A fresh start: check it off today to take the first step.'}
          </p>
        </div>
        {!habit.checked && !habit.paused && (
          <button type="button" className="cp-j-cta" onClick={() => onNavigate('Today')}>
            Check in on Today
          </button>
        )}
      </header>

      <div className="cp-j-grid">
        <section className="cp-card cp-j-mt" aria-labelledby="cp-j-where">
          <MountainScene streak={streak} labels />
          <h2 id="cp-j-where">{up ? 'Summit reached' : `Day ${streak} of ${SUMMIT_DAY}`}</h2>
          <div className="cp-xp">
            <div className="cp-bar" role="progressbar" aria-labelledby="cp-j-next" aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct}>
              <div className="cp-fill" style={{ width: `${pct}%` }} />
            </div>
            <p id="cp-j-next">
              {next
                ? `${plural(next.day - streak, 'day')} to ${next.name} (day ${next.day}).`
                : `${plural(streak, 'day')} in a row. You live up here now.`}
            </p>
          </div>
        </section>

        <section className="cp-card" aria-labelledby="cp-j-camps">
          <h2 id="cp-j-camps" className="cp-j-h">
            Camps on this mountain
          </h2>
          <ol className="cp-j-camps">
            {WAYPOINTS.map((w) => {
              const reached = streak >= w.day
              const isNext = w === next
              return (
                <li key={w.name} className={reached ? 'on' : isNext ? 'next' : ''}>
                  <i aria-hidden="true" />
                  <div>
                    <b>
                      {w.name} · day {w.day}
                    </b>
                    <span className="cp-j-state">{reached ? 'Reached' : isNext ? `Next: ${plural(w.day - streak, 'day')} to go` : 'Ahead'}</span>
                    <p>{w.line}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      </div>

      <ul className="cp-j-stats" aria-label="This habit in numbers">
        <li>
          <b>{streak}</b>
          <span>current streak, in days</span>
        </li>
        <li>
          <b>{r.best}</b>
          <span>longest streak on record</span>
        </li>
        <li>
          <b>
            {r.done}
            <small>/{r.recorded}</small>
          </b>
          <span>days checked off so far{r.challenge ? `, ${r.challenge} of them at Challenge` : ''}</span>
        </li>
        <li>
          <b>{r.showup}</b>
          <span>days in Show Up Mode: the small version still counts</span>
        </li>
      </ul>

      <section className="cp-card" aria-labelledby="cp-j-trail">
        <div className="cp-j-trail-h">
          <h2 id="cp-j-trail" className="cp-j-h">
            The trail so far
          </h2>
          <p>
            {r.missedTwice === 0
              ? `Never missed twice in a row${r.recorded ? ` in ${plural(r.recorded, 'day')}` : ''}.`
              : `Missed twice in a row ${r.missedTwice === 1 ? 'once' : `${r.missedTwice} times`}. Never miss twice is the one rule.`}
          </p>
        </div>
        {r.days.length > 1 ? (
          <ol className="cp-j-days">
            {r.days.map((d, i) => {
              const today = i === r.days.length - 1
              const label = `${today ? 'Today' : dayLabel(d.date)}: ${WORDS[d.status]}`
              return (
                <li key={d.date.toISOString()} className={today ? 'today' : ''} title={label}>
                  <Circle status={d.status} size="size-8" label={label} />
                  {(i === 0 || d.date.getDay() === 1 || today) && (
                    <small aria-hidden="true">{today ? 'Today' : dayLabel(d.date).replace(/^\w+ /, '')}</small>
                  )}
                </li>
              )
            })}
          </ol>
        ) : (
          <p className="cp-empty">No days on record yet. Today is the first one.</p>
        )}
        <ul className="cp-j-legend" aria-hidden="true">
          {['d', 'c', 's', 'm'].map((s) => (
            <li key={s}>
              <Circle status={s} size="size-5" />
              {WORDS[s][0].toUpperCase() + WORDS[s].slice(1)}
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
