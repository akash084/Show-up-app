// Your climb (route /climb): the progress dashboard. Spec: design/CLIMB.md; reference: design/reference/climb/index.html.
// Follows the app's light/dark theme. Reads the real streaks passed in from App; "Preview a day" only changes what
// is drawn, never the data. Each habit's mountain links to its journey (/climb/<habit id>, HabitJourney.jsx).
// Styles: src/styles/climb.css (.climb-page).
import { useEffect, useRef, useState } from 'react'
import '../../styles/climb.css'
import ClimbHero from './ClimbHero.jsx'
import LottiePlayer from '../motion/LottiePlayer.jsx'
import MountainScene from './MountainScene.jsx'
import HabitJourney from './HabitJourney.jsx'
import { href } from '../../lib/paths.js'
import { prefersReducedMotion } from '../../lib/motion.js'
import {
  TIERS, MILESTONES, MAX_DAY, SUMMIT_DAY, EMBER_OPACITY, RIDGE,
  tierOf, xpProgress, ridgePosition, ridgeY, plural,
} from '../../lib/climb.js'

/**
 * habitId: show that habit's journey instead of the overview. onOpenHabit(id | null) moves between them;
 * onNavigate(page) goes to another app page.
 */
export default function ClimbPage({ habits, habitId, onOpenHabit, onNavigate }) {
  if (habitId) {
    return (
      <div className="climb-page">
        <HabitJourney habit={habits.find((h) => h.id === habitId)} onBack={() => onOpenHabit(null)} onNavigate={onNavigate} />
      </div>
    )
  }
  return <Overview habits={habits} onOpenHabit={onOpenHabit} />
}

function Overview({ habits, onOpenHabit }) {
  const active = habits.filter((h) => !h.paused)
  const best = active.reduce((a, h) => (!a || h.streak > a.streak ? h : a), null)
  const real = best?.streak ?? 0

  const [preview, setPreview] = useState(null) // a day to preview, or null for the real streak
  const day = preview ?? real
  const offset = day - real

  return (
    <div className="climb-page">
      <header className="cp-top">
        <div>
          <h1>Your climb</h1>
          <p className="cp-sub">
            {best && real > 0
              ? `Your longest current streak: ${plural(real, 'day')}, on ${best.name}.`
              : 'Check off a habit today to take your first step.'}
          </p>
        </div>
        <div className="cp-preview">
          <label htmlFor="cp-day">Preview a day</label>
          <input
            id="cp-day"
            type="range"
            min="0"
            max={MAX_DAY}
            value={day}
            aria-valuetext={`Day ${day}`}
            onChange={(e) => setPreview(+e.target.value === real ? null : +e.target.value)}
          />
          <output htmlFor="cp-day">{day}</output>
          {preview !== null && (
            <button type="button" className="cp-back" onClick={() => setPreview(null)}>
              Back to today
            </button>
          )}
        </div>
      </header>

      <div className="cp-grid">
        <HeroCard day={day} />
        <ArcsCard day={day} />
      </div>

      <section aria-labelledby="cp-mts-h">
        <div className="cp-mts-h">
          <h2 id="cp-mts-h">One mountain per habit</h2>
          <p>The summit is day 66, the median time a daily habit took to feel automatic in a UCL study. Camps mark days 7, 21 and 40. Open a mountain to see that habit&apos;s journey.</p>
        </div>
        {active.length ? (
          <div className="cp-mts">
            {active.map((h) => (
              <Mountain key={h.id} habit={h} streak={Math.max(0, h.streak + offset)} onOpen={() => onOpenHabit(h.id)} />
            ))}
          </div>
        ) : (
          <p className="cp-empty">No active habits yet. Add one, and its mountain appears here.</p>
        )}
      </section>

      <p className="cp-fine">
        Anime names are fan references; the characters belong to their creators and are not drawn here. Show Up is not
        affiliated with those series. Habit research: Lally et al., &ldquo;How are habits formed&rdquo;, European Journal of
        Social Psychology (2010).
      </p>
    </div>
  )
}

