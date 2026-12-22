/**
 * DẤU VÂN TAY PHỤ ĐỀ ↔ VIDEO (PHUDEVANTAY2212) — phần thuần, không đọc đĩa, không mạng.
 *
 * Vì sao cần: khớp theo URL + "câu cuối cách hết video dưới 25 giây" (`srtKhopVideo`) còn lọt SRT của bản đọc CŨ mà dài
 * gần bằng bản mới. Mỗi mục trong content/lesson-transcripts/*.json nay mang `dauVan`:
 *
 *   srt        16 ký tự đầu sha1 của tệp phude.vi.srt đã dùng (= đầu `srtSha` trong lenh.json cạnh video). Không ghi đủ 40 ký tự:
 *              bộ quét khoá của hook commit đọc nhầm chuỗi 40 hex thành token
 *   etag       etag + kích thước + số giây của TỆP VIDEO trên web lúc sinh phụ đề (content/course-videos/_thoi-luong.json)
 *   kichThuoc
 *   giay
 *   goc        `r2Goc`: mốc sửa (ms) của video.mp4 đúng lúc nó được tải lên web — nếu thong-tin.json có
 *   tron       video ghép nhiều phần (không có khung kết ~5 s ở cuối)
 *   noiDung    băm của chính các câu + mục lục: sửa tay / gộp git lẫn hai bản là lộ
 *
 * Kiểm ở hai chỗ: `phu-de-tu-video-rieng.mjs --chi-kiem` (trước deploy) và `phu-de-video-rieng-seed.mjs` (lúc nạp).
 */
import { createHash } from 'node:crypto';
import { khoaR2 } from './thoi-luong-video.lib.mjs';

const sha1 = (s) => createHash('sha1').update(s).digest('hex');
export const bamSrt = (srt) => sha1(String(srt ?? '')).slice(0, 16);
export const bamNoiDung = (m) => sha1(JSON.stringify([m.videoUrl, m.durationSec ?? null, m.cues ?? [], m.parts ?? []])).slice(0, 16);

/**
 * Tệp trên web dài hơn `thoiLuongGiay` (= mốc hết lời của bản dựng) đúng một khung kết ~5,4 s; bản ghép thì đo từ tệp nên
 * bằng nhau. Đo 22/12/2026 trên 4.571 video: lệch làm tròn chỉ có 5–6 s (3.904 video thường) hoặc 0 s (667 bản ghép),
 * không có giá trị nào khác ⇒ chặt được tới ±1,5 s thay vì cửa sổ 26 s cũ.
 */
export const DUOI_THUONG = [4, 7];
export const DUOI_GHEP = [-1.5, 1.5];
export function khopDoDai(giayWeb, thoiLuongGiay, tron) {
  if (!(giayWeb > 0) || !(thoiLuongGiay > 0)) return null; // không đủ số để nói
  const [a, b] = tron ? DUOI_GHEP : DUOI_THUONG;
  const du = giayWeb - thoiLuongGiay;
  return du >= a && du <= b;
}

/** Số đo của tệp video trên web theo bộ đệm; null = chưa đo. */
const tepWeb = (dem, url) => { const k = khoaR2(url); return (k && dem?.[k]) || null; };

/** Dấu cho một mục vừa dựng. null khi tệp trên web chưa được đo — không đóng dấu thứ chưa biết. */
export function taoDauVan({ muc, srt, dem, r2Goc, tron }) {
  const t = tepWeb(dem, muc.videoUrl);
  if (!t?.etag || !srt) return null;
  return {
    srt: bamSrt(srt), etag: t.etag, kichThuoc: t.kichThuoc, giay: t.giay,
    ...(Number(r2Goc) > 0 ? { goc: Number(r2Goc) } : {}), ...(tron ? { tron: true } : {}),
    noiDung: bamNoiDung(muc),
  };
}

/**
 * Mục phụ đề còn đúng với video đang phát không?
 * loai: 'dung' | 'chua-dau' (tệp sinh trước 22/12/2026) | 'chua-do' | 'doi-tep' | 'lech-do-dai' | 'sua-noi-dung'
 * `chan` = biết chắc là sai ⇒ không nạp. Thiếu dấu / chưa đo thì chỉ nhắc: thiếu bằng chứng không phải là bằng chứng sai.
 */
