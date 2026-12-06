import Button from '../ui/Button.jsx'

/** Empty Today page: the logo's sun peeks up over the horizon once on mount (motion 02), then the first prompt. */
const EmptyToday = ({ onAdd }) => (
  <section className="flex flex-col items-center gap-5 rounded-[18px] border border-dashed border-line px-6 py-14 text-center">
    <svg viewBox="0 0 48 48" width="96" height="96" aria-hidden="true">
      <defs>
        <clipPath id="empty-today-clip">
          <rect x="0" y="0" width="48" height="35.1" />
        </clipPath>
      </defs>
      <g clipPath="url(#empty-today-clip)">
        <path d="M6 29.6A18 18 0 0 1 42 29.6Z" className="peek-sun fill-accent" />
      </g>
      <path d="M2 35.1H46" fill="none" className="stroke-ink" strokeWidth="2.8" />
    </svg>
    <p className="m-0 max-w-[420px] font-display text-2xl leading-8 text-ink">
      Start small. What's one thing you'd like to show up for today?
    </p>
    <Button onClick={onAdd}>Add your first habit</Button>
  </section>
)

export default EmptyToday
