import { useRef } from 'react'
import LottiePlayer from '../motion/LottiePlayer.jsx'
import { useScrollScene, cueStyle, clamp } from '../../hooks/useScrollScene.js'
import { prefersReducedMotion } from '../../lib/motion.js'

// Five beats: [from, to, rampIn] in scene progress (the reference's data-sc-cue values).
const BEATS = [
  { cue: [0, 0.2, 0], when: 'The last day of sophomore year', head: 'A bat slips.', body: "It flies from a classmate's hands and hits James Clear in the face." },
  { cue: [0.18, 0.4], when: 'That night', head: 'Badly broken.', body: 'Both eye sockets shattered. His nose, and a bone deep in his skull.' },
  { cue: [0.38, 0.62], when: 'The next 8 to 9 months', head: 'One small day at a time.', body: 'He had to relearn the basics of being himself.' },
  { cue: [0.6, 0.82], when: 'Years later', head: 'Captain.', body: 'Small wins stacked up. He captained his college baseball team.' },
  { cue: [0.8, 1], when: 'Then', head: 'He wrote it down.', body: '“Every action is a vote for the type of person you wish to become.”' },
]
// story.json is 300 frames, 60 per beat; these are where each beat's film starts in scroll progress.
const CUTS = [0, 0.2, 0.4, 0.62, 0.82, 1]
const SEGS = [[0, 0.2], [0.2, 0.4], [0.4, 0.62], [0.62, 0.82], [0.82, 1]]

const toFrame = (p) => {
  for (let i = 0; i < 5; i++) {
    if (p <= CUTS[i + 1] || i === 4) return Math.min(299, i * 60 + clamp((p - CUTS[i]) / (CUTS[i + 1] - CUTS[i])) * 60)
  }
  return 0
}

// Static stand-in for story.json: the last beat, the book and the risen sun.
const StoryFallback = () => (
  <div className="s3-lot" aria-hidden="true">
    <svg viewBox="0 0 600 460">
      <path className="ln" d="M300 190 C260 170 200 170 150 182 V352 C200 340 260 340 300 362 C340 340 400 340 450 352 V182 C400 170 340 170 300 190 Z M300 190 V362" />
      <path className="ln soft" d="M180 222 H270 M180 252 H270 M180 282 H250 M330 222 H420 M330 252 H420 M330 282 H400" />
      <circle cx="300" cy="118" r="34" className="fillacc" />
      <path d="M284 118 l11 11 l21 -24" fill="none" stroke="#FFF8F1" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path className="ln acc" d="M300 64 V48 M346 80 l12 -12 M254 80 l-12 -12 M364 118 h16 M236 118 h-16" />
    </svg>
  </div>
)

/**
 * Chapter 3, "The story" (paper, pinned 5.2 screens). James Clear's injury and recovery as five caption beats
 * cross-fading over story.json, which is scrubbed by scroll. Reduced motion: the film shows its last frame.
 */
export default function StoryScene() {
  const section = useRef(null)
  const lot = useRef(null)
  const caps = useRef([])
  const dots = useRef(null)
  const lastFrame = useRef(-1)

  useScrollScene(section, (p) => {
    const reduced = prefersReducedMotion()
    BEATS.forEach((b, i) => {
      const el = caps.current[i]
      if (!el) return
      const s = cueStyle(p, b.cue[0], b.cue[1], b.cue[2], reduced)
      el.style.opacity = s.opacity.toFixed(3)
      el.style.transform = s.transform
      el.style.pointerEvents = s.opacity > 0.5 ? 'auto' : 'none'
    })
    ;[...dots.current.children].forEach((d, i) => {
      d.classList.toggle('on', p >= SEGS[i][0] - 0.001 && (p < SEGS[i][1] || i === 4))
    })
    if (reduced) return
    const f = Math.round(toFrame(p) * 2) / 2
    if (f !== lastFrame.current) {
      lastFrame.current = f
      lot.current?.goTo(f)
    }
  })

  return (
    <section ref={section} className="ch story3 g-paper sc-act" style={{ '--span': 5.2 }} id="story" data-chapter="The story" data-tone="paper">
      <div className="sc-stage">
        <div className="wrap s3-grid">
          <div className="s3-copy">
            <p className="small s3-who">The true story that opens Atomic Habits</p>
            <div className="s3-caps">
              {BEATS.map((b, i) => (
                <div key={b.head} className="s3-cap" ref={(el) => (caps.current[i] = el)} style={{ opacity: i === 0 ? 1 : 0 }}>
                  <span className="when">{b.when}</span>
                  <h2>{b.head}</h2>
                  <p className="body">{b.body}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="s3-scene" aria-hidden="true">
            <LottiePlayer ref={lot} name="story" mode="manual" stillFrame={299} className="s3-lot" fallback={<StoryFallback />} />
            <div className="s3-dots" ref={dots}>
              {SEGS.map((_, i) => (
                <i key={i} className={i === 0 ? 'on' : ''} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
