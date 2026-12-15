/**
 * "Gói đăng bài" — phần THUẦN (có test `goiDangBai.test.ts`): ứng viên chương (chỗ nối clip / khoảng nghỉ dài trong
 * lời), chấm điểm khung có mặt người cho thumbnail, chuẩn hoá chương YouTube + hashtag, và dựng các tệp chữ sẵn dán.
 * Chữ (tiêu đề / mô tả / hashtag / tên chương / chữ thumbnail) do model trong lượt Claude viết; app chỉ cấp dữ liệu,
 * vẽ thumbnail và ghi tệp. KHÔNG tự đăng lên đâu cả.
 */
import type { CauTg } from './duAn';

export interface Chuong { t: number; ten: string }
export interface UngVienChuong { t: number; ly: 'noi-clip' | 'nghi-dai'; cauSau: string }
/** Mẫu dò mặt trên timeline: T (giây dựng), r = [x, y, w, h] chuẩn 0..1 của khung NGUỒN (null = không thấy). */
export interface MauMat { T: number; r: [number, number, number, number] | null; c?: number }
export interface UngVienKhung { T: number; mat: [number, number, number, number] | null; diem: number }

const tron = (n: number, k = 2) => Math.round(n * 10 ** k) / 10 ** k;

/** "m:ss" (hoặc "h:mm:ss") — đúng dạng YouTube nhận làm chương. */
export function gioYoutube(t: number): string {
  const s = Math.max(0, Math.floor(t));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const g = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${g}` : `${m}:${g}`;
}

/** Ứng viên chương: chỗ nối clip + chỗ nghỉ ≥ `nghi` giây giữa hai câu (đổi ý thường nằm ở đó). */
export function ungVienChuong(dauClip: number[], cau: CauTg[], nghi = 1.0): UngVienChuong[] {
  const cauSau = (t: number) => cau.find((c) => c.batDau >= t - 0.3)?.chu.slice(0, 80) ?? '';
  const ra: UngVienChuong[] = dauClip.slice(1).map((t) => ({ t: tron(t), ly: 'noi-clip' as const, cauSau: cauSau(t) }));
  for (let i = 1; i < cau.length; i += 1) {
    if (cau[i].batDau - cau[i - 1].ketThuc >= nghi && !ra.some((x) => Math.abs(x.t - cau[i].batDau) < 2)) ra.push({ t: tron(cau[i].batDau), ly: 'nghi-dai', cauSau: cau[i].chu.slice(0, 80) });
  }
  return ra.sort((a, b) => a.t - b.t);
}

/**
 * Chuẩn hoá chương theo luật YouTube: mốc đầu 0:00, ít nhất 3 chương, mỗi chương ≥ 10 s, tăng dần, trong độ dài.
 * Không đủ 3 ⇒ trả [] kèm lý do (YouTube sẽ bỏ qua cả danh sách).
 */
export function chuanHoaChuong(ds: Chuong[], tong: number): { chuong: Chuong[]; canhBao?: string } {
  const sach = ds.filter((c) => Number.isFinite(c.t) && c.t >= 0 && c.t < tong && c.ten.trim())
    .map((c) => ({ t: Math.floor(c.t), ten: c.ten.replace(/\s+/g, ' ').trim().slice(0, 80) }))
    .sort((a, b) => a.t - b.t);
  if (!sach.length) return { chuong: [], canhBao: 'Không có chương nào.' };
  sach[0].t = 0;
  const ra: Chuong[] = [];
  for (const c of sach) {
    const p = ra[ra.length - 1];
    if (p && c.t - p.t < 10) continue;
    ra.push(c);
  }
  while (ra.length > 1 && tong - ra[ra.length - 1].t < 10) ra.pop();
  if (ra.length < 3) return { chuong: [], canhBao: `Chỉ còn ${ra.length} chương hợp lệ (YouTube cần ≥ 3, mỗi chương ≥ 10 s) — bỏ chương.` };
  return { chuong: ra };
}

const boDau = (x: string) => x.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');

/** Hashtag: bỏ dấu cách/ký tự lạ, thêm '#', bỏ trùng (không phân biệt hoa thường / dấu), tối đa 30. */
export function chuanHoaHashtag(ds: string[]): string[] {
  const ra: string[] = [];
  const da = new Set<string>();
  for (const x of ds) {
    const t = x.normalize('NFC').replace(/^#+/, '').replace(/[^\p{L}\p{N}_]/gu, '');
    if (!t) continue;
    const k = boDau(t).toLowerCase();
    if (da.has(k)) continue;
    da.add(k);
    ra.push(`#${t}`);
    if (ra.length >= 30) break;
  }
  return ra;
}

