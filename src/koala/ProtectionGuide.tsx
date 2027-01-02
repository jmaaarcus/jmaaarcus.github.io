import { SampleActions } from '../../sites/lilypad/src/reader/SampleLibrary'
import { handout } from '../../sites/lilypad/src/reader/samples'
import { useState } from 'react'
import { ArrowDown, FileMagnifyingGlass } from '@phosphor-icons/react'
import { Guide } from '../../sites/lilypad/src/components/ProductGuide'
import { protection, estimate, handoutMB } from './Credits'
import { orders } from './samples'

const contexts = [
  'Use this when you expect the entire PDF to circulate. The worksheet and answer key share one mark for each recipient. A whole-file match points to an order.',
  'Use this when pages might be split or rearranged. A mark on the answer key can identify its original page and order, even if the problem sheet came from a different copy.',
  'Use this when a page may travel as a compressed screenshot. Stronger page marks can help them survive. Cropping and heavy compression still affect what can be recovered.',
]
const modes = protection.map(({ name }, i) => ({ name, text: contexts[i] }))

export function ProtectionGuide({ selected, onSelect }: { selected: number; onSelect: (i: number) => void }) {
  const [page, turn] = useState(1)
  const cost = estimate(handoutMB, String(orders.length), protection[selected].rate)
  return <Guide app="koala" label="Choosing protection" icon={<FileMagnifyingGlass weight="bold"/>}
    title="What if only one page gets out?"
    intro="Compare the three options for the same two-page handout and three orders. Switch pages to see what a trace could identify."
    items={modes} selected={selected} onSelect={onSelect}
    action={<>
      <SampleActions item={handout} page={page} download={false}>Read {page === 1 ? 'problem' : 'answer key'}</SampleActions>
      <a href="#pricing" className="navlink">Adjust the batch estimate <ArrowDown weight="bold"/></a>
    </>}>
    <figure className="guide-sheet mark-preview">
      <div className="guide-byline"><span>Order #{orders[1].order}</span><span>Page {page} of 2</span></div>
      <div className="mark-page">
        <img src={'/tours/koala/nmr-' + page + '.png'} loading="lazy" alt={page === 1
          ? 'The spectrum and four line positions in the unmarked worksheet.'
          : 'The answer key showing how to calculate the coupling and chemical shift difference.'}/>
      </div>
      <div className="mark-controls" role="group" aria-label="Preview an unmarked page">
        {['Problem', 'Answer key'].map((name, i) =>
          <button type="button" key={name} aria-pressed={page === i + 1} onClick={() => turn(i + 1)}>{name}</button>)}
      </div>
      <figcaption aria-live="polite">
        <div className="guide-record"><span>{selected === 0 ? 'Entire document' : 'Page ' + page + (selected === 2 ? ' · Enhanced' : ' · Per page')}</span>
          <span>{cost.total} credits</span>
        </div>
        <p>Unmarked preview · {orders.length} copies × {cost.perCopy} credits</p>
      </figcaption>
    </figure>
  </Guide>
}
