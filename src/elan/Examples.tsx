import { useState } from 'react'
import { ArrowRight, Check, MagnifyingGlass, Paperclip, Quotes, Sparkle } from '@phosphor-icons/react'

const examples = [
  { select: 'Canopy gaps', intent: 'Concept', title: 'What counts as a canopy gap?', detail: 'Look for definitions, review papers and different ways to measure a break in the canopy.', source: 'Notes from the Canopy', author: 'M. Park · 2025', page: '14', quote: 'We marked an opening only where the crowns of adjacent trees no longer overlapped.' },
  { select: 'Light varies across a single plot', intent: 'Claim', title: 'Where’s the evidence?', detail: 'Look for field measurements in forest ecology. Start with the methods and check how many plots were sampled.', source: 'Sunlight at Ground Level', author: 'R. Soto · 2024', page: '28', quote: 'Readings from the eastern edge of plot two were consistently higher than those from the centre.' },
]

export function Research() {
  const [index, pick] = useState(0)
  const [saved, pin] = useState([false, false])
  const ex = examples[index]
  return <section id="research" className="wrap chapter">
    <div className="desc">
      <div className="small-heading"><MagnifyingGlass/> Research</div>
      <h2>One term or a whole argument?</h2>
      <p className="lede">A definition and a piece of evidence answer different questions. Choose a passage to see how the search changes.</p>
      <div className="passages" role="group" aria-label="Sample passages">
        {examples.map((item, i) => <button key={i} onClick={() => pick(i)} aria-pressed={i===index}><span>{item.select}</span><ArrowRight/></button>)}
      </div>
    </div>
    <div className="study mint">
      <div className="slip" aria-live="polite">
        <div className="kicker">{ex.intent} · Forest ecology</div>
        <h3>{ex.title}</h3>
        <p>{ex.detail}</p>
        <div className="source-note"><strong>{ex.source}</strong><span>{ex.author} · p. {ex.page}</span>
          <blockquote>“{ex.quote}”</blockquote>
          <button className="black-button" aria-pressed={saved[index]} onClick={()=>pin(saved.map((v,i)=>i===index?!v:v))}>{saved[index]?<Check/>:<Quotes/>}{saved[index]?'Passage pinned':'Pin passage'}</button>
        </div>
      </div>
      <small>Illustration with fictional sources</small>
    </div>
  </section>
}

export function AssistantExample() {
  const [context, attach] = useState(false)
  return <section id="assistant" className="wrap chapter reverse">
    <div className="desc">
      <div className="small-heading"><Sparkle/> Assistant</div>
      <h2>Give it the passage you read.</h2>
      <p className="lede">A specific question is easier to answer with the evidence in view. Add a quote to this example and compare the feedback.</p>
      <p className="lede">In Élan, you choose the context, model and reasoning effort. Review the text and the maximum credit cost before sending.</p>
    </div>
    <div className="study lilac">
      <div className="slip sample-chat">
        <strong className="kicker">Assistant</strong>
        <div className="prompt">Can I say the whole forest got more light?</div>
        {context && <blockquote>“{examples[1].quote}” <br/>Soto, p. 28</blockquote>}
        <p aria-live="polite">{context?'The passage compares the edge and centre of one plot. It says nothing about the forest as a whole or a change over time. Try “In plot two, the eastern edge received more light than the centre.”':'What did the study measure? Check whether the authors compared light levels across the forest or just within a few plots.'}</p>
        <button className="black-button" aria-pressed={context} onClick={()=>attach(!context)}><Paperclip/>{context?'Remove quote':'Add context'}</button>
      </div>
      <small>Sample replies · No AI request</small>
    </div>
  </section>
}
