/**
 * CT Language — GỌI CUONGMINI THEO BÀI HỌC (08/12/2026): phần THUẦN (test được, không mạng/CSDL/AI).
 *
 * Người học chọn MỘT hoặc NHIỀU bài Dekiru (できる日本語 — JPD113 = Bài 1–3, JPD123 = Bài 4–7) và một chế độ:
 *   · `phan-xa`  — Luyện phản xạ: CuongMini hỏi–đáp nhanh, đi lần lượt cho tới khi PHỦ HẾT mọi điểm ngữ pháp (ポイント)
 *                  và nhóm từ của các bài đã chọn; điểm nói sai được quay lại; điểm có câu hỏi TRANH (đề thi nói) thì hỏi
 *                  bằng tranh (app hiện ảnh + thẻ thông tin).
 *   · `nhap-vai` — Nhập vai: dựng lại từng cảnh hội thoại của bài, người học đóng một vai.
 * (Thi nói thử JPD là màn riêng đã có — app chỉ chuyển sang.)
 *
 * Máy chủ KHÔNG giữ trạng thái: mỗi lượt app gửi lại `tienDo` (máy chủ trả ở sự kiện `phu`), máy chủ làm sạch theo
 * danh sách điểm dựng từ dữ liệu bài (`/sach-hoc/dekiru/bai-<n>.json` — cùng nguồn web/app, `hocLieu/sachHoc.ts`).
 * Model ghi thêm `"dat"` (người học vừa nói đúng điểm đang luyện?) và `"chuyen"` (đã hỏi sang điểm kế?) vào JSON sau `###`.
 *
 *   npx tsx --test src/services/ctlanguage/goiTheoBaiThuan.test.ts
 */
import type { ChuDe } from '../ielts/troChuyen/chuDe.js';
import type { MetaLuot } from '../ielts/troChuyen/luong.js';

export type CheDoBai = 'phan-xa' | 'nhap-vai';
export const CHE_DO_BAI: readonly CheDoBai[] = ['phan-xa', 'nhap-vai'];
export interface PhamVi { sach: 'dekiru'; bai: number[] }

/** Bài Dekiru có dữ liệu luyện nói (Bài 0 = bảng chữ; 25/40/55… = thi thử, không có ngữ pháp riêng). */
export const BAI_TOI_DA = 57;
export const SO_BAI_CHON_TOI_DA = 12;

/** Các nhóm chọn nhanh — đúng phạm vi môn ở ĐH FPT. */
export const NHOM_NHANH = [
  { id: 'jpd113', ten: 'JPD113 · Bài 1–3', bai: [1, 2, 3], capThi: 'JPD113-NOI' },
  { id: 'jpd123', ten: 'JPD123 · Bài 4–7', bai: [4, 5, 6, 7], capThi: 'JPD123-NOI' },
] as const;

/* ── Dữ liệu bài (khối của sách học) ───────────────────────────────────── */

export interface MucBaiTho { id: string; kind?: string; title?: string; blocks?: unknown[] }
type Khoi = Record<string, unknown> & { t?: string };

/** `{私|わたし}` ⇒ 私 (chữ hiện) · bỏ gạch markdown `~~…~~`, `**`. */
export const boFuri = (s: unknown) => String(s ?? '').replace(/\{([^|{}]+)\|([^{}]+)\}/g, '$1').replace(/~~[^~]*~~/g, '').replace(/\*\*/g, '').trim();
/** `{私|わたし}` ⇒ わたし (cách đọc). */
export const docFuri = (s: unknown) => String(s ?? '').replace(/\{([^|{}]+)\|([^{}]+)\}/g, '$2').replace(/~~[^~]*~~/g, '').replace(/\*\*/g, '').trim();

export interface TranhHoi {
  /** id đề + số bước (để không hỏi lặp). */
  ma: string;
  de: string;
  anh: string;
  moTaAnh: string;
  goiY: string[];
  hoi: string;
  hien?: string;
  mau: string;
}

export interface MauCau { cong: string; vi: string; vd: { jp: string; vi: string }[] }
export interface TuBai { ma: string; w: string; doc: string; vi: string; ex?: string }
export interface DongCanh { ai: string; jp: string; vi: string }

export interface DiemPhu {
  id: string;
  bai: number;
  loai: 'mau' | 'tu' | 'canh';
  ten: string;
  /** Số ポイント của sách (mẫu câu) — khớp `pt` của câu hỏi tranh trong đề thi nói. */
  pt?: number;
  mau?: MauCau[];
  /** Bảng/quy tắc phụ (đọc giờ, số đếm…) — vài dòng. */
  bang?: string[];
  tu?: TuBai[];
  canh?: { dong: DongCanh[]; vaiMinh: string; vaiBan: string };
  tranh?: TranhHoi[];
}

const BO_TIEU_DE_NP = /^(Tổng|Luyện|Học xong|Trọn bộ|Thể て|Nền|Bảng|Trước tiên|できる)/i;
const LAY_TIEU_DE_NP = /ポイント\s*\d+|^[①-⑳]|^Chuẩn bị|^Số đếm/;
const BO_NHOM_TU = /nghe hiểu/i;
const TU_MOI_NHOM = 8;

