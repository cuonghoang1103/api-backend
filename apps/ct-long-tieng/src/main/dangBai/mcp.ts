/**
 * Công cụ MCP `hang_dang_bai` — phía main (dùng chung cho Trợ lý trong app và Claude Code ngoài app).
 * Hành động: xem · them · sua. KHÔNG có duyệt / đăng / đăng ngay — agent chỉ chuẩn bị nháp; sửa ⇒ bài về "chờ duyệt".
 * Không nhập electron (test được).
 */
import { NEN_TANG, TEN_NEN_TANG, TEN_TRANG_THAI, canMayBat, trangThaiBai, type NenTang, type NoiDung, type ThayDoiBai } from '../../shared/dangBai';
import type { HangDang } from './hangDoi';

export interface BanXuatThuVien { mucId: string; tieuDe: string; tep: string; luc: number; rong?: number | null; cao?: number | null; thoiLuong?: number | null }
export interface PhuThuocMcp {
  hang: HangDang;
  dsBanXuat: () => Promise<BanXuatThuVien[]>;
  now?: () => number;
  /** Thêm có đo kích thước / thời lượng (app thật); thiếu ⇒ `hang.them` với số đo từ thư viện. */
  them?: (ds: Array<{ mucId: string; tep: string; ten: string }>) => ReturnType<HangDang['them']>;
}

export const HANH_DONG_MCP = ['xem', 'them', 'sua'] as const;
const CAM = /duyet|duyệt|approve|dang|đăng|publish|post/i;

const boDau = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const gio = (t: number | null) => (t === null ? null : new Date(t).toLocaleString('vi-VN', { hour12: false }));

function tomTat(pt: PhuThuocMcp) {
  const ds = pt.hang.danhSach();
  return {
    tong: ds.length,
    bai: ds.map((b) => ({
      id: b.id, ten: b.tenHienThi, muc: b.mucId, tep: b.tep, gioDang: gio(b.gioDang), cheDo: b.cheDo === 'ngay' ? 'tự đăng ngay' : 'AI đăng theo lịch', trangThai: TEN_TRANG_THAI[trangThaiBai(b)],
      canhBao: b.canhBao,
      nenTang: Object.fromEntries(NEN_TANG.filter((nt) => b.nenTang[nt].bat).map((nt) => {
        const p = b.nenTang[nt];
        return [nt, { trangThai: TEN_TRANG_THAI[p.trangThai], tieuDe: p.noiDung.tieuDe, moTa: p.noiDung.moTa, hashtag: p.noiDung.hashtag, ...(p.link ? { link: p.link } : {}), ...(p.loi ? { loi: p.loi } : {}) }];
      })),
    })),
    canMacBat: canMayBat(ds, (pt.now ?? Date.now)()).map((x) => `${TEN_NEN_TANG[x.nt]} lúc ${gio(x.gio)}`),
    nhac: 'Agent chỉ chuẩn bị nháp. Người dùng tự DUYỆT trong app (trang Lịch đăng › Duyệt) — không có công cụ duyệt / đăng cho agent.',
  };
}

const laNt = (x: string): x is NenTang => (NEN_TANG as string[]).includes(x);

