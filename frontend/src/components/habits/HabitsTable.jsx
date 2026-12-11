import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import ModeBadge from '../ui/ModeBadge.jsx'
import Streak from '../motion/Streak.jsx'
import { ease } from '../../lib/motion.js'

// Shared grid so header and rows line up. Density follows the table's own width (container query at 1000px),
// so collapsing the sidebar switches it to the comfortable layout. Under 760px each row becomes a stacked card
// (.ht-* rules in index.css): the header is kept for screen readers only and the targets carry their own labels.
const grid =
  'grid min-w-[700px] grid-cols-[minmax(128px,1.6fr)_repeat(3,minmax(0,1fr))_108px_76px_88px] items-center gap-x-3 pl-4 pr-2 @min-[1000px]:grid-cols-[minmax(200px,2fr)_repeat(3,minmax(0,1fr))_150px_124px_104px] @min-[1000px]:gap-x-5 @min-[1000px]:pl-7 @min-[1000px]:pr-4'

const cell = 'text-sm leading-[18px] @min-[1000px]:text-base @min-[1000px]:leading-[22px]'

const iconBtn =
  'inline-grid size-11 cursor-pointer place-items-center rounded-xl text-ink-2 transition hover:bg-rule active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface'

const Svg = ({ size = 18, strokeWidth = 2, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)

const columns = ['Habit', 'Standard', 'Challenge', 'Show Up Mode', 'Level now', 'Streak']

/** Streak unit: short ("new") in the compact layout, full ("new start") in the comfortable one. */
const StreakUnit = ({ n }) =>
  n === 0 ? (
    <>
      <span className="@min-[1000px]:hidden">new</span>
      <span className="hidden @min-[1000px]:inline">new start</span>
    </>
  ) : n === 1 ? (
    'day'
  ) : (
    'days'
  )

/**
 * div-grid table (role=table) of habits. Each habit: { id, name, cat, std, ch, su, level, streak, paused }.
 * Rows glide to their new slot on filter / pause / resume and fade out when they leave (motion 07).
 */
const HabitsTable = ({ habits, onEdit, onTogglePause }) => {
  const reduced = useReducedMotion()
  return (
  <div className="@container relative overflow-x-auto rounded-[18px] border border-rule bg-surface shadow-card">
    <div role="table" aria-label="Your habits" className="habits-table">
      <div role="row" className={`${grid} ht-head min-h-11 border-b border-rule @min-[1000px]:min-h-[52px]`}>
        {columns.map((c) => (
          <span
            key={c}
            role="columnheader"
            className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-2 @min-[1000px]:text-xs @min-[1000px]:tracking-[0.1em]"
          >
            {c}
          </span>
        ))}
        <span role="columnheader" className="sr-only">
          Actions
        </span>
      </div>

      <AnimatePresence initial={false} mode="popLayout">
      {habits.map((h) => {
        const lvl = (key) => (!h.paused && h.level === key ? 'font-bold text-ink' : '')
        return (
          <motion.div
            key={h.id}
            role="row"
            layout={!reduced}
            initial={{ opacity: 0, scale: reduced ? 1 : 0.96 }}
            animate={{ opacity: h.paused ? 0.62 : 1, scale: 1 }}
            exit={{ opacity: 0, scale: reduced ? 1 : 0.96, transition: { duration: 0.2, ease: ease.out } }}
            transition={{ duration: 0.3, ease: ease.out }}
            className={`${grid} ht-row min-h-[68px] border-b border-rule bg-surface transition-colors last:border-b-0 hover:bg-paper @min-[1000px]:min-h-[92px]`}
          >
            <span role="cell" className="ht-name flex flex-col gap-0.5 py-3">
              <span className="text-base font-bold leading-5 @min-[1000px]:text-[19px] @min-[1000px]:leading-[26px]">{h.name}</span>
              <span className="text-[11px] font-bold tracking-[0.04em] text-ink-2 @min-[1000px]:text-xs">{h.cat}</span>
            </span>
            <span role="cell" data-label="Standard" className={`ht-std ${cell} ${lvl('standard')}`}>{h.std}</span>
            <span role="cell" data-label="Challenge" className={`ht-ch ${cell} ${lvl('challenge')}`}>{h.ch}</span>
            <span role="cell" data-label="Show Up Mode" className={`ht-su ${cell} ${lvl('showup')}`}>
              {h.su}
              <span className="hidden text-xs font-normal text-ink-2 @min-[1000px]:block">about 2 min</span>
            </span>
            <span role="cell" className="ht-level">
              <ModeBadge
                mode={h.level}
                paused={h.paused}
                className="gap-[5px] text-[11px] @min-[1000px]:gap-1.5 @min-[1000px]:text-[13px]"
              />
            </span>
            <span role="cell" className="ht-streak text-[13px] leading-[18px]">
              <Streak value={h.streak} numberClass="font-display text-base font-semibold @min-[1000px]:text-[22px]">
                <span className="text-ink-2">
                  <StreakUnit n={h.streak} />
                </span>
              </Streak>
            </span>
            <span role="cell" className="ht-actions flex justify-end">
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
          </motion.div>
        )
      })}
      </AnimatePresence>
    </div>
  </div>
  )
}

export default HabitsTable
