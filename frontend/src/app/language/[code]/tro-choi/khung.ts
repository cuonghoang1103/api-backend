'use client';

/**
 * 🎮 KHUNG TRÒ CHƠI CT LANGUAGE trên WEB (nguyên mẫu 29/11/2026) — bản web của `Modules/TroChoi/Khung` bên app iOS.
 *
 * Giữ ĐÚNG hợp đồng với iOS + máy chủ để ba nơi (web · desktop nhúng web · iOS) ra cùng một ván, cùng một bảng điểm:
 *   · mục đề `MucTroChoi` = `MucTroChoiCTL` (id, chu, doc, docLatin, nghia, anh)
 *   · chế độ `vuot-chang` | `60-giay` | `thach-dau`, cách hiện `chu-doc` | `chu` | `doc` | `nghia` (mã máy chủ)
 *   · ngẫu nhiên theo seed = SplitMix64 như `SinhSoCTL` (thách đấu: cùng seed ⇒ cùng thứ tự)
 *   · gửi điểm `POST /ctlanguage/tro-choi/diem`, luật điểm ≤ `GAME_CTL` (api-backend services/ctlanguage/troChoiThuan.ts)
 *
 * Thêm cho web (iOS chưa có — xem bản thiết kế): SỔ NHỚ Leitner dùng chung mọi trò (`SoNho`) để trò nào cũng ưu tiên
 * từ tới hạn ôn + từ hay sai, và chuỗi ngày chơi.
 */
import api from '@/lib/api';

// ─── Kiểu ────────────────────────────────────────────────────────────────────────────────────────────────────────

export type NnGame = 'ja' | 'zh' | 'en';
export type CheDo = 'vuot-chang' | '60-giay' | 'thach-dau';
/** `nghe` là tuỳ chọn riêng của trò (iOS: `KhoCaiDatCauChuCTL.chiNghe`) — gửi máy chủ vẫn là `nghia`. */
export type CachHien = 'chu-doc' | 'chu' | 'doc' | 'nghia' | 'nghe';

export type MucTroChoi = {
  id: number;
  /** Khoá gốc của thẻ (`t:<bài>:<chữ>`) — khoá của sổ nhớ. */
  k: string;
  /** Số bài Dekiru. */
  n: number;
  /** Chữ trần (không furigana): お名前 */
  chu: string;
  /** Có furigana: お{名前|なまえ} */
  jp: string;
  /** Kana */
  doc: string;
  /** Romaji */
  ro: string;
  nghia: string;
  /** Tên ảnh — https://media.cuongthai.com/hoc/hinh/<anh>.webp */
  anh: string;
  loai: string;
};

export type KetQuaVan = {
  game: string;
  nn: NnGame;
  cheDo: CheDo;
  diem: number;
  dung: number;
  sai: number;
  chang: number;
  thoiGianMs: number;
  comboMax: number;
  tuSai: MucTroChoi[];
  tuDung: MucTroChoi[];
  maVan: string;
  /** Câu kết ("Hết giờ!", "Hết tim rồi"). */
  ly?: string;
};

export const anhTu = (anh: string) => `https://media.cuongthai.com/hoc/hinh/${anh}.webp`;

// ─── Nạp đề (Dekiru Bài 1–10 — tệp sinh từ public/sach-hoc/dekiru/on-the.json) ────────────────────────────────────

let boNho: Promise<MucTroChoi[]> | null = null;
export function taiDeDekiru(): Promise<MucTroChoi[]> {
  boNho ??= import('./du-lieu/dekiru-b1-10.json').then((m) => ((m.default ?? m) as { tu: MucTroChoi[] }).tu);
  return boNho;
}

// ─── Ngẫu nhiên theo seed — SplitMix64, khớp `SinhSoCTL` của iOS ─────────────────────────────────────────────────

