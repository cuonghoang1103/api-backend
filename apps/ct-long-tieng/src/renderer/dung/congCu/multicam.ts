/**
 * Công cụ Trợ lý nhóm MULTICAM (J1): `multicam_tao` (khớp giờ các góc theo sóng âm rồi tạo clip multicam),
 * `multicam_chuyen` (đặt các điểm chuyển góc theo giây dựng — để AI cắt theo người đang nói), `multicam_tu_dong` (chọn góc
 * theo nguồn có tiếng to nhất ở từng đoạn). Áp qua lớp lệnh với khoá lượt ⇒ một bước ⌘Z.
 * Schema MCP: resources/mcp/cong-cu/multicam.json.
 */
import type { MucThuVien } from '../../../shared/ipc';
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { doanMulticam, tomTatMulticam, tuDongChonGoc } from '../../../shared/multicam';
import { layLuotGop, type NguCanhTroLy } from '../troLyCongCu';
import type { XuLyCongCu } from './index';

const laTiengRieng = (x: MucThuVien | undefined) => !!x && /\.(m4a|mp3|wav|aac|flac|ogg|opus)$/i.test(decodeURIComponent(x.vi ?? x.viGoc ?? ''));
const tron = (x: number, k = 1000) => Math.round(x * k) / k;

/** '' / "chinh" / "video chính" ⇒ video chính; còn lại: mã mục hoặc tiêu đề (khớp đúng rồi tới chứa). */
function giaiNguon(v: unknown, ds: MucThuVien[], mucId: string): string | null {
  if (typeof v !== 'string') return null;
  const s = v.trim();
  if (!s || /^(chinh|chính|video chính|video chinh|\(video chính\)|goc1|góc 1)$/i.test(s) || s === mucId) return '';
  const theoId = ds.find((x) => x.id === s);
  if (theoId) return theoId.id;
  const k = s.toLowerCase();
  return (ds.find((x) => x.tieuDe.toLowerCase() === k) ?? ds.find((x) => x.tieuDe.toLowerCase().includes(k) || x.id.toLowerCase().includes(k)))?.id ?? null;
}

