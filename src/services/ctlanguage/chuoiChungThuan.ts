/**
 * CT Language — CHUỖI NGÀY HỌC CHUNG (29/11/2026): phần THUẦN (không CSDL).
 *
 * Trước đợt này có HAI hệ chuỗi tách nhau: web đếm `hoc_ngay` theo từng khoá (`/ielts/chuoi?stage=…`), app iOS đếm bản
 * ghi `ngay` của sổ tay (`ctl_so_tu_muc`, loai 'ngay'). Học đều mỗi ngày nhưng đổi thiết bị là thấy chuỗi đứt.
 * Nay MỘT luật: một ngày "có học" nếu BẤT KỲ nguồn nào ghi ngày đó (xem `NGUON_CHUOI`), chuỗi = số ngày liên tiếp tính
 * tới hôm nay (hôm nay chưa học thì đếm tới hôm qua — chưa mất chuỗi cho tới hết ngày).
 * CSDL: `chuoiChung.ts`. Tuyến: `GET /ctlanguage/chuoi` (app) và `GET /ielts/chuoi` (web, kèm chuỗi riêng của khoá).
 */

/** Các nguồn ghi ngày học. Thêm nguồn mới ⇒ thêm ở đây + câu truy vấn trong `chuoiChung.ts` + docs/ctl-parity.md. */
export const NGUON_CHUOI = [
  'khoa', // hoc_ngay — sách học (IELTS T1–5, Giao tiếp, Dekiru, JP, CH), câu nền (caunen1), luyện nói CuongMini
  'soTu', // ctl_so_tu_muc loai 'ngay' — mọi module app iOS + Học từ vựng / podcast / sổ chuyên ngành trên web
  'hoatDong', // ctl_hoat_dong_ngay — phút học / thẻ ôn / gọi / thi của app CT Language
  'onThe', // ielts_vocab_reviews — thẻ từ SRS trên web (/ielts/vocab)
  'thiMay', // ielts_cdt_attempts — thi máy IELTS trên web
  'thi', // ctl_luot_thi (đã nộp) — thi thử trong app
] as const;
export type NguonChuoi = (typeof NGUON_CHUOI)[number];

export interface NgayCo { day: string; nguon: NguonChuoi; viec?: number }

export interface ChuoiNgay {
  homNay: string;
  chuoi: number;
  kyLuc: number;
  tongNgay: number;
  daHocHomNay: boolean;
  /** 14 ngày gần nhất (cũ → mới), `viec` = tổng số việc mọi nguồn, `nguon` = nguồn nào ghi ngày đó. */
  ngay: { day: string; viec: number; nguon: NguonChuoi[] }[];
}

const NGAY_RE = /^\d{4}-\d{2}-\d{2}$/;

/** "YYYY-MM-DD" theo giờ Việt Nam (UTC+7) — cùng luật `ielts.service.ts › ngayVN`. */
export const ngayVN = (d = new Date()): string => new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 10);

export const luiNgay = (day: string, n: number): string => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
};

/** Ngày hợp lệ và không ở tương lai quá 1 ngày (máy người dùng ở múi giờ khác VN có thể đi trước vài giờ). */
export function ngayHopLe(day: unknown, homNay: string): day is string {
  if (typeof day !== 'string' || !NGAY_RE.test(day)) return false;
  const t = Date.parse(`${day}T00:00:00Z`);
  if (!Number.isFinite(t) || new Date(t).toISOString().slice(0, 10) !== day) return false;
  return day <= luiNgay(homNay, -1);
}

/**
 * Gộp mọi ngày có học thành một chuỗi. Ngày lỗi khuôn / ở tương lai bị bỏ qua.
 * `viec` thiếu = 1 việc.
 */
export function tinhChuoi(ds: Iterable<NgayCo>, homNay: string): ChuoiNgay {
  const co = new Map<string, { viec: number; nguon: Set<NguonChuoi> }>();
  for (const x of ds) {
    if (!ngayHopLe(x.day, homNay)) continue;
    const o = co.get(x.day) ?? { viec: 0, nguon: new Set<NguonChuoi>() };
    o.viec += Math.max(1, Math.floor(Number(x.viec ?? 1)) || 1);
    o.nguon.add(x.nguon);
    co.set(x.day, o);
  }
  let d = co.has(homNay) ? homNay : luiNgay(homNay, 1);
  let chuoi = 0;
  while (co.has(d)) { chuoi++; d = luiNgay(d, 1); }
  const sx = [...co.keys()].sort();
  let kyLuc = 0, cur = 0, truoc = '';
  for (const x of sx) { cur = truoc && luiNgay(x, 1) === truoc ? cur + 1 : 1; kyLuc = Math.max(kyLuc, cur); truoc = x; }
  return {
    homNay, chuoi, kyLuc, tongNgay: co.size, daHocHomNay: co.has(homNay),
    ngay: Array.from({ length: 14 }, (_, i) => {
      const x = luiNgay(homNay, 13 - i);
      const o = co.get(x);
      return { day: x, viec: o?.viec ?? 0, nguon: o ? NGUON_CHUOI.filter((n) => o.nguon.has(n)) : [] };
    }),
  };
}
