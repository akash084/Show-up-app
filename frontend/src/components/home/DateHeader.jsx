/** Page header: weekday eyebrow + date. The only Add button lives in the top bar (DESIGN.md 15). */
const DateHeader = ({ weekday, date }) => (
  <div className="flex flex-col gap-1.5">
    <span className="text-xs font-bold uppercase tracking-[0.1em] text-ink-2">{weekday}</span>
    <h1 className="m-0 font-display text-5xl font-normal leading-[52px] tracking-[-0.02em] text-ink">{date}</h1>
  </div>
)

export default DateHeader
