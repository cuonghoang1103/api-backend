/**
 * L4b — phần renderer của PHIÊN BẢN THEO LƯỢT AI (không React ⇒ test bằng vitest):
 *  - đếm số lệnh lớp lệnh mỗi lượt đã áp (TrinhDung.thucHien gọi `demLenhLuot(khoa)` khi lệnh có khoá gộp và không lỗi);
 *  - lưu bản khi lượt kết thúc có đổi dự án (`luuPhienBanLuot` ⇒ window.ctlt.phienBanLuu);
 *  - chọn giây so sánh + vẽ khung trước/sau bằng đường khung ĐẦY ĐỦ sẵn có (`tu_kiem {action: "khung"}` của L3: màu thật
 *    + chữ / lớp hình / ảnh / phụ đề vẽ bằng hàm của bản xuất);
 *  - lệnh "Quay về phiên bản này" (`lenhQuayVe`): MỘT lệnh `quayVePhienBan` qua thucHien ⇒ apDung + ghiLichSu ⇒ ⌘Z được.
 */
import { tongDaiChuoi } from '../../shared/chuoi';
import type { DuAn } from '../../shared/duAn';
import { TIEN_TO_LUOT, type Lenh } from '../../shared/lenh';
import type { MetaPhienBan, NguonPhienBan, PhienBan } from '../../shared/phienBan';
import { vungThayDoi } from './troLyBuoc';
import { theoDoiCua } from './phienBanTay';

// ── Đếm lệnh theo khoá gộp ──
const DEM = new Map<string, number>();
const TRAN_KHOA = 200;

/** Chỉ đếm khoá LƯỢT (`luot:…`) — kéo / gõ tay không cần đếm. */
export function demLenhLuot(khoa: string | null | undefined): void {
  if (!khoa?.startsWith(TIEN_TO_LUOT)) return;
  DEM.set(khoa, (DEM.get(khoa) ?? 0) + 1);
  if (DEM.size > TRAN_KHOA) DEM.delete(DEM.keys().next().value as string);
}
export const soLenhLuot = (khoa: string | null | undefined): number => (khoa ? DEM.get(khoa) ?? 0 : 0);
export const boDemLuot = (khoa: string): void => { DEM.delete(khoa); };

// ── Lưu bản khi lượt xong ──
export interface LuotCanLuu { khoa: string; cau: string; nguon: NguonPhienBan; soBuoc: number; truoc?: DuAn; sau?: DuAn }

/** Lượt có đổi dự án ⇒ lưu một bản; không đổi / thiếu dữ liệu ⇒ null (không gọi máy). */
export async function luuPhienBanLuot(mucId: string, l: LuotCanLuu): Promise<MetaPhienBan | null> {
  if (!l.truoc || !l.sau || l.truoc === l.sau) return null;
  const r = await window.ctlt.phienBanLuu(mucId, {
    cau: l.cau, nguon: l.nguon, soLenh: soLenhLuot(l.khoa), soBuoc: l.soBuoc, truoc: l.truoc, sau: l.sau, luc: Date.now(),
  }).catch((e: unknown) => ({ ok: false as const, loi: (e as Error).message }));
  boDemLuot(l.khoa);
  const meta = r.ok && 'meta' in r && r.meta ? r.meta : null;
  // PBTAY: lượt đã thành một phiên bản ⇒ bộ đếm sửa tay đặt mốc mới (chuỗi bản tự lưu đứt, không thay bản trước lượt).
  if (meta) theoDoiCua(mucId)?.daCoPhienBan(l.sau);
  return meta;
}

// ── So sánh trước / sau ──

/** Giây để chụp khung so sánh: giữa vùng sửa (kẹp trong cả hai bản); đổi toàn bài ⇒ 1/3 bản dựng sau. */
export function giaySoSanh(truoc: DuAn, sau: DuAn): { t: number; toanBai: boolean } {
  const v = vungThayDoi(truoc, sau);
  const dt = tongDaiChuoi(truoc.chuoi);
  const ds = tongDaiChuoi(sau.chuoi);
  const kep = (t: number, d: number) => Math.max(0, Math.min(t, Math.max(0, d - 0.05)));
  if (!v || v.toanBai) return { t: kep(ds / 3, ds), toanBai: true };
  // Lớp ngắn: lấy điểm giữa; vùng dài: lấy 0,5 s sau điểm đầu (chỗ thay đổi bắt đầu thấy được).
  const t = v.b - v.a <= 2 ? (v.a + v.b) / 2 : v.a + 0.5;
  return { t: kep(t, Math.min(dt || ds, ds || dt) || ds), toanBai: false };
}

export interface KhungSoSanh { t: number; toanBai: boolean; truoc: string | null; sau: string | null; loi?: string }

