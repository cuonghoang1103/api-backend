/**
 * Phục vụ công cụ của MCP "ctlt" (Trợ lý AI) ngay trong renderer — nơi có dự án + lớp lệnh. Mọi thay đổi đi qua
 * `thucHien` (một lần gọi = một bước hoàn tác nhờ khoá gộp), nên ⌘Z hoàn tác được việc trợ lý làm.
 */
import type { CauTg, DuAn } from '../../shared/duAn';
import type { MucKho } from '../../shared/kho';
import { MO_TA_LENH, TIEN_TO_LUOT, type Lenh } from '../../shared/lenh';
import { tongDaiChuoi } from '../../shared/chuoi';
import { tomTatMulticam } from '../../shared/multicam';
import { docSrt } from '../../shared/srt';
import { nhipTrenTimeline } from '../../shared/nhip';
import { lamMuotTheo, rutGon } from '../../shared/reframe';
import { daiDung, dungTai } from '../../shared/toc';
import { tepAnhCua } from '../../shared/kho';
import { PRESET_XUAT, type MaPreset } from '../../shared/presetXuat';
import { DINH_DANG_TIENG, laDinhDangTieng, PRESET_TIENG } from '../../shared/xuatTieng';
import { tomTatTuZoom } from '../../shared/tuZoom';
import { KIEU_CHU_DONG, KIEU_PHU_DE, lenhPhuDeDong, suaTuTrongCau, tuTrenTimeline, type KieuChuDongPD } from '../../shared/phuDeDong';
import { dichLenh, docMauDuAnKho, thayThamChieu, docPresetMotion, MAU_DU_AN, type MaMauDuAn, type MauDuAn } from '../../shared/mauDuAn';
import { urlKho } from './KhoLuoi';
import { CONG_CU_THEM } from './congCu';
import { chuanHoaThoiGianThamSo, kiemXoaDaiLenh } from './congCu/lenhNoi';
import { chonMucTheoMoTa, dungDuoc, laMucMeme, tenNhomMeme } from '../../shared/khoLoi';
import { datHdriChoLop, themAnhStock, themVideoStock } from './congCu/stock';
import { boSungClipMoHinh, napLopDong, thongTinLopDong } from './lopDong';
import { vietSrt } from '../../shared/duAn';
import type { ThucHien } from './TrinhDung';
import { docMocTuCacNguon } from './mocTuNguon';
import { CAU_UOC_LUONG } from '../../shared/mocTuUoc';

/** Trạng thái bản xuất do trợ lý khởi động (HopXuat ghi vào, công cụ trang_thai_xuat đọc). */
export interface TrangThaiXuatAi { dang: boolean; ban: Array<{ preset: string; giai: string; phanTram: number; tep?: string; loi?: string }>; }
export const trangThaiXuatAi: TrangThaiXuatAi = { dang: false, ban: [] };

/** Mã gộp hoàn tác của LƯỢT trợ lý đang chạy: mọi lệnh trong một lượt = MỘT bước ⌘Z. */
let luotGop: string | null = null;  // eslint-disable-line prefer-const
export const datLuotGop = (k: string | null): void => { luotGop = k; };
export const layLuotGop = (): string | null => luotGop;

/** Bảng/nút của trình dựng gọi chung công cụ của Trợ lý (cùng đường, cùng hoàn tác). TrinhDung đăng ký khi mở. */
let goiDangKy: ((ten: string, ts: unknown) => Promise<{ ketQua?: unknown; loi?: string }>) | null = null;
export const datGoiCongCu = (f: typeof goiDangKy): void => { goiDangKy = f; };
export const goiCongCu = (ten: string, ts: unknown = {}): Promise<{ ketQua?: unknown; loi?: string }> =>
  (goiDangKy ? goiDangKy(ten, ts) : Promise.resolve({ loi: 'Trình dựng chưa mở.' }));
/** Kiểu dữ liệu kéo thả mục kho (id). */
export const KEO_KHO = 'application/x-ctlt-kho';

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
/** Lệnh chỉ người dùng được ra (AI / MCP / công thức gọi ⇒ từ chối): quay về phiên bản thay CẢ dự án (L4b). */
export const LENH_CHI_NGUOI: ReadonlySet<string> = new Set(['quayVePhienBan']);

