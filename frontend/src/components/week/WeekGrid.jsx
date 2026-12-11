import ModeBadge from '../ui/ModeBadge.jsx'
import { DAY_LONG, DAY_SHORT, isDone } from '../../data/week.js'

// Shared grid so header, rows and footer line up. Density follows the card's own width (container queries):
// phone (under 600px: narrow day columns, smaller circles, no level badges, so the whole week fits on a 360px
// screen), standard, and comfortable from 1000px (collapsing the sidebar switches to it). Below ~280px it scrolls.
const grid =
  'grid min-w-[280px] grid-cols-[minmax(64px,1fr)_repeat(7,minmax(26px,34px))_30px] items-center pl-3 pr-2 @min-[600px]:grid-cols-[minmax(140px,1.5fr)_repeat(7,minmax(0,1fr))_56px] @min-[600px]:gap-x-1 @min-[600px]:pl-5 @min-[600px]:pr-3 @min-[1000px]:grid-cols-[minmax(200px,1.6fr)_repeat(7,minmax(0,1fr))_80px] @min-[1000px]:gap-x-2 @min-[1000px]:pl-7 @min-[1000px]:pr-5'
const cellCircle = 'size-[26px] @min-[600px]:size-[34px] @min-[1000px]:size-[42px]'

const eyebrow = 'text-xs font-bold uppercase tracking-[0.1em] text-ink-2'

const words = {
  d: 'done',
  c: 'done at Challenge',
  s: 'done in Show Up Mode',
  m: 'missed',
  t: 'not done yet, today',
  f: 'still to come',
}

// Each state has its own shape, never colour alone.
const circleLook = {
  d: 'border-[1.5px] border-success bg-success text-surface',
  c: 'border-[1.5px] border-accent bg-accent text-on-accent',
  s: 'border-[1.5px] border-showup bg-showup text-surface',
  m: 'border-[1.5px] border-line text-ink-2',
  t: 'border-2 border-accent group-hover:bg-accent-soft',
  f: 'border-[1.5px] border-dashed border-rule',
}

