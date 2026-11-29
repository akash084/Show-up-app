import { TextInput } from 'frontend'

export const Empty = () => <TextInput placeholder="Enter something..." />

export const Filled = () => (
  <TextInput value="Drink 2 litres of water" onChange={() => {}} />
)

export const Disabled = () => (
  <TextInput value="Morning run" disabled onChange={() => {}} />
)
