/**
 * L3 — VÒNG TỰ KIỂM sau khi AI sửa (phần THUẦN, có test `tuKiem.test.ts`).
 *
 * Renderer (`renderer/dung/congCu/tuKiem.ts`) lấy khung nháp ở các mốc `chonMocKiem` (khung màu thật cỡ 540 + video phủ
 * + lớp chữ / hình / ảnh / phụ đề vẽ bằng CÙNG hàm của bản xuất), cho Apple Vision dò mặt / vùng nổi bật trên khung NỀN
 * (trước khi phủ chữ — chữ che mặt thì Vision không thấy mặt nữa), đo tiếng từng kênh (do_am, mỗi 0,5 s) rồi gọi các
 * luật ở đây. Lỗi ra cùng kiểu `LoiSoat` với "Soát trước khi giao" ⇒ `sua_loi_soat` áp được luôn (một bước ⌘Z).
 *
 * Luật: chữ / phụ đề che mặt (hoặc vùng nổi bật) · chỗ cắt rơi giữa một từ (mốc `.tu.json`) · nhạc lấn giọng (chênh LU
 * trong vùng có lời) · im lặng dài khi chưa có mốc từ · khung đen / khung đơn sắc. Vùng an toàn, chữ chồng chữ, chính tả,
 * lệch phụ đề, im lặng theo từ: dùng lại `soat()` (không viết song song).
 */
import type { Clip, DuAn } from './duAn';
import type { Tu } from './phuDeDong';
import { batDauClip, tongDaiChuoi } from './chuoi';
import { daiDung } from './toc';
import { giuaChuyenCanh } from './khungNhap';
import { dinhGio, LANG_TOI_DA, vungAnToan, type HopChu, type LoiSoat, type SuaSoat } from './soatBanXuat';

/** Hộp chuẩn 0..1 gốc trên-trái: [x, y, w, h] (như Vision `--hieu`). */
export type Hop4 = [number, number, number, number];
export interface Khung4 { x0: number; y0: number; x1: number; y1: number }

