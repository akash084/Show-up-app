import Tooltip from '../ui/Tooltip.jsx'
import { PauseIcon, PlayIcon, StopIcon, Clock } from '../timer/Timer.jsx'
import { spokenTime } from '../../lib/useTimer.js'

const focus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper'

/** 24px ring in the timer pill. */
const PillRing = ({ progress, paused }) => {
  const c = 2 * Math.PI * 9
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0 -rotate-90">
      <circle cx="12" cy="12" r="9" fill="none" strokeWidth="3" className={paused ? 'stroke-rule' : 'stroke-accent/22'} />
      <circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - progress)}
        className={`transition-[stroke-dashoffset] duration-250 ease-linear motion-reduce:transition-none ${paused ? 'stroke-ink-2' : 'stroke-accent'}`}
      />
    </svg>
  )
}

/** 36px icon-only button in the timer pill, with a tooltip below. */
const PillButton = ({ label, tip, onClick, children }) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    className={`group relative grid size-9 cursor-pointer place-items-center rounded-full text-inherit transition-colors hover:bg-current/14 ${focus}`}
  >
    {children}
    <Tooltip side="bottom">{tip}</Tooltip>
  </button>
)

/** Today's progress: a 28px ring with a spring fill and "2/4". noun names what is counted in the accessible name. */
export const ProgressRing = ({ done, total, noun = 'habits' }) => {
  const c = 2 * Math.PI * 11
  const p = total > 0 ? done / total : 0
  return (
    <span role="img" aria-label={`${done} of ${total} ${noun} done today`} className="flex h-11 items-center gap-1.5 px-1.5 text-sm text-ink-2 tabular-nums">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" className="-rotate-90">
        <circle cx="14" cy="14" r="11" fill="none" strokeWidth="3" className="stroke-rule" />
        <circle
          cx="14"
          cy="14"
          r="11"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - p)}
          className="stroke-success transition-[stroke-dashoffset] duration-[380ms] ease-[var(--spring)] motion-reduce:transition-none"
        />
      </svg>
      <span aria-hidden="true">
        <b className="font-display text-[17px] text-ink">{done}</b>/{total}
      </span>
    </span>
  )
}

/** The running-timer pill: ring, name, countdown, Pause/Resume and Stop. Renders nothing without a timer. */
export const TimerPill = ({ timer }) => {
  const t = timer.timer
  const paused = timer.isPaused
  if (!t) return null
  return (
    <div
      role="group"
      aria-label="Running timer"
      className={`flex h-11 max-w-[360px] min-w-0 animate-note-in items-center gap-2 rounded-full pl-2.5 pr-1 motion-reduce:animate-none ${
        paused ? 'border border-rule bg-surface text-ink-2' : 'bg-accent-soft text-accent-ink'
      }`}
    >
      <PillRing progress={timer.progress} paused={paused} />
      <span className="min-w-0 max-w-[150px] truncate text-sm font-bold max-[479px]:hidden">{t.name}</span>
      <span aria-label={`${t.name}, ${spokenTime(timer.left)} left${paused ? ', paused' : ''}`}>
        <Clock ms={timer.left} small />
      </span>
      {paused ? (
        <PillButton label="Resume" tip="Resume" onClick={timer.resume}>
          <PlayIcon />
        </PillButton>
      ) : (
        <PillButton label="Pause" tip="Pause" onClick={timer.pause}>
          <PauseIcon />
        </PillButton>
      )}
      <PillButton label="Stop timer" tip="Stop" onClick={timer.stop}>
        <StopIcon />
      </PillButton>
    </div>
  )
}

/**
 * Sticky top bar, first child of main on every page (DESIGN.md 15): search on the left; the timer pill (only while
 * a timer exists), today's progress ring and the icon-only Add button on the right.
 * timer: the useTimer() result. No ancestor may have overflow: hidden, or sticky silently stops working.
 */
const TopBar = ({ timer, done, total, onAdd, onSearch }) => {
  return (
    <header className="app-topbar sticky top-0 z-15 flex min-h-[72px] items-center gap-3 border-b border-rule bg-[color-mix(in_srgb,var(--bg)_86%,transparent)] py-3.5 backdrop-blur-[10px]">
      <button
        type="button"
        onClick={onSearch}
        aria-label="Search habits and tasks"
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
        className={`flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-rule bg-surface text-ink-2 sm:w-[260px] sm:max-w-[40%] sm:justify-start sm:pl-3.5 sm:pr-2.5 transition-colors hover:border-line ${focus}`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="shrink-0">
          <circle cx="11" cy="11" r="6.5" />
          <path d="M20 20l-4.2-4.2" />
        </svg>
        <span aria-hidden="true" className="ml-auto hidden rounded-md border border-rule px-1.5 py-0.5 text-xs font-bold sm:inline">
          ⌘K
        </span>
      </button>

      <span className="flex-1" />

      <TimerPill timer={timer} />

      <ProgressRing done={done} total={total} />

      <button
        type="button"
        onClick={onAdd}
        aria-label="Add a habit or task"
        className={`group relative inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-accent px-3.5 text-on-accent transition hover:brightness-105 active:scale-[0.97] ${focus}`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
        <Tooltip side="bottom-end">Add a habit or task</Tooltip>
      </button>
    </header>
  )
}

export default TopBar
