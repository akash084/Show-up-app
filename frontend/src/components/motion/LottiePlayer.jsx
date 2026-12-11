// Lottie for the landing page and Your climb only. The app's daily celebration stays canvas-confetti (DESIGN.md 6).
// Files: public/lottie/<name>.json (rebuild with the handoff's tools/lottie/build.py; never edit the JSON by hand).
//
// Modes
//  - "loop":   plays on repeat while on screen.
//  - "inview": plays once when 40% visible (two-minutes scenes).
//  - "manual": the parent drives it through the ref (hero on click; story scrubbed by scroll).
// Reduced motion: shows `stillFrame` (default: last frame) and never plays.
// If the JSON or lottie-web fails to load, `fallback` renders instead, so keep the box's aspect ratio in CSS.
//
// Ref handle: play(fromFrame), goTo(frame), item().
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { prefersReducedMotion } from '../../lib/motion.js'
import { asset } from '../../lib/paths.js'

const cache = new Map()
const loadJson = (name) => {
  if (!cache.has(name)) {
    cache.set(
      name,
      fetch(asset(`lottie/${name}.json`)).then((r) => {
        if (!r.ok) throw new Error(name)
        return r.json()
      }),
    )
  }
  return cache.get(name)
}

const LottiePlayer = forwardRef(function LottiePlayer(
  { name, mode = 'inview', initialFrame, stillFrame, onComplete, fallback = null, className, label },
  ref,
) {
  const box = useRef(null)
  const anim = useRef(null)
  const [failed, setFailed] = useState(false)
  const [reduced] = useState(prefersReducedMotion)
  const done = useRef(onComplete)
  useEffect(() => {
    done.current = onComplete
  })

  useImperativeHandle(
    ref,
    () => ({
      play: (from = 0) => {
        const a = anim.current
        if (!a) return
        if (reduced) {
          a.goToAndStop(stillFrame ?? a.totalFrames - 1, true)
          done.current?.()
        } else a.goToAndPlay(from, true)
      },
      goTo: (frame) => anim.current?.goToAndStop(frame, true),
      item: () => anim.current,
    }),
    [reduced, stillFrame],
  )

  useEffect(() => {
    let dead = false
    let io
    Promise.all([import('lottie-web/build/player/lottie_light'), loadJson(name)])
      .then(([mod, data]) => {
        if (dead || !box.current) return
        const lottie = mod.default ?? mod
        const a = lottie.loadAnimation({
          container: box.current,
          renderer: 'svg',
          loop: mode === 'loop',
          autoplay: false,
          animationData: data,
          rendererSettings: { preserveAspectRatio: 'xMidYMid meet' },
        })
        anim.current = a
        a.addEventListener('complete', () => done.current?.())
        a.addEventListener('DOMLoaded', () => {
          const last = a.totalFrames - 1
          if (initialFrame != null) a.goToAndStop(initialFrame, true)
          if (reduced) {
            if (initialFrame == null) a.goToAndStop(stillFrame ?? last, true)
            return
          }
          if (mode === 'loop' || mode === 'inview') {
            io = new IntersectionObserver(
              ([e]) => {
                if (mode === 'loop') {
                  if (e.isIntersecting) a.play()
                  else a.pause()
                } else if (e.isIntersecting) {
                  a.goToAndPlay(0, true)
                  io.disconnect()
                }
              },
              { threshold: 0.4 },
            )
            io.observe(box.current)
          }
        })
      })
      .catch(() => {
        if (!dead) setFailed(true)
      })
    return () => {
      dead = true
      io?.disconnect()
      anim.current?.destroy()
      anim.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, mode])

  if (failed) return fallback
  return <div ref={box} className={className} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })} />
})

export default LottiePlayer