/**
 * Điểm một khung cho thumbnail: có mặt (rõ, cỡ vừa 8–40 % bề ngang, không sát mép, tin cậy cao) — tránh mép clip
 * (chuyển cảnh / đang nói dở). Không mặt ⇒ 0.
 */
export function diemKhung(m: MauMat, mepClip: number[]): number {
  if (!m.r) return 0;
  const [x, y, w, h] = m.r;
  let d = 1;
  d *= w < 0.06 ? 0.3 : w < 0.1 ? 0.7 : w > 0.5 ? 0.6 : 1;
  const cx = x + w / 2;
  const cy = y + h / 2;
  if (x < 0.01 || x + w > 0.99 || y < 0.01 || y + h > 0.99) d *= 0.4;
  if (cy > 0.7) d *= 0.6;
  d *= 1 - Math.min(0.3, Math.abs(cx - 0.5) * 0.3);
  if (typeof m.c === 'number') d *= 0.6 + 0.4 * Math.max(0, Math.min(1, m.c));
  if (mepClip.some((t) => Math.abs(t - m.T) < 0.6)) d *= 0.5;
  return tron(d, 3);
}

/** Chọn `n` khung đẹp cách nhau ≥ `cach` giây. Thiếu khung có mặt ⇒ bù bằng mốc rải đều (25 %, 50 %, 75 %…). */
export function chonKhungDep(mau: MauMat[], mepClip: number[], tong: number, n = 3, cach = 2): UngVienKhung[] {
  const xep = mau.map((m) => ({ T: tron(m.T), mat: m.r, diem: diemKhung(m, mepClip) })).filter((x) => x.diem > 0).sort((a, b) => b.diem - a.diem);
  const ra: UngVienKhung[] = [];
  for (const x of xep) {
    if (ra.length >= n) break;
    if (ra.some((y) => Math.abs(y.T - x.T) < cach)) continue;
    ra.push(x);
  }
  // Bù bằng mốc rải đều TRONG bản dựng (25 %, 50 %, 75 %, rồi các điểm giữa) — video ngắn thì nới khoảng cách.
  const cach2 = Math.min(cach, tong / (n + 1) / 1.5);
  for (const f of [0.25, 0.5, 0.75, 0.125, 0.375, 0.625, 0.875]) {
    if (ra.length >= n) break;
    const T = tron(tong * f);
    if (!ra.some((y) => Math.abs(y.T - T) < cach2)) ra.push({ T, mat: null, diem: 0 });
  }
  return ra.slice(0, n);
}

export interface NoiDungGoi {
  tieuDe: string[];
  moTa: string;
  hashtag: string[];
  chuong: Chuong[];
  /** Ghi nguồn BẮT BUỘC của tài nguyên kho (CC-BY…) — nối cuối mô tả lẫn chú thích. */
  ghiNguon?: string;
}

/** Các tệp chữ sẵn dán: tiêu đề, mô tả YouTube (kèm chương + hashtag), chú thích TikTok/Reels, hashtag, chương. */
export function tepChuGoi(nd: NoiDungGoi): Array<{ ten: string; du: string }> {
  const chuong = nd.chuong.map((c) => `${gioYoutube(c.t)} ${c.ten}`).join('\n');
  const tag = nd.hashtag.join(' ');
  const gn = nd.ghiNguon?.trim() ?? '';
  const moTaYt = [nd.moTa.trim(), chuong && `Chương:\n${chuong}`, tag, gn].filter(Boolean).join('\n\n');
  // TikTok/Reels: chú thích ngắn (≤ 2200 ký tự) — dòng đầu mô tả + tối đa 8 hashtag (+ ghi nguồn bắt buộc).
  const chuThich = [nd.moTa.trim().split('\n')[0], nd.hashtag.slice(0, 8).join(' '), gn].filter(Boolean).join('\n\n').slice(0, 2200);
  return [
    { ten: 'tieu-de.txt', du: `${nd.tieuDe.map((t, i) => `${i + 1}. ${t}`).join('\n')}\n` },
    { ten: 'mo-ta-youtube.txt', du: `${moTaYt}\n` },
    { ten: 'chu-thich-tiktok-reels.txt', du: `${chuThich}\n` },
    { ten: 'hashtag.txt', du: `${tag}\n` },
    ...(chuong ? [{ ten: 'chuong-youtube.txt', du: `${chuong}\n` }] : []),
  ];
}