/**
 * Vẽ khung trước + sau tại cùng một giây bằng đường khung ĐẦY ĐỦ sẵn có: `tu_kiem {action: "khung"}` (L3 — khung màu thật
 * + B-roll + chữ / lớp hình / ảnh / phụ đề vẽ bằng hàm của bản xuất) chạy trên dự án của từng bên, chỉ đọc. Lỗi ⇒ lùi về
 * khung màu (`window.ctlt.khungMau`, không có chữ).
 */
export async function veKhungSoSanh(mucId: string, pb: Pick<PhienBan, 'truoc' | 'sau'>): Promise<KhungSoSanh> {
  const { t, toanBai } = giaySoSanh(pb.truoc, pb.sau);
  const { CONG_CU_THEM } = await import('./congCu');
  const { goiCongCu } = await import('./troLyCongCu');
  const pd = await goiCongCu('doc_phu_de', { tu: 0, den: 1e6 }).catch(() => ({ ketQua: undefined }));
  const cauVi = Array.isArray(pd.ketQua) ? (pd.ketQua as Array<{ a: number; b: number; chu: string }>).map((c) => ({ batDau: c.a, ketThuc: c.b, chu: c.chu })) : [];
  const ve = async (d: DuAn): Promise<{ url: string | null; loi?: string }> => {
    const n = { mucId, duAn: d, cauVi, kho: [], t, tenNguon: () => '', thucHien: () => ({ duAn: d, loi: 'Chỉ đọc.' }) };
    const r = await CONG_CU_THEM.tu_kiem?.({ action: 'khung', t: [t] }, n).catch((e: unknown) => ({ loi: (e as Error).message }));
    const url = (r as { anh?: string[] } | undefined)?.anh?.[0];
    if (url) return { url };
    const m = await window.ctlt.khungMau(mucId, d, t).catch((e: unknown) => ({ ok: false, loi: (e as Error).message, url: undefined }));
    return m.ok && m.url ? { url: m.url, loi: 'Khung chưa có chữ / lớp phủ.' } : { url: null, loi: m.loi ?? r?.loi ?? 'Không vẽ được khung.' };
  };
  const a = await ve(pb.truoc);
  const b = await ve(pb.sau);
  const loi = a.loi ?? b.loi;
  return { t, toanBai, truoc: a.url, sau: b.url, ...(loi ? { loi } : {}) };
}

/** Bên của phiên bản để quay về: `sau` = trạng thái sau chuỗi lệnh (mặc định cũ), `truoc` = trạng thái TRƯỚC chuỗi lệnh. */
export type BenPb = 'truoc' | 'sau';

/**
 * Lệnh quay về: thay dự án bằng trạng thái `ben` của phiên bản (mặc định SAU — tương thích lời gọi cũ).
 * 21/12 (PBTRUOC): bản "Tự lưu" có `sau` ≈ hiện tại ⇒ quay về SAU không đưa được về trạng thái trước chuỗi lệnh (dự án
 * "How Hackers…": `truoc` = 1 clip/12:05/13 lớp, `sau` = 3 clip/0:59/9 lớp, không có đường nào về bản 12:05) ⇒ cho chọn bên.
 */
export const lenhQuayVe = (pb: Pick<PhienBan, 'id' | 'sau'> & Partial<Pick<PhienBan, 'truoc'>>, ben: BenPb = 'sau'): Lenh =>
  ({ loai: 'quayVePhienBan', duAn: ben === 'truoc' && pb.truoc ? pb.truoc : pb.sau, id: pb.id });

/** "12:05,2 · 1 clip · 13 lớp · 1080p" — mô tả trạng thái đích để người dùng biết chắc mình quay về đâu. */
export function moTaTrangThai(d: Pick<DuAn, 'chuoi' | 'lop'> & Partial<Pick<DuAn, 'xuat'>>): string {
  const dai = tongDaiChuoi(d.chuoi ?? []);
  const p = Math.floor(dai / 60);
  const g = dai - p * 60;
  const dongHo = `${p}:${g.toFixed(1).padStart(4, '0').replace('.', ',')}`;
  return `${dongHo} · ${d.chuoi?.length ?? 0} clip · ${d.lop?.length ?? 0} lớp${d.xuat?.chatLuong ? ` · ${d.xuat.chatLuong}` : ''}`;
}

/** Câu xác nhận ghi ĐÚNG đích (bên, giờ, độ dài, số clip / lớp). */
export function cauXacNhanQuayVe(pb: Pick<PhienBan, 'luc' | 'truoc' | 'sau'>, ben: BenPb, bayGio = Date.now()): string {
  const d = ben === 'truoc' ? pb.truoc : pb.sau;
  return `Thay bản dựng hiện tại bằng bản ${ben === 'truoc' ? 'TRƯỚC' : 'SAU'} của phiên bản ${gioPhienBan(pb.luc, bayGio)} (${moTaTrangThai(d)})? `
    + 'Trạng thái hiện tại được lưu thành phiên bản "Trước khi quay về"; ⌘Z để trở lại.';
}

