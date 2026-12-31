import type { ScrollPose } from './transition'
import * as T from 'three'
import { computer, lilypad, koala, elan, yeet } from './models'

export type Model = 'yeet' | 'elan' | 'computer' | 'lilypad' | 'koala' | 'koala-folder'

export function mountScene(
  canvas: HTMLCanvasElement,
  model: Model,
  initialMotion: boolean,
  pose: ScrollPose,
) {
  const isHero = model === 'computer'
  const withFolder = model === 'koala-folder'
  const tile = !isHero && !withFolder
  const isKoala = model === 'koala' || withFolder
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isHero ? 2 : 1.7))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  if (tile) renderer.shadowMap.autoUpdate = false
  renderer.setClearColor(0, 0)
  const camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 50)
  camera.position.set(0, 0, 12)
  const scene = new T.Scene()
  const pivot = new T.Group()
  const body = new T.Group()
  scene.add(pivot)
  pivot.add(body)
  const update = isHero ? computer(body) : null
  if (isKoala) koala(body, withFolder)
  if (model === 'lilypad') lilypad(body)
  if (model === 'yeet') yeet(body)
  if (model === 'elan') elan(body)

  const sky = new T.HemisphereLight(0xfffaff, 0xffdfb2, 1.65)
  const sun = new T.DirectionalLight(0xfff8ed, 2.12)
  sun.position.set(-4, 7, 4)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(isHero ? 1024 : 512)
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.1, far: 24 })
  sun.shadow.bias = -0.00035
  sun.shadow.normalBias = 0.016
  sun.shadow.radius = 3
  const rim = new T.DirectionalLight(0xffffff, 2.12)
  rim.position.set(2, 3, -4)
  scene.add(sky, sun, rim)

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
  let lastShadow = -Infinity
  const cycle = Math.PI * 2
  const clamp = T.MathUtils.clamp
  const aspect = isHero ? 1.1 : withFolder ? 1 : 1.35
  const viewHeight = isHero ? 6.25 : withFolder ? 6.18 : isKoala ? 4.94 : 5.28
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const height = viewHeight * Math.max(1, (aspect * h) / w)
    const width = (height * w) / h
    Object.assign(camera, { left: -width / 2, right: width / 2, top: height / 2, bottom: -height / 2 })
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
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
    if (disposed || document.hidden || (!warmup && (!visible || !onStage()))) return
    // Coasting needs fewer redraws than active pointer manipulation.
    const active = dragging || now < holdingUntil || now - pose.lastScroll < 90
    if (lastTime && motion && now - lastTime < (active ? 15 : 31)) {
      invalidate()
      return
    }
    const featured = pose.detail?.canvas === canvas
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
    const float = motion ? Math.sin(t * 1.7) : 0
    const turn = motion ? Math.sin(t * 0.82) : 0
    const rotation = isKoala ? 0.17 : model === 'lilypad' ? -0.38 : -0.48
    body.rotation.y = rotation + yaw + mx * (isHero ? 0.14 : 0.31) + turn * 0.043
    body.position.set(isHero ? 0.22 : 0, isHero ? 0.31 : 0, 0)
    pivot.rotation.x = (isHero ? 0.247 : 0.115) + my * 0.102 + pitch
    pivot.rotation.z = (isHero ? -0.062 : isKoala ? 0.115 : 0.021) + float * 0.018
    pivot.position.y = float * 0.078
    if (isHero) {
      const angle = Math.abs(Math.sin(yaw * 0.5))
      // The last pose is square to the viewer, with the CRT centre at the lens.
      const free = 1 - pose.focus
      body.rotation.y *= free
      body.position.set(0.22 * free, 0.31 - 0.83 * pose.focus, 0)
      pivot.rotation.x *= free
      pivot.rotation.z *= free
      pivot.position.y *= free
      pivot.scale.setScalar(1 - free * Math.min(0.22, angle * 0.2 + Math.abs(pitch) * 0.24))
      update?.(motion && free ? t : 0, heart, mx * free, my * free)
    } else {
      const detail = pose.detail?.canvas === canvas ? pose.detail : undefined
      const progress = detail?.progress ?? 0
      const zoom = detail?.zoom ?? 0
      const turnIn = (1 - pose.arrival) * (1 - progress)
      body.rotation.y += (isKoala ? -1.18 : 1.46) * turnIn
      pivot.rotation.z += (isKoala ? -0.23 : 0.28) * turnIn
      pivot.rotation.x += 0.36 * turnIn
      pivot.scale.setScalar(1 - 0.29 * turnIn)
      // Swing the model towards the viewer as the camera closes in.
      const direction = isKoala ? -1 : 1
      body.rotation.y += direction * (0.73 * zoom + (isKoala ? 0.41 : 0.14) * progress)
      pivot.rotation.z += direction * (0.24 * zoom + 0.114 * progress)
      pivot.rotation.x -= 0.3 * zoom
      const magnification = 1 + 0.115 * zoom
      if (camera.zoom !== magnification) {
        camera.zoom = magnification
        camera.updateProjectionMatrix()
      }
    }
    // The small illustrations move only slightly at rest. Reuse their shadow
    // maps between poses instead of doing a second 3D pass for every frame.
    if (tile && (!motion || featured || now - lastShadow >= (active ? 48 : 180))) {
      renderer.shadowMap.needsUpdate = true
      lastShadow = now
    }
    renderer.render(scene, camera)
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
  if (pose.stage === 'intro') {
    // Let the GPU compile shaders without blocking the first scroll. Warm
    // each tile's textures and shadows once while the cover still hides it.
    void renderer.compileAsync(scene, camera).catch(() => {}).then(() => {
      if (disposed) return
      view.observe(canvas)
      if (tile && pose.stage === 'intro') render(performance.now(), true)
    })
  } else view.observe(canvas)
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
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          obj.geometry.dispose()
          obj.material.map?.dispose()
          obj.material.dispose()
        }
      })
      sun.shadow.dispose()
      renderer.dispose()
    },
  }
}
