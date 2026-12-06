import { useEffect, useRef, useState } from 'react'
import WeekGrid, { Circle } from './WeekGrid.jsx'
import WordReveal from '../motion/WordReveal.jsx'
import { useCountUp } from '../../lib/useCountUp.js'
import {
  DAY_LONG,
  addDays,
  dayStatus,
  daysBetween,
  formatRange,
  historyDays,
  isDone,
  startOfDay,
  startOfWeek,
} from '../../data/week.js'

const iconBtn =
  'inline-grid size-11 cursor-pointer place-items-center rounded-xl text-ink-2 transition hover:bg-rule active:scale-[0.94] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper'

const Chevron = ({ d }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

/** Summary tile; the number counts up from 0 once per visit (motion 09). */
const Stat = ({ value, caption }) => (
  <div className="flex flex-col gap-0.5 rounded-[18px] border border-rule bg-surface px-[22px] py-[18px] shadow-card">
    <span className="font-display text-[40px] font-medium leading-[46px] tracking-[-0.02em] tabular-nums">
      <CountUp value={value} />
    </span>
    <span className="text-sm leading-5 text-ink-2">{caption}</span>
  </div>
)

const CountUp = ({ value }) => {
  const shown = useCountUp(value)
  return (
    <>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{value}</span>
    </>
  )
}

/** Weekly note from the week's numbers (stands in until the encouragement service exists). 1-2 sentences. */
const weeklyNote = ({ rows, totals, fullDays, current }) => {
  const tracked = totals.map((t, i) => ({ ...t, i })).filter((t) => !t.future && t.tracked > 0)
  if (rows.length === 0 || tracked.length === 0) {
    return {
      text: 'Nothing tracked this week yet. One check-in is enough to start.',
      tryThis: "pick one habit and do its Show Up Mode target today",
    }
  }
  const best = tracked.reduce((a, t) => (t.done / t.tracked > a.done / a.tracked ? t : a))
  const weakest = rows.filter((r) => r.of > 0).reduce((a, r) => (r.done / r.of < a.done / a.of ? r : a))
  const text =
    `${DAY_LONG[best.i]} was your best day${current ? ' so far' : ''}: ${best.done} of ${best.tracked} done. ` +
    (fullDays > 0 ? 'Days like that add up quietly.' : 'A missed day is just information; the next check-in is what counts.')
  const tryThis =
    weakest.done < weakest.of
      ? `pick a set time for ${weakest.habit.name} ${current ? 'tomorrow' : 'this week'}`
      : 'keep the same pace and let it feel ordinary'
  return { text, tryThis }
}

/** Week page (main column): week navigation, summary tiles, weekly note and the habits-by-day grid. */
const WeekPage = ({ habits: all, onToggle }) => {
  const [offset, setOffset] = useState(0) // 0 = this week, -1 = last week, ...
  const [pulseId, setPulseId] = useState(null)
  const [navigated, setNavigated] = useState(false) // the grid only fills in on arrival, not on week switch
  const go = (next) => {
    setNavigated(true)
    setOffset(next)
  }
  const pulseTimer = useRef(null)
  useEffect(() => () => clearTimeout(pulseTimer.current), [])

  const habits = all.filter((h) => !h.paused)
  const today = startOfDay(new Date())
  const start = addDays(startOfWeek(today), offset * 7)
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  const todayIndex = days.findIndex((d) => daysBetween(d, today) === 0)
  const current = offset === 0
  const range = formatRange(start)
  // You can go back while the previous week still has records; never forward past this week.
  const canGoBack = daysBetween(addDays(start, -1), today) <= historyDays(habits)

  const rows = habits.map((habit) => {
    const statuses = days.map((d) => dayStatus(habit, d, today))
    return {
      habit,
      statuses,
      done: statuses.filter(isDone).length,
      of: statuses.filter((s) => s && s !== 'f').length,
    }
  })
  const totals = days.map((d, i) => ({
    future: daysBetween(d, today) < 0,
    tracked: rows.filter((r) => r.statuses[i] && r.statuses[i] !== 'f').length,
    done: rows.filter((r) => isDone(r.statuses[i])).length,
  }))
  const sumDone = rows.reduce((a, r) => a + r.done, 0)
  const possible = rows.reduce((a, r) => a + r.of, 0)
  const fullDays = totals.filter((t) => !t.future && t.tracked > 0 && t.done === t.tracked).length
  const longest = habits.reduce((a, h) => (!a || h.streak > a.streak ? h : a), null)
  const note = weeklyNote({ rows, totals, fullDays, current })
  // The grid fill is this page's moment on arrival, so the note only writes itself in when it changes later.
  const [firstNote] = useState(note.text)

  const title = current ? 'This week' : offset === -1 ? 'Last week' : `Week of ${start.getDate()} ${start.toLocaleDateString('en-GB', { month: 'long' })}`

  const toggle = (id) => {
    const habit = habits.find((h) => h.id === id)
    onToggle(id)
    clearTimeout(pulseTimer.current)
    if (!habit.checked) {
      setPulseId(id)
      pulseTimer.current = setTimeout(() => setPulseId(null), 320)
    } else {
      setPulseId(null)
    }
  }

  return (
    <main className="flex min-w-0 flex-[999_1_560px] flex-col gap-7 px-12 pb-16 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-bold uppercase tracking-[0.1em] text-ink-2">Review</span>
          <h1 className="m-0 font-display text-5xl font-normal leading-[52px] tracking-[-0.02em]">{title}</h1>
          <p className="m-0 mt-1 text-[15px] text-ink-2" aria-live="polite">
            {range}
          </p>
        </div>
        <div role="group" aria-label="Choose week" className="flex items-center gap-1">
          <button type="button" className={iconBtn} aria-label="Previous week" disabled={!canGoBack} onClick={() => go((o) => o - 1)}>
            <Chevron d="M15 5l-7 7 7 7" />
          </button>
          <button type="button" className={iconBtn} aria-label="Next week" disabled={current} onClick={() => go((o) => Math.min(0, o + 1))}>
            <Chevron d="M9 5l7 7-7 7" />
          </button>
          <button
            type="button"
            disabled={current}
            onClick={() => go(0)}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-xl border-[1.5px] border-line px-3.5 text-[15px] font-bold text-ink transition-colors hover:bg-rule disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          >
            This week
          </button>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
        <Stat value={sumDone} caption={`of ${possible} check-ins${current ? ' so far' : ''}`} />
        <Stat value={fullDays} caption={fullDays === 1 ? 'day with everything done' : 'days with everything done'} />
        <Stat
          value={longest?.streak ?? 0}
          caption={longest ? `day streak, ${longest.name}` : 'day streak'}
        />
      </div>

      <section
        aria-label="A note for your week"
        className="flex flex-col gap-2.5 rounded-[18px] border border-rule bg-surface px-6 py-[22px] shadow-card"
      >
        <span className="text-xs font-bold uppercase tracking-[0.1em] text-ink-2">A note for your week</span>
        <p key={note.text} className="m-0 font-display text-xl italic leading-7 text-ink">
          <WordReveal text={note.text} animate={note.text !== firstNote} />
        </p>
        <p className="m-0 text-[15px] leading-[22px] text-ink-2">
          Try this: <span className="highlight font-bold text-ink">{note.tryThis}</span>
        </p>
      </section>

      <WeekGrid
        days={days}
        todayIndex={todayIndex}
        rows={rows}
        totals={totals}
        range={range}
        pulseId={pulseId}
        popIn={!navigated}
        onToggle={toggle}
      />

      <div aria-label="Key" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-ink-2">
        {[
          ['d', 'Done'],
          ['c', 'Done at Challenge'],
          ['s', 'Done in Show Up Mode'],
          ['m', 'Missed'],
          ['t', 'Today, not yet'],
          ['f', 'Still to come'],
        ].map(([s, text]) => (
          <span key={s} className="inline-flex items-center gap-2">
            <Circle status={s} size="size-[18px]" />
            {text}
          </span>
        ))}
      </div>
      <p className="m-0 max-w-[560px] text-[13px] leading-[19px] text-ink-2">
        Paused habits are not shown. A missed day is just information: after 2 in a row, the habit offers its Show Up Mode target.
      </p>
    </main>
  )
}

export default WeekPage
