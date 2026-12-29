'use client';

/**
 * 🎮 KHUNG TRÒ CHƠI CT LANGUAGE trên WEB (29/11/2026) — bản web của `Modules/TroChoi/Khung` bên app iOS.
 *
 * Giữ ĐÚNG hợp đồng với iOS + máy chủ để ba nơi (web · desktop nhúng web · iOS) ra cùng một ván, cùng một bảng điểm
 * (hợp đồng đầy đủ: docs/ctl-parity.md › "Trò chơi"):
 *   · chế độ `vuot-chang` | `60-giay` | `thach-dau`, cách hiện `chu-doc` | `chu` | `doc` | `nghia` (mã máy chủ)
 *   · ngẫu nhiên theo seed = SplitMix64 như `SinhSoCTL` (thách đấu: cùng seed ⇒ cùng thứ tự)
 *   · gửi điểm `POST /ctlanguage/tro-choi/diem`, luật điểm ≤ `GAME_CTL` (api-backend services/ctlanguage/troChoiThuan.ts)
 *   · đề: Nhật = Dekiru Bài 1–10 (tệp sinh `scripts/tro-choi-sinh-de.mjs`) + chủ đề; Anh/Trung = `GET /tro-choi/bo-anh/:nn`
 *     (từ có ảnh của kho chủ đề + bộ bổ sung, máy chủ đã lọc); Đối Đáp = Dekiru (ja) + `GET /tro-choi/doi-dap/:nn`
 *   · ảnh / từ không dùng được cho trò chọn ảnh: `GET /tro-choi/loai-anh` — áp bằng `hopTroAnh` (y hệt máy chủ)
 *   · SỔ NHỚ Leitner dùng chung mọi trò, đồng bộ tài khoản qua `GET|PUT /tro-choi/so-nho` (khách: lưu máy, đăng nhập ⇒ gộp)
 */
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { CHU, type Lg } from './chu';
import { chuLuc } from '../../chuLuc';

// ─── Kiểu ────────────────────────────────────────────────────────────────────────────────────────────────────────

export type NnGame = 'ja' | 'zh' | 'en';
export const laNnGame = (s: string): s is NnGame => s === 'ja' || s === 'zh' || s === 'en';
export type CheDo = 'vuot-chang' | '60-giay' | 'thach-dau';
/** `nghe` là tuỳ chọn riêng của trò (iOS: `KhoCaiDatCauChuCTL.chiNghe`) — gửi máy chủ vẫn là `nghia`.
 *  `hoi-dap` / `ngu-phap` là hai kiểu đề của Gấu Đối Đáp. */
export type CachHien = 'chu-doc' | 'chu' | 'doc' | 'nghia' | 'nghe' | 'hoi-dap' | 'ngu-phap';

/** Một mục bất kỳ có khoá sổ nhớ + thuộc các bộ đề (từ, câu Đối Đáp). */
export type MucCoKhoa = { k: string; bo: string[] };

export type MucTroChoi = MucCoKhoa & {
  id: number;
  /** Chữ trần (không furigana): お名前 · 钢琴 · piano */
  chu: string;
  /** Có furigana / pinyin dạng `{chữ|đọc}`: お{名前|なまえ} · {钢琴|gāngqín} · piano */
  jp: string;
  /** Kana · pinyin · IPA */
  doc: string;
  /** Romaji · pinyin · IPA (dòng chữ La-tinh nhỏ) */
  ro: string;
  nghia: string;
  /** Tên ảnh — https://media.cuongthai.com/hoc/hinh/<anh>.webp */
  anh: string;
  loai: string;
  /** Ảnh hiện được (không vẽ sẵn chữ đáp án) — `loai-anh.json`. */
  hienAnh: boolean;
  /** Làm được đề / mồi nhử của trò CHỌN ẢNH (hienAnh + không trừu tượng). */
  chonAnh: boolean;
};

export type CauDoiDap = MucCoKhoa & {
  /** Đề hiện trên bong bóng (có thể có furigana `{a|b}` và chỗ trống ＿＿ / ___). */
  de: string;
  /** Câu bạn kia NÓI (đọc to) — chỉ có ở câu hỏi–đáp. */
  noi?: string;
  lc: string[];
  da: number;
  gt: string;
  /** Câu hỏi–đáp thật (đề là câu nói, lựa chọn là câu đáp). */
  hd: boolean;
  nhom: string;
};

