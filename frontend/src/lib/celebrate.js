// 05 Milestone burst. Fire once when the day is complete or a streak reaches 30. Never for single check-ins.
export async function celebrate(origin = { x: 0.5, y: 0.45 }) {
  const { default: confetti } = await import('canvas-confetti') // loaded on first use only
  const css = getComputedStyle(document.documentElement)
  const colors = ['--accent', '--success', '--showup', '--accent-soft'].map((v) => css.getPropertyValue(v).trim())
  await confetti({
    particleCount: 40,
    spread: 70,
    startVelocity: 28,
    gravity: 1.1,
    ticks: 72, // about 1.2s at 60fps
    scalar: 0.9,
    origin,
    colors,
    disableForReducedMotion: true,
    zIndex: 60,
  })
}

/** Burst from the centre of an element. */
export const celebrateFrom = (el) => {
  if (!el) return celebrate()
  const r = el.getBoundingClientRect()
  return celebrate({ x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight })
}

export const MILESTONES = [3, 7, 30]
export const isMilestone = (prev, next) => next > prev && MILESTONES.includes(next)
