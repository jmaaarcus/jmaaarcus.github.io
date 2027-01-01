import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AppleLogo, WindowsLogo, ArrowDown, ArrowUpRight } from '@phosphor-icons/react'
import '@fontsource-variable/inter-tight'
import { BackHome } from '../../sites/lilypad/src/components/BackHome'
import { SiteFooter } from '../../sites/lilypad/src/components/SiteFooter'
import './yeet.css'
import { Screenshot, Tour, type Step } from '../Tour'

const releases = 'https://github.com/jmaaarcus/yeet-releases/releases'
const currentVersion = '0.1.5'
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

const steps: Step[] = [
  {
    label: 'Source and PDF', image: 'split',
    alt: 'Yeet with the LaTeX source for a Dirichlet problem beside three disk eigenfunctions in the compiled PDF.',
    body: 'Open main.tex and compile once. The equation lives in the main file. The three colored disks come from modes.tex, which the figure includes with a single input command.',
    tip: 'Click a line to locate it in the PDF. Click a disk in the compiled figure to follow the SyncTeX map back to its source.',
  },
  {
    label: 'Project search', image: 'find',
    alt: 'The Find and Replace panel in Yeet highlights two matches for radial with project search enabled.',
    body: 'Search for “radial” and turn on ∞ to include every source file. Use Aa to match capitalization or the regular expression button to look for a pattern.',
    tip: 'Replace all changes your drafts first. Review the matches, then save. A blue dot marks each edited file.',
  },
  {
    label: 'TeX tools', image: 'settings',
    alt: 'Yeet Settings with the font controls, selected TeX Live directory and twelve typesetters.',
    body: 'Pick a font that makes subscripts easy to distinguish. If you have several TeX installations, choose the one you want Yeet to use for compilation and SyncTeX.',
    tip: 'A check means Yeet found the tool in that installation. If no distribution is available, select Unavailable for installation instructions.',
  },
]

function BuildGuide() {
  return <section className="wrap build-guide" aria-labelledby="build-heading">
    <div>
      <p className="eyebrow">Compilation</p>
      <h2 id="build-heading">One chapter or the whole project?</h2>
      <p className="lede">Keep a paper and its supplement in the same folder. Compile either one while the other runs. Each document keeps its own PDF and stopping one leaves the other running.</p>
    </div>
    <dl>
      <div><dt>Compile <kbd>⌘ Return</kbd></dt><dd>When you edit an included chapter, Yeet builds the parent document. Unchanged inputs can reuse the last successful PDF and SyncTeX map.</dd></div>
      <div><dt>Compile all <kbd>⇧ ⌘ Return</kbd></dt><dd>Build independent documents in parallel, up to four at a time. Included chapters stay with their parent. Use Stop all to clear the queue.</dd></div>
      <div><dt>Clean build <kbd>⌥ ⌘ Return</kbd></dt><dd>Skip the cache after installing fonts or packages, or to regenerate time-dependent content. If the build fails, the previous PDF stays on disk.</dd></div>
    </dl>
    <p className="key-note">On Windows, use Ctrl for ⌘ and Alt for ⌥. You can also Shift-click Compile for the whole project.</p>
  </section>
}

function Yeet() {
  return <>
    <main>
      <div className="apricot">
        <header className="site-header wrap flex items-center justify-between">
          <BackHome/>
          <nav className="site-nav flex items-center" aria-label="Yeet"><a className="navlink" href="#tour">Tour</a><a className="navlink" href="#setup">Setup</a><a className="navlink" href={releases}>Releases</a></nav>
        </header>
        <section className="wrap introduction">
          <div className="product-copy">
            <div className="edition">Free LaTeX editor for Mac and Windows</div>
            <h1>Yeet.</h1>
            <p className="product-tagline">One more equation, then I’m done.</p>
            <p className="lede">Write LaTeX on the left. Check a figure on the right. Choose Compile to see how it all fits on the page.</p>
            <Download/>
          </div>
          <Screenshot app="yeet" step={steps[0]} hero/>
        </section>
      </div>
      <Tour app="yeet" title="Where do the nodal lines fall?" subject="Mathematics · Dirichlet eigenfunctions" steps={steps}
        intro="Follow a LaTeX project from the radial Bessel equation to its plot. In the last disk, two diameters and one circle divide the eigenfunction into eight regions.">
        <span>Try the example with pdfLaTeX and TikZ.</span>
        <a href="/tours/yeet/disk-spectrum.zip" download>Source files · ZIP</a>
        <a href="/tours/yeet/disk-spectrum.pdf" target="_blank" rel="noreferrer">Compiled PDF</a>
      </Tour>
      <BuildGuide/>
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
