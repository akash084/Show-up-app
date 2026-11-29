import { HabitList } from 'frontend'

const habits = [
  { id: '1', name: 'Drink 2 litres of water' },
  { id: '2', name: 'Morning run' },
  { id: '3', name: 'Read for 20 minutes' },
]

export const Default = () => <HabitList habits={habits} onDelete={() => {}} />

export const SingleHabit = () => (
  <HabitList habits={[habits[0]]} onDelete={() => {}} />
)
