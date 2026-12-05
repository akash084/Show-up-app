const modes = {
  standard: { label: 'Standard', dot: 'bg-line', text: 'text-ink-2' },
  challenge: { label: 'Challenge', dot: 'bg-accent', text: 'text-accent-ink' },
  showup: { label: 'Show Up Mode', dot: 'bg-showup', text: 'text-showup-ink' },
}

/** Text pill with a dot (className sets its size and gap). Shows the habit's current level, or a muted "Paused" label. */
const ModeBadge = ({ mode = 'standard', paused = false, className = 'gap-1.5 text-xs' }) => {
  const m = paused ? { label: 'Paused', dot: 'bg-line', text: 'text-ink-2' } : modes[mode]
  return (
    <span className={`inline-flex items-center whitespace-nowrap font-bold tracking-[0.02em] ${className} ${m.text}`}>
      <span className={`size-2 rounded-full ${m.dot}`} aria-hidden="true" />
      {m.label}
    </span>
  )
}

export default ModeBadge
