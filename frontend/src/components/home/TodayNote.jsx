import WordReveal from '../motion/WordReveal.jsx'

/**
 * "A note for today" card: encouragement text, a challenge line, and a refresh button.
 * onRefresh swaps in another note; refreshesLeft disables the button at 0 (3 per day).
 * Each new note writes itself in word by word (motion 10).
 */
const TodayNote = ({ text, challenge, onRefresh, refreshesLeft = 0 }) => {
  const canRefresh = Boolean(onRefresh) && refreshesLeft > 0

  return (
    <section
      aria-label="Encouragement from Show Up"
      className="flex items-start gap-5 rounded-[18px] border border-rule bg-surface px-6 py-[22px] shadow-card"
    >
      {/* Stable live region; the keyed child re-runs the reveal each time a new note arrives. */}
      <div aria-live="polite" className="min-w-0 flex-1">
        <div key={text} className="flex flex-col gap-2.5">
          <span className="text-xs font-bold uppercase tracking-[0.1em] text-ink-2">A note for today</span>
          <p className="m-0 font-display text-xl italic leading-7 text-ink">
            <WordReveal text={text} />
          </p>
          <p className="m-0 animate-note-in text-[15px] leading-[22px] text-ink-2 motion-reduce:animate-none">
            Try this: <span className="highlight font-bold text-ink">{challenge}</span>
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRefresh}
        disabled={!canRefresh}
        aria-label={canRefresh ? `Show another note (${refreshesLeft} left today)` : 'No more new notes today'}
        title={canRefresh ? `Another note (${refreshesLeft} left today)` : 'That’s all the new notes for today'}
        className="-mr-2 -mt-2 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-ink-2 transition active:scale-[0.94] enabled:hover:bg-accent-soft enabled:hover:text-accent-ink disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 12a8 8 0 1 1-2.34-5.66" />
          <path d="M20 4v5h-5" />
        </svg>
      </button>
    </section>
  )
}

export default TodayNote
