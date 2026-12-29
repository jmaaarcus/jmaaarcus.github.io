import { useCallback, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ArrowUpRight, StarFour } from '@phosphor-icons/react'
import { gsap } from 'gsap'
import { projects, type Project } from './portfolio'
import type { ScrollPose } from './transition'

// The renderer stays mounted as its host travels from the grid to the project and back.
export function Artwork({ children }: { children: ReactNode }) {
  const slot = useRef<HTMLSpanElement>(null)
  const [host] = useState(() => {
    const el = document.createElement('span')
    el.className = 'artwork'
    return el
  })
  useLayoutEffect(() => {
    slot.current!.append(host)
    return () => host.remove()
  }, [host])
  return (
    <span className="project-view" ref={slot}>
      {createPortal(children, host)}
    </span>
  )
}

const readRoute = () => projects.find((project) => location.hash === '#projects/' + project.id)
const cardFor = (project: Project) =>
  document.querySelector<HTMLAnchorElement>('a.project[href="#projects/' + CSS.escape(project.id) + '"]')!
const ordinaryClick = (e: MouseEvent) =>
  e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey

type Visit = {
  project: Project
  fromGrid: boolean
  leaving: boolean
}

export function useProjectRoute() {
  const [visit, setVisit] = useState<Visit | null>(null)
  const current = visit?.project
  const finish = useCallback(() => {
    setVisit(null)
  }, [])
  useLayoutEffect(() => {
    function move() {
      const project = readRoute()
      setVisit((old) => {
        if (project) return { project, fromGrid: !!history.state?.fromGrid, leaving: false }
        return old ? { ...old, leaving: true } : null
      })
    }
    const direct = readRoute()
    if (direct) setVisit({ project: direct, fromGrid: false, leaving: false })
    window.addEventListener('hashchange', move)
    return () => window.removeEventListener('hashchange', move)
  }, [])
  function open(e: MouseEvent<HTMLAnchorElement>, project: Project) {
    if (!ordinaryClick(e)) return
    e.preventDefault()
    if (current) return
    history.pushState({ fromGrid: true }, '', e.currentTarget.hash)
    setVisit({ project, fromGrid: true, leaving: false })
  }
  const close = useCallback(() => {
    if (!visit || visit.leaving) return
    if (visit.fromGrid) history.back()
    else {
      history.replaceState(null, '', '#projects')
      setVisit({ ...visit, leaving: true })
    }
  }, [visit])
  return { current, open, close, finish, fromGrid: visit?.fromGrid, leaving: visit?.leaving }
}

type PageProps = {
  project: Project
  route: ReturnType<typeof useProjectRoute>
  motion: boolean
  pose: ScrollPose
}

