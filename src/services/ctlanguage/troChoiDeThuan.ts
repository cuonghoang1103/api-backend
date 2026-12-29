/**
 * CT Language — ĐỀ của TRÒ CHƠI (29/11/2026): phần THUẦN. Dịch vụ: `troChoiDe.ts`. Tuyến: `/ctlanguage/tro-choi/{loai-anh,
 * bo-anh/:nn, doi-dap/:nn}`.
 *
 * DANH SÁCH LOẠI ẢNH (`content/ctlanguage/tro-choi/loai-anh.json`, soát tay được) — hai mức:
 *   · `anh[]`  — ẢNH không được HIỆN trong trò (ảnh vẽ sẵn chữ đáp án, ảnh lệch nghĩa): ẩn ảnh ở MỌI trò (Câu Chữ chỉ còn
 *                nghĩa), và từ đó không vào trò CHỌN ẢNH.
 *   · `tu.<nn>[]` + `loaiTu.<nn>[]` — TỪ không hợp trò CHỌN ẢNH (trừu tượng: これ/それ, どちら, trợ từ, câu chào…): ảnh vẫn
 *                hiện được ở trò khác, chỉ không làm đề / mồi nhử của trò chọn ảnh. `loaiTu` so TIỀN TỐ của loại từ.
 * Web (`tro-choi/khung.ts › hopTroAnh`) và iOS áp ĐÚNG hàm `hopTroAnh` dưới đây — có vectơ thử ở test.
 */

export type LyLoai = 'co-chu' | 'lech-nghia' | 'truu-tuong' | 'khac';
export interface DongLoaiAnh { anh: string; ly: LyLoai; ghiChu?: string }
export interface DongLoaiTu { chu: string; ly: LyLoai; ghiChu?: string }
export interface DanhSachLoaiAnh {
  phienBan: string;
  moTa?: string;
  anh: DongLoaiAnh[];
  tu: Partial<Record<'ja' | 'zh' | 'en', DongLoaiTu[]>>;
  loaiTu: Partial<Record<'ja' | 'zh' | 'en', string[]>>;
}

const LY: readonly LyLoai[] = ['co-chu', 'lech-nghia', 'truu-tuong', 'khac'];

/** Kiểm khuôn tệp loại ảnh. Trả danh sách lỗi (rỗng = hợp lệ). */
export function kiemLoaiAnh(d: unknown): string[] {
  const loi: string[] = [];
  if (!d || typeof d !== 'object') return ['không phải đối tượng'];
  const x = d as Record<string, unknown>;
  if (typeof x.phienBan !== 'string') loi.push('thiếu phienBan');
  if (!Array.isArray(x.anh)) loi.push('anh phải là mảng');
  else {
    const daCo = new Set<string>();
    x.anh.forEach((a: Record<string, unknown>, i: number) => {
      if (typeof a?.anh !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(a.anh)) loi.push(`anh[${i}].anh sai`);
      else if (daCo.has(a.anh)) loi.push(`anh[${i}] trùng ${a.anh}`);
      else daCo.add(a.anh);
      if (!LY.includes(a?.ly as LyLoai)) loi.push(`anh[${i}].ly sai`);
    });
  }
  for (const k of ['tu', 'loaiTu'] as const) {
    const v = x[k];
    if (!v || typeof v !== 'object' || Array.isArray(v)) { loi.push(`${k} phải là đối tượng theo nn`); continue; }
    for (const [nn, ds] of Object.entries(v)) {
      if (!['ja', 'zh', 'en'].includes(nn)) loi.push(`${k}.${nn}: nn lạ`);
      if (!Array.isArray(ds)) { loi.push(`${k}.${nn} phải là mảng`); continue; }
      if (k === 'tu') ds.forEach((t: Record<string, unknown>, i: number) => {
        if (typeof t?.chu !== 'string' || !t.chu.trim()) loi.push(`tu.${nn}[${i}].chu sai`);
        if (!LY.includes(t?.ly as LyLoai)) loi.push(`tu.${nn}[${i}].ly sai`);
      });
      else if (!ds.every((s) => typeof s === 'string' && s.trim())) loi.push(`loaiTu.${nn} phải là chuỗi`);
    }
  }
  return loi;
}

