import { useState } from 'react'
import { ChartLine, DownloadSimple } from '@phosphor-icons/react'
import { Guide } from '../../sites/lilypad/src/components/ProductGuide'

const claims = [
  { name: 'Observation', title: 'What the spectrum shows',
    claim: 'The smallest separation in this sample is 0.84 meV.',
    text: 'Give the reader a way to check the number. Download the synthetic values, look at the row where detuning is zero, and compare the two energy columns. This sentence needs the data.' },
  { name: 'Model', title: 'What the equation assumes',
    claim: 'At resonance, the two-level model gives a gap of 2|g|.',
    text: 'In Citations, find the reference that defines the model. Check that its coupling is constant. Keep that derivation beside this sentence so the reader knows how you interpreted the gap.' },
  { name: 'Conclusion', title: 'How far the claim goes',
    claim: 'The coupling has magnitude 0.42 meV. Its sign remains undetermined.',
    text: 'Select this paragraph in Élan and ask what the data leave open. Both signs of g give the same curve. Keep the qualification when you edit the final sentence.' },
]

const coupling = 0.42
function energy(detuning: number) {
  return Math.hypot(detuning / 2, coupling)
}
const rows = Array.from({ length: 81 }, (_, index) => {
  const d = (index - 40) / 20
  return { d, e: energy(d) }
})
const csv = ['detuning_meV,lower_meV,upper_meV,gap_meV',
  ...rows.map(({ d, e }) => [d, -e, e, 2 * e].map(n => n.toFixed(6)).join(','))].join('\r\n')
const x = (d: number) => 235 + 98 * d
const y = (e: number) => 127 - 91 * e

export function Argument() {
  const [active, select] = useState(0)
  const [detuning, setDetuning] = useState(0)
  const e = energy(detuning)
  return <Guide app="elan" label="Writing with evidence" icon={<ChartLine weight="bold"/>}
    title="One graph, three claims."
    intro="Move the detuning slider, then follow the argument from an observed gap to a statement about the coupling."
    items={claims} selected={active} onSelect={i => { select(i); setDetuning(0) }}
    action={<a className="navlink" download="avoided-crossing.csv" href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)}>
      Synthetic data · CSV <DownloadSimple weight="bold"/></a>}>
    <figure className="guide-sheet energy-figure">
      <div className="guide-byline"><span>Energy (meV)</span><span>Gap {(e * 2).toFixed(2)} meV</span></div>
      <svg viewBox="0 0 456 252" role="img" aria-label="Two energy levels curve away from one another. Their minimum separation is 0.84 meV at zero detuning.">
        {[-1, 0, 1].map(n => <g key={n}>
          <path d={`M39 ${y(n)} H431`} stroke="#dbddd8" strokeDasharray={n ? '3 4' : undefined}/>
          <text x="26" y={y(n)+6} textAnchor="end">{n}</text>
        </g>)}
        {active === 1 && [-1,1].map(sign =>
          <path key={sign} d={`M39 ${y(sign)} L431 ${y(-sign)}`} stroke="#767e8d" strokeWidth="2" strokeDasharray="5 6"/>)}
        {[-1, 1].map(sign => <polyline key={sign}
          points={rows.map(row => x(row.d) + ',' + y(sign * row.e)).join(' ')}
          stroke={sign === 1 ? '#2468be' : '#a34429'} strokeWidth="3.4" fill="none"/>)}
        <path d={`M${x(detuning)} ${y(e)} V${y(-e)}`} stroke="#191912" strokeWidth="2"/>
        {[-1,1].map(sign => <circle key={sign} cx={x(detuning)} cy={y(e * sign)} r="6" stroke="white" strokeWidth="2"/>)}
        <text x={x(detuning) + (detuning > .9 ? -10 : 10)} y="119" textAnchor={detuning > .9 ? 'end' : 'start'}>
          {(2 * e).toFixed(2)}
        </text>
        {[-2,-1,0,1,2].map(n => <text key={n} x={x(n)} y="248" textAnchor="middle">{n}</text>)}
      </svg>
      <input type="range" min="-2" max="2" step="0.05" value={detuning} aria-label="Detuning in meV"
        aria-valuetext={detuning.toFixed(2) + ' meV, gap ' + (2 * e).toFixed(2) + ' meV'}
        onChange={event => setDetuning(event.target.valueAsNumber)}/>
      <div className="energy-value"><span>Detuning {detuning.toFixed(2)} meV</span>
        <button type="button" onClick={() => setDetuning(0)}>Reset to zero</button></div>
      <figcaption aria-live="polite"><strong>{claims[active].title}</strong>
        <p>{claims[active].claim}</p>
      </figcaption>
    </figure>
  </Guide>
}
