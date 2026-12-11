// Landing-page narration: one clip per scroll beat. Spec: design/LANDING.md, section "Narration".
// Audio: public/narration/<id>.mp3, rebuilt by tools/narration/build.py from tools/narration/lines.json (handoff).
// Keep `text` identical to lines.json: it is the caption shown while the clip plays.
//
// Cue: { id: clip name, section: id of the landing <section>, minProgress: --sc-p the pinned scene must reach
// (null = as soon as the section is on screen), text: caption }

import { asset } from './paths.js'

export const NARRATION = [
  { id: 'n00', section: 'hero', minProgress: null, text: "Welcome. Show Up is a habit tracker for the days you don't feel like it. Press start, and take one small step." },
  { id: 'n01', section: 'plan', minProgress: null, text: 'Every plan starts strong. Motivation is high, the calendar is full. Then day ten arrives, and one bad day breaks the whole thing.' },
  { id: 'n02', section: 'story', minProgress: 0.02, text: "Here's a true story. On the last day of his sophomore year, a baseball bat slips from a classmate's hands, and hits James Clear in the face." },
  { id: 'n03', section: 'story', minProgress: 0.2, text: 'That night, he was badly hurt. The injuries were serious, and the road back would be long.' },
  { id: 'n04', section: 'story', minProgress: 0.4, text: 'What followed was eight to nine months of recovery, one small day at a time. He had to relearn the basics of being himself.' },
  { id: 'n05', section: 'story', minProgress: 0.62, text: 'Years later, he was captain of his college baseball team. Small wins, stacked up.' },
  { id: 'n06', section: 'story', minProgress: 0.82, text: 'Then he wrote it all down. Every action is a vote for the type of person you wish to become.' },
  { id: 'n07', section: 'two', minProgress: null, text: "So shrink it to two minutes. Two push-ups. Put on your shoes. Five minutes early. The small version opens the door, and staying longer gets easy once you're in." },
  { id: 'n08', section: 'year', minProgress: 0.04, text: "Now scroll through a year of small days. Get one percent better each day, and by the end of the year, you're about thirty-eight times better." },
  { id: 'n09', section: 'year', minProgress: 0.5, text: "Get one percent worse each day, and you end up close to zero. Small days aren't small. They compound." },
  { id: 'n10', section: 'dull', minProgress: null, text: "Discipline is just the boring day, done small. Miss once, and it's an accident. Miss twice, and a new habit begins. So, never miss twice." },
  { id: 'n11', section: 'app', minProgress: null, text: "That's what Show Up does for you. Start a two-minute timer, and watch it finish. Five tasks a day, and no overdue pile." },
  { id: 'n12', section: 'climb', minProgress: null, text: 'And your progress becomes a climb. Your streak is a character that levels up, and every habit is a mountain with its summit at day sixty-six. Naruto got one week for the Rasengan. Luffy trained for two years. Your streak is your training arc.' },
  { id: 'n13', section: 'start', minProgress: null, text: 'Today is day one. Tick it off. Tomorrow, two minutes again.' },
]

export const narrationSrc = (id) => asset(`narration/${id}.mp3`)

/** Index of the beat the reader is on: the last cue whose section top is above 60% of the viewport
 *  and, for pinned scenes, whose progress has been reached. Progress is worked out here from the layout,
 *  the same way useScrollScene does, not read from --sc-p: that is written on the next animation frame,
 *  so on a scroll event it still holds the previous position and a jump would pick the wrong beat. */
export function activeCue() {
  const vh = window.innerHeight
  let active = 0
  NARRATION.forEach((cue, i) => {
    const el = document.getElementById(cue.section)
    if (!el) return
    const r = el.getBoundingClientRect()
    if (r.top > vh * 0.6) return
    if (cue.minProgress != null) {
      const p = Math.min(1, Math.max(0, -r.top / Math.max(r.height - vh, 1)))
      if (p < cue.minProgress) return
    }
    active = i
  })
  return active
}
