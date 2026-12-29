import { useState } from 'react'
import {
  ArrowDown, ArrowUpRight, ArrowCounterClockwise, CheckCircle, Fingerprint, LinkBreak,
} from '@phosphor-icons/react'
import { SiteFooter } from '../../sites/lilypad/src/components/SiteFooter'
import { profile } from '../portfolio'
import { Mascot } from './Mascot'

const appURL = 'https://koala-docs.24110231-1b5.workers.dev/'

function OpenKoala() {
  return (
    <a className="pill" href={appURL} target="_blank" rel="noreferrer">
      Open Koala <ArrowUpRight size={21} weight="bold" aria-hidden />
    </a>
  )
}

function Cover() {
  return (
    <div className="koala-cover">
      <header className="site-header wrap flex items-center justify-between">
        <a className="brand flex items-center" href="/#projects/koala" aria-label="jmaaarcus, back to the Koala project">
          <img src="/icon.svg" width={39} height={39} alt="" />
          {profile.handle}
        </a>
        <nav className="site-nav flex items-center" aria-label="Main">
          <a className="navlink" href="#trace">Tracing</a>
          <a className="navlink" href="#sharing">Sharing</a>
          <a className="navlink" href="/#projects">Projects</a>
        </nav>
      </header>
      <section className="wrap koala-hero" aria-labelledby="koala-title">
        <div className="hero-copy">
          <h1 id="koala-title">Koala.</h1>
          <p className="tagline">A discount on my own damn PDF?</p>
          <p className="lede">
            Some asshole bought your study guide, put it back up for sale, and
            had the nerve to send you a promo code. Koala gives every copy a
            hidden ID so you can trace the bootleg back to the original order.
          </p>
          <div className="hero-actions">
            <OpenKoala />
            <a className="navlink inline-flex items-center gap-2" href="#trace">
              Try a sample <ArrowDown size={18} weight="bold" aria-hidden />
            </a>
          </div>
        </div>
        <Mascot />
      </section>
    </div>
  )
}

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

function SamplePDF({ traced }: { traced: boolean }) {
  return (
    <div className="paper-stage" aria-hidden>
      <div className="sample-paper">
        <div className="paper-heading"><span>MATH 202</span><span>Spring 2026</span></div>
        <strong>Calculus II</strong>
        <span>Final exam review</span>
        <svg viewBox="0 0 328 180" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" fill="var(--lilac)">
          {surface}
        </svg>
        <div className="paper-heading">
          {traced ? <><span>Copy ID</span><code>…{sample.id}</code></> :
            <><span>Lecture notes</span><span>01 – 12</span></>}
        </div>
        <div className="sticker">$4</div>
      </div>
      <div className="scan-line" />
    </div>
  )
}

const orders = [
  { order: '1047', id: '62a3fc98' },
  { order: '1048', id: 'f491b620' },
  { order: '1049', id: '38a2ea76' },
]
const sample = orders[1]

function TraceDemo() {
  const [traced, setTraced] = useState(false)
  return (
    <section id="trace" aria-labelledby="trace-title" className="wrap story trace-demo" data-traced={traced}>
      <SamplePDF traced={traced} />
      <div className="story-copy">
        <p className="eyebrow"><Fingerprint size={23} weight="bold" aria-hidden /> Sample trace</p>
        <h2 id="trace-title">Same typo.<br />Same page.</h2>
        <p className="lede">
          You charge $12. This listing says $4. On page seven, you spot the
          same “calclulus” typo you swore you fixed. Which copy did they use?
        </p>
        <table className="orders" aria-label="Three sample orders">
          <thead>
            <tr><th scope="col">Order</th><th scope="col">Copy ID</th><th scope="col"><span className="sr-only">Result</span></th></tr>
          </thead>
          <tbody>
            {orders.map(item => {
              const matched = traced && sample.id === item.id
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
            <>Trace sample PDF <Fingerprint size={18} aria-hidden /></>}
        </button>
        <p className="result" role="status">
          {traced
            ? <>Copy ID …{sample.id} matches order <strong>#{sample.order}</strong>. In Koala, you can download a trace report and draft a takedown request.</>
            : 'This demo uses sample orders. In Koala, you can check a PDF or a screenshot from the listing.'}
        </p>
      </div>
    </section>
  )
}

function Sharing() {
  return (
    <section id="sharing" aria-labelledby="sharing-title" className="wrap story sharing">
      <div>
        <p className="eyebrow"><LinkBreak size={23} weight="bold" aria-hidden /> Viewing links</p>
        <h2 id="sharing-title">That link in the group chat? <em>Dead.</em></h2>
      </div>
      <div className="story-copy">
        <p className="lede">
          Give each buyer a separate viewing link. If one ends up in the class
          chat, revoke it right from the trace results. Everyone else keeps reading.
        </p>
        <OpenKoala />
      </div>
    </section>
  )
}

export function Koala() {
  return (
    <>
      <a className="sr-only focus:not-sr-only" href="#trace">Skip to sample trace</a>
      <main>
        <Cover />
        <TraceDemo />
        <Sharing />
      </main>
      <SiteFooter />
    </>
  )
}
