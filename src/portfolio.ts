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
    summary: 'Your PDF. Their side hustle. Hell no.',
    artwork: 'koala',
    color: 'var(--lilac)',
    description: [
      'You spend a month writing a study guide. Some asshole buys one copy and starts selling it to the whole class for half price.',
      'The wildest part? Their ad says, “Please respect my work. No sharing.” I’m sorry, whose fucking work?',
      'That’s why I built Koala. Each copy you sell gets its own code. Run the bootleg PDF through Koala and match that code to the original order. Now you’ve got receipts.',
    ],
    link: 'https://koala-docs.24110231-1b5.workers.dev/',
    action: 'Open Koala',
  },
  {
    id: 'lilypad',
    title: 'Lilypad',
    summary: 'My prof talks at 2×. My hand doesn’t.',
    artwork: 'lilypad',
    color: 'var(--mint)',
    description: [
      '“Y’all got that?” Sir, I’m still writing the damn date.',
      'I look down to draw one arrow. I look up, we’re six slides ahead, and my prof’s saying, “That’s on the midterm.” WHAT’S on the midterm?',
      'So I built Lilypad. I write right on the slides, lasso my mess out of the way, and keep moving. If I recorded class, I can tap that one sad arrow and run the lecture back.',
    ],
    link: lilypadPath,
    action: 'Explore Lilypad',
  },
]
