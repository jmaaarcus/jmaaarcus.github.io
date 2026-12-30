import { useState } from 'react'
import { ArrowRight, Check, MagnifyingGlass, Paperclip, Quotes, Sparkle } from '@phosphor-icons/react'

const examples = [
  {
    select: 'Convex sets', intent: 'Concept', title: 'What makes a set of points convex?',
    detail: 'Look for a geometric definition. Try joining two points in a disk, then two points on a circle. Where does the segment go?',
    page: 23, passage: 'Pick any two points in the set. If every point on the segment joining them also belongs to the set, for every such pair, the set is convex.',
  },
  {
    select: 'The minimizer is unique', intent: 'Claim', title: 'When is the minimizer unique?',
    detail: 'Check the assumptions on the objective and the feasible set. Does the result also guarantee a solution exists?',
    page: 137, passage: '“If the objective is strictly convex, then the optimal set contains at most one point.”',
  },
]

export function Research() {
  const [index, pick] = useState(0)
  const [saved, pin] = useState([false, false])
  return <section id="research" className="wrap chapter">
    <div className="desc">
      <div className="small-heading"><MagnifyingGlass/> Research</div>
      <h2>One term or a whole argument?</h2>
      <p className="lede">A definition and a piece of evidence answer different questions. Choose a passage to see how the search changes.</p>
      <div className="passages" role="group" aria-label="Passages">
        {examples.map((item, i) => <button key={i} onClick={() => pick(i)} aria-pressed={i===index}><span>{item.select}</span><ArrowRight/></button>)}
      </div>
    </div>
    <div className="study mint" aria-live="polite">
      {examples.map((ex, i) => (
        <div className="slip" key={ex.intent} aria-hidden={i!==index} inert={i!==index}>
          <div className="kicker">{ex.intent}</div>
          <h3>{ex.title}</h3>
          <p>{ex.detail}</p>
          <div className="source-note">
            <strong><a href={'https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf#page=' + (ex.page + 14)} target="_blank" rel="noreferrer">Convex Optimization</a></strong>
            <span>Boyd &amp; Vandenberghe · 2004 · p. {ex.page}</span>
            <blockquote>{ex.passage}</blockquote>
            <button className="black-button" aria-pressed={saved[i]} onClick={()=>pin(prev=>prev.map((v,j)=>j===i?!v:v))}>
              {saved[i]?<Check/>:<Quotes/>}{saved[i]?'Passage pinned':'Pin passage'}
            </button>
          </div>
        </div>
      ))}
    </div>
  </section>
}

export function AssistantExample() {
  const [context, attach] = useState(false)
  return <section id="assistant" className="wrap chapter reverse">
    <div className="desc">
      <div className="small-heading"><Sparkle/> Assistant</div>
      <h2>Give it the passage you read.</h2>
      <p className="lede">A specific question is easier to answer with the evidence in view. Add the passage from the proof and compare the feedback.</p>
      <p className="lede">In Élan, you choose the context, model and reasoning effort. Review the text and the maximum credit cost before sending.</p>
    </div>
    <div className="study lilac">
      <div className="slip sample-chat">
        <strong className="kicker">Assistant</strong>
        <div className="prompt">Can I conclude that there is exactly one minimizer?</div>
        {context && <blockquote>{examples[1].passage} <br/>Boyd &amp; Vandenberghe, p. 137</blockquote>}
        <p aria-live="polite">{context?'“At most one” leaves room for zero. For example, exp(x) is strictly convex on ℝ and never reaches its infimum of zero. Write “If a minimizer exists, it is unique.”':'What assumptions do you have about the function and its domain? Look for a result that addresses both existence and uniqueness.'}</p>
        <button className="black-button" aria-pressed={context} onClick={()=>attach(!context)}><Paperclip/>{context?'Remove context':'Add context'}</button>
      </div>
    </div>
  </section>
}