async function multicamTao(o: Record<string, unknown>, n: NguCanhTroLy): Promise<{ ketQua?: unknown; loi?: string }> {
  const vao = Array.isArray(o.goc) ? o.goc.slice(0, 4) : [];
  const ds = await window.ctlt.thuVien();
  const ma = vao.map((v) => giaiNguon(v, ds, n.mucId));
  const sai = vao.filter((_, i) => ma[i] === null);
  if (sai.length) return { loi: `Không tìm thấy nguồn: ${sai.map(String).join(', ')} — xem danh_sach_video.` };
  let goc = [...new Set(ma as string[])];
  const trenRanh = new Set(n.duAn.chuoi.map((c) => c.nguon));
  // Góc 1 = nguồn đang trên rãnh chính: đưa nó lên đầu; không có thì thêm nguồn chính của rãnh.
  const ref = goc.find((g) => trenRanh.has(g)) ?? (trenRanh.size === 1 ? [...trenRanh][0] : null);
  if (ref === null) return { loi: 'Không góc nào đang có clip trên rãnh chính — chèn video góc 1 vào rãnh chính trước (chenDoan).' };
  goc = [ref, ...goc.filter((g) => g !== ref)];
  if (goc.length < 2 || goc.length > 4) return { loi: 'Multicam cần 2–4 góc máy (gồm cả góc 1 trên rãnh chính).' };
  const tiengAm = laTiengRieng(ds.find((x) => goc.slice(1).includes(x.id)));
  if (tiengAm) return { loi: 'Góc máy phải là VIDEO — tệp chỉ có tiếng thì truyền vào tiengChinh.' };
  const gop = layLuotGop() ?? `${TIEN_TO_LUOT}multicam-${Date.now()}`;
  const ketQua: Array<Record<string, unknown>> = [];
  const lenhGoc: Array<{ nguon: string; lech?: number; toc?: number; tinCay?: number; dai?: number }> = [{ nguon: ref }];
  for (const b of goc.slice(1)) {
    const r = await window.ctlt.dongBoNguon(n.mucId, ref, b);
    if (!r.ok || !r.kq) return { loi: `Không khớp được góc "${n.tenNguon(b)}": ${r.loi ?? 'lỗi'}`, ketQua } as { loi: string };
    const k = r.kq;
    lenhGoc.push({ nguon: b, lech: k.lech, toc: k.toc, tinCay: k.tinCay, dai: k.thoiLuongB });
    ketQua.push({ goc: lenhGoc.length, nguon: b, ten: n.tenNguon(b), lech: tron(k.lech, 10000), troiPpm: k.troiPpm, tinCay: k.tinCay, mucTinCay: k.muc, khop: `${k.soKhop}/${k.soCua} cửa sổ, sai lệch ≤ ${k.saiSoMs} ms` });
  }
  const thap = ketQua.filter((x) => x.mucTinCay === 'thap');
  if (thap.length && o.epBuoc !== true) return { ketQua: { ketQua, chuaTao: `Góc ${thap.map((x) => x.goc).join(', ')} đồng bộ tin cậy thấp (< 0,35) — có thể không cùng cảnh. Kiểm lại nguồn, hoặc gọi lại với epBuoc: true.` } };
  // Tiếng chính: một góc (tiếng camera đó) hoặc mic rời (khớp thêm).
  let tieng: { muc: string; lech?: number; toc?: number } | null | undefined;
  if (o.tiengChinh !== undefined) {
    const t = giaiNguon(o.tiengChinh, ds, n.mucId);
    if (t === null) return { loi: `Không tìm thấy nguồn tiếng chính "${String(o.tiengChinh)}".` };
    if (t === ref) tieng = null;
    else {
      const g = lenhGoc.find((x) => x.nguon === t);
      if (g) tieng = { muc: t, lech: g.lech, toc: g.toc };
      else {
        const r = await window.ctlt.dongBoNguon(n.mucId, ref, t);
        if (!r.ok || !r.kq) return { loi: `Không khớp được tiếng chính "${n.tenNguon(t)}": ${r.loi ?? 'lỗi'}` };
        if (r.kq.muc === 'thap' && o.epBuoc !== true) return { loi: `Tiếng chính "${n.tenNguon(t)}" khớp tin cậy thấp (${r.kq.tinCay}) — kiểm lại hoặc epBuoc: true.` };
        tieng = { muc: t, lech: r.kq.lech, toc: r.kq.toc };
        ketQua.push({ tiengChinh: n.tenNguon(t), lech: tron(r.kq.lech, 10000), tinCay: r.kq.tinCay });
      }
    }
  }
  const r = n.thucHien({ loai: 'taoMulticam', goc: lenhGoc, ...(tieng !== undefined ? { tieng } : {}) }, gop);
  if (r.loi) return { loi: r.loi };
  return { ketQua: { ketQua, multicam: tomTatMulticam(r.duAn, n.tenNguon), goiY: 'Giờ cả bài đang ở góc 1. Cắt góc bằng multicam_chuyen {doan: [{t, goc}]} (t = giây dựng) hoặc multicam_tu_dong (theo người đang nói).' } };
}

async function multicamChuyen(o: Record<string, unknown>, n: NguCanhTroLy): Promise<{ ketQua?: unknown; loi?: string }> {
  if (!n.duAn.multicam) return { loi: 'Chưa có multicam — gọi multicam_tao trước.' };
  const ds = (Array.isArray(o.doan) ? o.doan : []).slice(0, 2000).flatMap((x) => {
    const v = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
    return typeof v.t === 'number' && Number.isFinite(v.t) ? [{ t: v.t, goc: Number(v.goc) }] : [];
  });
  const r = n.thucHien({ loai: 'datCatMulticam', catDung: ds, them: o.them === true }, layLuotGop() ?? `${TIEN_TO_LUOT}multicam-${Date.now()}`);
  if (r.loi) return { loi: r.loi };
  return { ketQua: { multicam: tomTatMulticam(r.duAn, n.tenNguon) } };
}

