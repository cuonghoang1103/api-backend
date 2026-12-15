/**
 * Phục vụ công cụ của MCP "ctlt" (Trợ lý AI) ngay trong renderer — nơi có dự án + lớp lệnh. Mọi thay đổi đi qua
 * `thucHien` (một lần gọi = một bước hoàn tác nhờ khoá gộp), nên ⌘Z hoàn tác được việc trợ lý làm.
 */
import type { CauTg, DuAn } from '../../shared/duAn';
import type { MucKho } from '../../shared/kho';
import { MO_TA_LENH, type Lenh } from '../../shared/lenh';
import { tongDaiChuoi } from '../../shared/chuoi';
import { docSrt } from '../../shared/srt';
import { nhipTrenTimeline } from '../../shared/nhip';
import { lamMuotTheo, rutGon } from '../../shared/reframe';
import { daiDung, dungTai } from '../../shared/toc';
import { tepAnhCua } from '../../shared/kho';
import { PRESET_XUAT, type MaPreset } from '../../shared/presetXuat';
import type { ThucHien } from './TrinhDung';

/** Trạng thái bản xuất do trợ lý khởi động (HopXuat ghi vào, công cụ trang_thai_xuat đọc). */
export interface TrangThaiXuatAi { dang: boolean; ban: Array<{ preset: string; giai: string; phanTram: number; tep?: string; loi?: string }>; }
export const trangThaiXuatAi: TrangThaiXuatAi = { dang: false, ban: [] };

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
      const tim = typeof o.tim === 'string' ? boDau(o.tim) : '';
      if (!loai && !tim) {
        const dem: Record<string, number> = {};
        for (const m of n.kho) dem[m.loai] = (dem[m.loai] ?? 0) + 1;
        return { ketQua: { soMuc: dem, goiY: 'Gọi lại với loai = font | nhac | sfx | lut | lop-phu | sticker | chuyen-canh | khung.' } };
      }
      return {
        ketQua: n.kho.filter((m) => (!loai || loai.includes(m.loai)) && (!tim || timKho(m, tim))).slice(0, 300).map((m) => {
          const x = m as MucKho & Record<string, unknown>;
          const kieu = kieuChuyenKho(m);
          return {
            id: m.id, loai: m.loai, ten: m.ten, tenVi: m.tenVi, nhom: m.nhom, the: m.the.slice(0, 6), tep: m.duongDan,
            ...(kieu ? { kieuChuyen: kieu } : {}),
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
    case 'mo_xuat': {
      const ds = (Array.isArray(o.preset) ? o.preset : o.preset ? [o.preset] : []).filter((x): x is MaPreset => typeof x === 'string' && x in PRESET_XUAT).slice(0, 5);
      if ((Array.isArray(o.preset) ? o.preset.length : o.preset ? 1 : 0) !== ds.length) return { loi: `Preset không hợp lệ. Có: ${Object.keys(PRESET_XUAT).join(', ')}.` };
      const gop = luotGop ?? `ai-${Date.now()}`;
      if (o.khung === 'goc' || o.khung === '16:9' || o.khung === '9:16' || o.khung === '1:1') n.thucHien({ loai: 'datKhung', khung: o.khung }, gop);
      if (o.chatLuong === '720p' || o.chatLuong === '1080p') n.thucHien({ loai: 'datXuat', chatLuong: o.chatLuong }, gop);
      const tuXuat = o.tuXuat !== false;
      if (tuXuat && trangThaiXuatAi.dang) return { loi: 'Đang có bản xuất chạy — gọi trang_thai_xuat.' };
      if (tuXuat) { trangThaiXuatAi.dang = true; trangThaiXuatAi.ban = []; }
      window.dispatchEvent(new CustomEvent('ctlt-mo-xuat', { detail: tuXuat ? { tuXuat: true, preset: ds } : null }));
      return { ketQua: tuXuat
        ? `Đã bắt đầu xuất ${ds.length ? ds.map((x) => PRESET_XUAT[x].ten).join(' + ') : `khung ${n.duAn.xuat.khung} ${n.duAn.xuat.chatLuong}`} — bản xuất là tệp MỚI cạnh video gốc. Gọi trang_thai_xuat để theo dõi (thường 1–3 phút cho video ngắn).`
        : 'Đã mở hộp Xuất video để người dùng bấm.' };
    }
    case 'trang_thai_xuat':
      return { ketQua: trangThaiXuatAi.ban.length || trangThaiXuatAi.dang ? trangThaiXuatAi : 'Chưa có bản xuất nào do trợ lý khởi động.' };
    case 'bat_nhip': {
      // Nhạc nền (mặc định khối nhạc đầu tiên) hoặc tiếng của video chính ⇒ mốc beat/downbeat trên timeline.
      const am = typeof o.amPhu === 'string' ? n.duAn.amPhu.find((a) => a.id === o.amPhu) : n.duAn.amPhu.find((a) => a.kieu === 'nhac');
      const gop = luotGop ?? `ai-${Date.now()}`;
      if (o.nguon !== 'video' && am) {
        const bpm = (n.kho.find((m) => m.id === am.khoId) as (MucKho & { bpm?: number }) | undefined)?.bpm ?? null;
        const r = await window.ctlt.nhip({ kho: am.tep, bpm });
        if (!r.ok || !r.beat) return { loi: r.loi ?? 'Không bắt được nhịp.' };
        const beat = nhipTrenTimeline(r.beat, am);
        const downbeat = nhipTrenTimeline(r.downbeat ?? [], am);
        const x = n.thucHien({ loai: 'datMocNhip', beat, downbeat }, gop);
        return x.loi ? { loi: x.loi } : { ketQua: `Nhạc "${am.ten}": ${Math.round(r.bpm ?? 0)} BPM, ${beat.length} nhịp, ${downbeat.length} phách mạnh. Giờ có thể catTheoNhip / datHieuUngNhip / đặt cắt vào mocNhip.` };
      }
      if (o.nguon === 'nhac') return { loi: 'Bản dựng chưa có nhạc nền — thêm bằng them_tu_kho (loai nhac) trước.' };
      const r = await window.ctlt.nhip({ mucId: n.mucId, ban: n.duAn.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi' });
      if (!r.ok || !r.beat) return { loi: r.loi ?? 'Không bắt được nhịp.' };
      const sangT = (ds: number[]) => {
        const ra: number[] = [];
        let T = 0;
        for (const c of n.duAn.chuoi) { if (!c.nguon) for (const b of ds) if (b >= c.a && b < c.b) ra.push(tron(T + dungTai(c, b))); T += daiDung(c); }
        return ra;
      };
      const beat = sangT(r.beat);
      const x = n.thucHien({ loai: 'datMocNhip', beat, downbeat: sangT(r.downbeat ?? []) }, gop);
      return x.loi ? { loi: x.loi } : { ketQua: `Tiếng video chính: ${Math.round(r.bpm ?? 0)} BPM, ${beat.length} nhịp trên timeline.` };
    }
    case 'reframe_theo_nguoi':
    case 'xoa_phong': {
      const ids = Array.isArray(o.clip) ? o.clip.filter((x): x is string => typeof x === 'string') : typeof o.clip === 'string' ? [o.clip] : n.duAn.chuoi.map((c) => c.id);
      const gop = luotGop ?? `ai-${Date.now()}`;
      if (ten === 'xoa_phong') {
        const kieu = o.kieu === null || o.kieu === 'tat' ? null : o.kieu === 'den' || o.kieu === 'trang' || o.kieu === 'xanh' || o.kieu === 'mo' ? o.kieu : 'mo';
        const kq = ids.map((id) => ({ id, ...n.thucHien({ loai: 'suaClip', id, xoaPhong: kieu }, gop) })).map((r) => ({ clip: r.id, ...(r.loi ? { loi: r.loi } : { ok: true }) }));
        return { ketQua: { xoaPhong: kieu ?? 'tắt', clip: kq, ghiChu: 'Tách người bằng Apple Vision lúc xuất; xem_khung (bản dựng) chưa thể hiện xoá phông.' } };
      }
      if (o.khung === '9:16' || o.khung === '1:1' || o.khung === '16:9') n.thucHien({ loai: 'datKhung', khung: o.khung, cachVua: 'cat' }, gop);
      else if (n.duAn.xuat.cachVua !== 'cat') n.thucHien({ loai: 'datKhung', cachVua: 'cat' }, gop);
      const kq: unknown[] = [];
      for (const id of ids.slice(0, 20)) {
        const c = n.duAn.chuoi.find((x) => x.id === id);
        if (!c) { kq.push({ clip: id, loi: 'Không có clip này.' }); continue; }
        const r = await window.ctlt.theoDoi(c.nguon || n.mucId, '', c.nguon === '' && n.duAn.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi', c.a, c.b, 'mat');
        if (!r.ok || !r.mau) { kq.push({ clip: id, loi: r.loi ?? 'Không dò được.' }); continue; }
        const theo = lamMuotTheo(r.mau);
        if (!theo.length) { kq.push({ clip: id, loi: 'Không thấy người/khuôn mặt.' }); continue; }
        const x = n.thucHien({ loai: 'suaClip', id, theo: rutGon(theo, 240) }, gop);
        kq.push({ clip: id, ...(x.loi ? { loi: x.loi } : { ok: true, thay: `${r.mau.filter((m) => m.r).length}/${r.mau.length} khung` }) });
      }
      return { ketQua: { khung: n.duAn.xuat.khung, clip: kq } };
    }
    case 'bam_vat': {
      const lop = n.duAn.lop.find((l) => l.id === o.lop);
      if (!lop) return { loi: 'Cần lop = id lớp (đặt lớp lên vật ở giây bắt đầu của lớp trước).' };
      const r = await window.ctlt.bamLop(n.mucId, n.duAn, lop.id);
      if (!r.ok || !r.khoa) return { loi: r.loi ?? 'Không bám được.' };
      const gop = luotGop ?? `ai-${Date.now()}`;
      n.thucHien({ loai: 'xoaKhoa', id: lop.id }, gop);
      for (const k of r.khoa) n.thucHien({ loai: 'datKhoa', id: lop.id, t: k.t, thayDoi: { x: k.x, y: k.y, em: 'tuyen' } }, gop);
      return { ketQua: `Đã bám: ${r.khoa.length} khoá vị trí, tới ${tron(r.khoa[r.khoa.length - 1].t - lop.batDau)} giây của lớp.` };
    }
    case 'them_tu_kho':
      return themTuKho(o, n);
    case 'tu_dung': {
      const tt = await window.ctlt.tuDungTrangThai();
      if (!tt.daCai) return { loi: tt.loi ?? `Chưa có công cụ dung-video ở ${tt.viTri}.` };
      const khung = o.khung === 'doc' || o.khung === 'ngang' ? o.khung : 'ca-hai';
      const r = await window.ctlt.tuDungChay(n.mucId, {
        khung, tieuDe: typeof o.tieuDe === 'string' ? o.tieuDe.slice(0, 120) : undefined, ngonNgu: o.ngonNgu === 'en' ? 'en' : 'vi',
        nhanh: o.nhanh !== false, giuLang: o.giuLang === true, khongPhuDe: o.khongPhuDe === true,
      });
      if (!r.ok || !r.tep) return { loi: r.loi ?? 'Tự dựng không xong.' };
      const video = r.tep.filter((x) => x.kieu === 'video');
      let nhap = '';
      if (o.nhapThuVien === true) for (const v of video) { const x = await window.ctlt.tuDungTep(v.duongDan, 'nhap'); nhap += x.ok ? ` Đã nhập "${v.ten}" vào thư viện.` : ` Không nhập được "${v.ten}": ${x.loi}.`; }
      return { ketQua: { thuMuc: r.thuMuc, tep: r.tep.map((x) => ({ ten: x.ten, kieu: x.kieu })), ghiChu: `dung-video tạo bản dựng xong riêng (không sửa timeline này).${nhap}` } };
    }
    default:
      return { loi: `Không có công cụ ${ten}.` };
  }
}

const boDau = (x: string): string => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();

/** Tìm trong kho theo mọi từ (bỏ dấu): tên, tên Việt, nhóm, thẻ, mô tả. */
export function timKho(m: MucKho, tim: string): boolean {
  const hay = boDau([m.ten, m.tenVi, m.nhom, m.loai, ...(m.the ?? []), (m as { moTa?: string }).moTa ?? ''].join(' '));
  return tim.split(/\s+/).filter(Boolean).every((tu) => hay.includes(tu));
}

/** Giá trị `chuyen.kieu` của một mục chuyển cảnh kho (xfade:<tên> hoặc gl:<tên>). */
export function kieuChuyenKho(m: MucKho): string | null {
  if (m.loai !== 'chuyen-canh') return null;
  if (m.ffmpeg?.transition) return `xfade:${m.ffmpeg.transition}`;
  if (m.nhom === 'gl-transitions' && m.duongDan && /\.glsl$/.test(m.duongDan)) return `gl:${m.duongDan.split('/').pop()!.replace(/\.glsl$/, '')}`;
  return null;
}

/** Dùng một mục kho bất kỳ: nhạc/sfx ⇒ âm thanh phụ; sticker/khung ⇒ lớp ảnh; LUT/lớp phủ ⇒ màu toàn bài; chuyển cảnh ⇒ chỗ nối; font ⇒ đổi font lớp chữ. */
async function themTuKho(o: Record<string, unknown>, n: NguCanhTroLy): Promise<{ ketQua?: unknown; loi?: string }> {
  const m = n.kho.find((x) => x.id === o.id);
  if (!m) return { loi: 'Không có mục kho này — lấy id từ doc_kho.' };
  const gop = luotGop ?? `ai-${Date.now()}`;
  const tong = tongDaiChuoi(n.duAn.chuoi);
  const batDau = typeof o.batDau === 'number' ? Math.max(0, o.batDau) : 0;
  const x = m as MucKho & { thoiLuong?: number; doLonLUFS?: number; cheDoHoaTron?: string };
  switch (m.loai) {
    case 'nhac-nen':
    case 'hieu-ung-am-thanh': {
      if (!m.duongDan || typeof x.thoiLuong !== 'number') return { loi: 'Mục âm thanh thiếu tệp/độ dài.' };
      const nhac = m.loai === 'nhac-nen';
      const ketThuc = typeof o.ketThuc === 'number' ? o.ketThuc : nhac ? Math.max(batDau + 1, tong) : batDau + x.thoiLuong;
      const r = n.thucHien({
        loai: 'themAmPhu', khoId: m.id, tep: m.duongDan, ten: m.tenVi, kieu: nhac ? 'nhac' : 'sfx', batDau, ketThuc, thoiLuongTep: x.thoiLuong,
        lufs: typeof x.doLonLUFS === 'number' ? x.doLonLUFS : null, lapLai: nhac && x.thoiLuong < ketThuc - batDau, amLuong: typeof o.amLuong === 'number' ? o.amLuong : nhac ? 0.3 : 0.8,
      }, gop);
      return r.loi ? { loi: r.loi } : { ketQua: { ok: true, idMoi: r.idMoi, ghiChu: nhac ? 'Nhạc nền đặt suốt bản dựng (lặp nếu ngắn), tự lùi khi có tiếng nói nếu amThanh.giamNhacKhiNoi.' : 'Đã đặt hiệu ứng âm thanh.' } };
    }
    case 'sticker':
    case 'sticker-dong':
    case 'khung': {
      const rel = tepAnhCua(m);
      if (!rel) return { loi: 'Mục không có tệp ảnh.' };
      const r = await window.ctlt.khoVaoMuc(n.mucId, rel);
      if (!r.ok || !r.tep || !r.url) return { loi: r.loi ?? 'Không lấy được ảnh từ kho.' };
      const tiLe = await new Promise<number>((res) => { const img = new Image(); img.onload = () => res(img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1); img.onerror = () => res(1); img.src = r.url!; });
      const khung = m.loai === 'khung';
      const ketThuc = typeof o.ketThuc === 'number' ? o.ketThuc : Math.min(tong || batDau + 3, batDau + (khung ? 5 : 3));
      const kq = n.thucHien({
        loai: 'themAnh', tep: r.tep, tiLe, khoId: m.id, batDau, ketThuc,
        kieu: { x: typeof o.x === 'number' ? o.x : 0.5, y: typeof o.y === 'number' ? o.y : khung ? 0.5 : 0.45, rong: typeof o.rong === 'number' ? o.rong : khung ? 1 : 0.16, ten: m.tenVi },
      }, gop);
      return kq.loi ? { loi: kq.loi } : { ketQua: { ok: true, idMoi: kq.idMoi, ghiChu: 'Lớp ảnh mới — sửa vị trí/hiệu ứng bằng suaLop/datKhoa theo idMoi.' } };
    }
    case 'mau': {
      const r = n.thucHien({ loai: 'datMau', thayDoi: { lut: m.duongDan, lutTen: m.tenVi, ...(typeof o.manh === 'number' ? { lutManh: o.manh } : {}) } }, gop);
      return r.loi ? { loi: r.loi } : { ketQua: `Đã áp LUT "${m.tenVi}" cho cả bài.` };
    }
    case 'lop-phu': {
      if (!m.duongDan) return { loi: 'Mục thiếu tệp.' };
      const che = x.cheDoHoaTron === 'normal' ? 'normal' : (x.cheDoHoaTron ?? 'overlay');
      const r = n.thucHien({ loai: 'datMau', thayDoi: { lopPhu: { tep: m.duongDan, ten: m.tenVi, cheDo: che as 'overlay', doMo: typeof o.doMo === 'number' ? o.doMo : che === 'normal' ? 1 : 0.6 } } }, gop);
      return r.loi ? { loi: r.loi } : { ketQua: `Đã phủ "${m.tenVi}" lên cả bài.` };
    }
    case 'chuyen-canh': {
      const kieu = kieuChuyenKho(m);
      if (!kieu) return { loi: 'Mục chuyển cảnh không dùng được.' };
      const dai = typeof o.dai === 'number' ? o.dai : 0.5;
      const r = typeof o.clip === 'string'
        ? n.thucHien({ loai: 'suaClip', id: o.clip, chuyen: { kieu, dai } }, gop)
        : n.thucHien({ loai: 'chuyenCanhTatCa', kieu, dai }, gop);
      return r.loi ? { loi: r.loi } : { ketQua: `Đã đặt chuyển cảnh ${kieu} ${typeof o.clip === 'string' ? `vào clip ${o.clip}` : 'cho mọi chỗ nối'}.` };
    }
    case 'font': {
      const ho = m.hoFont ?? m.ten.split(' — ')[0];
      const ids = typeof o.lop === 'string' ? [o.lop] : n.duAn.lop.filter((l) => l.loai === 'chu').map((l) => l.id);
      for (const id of ids) n.thucHien({ loai: 'suaLop', id, thayDoi: { font: ho } }, gop);
      return { ketQua: `Đã đổi font "${ho}" cho ${ids.length} lớp chữ.` };
    }
    default:
      return { loi: `Loại kho ${m.loai} chưa dùng trực tiếp được.` };
  }
}
