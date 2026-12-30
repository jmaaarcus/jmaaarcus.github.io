import pdf from '../../docs/essay.pdf?url'
import front from './page-7.jpg'
import back from './page-32.jpg'

export type Writing = {
  slug: string
  title: string
  shortTitle: string
  date: string
  updatedAt?: string
  pages: number
  language: string
  intro: string
  pdf: string
  preview: [string, string]
  color: string
}

export const writings: Writing[] = [
  {
    slug: 'janzen-connell',
    title:
      'Testing the Janzen–Connell Hypothesis on Barro Colorado Island, Panama, with a Linear Mixed-Effects Model',
    shortTitle: 'The Janzen–Connell Hypothesis',
    date: '2026-12-24',
    updatedAt: import.meta.env.VITE_ESSAY_UPDATED_AT,
    pages: 45,
    language: 'vi',
    intro:
      'If you’re a seedling, is it better to stay close to your folks or get your own place? I dug into data from 50 hectares of rainforest in Panama to find out.',
    pdf: pdf + '?v=' + import.meta.env.VITE_ESSAY_VERSION,
    preview: [front, back],
    color: '#badaff',
  },
]

export function readingLink(writing: Writing, page = 1) {
  return '#writing/' + writing.slug + (page > 1 ? '/' + page : '')
}

export function readWriting(hash: string) {
  const match = /^#writing\/([a-z0-9-]+)(?:\/(\d+))?$/.exec(hash)
  if (!match) return null
  const writing = writings.find((item) => item.slug === match[1])
  return writing ? { writing, page: Math.max(1, Math.min(writing.pages, Number(match[2]) || 1)) } : null
}
