// Edit this file to change the introduction and add more projects.
export const profile = {
  name: 'Marcus',
  handle: 'jmaaarcus',
  about: [
    'Mình có thể dành cả buổi tối để rút một lời giải từ năm dòng xuống còn ba. Rồi viết thêm hai dòng giải thích vì sao bỏ được hai dòng kia.',
    'Riêng bài toán “ăn gì cũng được” của người yêu thì mình giải gọn trong một câu. “Đố em biết anh sắp chở em đi ăn gì?” Em đoán món nào, mình chở đi ăn món đó.',
    '“Haidilao hả anh?”',
    'Mình xin phép bổ sung một ràng buộc về ngân sách.',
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
    summary: 'Cuốn sổ biết tua lại bài giảng',
    artwork: 'lilypad',
    color: '#ace7ba',
    description: [
      '“Chỗ này thầy chỉ nói một lần thôi nhé.” Đúng lúc đó, mình đang cố kẻ cho thẳng cái trục tung.',
      'Tối về, mở vở ra là thấy ngay cái trục tung. Vẫn hơi nghiêng. Còn mười giây thầy giảng nằm ở đâu trong hai tiếng ghi âm thì… chịu.',
      'Thế là mình làm Lilypad, một cuốn sổ nhớ được thời điểm của từng nét bút khi ghi âm. Giờ mình chỉ cần chạm vào đường kẻ hơi nghiêng ấy là được nghe thầy nói lần thứ hai. Rồi lần thứ ba.',
    ],
    link: 'https://jmaaarcus.github.io/lilypad-website/',
    action: 'Khám phá Lilypad',
  },
]
