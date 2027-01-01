import catalog from '../resources/catalog.json'
import pdf from '../../docs/essay.pdf?url'
import front from './page-7.jpg'
import back from './page-32.jpg'

export type Reading = {
  section: 'writing' | 'resource'
  slug: string
  title: string
  shortTitle: string
  pages: number
  language: string
  pdf: string
  color: string
}

type Writing = Reading & {
  date: string
  intro: string
  preview: [string, string]
}

const palettes: Record<string, string> = {
  Geometry: '#badaff', Combinatorics: '#ace7ba', 'Mini tests': '#ffdf78', Probability: '#c5b1ff', Theory: '#ffc8ad',
}
const priority = ['Geometry', 'Combinatorics', 'Probability']
const order = (group: string) => priority.includes(group) ? priority.indexOf(group) : priority.length
export const resources = catalog
  .map((item) => ({
    ...item,
    section: 'resource' as const,
    shortTitle: item.title,
    language: 'vi',
    pdf: '/resources/' + item.slug + '.pdf?v=' + item.version,
    color: palettes[item.group] ?? '#c5b1ff',
  }))
  .sort((a, b) => order(a.group) - order(b.group) || a.group.localeCompare(b.group) ||
    a.title.localeCompare(b.title, 'vi', { numeric: true }))

export const writings: Writing[] = [
  {
    section: 'writing',
    slug: 'janzen-connell',
    title:
      'Testing the Janzen–Connell Hypothesis on Barro Colorado Island, Panama, with a Linear Mixed-Effects Model',
    shortTitle: 'The Janzen–Connell Hypothesis',
    date: '2026-12-24',
    pages: 45,
    language: 'vi',
    intro:
      'If you’re a seedling, is it better to stay close to your folks or get your own place? I dug into data from 50 hectares of rainforest in Panama to find out.',
    pdf: pdf + '?v=' + import.meta.env.VITE_ESSAY_VERSION,
    preview: [front, back],
    color: '#badaff',
  },
]

export function readingLink(writing: Reading, page = 1) {
  return '#' + writing.section + '/' + writing.slug + (page > 1 ? '/' + page : '')
}

export function readWriting(hash: string) {
  const match = /^#(writing|resource)\/([a-z0-9-]+)(?:\/(\d+))?$/.exec(hash)
  if (!match) return null
  const list: Reading[] = match[1] === 'writing' ? writings : resources
  const writing = list.find((item) => item.slug === match[2])
  return writing ? { writing, page: Math.max(1, Math.min(writing.pages, Number(match[3]) || 1)) } : null
}
