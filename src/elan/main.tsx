import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowUpRight, Check, Paperclip } from '@phosphor-icons/react'
import '@fontsource-variable/inter-tight'
import { BackHome } from '../../sites/lilypad/src/components/BackHome'
import { SiteFooter } from '../../sites/lilypad/src/components/SiteFooter'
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
    <a className="pill" href="#writing">Explore Élan <ArrowDown weight="bold" size={18}/></a>
}

// A tiny botanical plate drawn as paths, so its linework scales with the paper.
function Leaves() {
  return <svg viewBox="0 0 310 100" className="leaves" fill="none" stroke="currentColor" aria-hidden>
    {[-1,0,1].map((n,i) => <g key={n} transform={'translate('+(155+n*90)+' 89) rotate('+(n*17)+') scale('+(i===1?1:.8)+')'}>
      <path fill={['#d9e5b7','#acd19d','#d9e5b7'][i]} d="M0 -12Q-43 -29 0 -84Q42 -30 0 -12Z" />
      <path d="M0 6V-79" />
      {[0,1,2,3,4,5].map(j=><path key={j} transform={'translate(0 '+(-17-8*j)+')'} d={'M0 0q-10 -5 -'+(j>3?10:15)+' -15M0 -2q8 -4 '+(j>3?9:15)+' -14'}/>)}
    </g>)}
  </svg>
}

const citations = {
  'APA 7': ['(Park, 2025)', <>Park, M. (2025). <i>Notes from the canopy.</i> Fern Press.</>],
  'APA 6': ['(Park, 2025)', <>Park, M. (2025). <i>Notes from the canopy.</i> Portland, OR: Fern Press.</>],
  'MLA 9': ['(Park 42)', <>Park, Mina. <i>Notes from the Canopy.</i> Fern Press, 2025.</>],
  IEEE: ['[1]', <>[1] M. Park, <i>Notes from the Canopy</i>. Portland, OR, USA: Fern Press, 2025.</>],
}
type Style = keyof typeof citations
function Sample() {
  const [style, choose] = useState<Style>('APA 7')
  const [cite, ref] = citations[style]
  return <div className="example">
    <div className="leaves-paper">
      <Paperclip size={47} className="clip" weight="regular" aria-hidden/>
      <div className="folio"><span>Field notes</span><span>07</span></div>
      <h2>Under the canopy</h2>
      <Leaves/>
      <div aria-live="polite" aria-atomic>
        <p>In the second plot, patches of light moved across the forest floor as the wind picked up <mark>{cite}</mark>.</p>
        <h3>{style === 'MLA 9' ? 'Works Cited' : 'References'}</h3>
        <div className="book">{ref}</div>
      </div>
    </div>
    <div className="choose-style" aria-label="Preview a citation style" role="group">
      {(Object.keys(citations) as Style[]).map(s => <button key={s} aria-pressed={style===s} onClick={()=>choose(s)}>
        {style===s && <Check size={14} weight="bold" aria-hidden/>}{s}</button>)}
    </div>
    <p className="example-label">Try a style on this fictional source.</p>
  </div>
}

function Elan() {
  return <>
    <main>
      <div className="sky">
        <header className="site-header wrap flex items-center justify-between"><BackHome/><span>Élan for Mac</span></header>
        <section className="wrap introduction">
          <div className="product-copy">
            <h1>Élan.</h1>
            <p className="product-tagline">Wait, which paper said that?</p>
            <p className="lede">Select a sentence in your essay, look for the research behind it, and cite the paper while the thought is still fresh.</p>
            <div className="hero-actions"><Download/></div>
          </div>
          <Sample/>
        </section>
      </div>
      <section className="wrap process" id="writing">
        <h2>From a hunch to a footnote.</h2>
        <div className="steps">
          <article><span>01</span><h3>Find the paper.</h3><p>Highlight a term to explore a concept, or a claim to look for evidence. Research uses the subject of your draft to rank the results.</p></article>
          <article><span>02</span><h3>Check your sources.</h3><p>Read the original, save a passage with its page number, then preview a new citation style across your bibliography before applying it.</p></article>
          <article><span>03</span><h3>Read it on paper.</h3><p>Compile when you’re ready. Click a line in the PDF to open the right chapter in your LaTeX draft, or click the draft to find the printed line.</p></article>
        </div>
        <a className="navlink inline-flex items-center gap-2" href="https://github.com/jmaaarcus/elan-releases/releases">Mac releases <ArrowUpRight size={17} weight="bold"/></a>
      </section>
    </main>
    <SiteFooter/>
  </>
}
const root = createRoot(document.getElementById('root')!)
root.render(<Elan/>)
if (import.meta.hot) import.meta.hot.dispose(() => root.unmount())
