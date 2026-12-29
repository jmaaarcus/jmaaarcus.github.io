import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter-tight'
import { Koala } from './Koala'
import './koala.css'

const root = createRoot(document.getElementById('root')!)
root.render(<Koala />)
if (import.meta.hot) import.meta.hot.dispose(() => root.unmount())
