import { useEffect, useState, type MouseEvent } from 'react'
import { BookOpen, DownloadSimple, Plant } from '@phosphor-icons/react'
import { readingLink, readWriting, writings } from './writings'
import './essay.css'

type LinkClick = MouseEvent<HTMLAnchorElement>
const regular = (event: LinkClick) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

export function useReadingRoute() {
  const [reading, setReading] = useState(() => readWriting(location.hash))
  useEffect(() => {
    const sync = () => setReading(readWriting(location.hash))
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  function open(event: LinkClick) {
    if (!regular(event)) return
    const hash = event.currentTarget.hash
    event.preventDefault()
    history.pushState({ fromWritingList: true }, '', hash)
    setReading(readWriting(hash))
  }

  function close() {
    if (history.state?.fromWritingList) history.back()
    else {
      history.replaceState(null, '', '#bai-viet')
      setReading(null)
      requestAnimationFrame(() => {
        document.getElementById('bai-viet')?.scrollIntoView({ behavior: 'instant' })
      })
    }
  }

  function changePage(page: number) {
    if (!reading) return
    history.replaceState(history.state, '', readingLink(reading.writing, page))
    setReading({ ...reading, page })
  }

  return { reading, open, close, changePage }
}

export function WritingList({ open }: { open: (event: LinkClick) => void }) {
  return (
    <section id="bai-viet" className="writing-list" aria-labelledby="writing-heading">
      <div id="tieu-luan" className="wrap">
        <h2 id="writing-heading">Những gì mình viết</h2>
        {writings.map((item) => (
          <article key={item.slug} className="essay-layout" style={{ backgroundColor: item.color }}>
            <div className="essay-copy">
              <p className="essay-meta">
                <time dateTime={item.date}>{item.date.split('-').reverse().join('.')}</time> · PDF ·{' '}
                {item.pages} trang
              </p>
              <h3>
                <a className="writing-title" href={readingLink(item)} onClick={open}>
                  {item.title}
                </a>
              </h3>
              <p className="essay-intro">{item.intro}</p>
              <div className="essay-actions">
                <a className="pill" href={readingLink(item)} onClick={open}>
                  <BookOpen weight="bold" size={22} /> Đọc bài
                </a>
                <a
                  className="essay-download"
                  href={item.pdf}
                  download={'Anh-Quoc-' + item.slug + '.pdf'}
                >
                  <DownloadSimple weight="bold" size={21} /> Tải về
                </a>
              </div>
            </div>
            <a
              className="essay-preview"
              href={readingLink(item)}
              onClick={open}
              aria-label={'Đọc ' + item.shortTitle}
              tabIndex={-1}
            >
              <img src={item.preview[1]} alt="" loading="lazy" width={778} height={1100} />
              <img src={item.preview[0]} alt="" loading="lazy" width={778} height={1100} />
              <span className="essay-seal">
                <Plant weight="fill" aria-hidden="true" />
              </span>
            </a>
          </article>
        ))}
      </div>
    </section>
  )
}
