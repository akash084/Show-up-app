# Show Up App - conventions

A habit-tracker UI. React components styled with **Tailwind CSS v4 utility classes** over a small token set. There is no provider and no theme wrapper: components work anywhere once `styles.css` is loaded. Always load `styles.css` (it pulls in `_ds_bundle.css`); without it every component is unstyled.

## Styling idiom
Utility classes, with colors coming only from these tokens (CSS variables `--color-*`, also usable as `bg-*`, `text-*`, `border-*`, `ring-*`):

| Role | Token / class suffix |
|---|---|
| Page background / surfaces | `paper` (page), `card` (cards, inputs) -> `bg-card`; page bg is set on `body` |
| Accent (primary actions, focus) | `accent`, `on-accent`, `accent-soft`, `accent-ink` -> `bg-accent`, `text-on-accent`, `focus:ring-accent-soft` |
| Danger (destructive) | `danger-500`, `danger-600` -> `bg-danger-500`, `hover:bg-danger-600` |
| Text | `ink` -> `text-ink`; `ink-2` -> `text-ink-2` (secondary) |
| Borders | `line` -> `border-line` (inputs); `rule` -> `border-rule` (cards, dividers) |
| Status / highlight | `success`, `success-soft`, `mark` (highlighter, class `.mark`) |

Fonts: `font-sans` Atkinson Hyperlegible (default), `font-display` Fraunces for headings and the logo. Load both from Google Fonts.

Shape language: `rounded-xl`/`rounded-2xl`, 1px borders, `px-3 py-2` fields, `px-4 py-2` buttons, `gap-2`/`gap-6` between groups, `w-72` (288px) for the input and list column. Use these for your own layout glue; do not invent new colors - read `styles.css` / `_ds_bundle.css` for the full token list.

## Components (window.ShowUpUI)
- `Navbar` - header with logo, `links` [{label, active}], and an `onAdd` action button (flex row, max-w 1160px).
- `Button` - `variant` `primary|danger`, `size` `md|sm`, plus native button props. Renders `type="button"`.
- `TextInput` - native input props; fixed `w-72`, accent focus ring.
- `HabitItem` - one `<li>`; must sit inside a `<ul>`. Props `name`, `onDelete`.
- `HabitList` - `habits: {id, name}[]`, `onDelete(id)`.
- `Home` - the full screen (input + Add + list) with its own state; takes no props.

Per-component usage: `components/<group>/<Name>/<Name>.prompt.md` and `.d.ts`.

## Build snippet
```jsx
const [habits, setHabits] = useState([{ id: '1', name: 'Morning run' }])
<div className="flex flex-col items-center gap-6">
  <div className="flex items-center gap-2">
    <TextInput placeholder="Enter something..." />
    <Button>Add</Button>
  </div>
  <HabitList habits={habits} onDelete={(id) => setHabits(habits.filter(h => h.id !== id))} />
</div>
```
