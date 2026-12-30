import { useEffect, useState, type MouseEvent } from 'react'
import { BookOpen, DownloadSimple, Plant } from '@phosphor-icons/react'
import { readingLink, readWriting, writings } from './writings'
import './essay.css'

type LinkClick = MouseEvent<HTMLAnchorElement>
const paperTimeZone = 'Asia/Ho_Chi_Minh'
const paperDate = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: paperTimeZone,
})
const paperTime = new Intl.DateTimeFormat('en-US', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: paperTimeZone,
  timeZoneName: 'shortOffset',
})
const languageNames = new Intl.DisplayNames(['en-US'], { type: 'language' })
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
      history.replaceState(null, '', '#writing')
      setReading(null)
      requestAnimationFrame(() => {
        document.getElementById('writing')?.scrollIntoView({ behavior: 'instant' })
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
    <section id="writing" className="writing-list" aria-labelledby="writing-heading">
      <h2 id="writing-heading">Writings</h2>
      <div className="papers">
        {writings.map((item) => (
          <article key={item.slug} className="essay-layout" style={{ backgroundColor: item.color }}>
            <div className="essay-copy">
              <p className="essay-meta">
                <time dateTime={item.date}>Published {paperDate.format(new Date(item.date))}</time>
                {item.updatedAt && (
                  <time dateTime={item.updatedAt}>
                    <span>Updated {paperDate.format(new Date(item.updatedAt))}</span>{' '}
                    <span>at {paperTime.format(new Date(item.updatedAt))}</span>
                  </time>
                )}
                <span>PDF · {item.pages} pages · {languageNames.of(item.language)}</span>
              </p>
              <h3>
                <a className="writing-title" href={readingLink(item)} onClick={open}>
                  {item.title}
                </a>
              </h3>
              <p className="essay-intro">{item.intro}</p>
              <div className="essay-actions">
                <a className="pill" href={readingLink(item)} onClick={open}>
                  <BookOpen weight="bold" size={22} /> Read paper
                </a>
                <a
                  className="essay-download"
                  href={item.pdf}
                  download={'Anh-Quoc-' + item.slug + '.pdf'}
                >
                  <DownloadSimple weight="bold" size={21} /> Download
                </a>
              </div>
            </div>
            <a
              className="essay-preview"
              href={readingLink(item)}
              onClick={open}
              aria-label={'Read ' + item.shortTitle}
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
