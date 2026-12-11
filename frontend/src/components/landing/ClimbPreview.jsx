import { useEffect, useRef, useState } from 'react'
import ClimbHero from '../climb/ClimbHero.jsx'
import { TIERS, AFFILIATION_NOTE, CAMPS, EMBER_OPACITY, SUMMIT_DAY, tierOf, xpProgress, trailProgress, sliderToDay } from '../../lib/climb.js'
import { prefersReducedMotion } from '../../lib/motion.js'
import { href } from '../../lib/paths.js'

// The habit mountain trail, as points. Positions along it are worked out here, so nothing measures the DOM.
const TRAIL = [[150, 336], [250, 320], [212, 288], [305, 266], [262, 228], [345, 208], [312, 168], [374, 142], [362, 104], [398, 68]]
const TRAIL_D = `M${TRAIL.map((p) => p.join(' ')).join(' L')}`
const SEG = TRAIL.slice(1).map((p, i) => Math.hypot(p[0] - TRAIL[i][0], p[1] - TRAIL[i][1]))
const LENGTH = SEG.reduce((a, b) => a + b, 0)
const pointAt = (t) => {
  let d = t * LENGTH
  for (let i = 0; i < SEG.length; i++) {
    if (d <= SEG[i] || i === SEG.length - 1) {
      const k = SEG[i] ? Math.min(1, d / SEG[i]) : 0
      return [TRAIL[i][0] + (TRAIL[i + 1][0] - TRAIL[i][0]) * k, TRAIL[i][1] + (TRAIL[i + 1][1] - TRAIL[i][1]) * k]
    }
    d -= SEG[i]
  }
  return TRAIL[TRAIL.length - 1]
}
const CAMP_PTS = CAMPS.map((d) => ({ d, pt: pointAt(d / SUMMIT_DAY) }))

const ARCS = [
  { d: 7, head: 'Naruto, 7 days', text: 'One week to learn the Rasengan' },
  { d: 66, head: 'The 66-day study', text: 'Typical time for a habit to feel automatic' },
  { d: 300, head: 'Deku, 300 days', text: 'About ten months of beach training' },
  { d: 730, head: 'Luffy, 2 years', text: 'Two years of training before the next arc' },
]
const EMBERS = Array.from({ length: 9 }, (_, i) => ({ r: 1.8 + (i % 3), cx: 150 + i * 46 + (i % 2) * 14, delay: `${i * 0.55}s` }))

// Slider value 30 is day 66: the one-time preview walks there.
const AUTOPLAY_TO = 30
const AUTOPLAY_MS = 4200

/**
 * Chapter 8, "Your climb" (sand, static, one autoplay). A dark stage with the habit mountain, the ClimbHero,
 * rank and XP, a slider through 0–730 days (squared) and four arc chips. When half visible, the climber walks
 * to the summit once over 4.2s unless the reader touches the slider first. Sample data; never changes the store.
 */
