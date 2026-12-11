import { useRef, useState } from 'react'
import LottiePlayer from '../motion/LottiePlayer.jsx'

// Static stand-in for hero.json (logo mark on its horizon), shown if lottie-web or the JSON fails.
const HeroFallback = () => (
  <div className="hero-lot" aria-hidden="true">
    <svg viewBox="0 0 400 400">
      <defs>
        <mask id="hl-cut">
          <rect width="400" height="400" fill="#fff" />
          <path d="M166 166 l24 24 l44 -50" fill="none" stroke="#000" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
        </mask>
      </defs>
      <circle cx="200" cy="168" r="75" fill="#C2410C" mask="url(#hl-cut)" />
      <path d="M40 300 H360" stroke="#231A14" strokeWidth="7" strokeLinecap="round" />
    </svg>
  </div>
)

/**
 * Chapter 1, "Show Up" (paper, static). "Start with 2 minutes" plays hero.json (the logo builds, then a
 * figure takes one step toward a goal) and shows the caption. It stays on the landing page: only the same
 * button in the closing section opens the app. Each press replays the step. Reduced motion: jumps to frame 149.
 */
export default function HeroSection() {
  const lot = useRef(null)
  const [caption, setCaption] = useState(false)

  const start = () => {
    setCaption(false)
    // Nothing to play (lottie-web or the JSON failed): show the caption on its own.
    if (!lot.current?.item()) {
      setCaption(true)
      return
    }
    lot.current.play(0)
  }

  return (
    <section className="ch hero2 g-paper" id="hero" data-chapter="Show Up" data-tone="paper">
      <div className="wrap hero-grid">
        <div className="hero-copy" data-sc-in data-sc-stagger="90">
          <h1>Two minutes is enough to begin.</h1>
          <p className="body">A habit tracker for the days you don&apos;t feel like it.</p>
          <div className="row">
            <button type="button" className="cta" onClick={start}>
              Start with 2 minutes
            </button>
          </div>
        </div>
        <figure className="hero-stage">
          <LottiePlayer
            ref={lot}
            name="hero"
            mode="manual"
            initialFrame={40}
            stillFrame={149}
            className="hero-lot"
            onComplete={() => setCaption(true)}
            fallback={<HeroFallback />}
          />
          <figcaption className={`hero-cap${caption ? ' show' : ''}`} aria-live="polite">
            {caption && (
              <>
                One step toward your goal.
                <small>That&apos;s day one. Tomorrow, take the next.</small>
              </>
            )}
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
