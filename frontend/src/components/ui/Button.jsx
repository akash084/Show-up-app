const variants = {
  primary: 'bg-accent text-on-accent hover:brightness-105 active:scale-[0.97]',
  danger: 'bg-danger-500 text-on-accent hover:bg-danger-600',
}

const sizes = {
  md: 'min-h-11 rounded-xl px-[18px] text-[15px]',
  sm: 'rounded-md px-3 py-1 text-sm',
}

/** Bold text button. variant: 'primary' (persimmon accent) | 'danger'. size: 'md' | 'sm'. */
const Button = ({ variant = 'primary', size = 'md', className = '', ...props }) => (
  <button
    type="button"
    className={`inline-flex cursor-pointer items-center justify-center gap-2 font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${variants[variant]} ${sizes[size]} ${className}`}
    {...props}
  />
)

export default Button
