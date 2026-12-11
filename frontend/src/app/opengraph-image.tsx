// Ảnh Open Graph mặc định (1200×630) — thứ Facebook/Messenger, Zalo, LinkedIn,
// Discord, Slack hiện khi ai đó chia sẻ link cuongthai.com (và mọi trang không
// tự khai ảnh riêng).
//
// 12/12/2026: thay thẻ cũ "Portfolio · Academy · E-commerce · AI" (nền tím đen,
// chữ không còn đúng — cuongthai.com là TRANG CÁ NHÂN của một dev, không bán
// hàng) bằng ảnh pixel cùng bộ với bìa fanpage/LinkedIn: Cuong Hoang + Gấu pixel.
// Ảnh dựng sẵn (og-bia-pixel.jpg, cạnh tệp này) chứ không vẽ bằng Satori: cảnh
// pixel là ảnh chụp, Satori chỉ bọc lại thành PNG nặng gấp ~5 lần mà không thêm gì.
// Nguồn dựng: ~/Documents/thuong-hieu/anh/goc/pixel-bia-1.jpg + chữ (Press Start 2P, Inter).
//
// Next cache route này bất biến; đổi ảnh thì Facebook vẫn giữ bản cũ tới khi
// bấm "Scrape Again" ở developers.facebook.com/tools/debug.

export const runtime = 'edge'
export const alt = 'Cuong Hoang — Software Engineer · cuongthai.com'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/jpeg'

export default async function Image() {
  const anh = await fetch(new URL('./og-bia-pixel.jpg', import.meta.url)).then((r) => r.arrayBuffer())
  return new Response(anh, {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
    },
  })
}
