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
    'Riêng bài toán “Trưa nay ăn gì?” thì mình vẫn chưa tìm được nghiệm tối ưu.',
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
    summary: 'Câu số 4 này từ bản PDF nào?',
    artwork: 'koala',
    color: '#c5b1ff',
    description: [
      'Thử tưởng tượng bạn gửi một đề ôn tập cho cả lớp. Vài hôm sau, trong nhóm chat xuất hiện một tấm ảnh cắt sát câu số 4. Bạn có đoán được nó đến từ bản nào không?',
      'Khi bạn chia đề bằng Koala, mỗi bản PDF mang một mã riêng. Chỉ với mẩu ảnh câu số 4, bạn có thể nhờ Koala lần theo mã ấy để tìm lại đúng bản đã gửi.',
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
