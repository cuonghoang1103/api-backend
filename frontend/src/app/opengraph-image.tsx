// Ảnh Open Graph mặc định (1200×630) — thứ Facebook/Messenger, Zalo, LinkedIn,
// Discord, Slack hiện khi ai đó chia sẻ link cuongthai.com (và mọi trang không
// tự khai ảnh riêng).
//
// 12/12/2026: thay thẻ cũ "Portfolio · Academy · E-commerce · AI" (nền tím đen,
// chữ không còn đúng — cuongthai.com là TRANG CÁ NHÂN của một dev, không bán
// hàng) bằng ảnh pixel cùng bộ với bìa fanpage/LinkedIn: Cuong Hoang + Gấu pixel.
// Ảnh dựng sẵn (public/og/og-bia-pixel.jpg) chứ không vẽ bằng Satori: cảnh
// pixel là ảnh chụp, Satori chỉ bọc lại thành PNG nặng gấp ~5 lần mà không thêm gì.
// Nguồn dựng: ~/Documents/thuong-hieu/anh/goc/pixel-bia-1.jpg + chữ (Press Start 2P, Inter).
//
// Next cache route này bất biến; đổi ảnh thì Facebook vẫn giữ bản cũ tới khi
// bấm "Scrape Again" ở developers.facebook.com/tools/debug.

import { readFile } from 'node:fs/promises'
import path from 'node:path'

// Đọc tệp bằng fs (runtime nodejs) chứ KHÔNG `fetch(new URL('./x.jpg', import.meta.url))`:
// lúc `next build` prerender route này, import.meta.url ra đường tương đối
// "/_next/static/media/…" ⇒ fetch ném "Failed to parse URL" và cả build hỏng
// (12/12/2026, deploy 091f5bb1d). public/ có mặt cả lúc build lẫn trong ảnh chạy
// (Dockerfile chép /app/public), cwd = /app ở cả hai.
export const runtime = 'nodejs'
export const alt = 'Cuong Hoang — Software Engineer · cuongthai.com'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/jpeg'

export default async function Image() {
  const anh = await readFile(path.join(process.cwd(), 'public', 'og', 'og-bia-pixel.jpg'))
  return new Response(new Uint8Array(anh), {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
    },
  })
}
