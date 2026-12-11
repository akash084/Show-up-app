import { useEffect, useRef, useState } from 'react'
import HabitCard from '../home/HabitCard.jsx'
import { targetFor, targetNumber } from '../../data/seedHabits.js'
import { prefersReducedMotion } from '../../lib/motion.js'

const categories = ['Mind', 'Body', 'Home', 'People']

const input =
  'h-12 w-full rounded-xl border-[1.5px] border-line bg-surface px-3.5 text-base text-ink outline-none transition hover:border-ink-2 focus-visible:border-ink focus-visible:ring-[3px] focus-visible:ring-rule'
const inputError = 'border-accent hover:border-accent focus-visible:border-accent focus-visible:ring-accent-soft'

// "10 pages" -> { n: 10, unit: 'page' }. Used to compare targets that share a unit.
const parse = (text) => {
  const m = /^\s*(\d+(?:\.\d+)?)\s*(.*?)\s*$/.exec(text)
  return m ? { n: Number(m[1]), unit: m[2].toLowerCase().replace(/s$/, '') } : null
}

const validate = ({ name, std, ch, su }) => {
  const errors = {}
  if (!name.trim()) errors.name = 'Give your habit a name so you can spot it.'
  if (!std.trim()) errors.std = 'Add a target, like 10 pages or 15 minutes.'
  const s = parse(std)
  const c = parse(ch)
  const u = parse(su)
  if (s && c && s.unit === c.unit && c.n <= s.n) errors.ch = 'Make the challenge a little bigger than the standard.'
  if (s && u && s.unit === u.unit && u.n >= s.n) errors.su = 'Make this smaller than the standard.'
  const tiny = s && u && s.unit === u.unit && u.n < s.n
  return { errors, tiny }
}

const ErrorText = ({ id, children }) => (
  <p id={id} className="m-0 flex items-center gap-1.5 text-[13px] font-bold text-accent-ink">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5M12 16h.01" />
    </svg>
    {children}
  </p>
)

/** Input with an error message linked through aria-describedby. */
const TextField = ({ id, value, onChange, error, placeholder, inputRef, success }) => (
  <div className="flex min-w-0 flex-col gap-1.5">
    <input
      id={id}
      ref={inputRef}
      type="text"
      value={value}
      placeholder={placeholder}
      autoComplete="off"
      aria-invalid={error ? true : undefined}
      aria-describedby={error || success ? `${id}-msg` : undefined}
      onChange={(e) => onChange(e.target.value)}
      className={`${input} ${error ? inputError : ''}`}
    />
    {error && <ErrorText id={`${id}-msg`}>{error}</ErrorText>}
    {!error && success && (
      <p id={`${id}-msg`} className="m-0 text-[13px] font-bold text-success-ink">
        {success}
      </p>
    )}
  </div>
)

const TargetRow = ({ id, label, hint, dot, ...field }) => (
  <div className="grid grid-cols-1 gap-2 min-[700px]:grid-cols-[190px_minmax(0,1fr)] min-[700px]:gap-4">
    <div className="flex flex-col gap-0.5">
      <label htmlFor={id} className="flex items-center gap-2 text-sm font-bold">
        <span className={`size-2.5 rounded-full ${dot}`} aria-hidden="true" />
        {label}
      </label>
      <span className="text-[13px] leading-[18px] text-ink-2">{hint}</span>
    </div>
    <TextField id={id} {...field} />
  </div>
)

const previewCaption = {
  standard: 'This is how it looks on a normal day.',
  challenge: 'Offered after a 5-day streak. You can always say "not yet".',
  showup: 'Used after 2 missed days. Two minutes counts.',
}

const modeLabels = [
  ['standard', 'Standard'],
  ['challenge', 'Challenge'],
  ['showup', 'Show Up'],
]

