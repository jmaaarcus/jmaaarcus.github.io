import { cpSync, rmSync } from 'node:fs'
import { BASE_PATH } from '../sites/lilypad/site.config.ts'

// Copy only the built product pages. Vite serves this directory in dev and copies it into dist.
const source = new URL('../sites/lilypad/dist/', import.meta.url)
const target = new URL('../public/lilypad-website/', import.meta.url)
if (BASE_PATH !== '/lilypad-website/') throw new Error('The App Store links require /lilypad-website/')
rmSync(target, { recursive: true, force: true })
cpSync(source, target, { recursive: true })
