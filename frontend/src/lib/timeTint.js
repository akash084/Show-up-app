// 11 Time-of-day warmth. startTimeTint() sets --bg-tint on <html> and updates every 15 minutes.
// Behind a user setting (default off). Colours stay close to --bg so contrast is unchanged.
const LIGHT = [[5, '#F6E0CB'], [8, '#FCEAD7'], [12, '#FAF5EE'], [17, '#FAF0E3'], [20, '#F1EDEA'], [23, '#E8E5E5']]
const DARK = [[5, '#1F1510'], [8, '#22170F'], [12, '#16120F'], [17, '#1A140F'], [20, '#141214'], [23, '#101013']]

export function tintFor(hour, dark) {
  const A = dark ? DARK : LIGHT
  let i = 0
  while (i < A.length - 2 && hour > A[i + 1][0]) i++
  const [h0, c0] = A[i]
  const [h1, c1] = A[i + 1]
  const t = Math.min(1, Math.max(0, (hour - h0) / (h1 - h0)))
  const rgb = (s) => [1, 3, 5].map((j) => parseInt(s.slice(j, j + 2), 16))
  const a = rgb(c0)
  const b = rgb(c1)
  return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * t)).join(',')})`
}

/** Starts the tint; returns a stop function that also removes it. Restart it when the theme changes. */
export function startTimeTint() {
  const root = document.documentElement
  const apply = () => {
    const now = new Date()
    const dark = root.dataset.theme === 'dark' ||
      (!root.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches)
    root.style.setProperty('--bg-tint', tintFor(now.getHours() + now.getMinutes() / 60, dark))
  }
  apply()
  const id = window.setInterval(apply, 15 * 60 * 1000)
  return () => {
    window.clearInterval(id)
    root.style.removeProperty('--bg-tint')
  }
}
