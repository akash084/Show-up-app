import { useEffect, useRef, useState } from 'react'

const categories = ['Mind', 'Body', 'People', 'Home']

const input =
  'h-12 w-full rounded-xl border-[1.5px] border-line bg-surface px-3.5 text-base text-ink outline-none transition hover:border-ink-2 focus-visible:border-ink focus-visible:ring-[3px] focus-visible:ring-rule'

const inputError = 'border-accent focus-visible:border-accent focus-visible:ring-accent-soft'

const ErrorText = ({ id, children }) => (
  <p id={id} className="m-0 flex items-center gap-1.5 text-[13px] font-bold text-accent-ink">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5M12 16h.01" />
    </svg>
    {children}
  </p>
)

const Field = ({ id, label, dot, value, onChange, error }) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={id} className="flex items-center gap-2 text-sm font-bold">
      {dot && <span className={`size-2.5 rounded-full ${dot}`} aria-hidden="true" />}
      {label}
    </label>
    <input
      id={id}
      type="text"
      className={`${input} ${error ? inputError : ''}`}
      value={value}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      onChange={(e) => onChange(e.target.value)}
    />
    {error && <ErrorText id={`${id}-error`}>{error}</ErrorText>}
  </div>
)

// Validation messages use the design copy.
const validate = (d) => ({
  name: d.name.trim() ? '' : 'Give your habit a name so you can spot it.',
  std: d.std.trim() ? '' : 'Add a target, like 10 pages or 15 minutes.',
})

/** Right-hand edit panel. Uses a native modal <dialog>: focus trap, inert page, Esc and focus return come built in.
 *  Pass habit=null to close. */
const EditHabitDrawer = ({ habit, onSave, onDelete, onClose }) => {
  const ref = useRef(null)
  const [draft, setDraft] = useState(habit)
  const [submitted, setSubmitted] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  useEffect(() => {
    const d = ref.current
    if (habit && !d.open) {
      setDraft(habit)
      setSubmitted(false)
      setConfirmingDelete(false)
      d.showModal()
    } else if (!habit && d.open) {
      d.close()
    }
  }, [habit])

  const errors = draft ? validate(draft) : {}
  const shown = submitted ? errors : {}
  const set = (key) => (value) => setDraft((prev) => ({ ...prev, [key]: value }))

  return (
    <dialog
      ref={ref}
      aria-labelledby="edit-habit-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 ml-auto h-dvh max-h-none w-[420px] max-w-full overflow-y-auto border-l border-rule bg-surface p-0 text-ink backdrop:bg-black/30 open:animate-drawer-in backdrop:animate-scrim-in motion-reduce:open:animate-scrim-in"
    >
      {draft && (
        <form
          method="dialog"
          onSubmit={(e) => {
            e.preventDefault()
            setSubmitted(true)
            if (errors.name || errors.std) {
              e.currentTarget.querySelector('[aria-invalid]')?.focus()
              return
            }
            onSave({ ...draft, name: draft.name.trim(), std: draft.std.trim(), ch: draft.ch.trim(), su: draft.su.trim() })
          }}
          className="flex min-h-full flex-col gap-5 px-7 pb-7 pt-6"
        >
          <div className="flex items-center justify-between">
            <h2 id="edit-habit-title" className="m-0 font-display text-[26px] font-semibold">
              Edit habit
            </h2>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="-mr-2.5 inline-grid size-11 cursor-pointer place-items-center rounded-xl text-ink-2 transition hover:bg-rule focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <Field id="edit-name" label="Habit name" value={draft.name} onChange={set('name')} error={shown.name} />

          <div role="radiogroup" aria-label="Category" className="flex flex-col gap-2">
            <span className="text-sm font-bold">
              Category <span className="font-normal text-ink-2">(optional)</span>
            </span>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={draft.cat === c}
                  onClick={() => set('cat')(c)}
                  className="inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-line px-4 text-[15px] transition hover:bg-paper aria-checked:border-ink aria-checked:bg-ink aria-checked:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <fieldset className="m-0 flex flex-col gap-3.5 rounded-2xl border-0 bg-paper p-4">
            <legend className="float-left mb-0 w-full font-display text-[17px] font-semibold">How much counts?</legend>
            <Field id="edit-std" label="Standard target" dot="bg-line" value={draft.std} onChange={set('std')} error={shown.std} />
            <Field id="edit-ch" label="Challenge target" dot="bg-accent" value={draft.ch} onChange={set('ch')} />
            <Field id="edit-su" label="Show Up Mode target" dot="bg-showup" value={draft.su} onChange={set('su')} />
          </fieldset>

          <div className="mt-auto flex flex-col gap-2">
            <button
              type="submit"
              className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center rounded-xl bg-accent text-[15px] font-bold text-on-accent transition hover:brightness-105 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              Save changes
            </button>
            {confirmingDelete ? (
              <div role="alertdialog" aria-label="Confirm delete" className="flex flex-col gap-3 rounded-2xl border border-rule bg-paper p-4">
                <p className="m-0 text-[15px]">
                  Delete <strong>{draft.name || 'this habit'}</strong>? Its streak history goes with it.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    autoFocus
                    onClick={() => onDelete(draft.id)}
                    className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-xl bg-danger-500 px-3.5 text-[15px] font-bold text-on-accent transition hover:bg-danger-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
                  >
                    Yes, delete
                  </button>
                  <button type="button" onClick={() => setConfirmingDelete(false)} className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-xl border border-line px-3.5 text-[15px] font-bold hover:bg-rule">
                    Keep it
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex justify-between">
                <button type="button" onClick={onClose} className="inline-flex min-h-11 cursor-pointer items-center rounded-xl px-3.5 text-[15px] font-bold text-ink-2 hover:bg-rule hover:text-ink">
                  Cancel
                </button>
                <button type="button" onClick={() => setConfirmingDelete(true)} className="inline-flex min-h-11 cursor-pointer items-center rounded-xl px-3.5 text-[15px] font-bold text-accent-ink hover:bg-rule">
                  Delete habit
                </button>
              </div>
            )}
          </div>
        </form>
      )}
    </dialog>
  )
}

export default EditHabitDrawer
