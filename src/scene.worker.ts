import { createRenderer, type SceneFrame } from './scene-renderer'
import type { SceneSetup } from './scene-surface'

// A browser may support canvas transfer without WebGL2 in workers.
self.postMessage(typeof OffscreenCanvas !== 'undefined' && typeof WebGL2RenderingContext !== 'undefined')
self.onmessage = async ({ data }: MessageEvent<SceneSetup>) => {
  const { canvas, model, ratio, port } = data
  try {
    // An evicted canvas can still acknowledge draws while remaining blank.
    canvas.addEventListener('webglcontextlost', () => port.postMessage(false))
    const renderer = createRenderer(canvas, model, ratio)
    await renderer.compile().catch(() => {})
    port.onmessage = ({ data: frame }: MessageEvent<SceneFrame | null>) => {
      if (!frame) {
        renderer.dispose()
        port.close()
        return
      }
      try {
        port.postMessage(renderer.draw(frame))
      } catch {
        port.postMessage(false)
      }
    }
  } catch {
    port.postMessage(false)
    port.close()
  }
}
