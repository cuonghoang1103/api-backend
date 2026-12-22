/**
 * Thời lượng THẬT của video mình làm (bài giảng giọng Việt `vi` + video tiếng Anh tự quay `en`).
 *
 * Nguồn sự thật duy nhất: content/course-videos/_thoi-luong.json — khoá R2 → { giay, kichThuoc, etag, do }.
 * Ghi bởi scripts/do-thoi-luong-video.mjs (ffprobe), đọc bởi scripts/course-video-seed.mjs lúc deploy.
 * YouTube không bao giờ có mặt ở đây: đó là video tham khảo, không tính vào giờ của khoá.
 */
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';

export const NGAN_BAT_THUONG = 20;
export const DAI_BAT_THUONG = 2 * 3600;

export const laYouTube = (u) => /(?:youtube(?:-nocookie)?\.com|youtu\.be)/i.test(String(u ?? ''));

/** URL phát ⇒ khoá R2 (đường dẫn, không tên miền, không query ký). YouTube / không phải tệp ⇒ null. */
export function khoaR2(url) {
  const s = String(url ?? '').trim();
  if (!s || laYouTube(s)) return null;
  let duong = s;
  if (/^https?:\/\//i.test(s)) { try { duong = new URL(s).pathname; } catch { return null; } }
  duong = duong.split(/[?#]/)[0].replace(/^\/+/, '');
  try { duong = decodeURIComponent(duong); } catch { /* tên có dấu % thật — giữ nguyên */ }
  return duong || null;
}

/** Tên tệp mang mã băm nội dung (`…-d96ea2df.mp4`) ⇒ nội dung không bao giờ đổi dưới cùng một khoá. */
export const khoaCoBam = (khoa) => /-[0-9a-f]{8}\.\w+$/i.test(khoa);

export function docBoDem(tep) {
  return existsSync(tep) ? JSON.parse(readFileSync(tep, 'utf8')) : {};
}

/** Một dòng một video, xếp theo khoá ⇒ diff git đọc được; ghi qua tệp tạm ⇒ chết giữa chừng không để lại JSON cụt. */
export function ghiBoDem(tep, dem) {
  const dong = Object.keys(dem).sort().map((k) => `${JSON.stringify(k)}: ${JSON.stringify(dem[k])}`);
  writeFileSync(`${tep}.tam`, dong.length ? `{\n${dong.join(',\n')}\n}\n` : '{}\n');
  renameSync(`${tep}.tam`, tep);
}

/** Số giây của một URL theo bộ đệm; null = chưa đo (KHÔNG đoán, không lấy số cũ). */
export function giayCua(dem, url) {
  const k = khoaR2(url);
  const g = k ? dem[k]?.giay : null;
  return Number.isFinite(g) && g > 0 ? Math.round(g) : null;
}

export const batThuong = (giay) => giay < NGAN_BAT_THUONG || giay > DAI_BAT_THUONG;
