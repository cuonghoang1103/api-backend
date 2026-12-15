/**
 * K3 — AI hình ảnh chạy TRÊN MÁY: phần THUẦN (không Electron, không DOM) dùng chung main ↔ renderer ↔ test.
 *
 *  1. LÀM NÉT / KHỬ NHIỄU / SIÊU NÉT của clip (`Clip.net`): chuỗi lọc ffmpeg đặt ở CỠ NGUỒN, trước khi vừa khung ⇒ khung
 *     xem trước (`khungMau`, 540 px) và bản xuất (1080 px) đi qua CÙNG phép tính trên cùng điểm ảnh nguồn. Cả hai bộ lọc đều
 *     THUẦN KHÔNG GIAN (nlmeans không dùng khung lân cận, cas là nhân 3×3) ⇒ một khung lẻ cho đúng kết quả của bản xuất.
 *  2. VỆT BÁM (mặt / vật) kèm co giãn + xoay: mẫu thô của Apple Vision ⇒ làm mượt hai chiều (không trễ) ⇒ rút gọn thành ít
 *     khoá để người dùng sửa tay được ⇒ lệnh `datVetBam`.
 *
 * Lệnh: `datNet`, `datVetBam` (uỷ quyền từ `lenh.ts`).
 */
import { chuanHoaKhoa, type Clip, type DuAn } from './duAn';
import type { KhoaHinh } from './hoatHinh';
import { chuanHoaNet } from './netClip';

export { chuanHoaNet, locNet, mucKhuCuaSieuNet, TIEN_TO_SIEU_NET, type NetClip } from './netClip';

const kep = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

// ── 2. Vệt bám ─────────────────────────────────────────────────────────────────

/** Một mẫu bám: tâm vật (chuẩn khung ra 0..1), cỡ `s` (tuỳ đơn vị — chỉ dùng tỉ số so với mẫu đầu), góc `g` (độ, thuận kim). */
export interface MauBam { t: number; x: number; y: number; s?: number; g?: number }
export interface KhoaBam { t: number; x: number; y: number; tiLe?: number; xoay?: number }

/**
 * Làm mượt HAI CHIỀU (hồi quy tuyến tính cục bộ, trọng số Gauss theo thời gian, σ giây) — xử lý sau nên không trễ như lọc một chiều. Mẫu thiếu được nội suy
 * thẳng từ hai phía trước khi lọc. `sigma` 0 = giữ nguyên.
 */
export function lamMuotVet(mau: MauBam[], sigma: number): MauBam[] {
  if (mau.length < 3 || sigma <= 0) return mau.map((m) => ({ ...m }));
  const truong = ['x', 'y', 's', 'g'] as const;
  return mau.map((m, i) => {
    const ra: MauBam = { t: m.t, x: m.x, y: m.y };
    for (const f of truong) {
      if (m[f] === undefined) continue;
      // Hồi quy tuyến tính CỤC BỘ có trọng số Gauss (không phải trung bình): chuyển động đều không bị kéo lệch, hai đầu vệt
      // không bị hút vào trong như trung bình cửa sổ lệch một phía.
      let w = 0; let wd = 0; let wdd = 0; let wv = 0; let wdv = 0;
      for (let j = 0; j < mau.length; j += 1) {
        const v0 = mau[j][f];
        if (v0 === undefined) continue;
        const d = (mau[j].t - m.t) / sigma;
        if (Math.abs(d) > 3) continue;
        const k = Math.exp(-0.5 * d * d);
        // Cỡ lọc theo log (tỉ lệ nhân), còn lại tuyến tính.
        const v = f === 's' ? Math.log(Math.max(1e-6, v0)) : v0;
        w += k; wd += k * d; wdd += k * d * d; wv += k * v; wdv += k * d * v;
      }
      if (w <= 0) continue;
      const mauSo = w * wdd - wd * wd;
      const gt = mauSo > 1e-9 * w * w ? (wdd * wv - wd * wdv) / mauSo : wv / w;
      ra[f] = f === 's' ? Math.exp(gt) : gt;
    }
    return ra;
  });
}

/**
 * Độ rung của vệt (px): RMS của sai phân bậc hai vị trí — phần chuyển động đều bị triệt, còn lại là giật giữa các mẫu.
 * W, H = cỡ khung ra (px).
 */
