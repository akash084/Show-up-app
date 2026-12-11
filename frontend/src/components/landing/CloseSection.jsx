import { useState } from 'react'
import { href } from '../../lib/paths.js'

const NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

/** Chapter 9, "Today is day one" (deep ember, static): tick off today in a week strip, then the footer with sources. */
export default function CloseSection() {
  const [today] = useState(() => (new Date().getDay() + 6) % 7)
  const [ticked, setTicked] = useState(false)

  return (
    <section className="ch close2 g-ember" id="start" data-chapter="Start" data-tone="dusk">
      <div className="wrap close-grid">
        <svg className="close-sun" viewBox="0 0 200 200" aria-hidden="true">
          <defs>
            <mask id="close-cut">
              <rect width="200" height="200" fill="#fff" />
              <path d="M72 100 l20 21 l38 -44" fill="none" stroke="#000" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
            </mask>
          </defs>
          <circle cx="100" cy="100" r="78" fill="#FFF8F1" mask="url(#close-cut)" />
        </svg>
        <div className="close-copy" data-sc-in data-sc-stagger="90">
          <h2>Today is day one.</h2>
          <p className="body">Tick it off. Tomorrow, two minutes again.</p>
          <div className="week" role="group" aria-label="This week">
            <div className="week-days">
              {NAMES.map((n, i) => (
                <div key={n} className={`wd${i < today ? ' past' : ''}${i === today ? ' today' : ''}`}>
                  {i === today ? (
                    <button type="button" aria-pressed={ticked} aria-label={`Mark today, ${n}, as done`} onClick={() => setTicked((v) => !v)} />
                  ) : (
                    <span className="box" />
                  )}
                  <span aria-hidden="true">{n.slice(0, 3)}</span>
                </div>
              ))}
            </div>
            <p className="week-msg" aria-live="polite">
              {ticked ? 'Day one, done. See you tomorrow.' : 'Tap today to start your streak.'}
            </p>
          </div>
          <a className="cta cta-paper" href={href('/today')}>
            Start with 2 minutes
          </a>
        </div>
      </div>
      <div className="wrap">
        <footer className="print">
          <div>
            <p>
              <strong>Show Up</strong>
            </p>
            <p>A habit tracker that starts small. The app demo and the climb preview use sample data.</p>
          </div>
          <div>
            <p>
              <strong>Sources</strong>
            </p>
            <ul>
              <li>James Clear, Atomic Habits (2018), introduction and the 1% arithmetic.</li>
              <li>
                <a href="https://jamesclear.com/atomic-habits-summary">jamesclear.com, Atomic Habits summary</a>
              </li>
              <li>
                <a href="https://www.ted.com/podcasts/rethinking-with-adam-grant/building-atomic-habits-with-james-clear-transcript">
                  ReThinking with Adam Grant, with James Clear
                </a>
              </li>
              <li>
                <a href="https://www.jordanharbinger.com/?p=3057">Jordan Harbinger interview, recovery time</a>
              </li>
              <li>Lally et al. (2010), UCL: how long a habit takes to form (the 66-day figure).</li>
            </ul>
          </div>
        </footer>
      </div>
    </section>
  )
}
