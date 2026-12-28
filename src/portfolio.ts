// Edit this file to change the introduction and add more projects.
export const profile = {
  name: 'Marcus',
  handle: 'jmaaarcus',
  intro: 'Mình làm ứng dụng để đọc, ghi chú và chia sẻ tài liệu.',
  about: [
    'Mình thích làm phần mềm bắt đầu từ một việc cụ thể. Với Lilypad, đó là viết tay ngay bên lề một trang sách. Với Koala, đó là nhận ra một bản PDF từ một mẩu ảnh.',
    'Bạn có thể theo dõi những dự án mình đang làm trên GitHub.',
  ],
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
    summary: 'Đóng dấu và truy vết PDF',
    artwork: 'koala',
    color: '#c5b1ff',
    description: [
      'Khi gửi cùng một tài liệu cho nhiều người, làm sao để biết một trang được trích từ bản nào?',
      'Koala gắn một mã riêng vào mỗi bản PDF. Khi cần đối chiếu, bạn có thể thử đọc lại mã từ tệp PDF hoặc một phần ảnh chụp trang.',
      'Bản thử nghiệm có thể bỏ sót mã nếu ảnh bị nén mạnh hoặc vùng cắt quá nhỏ.',
    ],
    link: 'https://koala-docs.24110231-1b5.workers.dev/',
    action: 'Mở Koala',
  },
  {
    id: 'lilypad',
    title: 'Lilypad',
    summary: 'Sổ tay số cho Mac và iPad',
    artwork: 'lilypad',
    color: '#ace7ba',
    description: [
      'Mình muốn vừa đọc một trang sách, vừa có chỗ để thử một ý tưởng mà không phải chuyển qua lại giữa nhiều ứng dụng.',
      'Với Lilypad, bạn có thể đọc PDF, viết tay, dựng hình và vẽ đồ thị ngay trong sổ. Chạm vào đường cong để xem tọa độ hoặc mở hai trang cạnh nhau để đối chiếu.',
    ],
    link: 'https://jmaaarcus.github.io/lilypad-website/',
    action: 'Khám phá Lilypad',
  },
]
