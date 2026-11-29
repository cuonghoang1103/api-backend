/**
 * CT Language — ⭐ CẦU HÁN VIỆT "một chữ, ba ngôn ngữ" (29/11/2026): luật THUẦN (không I/O) — khuôn dữ liệu, chỉ mục, tra.
 * Dữ liệu tĩnh `content/ctlanguage/han-viet/{chu,tu-ghep}.json` do `scripts/ctlanguage-han-viet.mts` dựng (nguồn + giấy phép:
 * NGUON.md). Dịch vụ nạp tệp: `hanViet.ts`; tuyến: `routes/ctlanguage.hanViet.routes.ts`.
 *
 * Tra được bằng: chữ Hán ở MỌI dạng (Nhật 経 · giản thể 经 · phồn thể 經 — quy về cùng nhóm), âm Hán Việt có/không dấu
 * ("kinh tế" / "kinh te"), kana (けいざい), pinyin có/không thanh ("jīngjì" / "jingji").
 */
import { khoaTra, laChuHan } from './tuDienChuan.js';

// ─── Khuôn dữ liệu (cùng khuôn script dựng ghi ra) ───────────────────────────────────────────────────────────────────

export type LoaiDoiChieu = 'ban-gia' | 'mot-phan' | 'giong';

/** Một NHÓM chữ: dạng Nhật + dạng giản thể + phồn thể (khoá `k`) cùng một âm Hán Việt. */
export interface NhomChuHV {
  /** Khoá = dạng phồn thể (經). */
  k: string;
  /** Dạng chữ Nhật (shinjitai) có trong danh sách JLPT/kho từ (経). */
  ja?: string[];
  /** Dạng giản thể có trong HSK/kho từ (经). */
  zh?: string[];
  /** Âm Hán Việt, chữ thường, âm chính đứng đầu. Rỗng + `quocTu` = chữ Nhật tự tạo (働, 込). */
  hv: string[];
  hvNguon: 'sua' | 'dekiru' | 'unihan' | 'quoc-tu';
  nghia?: string; en?: string; py?: string[]; on?: string[]; kun?: string[];
  jlpt?: string; hsk?: string; net?: number; quocTu?: boolean;
  /** Âm chỉ có từ Unihan, chưa ai soát (Unihan trộn âm Nôm) — giao diện ghi rõ. */
  canSoat?: boolean;
  /** Cảnh báo bạn giả ở cấp MỘT chữ (机: JA "cái bàn" ≠ ZH "máy"). */
  bg?: { loai: 'ban-gia' | 'mot-phan'; ja: string; zh: string; vi?: string };
}

/** Một TỪ GHÉP CHUNG: cùng chuỗi chữ ở tiếng Nhật và tiếng Trung (sau quy đổi biến thể). */
export interface TuGhepHV {
  ja: string; jaDoc?: string; jlpt?: string; zh: string; py?: string; hsk?: string;
  /** Âm Hán Việt cả từ, IN HOA: "KINH TẾ". */
  hv: string;
  nghiaJa?: string; nghiaZh?: string;
  /** Đối chiếu nghĩa đã SOÁT TAY; không có = chưa soát (giao diện không được khẳng định "giống nhau"). */
  dc?: LoaiDoiChieu; gc?: string; tay?: boolean; hvChuaSoat?: boolean;
}

export interface KhoHanViet { phienBan: string; chu: NhomChuHV[]; tu: TuGhepHV[] }

// ─── Chuẩn hoá ───────────────────────────────────────────────────────────────────────────────────────────────────────

const DOI_DAU: Record<string, string> = { ò: 'o', ó: 'o', ỏ: 'o', õ: 'o', ọ: 'o', ù: 'u', ú: 'u', ủ: 'u', ũ: 'u', ụ: 'u' };
const DAU_VAO: Record<string, Record<string, string>> = {
  a: { ò: 'à', ó: 'á', ỏ: 'ả', õ: 'ã', ọ: 'ạ' }, e: { ò: 'è', ó: 'é', ỏ: 'ẻ', õ: 'ẽ', ọ: 'ẹ' }, y: { ù: 'ỳ', ú: 'ý', ủ: 'ỷ', ũ: 'ỹ', ụ: 'ỵ' },
};
const I_Y: Record<string, string> = { i: 'y', ì: 'ỳ', í: 'ý', ỉ: 'ỷ', ĩ: 'ỹ', ị: 'ỵ' };

