import { useRef } from 'react'
import LottiePlayer from '../motion/LottiePlayer.jsx'
import { useScrollScene } from '../../hooks/useScrollScene.js'

// Static stand-ins for pushup.json, clock.json and phone.json.
const Fallback = ({ kind }) => (
  <div className="lot" aria-hidden="true">
    {kind === 'pushup' && (
      <svg className="ico bob" viewBox="0 0 64 64">
        <path d="M8 50 H58" />
        <g className="b">
          <circle cx="48" cy="26" r="5" />
          <path d="M12 42 L42 30 M38 32 L40 46 M20 39 L18 47" />
        </g>
      </svg>
    )}
    {kind === 'clock' && (
      <svg className="ico wig" viewBox="0 0 64 64">
        <g className="b">
          <circle cx="32" cy="35" r="17" />
          <path d="M32 35 V25 M32 35 h7 M16 18 l7 -5 M48 18 l-7 -5 M22 52 l-3 4 M42 52 l3 4" />
        </g>
      </svg>
    )}
    {kind === 'phone' && (
      <svg className="ico ping" viewBox="0 0 64 64">
        <rect x="18" y="10" width="22" height="44" rx="5" />
        <path d="M26 47 h6" />
        <path className="w1" d="M46 24 q4 8 0 16" />
        <path className="w2" d="M52 19 q7 13 0 26" />
      </svg>
    )}
  </div>
)

const CARDS = [
  { lottie: 'pushup', still: 0, big: '2 push-ups', small: 'not a workout' },
  { lottie: 'clock', still: 14, big: '5 min early', small: 'not a new routine' },
  { lottie: 'phone', still: 40, big: '1 short call', small: 'not fixing everything' },
]

// How far past its own width the rail travels, as a share of the overflow (the reference's data-sc-pan="0.06").
const PAN_EXTRA = 0.06

/**
 * Chapter 4, "Two minutes" (sand, horizontal pan 4.4 screens). Big goals shrink to first steps; three cards
 * play their Lottie once in view; the rail ends on a door.
 */
export default function TwoMinutesScene() {
  const section = useRef(null)
  const rail = useRef(null)

  useScrollScene(section, (p) => {
    const el = rail.current
    const over = el.scrollWidth - window.innerWidth
    el.style.transform = over > 0 ? `translate3d(${(-(over * (1 + PAN_EXTRA)) * p).toFixed(2)}px,0,0)` : 'none'
  })

  return (
    <section ref={section} className="ch two g-sand sc-act" style={{ '--span': 4.4 }} id="two" data-chapter="Two minutes" data-tone="paper">
      <div className="sc-stage">
        <div className="rail" ref={rail}>
          <div className="rail__lead">
            <h2>Shrink it to two minutes.</h2>
            <div className="shrink" role="img" aria-label="Run 5 kilometres becomes put on your shoes">
              <span className="big-pill">Run 5 km</span>
              <svg viewBox="0 0 40 20" aria-hidden="true">
                <path d="M2 10 H34 M26 3 l8 7 l-8 7" />
              </svg>
              <span className="small-pill">Put on shoes</span>
            </div>
            <div className="clock2" aria-hidden="true">
              <svg viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" className="t-bg" />
                <circle cx="32" cy="32" r="26" className="t-fg" pathLength="1" />
              </svg>
              <span>2:00</span>
            </div>
          </div>
          {CARDS.map((c) => (
            <article className="tiny" key={c.lottie}>
              <LottiePlayer name={c.lottie} mode="inview" stillFrame={c.still} className="lot" fallback={<Fallback kind={c.lottie} />} />
              <p className="big">
                {c.big}
                <small>{c.small}</small>
              </p>
            </article>
          ))}
          <div className="rail__end">
            <svg className="ico door" viewBox="0 0 64 64" aria-hidden="true">
              <path d="M14 58 H50 M20 58 V8 H44 V58" />
              <path className="leaf" d="M20 8 L36 13 V58 L20 58 Z" />
              <circle cx="31" cy="34" r="1.8" />
            </svg>
            <h3>The small version opens the door.</h3>
            <p className="small">Staying longer is easy once you&apos;re in.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
