import { motion } from 'motion/react'
import Logo from '../ui/Logo.jsx'
import ThemeSwitch from '../ui/ThemeSwitch.jsx'
import { spring } from '../../lib/motion.js'

const icons = {
  Today: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.5 12.3l2.4 2.4 4.6-4.9" />
    </>
  ),
  Week: <path d="M5 20V12M10 20V6M15 20v-9M20 20V9" />,
  Habits: <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" />
    </>
  ),
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />,
  chevrons: <path d="M11 17l-5-5 5-5M18 17l-5-5 5-5" />,
}

const labels = ['Today', 'Week', 'Habits']

const Icon = ({ children }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="relative shrink-0">
    {children}
  </svg>
)

// Shared look for nav items and the rail buttons. In the rail they become 44 x 44 icon buttons.
const itemClass =
  'group relative min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3.5 text-[15px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface rail:w-11 rail:justify-center rail:gap-0 rail:px-0'

/** Text label that fades and shrinks away in the rail (it stays in the accessible name). */
const Label = ({ children }) => (
  <span className="relative max-w-[200px] overflow-hidden whitespace-nowrap [transition:opacity_160ms_var(--ease-out),max-width_240ms_var(--ease-in-out)] rail:max-w-0 rail:opacity-0">
    {children}
  </span>
)

/** Rail-only tooltip, shown on hover and keyboard focus. Decorative: the button keeps its own name. */
const Tip = ({ children }) => (
  <span
    aria-hidden="true"
    className="pointer-events-none absolute left-[calc(100%+14px)] top-1/2 z-10 hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-[13px] font-bold leading-[18px] text-paper rail:group-hover:block rail:group-focus-visible:block"
  >
    {children}
  </span>
)

/**
 * Left sidebar: logo, nav, then the collapse toggle, appearance switch and footnote at the bottom.
 * collapsed: icon rail (76px) instead of the full 264px sidebar; widths animate over 240ms.
 * Below 840px the parent's flex-wrap puts it above the main area as a top bar, and collapsing doesn't apply.
 */
const Sidebar = ({
  current = 'Today',
  onNavigate,
  theme,
  onThemeChange,
  collapsed = false,
  onToggleCollapsed,
  done,
  total,
  timeTint = false,
  onTimeTintChange,
}) => {
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <aside
      aria-label="Sidebar"
      data-rail={collapsed}
      className="flex flex-auto flex-wrap items-center gap-x-6 gap-y-3 border-b border-rule bg-surface px-5 py-3 [transition:flex-basis_240ms_var(--ease-in-out),width_240ms_var(--ease-in-out),padding_240ms_var(--ease-in-out)] min-[840px]:sticky min-[840px]:top-0 min-[840px]:z-20 min-[840px]:h-dvh min-[840px]:w-[264px] min-[840px]:flex-none min-[840px]:basis-[264px] min-[840px]:flex-col min-[840px]:flex-nowrap min-[840px]:items-stretch min-[840px]:gap-8 min-[840px]:self-start min-[840px]:border-b-0 min-[840px]:border-r min-[840px]:py-7 min-[840px]:data-[rail=false]:overflow-y-auto rail:w-[76px] rail:basis-[76px] rail:px-4"
    >
      <div className="flex min-h-11 items-center">
        <a
          href="#"
          aria-label={typeof total === 'number' ? `Show Up, home. ${done} of ${total} done today` : 'Show Up, home'}
          onClick={(e) => {
            e.preventDefault()
            onNavigate?.('Today')
          }}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface rail:px-0"
        >
          <Logo className="rail:hidden" done={done} total={total} />
          <Logo variant="mark" height={40} className="hidden rail:block" done={done} total={total} />
        </a>
      </div>

      <nav aria-label="Main" className="flex flex-wrap gap-1 min-[840px]:flex-col">
        {labels.map((label) => {
          const active = label === current
          return (
            <button
              key={label}
              type="button"
              onClick={() => onNavigate?.(label)}
              aria-current={active ? 'page' : undefined}
              className={`${itemClass} inline-flex duration-200 ${active ? 'text-accent-ink' : 'text-ink-2 hover:bg-rule hover:text-ink'}`}
            >
              {active && (
                <motion.span
                  layoutId="nav-pill"
                  layoutDependency={current}
                  transition={spring.snappy}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl bg-accent-soft"
                />
              )}
              <Icon>{icons[label]}</Icon>
              <Label>{label}</Label>
              <Tip>{label}</Tip>
            </button>
          )
        })}
      </nav>

      <div className="ml-auto flex items-center gap-3 min-[840px]:ml-0 min-[840px]:mt-auto min-[840px]:flex-col min-[840px]:items-stretch">
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`${itemClass} hidden text-ink-2 hover:bg-rule hover:text-ink min-[840px]:inline-flex`}
        >
          <span className="grid place-items-center transition-transform duration-240 ease-in-out rail:rotate-180">
            <Icon>{icons.chevrons}</Icon>
          </span>
          <Label>Collapse sidebar</Label>
          <Tip>{collapsed ? 'Expand sidebar' : 'Collapse sidebar'}</Tip>
        </button>

        <span className="hidden px-2 text-xs font-bold uppercase tracking-[0.1em] text-ink-2 min-[840px]:block rail:hidden">
          Appearance
        </span>
        <div className="rail:hidden">
          <ThemeSwitch value={theme} onChange={onThemeChange} />
        </div>
        {onTimeTintChange && (
          <button
            type="button"
            role="switch"
            aria-checked={timeTint}
            onClick={() => onTimeTintChange(!timeTint)}
            className="hidden min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl px-2 text-left text-[13px] font-bold text-ink-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface min-[840px]:flex rail:hidden"
          >
            Warm with time of day
            <span className={`relative h-6 w-10 shrink-0 rounded-full transition-colors duration-200 ${timeTint ? 'bg-accent' : 'bg-rule'}`}>
              <span className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-surface shadow-card transition-transform duration-200 ease-[var(--spring)] ${timeTint ? 'translate-x-4' : ''}`} />
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={() => onThemeChange(nextTheme)}
          aria-label={`Switch to ${nextTheme}`}
          className={`${itemClass} hidden text-ink-2 hover:bg-rule hover:text-ink rail:inline-flex`}
        >
          <Icon>{theme === 'dark' ? icons.sun : icons.moon}</Icon>
          <Tip>Switch to {nextTheme}</Tip>
        </button>

        <p className="m-0 hidden border-t border-rule px-2 pt-2 text-xs leading-[17px] text-ink-2 min-[840px]:block rail:hidden">
          Saved in this browser only. No account.
        </p>
      </div>
    </aside>
  )
}

export default Sidebar
