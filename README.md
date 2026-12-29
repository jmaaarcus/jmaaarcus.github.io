# Anh Quốc

[Portfolio trên GitHub Pages](https://jmaaarcus.github.io/) · [Chỉnh nội dung](src/portfolio.ts)

## Cập nhật portfolio

- Sửa `profile` trong [src/portfolio.ts](src/portfolio.ts) để thay tên và liên kết GitHub. Hai trang cùng dùng [kiểu chữ và màu sắc](sites/lilypad/src/portfolio.css), [chân trang](sites/lilypad/src/components/SiteFooter.tsx) và [địa chỉ email](sites/lilypad/src/content/site.ts). Tiêu đề và mô tả khi chia sẻ nằm trong [index.html](index.html).
- Mỗi phần tử của `projects` là một dự án. Sao chép một mục, đổi `id`, tiêu đề, mô tả, màu và liên kết. Nếu bỏ trường `artwork`, trang sẽ dùng chữ đầu của tên dự án.
- [src/models.ts](src/models.ts) chứa các mô hình Three.js. [src/scene.ts](src/scene.ts) điều khiển ánh sáng và chuyển động. [src/transition.ts](src/transition.ts) đồng bộ góc xoay và khung hình với thao tác cuộn.
- Đẩy thay đổi lên `main` để GitHub Actions tự build và cập nhật trang. Chỉ đưa thông tin công khai vào repo này.

## Chạy trên máy

Dùng Node.js 24 và npm.

```sh
npm ci
npm ci --prefix sites/lilypad
npm run dev
```

`npm run build` kiểm tra TypeScript và tạo trang tĩnh trong `dist/`. Chạy `npm run preview` để xem bản build.

## Tương tác

Kéo máy tính hoặc dùng phím mũi tên trái và phải để xoay. Nhấp, chạm hoặc nhấn Enter để đổi biểu cảm. Nhấn Home khi đang chọn mô hình để đặt lại hướng nhìn. Trang tự điều chỉnh theo tùy chọn giảm chuyển động của hệ điều hành.

## Trang dự án

[Koala](https://jmaaarcus.github.io/#du-an/koala) và [Lilypad](https://jmaaarcus.github.io/#du-an/lilypad) có đường dẫn riêng theo dạng `#du-an/<id>`. Chọn thẻ để phóng vào mô hình, kéo để xoay. Chọn **Tất cả dự án**, nhấn Esc hoặc dùng nút Quay lại của trình duyệt để về danh sách. Đoạn chuyển cảnh và điều hướng nằm trong [src/project.tsx](src/project.tsx).

## Trang Lilypad

Nút **Khám phá Lilypad** mở [trang sản phẩm](https://jmaaarcus.github.io/lilypad-website/) trong cùng tab. Giữ nguyên `/lilypad-website/` và các đường dẫn con vì App Store đang dùng những địa chỉ này.

[sites/lilypad](sites/lilypad) chứa mã nguồn của [repo Lilypad](https://github.com/jmaaarcus/lilypad-website) qua Git subtree. Cả hai bản triển khai đều phục vụ cùng đường dẫn. Khi sửa trang sản phẩm ở đây, commit thay đổi rồi đồng bộ với repo riêng trước khi đẩy portfolio. Nếu repo riêng có cập nhật, kéo các thay đổi đó về trước.

```sh
git subtree pull --prefix=sites/lilypad https://github.com/jmaaarcus/lilypad-website.git main --squash
npm run build
git subtree push --prefix=sites/lilypad https://github.com/jmaaarcus/lilypad-website.git main
git push origin main
```

`npm run dev` và `npm run build` đều dựng trang sản phẩm từ mã nguồn trong repo. Chạy `npm run build:lilypad` để cập nhật bản xem trước sau khi sửa Lilypad.

## Những gì mình viết

[Danh sách bài viết](https://jmaaarcus.github.io/#bai-viet) mở [trình đọc](https://jmaaarcus.github.io/#bai-viet/janzen-connell) ngay trong trang. Nhấp vào trang sách, vuốt ngang hoặc dùng phím mũi tên để lật trang. Nhập số trang rồi nhấn Enter để đi thẳng tới trang đó. Có thể chia sẻ đường dẫn của trang đang đọc hoặc tải [PDF gốc](https://jmaaarcus.github.io/docs/essay.pdf).

Để thêm bài, đặt một PDF có tên riêng trong `docs/` và hai ảnh xem trước trong `src/essay/`. Trong [writings.ts](src/essay/writings.ts), nhập các tệp như mẫu hiện có rồi thêm một phần tử vào `writings`. Đặt `slug` riêng cho từng bài bằng chữ thường không dấu, số và dấu gạch ngang. Mỗi bài có một thẻ và một đường dẫn riêng dưới `#bai-viet/`. Số trang trong danh sách lấy từ `pages`, còn trình đọc đọc số trang từ tệp PDF.
