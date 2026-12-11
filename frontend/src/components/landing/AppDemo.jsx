import { useEffect, useRef, useState } from 'react'
import { TaskRow } from '../home/TodayList.jsx'
import { TimerPill, ProgressRing } from '../layout/TopBar.jsx'
import { useTimer } from '../../lib/useTimer.js'

const SAMPLE = [
  { id: 'demo-1', name: 'Stretch', mins: 2, tiny: true, done: false, byTimer: false, top: false },
  { id: 'demo-2', name: 'Read one page', mins: 2, tiny: true, done: false, byTimer: false, top: false },
  { id: 'demo-3', name: 'Walk outside', mins: 5, tiny: true, done: false, byTimer: false, top: false },
]
const SPEED = 30

/**
 * A working Today demo for the landing page: the app's own Today's list rows, timer pill and progress ring,
 * in the light Ember skin, with sample tasks. The timer runs 30x fast, lives in memory only (never touches
 * the reader's real timer in localStorage) and auto-completes with an 8s Undo toast, as in the app.
 */
function Demo() {
  const [tasks, setTasks] = useState(SAMPLE)
  const [toast, setToast] = useState(null) // { id, name }
  const [justId, setJustId] = useState(null)
  const toastTimer = useRef(0)
  const justTimer = useRef(0)
  useEffect(
    () => () => {
      clearTimeout(toastTimer.current)
      clearTimeout(justTimer.current)
    },
    [],
  )

  const setDone = (id, done, byTimer = false) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, done, byTimer } : t)))

  const timer = useTimer({
    persist: false,
    speed: SPEED,
    onFinish: (t) => {
      setDone(t.id, true, true)
      setJustId(t.id)
      clearTimeout(justTimer.current)
      justTimer.current = setTimeout(() => setJustId(null), 420)
      setToast({ id: t.id, name: t.name })
      clearTimeout(toastTimer.current)
      toastTimer.current = setTimeout(() => setToast(null), 8000)
    },
  })
  const running = timer.timer

  const timerFor = (task) => {
    const mine = running?.id === task.id
    return {
      mins: task.mins,
      done: task.done,
      mine,
      running: mine && timer.isRunning,
      paused: mine && timer.isPaused,
      left: mine ? timer.left : task.mins * 60_000,
      progress: mine ? timer.progress : 0,
    }
  }
  const actions = (task) => ({
    onStart: () => timer.start({ kind: 'task', id: task.id, name: task.name }, task.mins),
    onPause: timer.pause,
    onResume: timer.resume,
    onPlus: () => timer.addMinutes(5),
    onStop: timer.stop,
  })
  const toggle = (task) => {
    if (running?.id === task.id) timer.stop()
    setDone(task.id, !task.done)
  }
  const done = tasks.filter((t) => t.done).length

  return (
    <div className="demo-wrap" data-sc-in>
      <div data-theme="light" className="demo bg-paper text-ink" role="group" aria-label="Show Up demo with sample tasks">
        <div className="flex min-h-14 items-center gap-2 rounded-2xl border border-rule bg-surface py-1.5 pl-4 pr-1.5">
          <b className="text-[15px]">Today</b>
          <span className="flex min-w-0 flex-1 justify-center max-[480px]:invisible">
            {running ? <TimerPill timer={timer} /> : <span className="text-sm text-ink-2">No timer running</span>}
          </span>
          <ProgressRing done={done} total={tasks.length} noun="tasks" />
        </div>
        <h3 className="m-0 mt-5 mb-3 px-1 font-display text-2xl font-semibold">Your list for today</h3>
        <div className="overflow-clip rounded-[18px] border border-rule bg-surface shadow-card">
          <ul aria-label="Sample tasks" className="m-0 list-none p-0">
            {tasks.map((task) => (
              <TaskRow key={task.id} task={task} timer={timerFor(task)} just={justId === task.id} onToggle={() => toggle(task)} timerActions={actions(task)} />
            ))}
          </ul>
        </div>
        <p className="m-0 mt-3 px-1 text-[13px] text-ink-2">Sample tasks. Timers run 30x faster here.</p>
      </div>
      {toast && (
        <div
          role="status"
          className="absolute bottom-[-1.4rem] left-1/2 z-10 flex -translate-x-1/2 animate-note-in items-center gap-3 whitespace-nowrap rounded-[14px] bg-ink py-1.5 pl-4 pr-2 text-[15px] font-bold text-paper shadow-[0_12px_32px_-12px_rgba(0,0,0,.5)] motion-reduce:animate-none"
          data-theme="light"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          <span>Done: {toast.name}</span>
          <button
            type="button"
            onClick={() => {
              setDone(toast.id, false)
              clearTimeout(toastTimer.current)
              setToast(null)
            }}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-[10px] px-3 underline underline-offset-4 hover:bg-paper/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper"
          >
            Undo
          </button>
        </div>
      )}
    </div>
  )
}

const FEATURES = [
  {
    law: 'Make it small',
    what: '2-minute timers',
    icon: (
      <svg className="ico" viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="36" r="20" />
        <path d="M26 8 h12 M32 8 v8" />
        <path className="hand" d="M32 36 V24" />
      </svg>
    ),
  },
  {
    law: 'Let it compound',
    what: 'Streaks and a daily ring',
    icon: (
      <svg className="ico flame" viewBox="0 0 64 64" aria-hidden="true">
        <path className="fl" d="M32 6 C38 18 48 24 48 38 a16 16 0 0 1 -32 0 C16 30 21 25 24 18 C28 24 30 26 32 28 C35 21 35 13 32 6 Z" />
      </svg>
    ),
  },
  {
    law: 'Stay disciplined',
    what: '5 tasks a day, no overdue pile',
    icon: (
      <svg className="ico" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M12 18 l4 4 l7 -8 M30 18 H54 M12 34 l4 4 l7 -8 M30 34 H54 M30 50 H46" />
        <circle cx="17" cy="50" r="4" />
      </svg>
    ),
  },
]

/** Chapter 7, "Show Up does it for you" (dusk, static): the working demo and three feature tiles. */
export default function AppDemo() {
  return (
    <section className="ch app g-dusk" id="app" data-chapter="Show Up" data-tone="dusk">
      <div className="wrap">
        <div className="app-head" data-sc-in>
          <h2>Show Up does it for you.</h2>
          <p className="body">Try it: start a timer and watch it finish.</p>
        </div>
        <div className="app-grid">
          <Demo />
          <ul className="feats viz">
            {FEATURES.map((f) => (
              <li key={f.law}>
                {f.icon}
                <div>
                  <span className="law">{f.law}</span>
                  <b>{f.what}</b>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
