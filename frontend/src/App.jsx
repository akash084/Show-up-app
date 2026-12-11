import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react"
import { MotionConfig } from "motion/react"
import "./index.css"
import { Home, HabitsPage, WeekPage, Sidebar, AddHabitDialog, SplashGate } from "./components"
import TopBar from "./components/layout/TopBar.jsx"
import CommandMenu from "./components/layout/CommandMenu.jsx"
import { buildCommands } from "./lib/commands.js"
import { href, currentRoute } from "./lib/paths.js"
import useShortcuts from "./hooks/useShortcuts.js"
import useTheme from "./hooks/useTheme.js"
import useSidebar from "./hooks/useSidebar.js"
import useAppReady from "./hooks/useAppReady.js"
import useTimeTint from "./hooks/useTimeTint.js"
import useTodayList, { MAX_TASKS } from "./hooks/useTodayList.js"
import { useTimer, fmt } from "./lib/useTimer.js"
import { seedHabits, timerMinutesFor } from "./data/seedHabits.js"
import { prefersReducedMotion } from "./lib/motion.js"
import DayComplete from "./components/home/DayComplete.jsx"
import { celebratedToday } from "./lib/dayComplete.js"

// Your climb loads on demand: it brings Lottie, which the other app pages never need.
const ClimbPage = lazy(() => import("./components/climb/ClimbPage.jsx"))

// Timer ids: habits are "h:<id>" so they never clash with task ids.
const timerId = (kind, id) => (kind === "habit" ? `h:${id}` : id)

// App routes (DESIGN.md 19), written from the site root; lib/paths.js adds the base on GitHub Pages.
// "/" is the landing page, handled in Root.jsx.
const PAGES = { "/today": "Today", "/habits": "Habits", "/week": "Week", "/climb": "Climb" }
const PATHS = Object.fromEntries(Object.entries(PAGES).map(([path, name]) => [name, path]))

/** The page and, on /climb/<id>, the habit whose journey is open. */
const readRoute = (path = currentRoute()) => {
  const m = path.match(/^\/climb\/([^/]+)\/?$/)
  if (m) return { page: "Climb", habit: decodeURIComponent(m[1]) }
  return { page: PAGES[path] ?? "Today", habit: null }
}