function khoi(l: MucBaiTho | undefined): Khoi[] {
  return Array.isArray(l?.blocks) ? (l!.blocks as Khoi[]).filter((b) => b && typeof b === 'object') : [];
}
const chuoi = (v: unknown, n = 300) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

/** Chia khối theo tiêu đề `h`. */
function theoTieuDe(ds: Khoi[]): { tieuDe: string; khoi: Khoi[] }[] {
  const ra: { tieuDe: string; khoi: Khoi[] }[] = [];
  for (const b of ds) {
    if (b.t === 'h') ra.push({ tieuDe: chuoi(b.text, 200), khoi: [] });
    else if (ra.length) ra[ra.length - 1]!.khoi.push(b);
    else ra.push({ tieuDe: '', khoi: [b] });
  }
  return ra;
}

/** Mẫu câu (ポイント) của một bài từ bài `b<n>-ngu-phap`. */
export function diemMau(bai: number, ds: MucBaiTho[]): DiemPhu[] {
  const l = ds.find((x) => x.id === `b${bai}-ngu-phap`);
  const ra: DiemPhu[] = [];
  let k = 0;
  for (const muc of theoTieuDe(khoi(l))) {
    const td = boFuri(muc.tieuDe);
    if (!td || BO_TIEU_DE_NP.test(td) || !LAY_TIEU_DE_NP.test(td)) continue;
    k++;
    const mau: MauCau[] = [];
    const bang: string[] = [];
    for (const b of muc.khoi) {
      if (b.t === 'patterns' && Array.isArray(b.rows)) {
        for (const r of b.rows as Khoi[]) {
          const vd = (Array.isArray(r.examples) ? r.examples as Khoi[] : []).slice(0, 2).map((e) => ({ jp: boFuri(e.en), vi: chuoi(e.vi, 160) })).filter((e) => e.jp);
          if (chuoi(r.formula)) mau.push({ cong: boFuri(r.formula), vi: chuoi(r.vi, 200), vd });
        }
      } else if (b.t === 'rule' && chuoi(b.formula)) {
        mau.push({ cong: boFuri(b.formula), vi: chuoi(b.vi, 200), vd: [] });
      } else if (b.t === 'examples' && Array.isArray(b.items) && bang.length < 6) {
        for (const e of (b.items as Khoi[]).slice(0, 3)) if (boFuri(e.en)) bang.push(`${boFuri(e.en)} — ${chuoi(e.vi, 120)}`);
      } else if (b.t === 'table' && Array.isArray(b.rows) && bang.length < 6) {
        for (const r of (b.rows as unknown[]).slice(0, 5)) if (Array.isArray(r)) bang.push(r.map((c) => boFuri(c)).filter(Boolean).join(' · ').slice(0, 160));
      }
    }
    if (!mau.length && !bang.length) continue;
    const so = td.match(/^ポイント\s*(\d+)/);
    const pt = so ? Number(so[1]) : undefined;
    ra.push({
      id: pt ? `pt-${pt}` : `b${bai}-np-${k}`, bai, loai: 'mau', ten: td.slice(0, 120), ...(pt ? { pt } : {}),
      mau: mau.slice(0, 8), ...(bang.length ? { bang: bang.slice(0, 6) } : {}),
    });
  }
  return ra;
}

/** Từ vựng của bài theo nhóm (mỗi điểm ≤ 8 từ). */
export function diemTu(bai: number, ds: MucBaiTho[]): DiemPhu[] {
  const l = ds.find((x) => x.id === `b${bai}-tu-vung`);
  const ra: DiemPhu[] = [];
  let k = 0;
  let w = 0;
  for (const muc of theoTieuDe(khoi(l))) {
    const tu: TuBai[] = [];
    for (const b of muc.khoi) {
      if (b.t !== 'vocab' || !Array.isArray(b.items)) continue;
      for (const it of b.items as Khoi[]) {
        const goc = chuoi(it.w, 80);
        if (!goc) continue;
        w++;
        tu.push({ ma: `b${bai}-w${w}`, w: boFuri(goc), doc: docFuri(goc), vi: chuoi(it.vi, 120), ...(chuoi(it.ex) ? { ex: boFuri(it.ex) } : {}) });
      }
    }
    if (!tu.length || BO_NHOM_TU.test(muc.tieuDe)) continue;
    k++;
    const ten = boFuri(muc.tieuDe).replace(/\s*\(\d+[–-]\d+.*\)$/, '') || `Nhóm từ ${k}`;
    const phan = Math.ceil(tu.length / TU_MOI_NHOM);
    for (let p = 0; p < phan; p++) {
      ra.push({
        id: phan > 1 ? `b${bai}-tu-${k}-${p + 1}` : `b${bai}-tu-${k}`, bai, loai: 'tu',
        ten: `Từ vựng: ${ten}${phan > 1 ? ` (${p + 1}/${phan})` : ''}`.slice(0, 120), tu: tu.slice(p * TU_MOI_NHOM, (p + 1) * TU_MOI_NHOM),
      });
    }
  }
  return ra;
}