/** Chuẩn so chữ: bỏ （お）/(お) đầu, khoảng trắng, chữ thường. */
export const chuanChu = (s: string) => s.normalize('NFC').replace(/[（(][^）)]*[）)]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();

export interface BoLocAnh { anh: Set<string>; tu: Record<string, Set<string>>; loaiTu: Record<string, string[]> }
export function dungBoLoc(d: DanhSachLoaiAnh): BoLocAnh {
  const tu: Record<string, Set<string>> = {}, loaiTu: Record<string, string[]> = {};
  for (const nn of ['ja', 'zh', 'en']) {
    tu[nn] = new Set((d.tu[nn as 'ja'] ?? []).map((t) => chuanChu(t.chu)));
    loaiTu[nn] = (d.loaiTu[nn as 'ja'] ?? []).map((s) => s.trim().toLowerCase());
  }
  return { anh: new Set(d.anh.map((a) => a.anh)), tu, loaiTu };
}

/**
 * `hienAnh` — ảnh hiện được (không lộ đáp án / không lệch nghĩa); `chonAnh` — từ làm được đề / mồi nhử của trò CHỌN ẢNH.
 * Không ảnh ⇒ cả hai false.
 */
export function hopTroAnh(b: BoLocAnh, nn: string, m: { chu: string; anh?: string | null; loai?: string | null }): { hienAnh: boolean; chonAnh: boolean } {
  if (!m.anh) return { hienAnh: false, chonAnh: false };
  const hienAnh = !b.anh.has(m.anh);
  const loai = (m.loai ?? '').trim().toLowerCase();
  const truuTuong = b.tu[nn]?.has(chuanChu(m.chu)) || (!!loai && (b.loaiTu[nn] ?? []).some((p) => loai.startsWith(p)));
  return { hienAnh, chonAnh: hienAnh && !truuTuong };
}

/** Nghĩa ngắn vừa ô: đoạn đầu trước ; / xuống dòng, quá 40 ký tự thì cắt ở dấu phẩy, trần 48 (như `deTroChoi` + iOS `gonNghia`). */
export function gonNghia(s: string): string {
  let n = s.split(/[;；\n/]/)[0]?.trim() ?? '';
  if (n.length > 40) n = n.split(/[,，]/)[0]!.trim();
  return n.slice(0, 48);
}

/** Khoá thẻ sổ nhớ của một từ chủ đề / bộ (`soNhoThuan.ts`): `w:` + khoá từ của mục Học từ vựng. */
export function khoaTuTroChoi(nn: string, chu: string): string {
  const s = chu.normalize('NFC').trim().replace(/\s+/g, ' ');
  return `w:${nn === 'en' ? s.toLowerCase() : s}`.slice(0, 90);
}

export interface TuNguonChoi { chu: string; doc?: string; nghia: string; loai?: string; cap?: string; anh?: string }
export interface NhomNguonChoi { ma: string; ten: string; moTa?: string; anh?: string | null; tu: TuNguonChoi[] }
export interface TuBoAnh { k: string; chu: string; doc: string | null; nghia: string; anh: string; cap: string | null; loai: string | null; chonAnh: boolean; bo: string[] }

/** Số từ chọn-ảnh tối thiểu để một bộ được bật trò chọn ảnh (4 ô ảnh khác nhau + đủ đề cho một ván). */
export const BO_ANH_TOI_THIEU = 8;
/** `khongAnh` chỉ mở thêm bộ hoàn toàn không ảnh khi tổng số bộ còn vừa một màn chọn (tiếng Anh có 237 bộ: quá nhiều và tệp nặng gấp ba). */
export const TRAN_BO_KHONG_ANH = 100;

