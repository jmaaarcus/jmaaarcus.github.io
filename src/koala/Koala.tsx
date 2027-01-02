import { SampleActions } from '../../sites/lilypad/src/reader/SampleLibrary'
import { handout } from '../../sites/lilypad/src/reader/samples'
import { OtherApps, ProductLabel } from '../../sites/lilypad/src/components/ProductGuide'
import { ProtectionGuide } from './ProtectionGuide'
import { useState } from 'react'
import { ArrowDown, ArrowUpRight } from '@phosphor-icons/react'
import { Copies, Sharing } from './Delivery'
import { TraceDemo } from './TraceDemo'
import { Credits } from './Credits'
import { SiteFooter } from '../../sites/lilypad/src/components/SiteFooter'
import { BackHome } from '../../sites/lilypad/src/components/BackHome'
import { Mascot } from './Mascot'
import { Tour, type Step } from '../Tour'

const steps: Step[] = [
  {
    label: 'Select a PDF', image: 'sample',
    alt: 'Koala shows a two-page AB spin system worksheet, three levels of protection and the credit estimate.',
    body: 'Load the two-page workshop handout. The first page gives a synthetic proton spectrum. The second contains the answer key. Choose a mark for the whole file or give each page its own.',
    tip: 'Koala shows the cost before issuing copies. The sample balance is fictional. Loading this tour does not create an order.',
  },
  {
    label: 'Check the marks', image: 'preview',
    alt: 'Koala’s preview shows the marked version of the AB quartet and four labelled peaks.',
    body: 'Switch between the original and marked previews. Check the peak labels at −13, −3, 3 and 13 Hz. Thin lines and small superscripts are worth checking before distributing a spectroscopy worksheet.',
    tip: 'The preview lets you inspect a page at a time. Try the image compression options to see how fine print survives a screenshot.',
  },
  {
    label: 'Send a batch', image: 'batch',
    alt: 'The CSV import controls in Koala with the same spectroscopy PDF loaded.',
    body: 'Give each recipient a separate order code. Import one row per reader, then review the list and total. The sample CSV below contains three fictional orders.',
    tip: 'Keep the original PDF and the order list. If a page turns up later, those are the records you will want alongside a trace report.',
  },
  {
    label: 'Set link limits', image: 'links',
    alt: 'Viewing link settings for duration, devices, simultaneous sessions, passkey and verification.',
    body: 'For a time-limited revision session, choose a viewing link. Set its lifetime, the number of devices and how many sessions can be open at once.',
    tip: 'You can require a passkey or email verification. Revoking a link stops future access. It cannot erase screenshots someone already saved.',
  },
  {
    label: 'Trace a copy', image: 'trace',
    alt: 'Koala’s tracing workspace accepts a PDF, a screenshot or a video.',
    body: 'If the answer key resurfaces, open Truy vết and choose the file or image. A match can identify which issued copy the material came from.',
    tip: 'Check the matched pages against your order history. A copy can change hands, so a match alone cannot tell you who posted it.',
  },
]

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
        <BackHome />
        <nav className="site-nav flex items-center" aria-label="Main">
          <a className="navlink" href="#essay">Essay</a>
          <a className="navlink" href="#copies">Copies</a>
          <a className="navlink" href="#trace">Tracing</a>
          <a className="navlink" href="#sharing">Links</a>
          <a className="navlink" href="#pricing">Pricing</a>
        </nav>
      </header>
      <section className="wrap koala-hero" aria-labelledby="koala-title">
        <div className="product-copy">
          <ProductLabel app="koala"/>
          <h1 id="koala-title">Koala.</h1>
          <p className="product-tagline">Who shared the answer key?</p>
          <p className="lede">
            A student sends you a listing for your own answer key. Give every reader a marked copy, then use the Copy ID to see which order the page came from.
          </p>
          <div className="hero-actions">
            <OpenKoala />
            <a className="navlink inline-flex items-center gap-2" href="#tour">
              See how it works <ArrowDown size={18} weight="bold" aria-hidden />
            </a>
          </div>
        </div>
        <Mascot />
      </section>
    </div>
  )
}

export function Koala() {
  const [level, selectLevel] = useState(1)
  return (
    <>
      <a className="sr-only focus:not-sr-only" href="#trace">Skip to sample trace</a>
      <main id="top">
        <Cover />
        <Tour app="koala" subject="Chemistry · ¹H NMR spectroscopy" title="Four peaks. Three copies." steps={steps}
          intro="Prepare a problem set on a strongly coupled AB spin pair. Follow the same handout from the first preview to the point where a single page turns up elsewhere.">
          <span>Vietnamese interface · Synthetic spectrum and sample account</span>
          <SampleActions item={handout}>Read problem set and key</SampleActions>
        </Tour>
        <ProtectionGuide selected={level} onSelect={selectLevel}/>
        <Copies />
        <TraceDemo />
        <Sharing />
        <Credits selected={level} onSelect={selectLevel}><OpenKoala /></Credits>
        <OtherApps current="koala"/>
      </main>
      <SiteFooter />
    </>
  )
}
