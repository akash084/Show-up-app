// One habit's mountain (CLIMB.md 6): dashed switchback trail, the walked part in accent, camps at 7, 21 and 40,
// the walking climber (walk.json) or, at day 66, the waving flag (flag.json). Shared by the climb page's cards
// and the habit journey page. Decorative: every fact it shows is also given as text by the parent.
import { useEffect, useRef } from 'react'
import LottiePlayer from '../motion/LottiePlayer.jsx'
import { SUMMIT_DAY, CAMPS, TRAIL_D, trailProgress, trailPoint } from '../../lib/climb.js'

const WalkerFallback = () => (
  <svg viewBox="-10 -20 20 32" className="cp-lot-in" aria-hidden="true">
    <circle cx="0" cy="-12" r="5" fill="var(--ink)" />
    <path d="M0 -7 V3 M-5 10 L0 3 L5 10" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" fill="none" />
  </svg>
)
const FlagFallback = () => (
  <svg viewBox="0 0 30 40" className="cp-lot-in" aria-hidden="true">
    <path d="M6 38 V4" stroke="var(--ink)" strokeWidth="2.5" />
    <path d="M7 4 h20 l-6 6 l6 6 h-20 z" fill="#FF8F5E" />
  </svg>
)

/** labels: name the camps and the summit on the drawing (the journey page's large version). */
export default function MountainScene({ streak, labels = false }) {
  const f = trailProgress(streak)
  const p = trailPoint(f)
  const up = streak >= SUMMIT_DAY

  // The climber walks for 700ms whenever the streak changes, then stands still.
  const walker = useRef(null)
  const last = useRef(streak)
  useEffect(() => {
    if (last.current === streak) return
    last.current = streak
    walker.current?.play(0)
    const t = setTimeout(() => walker.current?.goTo(0), 700)
    return () => clearTimeout(t)
  }, [streak])

  return (
    <div className="cp-mtbox">
      <svg viewBox="0 0 300 180" aria-hidden="true">
        <circle className="cp-star" cx="40" cy="30" r="1.6" />
        <circle className="cp-star" cx="250" cy="22" r="1.4" />
        <circle className="cp-star" cx="210" cy="56" r="1.2" />
        <circle className="cp-star" cx="80" cy="64" r="1.2" />
        <path className="cp-mtn2" d="M150 178 L230 70 L300 140 L300 178 Z" />
        <path className="cp-mtn" d="M0 178 L172 30 L270 178 Z" />
        <path className="cp-snow cp-summit" d="M172 30 L150 49 L160 46 L168 54 L178 45 L190 56 L194 49 Z" />
        <path className="cp-trail" d={TRAIL_D} />
        <path className="cp-walked climb-walked" d={TRAIL_D} pathLength="1" style={{ strokeDashoffset: 1 - f }} />
        {CAMPS.map((c, i) => {
          const cp = trailPoint(c / SUMMIT_DAY)
          return (
            <g key={c}>
              <circle className={`cp-camp${streak >= c ? ' on' : ''}`} cx={cp.x} cy={cp.y} r="5" />
              {labels && (
                <text className="cp-camp-label" x={cp.x - 9} y={cp.y + 3} textAnchor="end">
                  Camp {i + 1} · {c}
                </text>
              )}
            </g>
          )
        })}
        {labels && (
          <text className="cp-camp-label" x="196" y="24" textAnchor="start">
            Summit · {SUMMIT_DAY}
          </text>
        )}
      </svg>
      {up ? (
        <div className="cp-flag" style={{ left: `${174 / 3}%`, top: `${38 / 1.8}%` }}>
          <LottiePlayer name="flag" mode="loop" className="cp-lot-in" fallback={<FlagFallback />} />
        </div>
      ) : (
        <div className={`cp-walker${p.left ? ' flip' : ''}`} style={{ left: `${p.x / 3}%`, top: `${p.y / 1.8}%` }}>
          <LottiePlayer ref={walker} name="walk" mode="manual" stillFrame={0} className="cp-lot-in" fallback={<WalkerFallback />} />
        </div>
      )}
    </div>
  )
}
