import { forwardRef, useState } from 'react'
import { ClockIcon, TickRing, TimerControls } from '../timer/Timer.jsx'
import { chipClass } from '../../lib/chip.js'
import { MAX_TASKS } from '../../hooks/useTodayList.js'
import { spokenTime } from '../../lib/useTimer.js'

const focus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface'
const PRESETS = [0, 2, 5, 15, 25]

const Star = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0 text-accent">
    <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="currentColor" />
  </svg>
)

/** One row of Today's list. Exported for the landing page demo, which shows real rows with sample data. */
export const TaskRow = ({ task, timer, just, onToggle, timerActions }) => {
  const timing = Boolean(timer.mine)
  const label = `${task.name}${task.done ? ', done' : ''}${timing ? `, timer ${timer.paused ? 'paused' : 'running'}, ${spokenTime(timer.left)} left` : ''}`

  return (
    <li
      className={`flex min-h-[68px] items-center gap-2.5 border-b border-rule py-2 pl-2.5 pr-4 transition-colors duration-300 ease-[var(--ease-io)] last:border-b-0 ${
        task.done ? 'bg-success-soft' : timing ? 'bg-accent-soft' : ''
      }`}
    >
      <button
        type="button"
        aria-pressed={task.done}
        aria-label={label}
        onClick={onToggle}
        className={`group relative grid size-11 shrink-0 cursor-pointer place-items-center rounded-full ${focus}`}
      >
        {timing && <TickRing progress={timer.progress} paused={timer.paused} />}
        <span
          className={`grid size-7 place-items-center rounded-full border-[1.5px] text-surface transition-[background-color,border-color,transform] duration-160 group-active:scale-[0.92] ${
            task.done ? 'border-success bg-success' : timing ? 'border-transparent' : 'border-line'
          } ${just ? 'animate-ring-pop' : ''}`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M5 12.5l4.5 4.5L19 7.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`[stroke-dasharray:22] transition-[stroke-dashoffset] ease-[var(--ease-io)] ${task.done ? 'delay-60 duration-240 [stroke-dashoffset:0]' : 'duration-0 [stroke-dashoffset:22]'}`}
            />
          </svg>
        </span>
      </button>

      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-1.5">
          {task.top && (
            <>
              <Star />
              <span className="sr-only">Most important. </span>
            </>
          )}
          <span
            className={`truncate text-base font-bold leading-[22px] ${
              task.done ? 'text-ink-2 line-through decoration-line decoration-1' : timing ? 'text-accent-ink' : ''
            }`}
          >
            {task.name}
          </span>
        </span>
        {(task.tiny || task.mins > 0 || task.done) && (
          <span className="flex items-center gap-2 text-[13px] leading-[18px] text-ink-2">
            {task.tiny && (
              <span className="rounded-md border border-dashed border-current px-1.5 text-[11px] font-bold leading-4 text-showup-ink">Tiny</span>
            )}
            {task.mins > 0 && (
              <span className="inline-flex items-center gap-1">
                <ClockIcon />
                {task.mins}
                <span className="sr-only"> minutes</span>
              </span>
            )}
            {task.done && <span>{task.byTimer ? 'Done when the timer ended' : 'Done'}</span>}
          </span>
        )}
      </span>

      {task.mins > 0 && <TimerControls name={task.name} t={timer} {...timerActions} />}
    </li>
  )
}

/**
 * Today's list (DESIGN.md 14): up to 5 one-off tasks under the habit grid, with optional timers.
 * timerFor(kind, id, mins, done) gives each row its timer view; timerActions(kind, id, name, mins) its handlers.
 */