/** Nhãn phiên bản tự lưu ngay trước khi quay về. */
export const cauTruocQuayVe = (pb: Pick<PhienBan, 'luc'>, ben: BenPb, bayGio = Date.now()) =>
  `Trước khi quay về bản ${ben === 'truoc' ? 'trước' : 'sau'} ${gioPhienBan(pb.luc, bayGio)}`;

/**
 * Lưu trạng thái hiện tại thành MỘT phiên bản (sửa tay, cho phép trùng) trước khi quay về — dùng khi không có bộ theo dõi
 * sửa tay (`phienBanTay`) cho mục. Không chặn quay về nếu lưu hỏng (trả lời báo).
 */
export async function luuTruocQuayVe(mucId: string, hienTai: DuAn, cau: string): Promise<string | null> {
  const r = await window.ctlt.phienBanLuu(mucId, { cau, nguon: 'sua-tay', soLenh: 0, soBuoc: 0, truoc: hienTai, sau: hienTai, luc: Date.now(), choPhepGiong: true })
    .catch((e: unknown) => ({ ok: false as const, loi: (e as Error).message }));
  return r.ok ? null : `Chưa lưu được bản "Trước khi quay về": ${r.loi ?? 'lỗi không rõ'}`;
}
/** Khoá ⌘Z riêng (không gộp với lệnh tay trước đó). */
export const khoaQuayVe = (id: string): string => `phien-ban:${id}:${Date.now()}`;

/** "14:05" hôm nay, "15/12 14:05" ngày khác. */
export function gioPhienBan(luc: number, bayGio = Date.now()): string {
  const d = new Date(luc);
  const n = new Date(bayGio);
  const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return d.toDateString() === n.toDateString() ? hm : `${d.getDate()}/${d.getMonth() + 1} ${hm}`;
}

// ── Xoá phiên bản (16/12) — CHỈ nút của người dùng trong danh sách; không đổi dự án, không vào lịch sử ⌘Z ──
export type MucXoaPb = { id: string; luc: number } | { tatCa: true; so: number };

/** Câu xác nhận ngay trong khung (nói rõ: dự án không đổi, KHÔNG hoàn tác được). */
export function cauXacNhanXoa(m: MucXoaPb, bayGio = Date.now()): string {
  return 'tatCa' in m
    ? `Xoá cả ${m.so} phiên bản của video này? Bản dựng hiện tại không đổi; không hoàn tác được.`
    : `Xoá phiên bản ${gioPhienBan(m.luc, bayGio)}? Bản dựng hiện tại không đổi; không hoàn tác được.`;
}

export interface KqXoaPb { ok: boolean; bao: string; daXoa: string[]; ds: MetaPhienBan[] | null }

/** Gọi máy xoá; lỗi IPC / IO ⇒ một câu tiếng Việt, `ds` = danh sách mới máy trả (null nếu không có ⇒ đọc lại). */
export async function xoaPhienBanUi(mucId: string, m: MucXoaPb): Promise<KqXoaPb> {
  const r = await window.ctlt.phienBanXoa(mucId, 'tatCa' in m ? { tatCa: true } : { id: m.id })
    .catch((e: unknown) => ({ ok: false, loi: `Không xoá được: ${(e as Error).message}`, daXoa: [] as string[], ds: null }));
  const bao = r.ok
    ? ('tatCa' in m ? (r.daXoa.length ? `Đã xoá ${r.daXoa.length} phiên bản.` : 'Không còn phiên bản nào để xoá.') : `Đã xoá phiên bản ${gioPhienBan(m.luc)}.`)
    : r.loi ?? 'Không xoá được phiên bản.';
  return { ok: r.ok, bao, daXoa: r.daXoa ?? [], ds: Array.isArray(r.ds) ? r.ds : null };
}

/**
 * Sau khi xoá: bỏ mã phiên bản đã mất khỏi các lượt chat (nút So sánh trên thẻ kết quả biến mất thay vì mở ra "không đọc
 * được"). `conLai` = danh sách sau xoá (null ⇒ chỉ dựa vào `daXoa`). Trả CHÍNH đối tượng cũ khi không lượt nào đổi.
 */
export function boPhienBanDaXoa<L extends { phienBan?: string }>(luot: Record<string, L> | undefined, daXoa: readonly string[], conLai: readonly MetaPhienBan[] | null): Record<string, L> | undefined {
  if (!luot) return luot;
  const xoa = new Set(daXoa);
  const con = conLai ? new Set(conLai.map((x) => x.id)) : null;
  let doi = false;
  const moi: Record<string, L> = {};
  for (const [k, l] of Object.entries(luot)) {
    if (l.phienBan && (xoa.has(l.phienBan) || (con && !con.has(l.phienBan)))) {
      const { phienBan: _bo, ...x } = l;
      moi[k] = x as L;
      doi = true;
    } else moi[k] = l;
  }
  return doi ? moi : luot;
}