export type BoDe = { ma: string; ten: string; nhom: 'dekiru' | 'chu-de' | 'bo-sung' | 'cap'; soTu: number };

export type CauSai = { k: string; de: string; dapAn: string; gt: string; noi?: string };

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
  /** Đối Đáp: câu sai để ôn lại ở màn kết. */
  cauSai?: CauSai[];
  maVan: string;
  /** Câu kết ("Hết giờ!", "Hết tim rồi"). */
  ly?: string;
};

export const anhTu = (anh: string) => `https://media.cuongthai.com/hoc/hinh/${anh}.webp`;
export const TEN_NN = (lg: Lg): Record<NnGame, string> => ({ ja: CHU[lg].nnNhat, zh: CHU[lg].nnTrung, en: CHU[lg].nnAnh });
/** "chữ Nhật" / "chữ Hán" / "từ tiếng Anh" — nhãn đáp án trên đề. */
export const TEN_CHU = (lg: Lg): Record<NnGame, string> => ({ ja: CHU[lg].chuNhat, zh: CHU[lg].chuHan, en: CHU[lg].chuAnh });
/** Nhãn công tắc chữ phụ. */
export const TEN_PHU = (lg: Lg): Record<NnGame, string> => ({ ja: CHU[lg].hienFuri, zh: CHU[lg].hienPinyin, en: CHU[lg].hienIpa });

// ─── Ảnh không dùng được (loai-anh.json của máy chủ) — `hopTroAnh` giống hệt troChoiDeThuan.ts ─────────────────────

type DsLoaiAnh = { phienBan: string; anh: { anh: string }[]; tu: Partial<Record<NnGame, { chu: string }[]>>; loaiTu: Partial<Record<NnGame, string[]>> };
export const chuanChu = (s: string) => s.normalize('NFC').replace(/[（(][^）)]*[）)]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
type BoLoc = { anh: Set<string>; tu: Record<string, Set<string>>; loaiTu: Record<string, string[]> };
let boLocHua: Promise<BoLoc | null> | null = null;
export function taiLoaiAnh(): Promise<BoLoc | null> {
  boLocHua ??= api.get('/ctlanguage/tro-choi/loai-anh').then((r) => {
    const d = r.data?.data as DsLoaiAnh;
    const tu: BoLoc['tu'] = {}, loaiTu: BoLoc['loaiTu'] = {};
    for (const nn of ['ja', 'zh', 'en'] as const) {
      tu[nn] = new Set((d.tu?.[nn] ?? []).map((t) => chuanChu(t.chu)));
      loaiTu[nn] = (d.loaiTu?.[nn] ?? []).map((s) => s.trim().toLowerCase());
    }
    return { anh: new Set((d.anh ?? []).map((a) => a.anh)), tu, loaiTu };
  }).catch(() => { boLocHua = null; return null; });
  return boLocHua;
}
export function hopTroAnh(b: BoLoc | null, nn: NnGame, m: { chu: string; anh?: string | null; loai?: string | null }) {
  if (!m.anh) return { hienAnh: false, chonAnh: false };
  if (!b) return { hienAnh: true, chonAnh: true };
  const hienAnh = !b.anh.has(m.anh);
  const loai = (m.loai ?? '').trim().toLowerCase();
  const truuTuong = b.tu[nn]?.has(chuanChu(m.chu)) || (!!loai && (b.loaiTu[nn] ?? []).some((p) => loai.startsWith(p)));
  return { hienAnh, chonAnh: hienAnh && !truuTuong };
}

// ─── Nạp đề ──────────────────────────────────────────────────────────────────────────────────────────────────────

type TuDekiru = { id: number; k: string; n: number; chu: string; jp: string; doc: string; ro: string; nghia: string; anh: string; loai: string };
type TuBoAnh = { k: string; chu: string; doc: string | null; nghia: string; anh: string; cap: string | null; loai: string | null; chonAnh: boolean; bo: string[] };
type BoAnhMayChu = { nn: NnGame; bo: { ma: string; ten: string; soTu: number; soChonAnh: number }[]; tu: TuBoAnh[] };

