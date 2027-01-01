import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AppleLogo, WindowsLogo, ArrowDown, ArrowUpRight, FileCode, FilePdf } from '@phosphor-icons/react'
import '@fontsource-variable/inter-tight'
import { BackHome } from '../../sites/lilypad/src/components/BackHome'
import { SiteFooter } from '../../sites/lilypad/src/components/SiteFooter'
import './yeet.css'

const releases = 'https://github.com/jmaaarcus/yeet-releases/releases'
const currentVersion = '0.1.4'
const mac = (v: string, suffix: '.dmg' | '-mac.zip') => releases+'/download/v'+v+'/Yeet-'+v+suffix
const windows = (v: string) => releases+'/download/v'+v+'/Yeet-'+v+'-windows-x64-setup.exe'
function Download() {
  const [macLink, setMac] = useState(mac(currentVersion, '.dmg'))
  const [winVersion, setWindows] = useState(currentVersion)
  useEffect(() => {
    const abort = new AbortController()
    fetch('https://raw.githubusercontent.com/jmaaarcus/yeet-releases/main/latest.json', {
      signal: abort.signal, credentials: 'omit', cache: 'no-store',
    }).then(r => r.ok ? r.json() : null).then(data => {
      const v = data?.version
      // The Pages deployment can reach a visitor before the new feed reaches their CDN.
      if (typeof v === 'string' && /^\d+\.\d+\.\d+$/.test(v) &&
        v.localeCompare(currentVersion, 'en', { numeric: true }) > 0) {
        if (data.download === mac(v, '-mac.zip') || data.download === mac(v, '.dmg')) setMac(data.download)
        if (data.platforms?.['windows-x86_64']?.url === windows(v)) setWindows(v)
      }
    }).catch(() => {})
    return () => abort.abort()
  }, [])
  return <>
    <div className="hero-actions">
      <a href={macLink} className="pill" aria-label="Download Yeet for Mac"><AppleLogo weight="fill" size={20}/>Mac<ArrowDown weight="bold" size={17}/></a>
      <a href={windows(winVersion)} className="pill" aria-label="Download Yeet for Windows x64"><WindowsLogo weight="fill" size={19}/>Windows<ArrowDown weight="bold" size={17}/></a>
    </div>
    <p className="requirements">macOS 13+ (Apple silicon or Intel) · Windows 10/11 x64</p>
  </>
}

function Orbit() {
  return <svg className="orbit" viewBox="0 0 276 202" role="img" aria-label="An elliptical orbit around the Sun at one focus">
    <defs>
      <radialGradient id="sun" fx=".25" fy=".2"><stop stopColor="#ffe596"/><stop offset="1" stopColor="#ed8934"/></radialGradient>
      <linearGradient id="planet" x2=".45" y2="1"><stop stopColor="#92c8fa"/><stop offset="1" stopColor="#28509b"/></linearGradient>
    </defs>
    <g transform="rotate(-20 138 101)">
      <path d="M78 101 208.71 44.43A100 80 0 0 1 238 101Z" fill="#ffe9bd"/>
      <ellipse cx="138" cy="101" rx="100" ry="80" fill="none" stroke="#263c61" strokeWidth="1.7"/>
      <path d="M38 101H238M138 21V181" stroke="#8c949f" strokeDasharray="3 4"/>
      <path d="M78 101L208.71 44.43" stroke="#d97e30" strokeWidth="1.5"/>
      <circle cx="78" cy="101" r="12" fill="url(#sun)"/>
      <circle cx="208.71" cy="44.43" r="8" fill="url(#planet)"/>
    </g>
    <g fontFamily="Georgia,serif" fontSize="15" fill="#292a30">
      <text x="70" y="150">Sun</text><text x="195" y="34">Planet</text>
      <text x="114" y="69" fontStyle="italic">r</text>
    </g>
  </svg>
}
const samples = [
  { title: 'Figure', code: String.raw`\section{Orbits}
A planet follows an
elliptical path.

\begin{figure}[h]
  \centering
  \includegraphics
    [width=.9\linewidth]
    {orbit.pdf}
  \caption{One orbit.}
\end{figure}`,
    page: <><p>A planet follows an elliptical path.</p><Orbit/><div className="figure-label">Figure 1. One orbit.</div></> },
  { title: 'Equation', code: String.raw`\section{Orbits}
Kepler's third law
relates the period $T$
to the semi-major
axis $a$.

\[
  T^2 = \frac{4\pi^2}
  {GM}\,a^3
\]`,
    page: <><p>Kepler’s third law relates the period <i>T</i> to the semi-major axis <i>a</i>.</p>
      <div className="law"><i>T</i><sup>2</sup> = <span className="fraction"><span>4π<sup>2</sup></span><i>GM</i></span> <i>a</i><sup>3</sup></div></> },
  { title: 'Table', code: String.raw`\section{Orbits}
Orbital periods in
Earth days.

\begin{center}
  \begin{tabular}{lr}
  Planet & Days \\
  \hline
  Venus & 225 \\
  Earth & 365 \\
  Mars & 687 \\
  \end{tabular}
\end{center}`,
    page: <><p>Orbital periods in Earth days.</p><table><thead><tr><th>Planet</th><th>Days</th></tr></thead>
      <tbody>{[['Venus',225],['Earth',365],['Mars',687]].map(([planet,days])=><tr key={planet}><td>{planet}</td><td>{days}</td></tr>)}</tbody></table></> },
]