const M64 = (x: bigint) => BigInt.asUintN(64, x);
const C1 = BigInt('0x9E3779B97F4A7C15');
const C2 = BigInt('0xBF58476D1CE4E5B9');
const C3 = BigInt('0x94D049BB133111EB');

export class SinhSo {
  private s: bigint;
  constructor(seed: number) { this.s = seed === 0 ? C1 : BigInt(Math.floor(seed)); }
  private next(): bigint {
    this.s = M64(this.s + C1);
    let z = this.s;
    z = M64((z ^ (z >> BigInt(30))) * C2);
    z = M64((z ^ (z >> BigInt(27))) * C3);
    return z ^ (z >> BigInt(31));
  }
  /** 0…1 */
  so(): number { return Number(this.next() >> BigInt(11)) / 9007199254740992; }
  nguyen(n: number): number { return Math.min(n - 1, Math.floor(this.so() * n)); }
  xao<T>(a: T[]): T[] {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = this.nguyen(i + 1); [b[i], b[j]] = [b[j]!, b[i]!]; }
    return b;
  }
  static seedMoi(): number { return 1 + Math.floor(Math.random() * 2147483646); }
}

// ─── Sổ nhớ Leitner (trên máy) — dùng chung mọi trò ──────────────────────────────────────────────────────────────

/** Hộp 0 = chưa gặp. Trả lời đúng ⇒ lên một hộp, hẹn gặp lại sau khoảng của hộp; sai ⇒ về hộp 1, gặp lại sau 10 phút. */
export const KHOANG_HOP_MS = [0, 10 * 60_000, 86_400_000, 3 * 86_400_000, 7 * 86_400_000, 16 * 86_400_000];
export const HOP_CAO_NHAT = KHOANG_HOP_MS.length - 1;
export const TEN_HOP = ['Mới', 'Vừa gặp', 'Đang nhớ', 'Nhớ khá', 'Nhớ chắc', 'Thuộc lòng'];

type O = { h: number; d: number; s?: number };
export type SoNho = Record<string, O>;

const doc = <T,>(khoa: string, macDinh: T): T => {
  try { const v = localStorage.getItem(khoa); return v ? (JSON.parse(v) as T) : macDinh; } catch { return macDinh; }
};
const ghi = (khoa: string, v: unknown) => { try { localStorage.setItem(khoa, JSON.stringify(v)); } catch { /* chế độ riêng tư */ } };

const KHOA_SO = (nn: NnGame) => `ctl:tro-choi:so-nho:${nn}`;
export const docSoNho = (nn: NnGame): SoNho => doc<SoNho>(KHOA_SO(nn), {});

/** Ghi một lượt trả lời vào sổ. Trả hộp mới. */
export function ghiTraLoi(nn: NnGame, k: string, dung: boolean): number {
  const so = docSoNho(nn);
  const cu = so[k] ?? { h: 0, d: 0 };
  const h = dung ? Math.min(HOP_CAO_NHAT, Math.max(1, cu.h + 1)) : 1;
  so[k] = { h, d: Date.now() + KHOANG_HOP_MS[dung ? h : 1]!, s: (cu.s ?? 0) + (dung ? 0 : 1) };
  ghi(KHOA_SO(nn), so);
  return h;
}

/**
 * Xếp đề theo SỔ NHỚ: từ tới hạn ôn (hộp thấp trước) → từ mới → từ chưa tới hạn. Trong mỗi nhóm xáo theo seed.
 * Đây là "lặp lại ngắt quãng" của mọi trò: ván nào cũng gặp lại đúng những từ sắp quên trước.
 */