/** Bản tóm gọn của dự án cho mô hình đọc (bỏ mảng dài: vệt reframe, khoá dày…). */
export function tomTatDuAn(n: NguCanhTroLy): unknown {
  const d = n.duAn;
  return {
    mucId: n.mucId, // gửi kèm ở các lời gọi sau ⇒ app từ chối nếu người dùng đã đổi dự án (CHEO)
    tongDai: tron(tongDaiChuoi(d.chuoi)),
    dauPhat: tron(n.t),
    xuat: d.xuat,
    chuoi: d.chuoi.map((c) => ({
      id: c.id, nguon: c.nguon || '(video chính)', tenNguon: n.tenNguon(c.nguon), a: c.a, b: c.b,
      ...(c.toc && c.toc !== 1 ? { toc: c.toc } : {}), ...(c.duongCong ? { duongCong: c.duongCong } : {}),
      ...(c.chuyen ? { chuyen: c.chuyen } : {}), ...(c.chuyenDong ? { chuyenDong: c.chuyenDong } : {}),
      ...(c.xoaPhong ? { xoaPhong: c.xoaPhong } : {}), ...(c.theo ? { reframeTheoNguoi: true } : {}), ...(c.tuZoom ? { tuZoomConTro: `${tomTatTuZoom(c.tuZoom).length} lượt` } : {}), ...(c.tat ? { tat: true } : {}),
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
    phuDe: d.phuDe, // đủ trường (co, mau, kieu, viTri…) — trước chỉ có bat ⇒ "to hơn chút" không biết cỡ hiện tại (M1)
    ...(d.multicam ? { multicam: tomTatMulticam(d, n.tenNguon) } : {}),
  };
}

export async function xuLyCongCuTroLy(ten: string, thamSo: unknown, n: NguCanhTroLy): Promise<{ ketQua?: unknown; loi?: string }> {
  // Thời gian dạng chữ ("1:05", "1p05", "45s"…) ⇒ giây; chuỗi không hiểu ⇒ báo lỗi rõ thay vì lệnh lặng lẽ sai (M4).
  const tg = chuanHoaThoiGianThamSo(ten, (thamSo && typeof thamSo === 'object' ? thamSo : {}) as Record<string, unknown>);
  if ('loi' in tg) return { loi: tg.loi };
  const o = tg.o;
  switch (ten) {
    case 'doc_du_an':
      return { ketQua: tomTatDuAn(n) };
    case 'danh_sach_lenh':
      // quayVePhienBan (L4b) chỉ người dùng bấm ⇒ không mời AI dùng.
      return { ketQua: Object.fromEntries(Object.entries(MO_TA_LENH).filter(([k]) => !LENH_CHI_NGUOI.has(k))) };
    case 'doc_phu_de': {
      const tu = typeof o.tu === 'number' ? o.tu : 0;
      const den = typeof o.den === 'number' ? o.den : Infinity;
      const ds = n.cauVi.filter((c) => c.ketThuc > tu && c.batDau < den).slice(0, 400).map((c) => ({ a: tron(c.batDau), b: tron(c.ketThuc), chu: c.chu }));
      return { ketQua: ds.length ? ds : 'Bản dựng chưa có phụ đề (người dùng có thể bấm "Tạo phụ đề tự động" ở thẻ Phụ đề).' };
    }
    case 'doc_kho': {
      // Bộ "Meme & hài" (nhóm meme-… của kho): tiếng cười, boom, kèn buồn, gameshow… — kèm nhóm để AI chọn đúng kiểu.
      if (o.loai === 'meme') {
        const tm = typeof o.tim === 'string' ? boDau(o.tim) : '';
        return { ketQua: n.kho.filter((m) => laMucMeme(m) && (!tm || timKho(m, tm))).slice(0, 300).map((m) => ({
          id: m.id, tenVi: m.tenVi, nhom: tenNhomMeme(m.nhom, m.nhomVi), the: m.the.slice(0, 6), thoiLuong: m.thoiLuong, ...(m.coTep === false ? { canTai: true } : {}),
        })) };
      }
      const MAP: Record<string, string[]> = { font: ['font'], nhac: ['nhac-nen'], sfx: ['hieu-ung-am-thanh'], lut: ['mau'], 'lop-phu': ['lop-phu'], sticker: ['sticker', 'sticker-dong'], 'chuyen-canh': ['chuyen-canh'], khung: ['khung'], lottie: ['lottie'], 'mo-hinh-3d': ['mo-hinh-3d'], 'video-stock': ['video-stock'], 'b-roll': ['video-stock'], 'anh-stock': ['anh-stock'], hdri: ['hdri'] };
      const loai = typeof o.loai === 'string' ? MAP[o.loai] : null;
      const tim = typeof o.tim === 'string' ? boDau(o.tim) : '';
      if (!loai && !tim) {
        const dem: Record<string, number> = {};
        for (const m of n.kho) dem[m.loai] = (dem[m.loai] ?? 0) + 1;
        return { ketQua: { soMuc: dem, goiY: 'Gọi lại với loai = font | nhac | sfx | lut | lop-phu | sticker | chuyen-canh | khung | lottie | mo-hinh-3d | video-stock (B-roll) | anh-stock | hdri.' } };
      }
      return {
        // Mục chưa có trên máy mà không có đường tải (stock đang tải dở ở kho) ⇒ bỏ, AI chỉ thấy mục dùng được.
        ketQua: n.kho.filter((m) => (!loai || loai.includes(m.loai)) && dungDuoc(m) && (!tim || timKho(m, tim))).slice(0, 300).map((m) => {
          const x = m as MucKho & Record<string, unknown>;
          const kieu = kieuChuyenKho(m);
          return {
            id: m.id, loai: m.loai, ten: m.ten, tenVi: m.tenVi, nhom: m.nhom, the: m.the.slice(0, 6), tep: m.duongDan,
            ...(kieu ? { kieuChuyen: kieu } : {}),
            ...(typeof x.thoiLuong === 'number' ? { thoiLuong: x.thoiLuong } : {}),
            ...(typeof x.doLonLUFS === 'number' ? { lufs: x.doLonLUFS } : {}),
            ...(typeof x.bpm === 'number' ? { bpm: x.bpm } : {}),
            ...(m.kich ? { kich: `${m.kich.w}×${m.kich.h}` } : {}),
            ...(m.yeuCauGhiNguon ? { ghiNguon: 'tự ghi khi xuất' } : {}),
            ...(m.coTep === false ? { canTai: true } : {}),
          };
        }),
      };
    }
    case 'thuc_hien_lenh': {
      const ds = (Array.isArray(o.lenh) ? o.lenh : [o.lenh]).slice(0, 80);
      if (!ds.length || ds.some((l) => !l || typeof l !== 'object' || typeof (l as { loai?: unknown }).loai !== 'string')) return { loi: 'Mỗi lệnh phải là đối tượng có "loai".' };
      const canXacNhan = await kiemXoaDaiLenh(ds as Lenh[], n, o.xacNhan); // xoá một khoảng liền > 10 s ⇒ hỏi người dùng trước (M1)
      if (canXacNhan) return canXacNhan;
      const gop = luotGop ?? `ai-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const ra = ds.map((l) => {
        if (!((l as Lenh).loai in MO_TA_LENH)) return { loai: (l as Lenh).loai, loi: 'Không có lệnh này.' };
        if (LENH_CHI_NGUOI.has((l as Lenh).loai)) return { loai: (l as Lenh).loai, loi: 'Quay về phiên bản chỉ người dùng làm (nút "Quay về" ở danh sách Phiên bản của khung Trợ lý, có hỏi xác nhận). Hãy chỉ cho họ bản nào (giờ / mã từ thao_tac {hanhDong:"phien_ban"}); muốn gỡ lượt vừa rồi thì nhắc ⌘Z.' };
        const truoc = JSON.stringify(n.duAn);
        const r = n.thucHien(boSungClipMoHinh(l as Lenh, n.duAn), gop);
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
      // Ảnh lấy ở bước 'mau' (ffmpeg: màu + hiệu ứng) ⇒ KHÔNG có video phủ / B-roll. Nói rõ để AI khỏi tưởng B-roll chưa chèn được.
      const phu = nguon === null ? (n.duAn.videoPhu ?? []).filter((v) => !v.an && ds.some((t) => t >= v.batDau && t < v.batDau + (v.b - v.a))) : [];
      const ghiPhu = phu.length ? ` Video phủ / B-roll cũng KHÔNG có trong ảnh — đang phủ ở các giây này: ${phu.map((v) => `"${v.ten ?? v.nguon}" ${tron(v.batDau)}–${tron(v.batDau + v.b - v.a)} s`).join(', ')} (đã nằm trong dự án, bản xuất có).` : '';
      return { ketQua: `${anh.length} khung ${nguon === null ? 'của bản dựng (giây dựng)' : `của nguồn "${nguon || 'video chính'}" (giây nguồn)`}: ${anh.map((x) => tron(x.t)).join(', ')}. Chữ/sticker không có trong ảnh.${ghiPhu}`, anh: anh.map((x) => x.url) } as { ketQua: unknown };
    }
    case 'cat_khoang_lang':
    case 'cat_tu_dem': {
      const ds = [...new Set(n.duAn.chuoi.map((c) => c.nguon))];
      const ban = n.duAn.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi';
      const r = ten === 'cat_tu_dem'
        ? await window.ctlt.tuDem(n.mucId, ban, ds)
        : await window.ctlt.khoangLang(n.mucId, ban, ds, typeof o.nguong === 'number' ? o.nguong : -35, typeof o.toiThieu === 'number' ? o.toiThieu : 0.8);
      if (!r.ok || !r.khoang) return { loi: r.loi ?? 'Không dò được.' };
      if (!r.khoang.length) {
        const thieuTu = ten === 'cat_tu_dem' ? (r as { thieu?: string[] }).thieu ?? [] : [];
        if (!thieuTu.length) return { ketQua: 'Không có chỗ nào để cắt.' };
        // LOI043: nguồn có phụ đề theo câu ⇒ nói rõ vì sao KHÔNG cắt (mốc ước lượng lệch vài trăm ms ⇒ cắt "ờ" dễ cụt chữ).
        const coCau = (await docMocTuCacNguon(n.mucId, thieuTu)).uoc.length > 0;
        return { ketQua: coCau ? 'Nguồn chỉ có phụ đề theo câu, chưa có mốc từng từ Whisper ⇒ KHÔNG cắt từ đệm theo mốc ước lượng (lệch vài trăm ms, dễ cụt chữ). Cần cắt từ đệm: tao_phu_de (LƯU Ý: thay phụ đề đang có, bản cũ giữ .bak) rồi gọi lại; cắt lặng dài: cat_khoang_lang.' : 'Chưa có mốc từng từ — gọi tao_phu_de cho các nguồn này trước.' };
      }
      const truoc = tongDaiChuoi(n.duAn.chuoi);
      const x = n.thucHien({ loai: 'catKhoangLang', khoang: r.khoang, dem: ten === 'cat_tu_dem' ? 0.03 : 0.15 }, luotGop ?? `ai-${Date.now()}`);
      return x.loi ? { loi: x.loi } : { ketQua: `Đã cắt ${r.khoang.length} chỗ, bản dựng ${tron(truoc)} → ${tron(tongDaiChuoi(x.duAn.chuoi))} giây.` };
    }
    case 'mo_xuat': {
      // Preset "am_thanh" (I6b) = bản CHỈ TIẾNG (m4a/mp3/wav) — xuất trước các bản video nếu có cả hai.
      const vaoP = Array.isArray(o.preset) ? o.preset : o.preset ? [o.preset] : [];
      const tieng = vaoP.includes(PRESET_TIENG) ? (laDinhDangTieng(o.dinhDangTieng) ? o.dinhDangTieng : 'm4a') : undefined;
      if (o.dinhDangTieng !== undefined && !laDinhDangTieng(o.dinhDangTieng)) return { loi: `dinhDangTieng phải là ${Object.keys(DINH_DANG_TIENG).join(' | ')}.` };
      if (tieng && !(await window.ctlt.dinhDangTieng()).includes(tieng)) return { loi: `ffmpeg trên máy này không xuất được ${DINH_DANG_TIENG[tieng].ten} — chọn m4a hoặc wav.` };
      const ds = vaoP.filter((x): x is MaPreset => typeof x === 'string' && x in PRESET_XUAT).slice(0, 5);
      if (vaoP.filter((x) => x !== PRESET_TIENG).length !== ds.length) return { loi: `Preset không hợp lệ. Có: ${[...Object.keys(PRESET_XUAT), PRESET_TIENG].join(', ')}.` };
      const gop = luotGop ?? `ai-${Date.now()}`;
      if (o.khung === 'goc' || o.khung === '16:9' || o.khung === '9:16' || o.khung === '1:1') n.thucHien({ loai: 'datKhung', khung: o.khung }, gop);
      if (o.chatLuong === '720p' || o.chatLuong === '1080p') n.thucHien({ loai: 'datXuat', chatLuong: o.chatLuong }, gop);
      const tuXuat = o.tuXuat !== false;
      if (tuXuat && trangThaiXuatAi.dang) return { loi: 'Đang có bản xuất chạy — gọi trang_thai_xuat.' };
      if (tuXuat) { trangThaiXuatAi.dang = true; trangThaiXuatAi.ban = []; }
      window.dispatchEvent(new CustomEvent('ctlt-mo-xuat', { detail: { mucId: n.mucId, ...(tuXuat ? { tuXuat: true, preset: ds, ...(tieng ? { tieng } : {}) } : {}) } }));
      return { ketQua: tuXuat
        ? `Đã bắt đầu xuất ${[...(tieng ? [`âm thanh ${DINH_DANG_TIENG[tieng].ten}`] : []), ...ds.map((x) => PRESET_XUAT[x].ten)].join(' + ') || `khung ${n.duAn.xuat.khung} ${n.duAn.xuat.chatLuong}`} — bản xuất là tệp MỚI cạnh video gốc. Gọi trang_thai_xuat để theo dõi (thường 1–3 phút cho video ngắn).`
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
        return { ketQua: { xoaPhong: kieu ?? 'tắt', clip: kq, ghiChu: 'Tách người bằng Apple Vision (trên máy, không cần phông xanh). Khung xem trong app thể hiện nền mới khi DỪNG phát; ảnh của xem_khung thì chưa thể hiện xoá phông.' } };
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
    case 'phu_de_dong':
      // Kiểu caption creator (K4: hormozi / mrbeast) ⇒ công cụ kieu_caption của nhóm motion (congCu/motion.ts).
      if ((o.kieu === 'hormozi' || o.kieu === 'mrbeast') && CONG_CU_THEM.kieu_caption) return CONG_CU_THEM.kieu_caption(o, n);
      return phuDeDong(o, n);
    case 'kieu_phu_de': {
      const k = typeof o.mau === 'string' ? KIEU_PHU_DE[o.mau] : undefined;
      if (!k) return { loi: `Mẫu phụ đề: ${Object.keys(KIEU_PHU_DE).join(', ')}.` };
      const r = n.thucHien({ loai: 'datPhuDe', thayDoi: { ...k.phuDe, bat: true } }, luotGop ?? `ai-${Date.now()}`);
      return r.loi ? { loi: r.loi } : { ketQua: `Đã bật phụ đề đốt kiểu "${k.ten}".` };
    }
    case 'sua_phu_de':
      return suaPhuDe(o, n);
    case 'tao_do_sau': {
      // Parallax 2.5D: bản đồ chiều sâu tính trên máy cho một lớp ảnh ⇒ suaLop thiSai.
      const l = n.duAn.lop.find((x) => x.id === o.id);
      if (!l || l.loai !== 'anh') return { loi: 'Cần id của một lớp ảnh.' };
      const r = await window.ctlt.taoDoSau(n.mucId, l.tep, o.cach === 'ai' ? 'ai' : 'nhanh');
      if (!r.ok || !r.tep) return { loi: r.loi ?? 'Không tạo được bản đồ chiều sâu.' };
      const kieu = typeof o.kieu === 'string' ? o.kieu : 'zoom';
      const k = n.thucHien({ loai: 'suaLop', id: l.id, thayDoi: { thiSai: { tep: r.tep, kieu, manh: typeof o.manh === 'number' ? o.manh : 0.5, tocDo: 1 } } } as Lenh, luotGop ?? `ai-${Date.now()}`);
      return k.loi ? { loi: k.loi } : { ketQua: `Đã bật parallax (${kieu}, chiều sâu: ${r.cach}).` };
    }
    case 'ap_mau_du_an': {
      const ma = o.mau as MaMauDuAn;
      if (!(ma in MAU_DU_AN)) return { loi: `Mẫu: ${Object.keys(MAU_DU_AN).join(', ')}.` };
      return { ketQua: await apMauDuAn(ma, n) };
    }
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
      if (Object.prototype.hasOwnProperty.call(CONG_CU_THEM, ten)) return CONG_CU_THEM[ten](o, n);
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
  // Thiếu id ⇒ tìm theo mô tả (`tim`: "tiếng cười", "boom troll"…), lọc theo `loai` nếu có (cùng tên loại như doc_kho).
  const LOAI_TIM: Record<string, MucKho['loai'][]> = { nhac: ['nhac-nen'], sfx: ['hieu-ung-am-thanh'], meme: ['hieu-ung-am-thanh'], sticker: ['sticker', 'sticker-dong'], lut: ['mau'], 'video-stock': ['video-stock'], 'b-roll': ['video-stock'], 'anh-stock': ['anh-stock'], hdri: ['hdri'] };
  const m = n.kho.find((x) => x.id === o.id)
    ?? (typeof o.tim === 'string' && o.tim.trim() ? chonMucTheoMoTa(n.kho, o.tim, typeof o.loai === 'string' ? LOAI_TIM[o.loai] : undefined) ?? undefined : undefined);
  if (!m) return { loi: typeof o.tim === 'string' ? `Không tìm thấy mục kho khớp "${o.tim}" — xem doc_kho (loai meme/sfx/nhac…).` : 'Không có mục kho này — lấy id từ doc_kho, hoặc gửi tim = mô tả.' };
  // Mục không đóng gói, chưa có trên máy nhưng có đường tải miễn phí ⇒ tải về trước.
  if (m.coTep === false) {
    if (!m.taiVe) return { loi: `"${m.tenVi}" không có trên máy này (chỉ có trong kho của máy dựng kho).` };
    const r = await window.ctlt.khoTai(m.id);
    if (!r.ok) return { loi: r.loi ?? 'Không tải được tệp kho.' };
  }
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
      return r.loi ? { loi: r.loi } : { ketQua: { ok: true, idMoi: r.idMoi, ghiChu: nhac ? 'Nhạc nền đặt suốt bản dựng (lặp nếu ngắn), tự lùi khi có tiếng nói nếu amThanh.giamNhacKhiNoi.' : `Đã đặt hiệu ứng âm thanh "${m.tenVi}" tại ${tron(batDau)} s.`, id: m.id } };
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
    case 'lottie':
    case 'mo-hinh-3d': {
      if (!m.duongDan) return { loi: 'Mục kho thiếu tệp.' };
      const r = await window.ctlt.khoVaoMuc(n.mucId, m.duongDan);
      if (!r.ok || !r.tep || !r.url) return { loi: r.loi ?? 'Không lấy được tệp từ kho.' };
      // Nạp ngay để biết kích thước / độ dài thật của tệp (ghi vào lớp ⇒ bản xuất chia khung đúng).
      if (!(await napLopDong(r.tep, r.url))) return { loi: m.loai === 'lottie' ? 'Không đọc được hoạt hình Lottie này.' : 'Không đọc được mô hình .glb này.' };
      const tt = thongTinLopDong(r.tep);
      const kieu = { x: typeof o.x === 'number' ? o.x : 0.5, y: typeof o.y === 'number' ? o.y : 0.5, rong: typeof o.rong === 'number' ? o.rong : 0.3, ten: m.tenVi };
      if (m.loai === 'lottie') {
        const dai = tt?.dai || x.thoiLuong || 0;
        const lap = typeof o.lap === 'boolean' ? o.lap : m.lapLai !== false;
        const ketThuc = typeof o.ketThuc === 'number' ? o.ketThuc : batDau + Math.max(3, Math.min(dai || 3, 30));
        const kq = n.thucHien({
          loai: 'themLottie', tep: r.tep, tiLe: tt ? tt.w / tt.h : m.kich ? m.kich.w / m.kich.h : 1, dai, khoId: m.id, batDau, ketThuc, kieu,
          lottie: { lap, ...(typeof o.tocDo === 'number' ? { tocDo: o.tocDo } : {}) },
        }, gop);
        return kq.loi ? { loi: kq.loi } : { ketQua: { ok: true, idMoi: kq.idMoi, dai: tron(dai), ghiChu: 'Lớp hoạt hình Lottie — sửa tốc độ / lặp bằng suaLop {lottie: {tocDo, lap}}, vị trí / cỡ bằng suaLop {x, y, rong}.' } };
      }
      const coHoatHinh = !!tt?.coHoatHinh;
      const clip = typeof o.clipHoatHoa === 'string' || typeof o.clipHoatHoa === 'number' ? o.clipHoatHoa : undefined;
      const kq = n.thucHien({
        loai: 'themMoHinh3d', tep: r.tep, khoId: m.id, batDau, ketThuc: typeof o.ketThuc === 'number' ? o.ketThuc : batDau + 5, kieu,
        moHinh: {
          coHoatHinh, dai: tt?.dai ?? 0, ...(tt?.dsClip?.length ? { dsClip: tt.dsClip } : {}), ...(clip !== undefined ? { clip } : {}),
          ...(typeof o.tocDo === 'number' ? { tocDo: o.tocDo } : {}), ...(typeof o.lap === 'boolean' ? { lap: o.lap } : {}),
        },
        ...(typeof o.dong === 'string' ? { baChieu: { dong: o.dong as 'xoay' } } : {}),
      }, gop);
      return kq.loi ? { loi: kq.loi } : {
        ketQua: {
          ok: true, idMoi: kq.idMoi, coHoatHinh, ...(tt?.dsClip?.length ? { clipHoatHoa: tt.dsClip.map((c, i) => ({ chiSo: i, ten: c.ten, dai: tron(c.dai) })) } : {}),
          ghiChu: 'Lớp mô hình 3D — xoay / lắc bằng suaLop {baChieu: {dong, tocDo, nghiengX, nghiengY}}, hoạt hoạ glTF bằng suaLop {moHinh: {coHoatHinh, clip (tên hoặc chỉ số trong clipHoatHoa), tocDo, lap}}.',
        },
      };
    }
    case 'video-stock': return themVideoStock(m, o, n, gop);
    case 'anh-stock': return themAnhStock(m, o, n, gop);
    case 'hdri': return datHdriChoLop(m, o, n, gop);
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
    case 'preset-motion': {
      const j = await docJsonKho(m);
      const ds = docPresetMotion(j);
      if (!ds) return { loi: 'Tệp preset motion không đúng định dạng {phienBan:1, lenh:[…]}.' };
      const t0 = typeof o.batDau === 'number' ? batDau : n.t;
      const cu = luotGop; luotGop = luotGop ?? `${TIEN_TO_LUOT}kho-${Date.now()}`;
      const loi: string[] = [];
      const idMoi: Array<string | undefined> = [];
      try {
        for (const l of dichLenh(ds, t0)) {
          const r = n.thucHien(thayThamChieu(l, idMoi), luotGop);
          idMoi.push(r.idMoi);
          if (r.loi) loi.push(`${l.loai}: ${r.loi}`);
        }
      } finally { luotGop = cu; }
      return { ketQua: `Đã chèn motion "${m.tenVi}" tại ${t0.toFixed(1)} s (${ds.length - loi.length}/${ds.length} lệnh).${loi.length ? ` Lỗi: ${loi.join('; ')}` : ''}` };
    }
    case 'mau-du-an': {
      const md = docMauDuAnKho(await docJsonKho(m));
      if (!md) return { loi: 'Tệp mẫu dự án không đúng định dạng {phienBan:1, lenh:[…]}.' };
      return { ketQua: await apMau(md, n) };
    }
    default:
      return { loi: `Loại kho ${m.loai} chưa dùng trực tiếp được.` };
  }
}

/** Phụ đề động từng từ: mốc từng từ của mọi nguồn trong bản dựng ⇒ lớp chữ karaoke/từng từ/nảy (xoá lớp phụ đề động cũ). */
async function phuDeDong(o: Record<string, unknown>, n: NguCanhTroLy): Promise<{ ketQua?: unknown; loi?: string }> {
  const kieu = (typeof o.kieu === 'string' && o.kieu in KIEU_CHU_DONG ? o.kieu : 'karaoke') as KieuChuDongPD;
  const nguon = [...new Set(n.duAn.chuoi.map((c) => c.nguon))];
  // LOI043: nguồn chỉ có phụ đề theo câu (mục lồng tiếng) ⇒ mốc ước lượng, vẫn dựng được (báo rõ, không lỗi).
  const { tu, thieu, uoc } = await docMocTuCacNguon(n.mucId, nguon);
  const ds = tuTrenTimeline(n.duAn.chuoi, (x) => tu.get(x));
  if (!ds.length) return { loi: `Chưa có lời (cả mốc từng từ lẫn phụ đề) — gọi tao_phu_de cho: ${thieu.join(', ') || '(video chính)'} rồi đợi xong.` };
  const gop = luotGop ?? `ai-${Date.now()}`;
  for (const l of n.duAn.lop) if (l.ten.startsWith('Phụ đề động')) n.thucHien({ loai: 'xoaLop', id: l.id }, gop);
  const doc = n.duAn.xuat.khung === '9:16';
  const lenh = lenhPhuDeDong(ds, kieu, { y: typeof o.y === 'number' ? o.y : doc ? 0.7 : 0.82, co: typeof o.co === 'number' ? o.co : doc ? 88 : 60, inHoa: o.inHoa === true, nen: o.nen === true, toiDa: typeof o.toiDa === 'number' ? o.toiDa : doc ? 3 : 5 });
  lenh.forEach((l, i) => { const r = n.thucHien(l, gop); if (r.idMoi) n.thucHien({ loai: 'suaLop', id: r.idMoi, thayDoi: { ten: `Phụ đề động ${i + 1}` } }, gop); });
  if (n.duAn.phuDe.bat) n.thucHien({ loai: 'datPhuDe', thayDoi: { bat: false } }, gop);
  return { ketQua: `Đã dựng ${lenh.length} cụm phụ đề động (${KIEU_CHU_DONG[kieu].ten}) từ ${ds.length} từ${thieu.length ? `; nguồn chưa có lời: ${thieu.join(', ')}` : ''}. Phụ đề đốt thường đã tắt để khỏi trùng.${uoc.length ? ` ${CAU_UOC_LUONG.replace('cắt theo từ', 'chữ nảy theo từ')}` : ''}` };
}

/** Sửa chữ phụ đề của một nguồn: [{t (giây nguồn trong câu), chu}] ⇒ ghi lại .srt (+ mốc từng từ). */
async function suaPhuDe(o: Record<string, unknown>, n: NguCanhTroLy): Promise<{ ketQua?: unknown; loi?: string }> {
  const ma = typeof o.nguon === 'string' && o.nguon ? o.nguon : n.mucId;
  const sua = (Array.isArray(o.sua) ? o.sua : []).filter((x): x is { t: number; chu: string } => !!x && typeof x.t === 'number' && typeof x.chu === 'string').slice(0, 200);
  if (!sua.length) return { loi: 'Cần sua: [{t: giây nguồn nằm trong câu, chu: câu mới}].' };
  const srt = await window.ctlt.docPhuDe(ma, 'vi');
  if (!srt) return { loi: 'Nguồn chưa có phụ đề tiếng Việt.' };
  const cau = docSrt(srt).map((c) => ({ ...c }));
  let tu = await window.ctlt.docMocTu(ma);
  let dem = 0;
  for (const s of sua) {
    const c = cau.find((x) => x.batDau <= s.t && s.t < x.ketThuc);
    if (!c) continue;
    c.chu = s.chu.trim();
    if (tu) tu = suaTuTrongCau(tu, c.batDau, c.ketThuc, c.chu);
    dem += 1;
  }
  if (!dem) return { loi: 'Không câu nào chứa các mốc t đã cho.' };
  const r = await window.ctlt.ghiPhuDe(ma, vietSrt(cau), tu);
  if (!r.ok) return { loi: r.loi ?? 'Không ghi được.' };
  window.dispatchEvent(new CustomEvent('ctlt-phu-de-doi'));
  return { ketQua: `Đã sửa ${dem} câu (bản cũ giữ đuôi .bak).` };
}

/** Áp mẫu dự án: lệnh + nhạc kho theo từ khoá + việc trên máy + chuyển cảnh (cả lượt một bước ⌘Z). */
export async function apMauDuAn(ma: MaMauDuAn, n: NguCanhTroLy, boLenh = false): Promise<string[]> {
  return apMau(MAU_DU_AN[ma], n, boLenh);
}

async function docJsonKho(m: MucKho): Promise<unknown> {
  if (!m.duongDan) return null;
  try { const r = await fetch(urlKho(m.duongDan)); return r.ok ? await r.json() : null; } catch { return null; }
}

async function apMau(m: MauDuAn, n: NguCanhTroLy, boLenh = false): Promise<string[]> {
  const gop = luotGop ?? `${TIEN_TO_LUOT}mau-${Date.now()}`;
  const cu = luotGop;
  luotGop = gop;
  const bao: string[] = [];
  try {
    if (!boLenh) for (const l of m.lenh) { const r = n.thucHien(l, gop); if (r.loi) bao.push(`${l.loai}: ${r.loi}`); }
    if (m.nhac && !n.duAn.amPhu.some((a) => a.kieu === 'nhac')) {
      const tim = boDau(m.nhac.tim);
      const nhac = n.kho.find((x) => x.loai === 'nhac-nen' && timKho(x, tim));
      if (nhac) { const r = await themTuKho({ id: nhac.id, amLuong: m.nhac.amLuong }, n); bao.push(r.loi ?? `Nhạc: ${nhac.tenVi}`); }
    }
    for (const v of m.viec ?? []) {
      const ten = { 'cat-tu-dem': 'cat_tu_dem', 'cat-khoang-lang': 'cat_khoang_lang', 'phu-de-dong': 'phu_de_dong', 'bat-nhip': 'bat_nhip' }[v];
      const r = await xuLyCongCuTroLy(ten, v === 'phu-de-dong' ? { kieu: 'nay-tu', nen: true } : {}, n);
      bao.push(`${v}: ${r.loi ?? (typeof r.ketQua === 'string' ? r.ketQua : 'xong')}`);
    }
    if (m.chuyen && n.duAn.chuoi.length > 1) n.thucHien({ loai: 'chuyenCanhTatCa', kieu: m.chuyen.kieu, dai: m.chuyen.dai }, gop);
  } finally { luotGop = cu; }
  return [`Đã áp mẫu "${m.ten}".`, ...bao];
}
