import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf.mjs'
import worker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
import type { RenderTask } from 'pdfjs-dist'
import type { Sheet } from './book'

GlobalWorkerOptions.workerSrc = worker

export function openPdf(url: string) {
  const task = getDocument({ url, useWasm: false })
  const cache = new Map<string, Promise<Sheet>>()
  const running = new Set<RenderTask>()
  let closed = false

  const ready = task.promise.then(async (pdf) => {
    const first = await pdf.getPage(1)
    const size = first.getViewport({ scale: 1 })
    return { count: pdf.numPages, aspect: size.width / size.height }
  })

  async function render(number: number, pixels: number) {
    const pdf = await task.promise
    const page = await pdf.getPage(number)
    if (closed) throw new Error('Reader closed')
    const base = page.getViewport({ scale: 1 })
    const viewport = page.getViewport({ scale: pixels / base.width })
    const image = document.createElement('canvas')
    image.width = pixels
    image.height = Math.round(viewport.height)
    const painting = page.render({ canvas: image, viewport })
    running.add(painting)
    try {
      await painting.promise
      const text = (await page.getTextContent()).items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ')
      return { image, text }
    } finally {
      running.delete(painting)
      page.cleanup()
    }
  }

  function sheet(number: number, pixels: number) {
    const key = number + ':' + pixels
    const hit = cache.get(key)
    if (hit) cache.delete(key)
    const value =
      hit ??
      render(number, pixels).catch((error) => {
        cache.delete(key)
        throw error
      })
    cache.set(key, value)
    const limit = pixels > 1500 ? 2 : 4
    while (cache.size > limit) cache.delete(cache.keys().next().value!)
    return value
  }

  return {
    ready,
    sheet,
    destroy() {
      closed = true
      running.forEach((job) => job.cancel())
      cache.clear()
      void task.destroy()
    },
  }
}
export type Source = ReturnType<typeof openPdf>