/** MỘT kiểu chính tả cho âm HV (khớp thẻ chữ Hán Dekiru): dấu kiểu cũ trên vần mở oa/oe/uy (hoà, thuỷ), y sau k/l/m (kỳ, lý). */
export function chuanAm(am: string): string {
  let a = am.normalize('NFC').toLowerCase().trim();
  a = a.replace(/(^|[^q])([òóỏõọ])([ae])$|(^|[^q])([ùúủũụ])(y)$/u, (_m, p1, d1, v1, p2, d2, v2) => {
    const p = p1 ?? p2 ?? ''; const d = d1 ?? d2; const v = v1 ?? v2;
    return `${p}${DOI_DAU[d]}${DAU_VAO[v][d]}`;
  });
  return a.replace(/^([klm])([iìíỉĩị])$/u, (_m, c, v) => `${c}${I_Y[v]}`);
}
/** Cụm âm HV người gõ ("Kinh  tế", "hòa bình") ⇒ khoá so khớp có dấu: "kinh tế", "hoà bình". */
export const khoaHVCoDau = (s: string) => s.normalize('NFC').toLowerCase().split(/[\s\-_,.]+/).filter(Boolean).map(chuanAm).join(' ');

/** Chữ cái RIÊNG tiếng Việt — KHÔNG gồm á é í ó ú / à è ì ò ù (trùng thanh 2 / thanh 4 của pinyin: "xià" không phải âm HV). */
const VIET = /[ăâđêôơưảãạấầẩẫậắằẳẵặếềểễệỉĩịỏõọốồổỗộớờởỡợủũụứừửữựỳỷỹỵý]/i;
const PINYIN_THANH = /[āēīōūǖǎěǐǒǔǚ]/i;
const KANA = /[぀-ヿ]/;

export type KieuTra = 'chu' | 'kana' | 'hv' | 'latin' | 'trong';
/** Đoán người dùng đang gõ gì. Latin có dấu tiếng Việt ⇒ âm HV; có thanh pinyin ⇒ latin (pinyin); không dấu ⇒ latin (cả hai). */
export function kieuTra(q: string): KieuTra {
  const s = q.trim();
  if (!s) return 'trong';
  if ([...s].some(laChuHan)) return 'chu';
  if (KANA.test(s)) return 'kana';
  if (VIET.test(s) && !PINYIN_THANH.test(s)) return 'hv';
  return 'latin';
}

// ─── Chỉ mục ─────────────────────────────────────────────────────────────────────────────────────────────────────────

export interface ChiMucHV {
  kho: KhoHanViet;
  /** Mọi dạng chữ ⇒ các nhóm chứa nó (发 ⇒ 發, 髮). */
  theoChu: Map<string, NhomChuHV[]>;
  /** Nhóm của một chữ khi nó đứng ở phía Nhật / phía Trung. */
  nhomJa: Map<string, NhomChuHV>;
  nhomZh: Map<string, NhomChuHV>;
  /** Từ ghép + khoá tra dựng sẵn. */
  tu: { t: TuGhepHV; goc: string; hv: string; hvKhong: string; py: string; doc: string; hang: number }[];
}

const CAP_JA = ['N5', 'N4', 'N3', 'N2', 'N1'];
const CAP_ZH = ['1', '2', '3', '4', '5', '6', '7-9'];
/** Thứ hạng độ khó (nhỏ = dễ, hay gặp): cấp thấp nhất của hai bên. */
export const hangTu = (t: { jlpt?: string; hsk?: string }) =>
  Math.min(t.jlpt ? CAP_JA.indexOf(t.jlpt) : 9, t.hsk ? CAP_ZH.indexOf(t.hsk) : 9);

export function dungChiMuc(kho: KhoHanViet): ChiMucHV {
  const theoChu = new Map<string, NhomChuHV[]>();
  const nhomJa = new Map<string, NhomChuHV>();
  const nhomZh = new Map<string, NhomChuHV>();
  for (const n of kho.chu) {
    for (const c of new Set([n.k, ...(n.ja ?? []), ...(n.zh ?? [])])) theoChu.set(c, [...(theoChu.get(c) ?? []), n]);
    for (const c of n.ja ?? []) if (!nhomJa.has(c)) nhomJa.set(c, n);
    for (const c of n.zh ?? []) if (!nhomZh.has(c)) nhomZh.set(c, n);
  }
  const goc = (w: string, ben: Map<string, NhomChuHV>) => [...w].map((c) => ben.get(c)?.k ?? theoChu.get(c)?.[0]?.k ?? c).join('');
  const tu = kho.tu.map((t) => ({
    t, goc: goc(t.ja, nhomJa), hv: khoaHVCoDau(t.hv), hvKhong: khoaTra(t.hv), py: khoaTra(t.py ?? ''), doc: khoaTra(t.jaDoc ?? ''), hang: hangTu(t),
  }));
  return { kho, theoChu, nhomJa, nhomZh, tu };
}

