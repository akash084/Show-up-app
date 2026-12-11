import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { filterCommands } from '../../lib/commands.js'

/**
 * Command menu (DESIGN.md 16). Mount it only while open; it opens as a modal <dialog> (focus trapped, page inert)
 * and the browser returns focus to the trigger when it closes.
 * commands: buildCommands() for the current state. onClose: called once the dialog has closed.
 * canAddTask / onAddTask: the Add "<text>" as a task item at the end of a search.
 */
export default function CommandMenu({ commands, onClose, canAddTask, onAddTask }) {
  const ref = useRef(null)
  const listRef = useRef(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  useEffect(() => {
    const d = ref.current
    if (!d.open) d.showModal()
  }, [])

  const { groups, flat, none, q, raw } = filterCommands(commands, query, { canAddTask, addTask: onAddTask })
  const act = Math.min(active, Math.max(0, flat.length - 1))

  // Keep the active option in view while moving with the keyboard.
  useLayoutEffect(() => {
    listRef.current?.querySelector(`#k-opt-${act}`)?.scrollIntoView({ block: 'nearest' })
  }, [act, query])

  const close = () => ref.current?.close()

  const runItem = (item) => {
    if (!item) return
    close()
    item.fn()
  }

  const onKey = (e) => {
    const n = flat.length
    const k = e.key
    if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Home' || k === 'End') {
      e.preventDefault()
      if (!n) return
      setActive(k === 'Home' ? 0 : k === 'End' ? n - 1 : (act + (k === 'ArrowDown' ? 1 : -1) + n) % n)
    } else if (k === 'Enter') {
      e.preventDefault()
      runItem(flat[act])
    } else if (k === 'Escape') {
      e.preventDefault()
      close()
    }
  }

  // Cmd K toggles: close here (from anywhere in the dialog), and keep the window shortcut from seeing it.
  const onDialogKey = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      e.stopPropagation()
      close()
    }
  }

  let idx = 0
  const count = none ? 'No matches' : `${flat.length} ${flat.length === 1 ? 'result' : 'results'}`

  return (
    <dialog
      ref={ref}
      aria-label="Command menu"
      onClose={onClose}
      onKeyDown={onDialogKey}
      onClick={(e) => e.target === ref.current && close()}
      className="fixed inset-x-0 top-3 mx-auto my-0 w-[640px] max-w-[calc(100%-24px)] sm:top-24 sm:max-w-[calc(100%-48px)] overflow-clip rounded-[18px] border border-rule bg-surface p-0 text-ink shadow-[0_28px_72px_-24px_rgba(0,0,0,.5)] backdrop:bg-[rgba(35,26,20,.45)] open:animate-k-in backdrop:animate-[scrim-in_160ms_linear] motion-reduce:open:animate-[scrim-in_150ms_linear]"
    >
      <div className="flex h-15 items-center gap-3 border-b border-rule pl-[18px] pr-3 text-ink-2">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="shrink-0">
          <circle cx="11" cy="11" r="6.5" />
          <path d="M20 20l-4.2-4.2" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
          }}
          onKeyDown={onKey}
          placeholder="Type a habit, task or action"
          autoFocus
          autoComplete="off"
          spellCheck={false}
          role="combobox"
          aria-expanded="true"
          aria-controls="k-list"
          aria-autocomplete="list"
          aria-activedescendant={flat.length ? `k-opt-${act}` : undefined}
          aria-label="Command menu search"
          className="h-11 min-w-0 flex-1 border-0 bg-transparent text-lg text-ink outline-none placeholder:text-ink-2"
        />
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="grid min-h-8 min-w-11 cursor-pointer place-items-center rounded-lg border border-rule px-2 text-xs font-bold text-ink-2 hover:border-line hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          esc
        </button>
      </div>

      <div className="max-h-[min(420px,calc(100dvh-140px))] overflow-y-auto px-2 pb-2 pt-1.5">
        <div id="k-list" ref={listRef} role="listbox" aria-label="Results">
          {groups.map((g) => (
            <div key={g.name} role="group" aria-label={g.name}>
              <div aria-hidden="true" className="px-2.5 pb-1.5 pt-3 text-xs font-bold text-ink-2">
                {g.name}
              </div>
              {g.items.map((o) => {
                const i = idx++
                const on = i === act
                const at = q ? o.label.toLowerCase().indexOf(q) : -1
                return (
                  <div
                    key={`${o.g}:${o.label}`}
                    id={`k-opt-${i}`}
                    role="option"
                    aria-selected={on}
                    onClick={() => runItem(o)}
                    onMouseMove={() => !on && setActive(i)}
                    className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-2.5 ${on ? 'bg-accent-soft text-accent-ink' : 'text-ink'}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`grid size-8 flex-none place-items-center rounded-[10px] ${on ? 'bg-surface text-accent' : `bg-paper ${o.tone === 'ok' ? 'text-success' : o.tone === 'go' ? 'text-accent' : 'text-ink-2'}`}`}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d={o.d} />
                      </svg>
                    </span>
                    <span className="min-w-0 flex-1 truncate text-base font-bold">
                      {at >= 0 ? (
                        <>
                          {o.label.slice(0, at)}
                          <mark className="bg-transparent text-inherit underline decoration-accent decoration-2 underline-offset-[3px]">
                            {o.label.slice(at, at + q.length)}
                          </mark>
                          {o.label.slice(at + q.length)}
                        </>
                      ) : (
                        o.label
                      )}
                    </span>
                    {o.hint && <span className={`whitespace-nowrap text-[13px] tabular-nums ${on ? 'text-accent-ink' : 'text-ink-2'}`}>{o.hint}</span>}
                    {o.kbd && (
                      <span aria-hidden="true" className="rounded-md border border-rule px-1.5 py-0.5 text-xs font-bold text-ink-2">
                        {o.kbd}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
        {none && <p className="px-2.5 pb-1.5 pt-3.5 text-[15px] text-ink-2">No habits or tasks match “{raw}”.</p>}
      </div>

      <div aria-hidden="true" className="hidden flex-wrap items-center sm:flex gap-x-[18px] gap-y-1.5 border-t border-rule bg-paper px-[18px] py-2.5 text-xs text-ink-2">
        <span className="inline-flex items-center gap-1.5">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>Move
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Kbd>↵</Kbd>Run
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Kbd>esc</Kbd>Close
        </span>
        <span className="ml-auto inline-flex items-center gap-1.5">
          <Kbd>⌘K</Kbd>Open anywhere
        </span>
      </div>

      <span className="sr-only" aria-live="polite">
        {count}
      </span>
    </dialog>
  )
}

const Kbd = ({ children }) => <span className="rounded-md border border-rule px-1.5 py-0.5 font-bold">{children}</span>
