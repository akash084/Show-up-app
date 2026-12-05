import ModeBadge from '../ui/ModeBadge.jsx'

// Shared grid so header and rows line up. Below ~860px the table scrolls sideways (narrow layout is not designed yet).
const grid =
  'grid min-w-[860px] grid-cols-[minmax(190px,2fr)_repeat(3,minmax(96px,1fr))_136px_104px_100px] items-center gap-x-4 pl-6 pr-3'

const iconBtn =
  'inline-grid size-11 cursor-pointer place-items-center rounded-xl text-ink-2 transition hover:bg-rule active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface'

const Svg = ({ size = 18, strokeWidth = 2, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)

const columns = ['Habit', 'Standard', 'Challenge', 'Show Up Mode', 'Level now', 'Streak']

const streakUnit = (n) => (n === 1 ? 'day' : n === 0 ? 'new start' : 'days')

/** div-grid table (role=table) of habits. Each habit: { id, name, cat, std, ch, su, level, streak, paused }. */
const HabitsTable = ({ habits, onEdit, onTogglePause }) => (
  <div className="overflow-x-auto rounded-[18px] border border-rule bg-surface shadow-card">
    <div role="table" aria-label="Your habits">
      <div role="row" className={`${grid} min-h-12 border-b border-rule`}>
        {columns.map((c) => (
          <span key={c} role="columnheader" className="text-xs font-bold uppercase tracking-[0.1em] text-ink-2">
            {c}
          </span>
        ))}
        <span role="columnheader" className="sr-only">
          Actions
        </span>
      </div>

      {habits.map((h) => {
        const lvl = (key) => (!h.paused && h.level === key ? 'font-bold text-ink' : '')
        return (
          <div
            key={h.id}
            role="row"
            className={`${grid} min-h-[84px] border-b border-rule transition last:border-b-0 hover:bg-paper ${h.paused ? 'opacity-[.62]' : ''}`}
          >
            <span role="cell" className="flex flex-col gap-0.5 py-3">
              <span className="text-lg font-bold leading-6">{h.name}</span>
              <span className="text-xs font-bold tracking-[0.04em] text-ink-2">{h.cat}</span>
            </span>
            <span role="cell" className={`text-[15px] leading-5 ${lvl('standard')}`}>{h.std}</span>
            <span role="cell" className={`text-[15px] leading-5 ${lvl('challenge')}`}>{h.ch}</span>
            <span role="cell" className={`text-[15px] leading-5 ${lvl('showup')}`}>
              {h.su}
              <span className="block text-xs font-normal text-ink-2">about 2 min</span>
            </span>
            <span role="cell">
              <ModeBadge mode={h.level} paused={h.paused} />
            </span>
            <span role="cell" className="flex items-center gap-1.5 text-[13px] leading-[18px]">
              <Svg size={14}>
                <path d="M12 3c.8 3.4 5 5.4 5 10.2A5 5 0 0 1 7 13.4c0-2.4 1.4-3.9 2.4-4.9.3 1.5 1 2.4 1.9 2.9.4-3-.4-5.6.7-8.4z" />
              </Svg>
              <span className="font-display text-lg font-semibold">{h.streak}</span>
              <span className="text-ink-2">{streakUnit(h.streak)}</span>
            </span>
            <span role="cell" className="flex justify-end">
              <button type="button" className={iconBtn} aria-label={`Edit ${h.name}`} onClick={() => onEdit(h.id)}>
                <Svg>
                  <path d="M4 20l4-1L18.5 8.5l-3-3L5 16z" />
                  <path d="M13.5 7.5l3 3" />
                </Svg>
              </button>
              <button
                type="button"
                className={iconBtn}
                aria-label={`${h.paused ? 'Resume' : 'Pause'} ${h.name}`}
                onClick={() => onTogglePause(h.id)}
              >
                <Svg strokeWidth={2.2}>{h.paused ? <path d="M8 5.5v13l10-6.5z" /> : <path d="M9 6v12M15 6v12" />}</Svg>
              </button>
            </span>
          </div>
        )
      })}
    </div>
  </div>
)

export default HabitsTable
