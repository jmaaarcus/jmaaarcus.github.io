import { SampleLibrary } from '../../sites/lilypad/src/reader/SampleLibrary'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter-tight'
import { Koala } from './Koala'
import './koala.css'

const root = createRoot(document.getElementById('root')!)
root.render(<SampleLibrary app="koala"><Koala/></SampleLibrary>)
if (import.meta.hot) import.meta.hot.dispose(() => root.unmount())