/** Cảnh hội thoại của bài (`b<n>-hoi-thoai`) — CuongMini đóng vai người nói câu đầu, người học vai còn lại. */
export function diemCanh(bai: number, ds: MucBaiTho[]): DiemPhu[] {
  const l = ds.find((x) => x.id === `b${bai}-hoi-thoai`);
  const ra: DiemPhu[] = [];
  let k = 0;
  for (const b of khoi(l)) {
    if (b.t !== 'dialogue' || !Array.isArray(b.lines)) continue;
    const dong = (b.lines as Khoi[]).map((x) => ({ ai: boFuri(x.who) || '?', jp: boFuri(x.text), vi: chuoi(x.vi, 200) })).filter((x) => x.jp);
    if (dong.length < 1) continue;
    k++;
    const nguoi = [...new Set(dong.map((d) => d.ai))];
    // Một người nói (độc thoại: tự giới thiệu…) ⇒ người học nói vai đó, CuongMini là người nghe.
    const vaiMinh = nguoi.length > 1 ? dong[0]!.ai : 'người nghe';
    const vaiBan = nguoi.length > 1 ? nguoi.find((x) => x !== vaiMinh)! : nguoi[0]!;
    ra.push({ id: `b${bai}-canh-${k}`, bai, loai: 'canh', ten: `Cảnh: ${boFuri(b.title) || `Hội thoại ${k}`}`.slice(0, 120), canh: { dong: dong.slice(0, 16), vaiMinh, vaiBan } });
  }
  return ra;
}

/**
 * Danh sách điểm cần phủ theo THỨ TỰ luyện. Phản xạ: trong mỗi bài, mẫu câu đi theo sách, cứ 2 mẫu chen 1 nhóm từ
 * (đỡ đơn điệu), bài trước xong mới sang bài sau. Nhập vai: các cảnh theo sách.
 */
export function dsDiem(phamVi: PhamVi, duLieu: Map<number, MucBaiTho[]>, cheDo: CheDoBai, tranh: Map<number, TranhHoi[]> = new Map()): DiemPhu[] {
  const ra: DiemPhu[] = [];
  for (const n of phamVi.bai) {
    const ds = duLieu.get(n) ?? [];
    if (cheDo === 'nhap-vai') { ra.push(...diemCanh(n, ds)); continue; }
    const mau = diemMau(n, ds).map((d) => (d.pt && tranh.get(d.pt)?.length ? { ...d, tranh: tranh.get(d.pt)!.slice(0, 4) } : d));
    const tu = diemTu(n, ds);
    let i = 0, j = 0;
    while (i < mau.length || j < tu.length) {
      for (let c = 0; c < 2 && i < mau.length; c++) ra.push(mau[i++]!);
      if (j < tu.length) ra.push(tu[j++]!);
    }
  }
  return ra;
}

/* ── Phạm vi + tiến độ (app gửi lên — làm sạch) ─────────────────────── */

export function docPhamVi(raw: unknown): PhamVi | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if ((r.sach ?? 'dekiru') !== 'dekiru') return null;
  const ds = (Array.isArray(r.bai) ? r.bai : [r.bai]).map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= BAI_TOI_DA);
  const bai = [...new Set(ds)].sort((a, b) => a - b).slice(0, SO_BAI_CHON_TOI_DA);
  return bai.length ? { sach: 'dekiru', bai } : null;
}
export const docCheDo = (x: unknown): CheDoBai => (x === 'nhap-vai' ? 'nhap-vai' : 'phan-xa');

export interface LoiGhi { id: string; ban: string; dung: string; viSao: string }
export interface TienDo {
  /** Điểm đang luyện (null = đã phủ hết). */
  dang: string | null;
  /** Điểm đã nói ĐÚNG ít nhất một lần (= đã phủ). */
  dat: string[];
  /** Số lượt đã luyện mỗi điểm. */
  luot: Record<string, number>;
  /** Số lần nói sai mỗi điểm. */
  loi: Record<string, number>;
  /** Vài lỗi gần nhất (để báo cáo). */
  sua: LoiGhi[];
  /** Mã từ (b1-w12) người học đã thật sự nói ra. */
  tuDaNoi: string[];
  /** Câu hỏi tranh đã hỏi. */
  tranhDaHoi: string[];
  /** Câu hỏi tranh ĐANG hiện trên màn (của điểm đang luyện) — null = không tranh. */
  tranh: string | null;
}

export const tienDoRong = (): TienDo => ({ dang: null, dat: [], luot: {}, loi: {}, sua: [], tuDaNoi: [], tranhDaHoi: [], tranh: null });

export function docTienDo(raw: unknown, ds: DiemPhu[]): TienDo {
  const td = tienDoRong();
  const co = new Set(ds.map((d) => d.id));
  const tu = new Set(ds.flatMap((d) => (d.tu ?? []).map((t) => t.ma)));
  const tranh = new Set(ds.flatMap((d) => (d.tranh ?? []).map((t) => t.ma)));
  if (!raw || typeof raw !== 'object') return td;
  const r = raw as Record<string, unknown>;
  const ids = (v: unknown, hop: Set<string>) => [...new Set((Array.isArray(v) ? v : []).map(String).filter((x) => hop.has(x)))];
  const dem = (v: unknown) => {
    const o: Record<string, number> = {};
    if (v && typeof v === 'object') for (const [k, n] of Object.entries(v as Record<string, unknown>)) if (co.has(k) && Number.isFinite(Number(n))) o[k] = Math.max(0, Math.min(99, Math.floor(Number(n))));
    return o;
  };
  td.dang = typeof r.dang === 'string' && co.has(r.dang) ? r.dang : null;
  td.dat = ids(r.dat, co);
  td.luot = dem(r.luot);
  td.loi = dem(r.loi);
  td.tuDaNoi = ids(r.tuDaNoi, tu);
  td.tranhDaHoi = ids(r.tranhDaHoi, tranh);
  const dangD = ds.find((d) => d.id === td.dang);
  td.tranh = typeof r.tranh === 'string' && dangD?.tranh?.some((t) => t.ma === r.tranh) ? r.tranh : null;
  td.sua = (Array.isArray(r.sua) ? r.sua : []).map((x) => x as Record<string, unknown>)
    .filter((x) => x && co.has(String(x.id)))
    .map((x) => ({ id: String(x.id), ban: chuoi(x.ban, 200), dung: chuoi(x.dung, 200), viSao: chuoi(x.viSao, 160) }))
    .filter((x) => x.dung).slice(-20);
  return td;
}

