// Loading screen, version A "Sunrise" (DESIGN.md section 13). Keyframes live in index.css (@theme).
// The logo mark builds itself: horizon draws, sun rises, tick is knocked out, wordmark fades up, then a slow breath.
import { useEffect, useId, useRef, useState } from 'react'
import { WORDMARK } from './Logo.jsx'

export function Splash() {
  const id = useId()
  const sky = `${id}-sky`
  const tickMask = `${id}-tick`

  return (
    <div role="status" className="flex flex-col items-center gap-5">
      <span className="sr-only">Loading Show Up</span>
      <svg viewBox="0 0 48 48" width="132" height="132" aria-hidden="true" className="motion-reduce:animate-splash-fade">
        <defs>
          <clipPath id={sky}>
            <rect x="0" y="0" width="48" height="35.1" />
          </clipPath>
          <mask id={tickMask} maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">
            <rect width="48" height="48" fill="#fff" />
            <path
              d="M17 21.1L21.5 25.1L30 16.1"
              fill="none"
              stroke="#000"
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-splash-tick [stroke-dasharray:20_40] [stroke-dashoffset:20] motion-reduce:animate-none motion-reduce:[stroke-dashoffset:0]"
            />
          </mask>
        </defs>
        <g clipPath={`url(#${sky})`}>
          <g className="origin-[24px_29.6px] animate-splash-breath motion-reduce:animate-none">
            <path
              d="M6 29.6A18 18 0 0 1 42 29.6Z"
              mask={`url(#${tickMask})`}
              className="animate-splash-rise fill-accent motion-reduce:animate-none"
            />
          </g>
        </g>
        <path
          d="M2 35.1H46"
          fill="none"
          strokeWidth="2.8"
          className="animate-splash-horizon stroke-ink [stroke-dasharray:44] motion-reduce:animate-none motion-reduce:[stroke-dashoffset:0]"
        />
      </svg>
      <svg
        viewBox="62 0 153.1 48"
        height="40"
        width={(40 * 153.1) / 48}
        aria-hidden="true"
        className="animate-splash-word motion-reduce:animate-none"
      >
        <path d={WORDMARK} className="fill-ink" />
      </svg>
    </div>
  )
}

// Show the splash only if the app isn't ready after SHOW_AFTER ms; once shown keep it MIN_VISIBLE ms,
// then fade it out over EXIT ms while the page fades in. Fast loads never see it.
const SHOW_AFTER = 250
const MIN_VISIBLE = 700
const EXIT = 200

export function SplashGate({ ready, children }) {
  const [phase, setPhase] = useState('idle') // idle | show | exit | done
  const shownAt = useRef(0)

  useEffect(() => {
    if (ready) return
    const t = setTimeout(() => {
      shownAt.current = performance.now()
      setPhase('show')
    }, SHOW_AFTER)
    return () => clearTimeout(t)
  }, [ready])

  useEffect(() => {
    if (!ready || phase !== 'show') return
    const wait = Math.max(0, MIN_VISIBLE - (performance.now() - shownAt.current))
    const t1 = setTimeout(() => setPhase('exit'), wait)
    const t2 = setTimeout(() => setPhase('done'), wait + EXIT)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [ready, phase])

  const covering = phase === 'show' || phase === 'exit'

  return (
    <>
      <div inert={phase === 'show'} className={phase === 'exit' ? 'animate-page-in' : undefined}>
        {children}
      </div>
      {covering && (
        <div
          className={`fixed inset-0 z-[100] grid place-items-center bg-paper transition-opacity duration-200 ease-out ${
            phase === 'exit' ? 'pointer-events-none opacity-0' : ''
          }`}
        >
          <Splash />
        </div>
      )}
    </>
  )
}
