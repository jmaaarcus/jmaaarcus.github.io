# Anh Quốc

[Portfolio trên GitHub Pages](https://jmaaarcus.github.io/) · [Chỉnh nội dung](src/portfolio.ts)

## Cập nhật portfolio

- Sửa `profile` trong [src/portfolio.ts](src/portfolio.ts) để thay tên, lời giới thiệu và liên kết GitHub. Tiêu đề và mô tả khi chia sẻ nằm trong [index.html](index.html).
- Mỗi phần tử của `projects` là một dự án. Sao chép một mục, đổi `id`, tiêu đề, mô tả, màu và liên kết. Nếu bỏ trường `artwork`, trang sẽ dùng chữ đầu của tên dự án.
- [src/models.ts](src/models.ts) chứa các mô hình Three.js. [src/scene.ts](src/scene.ts) điều khiển ánh sáng và chuyển động. [src/transition.ts](src/transition.ts) đồng bộ góc xoay và khung hình với thao tác cuộn.
- Đẩy thay đổi lên `main` để GitHub Actions tự build và cập nhật trang. Chỉ đưa thông tin công khai vào repo này.

## Chạy trên máy

Dùng Node.js 24 và npm.

```sh
npm ci
npm run dev
```

`npm run build` kiểm tra TypeScript và tạo trang tĩnh trong `dist/`. Chạy `npm run preview` để xem bản build.

## Tương tác

Kéo máy tính hoặc dùng phím mũi tên trái và phải để xoay. Nhấp, chạm hoặc nhấn Enter để đổi biểu cảm. Nhấn Home khi đang chọn mô hình để đặt lại hướng nhìn. Trang tự điều chỉnh theo tùy chọn giảm chuyển động của hệ điều hành.

## Trang dự án

[Koala](https://jmaaarcus.github.io/#du-an/koala) và [Lilypad](https://jmaaarcus.github.io/#du-an/lilypad) có đường dẫn riêng theo dạng `#du-an/<id>`. Chọn thẻ để phóng vào mô hình, kéo để xoay. Chọn **Tất cả dự án**, nhấn Esc hoặc dùng nút Quay lại của trình duyệt để về danh sách. Đoạn chuyển cảnh và điều hướng nằm trong [src/project.tsx](src/project.tsx).

## Tiểu luận

[Mục Tiểu luận](https://jmaaarcus.github.io/#tieu-luan) dùng [bản PDF công khai](https://jmaaarcus.github.io/docs/essay.pdf) cho cả nút đọc và tải về. Vite giữ nguyên địa chỉ `/docs/essay.pdf` khi build. Khi thay bài, cập nhật nội dung trong [Essay.tsx](src/essay/Essay.tsx) và hai ảnh xem trước trong cùng thư mục.