/** Chuỗi chữ Hán ⇒ dạng "gốc" (phồn thể theo nhóm) để 經濟 / 経済 / 经济 khớp nhau. */
export function veChuGoc(cm: ChiMucHV, s: string): string {
  return [...s].map((c) => cm.nhomJa.get(c)?.k ?? cm.nhomZh.get(c)?.k ?? cm.theoChu.get(c)?.[0]?.k ?? c).join('');
}

// ─── Tra ─────────────────────────────────────────────────────────────────────────────────────────────────────────────

export const GIOI_HAN_TU = 60;
export const GIOI_HAN_CHU = 12;

export interface KetQuaTra { tim: string; kieu: KieuTra; chu: NhomChuHV[]; tuGhep: TuGhepHV[]; tongTuGhep: number }

const sapTu = <T extends { hang: number; t: TuGhepHV }>(a: T, b: T) => a.hang - b.hang || a.t.ja.length - b.t.ja.length || a.t.ja.localeCompare(b.t.ja);
const sapNhom = (a: NhomChuHV, b: NhomChuHV) => hangTu(a) - hangTu(b) || a.k.localeCompare(b.k);

/** Các nhóm của những chữ Hán trong chuỗi (giữ thứ tự xuất hiện, bỏ trùng, tối đa `toiDa`). */
export function nhomCuaChuoi(cm: ChiMucHV, s: string, toiDa = 8): NhomChuHV[] {
  const ra: NhomChuHV[] = [];
  const thay = new Set<string>();
  for (const c of [...s].filter(laChuHan)) {
    const ds = cm.theoChu.get(c) ?? [];
    // Chữ thuộc nhiều nhóm (发 ⇒ 發/髮): nhóm có dạng Nhật trùng chính chữ đứng trước, rồi theo độ thông dụng.
    for (const n of [...ds].sort((a, b) => Number(!!b.ja?.includes(c)) - Number(!!a.ja?.includes(c)) || sapNhom(a, b))) {
      if (thay.has(n.k)) continue;
      thay.add(n.k);
      ra.push(n);
      if (ra.length >= toiDa) return ra;
    }
  }
  return ra;
}

export function tra(cm: ChiMucHV, timGoc: string): KetQuaTra {
  const tim = timGoc.normalize('NFC').trim().slice(0, 40);
  const kieu = kieuTra(tim);
  const rong: KetQuaTra = { tim, kieu, chu: [], tuGhep: [], tongTuGhep: 0 };
  if (kieu === 'trong') return rong;
  let khop: ChiMucHV['tu'] = [];
  let chu: NhomChuHV[] = [];
  if (kieu === 'chu') {
    const han = [...tim].filter(laChuHan).join('');
    const g = veChuGoc(cm, han);
    chu = nhomCuaChuoi(cm, han, GIOI_HAN_CHU);
    khop = cm.tu.filter((x) => x.t.ja.includes(han) || x.t.zh.includes(han) || x.goc.includes(g));
    // Khớp TRỌN từ lên đầu.
    khop.sort((a, b) => Number(b.goc === g || b.t.ja === han || b.t.zh === han) - Number(a.goc === g || a.t.ja === han || a.t.zh === han) || sapTu(a, b));
  } else if (kieu === 'kana') {
    const k = khoaTra(tim);
    khop = cm.tu.filter((x) => x.doc.startsWith(k)).sort((a, b) => Number(b.doc === k) - Number(a.doc === k) || sapTu(a, b));
    const amChu = (ds?: string[]) => (ds ?? []).some((a) => khoaTra(a.replace(/[・.\-]/g, '')) === k);
    chu = cm.kho.chu.filter((n) => amChu(n.on) || amChu(n.kun)).sort(sapNhom).slice(0, GIOI_HAN_CHU);
  } else if (kieu === 'hv') {
    const k = khoaHVCoDau(tim);
    const mot = !k.includes(' ');
    khop = cm.tu.filter((x) => x.hv === k || x.hv.startsWith(`${k} `) || (mot && x.hv.split(' ').includes(k)))
      .sort((a, b) => Number(b.hv === k) - Number(a.hv === k) || Number(b.hv.startsWith(k)) - Number(a.hv.startsWith(k)) || sapTu(a, b));
    if (mot) chu = cm.kho.chu.filter((n) => n.hv.some((a) => chuanAm(a) === k)).sort((a, b) => Number(chuanAm(b.hv[0] ?? '') === k) - Number(chuanAm(a.hv[0] ?? '') === k) || sapNhom(a, b)).slice(0, GIOI_HAN_CHU);
  } else {
    // Latin không dấu Việt: vừa là âm HV không dấu ("kinh te"), vừa là pinyin ("jingji" / "jīngjì").
    const k = khoaTra(tim);
    if (!k) return rong;
    khop = cm.tu.filter((x) => x.hvKhong === k || x.py === k || x.hvKhong.startsWith(k) || x.py.startsWith(k))
      .sort((a, b) => Number(b.hvKhong === k || b.py === k) - Number(a.hvKhong === k || a.py === k) || sapTu(a, b));
    const mot = /^[a-z]+$/.test(k) && k.length <= 7;
    if (mot) chu = cm.kho.chu.filter((n) => n.hv.some((a) => khoaTra(a) === k) || (n.py ?? []).some((p) => khoaTra(p) === k)).sort(sapNhom).slice(0, GIOI_HAN_CHU);
  }
  return { tim, kieu, chu, tuGhep: khop.slice(0, GIOI_HAN_TU).map((x) => x.t), tongTuGhep: khop.length };
}

