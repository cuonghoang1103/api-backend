/**
 * Đợt I6a — công cụ Trợ lý "SỬA THEO LỜI" + phần dùng chung với bảng Sửa theo lời (`../SuaTheoLoi.tsx`):
 *  - doc_loi          lời bản dựng (theo timeline SAU cắt) kèm chỉ số từ ⇒ để xoá theo khoảng chỉ số.
 *  - xoa_theo_loi     xoá một từ / cụm (mọi chỗ với tatCa) hoặc khoảng chỉ số từ ⇒ cắt đúng đoạn video, một bước ⌘Z.
 *  - bo_cau_quay_lai  phát hiện câu nói lại (retake) ⇒ giữ lần cuối / lần khớp kịch bản nhất, xoá các lần trước.
 * Mốc từ đọc qua `docMocTuNguon` (`../mocTuNguon.ts`: mốc Whisper thật, thiếu thì ước lượng từ .srt — LOI043). Schema MCP: resources/mcp/cong-cu/loi.json.
 */
import type { Clip, DuAn } from '../../../shared/duAn';
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { tongDaiChuoi } from '../../../shared/chuoi';
import type { Tu } from '../../../shared/phuDeDong';
import { banLoi, doanXoaQuayLai, lenhXoaTu, nangTheoChuoi, noiChu, timCum, timQuayLai, type BanLoi, type DeXuatQuayLai, type TuLoi } from '../../../shared/suaTheoLoi';
import type { NguCanhTroLy } from '../troLyCongCu';
import type { XuLyCongCu } from './index';
import { docMocTuCacNguon } from '../mocTuNguon';
import { CAU_UOC_LUONG } from '../../../shared/mocTuUoc';

const tl = () => import('../troLyCongCu');
const tron = (x: number, k = 2): number => Math.round(x * 10 ** k) / 10 ** k;

/** Kịch bản đã dán cho mục (bảng Sửa theo lời lưu) — dùng khi công cụ không được truyền kichBan. */
export const khoaKichBan = (mucId: string): string => `ctlt-kich-ban:${mucId}`;
export const docKichBanLuu = (mucId: string): string => { try { return localStorage.getItem(khoaKichBan(mucId)) ?? ''; } catch { return ''; } };

/**
 * Mốc từ (giây nguồn) của mọi nguồn trong chuỗi. `thieu` = nguồn không có lời nào; `uoc` = nguồn chỉ có phụ đề theo câu
 * ⇒ mốc ƯỚC LƯỢNG chia theo âm tiết (LOI043: trước đây mục lồng tiếng chỉ có .srt bản dịch bị báo "Chưa có mốc từng từ").
 */
export async function docTuNguon(mucId: string, chuoi: Clip[]): Promise<{ tu: Map<string, Tu[]>; thieu: string[]; uoc: string[] }> {
  return docMocTuCacNguon(mucId, chuoi.map((c) => c.nguon));
}

export async function banLoiCua(n: Pick<NguCanhTroLy, 'mucId' | 'duAn'>): Promise<BanLoi & { thieu: string[]; uoc: string[] }> {
  const { tu, thieu, uoc } = await docTuNguon(n.mucId, n.duAn.chuoi);
  return { ...banLoi(n.duAn.chuoi, (x) => tu.get(x)), thieu, uoc };
}

/** Mốc ước lượng ⇒ dò lặng thật rộng ±0,5 s quanh mép (mốc thật: ±0,25 s). */
export const LECH_MOC_UOC = 0.5;
/** Trường báo kèm kết quả khi có nguồn mốc ước lượng (không phải lỗi). */
const baoUoc = (b: { uoc: string[] }): Record<string, unknown> => (b.uoc.length ? { mocTu: 'uoc-luong', nguonUocLuong: b.uoc, ghiChuMocTu: CAU_UOC_LUONG } : {});

/** Sóng âm (tư liệu timeline, 50 mẫu/s) của mọi nguồn trong chuỗi ⇒ độ lớn theo giây dựng, để mép cắt rơi vào lặng THẬT. */
export async function nangCua(mucId: string, d: DuAn): Promise<((T: number) => number | null) | undefined> {
  const song = await docSongNguon(mucId, d);
  return song.size ? nangTheoChuoi(d.chuoi, (x) => song.get(x)) : undefined;
}

