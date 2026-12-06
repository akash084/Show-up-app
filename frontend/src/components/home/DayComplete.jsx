import { useEffect, useRef } from 'react'
import { celebrateFrom } from '../../lib/celebrate.js'
import { markCelebratedToday } from '../../lib/dayComplete.js'

/**
 * Daily celebration (DESIGN.md 6, motion 05): scrim 200ms, card rise 240ms, stamp spring 360ms, then one
 * confetti burst from the stamp. Native <dialog>: focus trap, Esc, focus return. Mount to open, unmount in onClose.
 * Reduced motion: no burst, plain fade.
 */
const DayComplete = ({ count, best, onClose }) => {
  const ref = useRef(null)
  const stampRef = useRef(null)

  useEffect(() => {
    const d = ref.current
    if (!d.open) d.showModal()
    markCelebratedToday()
    const t = setTimeout(() => celebrateFrom(stampRef.current), 360) // after the stamp lands
    return () => clearTimeout(t)
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby="day-complete-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      className="fixed inset-0 m-auto w-[420px] max-w-[calc(100%-48px)] overflow-visible rounded-3xl border border-rule bg-surface p-0 text-ink shadow-[0_28px_72px_-28px_rgba(0,0,0,.55)] backdrop:bg-black/50 open:animate-add-in backdrop:animate-scrim-in motion-reduce:open:animate-scrim-in"
    >
      <div className="flex flex-col items-center gap-3 px-8 pb-7 pt-9 text-center">
        <span
          ref={stampRef}
          aria-hidden="true"
          className="stamp mb-2 grid size-[72px] place-items-center rounded-full bg-success text-on-accent"
        >
          <svg width="34" height="34" viewBox="0 0 24 24">
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="text-xs font-bold uppercase tracking-[0.1em] text-ink-2">
          {count} of {count} done
        </span>
        <h2 id="day-complete-title" className="m-0 font-display text-[28px] font-medium leading-[34px]">
          All done for today. That's consistency.
        </h2>
        {best && best.streak > 1 && (
          <p className="m-0 text-[15px] leading-[22px] text-ink-2">
            {best.name} is on a <span className="highlight font-bold text-ink">{best.streak} day streak</span>.
          </p>
        )}
        <button
          type="button"
          autoFocus
          onClick={() => ref.current.close()}
          className="mt-3 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-accent px-[18px] text-[15px] font-bold text-on-accent transition hover:brightness-105 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          See you tomorrow
        </button>
      </div>
    </dialog>
  )
}

export default DayComplete
