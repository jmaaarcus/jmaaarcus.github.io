import { useEffect, useRef, useState } from 'react'
import { StarFour } from '@phosphor-icons/react'
import type { ScrollPose } from '../transition'

export function Mascot() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const el = canvas.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const detail = { canvas: el, progress: 0, zoom: 0 }
    const pose: ScrollPose = { focus: 0, arrival: 1, lastScroll: -Infinity, detail }
    const events = new AbortController()
    const { signal } = events
    let dispose: (() => void) | undefined

    function turn() {
      const progress = reduced.matches ? 0 : Math.min(1, window.scrollY / window.innerHeight)
      if (detail.zoom === progress) return
      detail.zoom = progress
      pose.lastScroll = performance.now()
    }

    import('../scene').then(async ({ mountScene }) => {
      if (signal.aborted) return
      turn()
      const scene = await mountScene(
        el, 'koala-folder', !reduced.matches, pose,
        () => setReady(true), () => setReady(false),
      )
      if (signal.aborted) return scene.dispose()
      turn()
      scene.play(!reduced.matches)
      dispose = scene.dispose
      window.addEventListener('scroll', turn, { passive: true, signal })
      window.addEventListener('resize', turn, { signal })
      reduced.addEventListener('change', () => {
        turn()
        scene.play(!reduced.matches)
      }, { signal })
    }).catch(() => {
      // Keep the illustrated mascot when WebGL is unavailable.
    })
    return () => {
      events.abort()
      dispose?.()
    }
  }, [])

  return (
    <div className="mascot">
      <StarFour className="spark spark-a" weight="fill" aria-hidden />
      <StarFour className="spark spark-b" weight="fill" aria-hidden />
      <StarFour className="spark spark-c" weight="fill" aria-hidden />
      {!ready && <img src="/koala/mascot.svg" width="400" height="400" alt="Koala holding a PDF folder" />}
      <canvas
        ref={canvas}
        role="img"
        aria-label="A 3D koala holding a PDF folder. Drag or use the arrow keys to rotate. Press Home to reset."
        tabIndex={ready ? 0 : -1}
        aria-hidden={!ready}
      />
    </div>
  )
}