export async function xuLyMcpDangBai(thamSo: unknown, pt: PhuThuocMcp): Promise<{ ketQua?: unknown; loi?: string }> {
  const o = (thamSo && typeof thamSo === 'object' ? thamSo : {}) as Record<string, unknown>;
  const hd = typeof o.hanhDong === 'string' ? o.hanhDong : 'xem';
  if (!(HANH_DONG_MCP as readonly string[]).includes(hd)) {
    return { loi: CAM.test(hd) ? 'Agent KHÔNG duyệt / đăng được. Chuẩn bị nháp xong thì nhắc người dùng mở Lịch đăng › Duyệt trong app.' : 'hanhDong = xem | them | sua.' };
  }
  if (hd === 'xem') return { ketQua: tomTat(pt) };

  if (hd === 'them') {
    let ds = await pt.dsBanXuat();
    const muc = Array.isArray(o.muc) ? o.muc.filter((x): x is string => typeof x === 'string') : typeof o.mucId === 'string' ? [o.mucId] : [];
    if (muc.length) ds = ds.filter((x) => muc.includes(x.mucId) || muc.includes(`${x.mucId}/${x.tep}`));
    if (typeof o.tim === 'string' && o.tim.trim()) {
      const tu = boDau(o.tim).split(/\s+/).filter(Boolean);
      const chu = (x: BanXuatThuVien) => boDau(`${x.tieuDe} ${x.mucId} ${x.tep}`);
      // Cả cụm khớp nguyên văn thì chỉ lấy những mục đó ("N thử" không kéo theo mọi tên có chữ n); không thì mọi từ đều phải có.
      const cum = tu.join(' ');
      const nguyenCum = ds.filter((x) => chu(x).includes(cum));
      ds = nguyenCum.length ? nguyenCum : ds.filter((x) => { const s = chu(x); return tu.every((t) => s.includes(t)); });
    }
    // Mặc định một bản xuất (mới nhất) mỗi mục; tatCaBan ⇒ mọi bản xuất (vd. bản TikTok + bản YouTube).
    ds.sort((a, b) => b.luc - a.luc);
    if (o.tatCaBan !== true) { const da = new Set<string>(); ds = ds.filter((x) => (da.has(x.mucId) ? false : (da.add(x.mucId), true))); }
    if (typeof o.trongNgay === 'number' && o.trongNgay > 0) { const moc = (pt.now ?? Date.now)() - o.trongNgay * 86_400_000; ds = ds.filter((x) => x.luc >= moc); }
    const gioiHan = typeof o.gioiHan === 'number' && o.gioiHan > 0 ? Math.min(50, Math.floor(o.gioiHan)) : 10;
    ds = ds.slice(0, gioiHan);
    if (!ds.length) return { loi: 'Không tìm thấy bản xuất nào khớp (cần video đã XUẤT trong thư viện). Thử bỏ bớt "tim" hoặc tăng "trongNgay".' };
    const r = pt.them
      ? await pt.them(ds.map((x) => ({ mucId: x.mucId, tep: x.tep, ten: x.tieuDe })))
      : await pt.hang.them(ds.map((x) => ({ mucId: x.mucId, tep: x.tep, ten: x.tieuDe, rong: x.rong, cao: x.cao, thoiLuong: x.thoiLuong })));
    return { ketQua: { daThem: r.them.map((b) => ({ id: b.id, ten: b.tenHienThi, tep: b.tep })), boQuaTrung: r.trung, nhac: 'Đã vào hàng ở trạng thái CHỜ DUYỆT. Viết nháp bằng hanhDong "sua", rồi nhắc người dùng duyệt trong app.' } };
  }

  // sua
  const id = typeof o.id === 'string' ? o.id : '';
  if (!id) return { loi: 'Thiếu id bài (lấy bằng hanhDong "xem").' };
  const td: ThayDoiBai = {};
  if (o.gioDang !== undefined) {
    const t = typeof o.gioDang === 'number' ? o.gioDang : typeof o.gioDang === 'string' ? Date.parse(o.gioDang) : NaN;
    if (!Number.isFinite(t)) return { loi: 'gioDang phải là thời điểm ISO (vd "2026-12-16T19:30:00+07:00") hoặc ms.' };
    td.gioDang = t;
  }
  if (o.nenTang && typeof o.nenTang === 'object') {
    td.nenTang = {};
    for (const [k, v] of Object.entries(o.nenTang as Record<string, unknown>)) {
      if (!laNt(k) || !v || typeof v !== 'object') continue;
      const x = v as Record<string, unknown>;
      const nd: Partial<NoiDung> = {};
      if (typeof x.tieuDe === 'string') nd.tieuDe = x.tieuDe;
      if (typeof x.moTa === 'string') nd.moTa = x.moTa;
      if (Array.isArray(x.hashtag)) nd.hashtag = x.hashtag.filter((h): h is string => typeof h === 'string');
      td.nenTang[k] = { ...(typeof x.bat === 'boolean' ? { bat: x.bat } : {}), ...(Object.keys(nd).length ? { noiDung: nd } : {}) };
    }
  }
  const r = await pt.hang.sua(id, td, 'ai');
  if (!r.ok) return { loi: r.loi };
  return { ketQua: { id, trangThai: 'Chờ duyệt', canhBao: r.bai?.canhBao ?? [], nhac: 'Đã sửa nháp — bài ở trạng thái CHỜ DUYỆT. Nhắc người dùng mở Lịch đăng › Duyệt trong app.' } };
}
