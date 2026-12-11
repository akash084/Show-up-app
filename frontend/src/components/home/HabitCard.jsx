import { useState } from 'react'
import Streak from '../motion/Streak.jsx'
import { TickRing, TimerControls } from '../timer/Timer.jsx'
import { spokenTime } from '../../lib/useTimer.js'

const modes = {
  standard: { label: 'Standard', dot: 'bg-line', text: 'text-ink-2' },
  challenge: { label: 'Challenge', dot: 'bg-accent', text: 'text-accent-ink' },
  showup: { label: 'Show Up Mode', dot: 'bg-showup', text: 'text-showup-ink' },
}

const Badge = ({ mode }) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-bold tracking-[0.02em] ${modes[mode].text}`}>
    <span className={`size-2 rounded-full ${modes[mode].dot}`} />
    {modes[mode].label}
  </span>
)

/** Light tap on touch devices when a habit is checked (not on uncheck). */
const haptic = () => {
  if (window.matchMedia?.('(pointer: coarse)').matches) navigator.vibrate?.(10)
}

const streakText = (n, mode) => (n === 0 ? 'Starting fresh today' : mode === 'showup' ? `Showed up: day ${n}` : `${n}-day streak`)

/**
 * Habit card, a fixed 196px (DESIGN.md 4). Numbers only: the target and streak show as numbers; the full wording
 * (target with unit, mode, streak) is the accessible name of the full-size hit button behind the content, so the
 * timer buttons can sit on top without nesting buttons.
 *
 * target: current target text with its unit ("15 minutes"). number / baseNumber / showupNumber: the numbers shown;
 * pass baseNumber and showupNumber so a switch into or out of Show Up Mode cross-fades them (motion 12).
 * timer: { mins, done, mine, running, paused, left, progress } or omit for no timer. just: play the finish pop.
 * interactive={false} renders a static preview (Add habit modal).
 */
const HabitCard = ({
  name,
  target,
  number,
  baseNumber,
  showupNumber,
  mode = 'standard',
  streak = 0,
  checked = false,
  onToggle,
  timer,
  timerActions = {},
  just = false,
  interactive = true,
  nameClass = '',
}) => {
  const showup = mode === 'showup'
  const canSwap = baseNumber !== undefined && showupNumber !== undefined
  const baseMode = showup ? 'standard' : mode
  const timing = Boolean(timer?.mine)

  // Pulse once when it becomes checked (not on mount, not on uncheck).
  const [prevChecked, setPrevChecked] = useState(checked)
  const [pulse, setPulse] = useState(false)
  if (checked !== prevChecked) {
    setPrevChecked(checked)
    setPulse(checked)
  }

  // The checked surface comes from the sweep layer; the card keeps its mode surface underneath.
  const surface = checked
    ? 'border-transparent bg-surface'
    : showup
      ? 'border-transparent bg-showup-soft'
      : 'border-rule bg-surface shadow-card hover:border-line'
  const tickRing = showup ? 'border-showup' : 'border-line'
  const tickFill = mode === 'challenge' ? 'bg-accent' : showup ? 'bg-showup' : 'bg-success'

  const label =
    `${name}, ${target}${showup ? ', two-minute minimum' : ''}, ${modes[mode].label}, ${streakText(streak, mode)}` +
    (timing ? `, timer ${timer.paused ? 'paused' : 'running'}, ${spokenTime(timer.left)} left` : '')

  const num = (n) => (n === null || n === undefined ? '' : n)

  return (
    <div
      className={`relative flex h-[196px] flex-col justify-between overflow-hidden rounded-[18px] border pb-3.5 pl-3 pr-5 pt-3 text-ink [transition:background-color_360ms_var(--ease-io),border-color_200ms_var(--ease-out),box-shadow_200ms_var(--ease-out),transform_120ms_var(--ease-out)] has-[.hit:active]:scale-[0.985] has-[.hit:focus-visible]:ring-2 has-[.hit:focus-visible]:ring-ink has-[.hit:focus-visible]:ring-offset-2 has-[.hit:focus-visible]:ring-offset-paper ${surface} ${timing && !checked ? 'border-accent ring-1 ring-accent hover:border-accent' : ''} ${checked ? 'is-done' : ''} ${showup ? 'is-showup [&>.sweep]:bg-showup-soft' : ''} ${pulse ? 'animate-pulse-once' : ''}`}
    >
      <span className="sweep" aria-hidden="true" />
      {interactive && (
        <button
          type="button"
          className="hit absolute inset-0 z-0 cursor-pointer rounded-[18px] focus-visible:outline-none"
          aria-pressed={checked}
          aria-label={label}
          onClick={() => {
            if (!checked) haptic()
            onToggle?.()
          }}
        />
      )}

      <span aria-hidden="true" className="pointer-events-none relative flex items-center justify-between gap-2">
        <span className="relative inline-flex size-11 items-center justify-center">
          {timing && <TickRing progress={timer.progress} paused={timer.paused} />}
          <span
            className={`inline-flex size-7 items-center justify-center rounded-full border-[1.5px] text-on-accent transition-[background-color,border-color] duration-160 ease-[var(--ease-io)] ${checked ? `border-transparent ${tickFill}` : timing ? 'border-transparent' : tickRing} ${just ? 'animate-ring-pop' : ''}`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24">
              <path
                d="M5 12.5l4.5 4.5L19 7.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`[stroke-dasharray:22] transition-[stroke-dashoffset] ease-[var(--ease-io)] ${checked ? 'delay-60 duration-240 [stroke-dashoffset:0]' : 'duration-0 [stroke-dashoffset:22]'}`}
              />
            </svg>
          </span>
        </span>
        {canSwap ? (
          <span className="swap justify-items-end">
            <Badge mode={baseMode} />
            <Badge mode="showup" />
          </span>
        ) : (
          <Badge mode={mode} />
        )}
      </span>

      <span aria-hidden="true" className="pointer-events-none relative flex items-end justify-between gap-3 pl-2">
        <span className={`min-w-0 truncate text-xl font-bold leading-[26px] ${nameClass}`}>{name}</span>
        <span
          className={`shrink-0 font-display text-[34px] font-medium leading-[34px] tracking-[-0.02em] tabular-nums transition-colors duration-200 ${checked ? 'text-ink-2' : ''}`}
        >
          {canSwap ? (
            <span className="swap justify-items-end [&>*]:origin-right">
              <span>{num(baseNumber)}</span>
              <span>{num(showupNumber)}</span>
            </span>
          ) : (
            num(number)
          )}
        </span>
      </span>

      <div className="pointer-events-none relative z-[1] flex h-9 items-center justify-between gap-2 pl-2">
        {!timing && (
          <span aria-hidden="true" className="text-[13px] leading-[18px] text-ink-2">
            <Streak value={streak} numberClass="font-bold text-ink" />
          </span>
        )}
        {interactive && timer && (
          <span className="pointer-events-auto ml-auto">
            <TimerControls name={name} t={timer} {...timerActions} />
          </span>
        )}
      </div>
    </div>
  )
}

export default HabitCard
