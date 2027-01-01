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
    <main>
      <div className="sky">
        <header className="site-header wrap flex items-center justify-between"><BackHome/><nav className="site-nav flex items-center" aria-label="Élan"><a className="navlink" href="#tour">Tour</a><a className="navlink" href="#research">Writing workflow</a></nav></header>
        <section className="wrap introduction">
          <div className="product-copy">
            <div className="edition">Essay writing for Mac</div>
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
      <section id="research" className="wrap evidence">
        <div><p className="eyebrow">From a claim to a citation</p>
          <h2>Which paper supports this sentence?</h2>
          <p className="lede">“The minimum gap is twice the magnitude of the coupling.” That sentence needs a model. The number you measured needs a different kind of evidence.</p>
        </div>
        <div className="evidence-steps">
          <h3>Start with the equation</h3>
          <p>Select the explanation of the two-level Hamiltonian. Look for a derivation that assumes constant coupling, then pin the passage and its page for later.</p>
          <h3>Keep the measurement separate</h3>
          <p>Bring the spectrum into the discussion alongside the derivation. For this example, halving the minimum gap gives |g| = 0.42 meV. Keep the caveat about overlapping peaks beside the estimate.</p>
          <h3>Read the final version</h3>
          <p>Insert citations where the claims appear, choose a reference style, and check the bibliography. Export a Word document for edits or use Print to save a PDF.</p>
        </div>
      </section>
    </main>
    <SiteFooter/>
  </>
}
const root = createRoot(document.getElementById('root')!)
root.render(<Elan/>)
if (import.meta.hot) import.meta.hot.dispose(() => root.unmount())
