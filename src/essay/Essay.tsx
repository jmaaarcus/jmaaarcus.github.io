import { ArrowUpRight, DownloadSimple, Plant } from '@phosphor-icons/react'
import pdf from '../../docs/essay.pdf?url'
import front from './page-7.jpg'
import back from './page-26.jpg'
import './essay.css'

export function Essay() {
  return (
    <section id="tieu-luan" className="essay" aria-labelledby="essay-heading">
      <div className="wrap essay-layout">
        <div className="essay-copy">
          <h2 id="essay-heading">Tiểu luận</h2>
          <p className="essay-meta">
            <time dateTime="2026-12-24">24.12.2026</time> · PDF · 36 trang
          </p>
          <h3>
            Ứng dụng mô hình hồi quy hỗn hợp tuyến tính có hiệu ứng ngẫu nhiên vào kiểm định giả thuyết
            Janzen-Connell trên đảo Barro Colorado, Panama
          </h3>
          <p className="essay-intro">
            Nếu là một cây con, bạn muốn mọc gần họ hàng hay ra riêng? Mình thử tìm câu trả lời trong dữ
            liệu từ 50 ha rừng nhiệt đới ở Panama.
          </p>
          <div className="essay-actions">
            <a className="pill" href={pdf} target="_blank" rel="noopener noreferrer">
              Đọc PDF <ArrowUpRight weight="bold" size={22} />
            </a>
            <a className="essay-download" href={pdf} download="Anh-Quoc-Janzen-Connell.pdf">
              <DownloadSimple weight="bold" size={21} /> Tải về
            </a>
          </div>
        </div>
        <a
          className="essay-preview"
          href={pdf}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Mở toàn văn tiểu luận trong thẻ mới"
          tabIndex={-1}
        >
          <img src={back} alt="" loading="lazy" width={778} height={1100} />
          <img src={front} alt="" loading="lazy" width={778} height={1100} />
          <span className="essay-seal">
            <Plant weight="fill" aria-hidden="true" />
          </span>
        </a>
      </div>
    </section>
  )
}