/** Hero card: the character, rank, XP to the next rank and the row of ranks. Plays the rank-up when a rank is crossed. */
function HeroCard({ day }) {
  const [reduced] = useState(prefersReducedMotion)
  const tier = tierOf(day)
  const next = TIERS[tier + 1]
  const pct = Math.round(xpProgress(day) * 100)

  // The hero swaps rank ~300ms into the rank-up glow, so it lags `tier` for that moment.
  const [shown, setShown] = useState(tier)
  const [prevTier, setPrevTier] = useState(tier)
  const [rankUp, setRankUp] = useState(null) // { tier, n } while a rank-up plays
  const [announce, setAnnounce] = useState('')
  if (tier !== prevTier) {
    setPrevTier(tier)
    if (tier > prevTier) {
      setAnnounce(`Rank up: ${TIERS[tier].name}`)
      if (reduced) setShown(tier)
      else setRankUp((r) => ({ tier, n: (r?.n ?? 0) + 1 }))
    } else {
      setShown(tier)
      setRankUp(null)
    }
  }

  const rankLot = useRef(null)
  const embers = useRef(null)
  useEffect(() => {
    if (!rankUp) return
    rankLot.current?.play(0)
    const swap = setTimeout(() => setShown(rankUp.tier), 300)
    const hide = setTimeout(() => setRankUp(null), 2000)
    return () => {
      clearTimeout(swap)
      clearTimeout(hide)
    }
  }, [rankUp])

  // Embers drift faster as the rank grows.
  useEffect(() => {
    embers.current?.item()?.setSpeed(0.8 + 0.15 * shown)
  }, [shown])

  return (
    <section className="cp-card" aria-labelledby="cp-rank-name">
      <div className={`cp-levelup${rankUp ? ' show' : ''}`} aria-hidden="true">
        {rankUp && `Rank up: ${TIERS[rankUp.tier].name}`}
      </div>
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>
      <div className="cp-hero">
        <div className="cp-stage">
          {!reduced && (
            <div className="cp-lot cp-embers" style={{ opacity: EMBER_OPACITY[shown] }}>
              <LottiePlayer ref={embers} name="embers" mode="loop" className="cp-lot-in" />
            </div>
          )}
          {/* Keyed by rank so each change remounts it and plays the 500ms pop once. */}
          <ClimbHero key={shown} tier={shown} className="cp-pop" />
          {!reduced && (
            <div className="cp-lot cp-rankup">
              <LottiePlayer ref={rankLot} name="rankup" mode="manual" className="cp-lot-in" />
            </div>
          )}
        </div>
        <div>
          <p className="cp-rank">
            Rank {tier + 1} of {TIERS.length}
          </p>
          <h2 id="cp-rank-name">{TIERS[tier].name}</h2>
          <p className="cp-line">{TIERS[tier].line}</p>
          <div className="cp-xp">
            <div className="cp-bar" role="progressbar" aria-labelledby="cp-xp-text" aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct}>
              <div className="cp-fill" style={{ width: `${pct}%` }} />
            </div>
            <p id="cp-xp-text">
              {next ? `${plural(next.at - day, 'day')} to ${next.name}` : 'Highest rank. Keep the glow going.'}
            </p>
          </div>
        </div>
      </div>
      <ol className="cp-ranks" aria-label="Ranks">
        {TIERS.map((t, i) => (
          <li key={t.name} className={i < tier ? 'got' : i === tier ? 'now' : ''} aria-current={i === tier ? 'step' : undefined}>
            {t.name}
          </li>
        ))}
      </ol>
    </section>
  )
}

const RIDGE_D = 'M' + RIDGE.map((p) => p.join(' ')).join(' L')
const RANGE_POINTS = '0,340 ' + RIDGE.map((p) => p.join(',')).join(' ') + ' 1000,340'

