import { BASE_PATH as lilypadPath } from '../sites/lilypad/site.config'

// Edit this file to change the introduction and add more projects.
export const profile = {
  name: 'Anh Quốc',
  handle: 'jmaaarcus',
  github: 'https://github.com/jmaaarcus',
}

export type Project = {
  id: string
  title: string
  summary: string
  artwork?: 'koala' | 'lilypad' | 'elan'
  color: string
  link: string
}

export const projects: Project[] = [
  {
    id: 'elan',
    title: 'Élan',
    summary: 'Wait, which paper said that?',
    artwork: 'elan',
    color: 'var(--sky)',
    link: '/elan/',
  },
  {
    id: 'koala',
    title: 'Koala',
    summary: 'Your PDF. Their side hustle. Hell no.',
    artwork: 'koala',
    color: 'var(--lilac)',
    link: '/koala/',
  },
  {
    id: 'lilypad',
    title: 'Lilypad',
    summary: 'My prof talks at 2×. My hand doesn’t.',
    artwork: 'lilypad',
    color: 'var(--mint)',
    link: lilypadPath,
  },
]
