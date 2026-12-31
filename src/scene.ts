import type { ScrollPose } from './transition'
import type { Model } from './scene-renderer'
import { openSurface } from './scene-surface'

export type { Model } from './scene-renderer'

export async function mountScene(
  canvas: HTMLCanvasElement,
  model: Model,
  initialMotion: boolean,
  pose: ScrollPose,
  ready: () => void,
  failed: () => void,
) {
  let firstPaint = Infinity
  const surface = await openSurface(canvas, model, () => {
    firstPaint = performance.now()
    ready()
  }, failed)
  const isHero = model === 'computer'
  const withFolder = model === 'koala-folder'
  const tile = !isHero && !withFolder
  let visible = false,
    disposed = false,
    frame = 0,
    motion = initialMotion,
    lastTime = 0,
    t = 0
  let yaw = 0,
    pitch = 0,
    spin = 0,
    elevation = 0,
    dx = 0,
    dy = 0,
    mx = 0,
    my = 0
  let heart = false,
    startedX = 0,
    startedY = 0,
    lastX = 0,
    lastY = 0,
    dragging = false
  let holdingUntil = 0
  let inDetail = false
  const cycle = Math.PI * 2
  const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
  let width = 0, height = 0
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    invalidate()
  }
  function invalidate() {
    if (!frame && !disposed && visible && !document.hidden && onStage()) frame = requestAnimationFrame(render)
  }
  function onStage() {
    // IntersectionObserver also sees elements hidden by the camera transition.
    if (withFolder || pose.detail?.canvas === canvas) return true
    return isHero ? pose.stage !== 'projects' : pose.stage !== 'intro'
  }
  function render(now: number, warmup = false) {
    if (!warmup) frame = 0
    if (disposed || !width || !height || document.hidden || (!warmup && (!visible || !onStage()))) return
    // Coasting needs fewer redraws than active pointer manipulation.
    const active = dragging || now < holdingUntil || now - pose.lastScroll < 90
    if (lastTime && motion && now - lastTime < (active ? 15 : 31)) {
      invalidate()
      return
    }
    const detail = pose.detail?.canvas === canvas ? pose.detail : undefined
    const featured = !!detail
    if (inDetail && !featured) {
      yaw = pitch = spin = elevation = dx = dy = mx = my = 0
      dragging = false
      delete canvas.dataset.drag
    }
    inDetail = featured
    const dt = Math.min(64, now - lastTime) / 1000
    lastTime = now
    if (motion) t += dt
    const k = motion ? 1 - Math.exp(-dt * (dragging ? 25 : 8)) : 1
    if (!dragging && motion && now > holdingUntil) {
      spin += (Math.round(spin / cycle) * cycle - spin) * dt * 2.7
      elevation -= elevation * dt * 3.2
    }
    yaw += (spin - yaw) * k
    pitch += (elevation - pitch) * k
    mx += ((motion ? dx : 0) - mx) * k
    my += ((motion ? dy : 0) - my) * k
    // If scrolling began during startup, match the poster on the first
    // render, then catch up to the current camera without a jump in angle.
    const handoff = isHero && pose.stage === 'intro' ? clamp((now - firstPaint) / 100, 0, 1) : 1
    surface.draw({
      width, height, now, motion, active, featured, t, yaw, pitch, mx, my, heart,
      focus: pose.focus * handoff, arrival: pose.arrival,
      progress: detail?.progress ?? 0, zoom: detail?.zoom ?? 0,
    })
    // Once the CRT faces the viewer, only its CSS transform is changing.
    // setStage wakes it again when the scroll reverses.
    if (motion && !(isHero && pose.stage === 'inside')) invalidate()
  }
  function move(event: PointerEvent) {
    if (dragging) {
      spin += (event.clientX - lastX) * 0.012
      elevation = clamp(elevation + (event.clientY - lastY) * 0.009, -0.75, 0.8)
      lastX = event.clientX
      lastY = event.clientY
      invalidate()
    } else if (motion && event.pointerType === 'mouse' && visible && onStage()) {
      if (!isHero && pose.detail?.canvas !== canvas && !canvas.parentElement?.matches(':hover')) {
        dx = dy = 0
        return
      }
      holdingUntil = performance.now() + 180
      const bounds = canvas.getBoundingClientRect()
      dx = clamp(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -1, 1)
      dy = clamp(((event.clientY - bounds.top) / bounds.height) * 2 - 1, -1, 1)
    }
  }
  function down(e: PointerEvent) {
    if (!isHero && pose.detail?.canvas !== canvas) return
    if (!e.isPrimary || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    startedX = lastX = e.clientX
    startedY = lastY = e.clientY
    dragging = true
    canvas.dataset.drag = 'true'
  }
  function up(e: PointerEvent) {
    if (!dragging || !e.isPrimary) return
    dragging = false
    if (isHero && e.type === 'pointerup' && Math.hypot(e.clientX - startedX, e.clientY - startedY) < 6)
      heart = !heart
    delete canvas.dataset.drag
    holdingUntil = performance.now() + 1200
    invalidate()
  }
  function keys(e: KeyboardEvent) {
    if (
      !['ArrowRight', 'ArrowLeft', 'Home'].includes(e.key) &&
      !(isHero && [' ', 'Enter'].includes(e.key))
    )
      return
    e.preventDefault()
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') spin += e.key === 'ArrowRight' ? 0.55 : -0.55
    else if (e.key === 'Home') spin = elevation = 0
    else heart = !heart
    holdingUntil = performance.now() + 2000
    invalidate()
  }
  const events = new AbortController()
  const { signal } = events
  window.addEventListener('pointermove', move, { signal, passive: true })
  canvas.addEventListener('pointerdown', down, { signal })
  canvas.addEventListener('pointerup', up, { signal })
  canvas.addEventListener('pointercancel', up, { signal })
  canvas.addEventListener('lostpointercapture', up, { signal })
  canvas.addEventListener('keydown', keys, { signal })
  document.addEventListener('visibilitychange', invalidate, { signal })
  pose.wake?.add(invalidate)
  canvas.addEventListener('webglcontextrestored', invalidate, { signal })
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) invalidate()
  })
  resize()
  view.observe(canvas)
  if (tile && pose.stage === 'intro') render(performance.now(), true)
  return {
    play(value: boolean) {
      motion = value
      invalidate()
    },
    dispose() {
      disposed = true
      pose.wake?.delete(invalidate)
      events.abort()
      view.disconnect()
      ro.disconnect()
      cancelAnimationFrame(frame)
      surface.dispose()
    },
  }
}