/** Sóng âm theo NGUỒN (không phụ thuộc chuỗi — bảng giữ lại, dựng hàm theo chuỗi lúc xoá). */
export async function docSongNguon(mucId: string, d: DuAn): Promise<Map<string, { tocDo: number; du: Uint8Array }>> {
  const song = new Map<string, { tocDo: number; du: Uint8Array }>();
  for (const x of new Set(d.chuoi.map((c) => c.nguon))) {
    try {
      const t = await window.ctlt.tuLieu(x || mucId, x === '' && d.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi');
      if (!t.songAm) continue;
      const bin = atob(t.songAm.du);
      const u = new Uint8Array(bin.length);
      for (let k = 0; k < bin.length; k += 1) u[k] = bin.charCodeAt(k);
      song.set(x, { tocDo: t.songAm.tocDo, du: u });
    } catch { /* thiếu tư liệu ⇒ dùng mốc Whisper */ }
  }
  return song;
}

/** Xoá các đoạn chỉ số từ — MỘT bước ⌘Z (khoá lượt). Trả số giây đã cắt. */
export function xoaDoanTu(d: DuAn, tu: TuLoi[], doan: Array<[number, number]>, thucHien: NguCanhTroLy['thucHien'], khoa?: string | null, nang?: (T: number) => number | null, lechMoc?: number): { giay: number; soCho: number; loi?: string } {
  const { lenh, khoang, giay } = lenhXoaTu(tu, doan, tongDaiChuoi(d.chuoi), { nang, ...(lechMoc ? { lechMoc } : {}) });
  if (!lenh.length) return { giay: 0, soCho: 0, loi: 'Đoạn chọn quá ngắn để cắt.' };
  const k = khoa ?? `${TIEN_TO_LUOT}loi-${Date.now()}`;
  for (const l of lenh) { const r = thucHien(l, k); if (r.loi) return { giay, soCho: khoang.length, loi: r.loi }; }
  return { giay, soCho: khoang.length };
}

const chuDoan = (tu: TuLoi[], i: number, j: number) => noiChu(tu, i, j);
const CHUA_CO_TU = (thieu: string[]) => `Chưa có lời (cả mốc từng từ lẫn phụ đề) — gọi tao_phu_de cho: ${thieu.join(', ')} rồi đợi xong.`;

export const CONG_CU_LOI: Record<string, XuLyCongCu> = {
  /** Lời bản dựng kèm chỉ số từ (theo timeline sau cắt). */
  async doc_loi(o, n) {
    const b = await banLoiCua(n);
    if (!b.tu.length) return { loi: CHUA_CO_TU(b.thieu) };
    const tu = typeof o.tu === 'number' ? Math.max(0, Math.floor(o.tu)) : 0;
    const den = typeof o.den === 'number' ? Math.min(b.tu.length - 1, Math.floor(o.den)) : Math.min(b.tu.length - 1, tu + 799);
    const doan: string[] = [];
    for (let i = tu; i <= den; i += 1) doan.push(`[${i}]${b.tu[i].dinh ? '~' : ''}${b.tu[i].w}`);
    return { ketQua: { soTu: b.tu.length, tu, den, giayDau: b.tu[tu]?.a, loi: doan.join(' '), ...(den < b.tu.length - 1 ? { conNua: `gọi lại với tu: ${den + 1}` } : {}), daCat: b.cat.length, ...baoUoc(b) } };
  },

  /** Xoá theo lời: một từ / cụm (tatCa ⇒ mọi chỗ; lan ⇒ chỗ thứ lan) hoặc khoảng chỉ số tuChiSo..denChiSo. */
  async xoa_theo_loi(o, n) {
    const b = await banLoiCua(n);
    if (!b.tu.length) return { loi: CHUA_CO_TU(b.thieu) };
    let doan: Array<[number, number]> = [];
    if (typeof o.tuChiSo === 'number') {
      const i = Math.floor(o.tuChiSo);
      const j = typeof o.denChiSo === 'number' ? Math.floor(o.denChiSo) : i;
      if (i < 0 || j >= b.tu.length || j < i) return { loi: `Chỉ số ngoài phạm vi 0–${b.tu.length - 1} (xem doc_loi).` };
      doan = [[i, j]];
    } else if (typeof o.tu === 'string' && o.tu.trim()) {
      const cho = timCum(b.tu, o.tu);
      if (!cho.length) return { ketQua: `Không thấy "${o.tu}" trong lời bản dựng.` };
      if (o.tatCa === true) doan = cho;
      else if (typeof o.lan === 'number' && cho[Math.floor(o.lan) - 1]) doan = [cho[Math.floor(o.lan) - 1]];
      else if (cho.length === 1) doan = cho;
      else return { ketQua: { soCho: cho.length, cho: cho.slice(0, 60).map(([i, j], k) => ({ lan: k + 1, t: tron(b.tu[i].a), tuChiSo: i, denChiSo: j, quanh: chuDoan(b.tu, Math.max(0, i - 4), Math.min(b.tu.length - 1, j + 4)) })), goiY: 'Nhiều chỗ: gọi lại với tatCa: true (xoá hết) hoặc lan: <số> / tuChiSo..denChiSo.' } };
    } else return { loi: 'Cần tu: "từ hoặc cụm" (tatCa?: true) hoặc tuChiSo (+ denChiSo).' };
    const truoc = tongDaiChuoi(n.duAn.chuoi);
    const r = xoaDoanTu(n.duAn, b.tu, doan, n.thucHien, (await tl()).layLuotGop(), await nangCua(n.mucId, n.duAn), b.uoc.length ? LECH_MOC_UOC : undefined);
    if (r.loi) return { loi: r.loi };
    return { ketQua: `Đã cắt ${r.soCho} chỗ (${doan.map(([i, j]) => `"${chuDoan(b.tu, i, j)}"`).slice(0, 8).join(', ')}${doan.length > 8 ? '…' : ''}), bản dựng ${tron(truoc)} → ${tron(tongDaiChuoi(n.duAn.chuoi))} s. Hoàn tác: ⌘Z.${b.uoc.length ? ` ${CAU_UOC_LUONG}` : ''}` };
  },

  /** Câu quay lại: đề xuất (chiDeXuat) hoặc áp (mọi đề xuất / chon = id). */
  async bo_cau_quay_lai(o, n) {
    const b = await banLoiCua(n);
    if (!b.tu.length) return { loi: CHUA_CO_TU(b.thieu) };
    const kichBan = typeof o.kichBan === 'string' && o.kichBan.trim() ? o.kichBan : docKichBanLuu(n.mucId);
    let ds = timQuayLai(b.tu, { kichBan });
    const tomTat = (d: DeXuatQuayLai) => ({ id: d.id, t: tron(d.t), doTin: d.doTin, lyDo: d.lyDo, lan: d.lan.map((l, k) => ({ chu: l.chu, ...(l.khopKichBan !== undefined ? { khopKichBan: l.khopKichBan } : {}), [k === d.giu ? 'giu' : 'xoa']: true })) });
    if (!ds.length) return { ketQua: `Không thấy câu nói lại nào${kichBan ? ' (đã căn theo kịch bản)' : ''}.` };
    if (o.chiDeXuat === true) return { ketQua: { soCum: ds.length, coKichBan: !!kichBan, deXuat: ds.map(tomTat), goiY: 'Áp: bo_cau_quay_lai {} (tất cả) hoặc {chon: [id…]}.', ...baoUoc(b) } };
    if (Array.isArray(o.chon)) { const c = new Set(o.chon.map(String)); ds = ds.filter((d) => c.has(d.id)); if (!ds.length) return { loi: 'Không id nào khớp — gọi với chiDeXuat: true để xem id.' }; }
    const truoc = tongDaiChuoi(n.duAn.chuoi);
    const r = xoaDoanTu(n.duAn, b.tu, doanXoaQuayLai(ds), n.thucHien, (await tl()).layLuotGop(), await nangCua(n.mucId, n.duAn), b.uoc.length ? LECH_MOC_UOC : undefined);
    if (r.loi) return { loi: r.loi };
    return { ketQua: { daBo: ds.length, giayCat: r.giay, banDung: `${tron(truoc)} → ${tron(tongDaiChuoi(n.duAn.chuoi))} s`, cum: ds.map(tomTat), hoanTac: '⌘Z (một bước)', ...baoUoc(b) } };
  },
};