/** Arcs card: your day on a ridge of training arcs, the latest one passed and what is next. */
function ArcsCard({ day }) {
  const x = ridgePosition(day) * 10
  const passed = MILESTONES.filter((m) => day >= m.day).at(-1)
  const upcoming = MILESTONES.find((m) => day < m.day)

  return (
    <section className="cp-card cp-arcs" aria-labelledby="cp-arcs-h">
      <h2 id="cp-arcs-h">Every legend had a training arc.</h2>
      <p className="cp-arcs-sub">Your real days, set against the arcs fans know.</p>
      <div className="cp-track">
        <svg viewBox="0 0 1000 340" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="cp-mtgrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" className="cp-grad-top" />
              <stop offset="1" className="cp-grad-bot" />
            </linearGradient>
            <clipPath id="cp-walk">
              <rect x="0" y="0" width={x} height="340" className="cp-walkrect" />
            </clipPath>
          </defs>
          <polygon className="cp-range-far" points="0,340 0,230 110,170 210,225 360,110 500,200 640,70 780,180 900,130 1000,150 1000,340" />
          <polygon fill="url(#cp-mtgrad)" points={RANGE_POINTS} />
          <polygon className="cp-snowcap" points="1000,90 972,98 960,106 986,104 1000,100" />
          <path className="cp-ridge" d={RIDGE_D} />
          <path className="cp-ridge up" d={RIDGE_D} clipPath="url(#cp-walk)" />
        </svg>
        <ul className="cp-ms-list">
          {MILESTONES.map((m, i) => {
            const mx = ridgePosition(m.day) * 10
            const cls = ['cp-ms', i === MILESTONES.length - 1 && 'end', i === 3 && 'in', day >= m.day && 'done'].filter(Boolean).join(' ')
            return (
              <li key={m.day} className={cls} style={{ left: `${mx / 10}%`, top: `${ridgeY(mx) / 3.4}%` }}>
                <b>Day {m.day}</b>
                <small>
                  {m.who}, {m.what}
                </small>
                <i aria-hidden="true" />
              </li>
            )
          })}
        </ul>
        <div className="cp-you" style={{ left: `${x / 10}%`, top: `${ridgeY(x) / 3.4}%` }} aria-hidden="true" />
      </div>
      <div className="cp-now">
        <h3>
          Day {day}. {passed ? passed.head : 'The arc starts now.'}
        </h3>
        <p>
          {passed && `${passed.text} `}
          {upcoming ? (
            <>
              <strong>Next: day {upcoming.day}</strong>, {upcoming.who} ({upcoming.what}). {plural(upcoming.day - day, 'day')} to go.
            </>
          ) : (
            'You have outlasted every arc on this board.'
          )}
        </p>
      </div>
      <p className="cp-chamber">
        No shortcuts here, and none needed. Saitama&apos;s whole origin story is a plain daily routine: 100 push-ups, 100
        sit-ups, 100 squats and a 10 km run, every day for three years. Yours is smaller. It counts the same way.
      </p>
    </section>
  )
}

/**
 * One habit's mountain card. The whole card, summit included, is one link to the habit's journey; the link's
 * name carries the facts, so the drawing stays decorative. Plain clicks stay in the app; modified clicks open a tab.
 */
function Mountain({ habit, streak, onOpen }) {
  const up = streak >= SUMMIT_DAY
  const goal = habit[{ standard: 'std', challenge: 'ch', showup: 'su' }[habit.level]] ?? habit.std
  const status = up ? 'Summit reached' : `Day ${streak} of ${SUMMIT_DAY}`

  return (
    <article className="cp-card cp-mt">
      <header>
        <h3>
          <a
            href={href(`/climb/${encodeURIComponent(habit.id)}`)}
            className="cp-mt-link"
            aria-label={`${habit.name}: ${status}. Open its journey`}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
              e.preventDefault()
              onOpen()
            }}
          >
            {habit.name}
          </a>
        </h3>
        <span className="cp-goal">{goal} a day</span>
      </header>
      <MountainScene streak={streak} />
      <p className="cp-stat">
        <b>{status}</b>
        <span>{up ? `${plural(streak, 'day')} in a row` : `${plural(SUMMIT_DAY - streak, 'day')} to the summit`}</span>
      </p>
      <p className="cp-open" aria-hidden="true">
        See the journey
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </p>
    </article>
  )
}
