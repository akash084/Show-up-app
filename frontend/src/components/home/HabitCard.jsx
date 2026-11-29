const modes = {
  standard: { label: 'Standard', dot: 'bg-line', text: 'text-ink-2' },
  challenge: { label: 'Challenge', dot: 'bg-accent', text: 'text-accent-ink' },
  showup: { label: 'Show Up Mode', dot: 'bg-showup', text: 'text-showup-ink' },
}

/** Habit card; clicking it calls onToggle. mode: 'standard' | 'challenge' | 'showup'. */
const HabitCard = ({ name, target, mode = 'standard', streak = 0, checked = false, onToggle }) => {
  const badge = modes[mode]
  const surface = checked
    ? 'border-transparent bg-success-soft'
    : mode === 'showup'
      ? 'border-transparent bg-showup-soft'
      : 'border-rule bg-surface shadow-card hover:border-line'
  const tickRing = mode === 'showup' ? 'border-showup' : 'border-line'
  const tickFill = checked ? (mode === 'challenge' ? 'bg-accent' : mode === 'showup' ? 'bg-showup' : 'bg-success') : ''

  return (
    <button
      type="button"
      aria-pressed={checked}
      onClick={onToggle}
      className={`flex min-h-[152px] w-full cursor-pointer flex-col justify-between gap-4 rounded-[18px] border py-[18px] pl-3 pr-5 pt-4 text-left text-ink transition active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${surface}`}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="inline-flex size-11 items-center justify-center">
          <span
            className={`inline-flex size-7 items-center justify-center rounded-full border-[1.5px] text-on-accent ${checked ? `border-transparent ${tickFill}` : tickRing}`}
          >
            {checked && (
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </span>
        </span>
        <span className={`inline-flex items-center gap-2 text-[13px] font-bold ${badge.text}`}>
          <span className={`size-2 rounded-full ${badge.dot}`} />
          {badge.label}
        </span>
      </span>

      <span className="flex flex-col gap-0.5 pl-2">
        <span className="text-xl font-bold leading-6">{name}</span>
        <span className="flex items-center gap-2 text-[15px] leading-5 text-ink-2">
          {target}
          {mode === 'showup' && (
            <span className="rounded-sm border border-dashed border-showup px-1.5 text-xs text-showup-ink">2-min minimum</span>
          )}
        </span>
        <span className="mt-1.5 flex items-center gap-1.5 text-[13px] leading-[18px] text-ink-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3c.8 3.4 5 5.4 5 10.2A5 5 0 0 1 7 13.4c0-2.4 1.4-3.9 2.4-4.9.3 1.5 1 2.4 1.9 2.9.4-3-.4-5.6.7-8.4z" />
          </svg>
          {streak > 0 ? `${streak} day streak` : 'Start your streak'}
        </span>
      </span>
    </button>
  )
}

export default HabitCard