export const coKanji = (s: string) => /[一-鿿㐀-䶿]/.test(s);
/** Khoá sổ nhớ của một từ — y hệt `troChoiDeThuan.ts › khoaTuTroChoi` (máy chủ) và iOS ("<nn>:<chữ>" ⇒ k = "w:<chữ>"). */
export function khoaTu(nn: NnGame, chu: string): string {
  const s = chu.normalize('NFC').trim().replace(/\s+/g, ' ');
  return `w:${nn === 'en' ? s.toLowerCase() : s}`.slice(0, 90);
}
const TEN_BAI = (n: number) => `Bài ${n}`;

function tuMayChu(nn: NnGame, t: TuBoAnh, i: number): MucTroChoi {
  const doc = t.doc ?? '';
  const jp = nn !== 'en' && doc && coKanji(t.chu) ? `{${t.chu}|${doc}}` : t.chu;
  return {
    id: 100_000 + i, k: t.k, bo: t.bo, chu: t.chu, jp, doc, ro: nn === 'ja' ? '' : doc, nghia: t.nghia, anh: t.anh,
    loai: t.loai ?? '', hienAnh: !!t.anh, chonAnh: t.chonAnh,
  };
}

export type KhoTu = { nn: NnGame; bo: BoDe[]; tu: MucTroChoi[]; loi: string | null };
const khoTu = new Map<NnGame, Promise<KhoTu>>();

/** Kho từ có ảnh của một ngôn ngữ. Nhật: Dekiru (trong gói, chạy không mạng) + chủ đề (máy chủ). Anh/Trung: máy chủ. */
export function taiKhoTu(nn: NnGame): Promise<KhoTu> {
  const co = khoTu.get(nn);
  if (co) return co;
  const p = (async (): Promise<KhoTu> => {
    const [loc, mc, dk] = await Promise.all([
      taiLoaiAnh(),
      api.get(`/ctlanguage/tro-choi/bo-anh/${nn}`, { params: { khongAnh: 1 } }).then((r) => r.data?.data as BoAnhMayChu).catch(() => null),
      nn === 'ja' ? import('./du-lieu/dekiru-b1-10.json').then((m) => ((m.default ?? m) as { tu: TuDekiru[] }).tu) : Promise.resolve([] as TuDekiru[]),
    ]);
    const bo: BoDe[] = [];
    const tu: MucTroChoi[] = [];
    if (dk.length) {
      for (let n = 1; n <= 10; n++) bo.push({ ma: `dk${n}`, ten: TEN_BAI(n), nhom: 'dekiru', soTu: dk.filter((m) => m.n === n).length });
      // Khoá sổ nhớ theo CHỮ (`w:<chữ>`, như máy chủ + iOS) — không theo id thẻ sách học.
      for (const m of dk) tu.push({ ...m, k: khoaTu('ja', m.chu), bo: [`dk${m.n}`], ...hopTroAnh(loc, 'ja', m) });
    }
    if (mc) {
      for (const b of mc.bo) bo.push({ ma: b.ma, ten: b.ten, nhom: b.ma.startsWith('bs-') ? 'bo-sung' : 'chu-de', soTu: b.soTu });
      mc.tu.forEach((t, i) => tu.push(tuMayChu(nn, t, i)));
    }
    const loi = !mc ? (dk.length ? chuLuc(CHU).loiChuDe : chuLuc(CHU).loiTu) : null;
    if (!mc) khoTu.delete(nn); // lần sau thử lại
    return { nn, bo, tu, loi };
  })();
  khoTu.set(nn, p);
  return p;
}

type CauDekiru = { id: string; n: number; q: string; noi?: string; lc: string[]; da: number; gt: string; nhom: string; hd?: boolean };
type DoiDapMayChu = { capCo: { cap: string; ten: string; soCau: number }[]; cau: { id: string; cap: string; tieuDe: string; h: string; lc: string[]; da: number; gt: string }[] };
export type KhoCau = { nn: NnGame; bo: BoDe[]; cau: CauDoiDap[]; loi: string | null };
const khoCau = new Map<string, Promise<KhoCau>>();

