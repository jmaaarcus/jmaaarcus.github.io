// Edit this file to change the introduction and add more projects.
export const profile = {
  name: 'Marcus',
  handle: 'jmaaarcus',
  education: {
    program: 'Sinh viên ngành Tối ưu',
    school: 'Trường Đại học Khoa học Tự nhiên, TP.HCM',
  },
  about: [
    'Mình có một tật là vừa giải xong một bài toán đã muốn sửa đề. Bỏ bớt một điều kiện thì sao? Nếu làm ngược lại, liệu có ra cách giải nào gọn hơn không?',
    'Người yêu bảo “ăn gì cũng được”. Mình rủ đi ăn phở. “Trừ phở.” Bún bò thì sao? “Hôm qua ăn rồi.” Cứ đề xuất một nghiệm là mình lại phát hiện thêm một ràng buộc.',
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
    summary: 'Khi người mua trở thành người bán',
    artwork: 'koala',
    color: '#c5b1ff',
    description: [
      'Bạn mất cả tháng soạn một bộ tài liệu. Một người mua đúng một bản, rồi tự ý bán lại cho cả trăm người với giá bằng một nửa.',
      'Bực nhất là lúc thấy bài rao bán. Từng ví dụ, từng lỗi đánh máy đều là của bạn. Chỉ có số tài khoản nhận tiền là của người khác.',
      'Mình làm Koala để mỗi bản PDF bạn gửi đi mang một mã riêng. Khi bắt gặp tài liệu bị bán lại, bạn có thể đọc mã trên bản đó rồi đối chiếu với đơn hàng gốc.',
    ],
    link: 'https://koala-docs.24110231-1b5.workers.dev/',
    action: 'Mở Koala',
  },
  {
    id: 'lilypad',
    title: 'Lilypad',
    summary: 'Khi lề sách không đủ chỗ để nháp',
    artwork: 'lilypad',
    color: '#ace7ba',
    description: [
      'Cứ đọc đến dòng “dễ thấy rằng…” là mình lại cần thêm nửa trang giấy để xem nó dễ ở đâu.',
      'Với Lilypad, mình có thể ngồi nháp ngay cạnh dòng ấy. Gặp một hàm số khó hình dung, mình vẽ thử đồ thị vào sổ, chạm vào giao điểm rồi quay lại đọc tiếp.',
      'Cuốn sổ theo mình từ iPad sang Mac. Cả những dòng gạch xoá cũng đi cùng.',
    ],
    link: 'https://jmaaarcus.github.io/lilypad-website/',
    action: 'Khám phá Lilypad',
  },
]
