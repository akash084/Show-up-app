import HabitItem from './HabitItem.jsx'

/** Vertical list of habits. Each habit is { id, name }. */
const HabitList = ({ habits, onDelete }) => (
  <ul className="w-72 space-y-2 text-ink">
    {habits.map((habit) => (
      <HabitItem key={habit.id} name={habit.name} onDelete={() => onDelete(habit.id)} />
    ))}
  </ul>
)

export default HabitList
