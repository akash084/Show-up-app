import Button from '../ui/Button.jsx'

/** One habit row with a delete action. */
const HabitItem = ({ name, onDelete }) => (
  <li className="flex items-center justify-between rounded-2xl border border-rule bg-card px-3 py-2">
    <span className="font-bold">{name}</span>
    <Button variant="danger" size="sm" onClick={onDelete}>
      Delete
    </Button>
  </li>
)

export default HabitItem
