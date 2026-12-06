import { useState } from 'react'
import Streak from '../motion/Streak.jsx'

const modes = {
  standard: { label: 'Standard', dot: 'bg-line', text: 'text-ink-2' },
  challenge: { label: 'Challenge', dot: 'bg-accent', text: 'text-accent-ink' },
  showup: { label: 'Show Up Mode', dot: 'bg-showup', text: 'text-showup-ink' },
}

const Badge = ({ mode }) => (
  <span className={`inline-flex items-center gap-2 whitespace-nowrap text-[13px] font-bold ${modes[mode].text}`}>
    <span className={`size-2 rounded-full ${modes[mode].dot}`} />
    {modes[mode].label}
  </span>
)

const MinChip = () => (
  <span className="rounded-sm border border-dashed border-showup px-1.5 text-xs text-showup-ink">2-min minimum</span>
)

/** Light tap on touch devices when a habit is checked (not on uncheck). */
const haptic = () => {
  if (window.matchMedia?.('(pointer: coarse)').matches) navigator.vibrate?.(10)
}

/**
 * Habit card; clicking it calls onToggle. mode: 'standard' | 'challenge' | 'showup'.
 * target is the current level's text. Pass baseTarget (standard or challenge text) and showupTarget too
 * so a switch into or out of Show Up Mode cross-fades the two (motion 12).
 */
const HabitCard = ({ name, target, baseTarget, showupTarget, mode = 'standard', streak = 0, checked = false, onToggle }) => {
  const showup = mode === 'showup'
  const canSwap = baseTarget != null && showupTarget != null
  const baseMode = showup ? 'standard' : mode

  // Pulse once when it becomes checked (not on mount, not on uncheck).
  const [prevChecked, setPrevChecked] = useState(checked)
  const [pulse, setPulse] = useState(false)
  if (checked !== prevChecked) {
    setPrevChecked(checked)
    setPulse(checked)
  }

  // The checked surface comes from the sweep layer; the card itself keeps its mode surface underneath.
  const surface = checked
    ? 'border-transparent bg-surface'
    : showup
      ? 'border-transparent bg-showup-soft'
      : 'border-rule bg-surface shadow-card hover:border-line'
  const tickRing = showup ? 'border-showup' : 'border-line'
  const tickFill = mode === 'challenge' ? 'bg-accent' : showup ? 'bg-showup' : 'bg-success'

  return (
    <button
      type="button"
      aria-pressed={checked}
      onClick={() => {
        if (!checked) haptic()
        onToggle?.()
      }}
      className={`relative flex min-h-[152px] w-full cursor-pointer flex-col justify-between gap-4 overflow-hidden rounded-[18px] border py-[18px] pl-3 pr-5 pt-4 text-left text-ink [transition:background-color_360ms_var(--ease-io),border-color_360ms_var(--ease-io),box-shadow_360ms_var(--ease-io),transform_120ms_var(--ease-out)] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${surface} ${checked ? 'is-done' : ''} ${showup ? 'is-showup' : ''} ${pulse ? 'animate-pulse-once' : ''}`}
    >
      <span className="sweep" aria-hidden="true" />

      <span className="relative flex items-center justify-between gap-2">
        <span className="inline-flex size-11 items-center justify-center">
          <span
            className={`inline-flex size-7 items-center justify-center rounded-full border-[1.5px] text-on-accent transition-[background-color,border-color] duration-160 ease-[var(--ease-io)] ${checked ? `border-transparent ${tickFill}` : tickRing}`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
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
          <span className="swap">
            <Badge mode={baseMode} />
            <Badge mode="showup" />
          </span>
        ) : (
          <Badge mode={mode} />
        )}
      </span>

      <span className="relative flex flex-col gap-0.5 pl-2">
        <span className="text-xl font-bold leading-6">{name}</span>
        {canSwap ? (
          <span className="swap text-[15px] leading-5 text-ink-2">
            <span>{baseTarget}</span>
            <span className="flex items-center gap-2">
              {showupTarget}
              <MinChip />
            </span>
          </span>
        ) : (
          <span className="flex items-center gap-2 text-[15px] leading-5 text-ink-2">
            {target}
            {showup && <MinChip />}
          </span>
        )}
        <span className="mt-1.5 text-[13px] leading-[18px] text-ink-2">
          <Streak value={streak} zero="Start your streak">
            <span>day streak</span>
          </Streak>
        </span>
      </span>
    </button>
  )
}

export default HabitCard
