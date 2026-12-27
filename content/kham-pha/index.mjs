/**
 * ════════════════════════════════════════════════════════════════════
 *  KHÁM PHÁ CÙNG CUONGMINI — dữ liệu tĩnh của trang /kham-pha
 * ════════════════════════════════════════════════════════════════════
 *
 * Video khám phá 10–15 phút tự làm (Remotion + giọng cuong8 + ảnh/clip Gemini–Veo). Nguồn sự thật DUY NHẤT —
 * backend đọc tệp này (`src/services/khamPha/khamPha.ts`), web gọi `GET /api/v1/kham-pha`. Không có bảng DB:
 * sửa tệp → deploy là xong (tệp đi theo ảnh Docker cùng `content/`).
 *
 * Kế hoạch sản xuất (đưa một chủ đề vào dây chuyền ~/Documents/video-bai-giang): `kham-pha-san-xuat.md` (bàn giao 30/11/2026).
 *
 * ─── Hợp đồng một video ───
 *   slug        chuỗi không dấu, duy nhất — URL `/kham-pha/<slug>`. ĐỪNG đổi sau khi đã ra mắt (link chia sẻ gãy).
 *   so          số thứ tự sản xuất (duy nhất).
 *   tieuDe      tiêu đề hấp dẫn, ≤ 110 ký tự.        moTa   2–4 câu, CHÍNH XÁC về kiến thức.
 *   danhMuc     `ma` trong `danh-muc.mjs`.           the    thẻ tìm kiếm.
 *   thoiLuong   giây (dự kiến nếu `sap-ra`, thật khi đã có video).
 *   trangThai   'sap-ra' | 'co-video'.
 *   bieuTuong   một emoji — bìa dựng sẵn khi CHƯA có ảnh bìa.
 *   noiBat      tuỳ chọn — đưa lên băng "Nổi bật" đầu trang.
 *   diemNhan    3–4 ý "bạn sẽ biết" (sự thật kiểm được).
 *   chuong      [{ t: giây, ten, y? }] tăng dần, t đầu = 0, t < thoiLuong. Video `sap-ra` = dàn ý dự kiến.
 *   khoa        [{ href: '/courses/<slug>' | '/cpu-lab'…, ten, loai: 'khoa-hoc'|'phong-lab'|'cong-cu' }] — slug THẬT.
 *   cauHoi      2–3 câu gợi ý cho nút "Hỏi CuongMini về video này".
 *   Khi đã render + đẩy R2 ⇒ KHÔNG sửa tệp chủ đề, ghi vào `da-ra.mjs` (lớp trộn đè, script hậu kỳ ghi được):
 *   videoUrl    https://media.cuongthai.com/videos/bai-giang/kham-pha/<chương>/<bài>-<băm>.mp4  (⇒ 'co-video')
 *   youtubeId   id 11 ký tự HOẶC link YouTube — đường tắt khi video mới đăng YouTube, chưa có mp4 trên R2 (⇒ 'co-video';
 *               trình phát youtube-nocookie, bìa tự lấy i.ytimg.com nếu không khai anhBia). Có cả hai ⇒ ưu tiên videoUrl.
 *   ⇒ Cách nhanh nhất: `node scripts/kham-pha-dang.mjs <slug> --youtube <link>` (xem --help).
 *   anhBia      https://media.cuongthai.com/hoc/kham-pha/bia/<slug>.webp       (tuỳ chọn, 1280×720)
 *   phuDeUrl    https://media.cuongthai.com/videos/kham-pha/<slug>.vi.vtt      (tuỳ chọn; R2 phải bật CORS cho cuongthai.com)
 *   thoiLuong / chuong — số THẬT đọc từ thoigian.json; ngayRa 'YYYY-MM-DD'.
 *   CHỈ điền URL sau khi tệp đã nằm trên R2 — CDN media.cuongthai.com cache cả 404.
 *
 * Kiểm: `npx tsx --test src/services/khamPha/khamPha.test.ts` (slug trùng, danh mục lạ, chương lệch, khoá không tồn tại…).
 */
import danhMuc from './danh-muc.mjs';
import nhom1 from './video/may-tinh-internet-lap-trinh.mjs';
import nhom2 from './video/ai-toan-bao-mat.mjs';
import nhom3 from './video/khoa-hoc-vu-tru-dai-duong.mjs';
import nhom4 from './video/lich-su-doi-song.mjs';
import nhom5 from './video/phim-cuongmini.mjs';
import daRa from './da-ra.mjs';

export const PHIEN_BAN = 1;

export { danhMuc };

/** Trộn lớp "đã ra mắt" (`da-ra.mjs`, script hậu kỳ ghi) lên chủ đề cùng slug — có `videoUrl` hoặc `youtubeId` mới thành 'co-video'. */
const tron = (v) => {
  const o = daRa[v.slug];
  if (!o) return v;
  return { ...v, ...o, trangThai: o.videoUrl || o.youtubeId ? 'co-video' : v.trangThai };
};

const TAT_CA = [...nhom1, ...nhom2, ...nhom3, ...nhom4, ...nhom5];
export const video = TAT_CA.map(tron);

/** Slug trong `da-ra.mjs` mà không có chủ đề nào — bộ kiểm báo đỏ (gõ nhầm slug ⇒ video thật không bao giờ hiện). */
export const daRaMoCoi = Object.keys(daRa).filter((k) => !TAT_CA.some((v) => v.slug === k));

export default { phienBan: PHIEN_BAN, danhMuc, video };
