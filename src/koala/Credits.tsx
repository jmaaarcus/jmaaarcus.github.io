import { useState, type ReactNode } from 'react'
import { Coins } from '@phosphor-icons/react'

// Public web rates. Match the app's decimal MB, per-copy rounding and CSV limit.
// The two-page worksheet is 99,334 bytes.
export const handoutMB = '0.099334'
export const protection = [
  { name: 'Standard', rate: 10, detail: 'One mark for the whole PDF. Use it to match a file to an order.' },
  { name: 'Per page', rate: 13, detail: 'Each page gets a distinct mark, so you can trace pages even after someone rearranges them.' },
  { name: 'Enhanced', rate: 15, detail: 'Stronger page marks for copies likely to turn up in compressed screenshots.' },
]
const packs = [
  [500, 9000],
  [1000, 17000],
  [2000, 32000],
  [5000, 70000],
]
const fmt = (n: number) => n.toLocaleString('en-US')

export function estimate(size: string, quantity: string, rate: number) {
  const mb = Number(size.trim().replace(',', '.'))
  const copies = Number(quantity.trim())
  const validSize = /^\d+(?:[.,]\d{0,6})?$/.test(size.trim()) && mb > 0 && mb <= 50
  const validCopies = /^\d+$/.test(quantity.trim()) && copies >= 1 && copies <= 1000
  const billed = Math.max(3, Math.ceil(mb))
  return {
    validSize, validCopies, billed,
    perCopy: billed * rate,
    total: validSize && validCopies ? billed * rate * copies : null,
  }
}

type Selection = { selected: number; onSelect: (index: number) => void }

function Calculator({ selected, onSelect }: Selection) {
  const [size, setSize] = useState(handoutMB)
  const [quantity, setQuantity] = useState('3')
  const level = protection[selected]
  const cost = estimate(size, quantity, level.rate)

  return (
    <div className="calculator">
      <h3>Estimate your batch</h3>
      <button type="button" className="navlink" onClick={() => { setSize(handoutMB); setQuantity('3') }}>
        Use the sample PDF and three orders
      </button>
      <div className="batch-fields">
        <label>
          PDF size (MB)
          <input type="text" inputMode="decimal" value={size} maxLength={10}
                 onChange={e => setSize(e.target.value)} aria-invalid={!cost.validSize}
                 aria-describedby={!cost.validSize ? 'size-error' : undefined} />
          {!cost.validSize && <small id="size-error">Enter a size above 0 and up to 50 MB.</small>}
        </label>
        <label>
          Copies
          <input type="text" inputMode="numeric" value={quantity} maxLength={6}
                 onChange={e => setQuantity(e.target.value)} aria-invalid={!cost.validCopies}
                 aria-describedby={!cost.validCopies ? 'copies-error' : undefined} />
          {!cost.validCopies && <small id="copies-error">Enter 1 to 1,000 whole copies.</small>}
        </label>
      </div>
      <fieldset>
        <legend>Protection</legend>
        {protection.map((item, index) => (
          <label key={item.name} className="level">
            <input type="radio" name="level" checked={level === item} onChange={() => onSelect(index)} />
            <span>{item.name}</span>
            <span>{item.rate} credits/MB</span>
          </label>
        ))}
      </fieldset>
      <p className="rate-note">{level.detail}</p>
      <output aria-live="polite" aria-atomic="true">
        {cost.total === null ? 'Check the fields above.' : (
          <>
            <span>{cost.billed} MB billed × {level.rate} credits/MB = {fmt(cost.perCopy)} credits per copy</span>
            <strong>{fmt(cost.total)} credits</strong>
          </>
        )}
      </output>
    </div>
  )
}

export function Credits({ children, ...selection }: Selection & { children: ReactNode }) {
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="wrap story pricing">
      <div>
        <p className="eyebrow"><Coins size={23} weight="bold" aria-hidden /> Pricing</p>
        <h2 id="pricing-title">Pay by the copy.</h2>
        <p className="lede">
          Verify your email when you sign up and get 120 credits. Koala charges
          when you issue a copy. Previews, traces, repeat downloads, and replacement
          links for the same copy are free.
        </p>
        <p className="supporting">
          Each copy rounds up to the next whole MB, with a 3 MB minimum.
          Top up when you need to. Credits never expire.
        </p>
        <table className="orders packs" aria-label="Koala credit packs in Vietnamese đồng">
          <thead><tr><th scope="col">Credits</th><th scope="col">Price (VND)</th></tr></thead>
          <tbody>{packs.map(([credits, price]) => (
            <tr key={credits}><th scope="row">{fmt(credits)}</th><td>{fmt(price)}</td></tr>
          ))}</tbody>
        </table>
        {children}
      </div>
      <Calculator {...selection}/>
    </section>
  )
}