/** Trần lượt cho một điểm — quá trần thì máy chủ tự chuyển (không kẹt mãi một điểm). */
export function tranLuot(d: DiemPhu): number {
  if (d.loai === 'mau') return Math.min(7, Math.max(3, (d.mau?.length ?? 1) + 2));
  if (d.loai === 'canh') return Math.min(12, Math.ceil((d.canh?.dong.length ?? 2) / 2) + 3);
  return 3;
}

/**
 * Điểm kế tiếp (khác `tru`). Ưu tiên: điểm CHƯA luyện theo thứ tự sách — nhưng cứ mỗi 3 điểm mới lại quay về MỘT điểm
 * đã nói sai mà chưa đạt (sai nhiều nhất trước). Hết điểm mới ⇒ điểm sai chưa đạt ⇒ điểm đã luyện chưa đạt ⇒ null (xong).
 */
export function chonKe(ds: DiemPhu[], td: TienDo, tru: string | null = td.dang): DiemPhu | null {
  const dat = new Set(td.dat);
  const conLai = ds.filter((d) => d.id !== tru && !dat.has(d.id));
  const moi = conLai.filter((d) => !td.luot[d.id]);
  const sai = conLai.filter((d) => (td.loi[d.id] ?? 0) > 0 && (td.luot[d.id] ?? 0) > 0).sort((a, b) => (td.loi[b.id] ?? 0) - (td.loi[a.id] ?? 0));
  const daLuyen = ds.filter((d) => td.luot[d.id]).length;
  if (moi.length && sai.length && daLuyen > 0 && daLuyen % 4 === 3) return sai[0]!;
  return moi[0] ?? sai[0] ?? conLai.find((d) => (td.luot[d.id] ?? 0) > 0) ?? null;
}

/** Các mã từ của phạm vi xuất hiện trong câu người học (khớp chữ hiện hoặc cách đọc, ≥ 2 ký tự). */
export function tuTrongCau(cau: string, ds: DiemPhu[]): string[] {
  const s = cau.replace(/\s+/g, '');
  if (!s) return [];
  const ra: string[] = [];
  for (const d of ds) for (const t of d.tu ?? []) {
    const bien = [t.w, t.doc].flatMap((x) => {
      const goc = x.replace(/[〜～~]/g, '').replace(/\s+/g, '');
      const bo = goc.replace(/（[^）]*）|\([^)]*\)/g, '');
      const co = goc.replace(/[（()）]/g, '');
      return [bo, co];
    }).filter((x) => x.length >= 2);
    if (bien.some((x) => s.includes(x))) ra.push(t.ma);
  }
  return ra;
}

/** Tranh đang hiện (của điểm đang luyện). */
export function tranhDangHien(ds: DiemPhu[], td: TienDo): TranhHoi | null {
  return td.tranh ? ds.find((d) => d.id === td.dang)?.tranh?.find((t) => t.ma === td.tranh) ?? null : null;
}

/**
 * Đặt điểm đang luyện = `id` (hoặc null): nếu điểm có câu hỏi tranh chưa hỏi ⇒ tranh đó thành tranh đang hiện (và tính là
 * đã hỏi — lời model / câu mở đầu hỏi đúng câu đó).
 */
export function vaoDiem(ds: DiemPhu[], td: TienDo, id: string | null): TienDo {
  const d = id ? ds.find((x) => x.id === id) ?? null : null;
  const t = tranhKe(d, td);
  return { ...td, dang: d?.id ?? null, tranh: t?.ma ?? null, tranhDaHoi: t ? [...td.tranhDaHoi, t.ma] : td.tranhDaHoi };
}

/** Câu hỏi tranh kế của điểm (chưa hỏi). */
export function tranhKe(d: DiemPhu | null | undefined, td: TienDo): TranhHoi | null {
  if (!d?.tranh?.length) return null;
  const da = new Set(td.tranhDaHoi);
  return d.tranh.find((t) => !da.has(t.ma)) ?? null;
}

/**
 * Cập nhật tiến độ sau MỘT lượt nói (sau khi model trả lời). `keId` = điểm kế đã đưa vào prompt lượt này.
 * Chuyển điểm khi model báo `chuyen`, hoặc (model không ghi `chuyen`) khi người học nói đúng, hoặc khi chạm trần lượt.
 */