function Preview() {
  const [index,set] = useState(0)
  const example = samples[index]
  return <figure className="workspace" aria-label="LaTeX examples">
    <div className="editor-window">
      <div className="titlebar"><span aria-hidden="true"><i/><i/><i/></span>Orbits</div>
      <div className="panes">
        <div className="source"><div className="filename"><FileCode weight="bold"/>main.tex</div>
          <pre>{example.code.split('\n').map((line,i)=><div key={i}>
            <span aria-hidden="true">{i+1}</span>{line.split(/(\\[a-zA-Z]+|\\\[|\\\])/g).map((part,k)=>part.startsWith('\\')?<b key={k}>{part}</b>:part)}
          </div>)}</pre>
        </div>
        <div className="visual"><div className="filename"><FilePdf weight="bold"/>main.pdf</div>
          <article aria-live="polite"><h2>1　Orbits</h2>{example.page}<div className="folio">1</div></article>
        </div>
      </div>
    </div>
    <figcaption>{samples.map(({title},i)=><button type="button" key={title} aria-pressed={index===i} onClick={()=>set(i)}>{title}</button>)}</figcaption>
  </figure>
}

function Yeet() {
  return <>
    <main>
      <div className="apricot">
        <header className="site-header wrap flex items-center justify-between">
          <BackHome/>
          <nav className="site-nav flex items-center" aria-label="Yeet"><a className="navlink" href="#setup">Getting started</a><a className="navlink" href={releases}>Releases</a></nav>
        </header>
        <section className="wrap introduction">
          <div className="product-copy">
            <div className="edition">Free LaTeX editor for Mac and Windows</div>
            <h1>Yeet.</h1>
            <p className="product-tagline">One more equation, then I’m done.</p>
            <p className="lede">Write LaTeX on the left. Check a figure on the right. Choose Compile to see how it all fits on the page.</p>
            <Download/>
          </div>
          <Preview/>
        </section>
      </div>
      <section id="setup" className="wrap setup">
        <h2>From a folder to a PDF.</h2>
        <ol>
          <li><h3>Install Yeet</h3><p>On Mac, drag Yeet to Applications. On Windows, run the x64 installer. Yeet checks for updates automatically.</p></li>
          <li><h3>Set up LaTeX</h3><p>Install <a href="https://www.tug.org/mactex/">MacTeX <ArrowUpRight/></a> on Mac or <a href="https://tug.org/texlive/windows.html">TeX Live <ArrowUpRight/></a> with latexmk on Windows. Open Settings in Yeet to select your distribution and see which tools are available.</p></li>
          <li><h3>Open your project</h3><p>Choose Open Folder or start from a template with New Project. Use Outline to jump to a section and press <kbd>⌘ Return</kbd> on Mac or <kbd>Ctrl Enter</kbd> on Windows to compile.</p></li>
        </ol>
      </section>
    </main>
    <SiteFooter/>
  </>
}
const root = createRoot(document.getElementById('root')!)
root.render(<Yeet/>)
if(import.meta.hot) import.meta.hot.dispose(()=>root.unmount())
