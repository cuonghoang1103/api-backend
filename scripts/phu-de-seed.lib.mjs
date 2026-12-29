/** Phần thuần của `phu-de-seed.mjs`: tách ra để kiểm được mà không cần cơ sở dữ liệu. */

/** Lấy mã video từ mọi dạng link YouTube. Link video riêng (.mp4) ⇒ null. */
export function maVideo(url) {
  if (!url) return null;
  const m = url.match(/[?&]v=([\w-]{6,})/) || url.match(/youtu\.be\/([\w-]{6,})/) || url.match(/\/embed\/([\w-]{6,})/) || url.match(/\/shorts\/([\w-]{6,})/);
  return m ? m[1] : null;
}

/**
 * Mã YouTube của bài. Bài có video lồng tiếng riêng thì `lessons.video_url` là .mp4, còn YouTube nằm ở
 * `lesson_details.video_url_yt` (cùng thứ tự ưu tiên với phòng học video: `phuDe.service.ts`).
 */
export const maCuaBai = (b) => maVideo(b?.details?.videoUrlYt) ?? maVideo(b?.videoUrl);

/**
 * Gộp các lớp kho phụ đề thành MỘT bản cho mỗi bài, lớp sau thắng lớp trước.
 * Bản dịch sinh ra theo câu của lớp cuối (đã chấm dấu), nên chỉ gán ở lớp cuối và chỉ khi số dòng khớp số câu.
 */
export function gopKho(lop, dich) {
  const ra = new Map();
  lop.forEach((ds, i) => {
    for (const d of ds) {
      const vi = i === lop.length - 1 ? dich.get(d.lessonId) : undefined;
      ra.set(d.lessonId, { ...d, dichVi: Array.isArray(vi) && vi.length === d.cues.length ? vi : undefined });
    }
  });
  return ra;
}

/** Postgres jsonb đảo thứ tự khoá: xếp khoá trước khi so. */
const chuan = (x) => (Array.isArray(x) ? x.map(chuan) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, chuan(x[k])])) : x ?? null);
const giong = (a, b) => JSON.stringify(chuan(a)) === JSON.stringify(chuan(b));

/** Việc cần làm cho một bài: 'them' | 'sua' | 'giong' | 'khongCoBai' | 'khongCoMa' | 'lechVideo'. */
export function xetBai(moi, bai, cu) {
  if (!bai) return 'khongCoBai';
  const ma = maCuaBai(bai);
  if (!ma) return 'khongCoMa';
  if (!cu) return 'them';
  // Kho không ghi mã video. Bài đã đổi sang video YouTube khác thì phụ đề trong kho là của video cũ ⇒ không gán sang video mới.
  if (cu.videoId !== ma) return 'lechVideo';
  return giong(cu.cues, moi.cues) && cu.soCau === moi.soCau && cu.soTu === moi.soTu && (!moi.dichVi || giong(cu.dichVi, moi.dichVi)) ? 'giong' : 'sua';
}

/** Chỉ báo động khi bài CÒN trong cơ sở dữ liệu mà không dùng được phụ đề; đếm theo bài, không theo dòng tệp. */
export function canhBao(dem) {
  const con = dem.them + dem.sua + dem.giong + dem.khongCoMa + dem.lechVideo, dung = dem.them + dem.sua + dem.giong;
  const tong = con + dem.khongCoBai, ra = [];
  if (tong && con / tong < 0.6) ra.push(`CHỈ ${con}/${tong} bài của kho còn trong cơ sở dữ liệu: nghi chạy nhầm database hoặc id bài đã đổi.`);
  if (con && dung / con < 0.95) ra.push(`${con - dung}/${con} bài còn trong cơ sở dữ liệu mà không gán được phụ đề (không có link YouTube ${dem.khongCoMa}, đã đổi video ${dem.lechVideo}).`);
  return ra;
}
