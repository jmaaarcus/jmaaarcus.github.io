import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowsOutSimple, X, MagnifyingGlassPlus, MagnifyingGlassMinus } from '@phosphor-icons/react'
import './tour.css'

type Product = 'yeet' | 'elan' | 'koala'
export type Step = {
  image: string
  label: string
  alt: string
  body: string
  tip: string
}

type Gallery = { index: number; length: number; choose: (next: number) => void }

export function Screenshot({ app, step, hero = false, gallery }: {
  app: Product, step: Step, hero?: boolean, gallery?: Gallery
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [zoom, setZoom] = useState(false)
  const src = '/tours/' + app + '/' + step.image + '.webp'
  function move(by: number) {
    if (!gallery) return
    setZoom(false)
    gallery.choose((gallery.index + by + gallery.length) % gallery.length)
  }
  return <>
    <button type="button" className="tour-shot" aria-label={'Enlarge screenshot. ' + step.alt}
      onClick={() => dialog.current?.showModal()}>
      <img src={src} width={1260} height={792} loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : 'auto'} alt={step.alt}/>
      <span><ArrowsOutSimple size={17} weight="bold"/></span>
    </button>
    <dialog ref={dialog} className="tour-viewer" aria-label={step.label} onClose={() => setZoom(false)}
      onKeyDown={event => {
        if (!gallery || zoom || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
        event.preventDefault()
        move(event.key === 'ArrowRight' ? 1 : -1)
      }}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      <div className="tour-viewer-bar">
        <span>{step.label}</span>
        <button type="button" aria-label={zoom ? 'Fit screenshot' : 'Zoom in'} onClick={() => setZoom(!zoom)}>
          {zoom ? <MagnifyingGlassMinus/> : <MagnifyingGlassPlus/>}
        </button>
        <button type="button" aria-label="Close screenshot" autoFocus onClick={() => dialog.current?.close()}><X/></button>
      </div>
      <div key={src} className="tour-viewer-image" data-zoom={zoom}>
        <img src={src} alt={step.alt} loading="lazy" onClick={() => setZoom(!zoom)}/>
      </div>
      {gallery && <div className="tour-viewer-nav">
        <button type="button" aria-label="Previous screenshot" onClick={() => move(-1)}><ArrowLeft/></button>
        <p aria-live="polite"><b>{gallery.index + 1} / {gallery.length}</b> {step.tip}</p>
        <button type="button" aria-label="Next screenshot" onClick={() => move(1)}><ArrowRight/></button>
      </div>}
    </dialog>
  </>
}

export function Tour({ app, subject, title, intro, steps, children }: {
  app: Product, subject: string, title: string, intro: string, steps: Step[], children: ReactNode
}) {
  useEffect(() => {
    // The browser may resolve the fragment before this React entry has mounted.
    if (location.hash && window.scrollY === 0)
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])
  const [active, choose] = useState(0)
  const step = steps[active]
  return <section id="tour" className={'wrap product-tour tour-' + app} aria-labelledby="tour-title">
    <header>
      <div><p className="eyebrow">{subject}</p><h2 id="tour-title">{title}</h2></div>
      <p className="lede">{intro}</p>
    </header>
    <div className="tour-layout">
      <div className="tour-steps" role="group" aria-label="Explore the workflow">
        {steps.map((item, index) =>
          <div key={item.image} className="tour-step">
            <button type="button" aria-pressed={index === active} aria-controls="tour-detail"
              onClick={() => choose(index)}>
              <span>{String(index + 1).padStart(2, '0')}</span>{item.label}
              <ArrowDown size={17} weight="bold" aria-hidden/>
            </button>
          </div>
        )}
      </div>
      <div className="tour-detail" id="tour-detail" aria-live="polite">
        <p>{step.body}</p><p>{step.tip}</p>
      </div>
      <figure className="tour-frame">
        <Screenshot app={app} step={step} gallery={{ index: active, length: steps.length, choose }}/>
      </figure>
    </div>
    <div className="tour-files">{children}</div>
  </section>
}
