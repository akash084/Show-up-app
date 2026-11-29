/** Bordered text input on a card surface with the accent focus ring. Accepts all native input props. */
const TextInput = ({ className = '', ...props }) => (
  <input
    type="text"
    className={`min-h-11 w-72 rounded-xl border border-line bg-card px-3 py-2 text-ink placeholder:text-ink-2 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent-soft ${className}`}
    {...props}
  />
)

export default TextInput