export function soatDauVan(muc, dem) {
  const d = muc?.dauVan;
  if (!d) return { loai: 'chua-dau', chan: false, lyDo: 'chưa có dấu vân tay' };
  if (d.noiDung !== bamNoiDung(muc)) return { loai: 'sua-noi-dung', chan: true, lyDo: 'câu/mục lục đã đổi sau khi đóng dấu (sửa tay hoặc gộp git lẫn hai bản)' };
  const t = tepWeb(dem, muc.videoUrl);
  if (!t) return { loai: 'chua-do', chan: false, lyDo: 'tệp video chưa có trong _thoi-luong.json' };
  if (t.etag !== d.etag || t.kichThuoc !== d.kichThuoc) return { loai: 'doi-tep', chan: true, lyDo: `tệp video trên web đã đổi (etag ${String(d.etag).slice(0, 8)} → ${String(t.etag).slice(0, 8)})` };
  if (khopDoDai(t.giay, muc.durationSec, d.tron) === false) return { loai: 'lech-do-dai', chan: true, lyDo: `phụ đề của bản dài ${muc.durationSec}s, video ${t.giay}s` };
  return { loai: 'dung', chan: false, lyDo: '' };
}

/** Phụ đề và video được xuất cùng một lượt dựng: đo thật SRT nằm trong khoảng −2,2 giờ … +70 phút quanh mốc của video. */
export const CUNG_LUOT_MS = 3 * 3600_000;

/**
 * Dò SRT không cùng phiên bản với video, từ mốc thời gian ở máy dựng. Trả danh sách lý do (rỗng = không nghi).
 *   • `goi-youtube.mts` ghi lại SRT + thong-tin.json mỗi lần dựng: GIỮ r2Url cũ nhưng BỎ r2Goc ⇒ có r2Url mà thiếu r2Goc
 *     nghĩa là phụ đề đã sinh lại sau lần tải video gần nhất;
 *   • mốc sửa của SRT cách mốc video lúc tải quá 3 giờ ⇒ hai lượt dựng khác nhau.
 */
export function nghiLechPhienBan({ coR2Url, r2Goc, srtLuc, giayWeb, thoiLuongGiay, tron, srtCuoi }) {
  const ly = [];
  if (khopDoDai(giayWeb, thoiLuongGiay, tron) === false) ly.push(`độ dài: bản dựng ${thoiLuongGiay}s, video trên web ${giayWeb}s`);
  if (coR2Url && !(r2Goc > 0)) ly.push('phụ đề đã sinh lại sau khi video lên web (thong-tin.json có r2Url mà mất r2Goc)');
  if (r2Goc > 0 && srtLuc > 0) {
    const lech = srtLuc - r2Goc;
    if (lech < -CUNG_LUOT_MS) ly.push(`SRT cũ hơn video ${(-lech / 3600_000).toFixed(1)} giờ`);
    if (lech > CUNG_LUOT_MS) ly.push(`SRT mới hơn video ${(lech / 3600_000).toFixed(1)} giờ`);
  }
  if (Number.isFinite(srtCuoi) && thoiLuongGiay > 0 && srtCuoi > thoiLuongGiay + 0.5) ly.push(`câu cuối ${srtCuoi}s nằm sau khi bản dựng đã hết (${thoiLuongGiay}s)`);
  return ly;
}

const chuan = (s) => String(s ?? '').toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, '');

/**
 * Các câu này có đúng là lời của SRT này, đúng cả MỐC không? Căn theo vị trí CHỮ CÁI (không theo mốc gần nhất — hai bản đọc
 * lệch nhau 2 giây vẫn luôn có một mẩu "gần nhất").
 *
 * Câu mở ở `t`, chữ đầu tiên của nó trong SRT không thể vang lên TRƯỚC `t`. Muộn hơn thì được: SRT ghi mốc của từ đầu, máy căn từ
 * đôi khi đặt trễ 1–2 giây ở câu mở bằng số. Đo 22/12/2026: 1.173/1.174 mục không có câu nào sớm quá 5 ms; mục còn lại
 * (`ctw-06-backlog-sprint-timeline`) sớm tới 2,3 s — mốc của một bản đọc khác, dài gần bằng.
 */
export function khopCauVoiSrt(cues, srtCau) {
  if (!cues?.length || !srtCau?.length) return { khop: false, lyDo: 'thiếu câu' };
  const mocSrt = new Map();
  let dai = 0;
  for (const c of srtCau) { const k = chuan(c.chu); if (k && !mocSrt.has(dai)) mocSrt.set(dai, c.a); dai += k.length; }
  if (cues.map((c) => chuan(c.vi ?? c.en)).join('') !== srtCau.map((c) => chuan(c.chu)).join('')) return { khop: false, lyDo: 'lời khác nhau' };
  let vt = 0, som = 0, soCau = 0;
  for (const c of cues) {
    const a = mocSrt.get(vt);
    if (a !== undefined) { soCau++; som = Math.max(som, c.t - a); }
    vt += chuan(c.vi ?? c.en).length;
  }
  if (!soCau) return { khop: false, lyDo: 'không câu nào mở đúng đầu mẩu SRT' };
  return som <= 0.1 ? { khop: true } : { khop: false, lyDo: `mốc của bản đọc khác (chênh tới ${som.toFixed(2)}s)` };
}
