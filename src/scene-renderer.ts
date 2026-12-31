import * as T from 'three'
import { computer, lilypad, koala, elan, yeet } from './models'

export type Model = 'yeet' | 'elan' | 'computer' | 'lilypad' | 'koala' | 'koala-folder'

// Only numbers and flags cross the thread boundary. DOM input stays on the page.
export type SceneFrame = {
  width: number
  height: number
  now: number
  motion: boolean
  active: boolean
  featured: boolean
  t: number
  yaw: number
  pitch: number
  mx: number
  my: number
  heart: boolean
  focus: number
  arrival: number
  progress: number
  zoom: number
}

export function createRenderer(canvas: HTMLCanvasElement | OffscreenCanvas, model: Model, ratio: number) {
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
  renderer.setPixelRatio(Math.min(ratio, isHero ? 2 : 1.7))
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

  let lastShadow = -Infinity
  let lastWidth = 0, lastHeight = 0
  const aspect = isHero ? 1.1 : withFolder ? 1 : 1.35
  const viewHeight = isHero ? 6.25 : withFolder ? 6.18 : isKoala ? 4.94 : 5.28
  function resize(w: number, h: number) {
    lastWidth = w
    lastHeight = h
    const height = viewHeight * Math.max(1, (aspect * h) / w)
    const width = (height * w) / h
    Object.assign(camera, { left: -width / 2, right: width / 2, top: height / 2, bottom: -height / 2 })
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
  }

  function draw(frame: SceneFrame) {
    if (lastWidth !== frame.width || lastHeight !== frame.height) resize(frame.width, frame.height)
    const { now, motion, active, featured, t, yaw, pitch, mx, my, heart, focus, arrival, progress, zoom } = frame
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
      const free = 1 - focus
      body.rotation.y *= free
      body.position.set(0.22 * free, 0.31 - 0.83 * focus, 0)
      pivot.rotation.x *= free
      pivot.rotation.z *= free
      pivot.position.y *= free
      pivot.scale.setScalar(1 - free * Math.min(0.22, angle * 0.2 + Math.abs(pitch) * 0.24))
      update?.(motion && free ? t : 0, heart, mx * free, my * free)
    } else {
      const turnIn = (1 - arrival) * (1 - progress)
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
    return !renderer.getContext().isContextLost()
  }

  function dispose() {
    scene.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose()
        obj.material.map?.dispose()
        obj.material.dispose()
      }
    })
    sun.shadow.dispose()
    renderer.dispose()
  }
  return { draw, dispose, compile: () => renderer.compileAsync(scene, camera) }
}
