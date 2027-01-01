import { useRef, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowsOutSimple, X, MagnifyingGlassPlus, MagnifyingGlassMinus } from '@phosphor-icons/react'
import './tour.css'

type Product = 'yeet' | 'elan' | 'koala'
export type Step = {
  image: string
  label: string
  alt: string
  body: string
  tip: string
}

export function Screenshot({ app, step, hero = false }: { app: Product, step: Step, hero?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [zoom, setZoom] = useState(false)
  const src = '/tours/' + app + '/' + step.image + '.webp'
  return <>
    <button type="button" className="tour-shot" aria-label={'Enlarge screenshot. ' + step.alt}
      onClick={() => dialog.current?.showModal()}>
      <img src={src} width={1260} height={792} loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : 'auto'} alt={step.alt}/>
      <span><ArrowsOutSimple size={17} weight="bold"/></span>
    </button>
    <dialog ref={dialog} className="tour-viewer" aria-label={step.label} onClose={() => setZoom(false)}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      <div className="tour-viewer-bar">
        <span>{step.label}</span>
        <button type="button" aria-label={zoom ? 'Fit screenshot' : 'Zoom in'} onClick={() => setZoom(!zoom)}>
          {zoom ? <MagnifyingGlassMinus/> : <MagnifyingGlassPlus/>}
        </button>
        <button type="button" aria-label="Close screenshot" autoFocus onClick={() => dialog.current?.close()}><X/></button>
      </div>
      <div className="tour-viewer-image" data-zoom={zoom}>
        <img src={src} alt={step.alt} loading="lazy" onClick={() => setZoom(!zoom)}/>
      </div>
    </dialog>
  </>
}

export function Tour({ app, subject, title, intro, steps, children }: {
  app: Product, subject: string, title: string, intro: string, steps: Step[], children: ReactNode
}) {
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
        <Screenshot app={app} step={step}/>
      </figure>
    </div>
    <div className="tour-files">{children}</div>
  </section>
}