export function rungVet(mau: Array<{ x: number; y: number }>, W: number, H: number): number {
  if (mau.length < 3) return 0;
  let tong = 0;
  for (let i = 1; i < mau.length - 1; i += 1) {
    const dx = (mau[i + 1].x - 2 * mau[i].x + mau[i - 1].x) * W;
    const dy = (mau[i + 1].y - 2 * mau[i].y + mau[i - 1].y) * H;
    tong += dx * dx + dy * dy;
  }
  return Math.sqrt(tong / (mau.length - 2));
}

const noi = (a: number, b: number, u: number) => a + (b - a) * u;

/**
 * Rút gọn vệt (Douglas–Peucker trên nhiều trường): giữ mẫu nào mà bỏ đi thì nội suy thẳng lệch quá ngưỡng — vị trí `saiSo`
 * (chuẩn khung, mặc định 0,004 ≈ 4 px ở 1080p), tỉ lệ 2 %, góc 1,5°. Trần `toiDa` khoá (mặc định 90) để còn sửa tay được.
 */
export function rutGonVet(mau: KhoaBam[], saiSo = 0.004, toiDa = 90): KhoaBam[] {
  if (mau.length <= 2) return mau.slice();
  const lech = (m: KhoaBam, a: KhoaBam, b: KhoaBam): number => {
    const u = b.t > a.t ? (m.t - a.t) / (b.t - a.t) : 0;
    let e = Math.hypot(m.x - noi(a.x, b.x, u), m.y - noi(a.y, b.y, u)) / saiSo;
    if (m.tiLe !== undefined && a.tiLe !== undefined && b.tiLe !== undefined) e = Math.max(e, Math.abs(m.tiLe / noi(a.tiLe, b.tiLe, u) - 1) / 0.02);
    if (m.xoay !== undefined && a.xoay !== undefined && b.xoay !== undefined) e = Math.max(e, Math.abs(m.xoay - noi(a.xoay, b.xoay, u)) / 1.5);
    return e;
  };
  const giu = new Set<number>([0, mau.length - 1]);
  const hang: Array<[number, number]> = [[0, mau.length - 1]];
  while (hang.length) {
    const [a, b] = hang.pop()!;
    let xa = 0;
    let iXa = -1;
    for (let i = a + 1; i < b; i += 1) { const e = lech(mau[i], mau[a], mau[b]); if (e > xa) { xa = e; iXa = i; } }
    if (iXa >= 0 && xa > 1) { giu.add(iXa); hang.push([a, iXa], [iXa, b]); }
  }
  let ds = [...giu].sort((p, q) => p - q);
  if (ds.length > toiDa) {
    // Quá nhiều ⇒ lấy đều (vệt rất giật — thà ít khoá đều còn hơn cắt cụt nửa sau).
    const buoc = (ds.length - 1) / (toiDa - 1);
    ds = Array.from({ length: toiDa }, (_, i) => ds[Math.round(i * buoc)]);
  }
  return ds.map((i) => mau[i]);
}

export interface TuyChonVet {
  /** Vị trí lớp lúc bắt đầu bám (chuẩn khung ra) — lớp GIỮ độ lệch so với vật trong hệ toạ độ của vật. */
  x0: number; y0: number;
  /** Tỉ lệ khung ra rộng/cao (để xoay độ lệch đúng hình học). */
  tiLeKhung: number;
  coGian: boolean;
  xoay: boolean;
  /** Góc sẵn có của lớp (độ) — khoá `xoay` = góc này + độ nghiêng thêm của vật. */
  xoayLop: number;
  /** 0..1 — mượt tới đâu (0 = thô). */
  muot: number;
  saiSo?: number;
}

/**
 * Mẫu bám thô ⇒ khoá của lớp. Lớp không cần nằm đúng tâm vật: độ lệch ban đầu (vd mũi tên cạnh mặt, mũ trên đầu) được
 * giữ trong hệ toạ độ của vật — vật to lên thì lệch xa ra theo, vật nghiêng thì lệch quay theo.
 */
