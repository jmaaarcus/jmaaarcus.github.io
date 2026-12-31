import { useLayoutEffect, useMemo, type RefObject } from 'react'
import { gsap } from 'gsap'

// The camera and the visible WebGL scenes share one transition state.
export type ScrollPose = {
  focus: number
  arrival: number
  lastScroll: number
  stage?: 'intro' | 'inside' | 'projects'
  wake?: Set<() => void>
  detail?: { canvas: HTMLCanvasElement | null; progress: number; zoom: number }
}

function ease(start: number, end: number, value: number) {
  const t = gsap.utils.clamp(0, 1, (value - start) / (end - start))
  return t * t * (3 - 2 * t)
}

export function useProjectTransition(page: RefObject<HTMLElement | null>, motion: boolean) {
  const pose = useMemo<ScrollPose>(() => ({ focus: 0, arrival: 1, lastScroll: -Infinity, wake: new Set() }), [])
  useLayoutEffect(() => {
    const root = page.current!
    if (!motion) return
    const find = (selector: string) => root.querySelector<HTMLElement>(selector)!
    const opening = find('.opening')
    const cover = find('.cover')
    const showcase = find('.showcase')
    const lens = find('.lens')
    const work = find('#projects')
    const portal = find('.portal')
    const gallery = find('.work')
    const intro = find('.intro')
    const header = find('header')
    const decorations = root.querySelectorAll<HTMLElement>('.spark, .floor')
    const cards = root.querySelectorAll<HTMLElement>('.project')
    root.classList.add('scroll-story')
    const camera = { progress: 0 }
    let flight: gsap.core.Tween | undefined
    let destination = 0
    let scrollFrame = 0
    let lastFrame = 0
    let scrollTop = window.scrollY
    let singleStep = false
    let travel = 0,
      width = 0,
      height = 0,
      left = 0,
      top = 0,
      start = 0,
      unit = 0,
      pageHeight = 0,
      centerInset = 0,
      firstRow = 0

    function measure() {
      width = root.clientWidth
      // Use the same visible frame as CSS, including the sticky overlap.
      height = opening.offsetHeight - work.offsetTop
      travel = opening.offsetHeight - cover.offsetHeight
      start = Math.max(0, work.offsetTop - travel)
      pageHeight = portal.offsetHeight
      const desktop = getComputedStyle(work).getPropertyValue('--single-step').trim() === '1'
      singleStep = desktop && start === 0 && pageHeight <= height + 1
      root.classList.toggle('single-step', singleStep)
      centerInset = gallery.offsetTop
      firstRow = cards[0] ? cards[0].offsetTop + cards[0].offsetHeight + 8 : 0
      cover.style.top = -start + 'px'
      const box = showcase.getBoundingClientRect()
      const origin = cover.getBoundingClientRect()
      left = (width - box.width) / 2 - box.left
      top = (height - box.height) / 2 - (box.top - origin.top) + start
      // Orthographic view height is 6.25 units on the desktop and mobile hero.
      unit = box.height / 6.25
    }
    function setStage(stage?: ScrollPose['stage']) {
      if (pose.stage === stage) return
      pose.stage = stage
      if (stage) root.dataset.stage = stage
      else delete root.dataset.stage
      pose.wake?.forEach(wake => wake())
    }

    function draw(p: number) {
      const focus = ease(0, 0.42, p)
      const arrival = ease(0.44, 1, p)
      const fade = ease(0, 0.3, p)
      pose.focus = focus
      pose.arrival = arrival
      pose.lastScroll = performance.now()
      const stage = p >= 1 ? 'projects' : p < 0.42 ? 'intro' : 'inside'
      setStage(stage)
      if (header.inert !== (fade === 1)) {
        header.inert = fade === 1
        intro.inert = fade === 1
      }
      header.style.opacity = String(1 - fade)
      intro.style.opacity = String(1 - fade)
      intro.style.transform =
        p === 0
          ? ''
          : width < 768
            ? `perspective(960px) translateY(${-80 * fade}px) rotateX(${28 * fade}deg)`
            : `perspective(1100px) translateX(${-33 * fade}%) rotateY(${35 * fade}deg) scale(${1 - 0.24 * fade})`
      decorations.forEach((el) => {
        el.style.opacity = String(1 - ease(0.01, 0.21, p))
      })
      if (p === 0 || p === 1) {
        lens.style.transform = ''
        portal.style.cssText = ''
        gallery.style.transform = ''
        cards.forEach((card) => card.style.removeProperty('--enter'))
        return
      }
      // Centre and square the physical monitor before moving through its glass.
      const approach = ease(0.12, 1, p)
      const finalZoom = Math.max(width / (2.72 * unit), height / (2.01 * unit)) * 1.1
      const zoom = Math.pow(finalZoom, approach)
      lens.style.transform = `translate3d(${left * focus}px,${top * focus}px,0) scale(${zoom})`
      if (p < 0.42) return
      const screenW = unit * 2.72 * zoom,
        screenH = unit * 2.01 * zoom
      const fit = Math.min(1, screenW / width)
      // Keep the visible part of the gallery centred in the CRT, even in portrait.
      const frameHeight = Math.min(screenH / fit, pageHeight)
      // A taller gallery must finish at its natural top without a last-frame jump.
      const cropTop = Math.min(centerInset, (pageHeight - frameHeight) / 2) * (1 - ease(0.72, 0.99, p))
      const cropBottom = pageHeight - frameHeight - cropTop
      // On desktop the scroll position can reach the next frame before the camera does.
      const y = Math.max(0, (height - frameHeight * fit) / 2) - (start + travel - scrollTop) - cropTop * fit
      const radius = (1 - ease(0.71, 0.97, p)) * width * 0.06
      const previewScale = Math.min(1, frameHeight / Math.max(1, firstRow))
      gallery.style.transform = `scale(${previewScale + (1 - previewScale) * ease(0.72, 0.97, p)})`
      portal.style.transform = `translate3d(0,${y}px,0) scale(${fit})`
      portal.style.clipPath = `inset(${cropTop}px 0 ${cropBottom}px 0 round ${radius}px)`
      portal.style.opacity = String(ease(0.42, 0.55, p))
      cards.forEach((card, i) =>
        card.style.setProperty('--enter', String(1 - ease(0.42 + 0.05 * (i % 2), 0.96, p))),
      )
    }

    function scrollProgress() {
      const distance = scrollTop - start
      // Anchor navigation can round fractional pixels in either direction.
      return travel - distance < 1 ? 1 : Math.max(0, distance / travel)
    }

    function sync(progress: number) {
      flight?.kill()
      flight = undefined
      destination = camera.progress = progress
      draw(progress)
    }

    function align(next: number) {
      scrollTop = start + next * travel
      if (Math.abs(window.scrollY - scrollTop) > 0.5)
        window.scrollTo({ top: scrollTop, behavior: 'instant' })
    }

    function refresh() {
      scrollTop = window.scrollY
      const wasStep = singleStep
      const first = !height
      measure()
      if (!singleStep) {
        if (wasStep && destination === 1) align(1)
        sync(scrollProgress())
        return
      }
      // Preserve the selected frame when a resize changes the scroll range.
      const linked = first && ['#projects', '#writing', '#contact'].includes(location.hash)
      const position = wasStep ? destination : scrollProgress()
      const next = linked || position >= 0.5 ? 1 : 0
      align(next)
      if (wasStep && flight?.isActive()) draw(camera.progress)
      else sync(next)
    }

    function advance(now: number) {
      scrollFrame = 0
      // ResizeObserver owns layout measurements. Only sample the scroll position here.
      scrollTop = window.scrollY
      const progress = scrollProgress()
      if (!singleStep || root.inert) {
        if (progress === camera.progress && !flight?.isActive()) return
        // Smooth wheel ticks on long pages without delaying links, overscroll or
        // the point where the gallery rejoins the normal document flow.
        const dt = now - lastFrame
        lastFrame = now
        const distance = progress - camera.progress
        if (root.inert || !progress || progress === 1 || Math.abs(distance) > 0.4) {
          sync(progress)
          return
        }
        const remaining = distance * Math.exp(-(dt > 0 && dt < 50 ? dt : 16) / 48)
        const bound = Math.min(0.12, progress / 2, (1 - progress) / 2)
        const lag = gsap.utils.clamp(-bound, bound, remaining)
        if (Math.abs(lag) * travel < 0.5) sync(progress)
        else {
          sync(progress - lag)
          queueScroll()
        }
        return
      }
      if (progress === destination) return
      // Ignore subpixel movement around the endpoints of an inertial scroll.
      if (Math.abs(progress - destination) * travel < 1) return
      // Native scrolling chooses a direction. The camera completes the trip
      // without intercepting the wheel, keyboard or touch events.
      destination = progress > destination ? 1 : 0
      align(destination)
      flight?.kill()
      draw(camera.progress)
      flight = gsap.to(camera, {
        progress: destination,
        duration: (destination ? 0.94 : 0.82) * Math.abs(destination - camera.progress),
        ease: 'sine.inOut',
        onUpdate: () => draw(camera.progress),
      })
    }

    function queueScroll() {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(advance)
    }

    refresh()
    window.addEventListener('scroll', queueScroll, { passive: true })
    window.addEventListener('resize', refresh)
    const observe = new ResizeObserver(refresh)
    observe.observe(opening)
    observe.observe(cover)
    observe.observe(showcase)
    observe.observe(gallery)
    observe.observe(portal)
    return () => {
      observe.disconnect()
      flight?.kill()
      window.removeEventListener('scroll', queueScroll)
      cancelAnimationFrame(scrollFrame)
      window.removeEventListener('resize', refresh)
      draw(0)
      pose.arrival = 1
      setStage(undefined)
      root.classList.remove('scroll-story', 'single-step')
      cover.style.removeProperty('top')
      ;[header, intro, ...decorations].forEach((el) => el.style.removeProperty('opacity'))
    }
  }, [motion, page, pose])
  return pose
}
