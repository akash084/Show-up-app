import { useEffect, useRef, useState } from "react"
import { MotionConfig } from "motion/react"
import "./index.css"
import { Home, HabitsPage, WeekPage, Sidebar, AddHabitDialog, SplashGate } from "./components"
import useTheme from "./hooks/useTheme.js"
import useSidebar from "./hooks/useSidebar.js"
import useAppReady from "./hooks/useAppReady.js"
import useTimeTint from "./hooks/useTimeTint.js"
import { seedHabits } from "./data/seedHabits.js"
import DayComplete from "./components/home/DayComplete.jsx"
import { celebratedToday } from "./lib/dayComplete.js"

function App() {
  const [theme, setTheme] = useTheme()
  const [timeTint, setTimeTint] = useTimeTint(theme)
  const [collapsed, toggleSidebar] = useSidebar()
  const ready = useAppReady()
  const [page, setPage] = useState("Today")
  const [habits, setHabits] = useState(seedHabits)
  const [adding, setAdding] = useState(false)
  const [toast, setToast] = useState(null) // { message, onUndo }
  const toastTimer = useRef(null)
  const [enteringId, setEnteringId] = useState(null) // just-added habit; its Today card slides in
  const enterTimer = useRef(null)

  useEffect(() => () => {
    clearTimeout(toastTimer.current)
    clearTimeout(enterTimer.current)
  }, [])

  // Bottom-centre status toast with Undo; stays 6s.
  const notify = (message, onUndo) => {
    clearTimeout(toastTimer.current)
    setToast({ message, onUndo })
    toastTimer.current = setTimeout(() => setToast(null), 6000)
  }

  // Today counts toward the streak, so checking adds a day and unchecking takes it back.
  const toggleHabit = (id) =>
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id ? { ...h, checked: !h.checked, streak: Math.max(0, h.streak + (h.checked ? -1 : 1)) } : h,
      ),
    )

  const addHabit = (habit) => {
    setHabits((prev) => [...prev, habit])
    setEnteringId(habit.id)
    clearTimeout(enterTimer.current)
    enterTimer.current = setTimeout(() => setEnteringId(null), 1600) // enter + accent ring
    notify(`Added ${habit.name}`, () => setHabits((prev) => prev.filter((h) => h.id !== habit.id)))
  }

  const openAdd = () => setAdding(true)

  const today = habits.filter((h) => !h.paused)
  const doneToday = today.filter((h) => h.checked).length
  const allDone = today.length > 0 && doneToday === today.length

  // Daily celebration: when the last habit is checked (on any page), once per day.
  // Opening the app with everything already done doesn't count; only the change to all done does.
  const [prevAllDone, setPrevAllDone] = useState(allDone)
  const [celebrating, setCelebrating] = useState(false)
  if (allDone !== prevAllDone) {
    setPrevAllDone(allDone)
    if (allDone && !celebratedToday()) setCelebrating(true)
  }
  const best = today.reduce((a, h) => (!a || h.streak > a.streak ? h : a), null)

  return (
    <MotionConfig reducedMotion="user">
    <SplashGate ready={ready}>
      <div className="flex min-h-dvh flex-wrap">
        <Sidebar
          current={page}
          onNavigate={setPage}
          theme={theme}
          onThemeChange={setTheme}
          collapsed={collapsed}
          onToggleCollapsed={toggleSidebar}
          done={doneToday}
          total={today.length}
          timeTint={timeTint}
          onTimeTintChange={setTimeTint}
        />
        {page === "Habits" ? (
          <HabitsPage habits={habits} setHabits={setHabits} onAdd={openAdd} onNotify={notify} />
        ) : page === "Week" ? (
          <WeekPage habits={habits} onToggle={toggleHabit} />
        ) : (
          <Home habits={habits} onToggle={toggleHabit} onAdd={openAdd} enteringId={enteringId} />
        )}
        {adding && <AddHabitDialog onAdd={addHabit} onClose={() => setAdding(false)} />}
        {celebrating && <DayComplete count={today.length} best={best} onClose={() => setCelebrating(false)} />}
        {toast && (
          <div role="status" className="fixed bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-4 rounded-xl bg-ink py-1 pl-5 pr-1 text-[15px] text-paper shadow-card">
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => {
                toast.onUndo()
                clearTimeout(toastTimer.current)
                setToast(null)
              }}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-lg px-3 font-bold underline hover:bg-paper/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper"
            >
              Undo
            </button>
          </div>
        )}
      </div>
    </SplashGate>
    </MotionConfig>
  )
}

export default App
