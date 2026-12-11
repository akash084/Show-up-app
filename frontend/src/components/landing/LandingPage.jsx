import { useEffect, useRef, useState } from 'react'
import '../../index.css'
import '../../styles/climb.css'
import '../../styles/landing.css'
import Logo from '../ui/Logo.jsx'
import HeroSection from './HeroSection.jsx'
import PlanScene from './PlanScene.jsx'
import StoryScene from './StoryScene.jsx'
import TwoMinutesScene from './TwoMinutesScene.jsx'
import YearScene from './YearScene.jsx'
import DullDay from './DullDay.jsx'
import AppDemo from './AppDemo.jsx'
import ClimbPreview from './ClimbPreview.jsx'
import CloseSection from './CloseSection.jsx'
import NarrationButton from './NarrationButton.jsx'
import { href } from '../../lib/paths.js'

/** Folio top-left: the logo mark (a link home) and the name of the chapter under it, in that ground's colours. */
function useChapter() {
  const [chapter, setChapter] = useState({ name: 'Show Up', tone: 'paper' })
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const all = document.querySelectorAll('[data-chapter]')
      let cur = all[0]
      all.forEach((c) => {
        if (c.getBoundingClientRect().top <= 48) cur = c
      })
      if (!cur) return
      const next = { name: cur.dataset.chapter, tone: cur.dataset.tone }
      setChapter((c) => (c.name === next.name && c.tone === next.tone ? c : next))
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
  }, [])
  return chapter
}

/** One-time reveals: [data-sc-in] and the children of [data-sc-stagger] get .sc-in; .viz gets .in. */
function useReveals(root) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          const t = e.target
          if (t.classList.contains('viz')) t.classList.add('in')
          else t.classList.add('sc-in')
          if (t.hasAttribute('data-sc-stagger')) [...t.children].forEach((c) => c.classList.add('sc-in'))
          io.unobserve(t)
        }),
      { threshold: 0.2 },
    )
    el.querySelectorAll('[data-sc-stagger]').forEach((s) => {
      const step = +s.getAttribute('data-sc-stagger') || 90
      ;[...s.children].forEach((c, i) => (c.style.transitionDelay = `${i * step}ms`))
    })
    el.querySelectorAll('[data-sc-in], .viz').forEach((t) => io.observe(t))
    return () => io.disconnect()
  }, [root])
}

/** Thin accent line across the top showing how far through the page the reader is. */
function ScrollLine() {
  const bar = useRef(null)
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`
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
  }, [])
  return <span ref={bar} className="sc-line" aria-hidden="true" />
}

/**
 * The landing page at "/" (design/LANDING.md): problem → story → solution → the app as the solution.
 * Nine chapters on hard-cut grounds; the pinned scenes advance their drawings with the scroll.
 */
export default function LandingPage() {
  const root = useRef(null)
  const chapter = useChapter()
  useReveals(root)

  useEffect(() => {
    const prev = document.title
    document.title = 'Show Up: a habit tracker that starts with 2 minutes'
    return () => {
      document.title = prev
    }
  }, [])

  return (
    <>
      <div className="landing" data-theme="light" ref={root}>
        <ScrollLine />
        <a href={href('/')} className="folio" data-theme={chapter.tone === 'dusk' ? 'dark' : 'light'} aria-label="Show Up, home">
          <Logo variant="mark" height={30} className="folio-mark" />
          <span aria-hidden="true">{chapter.name}</span>
        </a>
        <main>
          <HeroSection />
          <PlanScene />
          <StoryScene />
          <TwoMinutesScene />
          <YearScene />
          <DullDay />
          <AppDemo />
          <ClimbPreview />
          <CloseSection />
        </main>
        <NarrationButton />
      </div>
    </>
  )
}