export function capNhatTienDo(ds: DiemPhu[], td0: TienDo, o: { meta: Pick<MetaLuot, 'sua' | 'dat' | 'chuyen'>; nghe: string; keId: string | null }): { td: TienDo; daChuyen: boolean } {
  let td: TienDo = { ...td0, dat: [...td0.dat], luot: { ...td0.luot }, loi: { ...td0.loi }, sua: [...td0.sua], tuDaNoi: [...td0.tuDaNoi], tranhDaHoi: [...td0.tranhDaHoi] };
  const tu = tuTrongCau(o.nghe, ds);
  if (tu.length) td.tuDaNoi = [...new Set([...td.tuDaNoi, ...tu])].slice(0, 2000);
  const dang = ds.find((d) => d.id === td.dang);
  if (!dang) return { td, daChuyen: false };
  const coNoi = !!o.nghe.trim();
  if (coNoi) td.luot[dang.id] = (td.luot[dang.id] ?? 0) + 1;
  const { dat, chuyen, sua } = o.meta;
  if (dat === true && !td.dat.includes(dang.id)) td.dat.push(dang.id);
  if (coNoi && (dat === false || (dat !== true && sua))) {
    td.loi[dang.id] = (td.loi[dang.id] ?? 0) + 1;
    if (sua) td.sua = [...td.sua, { id: dang.id, ban: sua.ban, dung: sua.dung, viSao: sua.viSao }].slice(-20);
  }
  const quaTran = (td.luot[dang.id] ?? 0) >= tranLuot(dang);
  const daChuyen = chuyen === true || (chuyen === undefined && dat === true) || quaTran;
  if (daChuyen) td = vaoDiem(ds, td, o.keId && o.keId !== dang.id && ds.some((d) => d.id === o.keId) ? o.keId : chonKe(ds, td, dang.id)?.id ?? null);
  return { td, daChuyen };
}

/* ── Prompt + câu mở đầu ──────────────────────────────────────────── */

const tenPhamVi = (p: PhamVi) => {
  const nhom = NHOM_NHANH.find((x) => x.bai.length === p.bai.length && x.bai.every((b, i) => p.bai[i] === b));
  if (nhom) return `${nhom.ten.replace(' · ', ' (')})`;
  const lien = p.bai.every((b, i) => i === 0 || b === p.bai[i - 1]! + 1);
  return lien && p.bai.length > 2 ? `Bài ${p.bai[0]}–${p.bai[p.bai.length - 1]}` : `Bài ${p.bai.join(', ')}`;
};