/**
 * Gom từ CÓ ẢNH hiện được của các nhóm nguồn ⇒ danh sách bộ + từ (một từ một mục, nhớ mọi bộ chứa nó). Bộ có < 4 từ hiện
 * được ảnh thì bỏ; `soChonAnh` = số từ hợp trò chọn ảnh (UI chỉ bật Tai Thính khi ≥ BO_ANH_TOI_THIEU).
 * `khongAnh` (TROKHONGANH2912): nhận thêm từ không có ảnh hiện được, `anh` = '' — Gấu Câu Chữ chơi bằng nghĩa và tiếng nên không cần ảnh.
 * Bỏ trống ⇒ y như cũ (app đang dùng).
 */
export function gomBoAnh(nn: string, nguon: readonly NhomNguonChoi[], b: BoLocAnh, khongAnh = false) {
  const theoK = new Map<string, TuBoAnh>();
  const bo: { ma: string; ten: string; moTa: string; anh: string | null; soTu: number; soChonAnh: number }[] = [];
  for (const g of nguon) {
    const kTrong = new Set<string>();
    for (const t of g.tu) {
      const nghia = gonNghia(t.nghia ?? '');
      if (!nghia || !t.chu?.trim()) continue;
      const hop = hopTroAnh(b, nn, { chu: t.chu, anh: t.anh, loai: t.loai });
      if (!hop.hienAnh && !khongAnh) continue;
      const anh = hop.hienAnh ? t.anh! : '';
      const k = khoaTuTroChoi(nn, t.chu);
      if (kTrong.has(k)) continue;
      kTrong.add(k);
      let m = theoK.get(k);
      if (!m) {
        m = { k, chu: t.chu.trim(), doc: t.doc?.trim() || null, nghia, anh, cap: t.cap ?? null, loai: t.loai ?? null, chonAnh: hop.chonAnh, bo: [] };
        theoK.set(k, m);
      } else if (!m.anh && anh) { m.anh = anh; m.chonAnh = hop.chonAnh; } // bộ trước thiếu ảnh, bộ này có
      m.bo.push(g.ma);
    }
    if (kTrong.size >= 4) bo.push({ ma: g.ma, ten: g.ten, moTa: g.moTa ?? '', anh: g.anh ?? null, soTu: kTrong.size, soChonAnh: 0 });
  }
  for (const x of bo) for (const m of theoK.values()) if (m.chonAnh && m.bo.includes(x.ma)) x.soChonAnh++;
  if (khongAnh && bo.length > TRAN_BO_KHONG_ANH) {
    const cu = new Set(gomBoAnh(nn, nguon, b).bo.map((x) => x.ma));
    bo.splice(0, bo.length, ...bo.filter((x) => cu.has(x.ma)));
  }
  const conBo = new Set(bo.map((x) => x.ma));
  const tu = [...theoK.values()].map((m) => ({ ...m, bo: m.bo.filter((x) => conBo.has(x)) })).filter((m) => m.bo.length);
  return { nn, bo, tu };
}

export interface CauDoiDap { id: string; cap: string; tieuDe: string; h: string; lc: string[]; da: number; gt: string }

/** Câu trắc nghiệm ngữ pháp của thư viện ⇒ câu Đối Đáp. Bỏ câu lựa chọn dài (> 80 ký tự — không vừa bong bóng) hay hỏng. */
export function cauDoiDapTuDiem(d: { id: string; cap: string; tieuDe: string; quiz: { h: string; lc: string[]; da: number; gt: string }[] }): CauDoiDap[] {
  return d.quiz.flatMap((q, i) => (
    Array.isArray(q.lc) && q.lc.length >= 3 && q.lc.length <= 4 && Number.isInteger(q.da) && q.da >= 0 && q.da < q.lc.length
      && q.h?.trim() && q.h.length <= 200 && q.lc.every((x) => typeof x === 'string' && x.trim() && x.length <= 80)
      && new Set(q.lc.map((x) => x.trim())).size === q.lc.length
      ? [{ id: `q:${d.id}:${i}`, cap: d.cap, tieuDe: d.tieuDe, h: q.h.trim(), lc: q.lc.map((x) => x.trim()), da: q.da, gt: q.gt ?? '' }]
      : []
  ));
}