export interface TheChuHV { chu: NhomChuHV[]; tuGhep: TuGhepHV[]; tongTuGhep: number }

/** Thẻ của MỘT chữ (hoặc một từ): các nhóm chữ + từ ghép chung chứa chữ/từ đó. `null` = không chữ nào có trong kho. */
export function theChu(cm: ChiMucHV, s: string): TheChuHV | null {
  const han = [...s.normalize('NFC')].filter(laChuHan).slice(0, 8).join('');
  if (!han) return null;
  const chu = nhomCuaChuoi(cm, han);
  if (!chu.length) return null;
  const g = veChuGoc(cm, han);
  const khop = cm.tu.filter((x) => x.goc.includes(g) || x.t.ja.includes(han) || x.t.zh.includes(han)).sort(sapTu);
  return { chu, tuGhep: khop.slice(0, GIOI_HAN_TU).map((x) => x.t), tongTuGhep: khop.length };
}

/** Trang mở đầu (không tham số — smoke-test deploy gọi): số liệu + bạn giả + từ mẫu. */
export function tongQuan(cm: ChiMucHV) {
  const { chu, tu } = cm.kho;
  const theo = (dc: LoaiDoiChieu) => cm.tu.filter((x) => x.t.dc === dc).sort(sapTu).map((x) => x.t);
  return {
    phienBan: cm.kho.phienBan,
    soChu: chu.length,
    soChuCaHai: chu.filter((n) => n.ja?.length && n.zh?.length).length,
    soTuGhep: tu.length,
    banGia: theo('ban-gia'),
    motPhan: theo('mot-phan'),
    mau: theo('giong'),
    chuBanGia: chu.filter((n) => n.bg).sort(sapNhom),
  };
}

/** Kiểm khuôn một kho (script `--kiem` và test dùng chung). Trả danh sách lỗi. */
export function kiemKho(kho: KhoHanViet): string[] {
  const loi: string[] = [];
  if (!Array.isArray(kho.chu) || !Array.isArray(kho.tu)) return ['thiếu chu/tu'];
  const thay = new Set<string>();
  for (const n of kho.chu) {
    if (!n.k || thay.has(n.k)) loi.push(`nhóm trùng/thiếu khoá ${n.k}`);
    thay.add(n.k);
    if (!n.ja?.length && !n.zh?.length) loi.push(`nhóm ${n.k} không có dạng JA lẫn ZH`);
    if (n.hv.some((a) => a !== chuanAm(a) || /\s/.test(a))) loi.push(`âm HV sai khuôn ở ${n.k}: ${n.hv.join(',')}`);
  }
  for (const t of kho.tu) {
    if ([...t.ja].length !== [...t.zh].length) loi.push(`từ ghép lệch độ dài ${t.ja}/${t.zh}`);
    if (t.hv.split(' ').length !== [...t.ja].length) loi.push(`âm HV lệch số chữ ${t.ja}: ${t.hv}`);
    if (t.hv !== t.hv.toUpperCase()) loi.push(`âm HV từ ghép phải IN HOA: ${t.ja}`);
    if (t.dc && !['ban-gia', 'mot-phan', 'giong'].includes(t.dc)) loi.push(`dc lạ ở ${t.ja}: ${t.dc}`);
    if ((t.dc === 'ban-gia' || t.dc === 'mot-phan') && (!t.nghiaJa || !t.nghiaZh)) loi.push(`bạn giả ${t.ja} thiếu nghĩa hai bên`);
  }
  return loi;
}
