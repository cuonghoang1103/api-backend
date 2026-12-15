/**
 * Công cụ Trợ lý nhóm ĐỒNG BỘ NGUỒN (I4): `dong_bo_nguon` — khớp giờ các nguồn theo sóng âm (điện thoại + mic rời, nhiều
 * góc máy), tuỳ chọn thay tiếng camera bằng tiếng mic (lệnh dongBoTieng) và/hoặc thêm góc máy (themGocMay). Việc nặng ở
 * main (`window.ctlt.dongBoNguon`); áp vào dự án qua `thucHien` cùng khoá lượt ⇒ một bước ⌘Z.
 * Schema MCP: resources/mcp/cong-cu/dong-bo.json.
 */
import { moTaLech } from '../../../shared/dongBo';
import type { MucThuVien } from '../../../shared/ipc';
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { layLuotGop, type NguCanhTroLy } from '../troLyCongCu';
import type { XuLyCongCu } from './index';

const laTiengRieng = (x: MucThuVien | undefined) => !!x && /\.(m4a|mp3|wav|aac|flac|ogg|opus)$/i.test(decodeURIComponent(x.vi ?? x.viGoc ?? ''));
const tron = (x: number, k = 1000) => Math.round(x * k) / k;

/** '' / "chinh" / "video chính" ⇒ video chính; còn lại: mã mục, hoặc tiêu đề (khớp đúng rồi tới chứa, không phân biệt hoa thường). */
function giaiNguon(v: unknown, ds: MucThuVien[], mucId: string): string | null {
  if (typeof v !== 'string') return null;
  const s = v.trim();
  if (!s || /^(chinh|chính|video chính|video chinh|\(video chính\))$/i.test(s) || s === mucId) return '';
  const theoId = ds.find((x) => x.id === s);
  if (theoId) return theoId.id;
  const k = s.toLowerCase();
  return (ds.find((x) => x.tieuDe.toLowerCase() === k) ?? ds.find((x) => x.tieuDe.toLowerCase().includes(k) || x.id.toLowerCase().includes(k)))?.id ?? null;
}

async function dongBoNguon(o: Record<string, unknown>, n: NguCanhTroLy): Promise<{ ketQua?: unknown; loi?: string }> {
  const vao = Array.isArray(o.nguon) ? o.nguon.slice(0, 8) : [];
  if (vao.length < 2) return { loi: 'Cần ít nhất 2 nguồn: nguon[0] = nguồn hình (video trên rãnh chính), các nguồn sau = tệp tiếng mic / góc máy khác (mã mục từ danh_sach_video, "" = video chính).' };
  const ds = await window.ctlt.thuVien();
  const ma = vao.map((v) => giaiNguon(v, ds, n.mucId));
  const sai = vao.filter((_, i) => ma[i] === null);
  if (sai.length) return { loi: `Không tìm thấy nguồn: ${sai.map(String).join(', ')} — xem danh_sach_video.` };
  const [a, ...dsB] = ma as string[];
  if (!n.duAn.chuoi.some((c) => c.nguon === a)) return { loi: `Nguồn hình "${n.tenNguon(a)}" không có clip nào trên rãnh chính — chèn nó vào rãnh chính trước (chenDoan).` };
  const gop = layLuotGop() ?? `${TIEN_TO_LUOT}dong-bo-${Date.now()}`;
  const epBuoc = o.epBuoc === true;
  const chinh = typeof o.chinhMs === 'number' && Number.isFinite(o.chinhMs) ? Math.max(-2000, Math.min(2000, o.chinhMs)) / 1000 : 0;
  const ketQua: Array<Record<string, unknown>> = [];
  let daThay: string | null = null;
  const daGoc: string[] = [];
  // Thay tiếng bằng nguồn tiếng-riêng đầu tiên (mic), không có thì nguồn đầu tiên khớp được.
  const uuTienThay = [...dsB].sort((x, y) => Number(laTiengRieng(ds.find((m) => m.id === y))) - Number(laTiengRieng(ds.find((m) => m.id === x))));
  const kqCua = new Map<string, Awaited<ReturnType<typeof window.ctlt.dongBoNguon>>>();
  for (const b of dsB) {
    if (b === a) { ketQua.push({ nguon: b, loi: 'Trùng nguồn hình.' }); continue; }
    const r = await window.ctlt.dongBoNguon(n.mucId, a, b);
    kqCua.set(b, r);
    if (!r.ok || !r.kq) { ketQua.push({ nguon: b || '(video chính)', ten: n.tenNguon(b), loi: r.loi ?? 'Không khớp được.' }); continue; }
    const k = r.kq;
    ketQua.push({
      nguon: b || '(video chính)', ten: n.tenNguon(b), chiCoTieng: laTiengRieng(ds.find((m) => m.id === b)),
      lech: tron(k.lech + chinh, 10000), toc: tron(k.toc, 1e7), troiPpm: k.troiPpm, coTroi: k.coTroi, tinCay: k.tinCay, mucTinCay: k.muc,
      khop: `${k.soKhop}/${k.soCua} cửa sổ, sai lệch ≤ ${k.saiSoMs} ms`, moTa: `"${n.tenNguon(b)}" ${moTaLech(k.lech + chinh)} so với "${n.tenNguon(a)}" (t_B = lech + toc·t_A)`,
      ...(k.ghiChu.length ? { ghiChu: k.ghiChu } : {}),
    });
  }
  if (o.thayTieng === true) {
    const b = uuTienThay.find((x) => { const r = kqCua.get(x); return r?.ok && r.kq && (epBuoc || r.kq.muc !== 'thap'); });
    if (!b) return { ketQua: { ketQua, thayTieng: 'KHÔNG thay: không nguồn nào khớp đủ tin cậy (tinCay < 0,35). Nghe kiểm trong hộp "Đồng bộ nguồn" hoặc gọi lại với epBuoc: true.' } };
    const k = kqCua.get(b)!.kq!;
    const r = n.thucHien({ loai: 'dongBoTieng', nguon: a, muc: b, lech: k.lech + chinh, toc: k.toc }, gop);
    if (r.loi) return { loi: r.loi };
    daThay = b;
  }
  if (o.gocMay === 'phu' || o.gocMay === 'khung' || o.gocMay === true) {
    for (const b of dsB) {
      const r = kqCua.get(b);
      if (!r?.ok || !r.kq || laTiengRieng(ds.find((m) => m.id === b)) || (!epBuoc && r.kq.muc === 'thap')) continue;
      const k = n.thucHien({ loai: 'themGocMay', nguon: a, muc: b, lech: r.kq.lech + chinh, toc: r.kq.toc, vua: o.gocMay === 'khung' ? 'khung' : 'phu', thoiLuongMuc: r.kq.thoiLuongB }, gop);
      if (!k.loi) daGoc.push(b);
    }
  }
  return {
    ketQua: {
      nguonHinh: a || '(video chính)', ketQua,
      ...(daThay !== null ? { daThayTieng: `Clip của "${n.tenNguon(a)}" giờ phát tiếng của "${n.tenNguon(daThay)}" (tiếng camera tắt) — xem trước và bản xuất như nhau.` } : {}),
      ...(daGoc.length ? { daThemGocMay: daGoc.map((x) => n.tenNguon(x)) } : {}),
      goiY: daThay === null && o.thayTieng !== true ? 'Gọi lại với thayTieng: true để dùng tiếng mic thay tiếng camera (một bước ⌘Z).' : undefined,
    },
  };
}

export const CONG_CU_DONG_BO: Record<string, XuLyCongCu> = {
  dong_bo_nguon: dongBoNguon,
};