const Tick = ({ drawn }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[55%]">
    <path
      d="M5 12.5l4.5 4.5L19 7.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`[stroke-dasharray:22] transition-[stroke-dashoffset,opacity] delay-60 duration-240 ease-in-out motion-reduce:[stroke-dashoffset:0] motion-reduce:duration-120 ${
        drawn ? '[stroke-dashoffset:0]' : '[stroke-dashoffset:22] motion-reduce:opacity-0'
      }`}
    />
  </svg>
)

const Dash = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[55%]">
    <path d="M8 12h8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
)

/** The circle for one state. size: Tailwind size classes (the grid and the legend use different sizes). */
export const Circle = ({ status, size = 'size-[34px] @min-[1000px]:size-[42px]', pulse = false, label, className = '' }) => (
  <span
    role={label ? 'img' : undefined}
    aria-label={label}
    className={`grid shrink-0 place-items-center rounded-full transition-[background-color,border-color,transform] duration-160 ease-out ${size} ${circleLook[status]} ${
      pulse ? 'animate-pulse-once' : ''
    } ${className}`}
  >
    {status === 'm' ? <Dash /> : status !== 'f' && <Tick drawn={isDone(status)} />}
  </span>
)

const todayCol = 'self-stretch bg-accent-soft'

/**
 * Habits by day (role=table). Only today's cells are buttons; past cells are images with a label.
 * popIn: cells pop in, staggered left to right (motion 09).
 * rows: [{ habit, statuses[7], done, of }] · totals: [{ future, tracked, done }] · todayIndex: -1 if not this week.
 */
const WeekGrid = ({ days, todayIndex, rows, totals, range, pulseId, onToggle, popIn = true }) => {
  const sumDone = rows.reduce((a, r) => a + r.done, 0)

  return (
    <div className="@container relative overflow-x-auto rounded-[18px] border border-rule bg-surface shadow-card">
      <div role="table" aria-label={`Habits by day, ${range}`}>
        <div role="row" className={`${grid} min-h-[72px] border-b border-rule @min-[1000px]:min-h-[84px]`}>
          <span role="columnheader" className={`${eyebrow} @max-[599px]:text-[10px] @max-[599px]:tracking-normal`}>
            Habit
          </span>
          {days.map((d, i) => {
            const today = i === todayIndex
            return (
              <span
                key={i}
                role="columnheader"
                aria-current={today ? 'date' : undefined}
                className="flex flex-col items-center gap-1"
              >
                <span
                  className={`text-[10px] font-bold uppercase tracking-[0.04em] @min-[600px]:text-[11px] @min-[600px]:tracking-[0.08em] @min-[1000px]:text-xs ${today ? 'text-accent-ink' : 'text-ink-2'}`}
                >
                  <span aria-hidden="true">{DAY_SHORT[i]}</span>
                  <span className="sr-only">{DAY_LONG[i]}</span>
                </span>
                <span
                  className={`grid h-7 min-w-7 place-items-center rounded-full px-1 font-display text-base font-semibold @min-[600px]:h-8 @min-[600px]:min-w-8 @min-[600px]:px-1.5 @min-[600px]:text-lg @min-[1000px]:h-9 @min-[1000px]:min-w-9 @min-[1000px]:text-xl ${
                    today ? 'bg-accent text-on-accent' : ''
                  }`}
                >
                  {d.getDate()}
                </span>
              </span>
            )
          })}
          <span role="columnheader" className={`${eyebrow} text-right @max-[599px]:text-[10px] @max-[599px]:tracking-normal`}>
            Days
          </span>
        </div>

        {rows.map(({ habit: h, statuses, done, of }, r) => (
          <div
            key={h.id}
            role="row"
            className={`${grid} min-h-16 border-b border-rule transition-colors duration-200 ease-out hover:bg-paper @min-[1000px]:min-h-20`}
          >
            <span role="rowheader" className="flex flex-col gap-0.5 py-2.5">
              <span className="text-sm font-bold leading-[18px] @min-[600px]:text-base @min-[600px]:leading-5">{h.name}</span>
              <span className="hidden @min-[600px]:inline-flex">
                <ModeBadge mode={h.level} />
              </span>
            </span>

            {statuses.map((s, i) => {
              const live = i === todayIndex
              const label = s ? `${h.name}, ${DAY_LONG[i]}: ${words[s]}` : `${h.name}, ${DAY_LONG[i]}: no record`
              // Fill left to right, column by column (motion 09). Cells keep their element across week switches, so it runs once.
              const pop = { animationDelay: `${(i * rows.length + r) * 20 + 80}ms` }
              return (
                <span key={i} role="cell" className={`grid min-h-11 place-items-center ${live ? todayCol : ''}`}>
                  {live ? (
                    <button
                      type="button"
                      aria-pressed={isDone(s)}
                      aria-label={`${label}. Press to change.`}
                      onClick={() => onToggle(h.id)}
                      className="group grid h-11 w-full max-w-11 cursor-pointer place-items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                    >
                      <span className={`grid place-items-center ${popIn ? 'cell-pop' : ''}`} style={popIn ? pop : undefined}>
                        <Circle status={s} size={cellCircle} pulse={pulseId === h.id} className="group-active:scale-[.94]" />
                      </span>
                    </button>
                  ) : s ? (
                    <span className={`grid place-items-center ${popIn ? 'cell-pop' : ''}`} style={popIn ? pop : undefined}>
                      <Circle status={s} size={cellCircle} label={label} />
                    </span>
                  ) : (
                    <span role="img" aria-label={label} />
                  )}
                </span>
              )
            })}

            <span role="cell" className="whitespace-nowrap text-right text-xs text-ink-2 @min-[600px]:text-sm">
              {of > 0 ? (
                <>
                  <b className="font-display text-base font-semibold text-ink @min-[600px]:text-lg">{done}</b>/{of}
                </>
              ) : (
                '–'
              )}
            </span>
          </div>
        ))}

        <div role="row" className={`${grid} min-h-[60px] rounded-b-[17px] bg-paper @min-[1000px]:min-h-[68px]`}>
          <span role="rowheader" className="text-xs font-bold leading-4 text-ink-2 @min-[600px]:text-[13px]">
            Done each day
          </span>
          {totals.map((t, i) => {
            const full = !t.future && t.tracked > 0 && t.done === t.tracked
            const label = t.future
              ? `${DAY_LONG[i]}: still to come`
              : t.tracked === 0
                ? `${DAY_LONG[i]}: no record`
                : `${DAY_LONG[i]}: ${t.done} of ${t.tracked} done`
            return (
              <span
                key={i}
                role="cell"
                aria-label={label}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold @min-[600px]:text-[13px] ${full ? 'text-success-ink' : 'text-ink-2'} ${
                  i === todayIndex ? todayCol : ''
                }`}
              >
                <span aria-hidden="true">{!t.future && t.tracked > 0 ? `${t.done}/${t.tracked}` : ''}</span>
                <span aria-hidden="true" className="hidden gap-0.5 @min-[600px]:flex">
                  {rows.map((_, b) => (
                    <i key={b} className={`h-1 w-2 rounded-xs ${!t.future && b < t.done ? 'bg-success' : 'bg-rule'}`} />
                  ))}
                </span>
              </span>
            )
          })}
          <span role="cell" className="text-right">
            <b className="font-display text-lg font-semibold text-ink">{sumDone}</b>
          </span>
        </div>
      </div>
    </div>
  )
}

export default WeekGrid