/** Đề Đối Đáp. Nhật: trắc nghiệm Dekiru Bài 1–10 (trong gói). Mọi ngôn ngữ: thư viện ngữ pháp theo cấp (máy chủ). */
export function taiKhoCau(nn: NnGame): Promise<KhoCau> {
  const co = khoCau.get(nn);
  if (co) return co;
  const p = (async (): Promise<KhoCau> => {
    const dk = nn === 'ja'
      ? await import('./du-lieu/dekiru-doi-dap-b1-10.json').then((m) => ((m.default ?? m) as { cau: CauDekiru[] }).cau)
      : [];
    const bo: BoDe[] = [];
    const cau: CauDoiDap[] = [];
    for (let n = 1; n <= (dk.length ? 10 : 0); n++) bo.push({ ma: `dk${n}`, ten: TEN_BAI(n), nhom: 'dekiru', soTu: dk.filter((c) => c.n === n).length });
    for (const c of dk) cau.push({ k: c.id.slice(0, 90), bo: [`dk${c.n}`], de: c.q, noi: c.noi, lc: c.lc, da: c.da, gt: c.gt, hd: !!c.hd, nhom: c.nhom });
    // Thư viện ngữ pháp: nạp mọi cấp có câu (mỗi cấp một lần gọi — tệp tĩnh, máy chủ nhớ đệm 1 giờ).
    let loi: string | null = null;
    try {
      const dau = (await api.get(`/ctlanguage/tro-choi/doi-dap/${nn}`)).data?.data as DoiDapMayChu;
      const caps = dau.capCo.map((c) => c.cap);
      const tat = caps.length > 1 ? ((await api.get(`/ctlanguage/tro-choi/doi-dap/${nn}`, { params: { cap: caps.join(',') } })).data?.data as DoiDapMayChu) : dau;
      for (const c of dau.capCo) bo.push({ ma: `cap:${c.cap}`, ten: c.ten, nhom: 'cap', soTu: c.soCau });
      for (const c of tat.cau) {
        // Chỉ ĐỌC TO đề thuần ngoại ngữ: có chỗ trống, có chữ Việt ("Sắp xếp đúng: …"), hay (ja/zh) lẫn chữ La-tinh ⇒ không đọc.
        const docDuoc = !/_{2,}|＿/.test(c.h) && !/[À-ỹđĐ]/.test(c.h) && (nn === 'en' || !/[A-Za-z]/.test(c.h));
        cau.push({ k: c.id, bo: [`cap:${c.cap}`], de: c.h, noi: docDuoc ? c.h : undefined, lc: c.lc, da: c.da, gt: c.gt, hd: false, nhom: c.tieuDe });
      }
    } catch {
      loi = dk.length ? chuLuc(CHU).loiNguPhap : chuLuc(CHU).loiCau;
      khoCau.delete(nn);
    }
    return { nn, bo, cau, loi };
  })();
  khoCau.set(nn, p);
  return p;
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

// ─── Sổ nhớ Leitner — dùng chung mọi trò, đồng bộ tài khoản ──────────────────────────────────────────────────────

/** Hộp 0 = chưa gặp. Đúng ⇒ lên một hộp, hẹn gặp lại sau khoảng của hộp; sai ⇒ về hộp 1, gặp lại sau 10 phút.
 *  ĐÚNG luật `soNhoThuan.ts › traLoi` của máy chủ (vectơ thử ở soNhoThuan.test.ts) — iOS làm y hệt. */
export const KHOANG_HOP_MS = [0, 10 * 60_000, 86_400_000, 3 * 86_400_000, 7 * 86_400_000, 16 * 86_400_000];
export const HOP_CAO_NHAT = KHOANG_HOP_MS.length - 1;
export const TEN_HOP = (lg: Lg) => ([CHU[lg].hop0, CHU[lg].hop1, CHU[lg].hop2, CHU[lg].hop3, CHU[lg].hop4, CHU[lg].hop5]);

/** h = hộp · d = hạn ôn (ms) · s = số lần sai · c = lúc sửa (ms, để gộp "mới hơn thắng"). */
type O = { h: number; d: number; s?: number; c?: number };
export type SoNho = Record<string, O>;

const doc = <T,>(khoa: string, macDinh: T): T => {
  try { const v = localStorage.getItem(khoa); return v ? (JSON.parse(v) as T) : macDinh; } catch { return macDinh; }
};
const ghi = (khoa: string, v: unknown) => { try { localStorage.setItem(khoa, JSON.stringify(v)); } catch { /* chế độ riêng tư / đầy */ } };
const xoa = (khoa: string) => { try { localStorage.removeItem(khoa); } catch { /* riêng tư */ } };

/** Người đang chơi (null = khách). Sổ của mỗi tài khoản nằm riêng — đổi tài khoản trên cùng máy không lẫn sổ. */
let uidSo: number | null = null;
const KHOA_SO = (nn: NnGame, uid = uidSo) => `ctl:tro-choi:so-nho:${nn}${uid ? `:u${uid}` : ''}`;
const KHOA_CHO = (nn: NnGame, uid: number) => `ctl:tro-choi:so-nho-cho:${nn}:u${uid}`;
const KHOA_MOC = (nn: NnGame, uid: number) => `ctl:tro-choi:so-nho-moc:${nn}:u${uid}`;
export function docSoNho(nn: NnGame): SoNho {
  const so = doc<SoNho>(KHOA_SO(nn), {});
  // Nguyên mẫu 29/11 (chưa phát hành) khoá theo id thẻ Dekiru `t:<bài>:<chữ gốc>` ⇒ đổi sang khoá theo chữ một lần.
  if (nn === 'ja' && Object.keys(so).some((k) => k.startsWith('t:'))) {
    for (const [k, o] of Object.entries(so)) {
      if (!k.startsWith('t:')) continue;
      delete so[k];
      const chu = k.replace(/^t:\d+:/, '').replace(/［[^］]*］\s*\d?/g, '').replace(/[（()）]/g, '').trim().replace(/\s*\d$/, '');
      const moi = khoaTu('ja', chu);
      if (chu && (!so[moi] || lucSua(o) > lucSua(so[moi]!))) so[moi] = o;
    }
    ghi(KHOA_SO(nn), so);
  }
  return so;
}

/** Lúc sửa của bản ghi cũ (trước 29/11 chưa lưu `c`) — suy từ hạn: d = lúc trả lời + khoảng của hộp. */
const lucSua = (o: O) => o.c ?? Math.max(Date.UTC(2026, 0, 1), o.d - (KHOANG_HOP_MS[Math.max(1, o.h)] ?? 0));

const nghe = new Set<() => void>();
const baoDoi = () => nghe.forEach((f) => f());
let henDay: ReturnType<typeof setTimeout> | null = null;

/** Ghi một lượt trả lời vào sổ. Trả hộp mới. */
export function ghiTraLoi(nn: NnGame, k: string, dung: boolean): number {
  const so = docSoNho(nn);
  const cu = so[k] ?? { h: 0, d: 0 };
  const h = dung ? Math.min(HOP_CAO_NHAT, Math.max(1, cu.h + 1)) : 1;
  const nay = Date.now();
  so[k] = { h, d: nay + KHOANG_HOP_MS[dung ? h : 1]!, s: (cu.s ?? 0) + (dung ? 0 : 1), c: nay };
  ghi(KHOA_SO(nn), so);
  if (uidSo) {
    const uid = uidSo;
    const cho = new Set(doc<string[]>(KHOA_CHO(nn, uid), []));
    cho.add(k);
    ghi(KHOA_CHO(nn, uid), [...cho]);
    if (henDay) clearTimeout(henDay);
    henDay = setTimeout(() => { void dongBoSoNho(nn); }, 4000);
  }
  return h;
}

type TheMayChu = { k: string; h: number; han: string; s: number; capNhat: string };
const dangDongBo = new Map<string, Promise<void>>();

/**
 * Đồng bộ sổ nhớ của `nn` với tài khoản: gộp sổ khách (nếu có) → đẩy thẻ chờ (≤ 500/lô) → kéo phần đổi theo mốc → gộp
 * "lúc sửa mới hơn thắng". Lỗi mạng ⇒ giữ hàng chờ, lần sau đẩy tiếp. Khách ⇒ không làm gì.
 */
export function dongBoSoNho(nn: NnGame): Promise<void> {
  const uid = uidSo;
  if (!uid) return Promise.resolve();
  const khoaViec = `${nn}:${uid}`;
  const dang = dangDongBo.get(khoaViec);
  if (dang) return dang;
  const viec = (async () => {
    // 1. Sổ khách trên máy này ⇒ gộp vào sổ tài khoản (một lần), rồi xoá sổ khách.
    const khach = doc<SoNho>(KHOA_SO(nn, null), {});
    if (Object.keys(khach).length) {
      const so = doc<SoNho>(KHOA_SO(nn, uid), {});
      const cho = new Set(doc<string[]>(KHOA_CHO(nn, uid), []));
      for (const [k, o] of Object.entries(khach)) {
        if (!so[k] || lucSua(o) > lucSua(so[k]!)) { so[k] = { ...o, c: lucSua(o) }; cho.add(k); }
      }
      ghi(KHOA_SO(nn, uid), so);
      ghi(KHOA_CHO(nn, uid), [...cho]);
      xoa(KHOA_SO(nn, null));
    }
    // 2. Đẩy hàng chờ.
    for (let vong = 0; vong < 40; vong++) {
      const cho = doc<string[]>(KHOA_CHO(nn, uid), []);
      if (!cho.length || uidSo !== uid) break;
      const so = doc<SoNho>(KHOA_SO(nn, uid), {});
      const lo = cho.slice(0, 500).filter((k) => so[k] && k.length <= 90 && !k.includes('|'));
      const muc = lo.map((k) => { const o = so[k]!; return { k, h: o.h, han: new Date(o.d).toISOString(), s: o.s ?? 0, capNhat: new Date(lucSua(o)).toISOString() }; });
      if (muc.length) await api.put('/ctlanguage/tro-choi/so-nho', { nn, muc });
      // Bỏ khỏi hàng chờ đúng thẻ đã gửi mà KHÔNG bị sửa thêm trong lúc gửi.
      const sauGui = doc<SoNho>(KHOA_SO(nn, uid), {});
      const daGui = new Map(muc.map((m) => [m.k, m.capNhat]));
      const conLai = doc<string[]>(KHOA_CHO(nn, uid), []).filter((k) => {
        if (!cho.slice(0, 500).includes(k)) return true;
        const o = sauGui[k];
        return !!o && daGui.has(k) && new Date(lucSua(o)).toISOString() !== daGui.get(k);
      });
      ghi(KHOA_CHO(nn, uid), conLai);
    }
    // 3. Kéo phần đổi.
    let moc = doc<string>(KHOA_MOC(nn, uid), '0');
    for (let vong = 0; vong < 30; vong++) {
      const r = await api.get('/ctlanguage/tro-choi/so-nho', { params: { nn, tu: moc } });
      const d = r.data?.data as { muc: TheMayChu[]; moc: string; conNua: boolean };
      if (uidSo !== uid) return;
      if (d?.muc?.length) {
        const so = doc<SoNho>(KHOA_SO(nn, uid), {});
        for (const t of d.muc) {
          const c = Date.parse(t.capNhat), dd = Date.parse(t.han);
          if (!Number.isFinite(c) || !Number.isFinite(dd)) continue;
          if (!so[t.k] || c > lucSua(so[t.k]!)) so[t.k] = { h: t.h, d: dd, s: t.s, c };
        }
        ghi(KHOA_SO(nn, uid), so);
      }
      moc = d?.moc ?? moc;
      ghi(KHOA_MOC(nn, uid), moc);
      if (!d?.conNua) break;
    }
  })().catch(() => { /* mất mạng / 429 — hàng chờ còn nguyên */ }).finally(() => { dangDongBo.delete(khoaViec); baoDoi(); });
  dangDongBo.set(khoaViec, viec);
  return viec;
}

/**
 * Gắn sổ nhớ của `nn` vào tài khoản đang đăng nhập + đồng bộ khi mở trang / đổi tài khoản. Trả số "phiên bản" đổi mỗi lần
 * sổ đổi (để trang đếm lại hộp) và trạng thái hiển thị.
 */
export function useSoNho(nn: NnGame | null): { phien: number; dangNhap: boolean } {
  const uid = useAuthStore((s) => (s.isAuthenticated ? s.user?.id ?? null : null));
  const [phien, setPhien] = useState(0);
  useEffect(() => {
    uidSo = uid;
    const f = () => setPhien((x) => x + 1);
    nghe.add(f);
    f();
    if (uid && nn) void dongBoSoNho(nn);
    return () => { nghe.delete(f); };
  }, [uid, nn]);
  return { phien, dangNhap: !!uid };
}

/**
 * Xếp đề theo SỔ NHỚ: từ tới hạn ôn (hộp thấp trước) → từ mới (trộn ~2 ôn : 1 mới) → từ chưa tới hạn. Trong mỗi nhóm
 * xáo theo seed. Đây là "lặp lại ngắt quãng" của mọi trò: ván nào cũng gặp lại đúng những mục sắp quên trước.
 */
export function xepTheoSoNho<T extends MucCoKhoa>(de: T[], so: SoNho, r: SinhSo, tiLeMoi = 0.35): T[] {
  const nay = Date.now();
  const toiHan: T[] = [], moi: T[] = [], chua: T[] = [];
  for (const m of r.xao(de.slice().sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : 0)))) {
    const o = so[m.k];
    if (!o || o.h === 0) moi.push(m);
    else if (o.d <= nay) toiHan.push(m);
    else chua.push(m);
  }
  toiHan.sort((a, b) => (so[a.k]!.h - so[b.k]!.h) || (so[a.k]!.d - so[b.k]!.d));
  const ra: T[] = [];
  let i = 0, j = 0;
  while (i < toiHan.length || j < moi.length) {
    const layMoi = j < moi.length && (i >= toiHan.length || ra.length * tiLeMoi > j);
    ra.push(layMoi ? moi[j++]! : toiHan[i++]!);
  }
  return ra.concat(chua);
}