const tron = (x: number, k = 2): number => Math.round(x * 10 ** k) / 10 ** k;
const so1 = (x: number): string => x.toFixed(1).replace('.', ',');
const trungVi = (a: number[]): number => { const s = [...a].sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
export const tuHop4 = (h: Hop4): Khung4 => ({ x0: h[0], y0: h[1], x1: h[0] + h[2], y1: h[1] + h[3] });
const dienTich = (k: Khung4): number => Math.max(0, k.x1 - k.x0) * Math.max(0, k.y1 - k.y0);
const giao = (p: Khung4, q: Khung4): number => dienTich({ x0: Math.max(p.x0, q.x0), y0: Math.max(p.y0, q.y0), x1: Math.min(p.x1, q.x1), y1: Math.min(p.y1, q.y1) });

// ── Chọn mốc khung ──────────────────────────────────────────────────────────────

/** Trần số khung nháp một vòng (mỗi khung ~0,2–0,5 s ffmpeg + Vision). */
export const TRAN_KHUNG = 36;

/**
 * Mốc (giây dựng) để lấy khung nháp: lưới đều (≥ 2 s một khung) + 0,3 s sau khi mỗi lớp chữ hiện (mỗi lớp được nhìn
 * ít nhất một lần) + một mốc giữa mỗi chuyển cảnh (khung nháp có trộn hai clip — `shared/khungNhap.ts`). Trả mảng tăng
 * dần, ≤ `toiDa`.
 */
export function chonMocKiem(d: DuAn, tu = 0, den = Infinity, toiDa = TRAN_KHUNG): number[] {
  const tong = tongDaiChuoi(d.chuoi);
  const a = Math.max(0, tu);
  const b = Math.min(tong, den);
  if (b - a < 0.2) return [];
  // KHUNGDU (16/12): khung nháp đã vẽ phần trộn chuyển cảnh ⇒ không né chỗ nối nữa, còn THÊM một mốc giữa mỗi chuyển cảnh
  // (khung đen / chữ che giữa lúc trộn). Mốc giữa chuyển cảnh được giữ trước khi lọc mốc sát nhau.
  const giua = giuaChuyenCanh(d, a, b).slice(0, Math.floor(toiDa / 6));
  const lopMoc = d.lop.filter((l) => l.loai === 'chu' && !l.an && l.batDau < b && l.ketThuc > a).map((l) => Math.min(l.ketThuc - 0.05, Math.max(a, l.batDau) + 0.3));
  const soLuoi = Math.max(2, Math.min(toiDa - giua.length - Math.min(lopMoc.length, Math.floor(toiDa / 3)), Math.ceil((b - a) / 2)));
  const buoc = (b - a) / soLuoi;
  const luoi = Array.from({ length: soLuoi }, (_, i) => a + buoc * (i + 0.5));
  const ds = [...luoi, ...lopMoc.slice(0, Math.floor(toiDa / 3))].filter((t) => t >= a && t < b && !giua.some((g) => Math.abs(g - t) < 0.25));
  const ra: number[] = [];
  for (const t of [...ds, ...giua].sort((p, q) => p - q)) if (!ra.length || t - ra[ra.length - 1] >= 0.25 || giua.includes(t)) ra.push(tron(t, 3));
  return ra.slice(0, toiDa);
}

// ── Chữ che mặt / vùng nổi bật ──────────────────────────────────────────────────

export interface KhungDo {
  /** Giây dựng. */
  T: number;
  /** Mặt (Vision trên khung NỀN, chưa phủ chữ). */
  mat: Hop4[];
  noiBat: Hop4 | null;
  /** Hộp chữ đang hiện ở T (lớp chữ + phụ đề câu đang hiện, id 'phu-de'). */
  hop: HopChu[];
  /** Hộp phụ đề ở T nếu đổi sang vị trí kia (trên ⇄ dưới) — null = không có phụ đề. */
  pdKhac: Khung4 | null;
  /** Độ sáng trung bình 0..1 và độ lệch chuẩn của khung ĐÃ PHỦ (người xem thấy gì). */
  sang?: number;
  lech?: number;
}

/** Nới hộp mặt (trán, tóc, cằm) cho khỏi đặt chữ sát mép mặt. */
export const noiMat = (h: Hop4): Khung4 => ({ x0: h[0] - h[2] * 0.12, y0: h[1] - h[3] * 0.3, x1: h[0] + h[2] * 1.12, y1: h[1] + h[3] * 1.12 });
/** Phần MẶT bị chữ che (0..1 diện tích mặt đã nới). */
export const phanCheMat = (chu: Khung4, mat: Hop4): number => { const m = noiMat(mat); return giao(chu, m) / Math.max(1e-6, dienTich(m)); };

export const NGUONG_CHE_MAT = 0.2;

interface TrungChe { T: number; ty: number; mat: Khung4[]; hop: HopChu; noiBat?: boolean }

/** Gom các lần trúng (cùng hộp) thành khoảng — hai lần trúng cách nhau ≤ `khe` giây là một khoảng. */
function gomTrung(ds: TrungChe[], khe: number): TrungChe[][] {
  const ra: TrungChe[][] = [];
  for (const x of [...ds].sort((p, q) => p.T - q.T)) {
    const p = ra[ra.length - 1];
    if (p && x.T - p[p.length - 1].T <= khe) p.push(x); else ra.push([x]);
  }
  return ra;
}

/**
 * Chữ / phụ đề che mặt. Mỗi hộp × mỗi khoảng liền ⇒ MỘT lỗi. Sửa: lớp chữ không keyframe ⇒ dời lên / xuống chỗ trống
 * gần nhất trong vùng an toàn (không đè mặt nào trong khoảng, không đè phụ đề); phụ đề ⇒ đổi trên ⇄ dưới nếu cả bài ít
 * chỗ che hơn. Không có mặt mà chữ phủ phần lớn vùng nổi bật nhỏ (vật chính) ⇒ cảnh báo.
 */
/** Lớp đi CÙNG cụm với một lớp chữ (tấm lót, vạch, dòng phụ của lower third…): dời chữ thì dời cả cụm. */
export interface ThanhVienCum { id: string; y: number; x0: number; y0: number; x1: number; y1: number }

export function loiCheMat(khung: KhungDo[], d: DuAn, khungXuat: { rong: number; cao: number }, buoc: number, cum: Record<string, ThanhVienCum[]> = {}): LoiSoat[] {
  const v = vungAnToan(d.xuat.khung, khungXuat.rong, khungXuat.cao);
  const trung = new Map<string, TrungChe[]>();
  for (const k of khung) {
    for (const h of k.hop) {
      const ty = Math.max(0, ...k.mat.map((m) => phanCheMat(h, m)));
      if (ty >= NGUONG_CHE_MAT) { trung.set(h.id, [...trung.get(h.id) ?? [], { T: k.T, ty, mat: k.mat.map(noiMat), hop: h }]); continue; }
      if (k.mat.length || !k.noiBat || k.noiBat[2] * k.noiBat[3] > 0.4) continue;
      const nb = tuHop4(k.noiBat);
      const tyNb = giao(h, nb) / Math.max(1e-6, dienTich(nb));
      if (tyNb >= 0.5) trung.set(h.id, [...trung.get(h.id) ?? [], { T: k.T, ty: tyNb, mat: [nb], hop: h, noiBat: true }]);
    }
  }
  const out: LoiSoat[] = [];
  /** Lớp đã được đề nghị dời (dy) — lỗi sau né chỗ MỚI của chúng, không né chỗ cũ. */
  const daDoi = new Map<string, number>();
  const khe = Math.max(1, buoc * 1.6);
  for (const [id, ds] of trung) {
    gomTrung(ds, khe).forEach((nhom, j) => {
      const h0 = nhom[0].hop;
      const chiNoiBat = nhom.every((x) => x.noiBat);
      const tyMax = Math.max(...nhom.map((x) => x.ty));
      const a = Math.max(h0.a, nhom[0].T - buoc / 2);
      const b = Math.min(h0.b, nhom[nhom.length - 1].T + buoc / 2);
      const sua: SuaSoat[] = [];
      let cach = '';
      if (id === 'phu-de') {
        const dich = d.phuDe.viTri === 'tren' ? 'duoi' : 'tren';
        // Đổi chỗ phụ đề là đổi CẢ BÀI ⇒ chỉ đề nghị khi số khung che ở chỗ mới ít hơn hẳn chỗ cũ.
        let cu = 0;
        let moi = 0;
        for (const k of khung) {
          const pd = k.hop.find((x) => x.id === 'phu-de');
          if (!pd || !k.pdKhac) continue;
          if (k.mat.some((m) => phanCheMat(pd, m) >= NGUONG_CHE_MAT)) cu += 1;
          if (k.mat.some((m) => phanCheMat(k.pdKhac!, m) >= NGUONG_CHE_MAT)) moi += 1;
        }
        if (!chiNoiBat && moi < cu && moi === 0) {
          sua.push({ kieu: 'phu-de-vi-tri', viTri: dich });
          cach = `Đưa phụ đề lên ${dich === 'tren' ? 'trên' : 'dưới'} (datPhuDe viTri "${dich}") — chỗ mới không che mặt khung nào đã kiểm.`;
        } else cach = `Phụ đề ${d.phuDe.viTri === 'tren' ? 'trên' : 'dưới'} che mặt nhưng chỗ kia cũng vướng (${moi} khung) — reframe_theo_nguoi / thu nhỏ phụ đề (kieu_phu_de co) hoặc chấp nhận.`;
      } else if (h0.coKhoa || typeof h0.y !== 'number') {
        cach = 'Lớp có keyframe vị trí — dời khoá bằng datKhoa, hoặc đổi thời gian lớp.';
      } else {
        // Cả cụm (lớp + tấm lót / vạch / dòng phụ cùng thời gian) dời cùng một khoảng.
        const tv = (cum[id] ?? []).filter((m) => m.id !== id);
        const U = tv.reduce((u, m) => ({ x0: Math.min(u.x0, m.x0), y0: Math.min(u.y0, m.y0), x1: Math.max(u.x1, m.x1), y1: Math.max(u.y1, m.y1) }), { x0: h0.x0, y0: h0.y0, x1: h0.x1, y1: h0.y1 });
        const cao = U.y1 - U.y0;
        const vat = nhom.flatMap((x) => x.mat);
        const pd = khung.filter((k) => k.T >= a && k.T <= b).map((k) => k.hop.find((x) => x.id === 'phu-de')).filter((x): x is HopChu => !!x);
        const tvId = new Set([id, ...tv.map((m) => m.id)]);
        // Né cả chữ KHÁC đang hiện trong khoảng (không thì dời khỏi mặt lại đè lên chữ khác).
        const chuKhac = khung.filter((k) => k.T >= a && k.T <= b).flatMap((k) => k.hop.filter((x) => x.id !== 'phu-de' && !tvId.has(x.id)))
          .map((x) => { const dy = daDoi.get(x.id) ?? 0; return { ...x, y0: x.y0 + dy, y1: x.y1 + dy }; });
        const tranh = [...vat, ...pd, ...chuKhac].filter((m) => m.x0 < U.x1 && U.x0 < m.x1);
        const ung = [
          ...tranh.map((m) => m.y1 + 0.015 - U.y0),
          ...tranh.map((m) => m.y0 - 0.015 - U.y1),
        ].filter((dy) => {
          const y0 = U.y0 + dy;
          const y1 = y0 + cao;
          return y0 >= v.y0 && y1 <= v.y1 && !tranh.some((m) => y0 < m.y1 && m.y0 < y1);
        }).sort((p, q) => Math.abs(p) - Math.abs(q));
        if (ung.length) {
          const y = tron(h0.y + ung[0], 4);
          sua.push({ kieu: 'doi-lop', id, y });
          for (const m of tv) sua.push({ kieu: 'doi-lop', id: m.id, y: tron(m.y + ung[0], 4) });
          for (const x of tvId) daDoi.set(x, ung[0]);
          cach = `Dời lớp “${h0.ten}”${tv.length ? ` cùng ${tv.length} lớp trong cụm` : ''} ${ung[0] < 0 ? 'lên' : 'xuống'} (y ${tron(h0.y, 3)} → ${tron(y, 3)}), vẫn trong vùng an toàn.`;
        } else cach = `Không còn dải trống trong vùng an toàn — thu nhỏ chữ (suaLop co), dời ngang (suaLop x) hoặc đổi thời gian lớp “${h0.ten}”.`;
      }
      out.push({
        ma: `che-${id}-${j}`, loai: 'che-mat', muc: chiNoiBat ? 'canh-bao' : tyMax >= 0.4 || nhom.length >= 2 ? 'loi' : 'canh-bao',
        t: tron(a), den: tron(b),
        moTa: `${id === 'phu-de' ? 'Phụ đề' : `Chữ “${h0.ten.slice(0, 40)}”`} ${chiNoiBat ? 'phủ vật chính (vùng nổi bật, không thấy mặt)' : `che ${Math.round(tyMax * 100)}% mặt người`} ở ${nhom.length} khung (${dinhGio(a)}–${dinhGio(b)}).`,
        cachSua: cach, sua,
      });
    });
  }
  return out;
}

// ── Cắt giữa từ ─────────────────────────────────────────────────────────────────

/** Biên: chỗ cắt cách mép từ < E giây coi như cắt đúng khe. */
const E_TU = 0.04;

/**
 * Chỗ cắt (đầu / cuối mỗi clip, giây nguồn) rơi vào GIỮA một từ (mốc `.tu.json` của nguồn). Hai clip liền nhau cùng
 * nguồn nối khít (tách không bỏ gì) thì không tính. Sửa: giữ ≥ nửa từ ⇒ nới clip cho trọn từ; giữ < nửa ⇒ xén bỏ mẩu.
 */
export function loiCatGiuaTu(chuoi: Clip[], tuCua: (nguon: string) => Tu[] | undefined): LoiSoat[] {
  const dau = batDauClip(chuoi);
  const out: LoiSoat[] = [];
  const tuTai = (ds: Tu[], x: number) => ds.find((w) => w.a < x - E_TU && w.b > x + E_TU);
  chuoi.forEach((c, i) => {
    if (c.nguoc || c.dongBang) return;
    const ds = tuCua(c.nguon);
    if (!ds?.length) return;
    const sau = chuoi[i + 1];
    const truoc = chuoi[i - 1];
    const khitDau = !!truoc && truoc.nguon === c.nguon && Math.abs(truoc.b - c.a) < 0.02;
    const khitCuoi = !!sau && sau.nguon === c.nguon && Math.abs(c.b - sau.a) < 0.02;
    const sua: { a?: number; b?: number } = {};
    const ly: string[] = [];
    const wA = khitDau ? undefined : tuTai(ds, c.a);
    if (wA) {
      const giu = (wA.b - c.a) / Math.max(1e-6, wA.b - wA.a);
      const k = ds.indexOf(wA);
      const truocW = ds[k - 1];
      sua.a = tron(giu >= 0.5 ? Math.max(truocW ? (truocW.b + wA.a) / 2 : 0, wA.a - 0.05, 0) : wA.b + 0.03, 3);
      ly.push(`đầu clip cắt ngang từ “${wA.w.trim()}” (giữ ${Math.round(giu * 100)}%)`);
    }
    const wB = khitCuoi ? undefined : tuTai(ds, c.b);
    if (wB) {
      const giu = (c.b - wB.a) / Math.max(1e-6, wB.b - wB.a);
      const k = ds.indexOf(wB);
      const sauW = ds[k + 1];
      sua.b = tron(giu >= 0.5 ? Math.min(sauW ? (wB.b + sauW.a) / 2 : wB.b + 0.05, wB.b + 0.05) : wB.a - 0.03, 3);
      ly.push(`cuối clip cắt ngang từ “${wB.w.trim()}” (giữ ${Math.round(giu * 100)}%)`);
    }
    if (!ly.length) return;
    const a = sua.a ?? c.a;
    const b = sua.b ?? c.b;
    const T = wA ? dau[i] : dau[i] + daiDung(c);
    const duoc = b - a >= 0.2;
    out.push({
      ma: `cat-tu-${c.id}`, loai: 'cat-giua-tu', muc: 'loi', t: tron(Math.max(0, T - 0.2)), den: tron(T + 0.2),
      moTa: `Chỗ cắt ${dinhGio(T)} (clip ${c.id}): ${ly.join('; ')} — nghe cụt tiếng.`,
      cachSua: duoc ? `suaClip ${c.id}${sua.a !== undefined ? ` a ${tron(c.a, 3)} → ${sua.a}` : ''}${sua.b !== undefined ? ` b ${tron(c.b, 3)} → ${sua.b}` : ''} (giây nguồn, trọn từ hoặc bỏ mẩu từ).` : 'Clip quá ngắn để xén — xoá clip hoặc nối lại bằng tay.',
      sua: duoc ? [{ kieu: 'doi-clip', id: c.id, ...sua }] : [],
    });
  });
  return out;
}

// ── Âm thanh: nhạc lấn giọng, im lặng ───────────────────────────────────────────

/** Ngưỡng sidechain của ducking (`giamNhacKhiNoi`, lenhXuat: threshold 0.02 ≈ −34 dBFS, ratio 8). */
const DUCK_NGUONG = -34;
const DUCK_TI = 8;
/** Mức nhạc lùi ƯỚC LƯỢNG khi giọng ở `g` LUFS (sidechaincompress, coi LUFS tức thời ≈ RMS dBFS). */
export const ducUocLuong = (g: number): number => Math.min(24, Math.max(0, (g - DUCK_NGUONG) * (1 - 1 / DUCK_TI)));

export interface DuLieuAm {
  /** LUFS tức thời mỗi `buoc` giây (null = im). Kênh đo SAU dải kênh, TRƯỚC ducking sidechain / trộn. */
  giong: Array<number | null>;
  nhac: Array<number | null>;
  master?: Array<number | null>;
  buoc: number;
}

/** Chênh giọng − nhạc (LU) dưới ngưỡng này trong vùng có lời ⇒ cảnh báo; dưới NGUONG_LOI ⇒ lỗi. */
export const NGUONG_CHENH = 6;
export const NGUONG_CHENH_LOI = 3;
/** Chênh mục tiêu khi tính mức hạ nhạc. */
const CHENH_DICH = 9;

/** Mỗi mẫu: [giây dựng, giọng, nhạc hiệu dụng (sau ducking ước lượng)] — chỉ mẫu có lời và có nhạc. */
export function chenhGiongNhac(am: DuLieuAm, tu: Tu[] | null, ducking: boolean): Array<{ t: number; g: number; n: number; duc: number }> {
  const ra: Array<{ t: number; g: number; n: number; duc: number }> = [];
  const n = Math.min(am.giong.length, am.nhac.length);
  for (let i = 0; i < n; i += 1) {
    const g = am.giong[i];
    const m = am.nhac[i];
    if (g === null || m === null || !Number.isFinite(g) || !Number.isFinite(m) || g < -40 || m < -60) continue;
    const t = i * am.buoc;
    // Cửa sổ M = 400 ms kết thúc ở t: có mốc từ thì đòi một từ phủ giữa cửa sổ.
    if (tu && !tu.some((w) => w.b > t - 0.3 && w.a < t - 0.1)) continue;
    const duc = ducking ? ducUocLuong(g) : 0;
    ra.push({ t, g, n: m - duc, duc });
  }
  return ra;
}

/** Nhạc lấn giọng: khoảng (≥ 1 s) mà chênh giọng − nhạc hiệu dụng < NGUONG_CHENH. Sửa = bật ducking + hạ khúc nhạc đúng mức. */
export function loiNhacLanGiong(am: DuLieuAm, tu: Tu[] | null, d: DuAn): LoiSoat[] {
  const ducking = d.amThanh.giamNhacKhiNoi;
  const mau = chenhGiongNhac(am, tu, ducking);
  const xau = mau.filter((x) => x.g - x.n < NGUONG_CHENH);
  const nhom: Array<typeof xau> = [];
  for (const x of xau) {
    const p = nhom[nhom.length - 1];
    if (p && x.t - p[p.length - 1].t <= am.buoc * 2.01) p.push(x); else nhom.push([x]);
  }
  const out: LoiSoat[] = [];
  const nhac = d.amPhu.filter((a) => a.kieu === 'nhac' && a.amLuong > 0);
  nhom.filter((g) => g.length >= Math.max(2, Math.ceil(1 / am.buoc))).slice(0, 12).forEach((g, i) => {
    const a = Math.max(0, g[0].t - 0.4);
    const b = g[g.length - 1].t;
    const chenh = trungVi(g.map((x) => x.g - x.n));
    // Bật ducking ⇒ nhạc tự lùi thêm ~duc dB (ước lượng); còn thiếu bao nhiêu thì hạ khúc nhạc.
    const ducThem = ducking ? 0 : trungVi(g.map((x) => ducUocLuong(x.g)));
    const ha = Math.min(18, Math.max(0, CHENH_DICH - chenh - ducThem));
    const sua: SuaSoat[] = [];
    if (!ducking) sua.push({ kieu: 'ducking' });
    const trong = nhac.filter((x) => x.batDau < b && x.ketThuc > a);
    if (ha >= 1) for (const x of trong) sua.push({ kieu: 'ha-nhac', id: x.id, amLuong: tron(Math.max(0.03, x.amLuong * 10 ** (-ha / 20)), 3) });
    out.push({
      ma: `tk-nhac-${i}`, loai: 'nhac-che', muc: chenh < NGUONG_CHENH_LOI ? 'loi' : 'canh-bao', t: tron(a), den: tron(b),
      moTa: `Nhạc lấn giọng ${dinhGio(a)}–${dinhGio(b)}: giọng chỉ to hơn nhạc ${so1(Math.max(-99, chenh))} LU (cần ≥ ${NGUONG_CHENH}; đo từng kênh${ducking ? ', đã trừ ducking ước lượng' : ''}).`,
      cachSua: `${ducking ? '' : 'Bật giảm nhạc khi nói (datAmThanh giamNhacKhiNoi)'}${!ducking && ha >= 1 ? ' + ' : ''}${ha >= 1 ? `hạ ${trong.map((x) => `“${x.ten}”`).join(', ') || 'nhạc'} ${Math.round(ha)} dB (suaAmPhu amLuong)` : ''}${ducking && ha < 1 ? 'Hạ nhạc 3 dB hoặc tăng giọng (mixer kenh giong).' : ''}.`,
      sua,
    });
  });
  return out;
}

/**
 * Câu báo về mốc từ của tu_kiem (TUKIEM047). Soát theo từ (cắt giữa từ, lệch phụ đề, im lặng theo từ) chỉ dùng mốc Whisper
 * THẬT; mục lồng tiếng thường chỉ có phụ đề theo câu ⇒ các công cụ theo lời dùng mốc ƯỚC LƯỢNG (`mocTuNguon`). Trước đây
 * tu_kiem báo "CHƯA có mốc từ" + "gọi tao_phu_de để có" cả khi đã có mốc ước lượng — mà tao_phu_de THAY phụ đề đang có.
 * `soUoc` = số nguồn chỉ có phụ đề theo câu (mốc ước lượng).
 */
export function cauMocTu(coThat: boolean, soUoc: number): { tomTat: string; goiY: string | null; imLang: string } {
  if (coThat) return { tomTat: 'có mốc từ', goiY: null, imLang: 'chưa có mốc từ' };
  if (soUoc > 0) {
    return {
      tomTat: 'chỉ có mốc từ ƯỚC LƯỢNG (từ phụ đề theo câu)',
      goiY: 'Chỉ có mốc từ ước lượng (chia theo âm tiết từ phụ đề theo câu, lệch vài trăm ms) ⇒ không dùng để soát cắt giữa từ / lệch phụ đề; im lặng đo theo tiếng. Cần soát theo từ: tao_phu_de (LƯU Ý: THAY phụ đề đang có, bản cũ giữ .bak).',
      imLang: 'chỉ có mốc từ ước lượng',
    };
  }
  return { tomTat: 'CHƯA có mốc từ', goiY: 'Chưa có mốc từng từ ⇒ không soát được cắt giữa từ / lệch phụ đề; im lặng đo theo tiếng. Gọi tao_phu_de để có.', imLang: 'chưa có mốc từ' };
}

/** Im lặng dài theo kênh master (dùng khi CHƯA có mốc từ — có mốc từ thì `soat()` đã bắt theo từ). */
export function loiImLangAm(am: DuLieuAm, tong: number, ghiChu = 'chưa có mốc từ'): LoiSoat[] {
  const m = am.master ?? [];
  const doan: Array<{ a: number; b: number }> = [];
  m.forEach((x, i) => {
    const im = x === null || !Number.isFinite(x) || x < -50;
    const t = i * am.buoc;
    const p = doan[doan.length - 1];
    if (!im) return;
    if (p && t - p.b <= am.buoc * 1.01) p.b = t; else doan.push({ a: Math.max(0, t - am.buoc), b: t });
  });
  return doan.filter((x) => Math.min(tong, x.b) - x.a > LANG_TOI_DA).slice(0, 20).map((x, i) => {
    const b = Math.min(tong, x.b);
    const cuoi = b >= tong - am.buoc;
    return {
      ma: `tk-lang-${i}`, loai: 'im-lang' as const, muc: cuoi ? 'canh-bao' as const : 'loi' as const, t: tron(x.a), den: tron(b),
      moTa: `Im lặng ${so1(b - x.a)} s (${dinhGio(x.a)}–${dinhGio(b)}, đo trên tiếng bản dựng — ${ghiChu}).`,
      cachSua: 'Cắt bớt, giữ khoảng nghỉ 0,5 s.', sua: [{ kieu: 'cat-lang' as const, a: tron(x.a, 3), b: tron(b, 3) }],
    };
  });
}

// ── Khung đen / khung trống ─────────────────────────────────────────────────────

export const SANG_DEN = 0.05;
export const LECH_PHANG = 0.025;

/** Độ sáng + độ lệch chuẩn (0..1) của ảnh RGBA (lấy mẫu thưa). */
export function doSang(rgba: ArrayLike<number>, buocPx = 7): { sang: number; lech: number } {
  let s = 0;
  let s2 = 0;
  let n = 0;
  for (let i = 0; i + 2 < rgba.length; i += 4 * buocPx) {
    const y = (0.2126 * rgba[i] + 0.7152 * rgba[i + 1] + 0.0722 * rgba[i + 2]) / 255;
    s += y; s2 += y * y; n += 1;
  }
  if (!n) return { sang: 0, lech: 0 };
  const tb = s / n;
  return { sang: tb, lech: Math.sqrt(Math.max(0, s2 / n - tb * tb)) };
}

/** Khung đen (tối + phẳng) hoặc đơn sắc (phẳng) liền nhau ⇒ một lỗi; chỗ có chuyển cảnh mờ đen cố ý thì bỏ qua. */
export function loiKhungTrong(khung: KhungDo[], d: DuAn, buoc: number): LoiSoat[] {
  const dau = batDauClip(d.chuoi);
  const coY = (T: number) => d.chuoi.some((c, i) => i > 0 && c.chuyen && /den|black|fade/i.test(c.chuyen.kieu) && Math.abs(T - dau[i]) <= c.chuyen.dai);
  const xau = khung.filter((k) => typeof k.lech === 'number' && typeof k.sang === 'number' && k.lech < LECH_PHANG && !coY(k.T));
  const nhom: KhungDo[][] = [];
  for (const k of xau) {
    const p = nhom[nhom.length - 1];
    const truoc = p ? khung.indexOf(p[p.length - 1]) : -2;
    if (p && khung.indexOf(k) === truoc + 1) p.push(k); else nhom.push([k]);
  }
  return nhom.slice(0, 12).map((g, i) => {
    const den = g.every((k) => (k.sang ?? 1) < SANG_DEN);
    const a = Math.max(0, g[0].T - buoc / 2);
    const b = g[g.length - 1].T + buoc / 2;
    return {
      ma: `tk-trong-${i}`, loai: den ? 'khung-den' as const : 'khung-trong' as const, muc: g.length >= 2 ? 'loi' as const : 'canh-bao' as const, t: tron(a), den: tron(b),
      moTa: `${den ? 'Khung đen' : 'Khung đơn sắc (không có hình)'} ở ${g.length} khung nháp quanh ${dinhGio(g[0].T)}${g.length > 1 ? `–${dinhGio(g[g.length - 1].T)}` : ''} (đã tính cả chữ phủ).`,
      cachSua: `Xem lại bằng tu_kiem {action:"khung", t:[${g.map((k) => tron(k.T, 1)).join(', ')}]}; nếu là chỗ hỏng thì xoa_doan hoặc chèn B-roll (them_tu_kho video-stock).`,
      sua: [],
    };
  });
}

// ── Vòng lặp ────────────────────────────────────────────────────────────────────

export const VONG_MAC_DINH = 2;
export const VONG_TOI_DA = 5;
/** Không gọi tự kiểm trong ngần này ⇒ coi là lượt mới (Claude Code ngoài app không có mã lượt). */
export const HET_HAN_VONG_MS = 20 * 60_000;

export interface TrangThaiVong {
  khoa: string;
  vong: number;
  toiDa: number;
  luc: number;
  lichSu: Array<{ vong: number; soLoi: number; soCanhBao: number; suaDuoc: number }>;
  /** Vòng vừa rồi đã chốt DỪNG (sạch / đủ vòng / không bớt lỗi) ⇒ lần gọi sau là một chuỗi vòng mới. */
  xong?: boolean;
}

/** Bắt đầu một vòng: cùng khoá + chưa hết hạn + không `lamMoi` ⇒ vòng kế; khác ⇒ vòng 1. */
export function vongMoi(cu: TrangThaiVong | null, khoa: string, toiDa: number | undefined, bay: number, lamMoi = false): TrangThaiVong {
  const tD = Math.max(1, Math.min(VONG_TOI_DA, Math.round(toiDa ?? cu?.toiDa ?? VONG_MAC_DINH)));
  if (!cu || lamMoi || cu.xong || cu.khoa !== khoa || bay - cu.luc > HET_HAN_VONG_MS) return { khoa, vong: 1, toiDa: tD, luc: bay, lichSu: [] };
  return { ...cu, vong: cu.vong + 1, toiDa: tD, luc: bay };
}

/** Ghi kết quả vòng + câu chỉ đường cho model: còn lỗi sửa được và còn vòng ⇒ sửa rồi kiểm lại; không ⇒ dừng + báo cáo. */
export function ketLuanVong(tt: TrangThaiVong, loi: LoiSoat[]): { tt: TrangThaiVong; tiepTuc: boolean; cau: string } {
  const soLoi = loi.filter((x) => x.muc === 'loi').length;
  const suaDuoc = loi.filter((x) => x.sua.length).length;
  const tt2: TrangThaiVong = { ...tt, xong: false, lichSu: [...tt.lichSu.filter((x) => x.vong !== tt.vong), { vong: tt.vong, soLoi, soCanhBao: loi.length - soLoi, suaDuoc }] };
  const truoc = tt.lichSu.find((x) => x.vong === tt.vong - 1);
  const khongBot = !!truoc && truoc.soLoi <= soLoi && truoc.suaDuoc <= suaDuoc && soLoi > 0;
  const dung = (cau: string) => ({ tt: { ...tt2, xong: true }, tiepTuc: false, cau });
  if (!loi.length) return { tt: { ...tt2, xong: true }, tiepTuc: false, cau: `Sạch sau ${tt.vong} vòng kiểm — không cần sửa thêm. Báo người dùng: ${baoCaoVong(tt2, loi)}` };
  if (tt.vong >= tt.toiDa || !suaDuoc || khongBot) {
    const ly = tt.vong >= tt.toiDa ? `đã đủ ${tt.toiDa} vòng` : !suaDuoc ? 'không còn lỗi sửa tự động được' : 'vòng này không bớt lỗi so với vòng trước';
    return dung(`DỪNG vòng sửa (${ly}). Kết thúc lượt bằng câu: ${baoCaoVong(tt2, loi)}`);
  }
  return { tt: tt2, tiepTuc: true, cau: `Còn vòng (${tt.vong}/${tt.toiDa}): sửa ${suaDuoc} lỗi sửa được bằng sua_loi_soat {} (hoặc {ma:[…]} chỉ một số; hoặc lệnh trong "lenh" của từng lỗi qua thuc_hien_lenh) rồi gọi tu_kiem lần nữa. Lỗi không có lệnh sửa: nêu trong báo cáo cuối, đừng tự đoán.` };
}

const LY_KHONG_SUA: Partial<Record<LoiSoat['loai'], string>> = {
  'che-mat': 'không còn chỗ trống trong vùng an toàn / lớp có keyframe',
  'cat-giua-tu': 'clip quá ngắn để xén',
  'khung-den': 'cần người xem chỗ nối (có thể cố ý)',
  'khung-trong': 'có thể là khung chữ cố ý',
  'dung-hinh': 'cần người xem',
  'nhac-che': 'đã hạ nhạc tới mức sàn',
  'vung-an-toan': 'lớp có keyframe hoặc bản khung khác',
  'chong-chu': 'không còn chỗ trống',
};

/** Câu báo cáo cuối lượt: "Đã kiểm X vòng, còn Y lỗi không tự sửa được vì …". */
export function baoCaoVong(tt: TrangThaiVong, loi: LoiSoat[]): string {
  const dau = tt.lichSu[0];
  const loiCon = loi.filter((x) => x.muc === 'loi');
  const khong = loiCon.filter((x) => !x.sua.length);
  const vi = [...new Set(khong.map((x) => `${x.ma} (${LY_KHONG_SUA[x.loai] ?? 'cần người quyết định'})`))].slice(0, 6);
  const bot = dau && tt.lichSu.length > 1 ? ` (vòng 1 có ${dau.soLoi} lỗi)` : '';
  if (!loiCon.length) return `Đã kiểm ${tt.vong} vòng${bot}, không còn lỗi${loi.length ? `; còn ${loi.length} cảnh báo để người dùng xem` : ''}.`;
  return `Đã kiểm ${tt.vong} vòng${bot}, còn ${loiCon.length} lỗi${khong.length ? `, trong đó ${khong.length} lỗi không tự sửa được vì: ${vi.join('; ')}` : ` (còn sửa tự động được — hết lượt vòng)`}${loi.length > loiCon.length ? `; ${loi.length - loiCon.length} cảnh báo` : ''}.`;
}

// ── Đồ thị âm lượng dạng chữ ────────────────────────────────────────────────────

/** "0:00 −18/−31 · 0:02 …" mỗi `moi` giây: giọng / nhạc hiệu dụng (LUFS, "—" = im). ≤ 40 điểm. */
export function doThiAmChu(am: DuLieuAm, ducking: boolean, tong: number, tu = 0, den = Infinity): string {
  const a = Math.max(0, tu);
  const b = Math.min(tong, den);
  const moi = Math.max(am.buoc, Math.ceil((b - a) / 40 / am.buoc) * am.buoc);
  const ds: string[] = [];
  const muc = (x: number | null | undefined) => (x === null || x === undefined || !Number.isFinite(x) || x < -60 ? '—' : String(Math.round(x)));
  for (let t = a; t < b; t += moi) {
    const i0 = Math.round(t / am.buoc);
    const i1 = Math.max(i0 + 1, Math.round((t + moi) / am.buoc));
    const lay = (ds2: Array<number | null>) => { const v = ds2.slice(i0, i1).filter((x): x is number => x !== null && Number.isFinite(x)); return v.length ? Math.max(...v) : null; };
    const g = lay(am.giong);
    const n0 = lay(am.nhac);
    const n = n0 !== null && ducking && g !== null ? n0 - ducUocLuong(g) : n0;
    ds.push(`${dinhGio(t).replace(/\.\d$/, '')} ${muc(g)}/${muc(n)}`);
  }
  return ds.join(' · ');
}
