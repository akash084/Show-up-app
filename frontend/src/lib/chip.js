const focus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface'

/** 36px pill used by timer controls and Today's list. tone: 'plain' (outlined, aria-checked fills it with ink) | 'go' (accent outline) | 'quiet' (no border). */
export const chipClass = (tone = 'plain') =>
  `inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-[1.5px] px-3 text-[13px] font-bold transition-colors ${focus} ${
    tone === 'go'
      ? 'border-accent text-accent-ink hover:bg-accent-soft'
      : tone === 'quiet'
        ? 'border-transparent text-ink-2 hover:bg-rule hover:text-ink'
        : 'border-line text-ink hover:bg-paper aria-checked:border-ink aria-checked:bg-ink aria-checked:text-surface'
  }`
