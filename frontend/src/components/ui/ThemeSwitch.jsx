import Tooltip from './Tooltip.jsx'

const options = [
  {
    value: 'light',
    label: 'Light',
    icon: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" />
      </>
    ),
  },
  { value: 'dark', label: 'Dark', icon: <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" /> },
]

/** Light / Dark segmented control (radiogroup), icons only: each option has an aria-label and a tooltip above. */
const ThemeSwitch = ({ value, onChange }) => (
  <div role="radiogroup" aria-label="Appearance" className="flex gap-0.5 rounded-full border border-rule bg-surface p-[3px]">
    {options.map((o) => {
      const on = value === o.value
      return (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={on}
          aria-label={o.label}
          onClick={() => onChange(o.value)}
          className={`group relative inline-flex h-11 min-w-11 flex-1 cursor-pointer items-center justify-center rounded-full px-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
            on ? 'bg-ink text-paper' : 'text-ink-2 hover:text-ink'
          }`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {o.icon}
          </svg>
          <Tooltip side="top">{o.label}</Tooltip>
        </button>
      )
    })}
  </div>
)

export default ThemeSwitch