export function demSoNho(de: MucCoKhoa[], so: SoNho) {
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

// ─── Lựa chọn ở sảnh (nhớ trên máy, theo trò × ngôn ngữ) ─────────────────────────────────────────────────────────

export type LuaChon = { bo: string[]; cheDo: CheDo; cachHien: CachHien; kana: boolean };
const KHOA_LC = (game: string, nn: NnGame) => `ctl:tro-choi:lua-chon:${game}${nn === 'ja' ? '' : `:${nn}`}`;
export function docLuaChon(game: string, nn: NnGame, macDinh: LuaChon): LuaChon {
  const v = doc<Partial<LuaChon> & { bai?: number[] }>(KHOA_LC(game, nn), {});
  // Nguyên mẫu 29/11 lưu `bai: [1,2,3]` (Dekiru) — đổi sang mã bộ.
  const bo = v.bo ?? (v.bai ? v.bai.map((n) => `dk${n}`) : undefined);
  const { bai: _bo, ...con } = v;
  return { ...macDinh, ...con, ...(bo ? { bo } : {}) };
}
export const ghiLuaChon = (game: string, nn: NnGame, l: LuaChon) => ghi(KHOA_LC(game, nn), l);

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
export const boFuri = (s: string) => s.replace(/\{([^|}]+)\|([^}]+)\}/g, '$1');