function App() {
  const [theme, setTheme] = useTheme()
  const [timeTint, setTimeTint] = useTimeTint(theme)
  const [collapsed, toggleSidebar] = useSidebar()
  const ready = useAppReady()
  const [route, setRoute] = useState(readRoute)
  const { page, habit: journeyId } = route
  const setPage = useCallback((p) => {
    setRoute({ page: p, habit: null })
    const path = PATHS[p]
    if (path && currentRoute() !== path) window.history.pushState(null, "", href(path))
  }, [])
  useEffect(() => {
    const onPop = () => setRoute(readRoute())
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [])
  // Your climb: a habit's journey is /climb/<id>; null goes back to the overview.
  const openJourney = useCallback((id) => {
    setRoute({ page: "Climb", habit: id })
    const path = id ? `/climb/${encodeURIComponent(id)}` : "/climb"
    if (currentRoute() !== path) window.history.pushState(null, "", href(path))
  }, [])
  const [habits, setHabits] = useState(seedHabits)
  const list = useTodayList()
  const [adding, setAdding] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false) // command menu (DESIGN.md 16)
  const [toast, setToast] = useState(null) // { message, onUndo, icon }
  const toastTimer = useRef(null)
  const [enteringId, setEnteringId] = useState(null) // just-added habit; its Today card slides in
  const enterTimer = useRef(null)
  const [announce, setAnnounce] = useState("") // polite live region for timer moments, never every second
  const [justId, setJustId] = useState(null) // item whose timer just finished; its tick circle pops
  const justTimer = useRef(null)
  const [pendingStart, setPendingStart] = useState(null) // { kind, id, name, mins } waiting on "Switch"
  const taskInputRef = useRef(null)

  useEffect(() => () => {
    clearTimeout(toastTimer.current)
    clearTimeout(enterTimer.current)
    clearTimeout(justTimer.current)
  }, [])

  // Bottom-centre status toast with Undo; stays 6s (8s after a timer finishes).
  const notify = useCallback((message, onUndo, { ms = 6000, icon = false } = {}) => {
    clearTimeout(toastTimer.current)
    setToast({ message, onUndo, icon })
    toastTimer.current = setTimeout(() => setToast(null), ms)
  }, [])

  const setHabitChecked = useCallback(
    (id, checked) =>
      setHabits((prev) =>
        prev.map((h) =>
          h.id === id && h.checked !== checked
            ? { ...h, checked, streak: Math.max(0, h.streak + (checked ? 1 : -1)) }
            : h,
        ),
      ),
    [],
  )

  // ---- Timer (one at a time, DESIGN.md 14) ----
  const { finishByTimer, uncheck: uncheckTask } = list
  const timer = useTimer({
    onFinish: (t) => {
      const isHabit = t.kind === "habit"
      if (isHabit) setHabitChecked(t.id, true)
      else finishByTimer(t.id)
      setJustId(timerId(t.kind, t.id))
      clearTimeout(justTimer.current)
      justTimer.current = setTimeout(() => setJustId(null), 420)
      setAnnounce(`Time is up. ${t.name} is done.`)
      notify(
        `Done: ${t.name}`,
        () => (isHabit ? setHabitChecked(t.id, false) : uncheckTask(t.id)),
        { ms: 8000, icon: true },
      )
    },
    onHalfway: (t, left) => setAnnounce(`Halfway: ${fmt(left)} left on ${t.name}`),
  })
  const running = timer.timer

  const begin = (kind, id, name, mins) => {
    timer.start({ kind, id, name }, mins)
    setPendingStart(null)
    setAnnounce(`${name} timer started, ${mins} minutes`)
  }
  const requestStart = (kind, id, name, mins) => {
    if (running && timerId(running.kind, running.id) !== timerId(kind, id)) {
      setPendingStart({ kind, id, name, mins })
      return
    }
    begin(kind, id, name, mins)
  }
  const pauseTimer = () => {
    timer.pause()
    setAnnounce(`${running?.name ?? "Timer"} paused`)
  }
  const resumeTimer = () => {
    timer.resume()
    setAnnounce(`${running?.name ?? "Timer"} resumed`)
  }
  const stopTimer = () => {
    timer.stop()
    setAnnounce("Timer stopped. Not checked off.")
  }
  const timerControls = { ...timer, pause: pauseTimer, resume: resumeTimer, stop: stopTimer }

  /** What one item's timer looks like: { mins, done, mine, running, paused, left, progress }. */
  const timerFor = (kind, id, mins, done) => {
    const mine = !!running && timerId(running.kind, running.id) === timerId(kind, id)
    return {
      mins,
      done,
      mine,
      running: mine && timer.isRunning,
      paused: mine && timer.isPaused,
      left: mine ? timer.left : mins * 60_000,
      progress: mine ? timer.progress : 0,
    }
  }
  const timerActions = (kind, id, name, mins) => ({
    onStart: () => requestStart(kind, id, name, mins),
    onPause: pauseTimer,
    onResume: resumeTimer,
    onPlus: () => timer.addMinutes(5),
    onStop: stopTimer,
  })

  // Checking an item off by hand ends its timer.
  const stopIfTiming = (kind, id) => {
    if (running && timerId(running.kind, running.id) === timerId(kind, id)) timer.stop()
  }

  // Today counts toward the streak, so checking adds a day and unchecking takes it back.
  const toggleHabit = (id) => {
    stopIfTiming("habit", id)
    const h = habits.find((x) => x.id === id)
    if (h) setHabitChecked(id, !h.checked)
  }
  const todayList = {
    ...list,
    toggle: (id) => {
      stopIfTiming("task", id)
      list.toggle(id)
    },
  }

  const addHabit = (habit) => {
    setHabits((prev) => [...prev, habit])
    setEnteringId(habit.id)
    clearTimeout(enterTimer.current)
    enterTimer.current = setTimeout(() => setEnteringId(null), 1600) // enter + accent ring
    notify(`Added ${habit.name}`, () => setHabits((prev) => prev.filter((h) => h.id !== habit.id)))
  }

  const openAdd = () => setAdding(true)

  // Go to Today and focus the task field once it is on screen.
  const focusTaskField = () => {
    setPage("Today")
    setTimeout(() => {
      const el = taskInputRef.current
      if (!el) return
      el.focus({ preventScroll: true })
      el.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" })
    }, 0)
  }
  // "Add a task instead" from the Add dialog.
  const addTaskInstead = () => {
    setAdding(false)
    focusTaskField()
  }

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

  // ---- Command menu and shortcuts (DESIGN.md 16) ----
  const go = (name) => setPage(name)
  useShortcuts({
    menu: () => !adding && setMenuOpen(true),
    go: { t: () => go("Today"), w: () => go("Week"), h: () => go("Habits"), c: () => go("Climb") },
    t: focusTaskField,
    h: openAdd,
  })
  const addTaskNamed = (name) => {
    const id = list.add({ name })
    notify(`Added ${name}`, () => list.remove(id))
  }
  const commands = menuOpen
    ? buildCommands({
        timer: running && { name: running.name, paused: timer.isPaused, leftText: fmt(timer.left) },
        timingId: running ? timerId(running.kind, running.id) : null,
        habits: today.map((h) => ({ id: h.id, name: h.name, checked: h.checked, mins: timerMinutesFor(h) })),
        tasks: list.tasks,
        theme,
        collapsed,
        pages: [["Today", "G T"], ["Week", "G W"], ["Habits", "G H"], ["Climb", "G C"]],
        run: {
          pause: pauseTimer,
          resume: resumeTimer,
          plus: () => timer.addMinutes(5),
          stop: stopTimer,
          toggleHabit,
          toggleTask: todayList.toggle,
          // A switch from another running timer asks first, and that question lives on Today.
          start: (kind, id, name, mins) => {
            if (running && timerId(running.kind, running.id) !== timerId(kind, id)) setPage("Today")
            requestStart(kind, id, name, mins)
          },
          addTask: focusTaskField,
          addHabit: openAdd,
          toggleTheme: () => setTheme(theme === "light" ? "dark" : "light"),
          toggleSidebar,
          go,
        },
      })
    : []

  const pending = pendingStart && {
    current: running?.name ?? "current",
    next: pendingStart.name,
    keep: () => setPendingStart(null),
    go: () => begin(pendingStart.kind, pendingStart.id, pendingStart.name, pendingStart.mins),
  }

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
        <main
          className="app-main flex min-w-0 flex-[999_1_560px] flex-col gap-7 bg-paper text-ink"
        >
          <TopBar timer={timerControls} done={doneToday} total={today.length} onAdd={openAdd} onSearch={() => setMenuOpen(true)} />
          {page === "Climb" ? (
            <Suspense fallback={null}>
              <ClimbPage habits={habits} habitId={journeyId} onOpenHabit={openJourney} onNavigate={setPage} />
            </Suspense>
          ) : page === "Habits" ? (
            <HabitsPage habits={habits} setHabits={setHabits} onAdd={openAdd} onNotify={notify} />
          ) : page === "Week" ? (
            <WeekPage habits={habits} onToggle={toggleHabit} />
          ) : (
            <Home
              habits={habits}
              onToggle={toggleHabit}
              onAdd={openAdd}
              enteringId={enteringId}
              timerFor={timerFor}
              timerActions={timerActions}
              justId={justId}
              pending={pending}
              list={todayList}
              taskInputRef={taskInputRef}
            />
          )}
        </main>
        {adding && <AddHabitDialog onAdd={addHabit} onClose={() => setAdding(false)} onAddTask={addTaskInstead} />}
        {menuOpen && (
          <CommandMenu
            commands={commands}
            onClose={() => setMenuOpen(false)}
            canAddTask={list.tasks.length < MAX_TASKS}
            onAddTask={addTaskNamed}
          />
        )}
        {celebrating && <DayComplete count={today.length} best={best} onClose={() => setCelebrating(false)} />}
        <span className="sr-only" aria-live="polite">
          {announce}
        </span>
        {toast && (
          <div
            role="status"
            className="fixed bottom-[calc(80px+env(safe-area-inset-bottom))] left-1/2 z-40 flex max-w-[calc(100%-32px)] -translate-x-1/2 animate-note-in items-center gap-3 whitespace-nowrap rounded-[14px] min-[700px]:bottom-7 bg-ink py-1.5 pl-4 pr-2 text-[15px] font-bold text-paper shadow-[0_12px_32px_-12px_rgba(0,0,0,.5)] motion-reduce:animate-scrim-in"
          >
            {toast.icon && (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            )}
            <span className="min-w-0 truncate">{toast.message}</span>
            <button
              type="button"
              onClick={() => {
                toast.onUndo()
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
    </SplashGate>
    </MotionConfig>
  )
}

export default App
