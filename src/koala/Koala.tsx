import { useEffect } from 'react'
import { ArrowDown, ArrowUpRight } from '@phosphor-icons/react'
import { Copies, Sharing } from './Delivery'
import { TraceDemo } from './TraceDemo'
import { Credits } from './Credits'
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
          <a className="navlink" href="#copies">Copies</a>
          <a className="navlink" href="#trace">Tracing</a>
          <a className="navlink" href="#sharing">Links</a>
          <a className="navlink" href="#pricing">Pricing</a>
          <a className="navlink hidden md:inline" href="/#projects">Projects</a>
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

export function Koala() {
  useEffect(() => {
    // The browser can resolve the fragment before React mounts the section.
    const hash = location.hash
    if (!hash || window.scrollY !== 0) return
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <>
      <a className="sr-only focus:not-sr-only" href="#trace">Skip to sample trace</a>
      <main>
        <Cover />
        <Copies />
        <TraceDemo />
        <Sharing />
        <Credits><OpenKoala /></Credits>
      </main>
      <SiteFooter />
    </>
  )
}