export function xepTheoSoNho(de: MucTroChoi[], so: SoNho, r: SinhSo, tiLeMoi = 0.35): MucTroChoi[] {
  const nay = Date.now();
  const toiHan: MucTroChoi[] = [], moi: MucTroChoi[] = [], chua: MucTroChoi[] = [];
  for (const m of r.xao(de.slice().sort((a, b) => a.id - b.id))) {
    const o = so[m.k];
    if (!o || o.h === 0) moi.push(m);
    else if (o.d <= nay) toiHan.push(m);
    else chua.push(m);
  }
  toiHan.sort((a, b) => (so[a.k]!.h - so[b.k]!.h) || (so[a.k]!.d - so[b.k]!.d));
  // Trộn từ mới vào giữa từ ôn theo tỉ lệ (ôn 2 — mới 1) để ván không toàn từ lạ.
  const ra: MucTroChoi[] = [];
  let i = 0, j = 0;
  while (i < toiHan.length || j < moi.length) {
    const layMoi = j < moi.length && (i >= toiHan.length || ra.length * tiLeMoi > j);
    ra.push(layMoi ? moi[j++]! : toiHan[i++]!);
  }
  return ra.concat(chua);
}

export function demSoNho(de: MucTroChoi[], so: SoNho) {
  const nay = Date.now();
  const hop = new Array<number>(HOP_CAO_NHAT + 1).fill(0);
  let toiHan = 0;
  for (const m of de) {
    const o = so[m.k];
    hop[o?.h ?? 0]! += 1;
    if (o && o.h > 0 && o.d <= nay) toiHan += 1;
  }
  return { hop, toiHan, thuoc: hop.slice(3).reduce((a, b) => a + b, 0) };
}

// ─── Kỷ lục · xu · chuỗi ngày (trên máy) ─────────────────────────────────────────────────────────────────────────

const KHOA_KL = 'ctl:tro-choi:ky-luc';
export const docKyLuc = (game: string, cheDo: CheDo, nn: NnGame): number => doc<Record<string, number>>(KHOA_KL, {})[`${game}|${cheDo}|${nn}`] ?? 0;
/** Trả `true` nếu là kỷ lục mới. */
export function ghiKyLuc(game: string, cheDo: CheDo, nn: NnGame, diem: number): boolean {
  const tat = doc<Record<string, number>>(KHOA_KL, {});
  const k = `${game}|${cheDo}|${nn}`;
  if (diem <= (tat[k] ?? 0)) return false;
  tat[k] = diem; ghi(KHOA_KL, tat);
  return true;
}

const KHOA_XU = 'ctl:tro-choi:xu';
export const docXu = (): number => doc<number>(KHOA_XU, 0);
export function congXu(n: number): number { const v = docXu() + Math.max(0, Math.round(n)); ghi(KHOA_XU, v); return v; }
/** Xu một ván — như iOS: điểm ÷ 10, +5 mỗi 10 câu đúng. */
export const xuCuaVan = (kq: Pick<KetQuaVan, 'diem' | 'dung'>) => Math.floor(kq.diem / 10) + Math.floor(kq.dung / 10) * 5;

const ngayMay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const KHOA_CHUOI = 'ctl:tro-choi:chuoi';
export function docChuoi(): { dem: number; homNay: boolean } {
  const c = doc<{ ngay: string; dem: number }>(KHOA_CHUOI, { ngay: '', dem: 0 });
  const nay = ngayMay(), qua = ngayMay(new Date(Date.now() - 86_400_000));
  if (c.ngay === nay) return { dem: c.dem, homNay: true };
  return { dem: c.ngay === qua ? c.dem : 0, homNay: false };
}
/** Gọi khi xong một ván có ít nhất 5 câu đúng. Trả chuỗi mới. */
export function danhDauHomNay(): number {
  const c = docChuoi();
  if (c.homNay) return c.dem;
  ghi(KHOA_CHUOI, { ngay: ngayMay(), dem: c.dem + 1 });
  return c.dem + 1;
}

// ─── Lựa chọn ở sảnh (nhớ trên máy) ──────────────────────────────────────────────────────────────────────────────

