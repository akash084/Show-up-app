import { Button } from 'frontend'

export const Primary = () => <Button>Add habit</Button>

export const Danger = () => (
  <Button variant="danger">Delete habit</Button>
)

export const Small = () => (
  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
    <Button size="md">Save</Button>
    <Button size="sm">Save</Button>
    <Button variant="danger" size="sm">Delete</Button>
  </div>
)
