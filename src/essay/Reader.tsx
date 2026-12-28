import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowLeft, ArrowRight, DownloadSimple, Minus, Plus } from '@phosphor-icons/react'
import { useBook } from './useBook'
import { readingLink, type Writing } from './writings'
import './reader.css'

type Props = {
  writing: Writing
  page: number
  changePage: (page: number) => void
  motion: boolean
  close: () => void
}
const zoomLevels = [1, 1.35, 1.8, 2.4, 3]

export function Reader({ writing, page, changePage, motion, close }: Props) {
  const root = useRef<HTMLElement>(null)
  const [level, setLevel] = useState(0)
  const zoom = zoomLevels[level]
  const { stage, canvas, count, first, last, layout, busy, text, problem, reload } = useBook(
    writing,
    page,
    zoom,
    motion,
  )
  const touch = useRef<{ x: number; y: number; left: number; top: number } | null>(null)

  useLayoutEffect(() => {
    const link = document.querySelector<HTMLAnchorElement>(
      '.writing-title[href="' + readingLink(writing) + '"]',
    )
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    root.current!.focus({ preventScroll: true })
    const title = document.title
    document.title = writing.shortTitle + ' · ' + title
    return () => {
      history.scrollRestoration = previous
      document.title = title
      if (link && !location.hash.startsWith('#bai-viet/')) {
        requestAnimationFrame(() => link.focus({ preventScroll: true }))
      }
    }
  }, [writing])

  function go(n: number) {
    if (!Number.isFinite(n)) return
    const next = Math.max(1, Math.min(count, Math.floor(n)))
    if (next !== page) changePage(next)
  }

  function step(delta: number) {
    if (delta < 0 && first > 1) go(first - 1)
    if (delta > 0 && last < count) go(last + 1)
  }

  function onKey(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      return
    }
    if (event.target instanceof HTMLInputElement || event.altKey || event.metaKey || event.ctrlKey)
      return
    if (event.key === 'ArrowRight' || event.key === 'PageDown') step(1)
    else if (event.key === 'ArrowLeft' || event.key === 'PageUp') step(-1)
    else if (event.key === 'Home') go(1)
    else if (event.key === 'End') go(count)
    else return
    event.preventDefault()
  }

  useEffect(() => {
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function begin(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || event.button !== 0) {
      touch.current = null
      return
    }
    const viewport = stage.current!
    touch.current = {
      x: event.clientX,
      y: event.clientY,
      left: viewport.scrollLeft,
      top: viewport.scrollTop,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function pan(event: PointerEvent<HTMLCanvasElement>) {
    const origin = touch.current
    if (!origin || level === 0 || event.pointerType !== 'mouse') return
    stage.current!.scrollTo(
      origin.left + origin.x - event.clientX,
      origin.top + origin.y - event.clientY,
    )
  }
  function end(event: PointerEvent<HTMLCanvasElement>) {
    const origin = touch.current
    touch.current = null
    if (!origin || level !== 0) return
    const dx = event.clientX - origin.x,
      dy = event.clientY - origin.y
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1)
    else if (Math.hypot(dx, dy) < 8) {
      const rect = event.currentTarget.getBoundingClientRect()
      const cover = first === 1 || (layout.paired && first === last)
      const forward = cover ? first === 1 : event.clientX > rect.left + rect.width / 2
      step(forward ? 1 : -1)
    }
  }

  return (
    <main
      className="reader"
      ref={root}
      tabIndex={-1}
      aria-label={'Đọc ' + writing.title}
      style={{ backgroundColor: writing.color }}
    >
      <div className="reader-top">
        <button className="reader-back" type="button" onClick={close} aria-label="Quay lại">
          <ArrowLeft weight="bold" size={21} />
          <span>Quay lại</span>
        </button>
        <strong>{writing.shortTitle}</strong>
        <div className="reader-tools">
          <button
            type="button"
            onClick={() => setLevel(level - 1)}
            disabled={!level}
            aria-label="Thu nhỏ"
          >
            <Minus weight="bold" />
          </button>
          <button
            className="zoom-reset"
            type="button"
            onClick={() => setLevel(0)}
            title="Vừa trang"
            aria-label="Vừa trang"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setLevel(level + 1)}
            disabled={level === zoomLevels.length - 1}
            aria-label="Phóng to"
          >
            <Plus weight="bold" />
          </button>
          <a
            href={writing.pdf}
            download={'Anh-Quoc-' + writing.slug + '.pdf'}
            aria-label="Tải PDF"
            title="Tải PDF"
          >
            <DownloadSimple weight="bold" size={22} />
          </a>
        </div>
      </div>
      <div className="reader-stage" ref={stage} aria-busy={!problem && busy}>
        {problem ? (
          <div role="alert" className="reader-message">
            <p>Không tải được bài viết.</p>
            <button type="button" onClick={reload}>
              Thử lại
            </button>
            <a href={writing.pdf} download>
              Tải PDF
            </a>
          </div>
        ) : (
          <>
            {!text && busy && (
              <p className="reader-loading" role="status">
                Đang mở bài viết…
              </p>
            )}
            <canvas
              ref={canvas}
              className={level ? 'zoomed' : ''}
              style={{ width: layout.width, height: layout.height }}
              onPointerDown={begin}
              onPointerMove={pan}
              onPointerUp={end}
              onPointerCancel={() => {
                touch.current = null
              }}
              aria-hidden="true"
            />
            <div className="sr-only">{text}</div>
          </>
        )}
      </div>
      <div className="reader-bottom">
        <button type="button" aria-label="Trang trước" disabled={first <= 1} onClick={() => step(-1)}>
          <ArrowLeft weight="bold" size={21} />
        </button>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const input = e.currentTarget.querySelector('input')!
            if (input.value) go(input.valueAsNumber)
            input.value = String(first)
            root.current?.focus({ preventScroll: true })
          }}
        >
          <span>Trang</span>
          <input
            key={first}
            type="number"
            aria-label="Đi đến trang"
            min={1}
            max={count}
            inputMode="numeric"
            defaultValue={first}
            onFocus={(e) => e.currentTarget.select()}
            onBlur={(e) => {
              e.currentTarget.value = String(first)
            }}
          />
          <span aria-live="polite" aria-atomic="true">
            <span className="sr-only">{first}</span>
            {last !== first && '– ' + last} / {count}
          </span>
        </form>
        <button type="button" aria-label="Trang sau" disabled={last >= count} onClick={() => step(1)}>
          <ArrowRight weight="bold" size={21} />
        </button>
      </div>
    </main>
  )
}
