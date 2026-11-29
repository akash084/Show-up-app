import { HabitItem } from 'frontend'

export const Single = () => (
  <ul style={{ width: 288, listStyle: 'none', padding: 0, margin: 0 }}>
    <HabitItem name="Read for 20 minutes" onDelete={() => {}} />
  </ul>
)

export const LongName = () => (
  <ul style={{ width: 288, listStyle: 'none', padding: 0, margin: 0 }}>
    <HabitItem name="Stretch before bed" onDelete={() => {}} />
    <HabitItem name="Write three things I'm grateful for" onDelete={() => {}} />
  </ul>
)
