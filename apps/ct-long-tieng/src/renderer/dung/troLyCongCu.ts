/**
 * Phục vụ công cụ của MCP "ctlt" (Trợ lý AI) ngay trong renderer — nơi có dự án + lớp lệnh. Mọi thay đổi đi qua
 * `thucHien` (một lần gọi = một bước hoàn tác nhờ khoá gộp), nên ⌘Z hoàn tác được việc trợ lý làm.
 */
import type { CauTg, DuAn } from '../../shared/duAn';
import type { MucKho } from '../../shared/kho';
import { MO_TA_LENH, type Lenh } from '../../shared/lenh';
import { tongDaiChuoi } from '../../shared/chuoi';
import { docSrt } from '../../shared/srt';
import type { ThucHien } from './TrinhDung';

/** Mã gộp hoàn tác của LƯỢT trợ lý đang chạy: mọi lệnh trong một lượt = MỘT bước ⌘Z. */
let luotGop: string | null = null;
export const datLuotGop = (k: string | null): void => { luotGop = k; };

export interface NguCanhTroLy {
  mucId: string;
  duAn: DuAn;
  thucHien: ThucHien;
  cauVi: CauTg[];
  kho: MucKho[];
  t: number;
  tenNguon: (n: string) => string;
}

const tron = (n: number) => Math.round(n * 1000) / 1000;

/** Bản tóm gọn của dự án cho mô hình đọc (bỏ mảng dài: vệt reframe, khoá dày…). */
export function tomTatDuAn(n: NguCanhTroLy): unknown {
  const d = n.duAn;
  return {
    tongDai: tron(tongDaiChuoi(d.chuoi)),
    dauPhat: tron(n.t),
    xuat: d.xuat,
    chuoi: d.chuoi.map((c) => ({
      id: c.id, nguon: c.nguon || '(video chính)', tenNguon: n.tenNguon(c.nguon), a: c.a, b: c.b,
      ...(c.toc && c.toc !== 1 ? { toc: c.toc } : {}), ...(c.duongCong ? { duongCong: c.duongCong } : {}),
      ...(c.chuyen ? { chuyen: c.chuyen } : {}), ...(c.chuyenDong ? { chuyenDong: c.chuyenDong } : {}),
      ...(c.xoaPhong ? { xoaPhong: c.xoaPhong } : {}), ...(c.theo ? { reframeTheoNguoi: true } : {}), ...(c.tat ? { tat: true } : {}),
    })),
    lop: d.lop.map((l) => {
      const { khoa, ...con } = l as typeof l & { khoa?: unknown[] };
      return { ...con, ...(khoa?.length ? { soKhoa: khoa.length } : {}) };
    }),
    amThanh: d.amThanh,
    amPhu: d.amPhu.map((a) => ({ id: a.id, ten: a.ten, kieu: a.kieu, batDau: a.batDau, ketThuc: a.ketThuc, amLuong: a.amLuong })),
    videoPhu: d.videoPhu.map((v) => ({ id: v.id, ten: v.ten, nguon: v.nguon, a: v.a, b: v.b, batDau: v.batDau, vua: v.vua, khoaMau: !!v.khoaMau })),
    mau: d.mau,
    hieuUngNhip: d.hieuUngNhip,
    mocNhip: d.danhDau.filter((x) => x.loai !== 'tay').slice(0, 200).map((x) => tron(x.t)),
    mocTay: d.danhDau.filter((x) => x.loai === 'tay').map((x) => ({ t: tron(x.t), ...(x.ten ? { ten: x.ten } : {}) })),
    phuDe: { bat: d.phuDe.bat },
  };
}

