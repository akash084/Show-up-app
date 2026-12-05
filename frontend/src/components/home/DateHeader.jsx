import Button from '../ui/Button.jsx'

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
)

/** Top row: weekday eyebrow + date on the left, "Add a habit" button on the right. */
const DateHeader = ({ weekday, date, onAdd }) => (
  <div className="flex flex-wrap items-end justify-between gap-4">
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-bold uppercase tracking-[0.1em] text-ink-2">{weekday}</span>
      <h1 className="m-0 font-display text-5xl font-normal leading-[52px] tracking-[-0.02em] text-ink">{date}</h1>
    </div>
    <Button onClick={onAdd}>
      <PlusIcon />
      Add a habit
    </Button>
  </div>
)

export default DateHeader
