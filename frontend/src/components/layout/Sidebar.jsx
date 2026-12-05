import Logo from '../ui/Logo.jsx'
import ThemeSwitch from '../ui/ThemeSwitch.jsx'

const icons = {
  Today: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.5 12.3l2.4 2.4 4.6-4.9" />
    </>
  ),
  Week: <path d="M5 20V12M10 20V6M15 20v-9M20 20V9" />,
  Habits: <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />,
}

const labels = ['Today', 'Week', 'Habits']

/** Left sidebar (flex column): wordmark, nav, then the appearance switch and footnote pinned to the bottom.
 *  Below ~840px the parent's flex-wrap drops it above the main area. */
const Sidebar = ({ current = 'Today', onNavigate, theme, onThemeChange }) => (
  <aside className="flex flex-auto flex-col gap-8 border-r border-rule bg-surface px-5 py-7 min-[840px]:sticky min-[840px]:top-0 min-[840px]:h-dvh min-[840px]:flex-none min-[840px]:basis-[264px] min-[840px]:self-start min-[840px]:overflow-y-auto">
    <a
      href="#"
      aria-label="Show Up, home"
      onClick={(e) => {
        e.preventDefault()
        onNavigate?.('Today')
      }}
      className="inline-flex min-h-11 items-center self-start rounded-lg px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
    >
      <Logo />
    </a>

    <nav aria-label="Main" className="flex flex-col gap-1">
      {labels.map((label) => {
        const active = label === current
        return (
        <button
          key={label}
          type="button"
          onClick={() => onNavigate?.(label)}
          aria-current={active ? 'page' : undefined}
          className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3.5 text-[15px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
            active ? 'bg-accent-soft text-accent-ink' : 'text-ink-2 hover:bg-rule hover:text-ink'
          }`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {icons[label]}
          </svg>
          {label}
        </button>
        )
      })}
    </nav>

    <div className="mt-auto flex flex-col gap-3">
      <span className="px-2 text-xs font-bold uppercase tracking-[0.1em] text-ink-2">Appearance</span>
      <ThemeSwitch value={theme} onChange={onThemeChange} />
      <p className="border-t border-rule px-2 pt-2 text-xs leading-[17px] text-ink-2">
        Saved in this browser only. No account.
      </p>
    </div>
  </aside>
)

export default Sidebar