/** Add habit modal (native <dialog>: focus trap, inert page, Esc, focus return). Mount it when opening, unmount in onClose. */
const AddHabitDialog = ({ onAdd, onClose, onAddTask }) => {
  const ref = useRef(null)
  const nameRef = useRef(null)
  const [form, setForm] = useState({ name: '', cat: '', std: '', ch: '', su: '' })
  const [submitted, setSubmitted] = useState(false)
  const [previewMode, setPreviewMode] = useState('standard')
  const [saved, setSaved] = useState(false) // save button has morphed into the tick (motion 08)
  const saveTimer = useRef(null)
  const pending = useRef(null) // the habit being saved, added when the dialog closes

  useEffect(() => () => clearTimeout(saveTimer.current), [])

  useEffect(() => {
    const d = ref.current
    if (!d.open) d.showModal()
    nameRef.current?.focus()
  }, [])

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const { errors, tiny } = validate(form)
  const shown = submitted ? errors : {}

  const submit = (e) => {
    e.preventDefault()
    if (saved) return
    setSubmitted(true)
    if (Object.keys(errors).length) {
      e.currentTarget.querySelector('[aria-invalid]')?.focus()
      return
    }
    const habit = {
      id: crypto.randomUUID(),
      name: form.name.trim(),
      cat: form.cat,
      std: form.std.trim(),
      ch: form.ch.trim(),
      su: form.su.trim(),
      level: 'standard',
      streak: 0,
      checked: false,
    }
    pending.current = habit
    if (prefersReducedMotion()) return ref.current.close()
    // Button shrinks to a tick, then (at 450ms) the modal closes and the card enters the grid.
    setSaved(true)
    saveTimer.current = setTimeout(() => ref.current?.close(), 450)
  }

  // Every close path (timer, Esc, backdrop) lands here, so a save in progress is never lost.
  const handleClose = () => {
    clearTimeout(saveTimer.current)
    if (pending.current) onAdd(pending.current)
    pending.current = null
    onClose()
  }

  const preview = {
    name: form.name.trim() || 'Your habit',
    level: previewMode,
    std: form.std.trim() || '10 pages',
    ch: form.ch.trim() || '20 pages',
    su: form.su.trim() || '1 page',
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="add-habit-title"
      onClose={handleClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-24px)] w-[920px] max-w-[calc(100%-24px)] overflow-y-auto rounded-3xl sm:max-h-[calc(100dvh-64px)] sm:max-w-[calc(100%-64px)] border border-rule bg-surface p-0 text-ink shadow-[0_28px_72px_-28px_rgba(0,0,0,.55)] backdrop:bg-black/50 open:animate-add-in backdrop:animate-scrim-in motion-reduce:open:animate-scrim-in"
    >
      <form onSubmit={submit} noValidate className="flex flex-col">
        <div className="flex items-start justify-between gap-4 px-8 pb-2 pt-6">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold uppercase tracking-[0.1em] text-ink-2">New habit</span>
            <h2 id="add-habit-title" className="m-0 font-display text-[32px] font-medium leading-[38px]">
              What will you show up for?
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => ref.current.close()}
            className="-mr-2 inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-ink-2 transition hover:bg-rule focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-10 px-8 pb-7 pt-4 min-[860px]:grid-cols-[minmax(0,1fr)_300px]">
          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="add-name" className="text-sm font-bold">Habit name</label>
              <TextField id="add-name" inputRef={nameRef} value={form.name} onChange={set('name')} error={shown.name} placeholder="Read, stretch, call a friend" />
            </div>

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
                    aria-checked={form.cat === c}
                    onClick={() => set('cat')(form.cat === c ? '' : c)}
                    className="inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-line px-4 text-[15px] transition hover:bg-paper aria-checked:border-ink aria-checked:bg-ink aria-checked:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <fieldset className="m-0 flex flex-col gap-4 rounded-[18px] border border-rule bg-paper p-5">
              <legend className="float-left mb-1 w-full font-display text-lg font-semibold">How much counts?</legend>
              <TargetRow id="add-std" label="Standard" dot="bg-line" hint="Your everyday target." value={form.std} onChange={set('std')} error={shown.std} placeholder="10 pages" />
              <TargetRow id="add-ch" label="Challenge" dot="bg-accent" hint={'Offered after a 5-day streak. You can always say "not yet".'} value={form.ch} onChange={set('ch')} error={shown.ch} placeholder="20 pages" />
              <TargetRow
                id="add-su"
                label="Show Up Mode"
                dot="bg-showup"
                hint="Used after 2 missed days. Aim for about two minutes."
                value={form.su}
                onChange={set('su')}
                error={shown.su}
                success={form.su.trim() && !errors.su && tiny ? 'Tiny enough. Good.' : ''}
                placeholder="1 page"
              />
            </fieldset>
          </div>

          <div className="flex flex-col gap-3 self-start rounded-[18px] border border-rule bg-paper p-5">
            <span className="text-xs font-bold uppercase tracking-[0.1em] text-ink-2">Preview</span>
            <div role="radiogroup" aria-label="Preview level" className="flex gap-0.5 rounded-full border border-rule bg-surface p-[3px]">
              {modeLabels.map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={previewMode === value}
                  onClick={() => setPreviewMode(value)}
                  className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center rounded-full px-1 text-[13px] font-bold text-ink-2 transition-colors hover:text-ink aria-checked:bg-ink aria-checked:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
                >
                  {label}
                </button>
              ))}
            </div>
            <div inert aria-hidden="true">
              <HabitCard
                interactive={false}
                name={preview.name}
                nameClass={form.name.trim() ? '' : 'text-ink-2'}
                target={targetFor(preview)}
                baseNumber={targetNumber(previewMode === 'challenge' ? preview.ch : preview.std)}
                showupNumber={targetNumber(preview.su)}
                mode={previewMode}
                streak={0}
              />
            </div>
            <p className="m-0 text-[13px] leading-[19px] text-ink-2" aria-live="polite">
              {previewCaption[previewMode]}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule bg-paper px-8 py-4">
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-2">
            Esc to close · Enter to save
            {onAddTask && (
              <button
                type="button"
                onClick={onAddTask}
                className="inline-flex min-h-11 cursor-pointer items-center rounded-xl px-2 text-[13px] font-bold text-ink-2 underline underline-offset-4 hover:bg-rule hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
              >
                Add a one-off task instead
              </button>
            )}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => ref.current.close()}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-xl px-3.5 text-[15px] font-bold text-ink-2 hover:bg-rule hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              aria-label={saved ? 'Saved' : undefined}
              className={`save-btn inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-accent px-[18px] text-[15px] font-bold text-on-accent hover:brightness-105 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${saved ? 'save-btn--ok' : ''}`}
            >
              <span className="save-btn__label">Save habit</span>
              <svg className="save-btn__tick" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </form>
    </dialog>
  )
}

export default AddHabitDialog
