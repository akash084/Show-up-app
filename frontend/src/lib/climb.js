// Your climb: ranks, milestones and mountain maths. Pure functions, no React.
// Spec: design/CLIMB.md (handoff v5). Shared by the landing preview and the /climb page.

export const TIERS = [
  { at: 0, name: 'Rookie', shirt: '#6B5A4D', line: 'Everyone starts here. Show up today.' },
  { at: 7, name: 'Apprentice', shirt: '#8E4B2A', line: 'One full week. The scarf is earned, not bought.' },
  { at: 30, name: 'Climber', shirt: '#A33609', line: 'A month of small days. You pack for the long route now.' },
  { at: 66, name: 'Veteran', shirt: '#C2410C', line: 'Day 66. It is part of who you are now.' },
  { at: 300, name: 'Legend', shirt: '#C2410C', line: 'Ten months of showing up. The glow is yours.' },
]

export const AFFILIATION_NOTE =
  'The anime references are for motivation only. Show Up is not affiliated with those series.'

export const MAX_DAY = 730 // end of the legends ridge
export const SUMMIT_DAY = 66 // top of every habit mountain
export const CAMPS = [7, 21, 40] // camps on each mountain trail
export const EMBER_OPACITY = [0, 0.35, 0.55, 0.8, 1] // ember aura strength per tier

export function tierOf(streak) {
  let t = 0
  TIERS.forEach((tier, i) => {
    if (streak >= tier.at) t = i
  })
  return t
}

/** 0–1 progress toward the next rank (1 at Legend). Drives the XP bar. */
export function xpProgress(streak) {
  const t = tierOf(streak)
  const next = TIERS[t + 1]
  if (!next) return 1
  return (streak - TIERS[t].at) / (next.at - TIERS[t].at)
}

/** 0–1 position on a habit mountain trail; 1 = summit (day 66). */
export function trailProgress(streak) {
  return Math.min(1, Math.max(0, streak / SUMMIT_DAY))
}

/** Preview slider (0–100) to a streak day. Squared so the early days get more travel. */
export function sliderToDay(value) {
  return Math.round(MAX_DAY * Math.pow(value / 100, 2))
}

// Anime names appear as text only, with the no-affiliation note. Never draw the characters.
// Milestone facts are fan knowledge, not checked against sources: review them before launch (CLIMB.md 7).
export const MILESTONES = [
  { day: 7, who: 'Naruto', what: 'Rasengan in a week', head: "Past Naruto's one-week bet.", text: 'Tsunade gave Naruto one week to master the Rasengan, and he made the deadline.' },
  { day: 66, who: 'Science', what: 'habit feels automatic', head: 'Past the 66-day mark.', text: 'In a UCL study, 66 days was the median time for a daily habit to start feeling automatic.' },
  { day: 300, who: 'Deku', what: '10 months on the beach', head: "Past Deku's ten months.", text: 'Deku cleared a whole beach over about ten months of training before All Might passed on his power.' },
  { day: 548, who: 'Luffy', what: '1.5 yrs with Rayleigh', head: "Past Luffy's training with Rayleigh.", text: 'Luffy spent about a year and a half of the two-year timeskip training under Rayleigh.' },
  { day: 730, who: 'Luffy', what: 'the two-year timeskip', head: 'Two full years.', text: 'The Straw Hats trained apart for two years, then came back far stronger. So did you.' },
]

/** 0–100 position on the legends ridge. Square-root spacing so day 7 and day 730 both fit. */
export function ridgePosition(day) {
  return Math.min(100, Math.sqrt(Math.max(0, day) / MAX_DAY) * 100)
}

export function passedMilestones(streak) {
  return MILESTONES.filter((m) => streak >= m.day)
}

/** True when moving from `prev` to `next` crosses into a higher rank (play the rank-up animation). */
export function rankedUp(prev, next) {
  return tierOf(next) > tierOf(prev)
}

// ---- Drawing geometry for /climb (reference: design/reference/climb/index.html) ----

/** Ridge of the legends range, in its 1000 x 340 viewBox, left to right. */
export const RIDGE = [[0, 315], [90, 285], [150, 295], [260, 240], [330, 252], [470, 190], [540, 205], [680, 150], [740, 162], [860, 118], [1000, 90]]

/** Height of the ridge at x (0–1000). */
export function ridgeY(x) {
  for (let k = 1; k < RIDGE.length; k++) {
    if (x <= RIDGE[k][0]) {
      const [ax, ay] = RIDGE[k - 1]
      const [bx, by] = RIDGE[k]
      return ay + ((by - ay) * (x - ax)) / (bx - ax)
    }
  }
  return RIDGE[RIDGE.length - 1][1]
}

/** Switchback trail on each habit mountain, in its 300 x 180 viewBox, base to summit. */
export const TRAIL = [[24, 162], [92, 150], [60, 128], [132, 112], [100, 90], [160, 72], [138, 52], [172, 36]]
export const TRAIL_D = 'M' + TRAIL.map((p) => p.join(' ')).join(' L')

const SEGS = TRAIL.slice(1).map((b, i) => {
  const a = TRAIL[i]
  return { a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]) }
})
const TRAIL_LEN = SEGS.reduce((s, g) => s + g.len, 0)

/** Point at fraction f (0–1) of the trail, and whether the trail heads left there (the climber faces that way). */
export function trailPoint(f) {
  let d = Math.min(1, Math.max(0, f)) * TRAIL_LEN
  for (const g of SEGS) {
    if (d <= g.len || g === SEGS[SEGS.length - 1]) {
      const t = g.len ? Math.min(1, d / g.len) : 0
      return { x: g.a[0] + (g.b[0] - g.a[0]) * t, y: g.a[1] + (g.b[1] - g.a[1]) * t, left: g.b[0] < g.a[0] }
    }
    d -= g.len
  }
  return { x: TRAIL[0][0], y: TRAIL[0][1], left: false }
}

/** "1 day", "3 days". */
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