export async function xuLyCongCuTroLy(ten: string, thamSo: unknown, n: NguCanhTroLy): Promise<{ ketQua?: unknown; loi?: string }> {
  const o = (thamSo && typeof thamSo === 'object' ? thamSo : {}) as Record<string, unknown>;
  switch (ten) {
    case 'doc_du_an':
      return { ketQua: tomTatDuAn(n) };
    case 'danh_sach_lenh':
      return { ketQua: MO_TA_LENH };
    case 'doc_phu_de': {
      const tu = typeof o.tu === 'number' ? o.tu : 0;
      const den = typeof o.den === 'number' ? o.den : Infinity;
      const ds = n.cauVi.filter((c) => c.ketThuc > tu && c.batDau < den).slice(0, 400).map((c) => ({ a: tron(c.batDau), b: tron(c.ketThuc), chu: c.chu }));
      return { ketQua: ds.length ? ds : 'Bản dựng chưa có phụ đề (người dùng có thể bấm "Tạo phụ đề tự động" ở thẻ Phụ đề).' };
    }
    case 'doc_kho': {
      const MAP: Record<string, string[]> = { font: ['font'], nhac: ['nhac-nen'], sfx: ['hieu-ung-am-thanh'], lut: ['mau'], 'lop-phu': ['lop-phu'], sticker: ['sticker', 'sticker-dong'], 'chuyen-canh': ['chuyen-canh'], khung: ['khung'] };
      const loai = typeof o.loai === 'string' ? MAP[o.loai] : null;
      if (!loai) {
        const dem: Record<string, number> = {};
        for (const m of n.kho) dem[m.loai] = (dem[m.loai] ?? 0) + 1;
        return { ketQua: { soMuc: dem, goiY: 'Gọi lại với loai = font | nhac | sfx | lut | lop-phu | sticker | chuyen-canh | khung.' } };
      }
      return {
        ketQua: n.kho.filter((m) => loai.includes(m.loai)).slice(0, 300).map((m) => {
          const x = m as MucKho & Record<string, unknown>;
          return {
            id: m.id, ten: m.ten, tenVi: m.tenVi, nhom: m.nhom, the: m.the.slice(0, 6), tep: m.duongDan,
            ...(typeof x.thoiLuong === 'number' ? { thoiLuong: x.thoiLuong } : {}),
            ...(typeof x.doLonLUFS === 'number' ? { lufs: x.doLonLUFS } : {}),
            ...(typeof x.bpm === 'number' ? { bpm: x.bpm } : {}),
          };
        }),
      };
    }
    case 'thuc_hien_lenh': {
      const ds = (Array.isArray(o.lenh) ? o.lenh : [o.lenh]).slice(0, 80);
      if (!ds.length || ds.some((l) => !l || typeof l !== 'object' || typeof (l as { loai?: unknown }).loai !== 'string')) return { loi: 'Mỗi lệnh phải là đối tượng có "loai".' };
      const gop = luotGop ?? `ai-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const ra = ds.map((l) => {
        if (!((l as Lenh).loai in MO_TA_LENH)) return { loai: (l as Lenh).loai, loi: 'Không có lệnh này.' };
        const truoc = JSON.stringify(n.duAn);
        const r = n.thucHien(l as Lenh, gop);
        const khongDoi = !r.loi && JSON.stringify(r.duAn) === truoc;
        return { loai: (l as Lenh).loai, ...(r.loi ? { loi: r.loi } : khongDoi ? { ok: true, canhBao: 'Lệnh không làm thay đổi gì — kiểm tra lại tham số.' } : { ok: true }), ...(r.idMoi ? { idMoi: r.idMoi } : {}) };
      });
      return { ketQua: ra };
    }
    case 'danh_sach_video': {
      const ds = await window.ctlt.thuVien();
      return {
        ketQua: ds.slice(0, 200).map((m) => ({
          nguon: m.id === n.mucId ? '' : m.id, ten: m.tieuDe, thoiLuong: m.thoiLuong, ngay: m.ngay, loai: m.loai ?? 'long-tieng',
          coLoi: m.coPhuDeVi || m.coPhuDeGoc, ...(m.id === n.mucId ? { laVideoChinh: true } : {}),
        })),
      };
    }
    case 'doc_loi_video': {
      const nguon = typeof o.nguon === 'string' ? o.nguon : '';
      const ma = nguon || n.mucId;
      const tu = typeof o.tu === 'number' ? o.tu : 0;
      const den = typeof o.den === 'number' ? o.den : Infinity;
      const srt = (await window.ctlt.docPhuDe(ma, 'vi')) ?? (await window.ctlt.docPhuDe(ma, 'goc'));
      if (!srt) return { ketQua: `Video "${nguon || 'chính'}" chưa có bản chép lời — gọi tao_phu_de { nguon } rồi đợi ~1 phút.` };
      return { ketQua: docSrt(srt).filter((c) => c.ketThuc > tu && c.batDau < den).slice(0, 500).map((c) => ({ a: tron(c.batDau), b: tron(c.ketThuc), chu: c.chu })) };
    }
    case 'tao_phu_de': {
      const nguon = typeof o.nguon === 'string' ? o.nguon : '';
      const r = await window.ctlt.taoPhuDe(nguon || n.mucId, o.ngonNgu === 'en' || o.ngonNgu === 'zh' || o.ngonNgu === 'auto' ? o.ngonNgu : 'vi');
      return r.ok ? { ketQua: 'Đã bắt đầu chép lời bằng Whisper trên máy (khoảng 1/10 độ dài video). Gọi doc_loi_video sau đó.' } : { loi: r.loi ?? 'Không chạy được.' };
    }
    case 'xem_khung': {
      // Khung THẬT của bản dựng (màu + hiệu ứng + chuyển cảnh, chưa có chữ/sticker) — hoặc khung nguồn của một video thư viện.
      const ds = (Array.isArray(o.t) ? o.t : [o.t]).filter((x): x is number => typeof x === 'number' && Number.isFinite(x)).slice(0, 6);
      if (!ds.length) return { loi: 'Cần t: số giây hoặc mảng (tối đa 6).' };
      const nguon = typeof o.nguon === 'string' ? o.nguon : null;
      const anh: Array<{ t: number; url: string }> = [];
      for (const t of ds) {
        const duAn = nguon === null ? n.duAn : { ...n.duAn, chuoi: [{ id: 'xk', nguon, a: Math.max(0, t), b: Math.max(0, t) + 1, amLuong: 1, tat: false }], lop: [], videoPhu: [] };
        const r = await window.ctlt.khungMau(n.mucId, duAn as DuAn, nguon === null ? t : 0.05, 'mau');
        if (r.ok && r.url) anh.push({ t, url: r.url });
      }
      if (!anh.length) return { loi: 'Không lấy được khung nào.' };
      return { ketQua: `${anh.length} khung ${nguon === null ? 'của bản dựng (giây dựng)' : `của nguồn "${nguon || 'video chính'}" (giây nguồn)`}: ${anh.map((x) => tron(x.t)).join(', ')}. Chữ/sticker không có trong ảnh.`, anh: anh.map((x) => x.url) } as { ketQua: unknown };
    }
    case 'cat_khoang_lang':
    case 'cat_tu_dem': {
      const ds = [...new Set(n.duAn.chuoi.map((c) => c.nguon))];
      const ban = n.duAn.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi';
      const r = ten === 'cat_tu_dem'
        ? await window.ctlt.tuDem(n.mucId, ban, ds)
        : await window.ctlt.khoangLang(n.mucId, ban, ds, typeof o.nguong === 'number' ? o.nguong : -35, typeof o.toiThieu === 'number' ? o.toiThieu : 0.8);
      if (!r.ok || !r.khoang) return { loi: r.loi ?? 'Không dò được.' };
      if (!r.khoang.length) return { ketQua: ten === 'cat_tu_dem' && (r as { thieu?: string[] }).thieu?.length ? 'Chưa có mốc từng từ — gọi tao_phu_de cho các nguồn này trước.' : 'Không có chỗ nào để cắt.' };
      const truoc = tongDaiChuoi(n.duAn.chuoi);
      const x = n.thucHien({ loai: 'catKhoangLang', khoang: r.khoang, dem: ten === 'cat_tu_dem' ? 0.03 : 0.15 }, luotGop ?? `ai-${Date.now()}`);
      return x.loi ? { loi: x.loi } : { ketQua: `Đã cắt ${r.khoang.length} chỗ, bản dựng ${tron(truoc)} → ${tron(tongDaiChuoi(x.duAn.chuoi))} giây.` };
    }
    case 'mo_xuat':
      window.dispatchEvent(new CustomEvent('ctlt-mo-xuat'));
      return { ketQua: 'Đã mở hộp Xuất video — người dùng chọn chất lượng và bấm Xuất (app không tự ghi tệp thay người dùng).' };
    default:
      return { loi: `Không có công cụ ${ten}.` };
  }
}
