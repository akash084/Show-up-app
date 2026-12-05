import { useEffect, useRef, useState } from "react"
import "./index.css"
import { Home, HabitsPage, WeekPage, Sidebar, AddHabitDialog, SplashGate } from "./components"
import useTheme from "./hooks/useTheme.js"
import useSidebar from "./hooks/useSidebar.js"
import useAppReady from "./hooks/useAppReady.js"
import { seedHabits } from "./data/seedHabits.js"

function App() {
  const [theme, setTheme] = useTheme()
  const [collapsed, toggleSidebar] = useSidebar()
  const ready = useAppReady()
  const [page, setPage] = useState("Today")
  const [habits, setHabits] = useState(seedHabits)
  const [adding, setAdding] = useState(false)
  const [toast, setToast] = useState(null) // { message, onUndo }
  const toastTimer = useRef(null)

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  // Bottom-centre status toast with Undo; stays 6s.
  const notify = (message, onUndo) => {
    clearTimeout(toastTimer.current)
    setToast({ message, onUndo })
    toastTimer.current = setTimeout(() => setToast(null), 6000)
  }

  const toggleHabit = (id) =>
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, checked: !h.checked } : h)))

  const addHabit = (habit) => {
    setHabits((prev) => [...prev, habit])
    notify(`Added ${habit.name}`, () => setHabits((prev) => prev.filter((h) => h.id !== habit.id)))
  }

  const openAdd = () => setAdding(true)

  return (
    <SplashGate ready={ready}>
      <div className="flex min-h-dvh flex-wrap">
        <Sidebar
          current={page}
          onNavigate={setPage}
          theme={theme}
          onThemeChange={setTheme}
          collapsed={collapsed}
          onToggleCollapsed={toggleSidebar}
        />
        {page === "Habits" ? (
          <HabitsPage habits={habits} setHabits={setHabits} onAdd={openAdd} onNotify={notify} />
        ) : page === "Week" ? (
          <WeekPage habits={habits} onToggle={toggleHabit} />
        ) : (
          <Home habits={habits} onToggle={toggleHabit} onAdd={openAdd} />
        )}
        {adding && <AddHabitDialog onAdd={addHabit} onClose={() => setAdding(false)} />}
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
  )
}

export default App
