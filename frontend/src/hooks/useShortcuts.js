import { useEffect, useRef } from 'react'

// App keyboard shortcuts (DESIGN.md 16 and 19): Cmd K / Ctrl K toggles the command menu; the hints it shows work
// anywhere outside a text field: G then T / W / H / C goes to Today / Week / Habits / Climb, T adds a task, H adds a habit.
// Single keys are ignored while typing, with a modifier held, or while a dialog is open.

const typing = (el) => !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))

/** keys: { menu, go: { t, w, h }, t, h } handlers. */
export default function useShortcuts(keys) {
  const ref = useRef(keys)
  useEffect(() => {
    ref.current = keys
  })

  useEffect(() => {
    let gAt = 0
    const onKey = (e) => {
      const k = ref.current
      const key = e.key.toLowerCase()
      if ((e.metaKey || e.ctrlKey) && key === 'k') {
        e.preventDefault()
        k.menu?.()
        return
      }
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || typing(e.target)) return
      if (document.querySelector('dialog[open]')) return
      if (gAt && Date.now() - gAt < 1200 && k.go?.[key]) {
        gAt = 0
        e.preventDefault()
        k.go[key]()
        return
      }
      gAt = 0
      if (key === 'g') gAt = Date.now()
      else if ((key === 't' || key === 'h') && k[key]) {
        e.preventDefault()
        k[key]()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