/** Mồi nhử cho một từ: khác chữ, khác nghĩa, khác ảnh; ưu tiên cùng bộ (dễ nhầm hơn ⇒ nhớ kỹ hơn). `canAnh` ⇒ chỉ lấy từ chọn-ảnh được. */
export function chonMoi(dich: MucTroChoi, kho: MucTroChoi[], n: number, r: SinhSo, canAnh = false): MucTroChoi[] {
  const ra: MucTroChoi[] = [];
  const nghia = (m: MucTroChoi) => m.nghia.toLowerCase();
  const trung = (m: MucTroChoi) => (canAnh && !m.chonAnh) || m.chu === dich.chu || nghia(m) === nghia(dich) || (!!m.anh && m.anh === dich.anh) || (!!m.doc && m.doc === dich.doc)
    || ra.some((x) => x.chu === m.chu || nghia(x) === nghia(m) || (!!m.anh && x.anh === m.anh));
  const cungBo = r.xao(kho.filter((m) => m.bo.some((b) => dich.bo.includes(b))));
  const khac = r.xao(kho.filter((m) => !m.bo.some((b) => dich.bo.includes(b))));
  for (const m of cungBo.concat(khac)) { if (ra.length >= n) break; if (!trung(m)) ra.push(m); }
  return ra;
}

/** Bỏ mục trùng chữ (Dekiru và chủ đề cùng có một từ) — giữ mục đứng trước. */
export function boTrungChu<T extends { chu: string }>(ds: T[]): T[] {
  const co = new Set<string>();
  return ds.filter((m) => (co.has(m.chu) ? false : (co.add(m.chu), true)));
}
