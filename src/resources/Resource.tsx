import { useState, type MouseEvent } from 'react'
import { BookOpen, CaretLeft, CaretRight, DiceFive, DownloadSimple, Exam, Graph, Triangle } from '@phosphor-icons/react'
import { readingLink } from '../../sites/lilypad/src/reader/reading'
import { resources } from '../essay/writings'
import './resource.css'

const size = 6
const icons = { Theory: BookOpen, Geometry: Triangle, Combinatorics: Graph, Probability: DiceFive, 'Mini tests': Exam }
const groups = ['All', ...new Set(resources.map((item) => item.group))]

export function Resource({ open }: { open: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  const [group, setGroup] = useState('All')
  const [page, setPage] = useState(0)
  const items = resources.filter((item) => group === 'All' || item.group === group)
  const total = Math.ceil(items.length / size)
  const start = page * size

  return (
    <section id="resource" aria-labelledby="resource-heading">
      <div className="resource-heading">
        <h2 id="resource-heading">Resource</h2>
        <div role="group" aria-label="Filter resources" className="resource-filters">
          {groups.map((name) => (
            <button key={name} aria-pressed={name === group} onClick={() => {
              setGroup(name)
              setPage(0)
            }}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="resource-shelf">
        {items.slice(start, start + size).map((item) => {
          const Symbol = icons[item.group as keyof typeof icons] ?? Exam
          const url = readingLink(item)
          return (
            <article key={item.slug} className="practice-set" style={{ backgroundColor: item.color }}>
              <Symbol className="set-symbol" size={30} weight="duotone" aria-hidden />
              <div>
                <h3 lang="vi"><a className="writing-title" href={url} onClick={open}>{item.title}</a></h3>
                <p>
                  {item.group === 'Theory' ? 'Theory' : <>{item.questions} {item.questions === 1 ? 'question' : 'questions'}</>}
                  {' · '}{item.pages} {item.pages === 1 ? 'page' : 'pages'}
                </p>
              </div>
              <a href={item.pdf} className="resource-download" download={item.title + '.pdf'} aria-label={'Download ' + item.title}>
                <DownloadSimple size={22} weight="bold" aria-hidden />
              </a>
            </article>
          )
        })}
      </div>
      <div className="resource-pages">
        <span aria-live="polite">{items.length ? (start + 1) + '–' + Math.min(start + size, items.length) + ' of ' + items.length : 'No resources available.'}</span>
        {total > 1 && (
          <div>
            <button aria-label="Previous resources" disabled={page === 0} onClick={() => setPage(page - 1)}><CaretLeft weight="bold" /></button>
            <span>{page + 1} / {total}</span>
            <button aria-label="Next resources" disabled={page + 1 >= total} onClick={() => setPage(page + 1)}><CaretRight weight="bold" /></button>
          </div>
        )}
      </div>
    </section>
  )
}
