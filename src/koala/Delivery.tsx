import { useState } from 'react'
import {
  ArrowDown, ArrowCounterClockwise, DownloadSimple, Files, LinkBreak, LinkSimple,
  LockSimple, Pause, Play, FilePdf, X,
} from '@phosphor-icons/react'
import { orders } from './samples'

const csv = ['recipient', ...orders.map(item => item.order), ''].join('\r\n')

export function Copies() {
  const [selected, select] = useState(0)
  return (
    <section className="wrap story copies" id="copies" aria-labelledby="copies-title">
      <div>
        <p className="eyebrow"><Files size={23} weight="bold" aria-hidden /> Issuing copies</p>
        <h2 id="copies-title">One PDF.<br />A whole class.</h2>
        <p className="lede">
          Somehow everyone needs your notes the night before the final. Start
          with one PDF, preview the hidden marks, then pair each copy with an
          order number. The spectra look the same. Each copy has its own ID.
        </p>
        <p className="supporting">
          For a big drop, import up to 1,000 recipient codes from a CSV.
          Download the copies in a ZIP, or add email addresses and let Koala
          send each reader their own viewing link.
        </p>
        <a className="navlink inline-flex items-center gap-2" download="koala-orders.csv"
           href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)}>
          Download sample CSV <DownloadSimple size={18} weight="bold" aria-hidden />
        </a>
      </div>
      <div className="dispatch">
        <div className="ticket-stack" aria-hidden>
          {orders.map(({ order, id }, index) => (
            <div key={id} className="ticket" data-layer={(index - selected + orders.length) % orders.length}>
              <div className="ticket-top">
                <FilePdf size="1.5em" weight="duotone" />
                <span>Order #{order}</span>
              </div>
              <strong>¹H NMR</strong>
              <span>Final exam review</span>
              <div className="perforation" />
              <div className="ticket-id"><span>Copy ID</span><code>…{id}</code></div>
              <div className="barcode" />
            </div>
          ))}
        </div>
        <div className="switches" role="group" aria-label="Select a sample order">
          {orders.map(({order}, index) => (
            <button key={order} type="button" aria-pressed={selected === index}
                    onClick={() => select(index)}>#{order}</button>
          ))}
        </div>
        <p className="sr-only" role="status">
          Sample order #{orders[selected].order} has Copy ID ending in {orders[selected].id}.
        </p>
      </div>
    </section>
  )
}

type Access = 'Active' | 'Paused' | 'Revoked'

function LinkDemo() {
  const [access, setAccess] = useState<Access>('Active')
  const [version, setVersion] = useState(1)
  const active = access === 'Active'
  const revoked = access === 'Revoked'
  return (
    <div className="link-demo" data-access={access}>
      <div className="link-paper">
        <p className="eyebrow"><LinkSimple size={21} weight="bold" aria-hidden /> Illustrated link</p>
        <h3>¹H NMR</h3>
        <p>Order #{orders[1].order} · Link {version}</p>
        <div role="status" className="link-status">
          <strong>
            {active ? <LinkSimple aria-hidden /> : revoked ? <LinkBreak aria-hidden /> : <LockSimple aria-hidden />}
            {access}
          </strong>
          <p>
            {revoked ? 'This link is retired. Create a fresh one for the same copy.' :
              !active ? 'Reading is on hold. Resume to let this link work again.' :
              version > 1 ? 'The new link works. The old one stays revoked.' :
              'The reader can open this copy. Try pausing access or revoking the link.'}
          </p>
        </div>
        <div className="link-actions">
          {revoked ? (
            <button type="button" onClick={() => { setVersion(v => v + 1); setAccess('Active') }}>
              <ArrowCounterClockwise aria-hidden /> Create new link
            </button>
          ) : (
            <>
              <button type="button" onClick={() => setAccess(active ? 'Paused' : 'Active')}>
                {active ? <><Pause aria-hidden weight="fill" /> Pause</> : <><Play aria-hidden weight="fill" /> Resume</>}
              </button>
              <button type="button" onClick={() => setAccess('Revoked')}><X aria-hidden /> Revoke</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export function Sharing() {
  return (
    <section id="sharing" aria-labelledby="sharing-title" className="wrap story sharing">
      <div>
        <p className="eyebrow"><LinkBreak size={23} weight="bold" aria-hidden /> Viewing links</p>
        <h2 id="sharing-title">That link in the group chat? <em>Dead.</em></h2>
        <p className="lede">
          Give each buyer their own link. When one lands in the class chat,
          pause it while you check the viewing history, or revoke it straight
          from the trace results. Everyone else keeps reading.
        </p>
        <p className="supporting">
          Choose an expiry from five minutes to 30 days. You can verify the
          reader’s email, limit devices, or require a passkey. If you replace a
          link, the Copy ID stays the same and the old URL stays dead.
        </p>
        <a className="navlink inline-flex items-center gap-2" href="#pricing">
          Estimate a batch <ArrowDown size={18} weight="bold" aria-hidden />
        </a>
      </div>
      <LinkDemo />
    </section>
  )
}