export type LuaChon = { bai: number[]; cheDo: CheDo; cachHien: CachHien; kana: boolean };
const KHOA_LC = (game: string) => `ctl:tro-choi:lua-chon:${game}`;
export const docLuaChon = (game: string, macDinh: LuaChon): LuaChon => ({ ...macDinh, ...doc<Partial<LuaChon>>(KHOA_LC(game), {}) });
export const ghiLuaChon = (game: string, l: LuaChon) => ghi(KHOA_LC(game), l);

// ─── Máy chủ: gửi điểm + bảng xếp hạng (cùng tuyến với app iOS) ──────────────────────────────────────────────────

export const maVanMoi = (): string => {
  try { return crypto.randomUUID(); } catch { return `w-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`; }
};

export type KqGuiDiem = { daNhan?: boolean; trung?: boolean; kyLuc?: boolean; kyLucCu?: number };
/** Chỉ trò đã khai ở `GAME_CTL` của máy chủ mới gửi được. Lỗi/khách ⇒ `null`, không ném. */
export async function guiDiem(kq: KetQuaVan): Promise<KqGuiDiem | null> {
  try {
    const r = await api.post('/ctlanguage/tro-choi/diem', {
      game: kq.game, cheDo: kq.cheDo, nn: kq.nn, diem: kq.diem, dung: kq.dung, sai: kq.sai, chang: kq.chang,
      thoiGianMs: Math.round(kq.thoiGianMs), maVan: kq.maVan,
    });
    return (r.data?.data ?? null) as KqGuiDiem | null;
  } catch { return null; }
}

export type DongXepHang = { hang: number; diem: number; nguoi: { id: number; ten: string; avatarUrl?: string | null } };
export async function taiXepHang(game: string, cheDo: CheDo, nn: NnGame): Promise<{ items: DongXepHang[]; cuaToi?: { hang?: number | null; diem?: number | null } | null } | null> {
  try {
    const r = await api.get(`/ctlanguage/tro-choi/${game}/xep-hang`, { params: { nn, cheDo, ky: 'tuan' } });
    return r.data?.data ?? null;
  } catch { return null; }
}

// ─── Tiện ích hiển thị ───────────────────────────────────────────────────────────────────────────────────────────

/** Tách `お{名前|なまえ}` thành các đoạn [chữ, furigana?]. */
export function tachFuri(jp: string): Array<[string, string?]> {
  const ra: Array<[string, string?]> = [];
  const re = /\{([^|}]+)\|([^}]+)\}/g;
  let cuoi = 0; let m: RegExpExecArray | null;
  while ((m = re.exec(jp))) {
    if (m.index > cuoi) ra.push([jp.slice(cuoi, m.index)]);
    ra.push([m[1]!, m[2]!]);
    cuoi = m.index + m[0].length;
  }
  if (cuoi < jp.length) ra.push([jp.slice(cuoi)]);
  return ra;
}

export const coKanji = (s: string) => /[一-鿿㐀-䶿]/.test(s);

/** Mồi nhử cho một từ: khác chữ, khác nghĩa, khác ảnh; ưu tiên cùng bài (dễ nhầm hơn ⇒ nhớ kỹ hơn). */
export function chonMoi(dich: MucTroChoi, kho: MucTroChoi[], n: number, r: SinhSo): MucTroChoi[] {
  const ra: MucTroChoi[] = [];
  const trung = (m: MucTroChoi) => m.chu === dich.chu || m.nghia.toLowerCase() === dich.nghia.toLowerCase() || m.anh === dich.anh || m.doc === dich.doc
    || ra.some((x) => x.chu === m.chu || x.nghia.toLowerCase() === m.nghia.toLowerCase() || x.anh === m.anh);
  const cungBai = r.xao(kho.filter((m) => m.n === dich.n));
  const khac = r.xao(kho.filter((m) => m.n !== dich.n));
  for (const m of cungBai.concat(khac)) { if (ra.length >= n) break; if (!trung(m)) ra.push(m); }
  return ra;
}
