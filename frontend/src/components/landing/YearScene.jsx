import { useRef } from 'react'
import { useScrollScene, clamp } from '../../hooks/useScrollScene.js'
import { prefersReducedMotion } from '../../lib/motion.js'

const DAYS = Array.from({ length: 365 }, (_, d) => (0.45 + (0.55 * d) / 364).toFixed(2))

// Curve points every 5 days, normalised so 1.01^365 (37.78) reaches the top of a 124-high box.
const curve = (base) => {
  const pts = []
  for (let k = 0; k <= 365; k += 5) pts.push(`${k},${(118 - (112 * (Math.pow(base, k) - 1)) / 36.78).toFixed(1)}`)
  return pts
}
const UP = curve(1.01)
const DOWN = curve(0.99)

/**
 * Chapter 5, "A year" (dusk, pinned 6 screens). A 365-square grid fills with the scroll while two counters run
 * 1.01^d and 0.99^d with their curves. Reduced motion: drawn at day 365.
 */
export default function YearScene() {
  const section = useRef(null)
  const grid = useRef(null)
  const label = useRef(null)
  const up = useRef(null)
  const down = useRef(null)
  const pUp = useRef(null)
  const pDown = useRef(null)
  const shown = useRef(0)
  const lastDay = useRef(-1)

  useScrollScene(section, (raw) => {
    const day = prefersReducedMotion() ? 365 : Math.round(clamp((raw - 0.06) / 0.86) * 365)
    if (day === lastDay.current) return
    lastDay.current = day
    const cells = grid.current.children
    if (day > shown.current) for (let n = shown.current; n < day; n++) cells[n].classList.add('on')
    else for (let m = day; m < shown.current; m++) cells[m].classList.remove('on')
    shown.current = day
    label.current.textContent = `Day ${day}`
    up.current.textContent = Math.pow(1.01, day).toFixed(2)
    down.current.textContent = Math.pow(0.99, day).toFixed(2)
    const cut = Math.floor(day / 5) + 1
    pUp.current.setAttribute('d', `M${UP.slice(0, cut).join(' L')}`)
    pDown.current.setAttribute('d', `M${DOWN.slice(0, cut).join(' L')}`)
  })

  return (
    <section ref={section} className="ch year g-dusk sc-act" style={{ '--span': 6 }} id="year" data-chapter="A year" data-tone="dusk">
      <div className="sc-stage">
        <div className="wrap">
          <div className="year-head">
            <h2>Scroll a year of small days.</h2>
            <div className="daylabel">
              <small>1 square = 1 day</small>
              <span ref={label}>Day 0</span>
            </div>
          </div>
          <div className="yeargrid" ref={grid} aria-hidden="true">
            {DAYS.map((o, d) => (
              <i key={d} style={{ '--o': o }} />
            ))}
          </div>
          <div className="reads">
            <div className="read up">
              <div className="num" ref={up}>
                1.00
              </div>
              <p className="lab">1% better a day</p>
            </div>
            <div className="read">
              <div className="num" ref={down}>
                1.00
              </div>
              <p className="lab">1% worse a day</p>
            </div>
            <div className="curvebox" aria-hidden="true">
              <svg className="curve" viewBox="0 0 365 124" preserveAspectRatio="none" style={{ overflow: 'visible' }}>
                <path className="down" ref={pDown} d="M0,118" />
                <path className="up" ref={pUp} d="M0,118" />
              </svg>
            </div>
          </div>
          <p className="small caveat">James Clear&apos;s arithmetic (1.01³⁶⁵ and 0.99³⁶⁵). Not a forecast.</p>
        </div>
      </div>
    </section>
  )
}
