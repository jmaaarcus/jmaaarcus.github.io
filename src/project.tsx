import { useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { gsap } from 'gsap'
import type { ScrollPose } from './transition'

// The renderer stays mounted as its host travels from the card into the foreground.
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

// Keep a real product URL for keyboard navigation, new tabs and reduced motion.
// Only the ordinary click gets a short camera move before the browser takes over.
export function useProjectZoom(pose: ScrollPose, motion: boolean) {
  const cancel = useRef<(() => void) | null>(null)
  useLayoutEffect(() => () => cancel.current?.(), [motion])

  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (!motion || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    const card = event.currentTarget
    const url = card.href
    const slot = card.querySelector<HTMLElement>('.project-view')!
    const art = slot.querySelector<HTMLElement>('.artwork')!
    const canvas = art.querySelector('canvas')
    if (!canvas?.classList.contains('ready')) return
    event.preventDefault()
    if (cancel.current) return

    const tile = card.getBoundingClientRect()
    const source = art.getBoundingClientRect()
    const layer = document.createElement('div')
    layer.className = 'project-zoom'
    layer.setAttribute('aria-hidden', 'true')
    layer.style.background = card.style.backgroundColor
    document.body.append(layer)
    layer.append(art)
    const target = art.getBoundingClientRect()
    const clipping = `inset(${tile.top}px ${innerWidth - tile.right}px ${innerHeight - tile.bottom}px ${tile.left}px round ${getComputedStyle(card).borderRadius})`
    const detail = { canvas, progress: 0, zoom: 0 }
    pose.detail = detail
    const events = new AbortController()
    const timeline = gsap.timeline({
      onUpdate: () => { pose.lastScroll = performance.now() },
      onComplete: () => location.assign(url),
    })
    timeline
      .fromTo(layer, { clipPath: clipping },
        { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.43, ease: 'power3.inOut' }, 0)
      .fromTo(art, {
        x: source.left + source.width / 2 - target.left - target.width / 2,
        y: source.top + source.height / 2 - target.top - target.height / 2,
        scale: source.width / target.width,
      }, { x: 0, y: 0, scale: 1.24, duration: 0.54, ease: 'power2.inOut' }, 0)
      .to(detail, { zoom: 1, progress: 0.65, duration: 0.56, ease: 'power2.inOut' }, 0)
      .to(art, { opacity: 0, scale: 1.72, duration: 0.22, ease: 'power2.in' }, 0.4)

    // Restore the card before a back/forward cache snapshot, or on cancellation.
    const stop = () => {
      events.abort()
      timeline.kill()
      delete pose.detail
      art.style.removeProperty('transform')
      art.style.removeProperty('opacity')
      slot.append(art)
      layer.remove()
      cancel.current = null
    }
    cancel.current = stop
    const { signal } = events
    window.addEventListener('pagehide', stop, { signal })
    window.addEventListener('hashchange', stop, { signal })
    window.addEventListener('keydown', e => { if (e.key === 'Escape') stop() }, { signal })
  }
}
