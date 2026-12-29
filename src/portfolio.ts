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
  artwork?: 'koala' | 'lilypad'
  color: string
  description: string[]
  link: string
  action: string
}

export const projects: Project[] = [
  {
    id: 'koala',
    title: 'Koala',
    summary: 'Somebody’s flipping your PDF.',
    artwork: 'koala',
    color: 'var(--lilac)',
    description: [
      'You spend a month writing a study guide. Somebody buys one copy and flips it for half price.',
      'Then their ad pops up on your feed. Hold up. That’s your example. That’s your typo. They changed exactly one thing. Who gets paid.',
      'I built Koala so you’ve got receipts. Each PDF you send gets its own code. If a copy turns up for sale, you can read that code and trace it back to the original order.',
    ],
    link: 'https://koala-docs.24110231-1b5.workers.dev/',
    action: 'Open Koala',
  },
  {
    id: 'lilypad',
    title: 'Lilypad',
    summary: 'Run the lecture back.',
    artwork: 'lilypad',
    color: 'var(--mint)',
    description: [
      '“I’m only gonna say this once.” Meanwhile, I’m over here fighting for my life trying to draw a straight y-axis.',
      'I get home. Two hours of audio, ten seconds I actually need, and the line’s still crooked.',
      'So I built Lilypad. It remembers when I wrote each stroke while recording. Now I tap that crooked line and my professor runs it back. Twice, if I’m still lost.',
    ],
    link: lilypadPath,
    action: 'Explore Lilypad',
  },
]
