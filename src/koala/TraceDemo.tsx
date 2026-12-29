import { useState } from 'react'
import { ArrowCounterClockwise, CheckCircle, Fingerprint } from '@phosphor-icons/react'
import { orders } from './samples'

// Project a small surface onto the illustrated cover of the sample study guide.
function point(x: number, y: number) {
  const z = 56 * Math.exp(-0.058 * (x * x + y * y)) * Math.cos(y * 0.46)
  return [164 + (x - y) * 12, 101 + (x + y) * 5 - z]
}
const surface = Array.from({ length: 144 }, (_, i) => {
  const x = i % 12 - 6
  const y = Math.floor(i / 12) - 6
  const corners = [point(x, y), point(x + 1, y), point(x + 1, y + 1), point(x, y + 1)]
  return <polygon key={i} points={corners.map(p => p.join(',')).join(' ')} />
})

const cases = [
  {
    name: 'PDF',
    intro: 'You charge $12. This listing says $4. On page seven, you spot the same “calclulus” typo you swore you fixed. Which copy did they use?',
    matches: [orders[1]],
    result: `The file matches order #${orders[1].order}. Its Copy ID ends in ${orders[1].id}.`,
  },
  {
    name: 'Screenshot',
    intro: 'All you’ve got is a screenshot from the listing. Koala can look for marks in a PNG or JPEG, even when the seller only shows one exercise.',
    matches: [orders[2]],
    result: `The mark in this screenshot matches page 7 of the copy issued for order #${orders[2].order}.`,
  },
  {
    name: 'Mixed PDF',
    intro: 'They stitched the exercises from one copy to the answers from another. Page-level marks let you follow both sets of pages back to their sources.',
    matches: [orders[0], orders[1]],
    result: `Pages 1–8 match order #${orders[0].order}. Pages 9–12 came from order #${orders[1].order}.`,
  },
]

function SamplePDF({ example, traced }: { example: typeof cases[number]; traced: boolean }) {
  const image = example.name === 'Screenshot'
  const mixed = example.matches.length > 1
  return (
    <div className="paper-stage" aria-hidden>
      {mixed && <div className="second-paper"><span>Answer key</span></div>}
      <div className={image ? 'sample-paper sample-shot' : 'sample-paper'}>
        <div className="paper-heading">
          <span>MATH 202</span><span>{image ? 'Page 7' : 'Spring 2026'}</span>
        </div>
        {image ? (
          <>
            <strong>7. Integral calclulus</strong>
            <span>Find the family of antiderivatives.</span>
            <div className="formula">∫ (2x + 1) dx</div>
          </>
        ) : (
          <>
            <strong>Calculus II</strong>
            <span>{mixed ? 'Practice problems' : 'Final exam review'}</span>
            <svg viewBox="0 0 328 180" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" fill="var(--lilac)">
              {surface}
            </svg>
          </>
        )}
        <div className="paper-heading">
          {traced ? example.matches.map(item => <code key={item.id}>…{item.id}</code>) :
            <><span>Lecture notes</span><span>{image ? '07' : mixed ? '01 – 08' : '01 – 12'}</span></>}
        </div>
        {!image && <div className="sticker">$4</div>}
      </div>
      <div className="scan-line" />
    </div>
  )
}

export function TraceDemo() {
  const [example, choose] = useState(cases[0])
  const [traced, setTraced] = useState(false)
  return (
    <section id="trace" aria-labelledby="trace-title" className="wrap story trace-demo" data-traced={traced}>
      <div className="story-copy">
        <p className="eyebrow"><Fingerprint size={23} weight="bold" aria-hidden /> Sample trace</p>
        <h2 id="trace-title">Same typo.<br />Same page.</h2>
        <p className="lede">{example.intro}</p>
      </div>
      <div className="trace-visual">
        <div className="switches" role="group" aria-label="Choose a sample to trace">
          {cases.map(item => (
            <button key={item.name} type="button" aria-pressed={example === item}
                    onClick={() => { choose(item); setTraced(false) }}>
              {item.name}
            </button>
          ))}
        </div>
        <SamplePDF example={example} traced={traced} />
      </div>
      <div className="trace-results">
        <table className="orders" aria-label="Three sample orders">
          <thead>
            <tr><th scope="col">Order</th><th scope="col">Copy ID</th><th scope="col"><span className="sr-only">Result</span></th></tr>
          </thead>
          <tbody>
            {orders.map(item => {
              const matched = traced && example.matches.some(match => match.id === item.id)
              return (
                <tr key={item.id} className={matched ? 'matched' : undefined}>
                  <th scope="row">#{item.order}</th>
                  <td><code>…{item.id}</code></td>
                  <td>{matched && <CheckCircle weight="fill" size={21} aria-label="Match" />}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <button type="button" className="outline-link inline-flex items-center" onClick={() => setTraced(!traced)}>
          {traced ? <>Reset sample <ArrowCounterClockwise size={18} aria-hidden /></> :
            <>Trace sample {example.name === 'Screenshot' ? 'image' : 'PDF'} <Fingerprint size={18} aria-hidden /></>}
        </button>
        <p className="result" role="status">
          {traced ? <><strong>{example.result}</strong> A match tells you which copy surfaced. The file may have changed hands.</> :
            'Try any of the three samples. The orders are fictional, and you don’t need to upload a file.'}
        </p>
      </div>
      <aside className="report-note">
        <h3>Keep the receipts.</h3>
        <p>Save the listing URL with your trace report. It shows the matching Copy IDs and original pages when available.
          You decide whether to include recipient details. Koala can also draft a takedown request for you to review and send.</p>
      </aside>
    </section>
  )
}