/** Ngắt chữ thumbnail thành ≤ `toiDa` dòng vừa `rong` (đo bằng `doRong`); thu cỡ tới khi vừa. Trả cỡ + dòng. */
export function ngatChuThumbnail(chu: string, rong: number, cao: number, coMax: number, doRong: (s: string, co: number) => number, toiDa = 3): { co: number; dong: string[] } {
  const tu = chu.trim().split(/\s+/).filter(Boolean);
  for (let co = coMax; co >= 16; co = Math.floor(co * 0.92)) {
    const dong: string[] = [];
    let d = '';
    let tran = false;
    for (const w of tu) {
      const thu = d ? `${d} ${w}` : w;
      if (doRong(thu, co) <= rong) d = thu;
      else { if (d) dong.push(d); d = w; if (doRong(w, co) > rong) tran = true; }
    }
    if (d) dong.push(d);
    if (!tran && dong.length <= toiDa && dong.length * co * 1.1 <= cao) return { co, dong };
  }
  return { co: 16, dong: [tu.join(' ')] };
}

const TU_DUNG = new Set(['và', 'là', 'của', 'có', 'cho', 'các', 'một', 'những', 'này', 'được', 'với', 'không', 'thì', 'mình', 'bạn', 'trong', 'khi', 'để', 'như', 'nó', 'thế', 'nào', 'gì', 'đã', 'sẽ', 'rất', 'cũng', 'lại', 'ra', 'vào', 'đó', 'đây', 'nhé', 'à', 'ờ', 'ừ', 'ờm', 'thôi', 'hôm', 'nay', 'chúng', 'ta', 'người', 'từ', 'theo', 'trên', 'dưới', 'nhưng', 'nếu', 'vì', 'sao', 'hãy', 'cùng']);

/**
 * Nội dung gói "nhanh, không AI" (khi máy chưa có Claude Code): tiêu đề từ tên mục + câu đầu, mô tả = vài câu đầu,
 * hashtag = từ lặp nhiều, chữ thumbnail = 2–4 từ khoá. Thô hơn bản model viết — chỉ là đường lùi.
 */
export function noiDungNhanh(tenMuc: string, cau: Array<{ a: number; chu: string }>, ungVien: UngVienChuong[], tong: number): NoiDungGoi & { thumbnail: Array<{ chu: string; chuPhu?: string }> } {
  const sach = (s: string) => s.replace(/\s+/g, ' ').trim();
  const ten = sach(tenMuc.replace(/^\d{4}-\d{2}-\d{2}\s+/, '')) || 'Video mới';
  const dau = sach(cau[0]?.chu ?? '').replace(/[.,!?…]+$/, '');
  const dem = new Map<string, { w: string; n: number }>();
  for (const c of cau) for (const w0 of c.chu.split(/\s+/)) {
    const w = w0.replace(/[^\p{L}\p{N}]/gu, '');
    const k = w.toLocaleLowerCase('vi');
    if (w.length < 3 || TU_DUNG.has(k)) continue;
    const x = dem.get(k) ?? { w: /^\p{Lu}/u.test(w) ? w : k, n: 0 };
    x.n += 1;
    dem.set(k, x);
  }
  const khoa = [...dem.values()].sort((a, b) => b.n - a.n).slice(0, 10).map((x) => x.w);
  const tieuDe = [
    ten,
    dau && dau.length <= 70 ? dau : khoa.length ? `${ten}: ${khoa.slice(0, 3).join(', ')}` : `${ten} | Video mới`,
    khoa.length ? `${khoa[0]} — giải thích dễ hiểu` : `Xem ngay: ${ten}`,
  ].map((x) => x.slice(0, 90));
  const moTa = cau.slice(0, 3).map((c) => sach(c.chu)).join(' ').slice(0, 600) || ten;
  const chuong = tong >= 60 ? chuanHoaChuong([{ t: 0, ten: 'Mở đầu' }, ...ungVien.map((u) => ({ t: u.t, ten: u.cauSau.split(/[.,!?]/)[0].slice(0, 50) || 'Tiếp theo' }))], tong).chuong : [];
  const viet = (s: string) => s.toLocaleUpperCase('vi');
  return {
    tieuDe, moTa, chuong,
    hashtag: chuanHoaHashtag([...khoa.slice(0, 6), 'hoclaptrinh', 'shorts']),
    thumbnail: [
      { chu: viet(ten.split(' ').slice(0, 5).join(' ')) },
      { chu: viet(khoa.slice(0, 2).join(' ') || ten), chuPhu: 'Giải thích dễ hiểu' },
      { chu: viet(`${khoa[0] ?? ten} là gì?`) },
    ],
  };
}
