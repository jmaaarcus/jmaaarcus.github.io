import { SampleActions } from '../../sites/lilypad/src/reader/SampleLibrary'
import { disk } from '../../sites/lilypad/src/reader/samples'
import { useState } from 'react'
import { ArrowsLeftRight } from '@phosphor-icons/react'
import { Guide } from '../../sites/lilypad/src/components/ProductGuide'

// The excerpts and line numbers come from main.tex in disk-spectrum.zip.
// Hit areas use page coordinates so they scale with the rendered PDF.
const regions = [
  {
    name: 'Equation', top: 59, bottom: 107, line: 16,
    source: String.raw`r^2 R'' + rR' + (\lambda r^2-m^2)R=0.`,
    text: 'The radial equation is on line 16. In Yeet, click the equation in the PDF to return to the source. Edit the expression, then compile to refresh the typeset page.',
  },
  {
    name: 'Figure', top: 121, bottom: 223, line: 24,
    source: String.raw`\input{modes}`,
    text: 'The diagram spans three disks, but main.tex needs just one line to include it. Open modes.tex to change the TikZ drawing. Compile from that file and Yeet builds its parent document.',
  },
  {
    name: 'Caption', top: 224, bottom: 245, line: 25,
    source: String.raw`\caption{The first three angular orders
         at radial index $k=2$.}`,
    text: 'The caption belongs to main.tex. Try changing “first three angular orders” to “modes with m = 0, 1, 2”. Compile again and check the spacing below the figure.',
  },
]

export function SourceMap() {
  const [active, select] = useState(1)
  const region = regions[active]
  return <Guide app="yeet" label="Source and PDF · SyncTeX" icon={<ArrowsLeftRight weight="bold"/>}
    title="Which line drew that?"
    intro="Try three locations from the sample project. Pick a region on the compiled page to see the line that puts it there."
    items={regions} selected={active} onSelect={select}
    action={<SampleActions item={disk} download={false}>Read the full PDF</SampleActions>}>
    <div className="guide-sheet">
      <div className="guide-byline"><span>Disk spectrum</span><span>main.pdf · Page 1</span></div>
      <div className="source-page">
        <img loading="lazy" src="/tours/yeet/disk-spectrum.png" alt="Radial equation, three computed modes and caption from the sample PDF."/>
        {regions.map((item, i) =>
          <button type="button" key={item.name} aria-label={'Locate ' + item.name.toLowerCase() + ' in main.tex'}
            aria-pressed={active === i} onClick={() => select(i)}
            style={{ top: (item.top - 42) / 214 * 100 + '%', height: (item.bottom - item.top) / 214 * 100 + '%' }}/>
        )}
      </div>
      <div className="guide-record" aria-live="polite" aria-atomic="true">
        <span>main.tex</span><span>Line {region.line}</span>
      </div>
      <pre className="source-fragment"><code>{region.source}</code></pre>
    </div>
  </Guide>
}
