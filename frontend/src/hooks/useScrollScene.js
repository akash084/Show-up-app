import { useEffect, useRef } from 'react'

// Scroll engine for the landing page's pinned and panned scenes (design/LANDING.md section 3).
// Replaces the reference's scrollcraft.js: the section is `span` screens tall (set its height in CSS or inline),
// its first child is a sticky 100svh `.sc-stage`, and while it scrolls past this hook works out the progress
// p (0–1) = how far the stage has travelled through its pin. It writes p to --sc-p on the section (the narration
// cues read it there) and calls onProgress(p) on a single rAF per scroll frame, only when p changes.

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))

/** Smoothstep, used for caption cross-fades. */
export const smooth = (t) => {
  const x = clamp(t)
  return x * x * (3 - 2 * x)
}

export function useScrollScene(ref, onProgress) {
  const cb = useRef(onProgress)
  useEffect(() => {
    cb.current = onProgress
  })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    let last = -1
    const read = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const p = clamp(-r.top / Math.max(r.height - window.innerHeight, 1))
      if (p === last) return
      last = p
      el.style.setProperty('--sc-p', p.toFixed(4))
      cb.current?.(p)
    }
    const request = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [ref])
}

/**
 * Opacity and rise for a caption beat keyed to p, as the reference's data-sc-cue="from to rampIn":
 * fades in over the first 30% of its window (rampIn 0 = already shown), holds, fades out over the last 30%.
 */
export function cueStyle(p, from, to, rampIn = 0.3, reduced = false) {
  const win = Math.max(to - from, 0.001)
  const inEnd = from + win * rampIn
  const outStart = to - win * 0.3
  let vis
  if (p < inEnd) vis = smooth((p - from) / Math.max(inEnd - from, 0.001))
  else if (p <= outStart) vis = 1
  else vis = smooth(1 - (p - outStart) / Math.max(to - outStart, 0.001))
  return { opacity: vis, transform: reduced ? 'none' : `translate3d(0, ${((1 - vis) * 2.4).toFixed(2)}vh, 0)` }
}
