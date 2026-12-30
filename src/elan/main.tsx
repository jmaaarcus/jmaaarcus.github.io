import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, Check, Paperclip } from '@phosphor-icons/react'
import '@fontsource-variable/inter-tight'
import { BackHome } from '../../sites/lilypad/src/components/BackHome'
import { SiteFooter } from '../../sites/lilypad/src/components/SiteFooter'
import { Research, AssistantExample } from './Examples'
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
    <a className="pill" href="#research">Explore Élan <ArrowDown weight="bold" size={18}/></a>
}

// A chord and a strictly convex curve, with the midpoint shown on both.
function ConvexCurve() {
  return <svg viewBox="0 0 310 120" className="curve" role="img" aria-label="The midpoint of a chord lies above the graph of a strictly convex function.">
    <path d="M34 30 Q155 180 276 30 Z" fill="#dce9fb"/>
    <g fill="none" strokeWidth="2.5" strokeLinecap="round">
      <path d="M34 30H276" stroke="#c28a1a"/>
      <path d="M155 30V105" stroke="#77859b" strokeDasharray="3 5" strokeWidth="1.4"/>
      <path d="M23 15.74 Q155 194.26 287 15.74" stroke="#3466bb"/>
    </g>
    <g fill="#24395e">
      <circle cx="34" cy="30" r="4"/><circle cx="276" cy="30" r="4"/>
      <circle cx="155" cy="105" r="4"/><circle cx="155" cy="30" r="4" fill="#c28a1a"/>
    </g>
    <g fontSize="18" fontStyle="italic" fill="#293647">
      <text x="9" y="46">x</text><text x="293" y="46">y</text>
      <text x="155" y="19" textAnchor="middle">chord</text>
      <text x="233" y="98">f</text>
    </g>
  </svg>
}

const citations = {
  'APA 6': ['(Boyd & Vandenberghe, 2004)', <>Boyd, S., &amp; Vandenberghe, L. (2004). <i>Convex optimization.</i> Cambridge, England: Cambridge University Press.</>],
  'APA 7': ['(Boyd & Vandenberghe, 2004)', <>Boyd, S., &amp; Vandenberghe, L. (2004). <i>Convex optimization.</i> Cambridge University Press.</>],
  'MLA 9': ['(Boyd and Vandenberghe 67)', <>Boyd, Stephen, and Lieven Vandenberghe. <i>Convex Optimization.</i> Cambridge UP, 2004.</>],
  IEEE: ['[1]', <>[1] S. Boyd and L. Vandenberghe, <i>Convex Optimization</i>. Cambridge, UK: Cambridge University Press, 2004.</>],
}
type Style = keyof typeof citations
function Sample() {
  const [style, choose] = useState<Style>('APA 7')
  const [cite, ref] = citations[style]
  return <div className="example">
    <div className="essay-paper">
      <Paperclip size={47} className="clip" weight="regular" aria-hidden/>
      <div className="folio"><span>Convex analysis</span><span>07</span></div>
      <h2>A unique minimum?</h2>
      <ConvexCurve/>
      <div aria-live="polite" aria-atomic>
        <p>For a strictly convex function, the graph lies below the chord between any two distinct points, except at the endpoints <mark>{cite}</mark>.</p>
        <h3>{style === 'MLA 9' ? 'Works Cited' : 'References'}</h3>
        <div className="book">{ref}</div>
      </div>
    </div>
    <div className="choose-style" aria-label="Preview a citation style" role="group">
      {(Object.keys(citations) as Style[]).map(s => <button key={s} aria-pressed={style===s} onClick={()=>choose(s)}>
        {style===s && <Check size={14} weight="bold" aria-hidden/>}{s}</button>)}
    </div>
  </div>
}

function Elan() {
  return <>
    <main>
      <div className="sky">
        <header className="site-header wrap flex items-center justify-between"><BackHome/><nav className="site-nav flex items-center" aria-label="Élan"><a className="navlink" href="#research">Research</a><a className="navlink" href="#assistant">Assistant</a></nav></header>
        <section className="wrap introduction">
          <div className="product-copy">
            <div className="edition">Essay writing for Mac</div>
            <h1>Élan.</h1>
            <p className="product-tagline">Wait, which paper said that?</p>
            <p className="lede">Select a sentence in your essay, look for the research behind it, and cite the paper while the thought is still fresh.</p>
            <div className="hero-actions"><Download/></div>
          </div>
          <Sample/>
        </section>
      </div>
      <Research/>
      <AssistantExample/>
    </main>
    <SiteFooter/>
  </>
}
const root = createRoot(document.getElementById('root')!)
root.render(<Elan/>)
if (import.meta.hot) import.meta.hot.dispose(() => root.unmount())