export function ProjectPage({ project, route, pose, motion }: PageProps) {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const animation = useRef<gsap.core.Timeline | null>(null)
  const canReverse = useRef(false)
  const { leaving, fromGrid, close, finish } = route
  const external = /^https?:\/\//.test(project.link)

  useLayoutEffect(() => {
    const page = root.current!
    const target = stage.current!
    const card = cardFor(project)
    const source = card.querySelector<HTMLElement>('.project-view')!
    const host = source.querySelector<HTMLElement>('.artwork')!
    const home = card.closest('main')!
    const art = { canvas: host.querySelector('canvas'), progress: 0, zoom: 0 }
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    function showCard() {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' })
      card.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }
    if (!fromGrid) showCard()
    const initialScroll = window.scrollY
    const origin = source.getBoundingClientRect()
    const tile = card.getBoundingClientRect()
    pose.detail = art
    target.append(host)
    const end = target.getBoundingClientRect()
    const w = window.innerWidth,
      h = window.innerHeight
    const startScale = Math.min(origin.width / end.width, origin.height / end.height)
    const x = origin.left + origin.width / 2 - end.left - end.width / 2
    const y = origin.top + origin.height / 2 - end.top - end.height / 2
    const radius = getComputedStyle(card).borderTopLeftRadius
    const clip = `inset(${tile.top}px ${w - tile.right}px ${h - tile.bottom}px ${tile.left}px round ${radius})`
    const centerX = (w - end.width) / 2 - end.left
    const centerY = (h - end.height) / 2 - end.top
    const swell = Math.max(1.4, Math.min(2.7, Math.max((w * 0.78) / end.width, (h * 0.74) / end.height)))
    const copy = page.querySelectorAll('.case-copy h1, .case-descriptions > :not([inert]) p, .case-copy .pill')
    const chrome = page.querySelectorAll('.case-nav, .case-decoration')
    const timeline = gsap.timeline({
      paused: true,
      onUpdate: () => {
        pose.lastScroll = performance.now()
      },
      onComplete: () => {
        page.classList.remove('turning')
      },
      onReverseComplete: finish,
    })
    animation.current = timeline
    timeline
      .fromTo(
        page,
        { clipPath: clip },
        { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.45, ease: 'power3.inOut' },
        0,
      )
      .fromTo(
        host,
        { x, y, scale: startScale },
        { x: centerX, y: centerY, scale: swell, duration: 0.51, ease: 'power2.inOut' },
        0,
      )
      .to(host, { x: 0, y: 0, scale: 1, duration: 0.59, ease: 'power3.out' }, 0.51)
      .to(art, { progress: 1, duration: 1.04, ease: 'power2.inOut' }, 0)
      .to(art, { zoom: 1, duration: 0.45, ease: 'power2.inOut' }, 0)
      .to(art, { zoom: 0, duration: 0.49, ease: 'power2.out' }, 0.45)
      .fromTo(
        copy,
        { opacity: 0, y: 30, rotationX: -12, transformPerspective: 900 },
        { opacity: 1, y: 0, rotationX: 0, duration: 0.39, stagger: 0.052, ease: 'power3.out' },
        0.57,
      )
      .fromTo(chrome, { opacity: 0 }, { opacity: 1, duration: 0.28 }, 0.68)
    canReverse.current = !!fromGrid && motion && tile.bottom > 0 && tile.top < h && startScale > 0
    if (canReverse.current) {
      page.classList.add('turning')
      timeline.play()
    } else timeline.progress(1)
    page.focus({ preventScroll: true })
    const settle = () => {
      if (w === window.innerWidth && h === window.innerHeight) return
      // After a rotation the old tile coordinates are no longer a valid destination.
      canReverse.current = false
      if (timeline.reversed()) timeline.progress(0)
      else timeline.progress(1)
    }
    window.addEventListener('resize', settle)
    return () => {
      window.removeEventListener('resize', settle)
      timeline.kill()
      animation.current = null
      host.style.removeProperty('transform')
      source.append(host)
      delete pose.detail
      history.scrollRestoration = previous
      if (home.isConnected && !readRoute()) {
        // The browser may have realigned a fragment while navigating back.
        if (fromGrid && w === window.innerWidth && h === window.innerHeight) {
          window.scrollTo({ top: initialScroll, behavior: 'instant' })
        } else showCard()
        requestAnimationFrame(() => {
          if (card.isConnected && !home.inert) card.focus({ preventScroll: true })
        })
      }
    }
  }, [project, pose, finish, fromGrid, motion])
  useLayoutEffect(() => {
    const timeline = animation.current!
    const page = root.current!
    if (leaving) {
      page.classList.add('turning')
      page.scrollTop = 0
      if (!canReverse.current || !timeline.progress()) finish()
      else timeline.timeScale(1.45).reverse()
    } else {
      if (timeline.reversed()) timeline.play()
      function escape(e: KeyboardEvent) {
        if (e.key === 'Escape') close()
      }
      window.addEventListener('keydown', escape)
      return () => window.removeEventListener('keydown', escape)
    }
  }, [close, finish, fromGrid, leaving, motion])

  return (
    <main
      ref={root}
      className="case-page"
      tabIndex={-1}
      aria-labelledby="case-title"
      style={{ backgroundColor: project.color }}
    >
      <div className="case-layout wrap">
        <nav className="case-nav" aria-label="Project navigation">
          <a
            href="#projects"
            onClick={(event) => {
              if (ordinaryClick(event)) {
                event.preventDefault()
                close()
              }
            }}
          >
            <ArrowLeft size={22} weight="bold" />
            All projects
          </a>
          <img width={39} height={39} src="/icon.svg" alt="" />
        </nav>
        <article className="case-content">
          <div className="case-copy">
            <h1 id="case-title">{project.title}</h1>
            <div className="case-descriptions">
              {projects.map((item) => (
                <div key={item.id} inert={item.id !== project.id}>
                  {item.description.map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                </div>
              ))}
            </div>
            <a
              className="pill"
              href={project.link}
              target={external ? '_blank' : undefined}
              rel={external ? 'noreferrer' : undefined}
            >
              {project.action}
              <ArrowUpRight weight="bold" size={21} />
            </a>
          </div>
          <div className="case-visual">
            <div className="case-decoration" aria-hidden="true">
              <StarFour weight="fill" className="spark spark-a" />
              <StarFour weight="fill" className="spark spark-b" />
              <StarFour weight="fill" className="spark spark-c" />
            </div>
            <div className="case-model" ref={stage} />
          </div>
        </article>
      </div>
    </main>
  )
}