/** Mô tả MỘT điểm cho prompt (gọn — chỉ điểm đang luyện + điểm kế, không cả danh sách). */
export function moTaDiem(d: DiemPhu, tranh?: TranhHoi | null): string {
  const dong: string[] = [`[${d.id}] Bài ${d.bai} · ${d.ten}`];
  if (d.mau?.length) for (const m of d.mau) dong.push(`  • ${m.cong} — ${m.vi}${m.vd.length ? ` (vd: ${m.vd.map((v) => v.jp).join(' / ')})` : ''}`);
  if (d.bang?.length) dong.push(`  • Bảng/ví dụ: ${d.bang.join(' | ')}`);
  if (d.tu?.length) dong.push(`  • Từ: ${d.tu.map((t) => `${t.w}${t.doc !== t.w ? `(${t.doc})` : ''}=${t.vi.split(/[（(]/)[0]!.trim()}`).join('; ')}`);
  if (d.canh) {
    dong.push(`  • Bạn đóng vai ${d.canh.vaiMinh}; người học đóng vai ${d.canh.vaiBan}. Kịch bản gốc:`);
    for (const x of d.canh.dong) dong.push(`    ${x.ai}: ${x.jp}`);
  }
  if (tranh) {
    dong.push(`  • HỎI BẰNG TRANH (app hiện tranh + thẻ cho người học khi điểm này đang luyện): ${tranh.moTaAnh}`);
    if (tranh.goiY.length) dong.push(`    Thẻ in kèm tranh: ${tranh.goiY.join(' · ')}`);
    dong.push(`    Câu hỏi: ${tranh.hoi} — Đáp mẫu: ${tranh.mau}`);
  }
  return dong.join('\n');
}

/**
 * Chủ đề (ChuDe) cho phòng trò chuyện: luật lượt riêng + điểm đang luyện + điểm kế + phạm vi từ/ngữ pháp được dùng.
 * `cam` = mẫu câu của các bài NGAY SAU phạm vi (không được dùng).
 */
export function chuDeTheoBai(o: {
  phamVi: PhamVi; cheDo: CheDoBai; ds: DiemPhu[]; td: TienDo; ke: DiemPhu | null; cam?: string[]; moDau: string;
}): ChuDe {
  const { phamVi, cheDo, ds, td, ke } = o;
  const dang = ds.find((d) => d.id === td.dang) ?? null;
  const toiDa = phamVi.bai[phamVi.bai.length - 1]!;
  const tuPhamVi = [...new Set(ds.flatMap((d) => (d.tu ?? []).map((t) => t.w)))].slice(0, 260);
  const tongDat = td.dat.length;
  const ten = tenPhamVi(phamVi);
  const phamViChu = [
    `PHẠM VI: できる日本語 ${ten}. Chỉ dùng từ vựng + ngữ pháp từ Bài 1 tới Bài ${toiDa} (người học đã/đang học tới đó); ưu tiên mẫu câu và từ của ${ten}.`,
    ...(tuPhamVi.length ? [`Từ của phạm vi: ${tuPhamVi.join('、')}`] : []),
    ...(o.cam?.length ? [`KHÔNG dùng mẫu của bài sau (chưa học): ${o.cam.slice(0, 24).join(' ／ ')}`] : []),
  ];
  const dangTranh = tranhDangHien(ds, td);
  const keTranh = tranhKe(ke, td);
  const luotDang = dang ? (td.luot[dang.id] ?? 0) : 0;
  const datDang = dang ? td.dat.includes(dang.id) : false;
  const vaiPhanXa = [
    `CHẾ ĐỘ: LUYỆN PHẢN XẠ nói tiếng Nhật theo bài (ôn thi nói JPD ở ĐH FPT). Người học mới học, từng trượt — cần nhịp nhanh, câu ngắn, sửa lỗi rõ.`,
    ...phamViChu,
    `Đã phủ ${tongDat}/${ds.length} điểm.`,
    dang ? `ĐIỂM ĐANG LUYỆN (đã hỏi ${luotDang} lượt${datDang ? ', đã nói đúng ít nhất một lần' : ''}):\n${moTaDiem(dang, dangTranh)}` : 'Mọi điểm đã phủ — ôn nhanh điểm người học hay sai.',
    ke ? `ĐIỂM KẾ TIẾP (khi chuyển thì hỏi câu đầu của điểm này):\n${moTaDiem(ke, keTranh)}` : 'Không còn điểm kế: khi chuyển thì khen, báo đã phủ hết phạm vi và gợi ý bấm "Kết thúc" để xem báo cáo hoặc sang Thi nói thử.',
  ].join('\n');
  const vaiNhapVai = [
    `CHẾ ĐỘ: NHẬP VAI theo hội thoại trong sách (ôn thi nói JPD ở ĐH FPT). Người học mới học — bám kịch bản, cho phép đổi thông tin thật của họ (tên, nước, trường…).`,
    ...phamViChu,
    `Đã xong ${tongDat}/${ds.length} cảnh.`,
    dang ? `CẢNH ĐANG DIỄN (đã ${luotDang} lượt):\n${moTaDiem(dang)}` : 'Mọi cảnh đã xong.',
    ke ? `CẢNH KẾ TIẾP:\n${moTaDiem(ke)}` : 'Không còn cảnh kế: khi xong cảnh này thì khen và gợi ý bấm "Kết thúc" để xem báo cáo.',
  ].join('\n');
  const luatPhanXa = [
    '- Chấm câu người học vừa nói THEO ĐIỂM ĐANG LUYỆN (đúng ngữ pháp, trợ từ, trọn câu です/ます; tên riêng/số liệu là của họ thì không bắt lỗi).',
    '- ĐÚNG ⇒ khen 1–3 chữ tiếng Nhật, rồi: điểm còn dạng (•) chưa luyện ⇒ hỏi MỘT câu ngắn buộc dùng dạng đó; đã luyện đủ các dạng ⇒ CHUYỂN: hỏi câu đầu của ĐIỂM KẾ TIẾP (điểm có "HỎI BẰNG TRANH" thì hỏi đúng câu hỏi tranh đó).',
    '- SAI ⇒ MỘT câu tiếng Việt thật ngắn chỉ đúng chỗ sai, đọc câu đúng bằng tiếng Nhật, rồi nói "Bạn nói lại nhé." — KHÔNG chuyển điểm.',
    '- Sai cùng câu lần thứ hai ⇒ đọc câu đúng chậm, nói "Nói theo mình nhé." — lượt sau dù đúng hay sai cũng chuyển.',
    '- Người học nói tiếng Việt / hỏi / bí ⇒ trả lời 1 câu tiếng Việt + đưa câu mẫu tiếng Nhật để nói theo, rồi hỏi lại.',
    '- Câu hỏi: ngắn, có tình huống thật (về chính người học, bạn bè, tranh), mỗi lượt đúng MỘT câu hỏi ở cuối.',
  ].join('\n');
  const luatNhapVai = [
    '- Nói lời của VAI BẠN theo kịch bản (1–2 câu), chờ người học nói lời vai của họ.',
    '- Người học đúng ý + đúng ngữ pháp ⇒ đi tiếp kịch bản. SAI ⇒ một câu tiếng Việt ngắn chỉ lỗi, đọc câu đúng, "Bạn nói lại nhé." (không đi tiếp).',
    '- Người học đã nói xong MỌI lượt của vai mình trong cảnh ⇒ nói "Xong cảnh!" bằng tiếng Việt rồi CHUYỂN: một câu tiếng Việt giới thiệu CẢNH KẾ TIẾP (tình huống, ai đóng vai ai) và nói câu đầu của vai bạn trong cảnh đó.',
    '- Người học nói tiếng Việt / bí ⇒ nhắc 1 câu tiếng Việt + câu mẫu tiếng Nhật của vai họ để nói theo.',
  ].join('\n');
  return {
    id: `bai-dekiru-${phamVi.bai.join('-')}-${cheDo}`,
    nhom: 'Theo bài học', nhomEn: 'By lesson', ten: `${cheDo === 'nhap-vai' ? 'Nhập vai' : 'Luyện phản xạ'} · ${ten}`, tenEn: `Dekiru ${ten}`,
    capDo: `sơ cấp できる日本語 (tới Bài ${toiDa}) — câu ngắn, です/ます`,
    vai: cheDo === 'nhap-vai' ? vaiNhapVai : vaiPhanXa,
    luatThem: cheDo === 'nhap-vai' ? luatNhapVai : luatPhanXa,
    jsonThem: cheDo === 'nhap-vai'
      ? '"dat":true|false|null (câu người học vừa nói có đúng lượt của vai họ không; null nếu họ chưa thử),"chuyen":true|false (lời bạn vừa nói đã sang CẢNH KẾ TIẾP chưa)'
      : '"dat":true|false|null (câu người học vừa nói có đúng ĐIỂM ĐANG LUYỆN không; null nếu họ chưa thử nói),"chuyen":true|false (lời bạn vừa nói đã hỏi sang ĐIỂM KẾ TIẾP chưa)',
    moDau: [o.moDau],
  };
}

/** Câu hỏi có sẵn trong ví dụ (phần trước「——」, hoặc câu kết thúc bằng か／？). */
function cauHoiTrongVd(ds: string[]): string | null {
  for (const s of ds) {
    const a = s.split(/——|—/)[0]!.trim();
    if (/(か|？|\?)[。]?$/.test(a)) return a;
  }
  return null;
}

/** Câu mở đầu (không gọi model): chào + phạm vi + câu hỏi đầu tiên của điểm đầu. */
export function cauMoDauBai(phamVi: PhamVi, cheDo: CheDoBai, ds: DiemPhu[], dang: DiemPhu | null, td: TienDo): string {
  const ten = tenPhamVi(phamVi);
  if (!dang) return `Bạn đã phủ hết ${ten} rồi! Mình ôn nhanh vài câu nhé. [en]じゃ、はじめましょう。おなまえは？[/en]`;
  if (cheDo === 'nhap-vai') {
    const c = dang.canh!;
    if (c.vaiMinh === 'người nghe') return `Nhập vai ${ten} — ${dang.ten.replace(/^Cảnh: /, 'cảnh ')}. Bạn là ${c.vaiBan}, nói lời của vai này nhé, mình nghe. [en]どうぞ。[/en]`;
    const dau = c.dong.filter((x) => x.ai === c.vaiMinh).slice(0, 1).map((x) => x.jp)[0] ?? c.dong[0]!.jp;
    return `Nhập vai ${ten}, ${ds.length} cảnh — ${dang.ten.replace(/^Cảnh: /, 'cảnh ')}. Mình là ${c.vaiMinh}, bạn là ${c.vaiBan}. [en]${dau}[/en]`;
  }
  const mo = td.dat.length ? `Mình luyện tiếp ${ten} nhé — đã phủ ${td.dat.length}/${ds.length} điểm.` : `Mình luyện phản xạ ${ten} nhé — ${ds.length} điểm cần phủ, sai mình sửa ngay.`;
  const tr = tranhDangHien(ds, td);
  if (tr) return `${mo} Nhìn tranh rồi trả lời: [en]${tr.hoi.replace(/^つぎに、/, '')}[/en]`;
  if (dang.loai === 'mau') {
    const m = dang.mau?.[0];
    const vd = (dang.mau ?? []).flatMap((x) => x.vd.map((v) => v.jp));
    const hoi = cauHoiTrongVd(vd);
    if (m && hoi) return `${mo} Mẫu đầu: ${m.vi.replace(/(?<![.。])[.。]+$/, "")}. [en]${hoi}[/en]`;
    if (m?.vd[0]) return `${mo} Mẫu đầu: ${m.vi.replace(/(?<![.。])[.。]+$/, "")}. Câu mẫu: [en]${m.vd[0].jp}[/en] Bạn đặt một câu như vậy về chính bạn nhé.`;
    return `${mo} Điểm đầu: ${dang.ten}. Bạn nói một câu dùng điểm này nhé.`;
  }
  const t = dang.tu?.find((x) => x.ex && /(か|？)[。]?$/.test(x.ex.split(/——|—/)[0]!.trim()));
  if (t) return `${mo} ${dang.ten}. [en]${t.ex!.split(/——|—/)[0]!.trim()}[/en]`;
  const t0 = dang.tu?.[0];
  return `${mo} ${dang.ten}. Bạn nói một câu có từ [en]${t0?.w ?? ''}[/en] nhé (nghĩa: ${t0?.vi ?? ''}).`;
}

/* ── Báo cáo cuối buổi ─────────────────────────────────────────────── */

export interface BaoCaoBai {
  bai: number;
  tong: number;
  daPhu: number;
  mau: { id: string; ten: string; trangThai: 'dat' | 'chua-dat' | 'chua-luyen'; loi: number }[];
  tu: { tongNhom: number; datNhom: number; tongTu: number; tuDaNoi: number };
  canh: { tong: number; dat: number };
  loiHay: { id: string; ten: string; lan: number; vd?: { ban: string; dung: string; viSao: string } }[];
}
export interface BaoCaoTheoBai {
  phamVi: PhamVi;
  cheDo: CheDoBai;
  tong: number;
  daPhu: number;
  phanTram: number;
  bai: BaoCaoBai[];
  chuaPhu: { id: string; bai: number; ten: string }[];
  goiY: string[];
  /** Gợi ý thi nói thử (cấp đề) khi phạm vi là đúng một môn. */
  thiThu?: { cap: string; ten: string };
}

export function baoCaoTheoBai(phamVi: PhamVi, cheDo: CheDoBai, ds: DiemPhu[], td: TienDo): BaoCaoTheoBai {
  const dat = new Set(td.dat);
  const tuNoi = new Set(td.tuDaNoi);
  const trang = (d: DiemPhu) => (dat.has(d.id) ? 'dat' as const : td.luot[d.id] ? 'chua-dat' as const : 'chua-luyen' as const);
  const bai: BaoCaoBai[] = phamVi.bai.map((n) => {
    const cua = ds.filter((d) => d.bai === n);
    const tu = cua.filter((d) => d.loai === 'tu');
    const tatCaTu = tu.flatMap((d) => d.tu ?? []);
    const loiHay = cua.filter((d) => (td.loi[d.id] ?? 0) > 0).sort((a, b) => (td.loi[b.id] ?? 0) - (td.loi[a.id] ?? 0)).slice(0, 5)
      .map((d) => {
        const vd = [...td.sua].reverse().find((s) => s.id === d.id);
        return { id: d.id, ten: d.ten, lan: td.loi[d.id]!, ...(vd ? { vd: { ban: vd.ban, dung: vd.dung, viSao: vd.viSao } } : {}) };
      });
    return {
      bai: n, tong: cua.length, daPhu: cua.filter((d) => dat.has(d.id)).length,
      mau: cua.filter((d) => d.loai === 'mau').map((d) => ({ id: d.id, ten: d.ten, trangThai: trang(d), loi: td.loi[d.id] ?? 0 })),
      tu: { tongNhom: tu.length, datNhom: tu.filter((d) => dat.has(d.id)).length, tongTu: tatCaTu.length, tuDaNoi: tatCaTu.filter((t) => tuNoi.has(t.ma)).length },
      canh: { tong: cua.filter((d) => d.loai === 'canh').length, dat: cua.filter((d) => d.loai === 'canh' && dat.has(d.id)).length },
      loiHay,
    };
  });
  const daPhu = ds.filter((d) => dat.has(d.id)).length;
  const phanTram = ds.length ? Math.round((daPhu / ds.length) * 100) : 0;
  const chuaPhu = ds.filter((d) => !dat.has(d.id)).map((d) => ({ id: d.id, bai: d.bai, ten: d.ten }));
  const goiY: string[] = [];
  const saiNhat = ds.filter((d) => (td.loi[d.id] ?? 0) > 0).sort((a, b) => (td.loi[b.id] ?? 0) - (td.loi[a.id] ?? 0)).slice(0, 3);
  for (const d of saiNhat) goiY.push(`Ôn lại ${d.ten} (Bài ${d.bai}) — sai ${td.loi[d.id]} lần${dat.has(d.id) ? ', đã sửa được' : ''}.`);
  const chuaLuyen = chuaPhu.filter((d) => !td.luot[d.id]);
  if (chuaLuyen.length) goiY.push(`Còn ${chuaLuyen.length} điểm chưa luyện — gọi tiếp, CuongMini bắt đầu từ ${chuaLuyen[0]!.ten}.`);
  const tongTu = bai.reduce((a, b) => a + b.tu.tongTu, 0);
  const daNoiTu = bai.reduce((a, b) => a + b.tu.tuDaNoi, 0);
  if (cheDo === 'phan-xa' && tongTu && daNoiTu / tongTu < 0.5) goiY.push(`Mới nói ra ${daNoiTu}/${tongTu} từ của phạm vi — trả lời trọn câu, dùng từ của bài thay vì chỉ "はい".`);
  const nhom = NHOM_NHANH.find((x) => x.bai.every((b) => phamVi.bai.includes(b)) && phamVi.bai.every((b) => (x.bai as readonly number[]).includes(b)));
  if (phanTram >= 80) goiY.push(nhom ? `Đã phủ ${phanTram}% — sẵn sàng Thi nói thử ${nhom.ten.split(' ·')[0]}.` : `Đã phủ ${phanTram}% — thử chế độ ${cheDo === 'phan-xa' ? 'Nhập vai' : 'Luyện phản xạ'} cho cùng bài.`);
  return {
    phamVi, cheDo, tong: ds.length, daPhu, phanTram, bai, chuaPhu: chuaPhu.slice(0, 80), goiY: goiY.slice(0, 5),
    ...(nhom ? { thiThu: { cap: nhom.capThi, ten: nhom.ten } } : {}),
  };
}

/** Tóm tắt điểm cho app (danh sách trước buổi / thanh tiến độ). */
export function tomTatDiem(d: DiemPhu) {
  return { id: d.id, bai: d.bai, loai: d.loai, ten: d.ten, ...(d.pt ? { pt: d.pt } : {}), coTranh: !!d.tranh?.length };
}

/** Tranh cho app hiện (khi điểm đang luyện có câu hỏi tranh chưa hỏi). */
export function tranhChoApp(t: TranhHoi | null) {
  return t ? { anh: t.anh, moTaAnh: t.moTaAnh, goiY: t.goiY, hoi: t.hoi, ...(t.hien ? { hien: t.hien } : {}), de: t.de } : null;
}