export function vetThanhKhoa(mau: MauBam[], tc: TuyChonVet): { khoa: KhoaBam[]; rungTruoc: number; rungSau: number; soMau: number } {
  if (mau.length < 2) return { khoa: [], rungTruoc: 0, rungSau: 0, soMau: mau.length };
  const sigma = 0.04 + 0.26 * kep(tc.muot, 0, 1);
  const muot = tc.muot > 0 ? lamMuotVet(mau, sigma) : mau;
  const m0 = muot[0];
  const s0 = m0.s && m0.s > 0 ? m0.s : 1;
  const g0 = m0.g ?? 0;
  const R = tc.tiLeKhung;
  // Độ lệch lớp ↔ vật ở mẫu đầu, quy về "đơn vị cao khung" để xoay không bị méo theo tỉ lệ khung.
  const ox = (tc.x0 - m0.x) * R;
  const oy = tc.y0 - m0.y;
  const tron = (x: number, n: number) => Math.round(x * 10 ** n) / 10 ** n;
  const day = muot.map((m): KhoaBam => {
    const k = tc.coGian && m.s && m.s > 0 ? kep(m.s / s0, 0.2, 5) : 1;
    const dg = tc.xoay && m.g !== undefined ? m.g - g0 : 0;
    const c = Math.cos((dg * Math.PI) / 180);
    const s = Math.sin((dg * Math.PI) / 180);
    const rx = (ox * c - oy * s) * k;
    const ry = (ox * s + oy * c) * k;
    return {
      t: tron(m.t, 3), x: tron(m.x + rx / R, 4), y: tron(m.y + ry, 4),
      ...(tc.coGian ? { tiLe: tron(k, 3) } : {}),
      ...(tc.xoay ? { xoay: tron(tc.xoayLop + dg, 2) } : {}),
    };
  });
  const thoLop = mau.map((m) => ({ x: m.x, y: m.y }));
  return { khoa: rutGonVet(day, tc.saiSo), rungTruoc: rungVet(thoLop, 1080 * R, 1080), rungSau: rungVet(day, 1080 * R, 1080), soMau: mau.length };
}

// ── Lệnh ───────────────────────────────────────────────────────────────────────

export type LenhHinhAi =
  | { loai: 'datNet'; id?: string | string[]; khuNhieu?: number | null; lamNet?: number | null; sieuNet?: boolean | null }
  | { loai: 'datVetBam'; id: string; khoa: KhoaBam[] };

export const MO_TA_LENH_HINH_AI: Record<LenhHinhAi['loai'], string> = {
  datNet: 'LÀM NÉT / KHỬ NHIỄU clip (id hoặc mảng id; bỏ trống = mọi clip): khuNhieu 0..1 (video quay tối, nhiễu hạt — 0,3 nhẹ, 0,6 vừa, 1 mạnh), lamNet 0..1 (0,4 vừa đủ, 0,8 gắt), sieuNet true = dùng bản SIÊU NÉT AI ×2 (Real-ESRGAN trên máy) khi đã dựng xong — dựng bằng công cụ lam_net {sieuNet:true}. null / 0 = tắt từng mục. Khung màu thật (xem_khung) thể hiện đúng như bản xuất.',
  datVetBam: 'Ghi VỆT BÁM cho lớp id: khoa [{t giây DỰNG, x, y (0..1), tiLe? (1 = cỡ gốc), xoay? (độ)}…] thay toàn bộ keyframe vị trí / cỡ / xoay của lớp (đường thẳng giữa các khoá) — thường do công cụ bam_theo sinh; sửa tay từng khoá bằng datKhoa, bỏ bám bằng xoaKhoa.',
};

type Kq = { duAn: DuAn; loi?: string };

