/** "A note for today" card: encouragement text, a challenge line, and a refresh button. */
const TodayNote = ({ text, challenge }) => (
  <section
    aria-label="Encouragement from Show Up"
    className="flex items-start gap-5 rounded-[18px] border border-rule bg-surface px-6 py-[22px] shadow-card"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-2.5">
      <span className="text-xs font-bold uppercase tracking-[0.1em] text-ink-2">A note for today</span>
      <p className="m-0 font-display text-xl italic leading-7 text-ink">{text}</p>
      <p className="m-0 text-[15px] leading-[22px] text-ink-2">
        Try this: <span className="mark">{challenge}</span>
      </p>
    </div>
    <button
      type="button"
      aria-label="Write a new note"
      className="-mr-2 -mt-2 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-ink-2 hover:bg-accent-soft hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 12a8 8 0 1 1-2.34-5.66" />
        <path d="M20 4v5h-5" />
      </svg>
    </button>
  </section>
)

export default TodayNote
