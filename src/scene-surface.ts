import type { Model, SceneFrame } from './scene-renderer'

export type SceneSetup = {
  canvas: OffscreenCanvas
  model: Model
  ratio: number
  port: MessagePort
}

// Share a single copy of Three.js and a single render thread across the landing page.
let shared: Promise<Worker | null> | undefined
function startWorker(): Promise<Worker | null> {
  return new Promise<Worker | null>((resolve) => {
    const worker = new Worker(new URL('./scene.worker.ts', import.meta.url), { type: 'module' })
    worker.onerror = () => {
      worker.terminate()
      shared = Promise.resolve(null)
      resolve(null)
    }
    worker.onmessage = ({ data }) => {
      if (!data) worker.terminate()
      resolve(data ? worker : null)
    }
  }).catch(() => null)
}

// Older browsers have to create WebGL resources on the UI thread. Leave
// room for a paint between downloading Three.js, building and compiling.
function yieldForPaint() {
  return new Promise<void>(resolve => {
    if (window.requestIdleCallback) window.requestIdleCallback(() => resolve(), { timeout: 50 })
    else requestAnimationFrame(() => window.setTimeout(resolve, 0))
  })
}

export async function openSurface(
  canvas: HTMLCanvasElement,
  model: Model,
  ready: () => void,
  failed: () => void,
) {
  const ratio = window.devicePixelRatio
  const transferable = model !== 'koala-folder' && typeof canvas.transferControlToOffscreen === 'function'
  const worker = transferable ? await (shared ??= startWorker()) : null
  let first = true
  function rendered() {
    if (!first) return
    first = false
    ready()
  }
  if (!worker) {
    const { createRenderer } = await import('./scene-renderer')
    await yieldForPaint()
    const local = createRenderer(canvas, model, ratio)
    await yieldForPaint()
    await local.compile().catch(() => {})
    return {
      draw(frame: SceneFrame) {
        local.draw(frame)
        rendered()
      },
      dispose: local.dispose,
    }
  }

  const surface = canvas.transferControlToOffscreen()
  const { port1: client, port2: port } = new MessageChannel()
  const setup: SceneSetup = { canvas: surface, model, ratio, port }
  worker.postMessage(setup, [surface, port])
  // Keep at most one pending pose. If loading the GPU takes several frames,
  // use the current scroll position instead of replaying stale movement.
  let busy = false
  let pending: SceneFrame | undefined
  function draw(frame: SceneFrame) {
    if (busy) pending = frame
    else {
      busy = true
      client.postMessage(frame)
    }
  }
  worker.addEventListener('error', failed)
  client.onmessage = ({ data }) => {
    if (!data) return failed()
    busy = false
    rendered()
    if (pending) {
      draw(pending)
      pending = undefined
    }
  }
  return {
    draw,
    dispose() {
      worker.removeEventListener('error', failed)
      client.postMessage(null)
      client.close()
    },
  }
}