/** Sóng âm (đỉnh 0..255, 50 mẫu/s) của một nguồn — main tạo nền ⇒ hỏi lại tới khi có (≤ 60 s). */
async function songAmCua(nguon: string, n: NguCanhTroLy, ds: MucThuVien[]): Promise<{ tocDo: number; du: Uint8Array } | null> {
  const id = nguon || n.mucId;
  const x = ds.find((m) => m.id === id);
  const ban = x?.viGoc ? 'viGoc' : 'vi';
  for (let i = 0; i < 60; i += 1) {
    const tl = await window.ctlt.tuLieu(id, ban);
    if (tl.songAm) {
      const s = atob(tl.songAm.du);
      const u = new Uint8Array(s.length);
      for (let k = 0; k < s.length; k += 1) u[k] = s.charCodeAt(k);
      return { tocDo: tl.songAm.tocDo, du: u };
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return null;
}

async function multicamTuDong(o: Record<string, unknown>, n: NguCanhTroLy): Promise<{ ketQua?: unknown; loi?: string }> {
  const m = n.duAn.multicam;
  if (!m) return { loi: 'Chưa có multicam — gọi multicam_tao trước.' };
  const ds = await window.ctlt.thuVien();
  const song = await Promise.all(m.goc.map((g) => songAmCua(g.nguon, n, ds)));
  const thieu = m.goc.filter((_, i) => !song[i]).map((g) => n.tenNguon(g.nguon));
  if (song.filter(Boolean).length < 2) return { loi: `Chưa đọc được tiếng của đủ góc (${thieu.join(', ')}) — thử lại sau ít giây.` };
  const tu = typeof o.tu === 'number' ? o.tu : 0;
  const den = typeof o.den === 'number' ? o.den : Infinity;
  // Khoảng nguồn góc 1 của các đoạn nằm trong [tu, den) giây dựng.
  const khoang: Array<[number, number]> = [];
  for (const x of doanMulticam(n.duAn)) {
    const a = Math.max(x.T0, tu);
    const b = Math.min(x.T1, den);
    if (b - a < 0.05) continue;
    const s0 = x.s0 + (a - x.T0);
    const s1 = x.s0 + (b - x.T0);
    const cuoi = khoang[khoang.length - 1];
    if (cuoi && Math.abs(cuoi[1] - s0) < 1e-3) cuoi[1] = s1; else khoang.push([s0, s1]);
  }
  if (!khoang.length) return { loi: 'Không có đoạn nào của góc 1 trong khoảng này.' };
  const tuy = { giu: typeof o.giu === 'number' ? Math.max(0.5, Math.min(30, o.giu)) : 2, treDb: typeof o.treDb === 'number' ? Math.max(0, Math.min(20, o.treDb)) : 3 };
  const moi = tuDongChonGoc(m, song, khoang, tuy);
  // Giữ điểm chuyển cũ ngoài khoảng xử lý, thay phần bên trong.
  const trong = (s: number) => khoang.some(([a, b]) => s >= a - 1e-6 && s < b);
  const cat = [...m.cat.filter((c) => !trong(c.t)), ...moi];
  const r = n.thucHien({ loai: 'datCatMulticam', cat }, layLuotGop() ?? `${TIEN_TO_LUOT}multicam-${Date.now()}`);
  if (r.loi) return { loi: r.loi };
  return { ketQua: { soDiemChuyen: moi.length, ...(thieu.length ? { thieuTieng: thieu } : {}), multicam: tomTatMulticam(r.duAn, n.tenNguon), ghiChu: 'Chọn góc có tiếng to nhất (đã khử chênh độ nhạy từng mic) mỗi 0,5 s, giữ góc ít nhất giu giây. Hợp khi mỗi máy đặt gần một người.' } };
}

export const CONG_CU_MULTICAM: Record<string, XuLyCongCu> = {
  multicam_tao: multicamTao,
  multicam_chuyen: multicamChuyen,
  multicam_tu_dong: multicamTuDong,
};
