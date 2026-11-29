/** "N of X done" text row plus a segmented progress bar (one segment per habit). */
const ProgressSummary = ({ done, total }) => {
  const allDone = total > 0 && done === total
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between" aria-live="polite">
        <p className="m-0 text-[15px] text-ink-2">
          {allDone ? (
            <span className="font-bold text-success-ink">All done for today. That's consistency.</span>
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
              className="block h-full origin-left rounded bg-success transition-transform duration-[380ms] ease-[cubic-bezier(.34,1.56,.64,1)]"
              style={{ transform: `scaleX(${i < done ? 1 : 0})` }}
            />
          </span>
        ))}
      </div>
    </div>
  )
}

export default ProgressSummary
