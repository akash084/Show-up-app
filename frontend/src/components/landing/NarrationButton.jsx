// "Hear the story": opt-in narration that follows the scroll. Spec: design/LANDING.md, "Narration".
// Off by default (browsers block autoplay, and it must never autoplay). One <audio>, one clip per beat (lib/narration.js).
// - Scrolled into a new section: cut the current clip at once and play the new section's clip as soon as the scroll settles.
// - Next beat in the same section while a clip is speaking: let the sentence finish, then play it.
// - Jumped further within a section: fade the current clip out over ~200ms and play where the reader is.
// - Esc or a second press stops it. Pauses when the tab is hidden.
// Styles: src/styles/landing.css (.nar*). Mount once in the landing page, after the sections.
import { useCallback, useEffect, useRef, useState } from 'react'
import { NARRATION, activeCue, narrationSrc } from '../../lib/narration.js'

export default function NarrationButton() {
  const audio = useRef(null)
  const cur = useRef(-1)
  const want = useRef(-1)
  const pending = useRef(false)
  const debounce = useRef(0)
  const fade = useRef(0)
  const [on, setOn] = useState(false)
  const [caption, setCaption] = useState(null)

  const play = useCallback((i) => {
    const a = audio.current
    window.clearInterval(fade.current)
    cur.current = i
    a.volume = 1
    a.src = narrationSrc(NARRATION[i].id)
    setCaption(NARRATION[i].text)
    // A play() cut short by the next clip rejects: only clear the caption if this clip is still the one wanted.
    a.play().catch(() => {
      if (cur.current === i && a.paused) setCaption(null)
    })
    if (NARRATION[i + 1]) new Audio(narrationSrc(NARRATION[i + 1].id)).preload = 'auto'
  }, [])

  const fadeThen = useCallback((next) => {
    const a = audio.current
    window.clearInterval(fade.current)
    fade.current = window.setInterval(() => {
      const v = a.volume - 0.12
      if (v <= 0) {
        window.clearInterval(fade.current)
        a.pause()
        a.volume = 1
        next()
      } else a.volume = v
    }, 24)
  }, [])

  const change = useCallback(
    (i) => {
      if (i === cur.current) return
      const a = audio.current
      const speaking = !a.paused && !a.ended
      if (speaking && i === cur.current + 1) {
        pending.current = true
        return
      }
      pending.current = false
      if (speaking) fadeThen(() => play(i))
      else play(i)
    },
    [fadeThen, play],
  )

  // Silence the current clip now, without a fade. cur = -1 makes the next change() play straight away.
  const cut = useCallback(() => {
    const a = audio.current
    pending.current = false
    window.clearInterval(fade.current)
    a.pause()
    a.volume = 1
    cur.current = -1
    setCaption(null)
  }, [])

  const stop = useCallback(() => {
    pending.current = false
    window.clearTimeout(debounce.current)
    window.clearInterval(fade.current)
    audio.current?.pause()
    cur.current = -1
    setCaption(null)
    setOn(false)
  }, [])

  useEffect(() => {
    const a = new Audio()
    a.preload = 'none'
    audio.current = a
    const ended = () => {
      setCaption(null)
      if (pending.current) {
        pending.current = false
        if (want.current !== cur.current) play(want.current)
      }
    }
    a.addEventListener('ended', ended)
    return () => {
      a.removeEventListener('ended', ended)
      a.pause()
      window.clearInterval(fade.current)
      window.clearTimeout(debounce.current)
    }
  }, [play])

  useEffect(() => {
    if (!on) return
    const check = () => {
      const i = activeCue()
      want.current = i
      // Left the section the clip belongs to: stop talking about it right away.
      if (cur.current >= 0 && NARRATION[i].section !== NARRATION[cur.current].section) cut()
      window.clearTimeout(debounce.current)
      // Read the position again when the scroll settles, not the one from the first event of the burst.
      // After a cut the wait is short, so the new section starts almost at once without playing every
      // section a fast fling passes through.
      debounce.current = window.setTimeout(
        () => {
          want.current = activeCue()
          change(want.current)
        },
        cur.current < 0 ? 120 : 380,
      )
    }
    const hide = () => {
      if (document.hidden) audio.current?.pause()
    }
    const esc = (e) => {
      if (e.key === 'Escape') stop()
    }
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    document.addEventListener('visibilitychange', hide)
    document.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
      document.removeEventListener('visibilitychange', hide)
      document.removeEventListener('keydown', esc)
    }
  }, [on, change, cut, stop])

  const toggle = () => {
    if (on) {
      stop()
      return
    }
    setOn(true)
    want.current = activeCue()
    play(want.current)
  }

  return (
    <div className="nar">
      <p className={`nar-cap${caption ? ' on' : ''}`} aria-live="polite">
        {caption}
      </p>
      <button
        type="button"
        className={`nar-btn${on ? ' on' : ''}`}
        aria-pressed={on}
        aria-label={on ? 'Narration on. Press to stop' : 'Hear the story: turn on the narration'}
        onClick={toggle}
      >
        {on ? (
          <svg className="bars" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="3" y="4" width="4" height="16" rx="2" />
            <rect x="10" y="4" width="4" height="16" rx="2" />
            <rect x="17" y="4" width="4" height="16" rx="2" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
            <path className="w1" d="M16.5 8.5a5 5 0 0 1 0 7" />
            <path className="w2" d="M19 6a8.5 8.5 0 0 1 0 12" />
          </svg>
        )}
        <span>{on ? 'Narration on' : 'Hear the story'}</span>
      </button>
    </div>
  )
}
