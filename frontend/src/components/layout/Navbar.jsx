import Button from '../ui/Button.jsx'

const defaultLinks = [
  { label: 'Today', active: true },
  { label: 'Week' },
]

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
)

/** Top bar: logo on the left, page links in the middle, primary action on the right. */
const Navbar = ({ links = defaultLinks, onAdd }) => (
  <header className="border-b border-rule">
    <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 px-8 py-3">
      <a href="#" className="font-display text-2xl font-bold tracking-[-0.01em] text-ink no-underline">
        Show <span className="mark">Up</span>
      </a>
      <nav aria-label="Main" className="flex gap-1">
        {links.map(({ label, active }) => (
          <a
            key={label}
            href="#"
            aria-current={active ? 'page' : undefined}
            className={`inline-flex min-h-11 items-center rounded-xl px-3.5 text-[15px] font-bold no-underline hover:bg-card ${
              active ? 'bg-card text-ink' : 'text-ink-2'
            }`}
          >
            {label}
          </a>
        ))}
      </nav>
      <Button onClick={onAdd}>
        <PlusIcon />
        Add a habit
      </Button>
    </div>
  </header>
)

export default Navbar
