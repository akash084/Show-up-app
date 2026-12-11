import { useRef } from 'react'
import { useScrollScene, clamp } from '../../hooks/useScrollScene.js'
import { prefersReducedMotion } from '../../lib/motion.js'

const CELLS = Array.from({ length: 28 })

/**
 * Chapter 2, "The plan" (dusk, pinned 2.8 screens). A month calendar ticks off nine days, then breaks on day 10;
 * the motivation line falls from High to Gone. Reduced motion: drawn at 100%.
 * Drawing is imperative (refs), like the reference, so scrolling never re-renders React.
 */
export default function PlanScene() {
  const section = useRef(null)
  const cal = useRef(null)
  const cap = useRef(null)
  const mood = useRef(null)
  const word = useRef(null)
  const last = useRef(-1)

  useScrollScene(section, (raw) => {
    const p = prefersReducedMotion() ? 1 : raw

    // calendar
    const filled = p < 0.08 ? 0 : Math.min(9, Math.ceil(clamp((p - 0.08) / 0.4) * 9))
    const gone = p < 0.6 ? 0 : Math.ceil(clamp((p - 0.6) / 0.32) * 19)
    const key = filled * 100 + gone
    if (key !== last.current) {
      last.current = key
      ;[...cal.current.children].forEach((c, n) => {
        c.className = n < filled ? 'on' : n >= 9 && n - 9 < gone ? 'gone' : ''
      })
      cap.current.textContent =
        gone > 0
          ? gone > 14
            ? 'Day 28. The plan is gone.'
            : 'Day 10. One miss, and it feels ruined.'
          : filled >= 9
            ? 'Day 9. Still going strong.'
            : `Day ${Math.max(1, filled)}. Everything is going to change.`
    }

    // motivation line
    const pts = []
    const n = Math.round(clamp(p / 0.92) * 30)
    for (let j = 0; j <= n; j++) {
      const day = (j / 30) * 28
      const v = day < 9 ? 12 + day * 0.4 : day < 10 ? 16 + (day - 9) * 50 : 66 + Math.sin(day) * 3
      pts.push(`${j * 10},${v.toFixed(1)}`)
    }
    mood.current.setAttribute('d', `M${pts.length ? pts.join(' L') : '0,12'}`)
    word.current.textContent = p < 0.55 ? 'High' : p < 0.62 ? 'Dropping' : 'Gone'
  })

  return (
    <section ref={section} className="ch plan g-dusk sc-act" style={{ '--span': 2.8 }} id="plan" data-chapter="The plan" data-tone="dusk">
      <div className="sc-stage">
        <div className="wrap plan-grid">
          <div>
            <h2>The plan was good. Day ten wasn&apos;t.</h2>
            <div className="mood" aria-hidden="true">
              <svg viewBox="0 0 300 90" preserveAspectRatio="none">
                <path className="mood-bg" d="M0 85 H300" />
                <path ref={mood} className="mood-ln" d="M0 12" />
              </svg>
              <div className="mood-k">
                <span>Motivation</span>
                <span ref={word}>High</span>
              </div>
            </div>
            <p className="body small-on-m">Big plans only work at full size. One bad day breaks them.</p>
          </div>
          <div aria-hidden="true">
            <div className="cal" ref={cal}>
              {CELLS.map((_, i) => (
                <i key={i} />
              ))}
            </div>
            <p className="cal-cap" ref={cap}>
              Day 1. Everything is going to change.
            </p>
            <p className="small cal-note">An illustration, not a statistic.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
