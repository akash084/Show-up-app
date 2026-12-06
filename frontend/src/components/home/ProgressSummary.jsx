/**
 * "N of X done" text row plus a segmented progress bar (one segment per habit).
 * When everything is done, a small stamp springs in beside the message. The big celebration is DayComplete (in App).
 */
const ProgressSummary = ({ done, total }) => {
  const allDone = total > 0 && done === total

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between" aria-live="polite">
        <p className="m-0 text-[15px] text-ink-2">
          {allDone ? (
            <span className="inline-flex items-center gap-2.5 font-bold text-success-ink">
              <span aria-hidden="true" className="stamp inline-grid size-7 self-center place-items-center rounded-full bg-success text-surface">
                <svg width="16" height="16" viewBox="0 0 24 24">
                  <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              All done for today. That's consistency.
            </span>
          ) : (
            <>
              <span className="font-display text-[22px] font-semibold text-ink">{done}</span> of {total} done
            </>
          )}
        </p>
        <span className="text-[13px] text-ink-2">{total - done} to go</span>
      </div>
      <div
        role="progressbar"
        aria-label="Habits done today"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        className="flex gap-1.5"
      >
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className="h-2 flex-1 overflow-hidden rounded bg-rule">
            <span
              className={`block h-full origin-left rounded bg-success ${i < done ? 'scale-x-100' : 'scale-x-0'} transition-transform duration-[380ms] ease-[cubic-bezier(.34,1.56,.64,1)]`}
            />
          </span>
        ))}
      </div>
    </div>
  )
}

export default ProgressSummary
