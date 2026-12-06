// 03 Flame + rolling number + milestone flicker. At 3, 7 and 30 days the flame flicks and a tag shows for ~1.4s;
// 30 days also fires the burst (05). Reduced motion: number swaps, no flicker, the tag still shows.
import { useEffect, useRef, useState } from 'react'
import StreakOdometer from './StreakOdometer.jsx'
import { celebrateFrom, isMilestone } from '../../lib/celebrate.js'

const Flame = ({ size, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
    <path d="M12 3c.8 3.4 5 5.4 5 10.2A5 5 0 0 1 7 13.4c0-2.4 1.4-3.9 2.4-4.9.3 1.5 1 2.4 1.9 2.9.4-3-.4-5.6.7-8.4z" />
  </svg>
)

/**
 * value: streak days. numberClass styles the number; children render after it (the unit text).
 * zero: what to show instead of the number at 0 (e.g. "Start your streak"); omit to show 0.
 */
const Streak = ({ value, flameSize = 14, numberClass = '', className = '', zero, children }) => {
  const [prev, setPrev] = useState(value)
  const [burst, setBurst] = useState(null) // { n, id } while the milestone moment runs
  const flameRef = useRef(null)

  // Derive the milestone from the change during render (no effect round-trip).
  if (value !== prev) {
    setPrev(value)
    if (isMilestone(prev, value)) setBurst({ n: value, id: (burst?.id ?? 0) + 1 })
  }

  useEffect(() => {
    if (!burst) return
    if (burst.n === 30) celebrateFrom(flameRef.current)
    const t = setTimeout(() => setBurst(null), 1400)
    return () => clearTimeout(t)
  }, [burst])

  return (
    <span className={`relative inline-flex items-center gap-1.5 ${className}`}>
      <span ref={flameRef} className="inline-flex">
        <Flame key={burst?.id ?? 0} size={flameSize} className={burst ? 'flame--flick' : ''} />
      </span>
      {value === 0 && zero ? (
        zero
      ) : (
        <>
          <StreakOdometer value={value} className={numberClass} />
          {children}
        </>
      )}
      <span
        aria-hidden={!burst}
        className={`milestone-tag pointer-events-none absolute left-full top-1/2 -mt-2.5 ml-2 whitespace-nowrap rounded-full bg-accent-soft px-2 text-xs font-bold leading-5 text-accent-ink ${burst ? 'milestone-tag--on' : ''}`}
      >
        {burst ? `${burst.n}-day milestone` : ''}
      </span>
    </span>
  )
}

export default Streak
