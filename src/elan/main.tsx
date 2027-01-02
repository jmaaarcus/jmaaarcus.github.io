import { SampleLibrary } from '../../sites/lilypad/src/reader/SampleLibrary'
import { OtherApps, ProductLabel } from '../../sites/lilypad/src/components/ProductGuide'
import { Argument } from './Argument'
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown } from '@phosphor-icons/react'
import '@fontsource-variable/inter-tight'
import { BackHome } from '../../sites/lilypad/src/components/BackHome'
import { SiteFooter } from '../../sites/lilypad/src/components/SiteFooter'
import { Screenshot, Tour, type Step } from '../Tour'
import './elan.css'

const feed = 'https://raw.githubusercontent.com/jmaaarcus/elan-releases/main/latest.json'
function Download() {
  const [link, setLink] = useState('')
  useEffect(() => {
    const abort = new AbortController()
    fetch(feed, { signal: abort.signal, credentials: 'omit' })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (typeof data?.download !== 'string') return
        const url = new URL(data.download)
        if (url.origin === 'https://github.com' &&
          /^\/jmaaarcus\/elan-releases\/releases\/download\/v[\d.]+\/[\w.-]+\.dmg$/.test(url.pathname)) setLink(url.href)
      }).catch(() => {})
    return () => abort.abort()
  }, [])
  return link ? <a className="pill" href={link}>Download for Mac <ArrowDown weight="bold" size={18}/></a> :
    <a className="pill" href="#tour">Explore Élan <ArrowDown weight="bold" size={18}/></a>
}

const steps: Step[] = [
  {
    label: 'Outline', image: 'outline',
    alt: 'Élan shows the headings of a physics essay alongside the written draft.',
    body: 'The essay starts with a measured gap. The next section derives the splitting, then a worked example connects the equation to a synthetic spectrum.',
    tip: 'Use Outline to jump straight to the assumptions or move a section. Keep the question you want to answer in the writing plan.',
  },
  {
    label: 'Citations', image: 'citations',
    alt: 'The Citations panel with two fictional sources about energy splitting and finite linewidth.',
    body: 'Keep references beside the paragraph they support. Search your project by title or author and distinguish a note on the model from one on the measurement.',
    tip: 'Import the example BibTeX file below to try the workflow. Its two entries are fictional and intended for practice only.',
  },
  {
    label: 'Review', image: 'review',
    alt: 'Élan Review flags two unused references in the example project.',
    body: 'Both papers are in the project, but neither appears in the text. Review lists them separately, so you can decide whether to cite them or leave them out.',
    tip: 'Check the original passage before citing it. A matching title alone cannot establish the assumptions behind the equation.',
  },
  {
    label: 'Ask Élan', image: 'assistant',
    alt: 'An unsent question in Ask Élan about whether a measured energy gap determines the sign of the coupling.',
    body: 'Ask a narrow question. Can the gap tell us the sign of the coupling? The draft contains the square of g, so the same gap is compatible with either sign.',
    tip: 'Attach the relevant section, then preview the request. You can check the context and maximum credit cost before sending.',
  },
]

function Elan() {
  return <>
    <main id="top">
      <div className="sky">
        <header className="site-header wrap flex items-center justify-between"><BackHome/><nav className="site-nav flex items-center" aria-label="Élan"><a className="navlink" href="#tour">Tour</a><a className="navlink" href="#essay">Essay</a><a className="navlink" href="#research">Citations</a></nav></header>
        <section className="wrap introduction">
          <div className="product-copy">
            <ProductLabel app="elan"/>
            <h1>Élan.</h1>
            <p className="product-tagline">Wait, which paper said that?</p>
            <p className="lede">Select a sentence in your essay, look for the research behind it, and cite the paper while the thought is still fresh.</p>
            <div className="hero-actions"><Download/></div>
          </div>
          <Screenshot app="elan" step={steps[1]} hero/>
        </section>
      </div>
      <Tour app="elan" title="What does the gap tell us?" subject="Quantum physics · Avoided crossings" steps={steps}
        intro="Two energy levels approach, then separate. In a synthetic spectrum their closest spacing is 0.84 meV. Follow the argument from the model to a claim about the coupling.">
        <span>Practice files with synthetic measurements and fictional references.</span>
        <a href="/tours/elan/avoided-crossings.txt" download>Draft · TXT</a>
        <a href="/tours/elan/avoided-crossings.bib" download>Sources · BibTeX</a>
      </Tour>
      <Argument/>
      <section id="research" className="wrap evidence">
        <div><p className="eyebrow">From a claim to a citation</p>
          <h2>From the draft to the bibliography.</h2>
          <p className="lede">The sample starts with two unused sources. Work through one paragraph, then run Review again to see which references still need attention.</p>
        </div>
        <div className="evidence-steps">
          <h3>Import the library</h3>
          <p>Import the sample BibTeX file into Citations. Look up Vale for the two-level model and Linn for the limits of the measurement. Both entries are fictional.</p>
          <h3>Cite the right passage</h3>
          <p>Select the sentence about the gap at resonance and cite Vale. Keep the caveat about overlapping peaks in the last section, next to the reference to Linn.</p>
          <h3>Read the final version</h3>
          <p>Insert citations where the claims appear, choose a reference style, and check the bibliography. Export a Word document for edits or use Print to save a PDF.</p>
        </div>
      </section>
      <OtherApps current="elan"/>
    </main>
    <SiteFooter/>
  </>
}
const root = createRoot(document.getElementById('root')!)
root.render(<SampleLibrary app="elan"><Elan/></SampleLibrary>)
if (import.meta.hot) import.meta.hot.dispose(() => root.unmount())
