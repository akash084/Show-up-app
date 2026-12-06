// 03 Rolling streak number. Each digit is a 0-9 strip in a 1em window. Values above 99 show the last two digits.
const DIGITS = Array.from({ length: 10 }, (_, i) => i)

const Strip = ({ digit }) => (
  <span className="odo__strip" style={{ transform: `translateY(-${digit}em)` }}>
    {DIGITS.map((d) => (
      <span key={d}>{d}</span>
    ))}
  </span>
)

const StreakOdometer = ({ value, className = '' }) => {
  const tens = Math.floor(value / 10) % 10
  const ones = value % 10
  return (
    <span className={`odo ${className}`}>
      <span className="sr-only">{value}</span>
      <span className={`odo__col${value < 10 ? ' odo__col--hidden' : ''}`} aria-hidden="true">
        <Strip digit={tens} />
      </span>
      <span className="odo__col" aria-hidden="true">
        <Strip digit={ones} />
      </span>
    </span>
  )
}

export default StreakOdometer
