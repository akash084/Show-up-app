// 09 Week numbers: count from 0 to `target` over 600ms with an ease-out cubic, once per mount.
// Later changes (switching weeks) swap instantly. Instant under reduced motion.
import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'

export function useCountUp(target, duration = 600, delay = 60) {
  const reduced = useReducedMotion()
  const [value, setValue] = useState(reduced ? target : 0)
  const finished = useRef(false)

  useEffect(() => {
    let raf = 0
    const animate = !reduced && !finished.current
    const start = performance.now() + (animate ? delay : 0)
    const tick = (now) => {
      const t = animate ? Math.min(1, Math.max(0, (now - start) / duration)) : 1
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))))
      if (t < 1) raf = requestAnimationFrame(tick)
      else finished.current = true
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration, delay, reduced])

  return value
}
