/**
 * LOI043 — MỐC TỪNG TỪ ƯỚC LƯỢNG từ phụ đề theo CÂU (hàm thuần, có test).
 *
 * Mục lồng tiếng / mục nhập phụ đề sẵn chỉ có `.srt` (mỗi dòng một câu), không có `.tu.json` của Whisper. Trước đây mọi
 * công cụ cần mốc từ (doc_loi, xoa_theo_loi, phu_de_dong, caption…) báo lỗi "Chưa có mốc từng từ" dù lời đã có đủ.
 * Ở đây chia thời lượng mỗi câu cho các từ theo SỐ ÂM TIẾT (tiếng Việt: một chữ = một âm tiết; tiếng Anh: số cụm nguyên
 * âm; chữ viết tắt in hoa đọc từng chữ cái; số đọc theo chữ số) + một quãng nghỉ ngắn sau dấu phẩy / dấu chấm.
 * Kết quả LUÔN đi kèm cờ ước lượng (xem `docMocTuNguon` ở renderer) — công cụ cắt theo từ dò lặng rộng hơn, công cụ soát
 * lệch phụ đề KHÔNG dùng (sẽ tự so với chính nó).
 */
import type { Tu } from './phuDeDong';

/** Câu báo kèm kết quả khi mốc từ là ước lượng (không phải lỗi). */
export const CAU_UOC_LUONG = 'Mốc từng từ là ước lượng từ phụ đề theo câu — cắt theo từ có thể lệch vài trăm ms. Muốn mốc thật: "Tạo phụ đề" (Whisper, tao_phu_de) cho nguồn này — LƯU Ý việc đó sẽ thay phụ đề đang có (bản cũ giữ đuôi .bak).';

/** Nghỉ sau dấu câu, tính theo "âm tiết". */
const NGHI_PHAY = 0.6;
const NGHI_CHAM = 1;

const boDau = (s: string): string => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');

/** Số âm tiết ước lượng của một chữ (≥ 1; chữ chỉ có dấu câu ⇒ 0). */
export function soAmTiet(chu: string): number {
  const loi = chu.normalize('NFC').replace(/[^\p{L}\p{N}]/gu, '');
  if (!loi) return 0;
  if (/^\p{N}+$/u.test(loi)) return Math.min(8, Math.max(1, Math.ceil(loi.length * 0.8)));
  const khong = boDau(loi);
  // Chữ viết tắt in hoa không nguyên âm / ngắn ("VM", "OS", "CI") ⇒ đọc từng chữ cái.
  if (loi.length <= 4 && /^\p{Lu}+$/u.test(loi) && loi.length > 1) return loi.length;
  const cum = khong.toLowerCase().match(/[aeiouy]+/g)?.length ?? 0;
  // Tiếng Việt: chữ có dấu thanh / ký tự Việt luôn là MỘT âm tiết (nguyên âm ghép "uyê", "ươi" vẫn là một cụm).
  if (loi !== khong || /[ăâêôơưđ]/i.test(loi)) return 1;
  return Math.max(1, cum);
}

/**
 * Chia mỗi câu [batDau, ketThuc] cho các từ theo số âm tiết. Từ giữ dấu cách đầu như Whisper (" Docker,") để các bảng
 * lời ghép chữ đúng. Chữ chỉ có dấu câu (—, …) dính vào từ trước. Câu không chữ / độ dài ≤ 0 ⇒ bỏ.
 */
export function uocMocTuTuCau(cau: ReadonlyArray<{ batDau: number; ketThuc: number; chu: string }>): Tu[] {
  const ra: Tu[] = [];
  for (const c of cau) {
    const dai = c.ketThuc - c.batDau;
    if (!(dai > 0) || !Number.isFinite(c.batDau)) continue;
    const tho = c.chu.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean);
    const tu: Array<{ w: string; am: number; nghi: number }> = [];
    for (const t of tho) {
      const am = soAmTiet(t);
      if (!am) { if (tu.length) tu[tu.length - 1].w += ` ${t}`; continue; }
      tu.push({ w: t, am, nghi: /[.!?…]["'”»)]*$/.test(t) ? NGHI_CHAM : /[,;:]["'”»)]*$/.test(t) ? NGHI_PHAY : 0 });
    }
    if (!tu.length) continue;
    // Không tính quãng nghỉ sau từ cuối câu (câu kết thúc đúng mốc srt).
    const don = tu.reduce((s, x, i) => s + x.am + (i < tu.length - 1 ? x.nghi : 0), 0);
    const k = dai / don;
    let t = c.batDau;
    tu.forEach((x, i) => {
      const a = t;
      const b = i === tu.length - 1 ? c.ketThuc : a + x.am * k;
      ra.push({ a: Math.round(a * 1000) / 1000, b: Math.round(b * 1000) / 1000, w: ` ${x.w}` });
      t = b + (i < tu.length - 1 ? x.nghi * k : 0);
    });
  }
  return ra;
}