export function apLenhHinhAi(d: DuAn, lenh: LenhHinhAi): Kq {
  if (lenh.loai === 'datNet') {
    const ids = lenh.id === undefined ? d.chuoi.map((c) => c.id) : Array.isArray(lenh.id) ? lenh.id : [lenh.id];
    const la = ids.filter((id) => !d.chuoi.some((c) => c.id === id));
    if (la.length) return { duAn: d, loi: `Không có clip "${la.join(', ')}".` };
    if (lenh.khuNhieu === undefined && lenh.lamNet === undefined && lenh.sieuNet === undefined) return { duAn: d, loi: 'Cần ít nhất một trong khuNhieu, lamNet, sieuNet.' };
    const chuoi = d.chuoi.map((c): Clip => {
      if (!ids.includes(c.id)) return c;
      const tho: Record<string, unknown> = { ...(c.net ?? {}) };
      if (lenh.khuNhieu !== undefined) tho.khuNhieu = lenh.khuNhieu ?? 0;
      if (lenh.lamNet !== undefined) tho.lamNet = lenh.lamNet ?? 0;
      if (lenh.sieuNet !== undefined) tho.sieuNet = lenh.sieuNet === true;
      const n = chuanHoaNet(tho);
      const z = { ...c };
      if (n) z.net = n; else delete z.net;
      return z;
    });
    return { duAn: { ...d, chuoi } };
  }
  const l = d.lop.find((x) => x.id === lenh.id);
  if (!l) return { duAn: d, loi: `Không có lớp "${String(lenh.id)}".` };
  if (!Array.isArray(lenh.khoa) || lenh.khoa.length < 2) return { duAn: d, loi: 'Cần khoa: ít nhất 2 khoá {t, x, y}.' };
  const dai = l.ketThuc - l.batDau;
  const tho = lenh.khoa.flatMap((k) => {
    if (typeof k !== 'object' || !k || ![k.t, k.x, k.y].every((v) => typeof v === 'number' && Number.isFinite(v))) return [];
    const t = k.t - l.batDau;
    if (t < -0.02 || t > dai + 0.02) return [];
    return [{ t: kep(t, 0, dai), x: k.x, y: k.y, ...(typeof k.tiLe === 'number' ? { tiLe: k.tiLe } : {}), ...(typeof k.xoay === 'number' ? { xoay: k.xoay } : {}), em: 'tuyen' }];
  });
  const khoa: KhoaHinh[] | undefined = chuanHoaKhoa(tho);
  if (!khoa || khoa.length < 2) return { duAn: d, loi: 'Không có khoá nào nằm trong thời gian của lớp (t là giây DỰNG).' };
  return { duAn: { ...d, lop: d.lop.map((x) => (x.id === l.id ? { ...x, khoa } : x)) } };
}

// ── Cầu main ↔ renderer (`window.ctlt.hinhAi`) ─────────────────────────────────

export interface KetQuaBamTheo {
  ok: boolean; loi?: string; khoa?: KhoaBam[];
  /** Số đo: số mẫu Vision, số mẫu mất dấu, độ rung trước / sau làm mượt (px ở khung cao 1080), fps dò, thời gian chạy. */
  do?: { theo: 'mat' | 'vat'; soMau: number; mat: number; rungTruoc: number; rungSau: number; fps: number; giay: number };
}

export interface KetQuaSieuNet {
  ok: boolean; loi?: string;
  /** Thiếu model ⇒ renderer mở hộp hỏi tải (trình quản lý model). */
  thieuMoHinh?: string[];
  /** Thiếu gói thư viện Python ⇒ renderer mời cài (`congCuCai`). */
  thieuGoi?: 'sieu-net';
  daCo?: boolean;
  do?: { khung: number; khungMoHinh: number; giayMoiKhung: number; giayTong: number; thietBi: string; vao: [number, number]; ra: [number, number]; byte: number };
}

export interface KetQuaKhungSieuNet { ok: boolean; loi?: string; thieuMoHinh?: string[]; thieuGoi?: 'sieu-net'; truoc?: string; sau?: string; giay?: number; co?: [number, number] }
export interface TinhTrangSieuNet { clip: string; daCo: boolean; rong?: number; cao?: number }

export interface ViecHinhAi {
  'bam-theo': { vao: { lop: string; theo?: 'mat' | 'vat'; coGian?: boolean; xoay?: boolean; muot?: number; ganLop?: boolean }; ra: KetQuaBamTheo };
  'sieu-net': { vao: { clip?: string; t?: number }; ra: KetQuaSieuNet };
  'khung-sieu-net': { vao: { clip?: string; t?: number; khuNhieu?: number }; ra: KetQuaKhungSieuNet };
  'huy-sieu-net': { vao: { id?: string }; ra: { ok: boolean } };
  'xoa-sieu-net': { vao: { clip?: string; t?: number }; ra: { ok: boolean; soTep: number; byte: number } };
  'trang-thai': { vao: Record<string, never>; ra: TinhTrangSieuNet[] };
}
