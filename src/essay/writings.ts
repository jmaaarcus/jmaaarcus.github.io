import pdf from '../../docs/essay.pdf?url'
import front from './page-7.jpg'
import back from './page-32.jpg'

export type Writing = {
  slug: string
  title: string
  shortTitle: string
  date: string
  pages: number
  intro: string
  pdf: string
  preview: [string, string]
  color: string
}

export const writings: Writing[] = [
  {
    slug: 'janzen-connell',
    title:
      'Ứng dụng mô hình hồi quy hỗn hợp tuyến tính có hiệu ứng ngẫu nhiên vào kiểm định giả thuyết Janzen-Connell trên đảo Barro Colorado, Panama',
    shortTitle: 'Giả thuyết Janzen-Connell',
    date: '2026-12-24',
    pages: 42,
    intro:
      'Nếu là một cây con, bạn muốn mọc gần họ hàng hay ra riêng? Mình thử tìm câu trả lời trong dữ liệu từ 50 ha rừng nhiệt đới ở Panama.',
    pdf: pdf + '?v=' + import.meta.env.VITE_ESSAY_VERSION,
    preview: [front, back],
    color: '#badaff',
  },
]

export function readingLink(writing: Writing, page = 1) {
  return '#bai-viet/' + writing.slug + (page > 1 ? '/' + page : '')
}

export function readWriting(hash: string) {
  const match = /^#bai-viet\/([a-z0-9-]+)(?:\/(\d+))?$/.exec(hash)
  if (!match) return null
  const writing = writings.find((item) => item.slug === match[1])
  return writing ? { writing, page: Math.max(1, Math.min(writing.pages, Number(match[2]) || 1)) } : null
}
