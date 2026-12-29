import { BASE_PATH as lilypadPath } from '../sites/lilypad/site.config'

// Edit this file to change the introduction and add more projects.
export const profile = {
  name: 'Anh Quốc',
  handle: 'jmaaarcus',
  email: 'quocvo1707@gmail.com',
  signature: 'Anh Quốc Võ 2026',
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
    summary: 'Khi người mua trở thành người bán',
    artwork: 'koala',
    color: '#c5b1ff',
    description: [
      'Bạn mất cả tháng soạn tài liệu. Có người mua một bản rồi bán lại cho cả trăm người với nửa giá.',
      'Bực nhất là lúc thấy bài rao bán. Từng ví dụ, từng lỗi đánh máy đều là của bạn. Chỉ có số tài khoản nhận tiền là của người khác.',
      'Mình làm Koala để mỗi bản PDF bạn gửi đi mang một mã riêng. Khi bắt gặp tài liệu bị bán lại, bạn có thể đọc mã trên bản đó rồi đối chiếu với đơn hàng gốc.',
    ],
    link: 'https://koala-docs.24110231-1b5.workers.dev/',
    action: 'Mở Koala',
  },
  {
    id: 'lilypad',
    title: 'Lilypad',
    summary: 'Cuốn sổ biết tua lại bài giảng',
    artwork: 'lilypad',
    color: '#ace7ba',
    description: [
      '“Chỗ này thầy chỉ nói một lần thôi nhé.” Đúng lúc đó, mình đang cố kẻ cho thẳng cái trục tung.',
      'Tối về, mở vở ra là thấy ngay cái trục tung. Vẫn hơi nghiêng. Còn mười giây thầy giảng nằm ở đâu trong hai tiếng ghi âm thì… chịu.',
      'Thế là mình làm Lilypad, một cuốn sổ nhớ được thời điểm của từng nét bút khi ghi âm. Giờ mình chỉ cần chạm vào đường kẻ hơi nghiêng ấy là được nghe thầy nói lần thứ hai. Rồi lần thứ ba.',
    ],
    link: lilypadPath,
    action: 'Khám phá Lilypad',
  },
]