const TodayList = forwardRef(function TodayList({ list, timerFor, timerActions, justId }, inputRef) {
  const { tasks, leftover } = list
  const [draft, setDraft] = useState('')
  const [preset, setPreset] = useState(0)
  const [tiny, setTiny] = useState(false)
  const done = tasks.filter((t) => t.done).length
  const full = tasks.length >= MAX_TASKS

  const submit = (e) => {
    e.preventDefault()
    const name = draft.trim()
    if (!name || full) return
    list.add({ name, mins: tiny ? 2 : preset, tiny })
    setDraft('')
    setPreset(0)
    setTiny(false)
  }

  return (
    <section aria-labelledby="today-list-title" className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 id="today-list-title" className="m-0 font-display text-2xl font-semibold">
            Today's list
          </h2>
          <p className="m-0 text-sm text-ink-2">One-off things for today. Five at most.</p>
        </div>
        <span className="text-sm text-ink-2" aria-live="polite">
          <span className="font-display text-xl font-semibold text-ink">{done}</span> of {tasks.length} done
        </span>
      </div>

      {leftover.length > 0 && (
        <div role="region" aria-label="Left from yesterday" className="flex flex-col gap-3 rounded-[18px] bg-showup-soft px-5 py-[18px]">
          <p className="m-0 text-[15px] leading-[22px]">
            <b>{leftover.length} left from yesterday.</b> Bring them into today, or let them go. Either is fine.
          </p>
          <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[15px]">
            {leftover.map((t) => (
              <li key={t.id} className="flex items-center gap-2">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-showup" />
                {t.name}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={chipClass('go')} onClick={list.carryOver}>
              Carry over
            </button>
            <button type="button" className={chipClass('quiet')} onClick={list.letGo}>
              Let them go
            </button>
          </div>
        </div>
      )}

      <div className="overflow-clip rounded-[18px] border border-rule bg-surface shadow-card">
        <ul aria-label="Today's tasks" className="m-0 list-none p-0">
          {tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              timer={timerFor('task', task.id, task.mins, task.done)}
              just={justId === task.id}
              onToggle={() => list.toggle(task.id)}
              timerActions={timerActions('task', task.id, task.name, task.mins)}
            />
          ))}
          {tasks.length === 0 && (
            <li className="flex min-h-[68px] items-center px-5 text-[15px] text-ink-2">Nothing on the list yet. Add one thing below.</li>
          )}
        </ul>

        <form onSubmit={submit} noValidate className="flex flex-col gap-3 border-t border-rule bg-paper p-4">
          {full ? (
            <p className="m-0 text-sm text-ink-2">Five is plenty for one day. Finish or remove one to add another.</p>
          ) : (
            <>
              <div className="flex gap-2">
                <label htmlFor="task-new" className="sr-only">
                  New task
                </label>
                <input
                  ref={inputRef}
                  id="task-new"
                  type="text"
                  autoComplete="off"
                  placeholder="Add a task for today"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="h-11 min-w-0 flex-1 rounded-xl border-[1.5px] border-line bg-surface px-3.5 text-[15px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ink-2 hover:border-ink-2 focus-visible:border-ink focus-visible:shadow-[0_0_0_3px_var(--rule)]"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-accent px-[18px] text-[15px] font-bold text-on-accent transition hover:brightness-105 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span aria-hidden="true" className="grid w-6 place-items-center text-ink-2">
                  <ClockIcon />
                </span>
                <span role="radiogroup" aria-label="Timer length" className="flex flex-wrap gap-1.5">
                  {PRESETS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      role="radio"
                      aria-checked={!tiny && preset === m}
                      aria-label={m ? `${m} minutes` : 'No timer'}
                      onClick={() => {
                        setPreset(m)
                        setTiny(false)
                      }}
                      className={`${chipClass()} min-w-11`}
                    >
                      {m || '–'}
                    </button>
                  ))}
                </span>
                <span aria-hidden="true" className="mx-1.5 h-6 w-px bg-rule" />
                <button type="button" role="switch" aria-checked={tiny} onClick={() => setTiny((v) => !v)} className={chipClass()}>
                  Tiny
                </button>
              </div>
            </>
          )}
        </form>
      </div>
      <p className="m-0 max-w-[620px] text-[13px] leading-[19px] text-ink-2">
        When a timer runs out, the task is checked off for you, with Undo in case you were interrupted. Stopping early
        leaves it unchecked. Unfinished tasks never go overdue: tomorrow morning you choose to carry them over or let
        them go.
      </p>
    </section>
  )
})

export default TodayList
