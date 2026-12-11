// Timer building blocks shared by habit cards, Today's list rows and the top bar (DESIGN.md sections 14 and 15).
import { fmt } from '../../lib/useTimer.js'
import { chipClass } from '../../lib/chip.js'


export const PlayIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7 4.5v15l12-7.5z" fill="currentColor" />
  </svg>
)
export const PauseIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" />
  </svg>
)
export const StopIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
  </svg>
)
export const ClockIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="13" r="8" />
    <path d="M12 9v4l2.5 2M10 2h4" />
  </svg>
)

/** Countdown in Fraunces with tabular figures. role="timer", never announced (the live region does that). */
export const Clock = ({ ms, small = false, muted = false, className = '' }) => (
  <span
    role="timer"
    aria-live="off"
    className={`font-display font-semibold leading-none tracking-[-0.01em] tabular-nums ${small ? 'text-[17px]' : 'text-[22px]'} ${muted ? 'text-ink-2' : 'text-ink'} ${className}`}
  >
    {fmt(ms)}
  </span>
)

const R = 17
const C = 2 * Math.PI * R

/**
 * Progress ring laid over a 44px tick button while its timer runs (r 17, 3px, accent on a rule track).
 * Updates every 250ms with a 250ms linear transition; paused turns it ink-2. Reduced motion: no transition.
 */
export const TickRing = ({ progress, paused }) => (
  <svg viewBox="0 0 44 44" aria-hidden="true" className="pointer-events-none absolute inset-0 -rotate-90">
    <circle cx="22" cy="22" r={R} fill="none" strokeWidth="3" className="stroke-rule" />
    <circle
      cx="22"
      cy="22"
      r={R}
      fill="none"
      strokeWidth="3"
      strokeLinecap="round"
      strokeDasharray={C}
      strokeDashoffset={C * (1 - progress)}
      className={`transition-[stroke-dashoffset] duration-250 ease-linear motion-reduce:transition-none ${paused ? 'stroke-ink-2' : 'stroke-accent'}`}
    />
  </svg>
)

/**
 * Timer controls for one item. t: { mins, done, mine, running, paused, left }.
 * Idle: "▶ 15:00" chip. Running: countdown, +5, Pause. Paused: countdown (muted), Stop, Resume.
 */
export const TimerControls = ({ name, t, onStart, onPause, onResume, onPlus, onStop }) => {
  if (t.mine) {
    return (
      <span className="flex flex-wrap items-center justify-end gap-1.5">
        <Clock ms={t.left} muted={t.paused} />
        {t.running ? (
          <>
            <button type="button" className={chipClass('quiet')} onClick={onPlus} aria-label={`Add 5 minutes to ${name}`}>
              +5
            </button>
            <button type="button" className={chipClass()} onClick={onPause} aria-label={`Pause ${name} timer`}>
              <PauseIcon />
              Pause
            </button>
          </>
        ) : (
          <>
            <button type="button" className={chipClass('quiet')} onClick={onStop} aria-label={`Stop ${name} timer`}>
              Stop
            </button>
            <button type="button" className={chipClass('go')} onClick={onResume} aria-label={`Resume ${name} timer`}>
              <PlayIcon />
              Resume
            </button>
          </>
        )}
      </span>
    )
  }
  if (t.done || !t.mins) return null
  return (
    <button type="button" className={chipClass('go')} onClick={onStart} aria-label={`Start a ${t.mins} minute timer for ${name}`}>
      <PlayIcon />
      {t.mins}:00
    </button>
  )
}