export default function ClimbPreview() {
  const stage = useRef(null)
  const touched = useRef(false)
  const [value, setValue] = useState(0)
  const [pop, setPop] = useState(0) // bumps on each rank-up to replay the pop and ring
  const day = sliderToDay(value)
  const tier = tierOf(day)
  const [prevTier, setPrevTier] = useState(tier)
  if (tier !== prevTier) {
    setPrevTier(tier)
    if (tier > prevTier && !prefersReducedMotion()) setPop((n) => n + 1)
  }

  useEffect(() => {
    const el = stage.current
    if (!el || prefersReducedMotion() || !('IntersectionObserver' in window)) return
    let raf = 0
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        const t0 = performance.now()
        const step = (now) => {
          if (touched.current) return
          const u = Math.min(1, (now - t0) / AUTOPLAY_MS)
          setValue((1 - Math.pow(1 - u, 2)) * AUTOPLAY_TO)
          if (u < 1) raf = requestAnimationFrame(step)
        }
        raf = requestAnimationFrame(step)
      },
      { threshold: 0.5 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  const p = trailProgress(day)
  const [cx, cy] = pointAt(p)

  return (
    <section className="ch climb g-sand" id="climb" data-chapter="Your climb" data-tone="paper">
      <div className="wrap">
        <div className="app-head" data-sc-in>
          <h2>Your streak is a character. Your habits are mountains.</h2>
          <p className="body">Every day you show up moves you up. The Show Up dashboard turns that into a climb you can see.</p>
        </div>
        <div className="cl-stage" ref={stage} style={{ '--em': EMBER_OPACITY[tier] }}>
          <div className="cl-scene">
            <svg
              viewBox="0 0 640 360"
              role="img"
              aria-label="A mountain trail. A climber moves up the trail as the streak grows, with camps along the way and a flag at the summit on day 66."
            >
              <polygon points="0,360 0,250 90,196 170,270 232,228 300,360" fill="#241B15" />
              <polygon points="340,360 470,228 540,270 600,198 640,230 640,360" fill="#241B15" />
              <polygon points="120,360 400,48 640,360" fill="#3A2C22" />
              <polygon points="400,48 366,86 384,80 398,92 414,80 429,86" fill="#F6EBDD" opacity=".92" />
              <path d={TRAIL_D} fill="none" stroke="#6B5A4D" strokeWidth="3.5" strokeDasharray="2 7" strokeLinecap="round" strokeLinejoin="round" />
              <path
                d={TRAIL_D}
                pathLength="1"
                className="climb-walked"
                fill="none"
                stroke="#FF8F5E"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ strokeDashoffset: 1 - p }}
              />
              {CAMP_PTS.map((c) => (
                <circle key={c.d} className={`cl-camp${day >= c.d ? ' on' : ''}`} cx={c.pt[0]} cy={c.pt[1]} r="6" />
              ))}
              <g className={`cl-flag${day >= SUMMIT_DAY ? ' on' : ''}`}>
                <path d="M398 68 V38" stroke="#FAF5EE" strokeWidth="2.5" />
                <path d="M399 38 h22 l-6 6 l6 6 h-22 z" fill="#FF8F5E" />
              </g>
              <g className="climb-climber" style={{ transform: `translate(${cx}px, ${cy - 2}px)` }}>
                <circle cx="0" cy="-17" r="5" fill="#E8B48E" />
                <rect x="-5" y="-12" width="10" height="12" rx="3.5" fill="#FF8F5E" />
                <rect x="-4" y="-1" width="3" height="5" rx="1" fill="#FAF5EE" />
                <rect x="1" y="-1" width="3" height="5" rx="1" fill="#FAF5EE" />
              </g>
              <g>
                {EMBERS.map((e, i) => (
                  <circle key={i} className="cl-em" r={e.r} cx={e.cx} cy="340" style={{ animationDelay: e.delay }} />
                ))}
              </g>
              <text className="cl-hab" x="18" y="36">
                Habit: read 10 pages
              </text>
              <text className="cl-hab big" x="18" y="76" style={{ fill: '#FAF5EE' }}>
                {day >= SUMMIT_DAY ? 'Summit reached' : `Day ${day} of ${SUMMIT_DAY}`}
              </text>
            </svg>
          </div>
          <div className="cl-side">
            <div className="cl-fig" key={pop}>
              <ClimbHero tier={tier} className={pop ? 'climb-pop' : undefined} label={`Sample hero, ${TIERS[tier].name}`} />
              <span className="climb-ring" />
            </div>
            <div>
              <div className="cl-rank">{TIERS[tier].name}</div>
              <p className="cl-line">{TIERS[tier].line}</p>
            </div>
            <div className="cl-xp" aria-hidden="true">
              <i style={{ width: `${xpProgress(day) * 100}%` }} />
            </div>
            <label className="cl-slide">
              <span>
                Day <output htmlFor="cl-range">{day}</output> <span className="cl-hint">Drag to travel through your streak</span>
              </span>
              <input
                type="range"
                id="cl-range"
                min="0"
                max="100"
                step="any"
                value={value}
                aria-label="Preview a day of your streak"
                aria-valuetext={`Day ${day}`}
                onChange={(e) => {
                  touched.current = true
                  setValue(+e.target.value)
                }}
              />
            </label>
          </div>
          <ul className="cl-arcs">
            {ARCS.map((a) => (
              <li key={a.d} className={day >= a.d ? 'passed' : ''}>
                <b>{a.head}</b>
                <span>{a.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="cl-cap">
          <div>
            <h3>Your character levels up</h3>
            <p className="small">Five ranks, Rookie to Legend. Each one changes how you look.</p>
          </div>
          <div>
            <h3>One mountain per habit</h3>
            <p className="small">Read, stretch, walk, journal. Each has its own trail and a summit at day 66.</p>
          </div>
          <div>
            <h3>Measured against arcs you know</h3>
            <p className="small">See which training arcs your streak has already passed.</p>
          </div>
        </div>
        <p className="small climb-note" data-sc-in>
          {AFFILIATION_NOTE}
        </p>
        <p className="climb-link" data-sc-in>
          <a href={href('/climb')}>See your climb</a>
        </p>
      </div>
    </section>
  )
}
