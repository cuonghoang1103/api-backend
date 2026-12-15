/**
 * Đợt G3 + G5 — "SOÁT TRƯỚC KHI GIAO" và "GÓI ĐĂNG BÀI".
 *
 *  - soat_ban_xuat   đo bản xuất (.mp4) bằng ffmpeg ở main + đối chiếu dự án (mốc từng từ Whisper, phụ đề, hộp chữ đo
 *                    theo khung xuất bằng CÙNG hàm vẽ, chính tả cục bộ) ⇒ lỗi có mốc thời gian, mức độ, cách sửa.
 *  - sua_loi_soat    áp lệnh sửa cho các lỗi sửa được — cả lượt MỘT bước ⌘Z — rồi đề nghị xuất lại (tuXuat ⇒ xuất luôn).
 *  - goi_dang_bai    buoc du_lieu: transcript + ứng viên chương + khung có mặt người (ảnh để nhìn) cho model viết chữ;
 *                    buoc ghi: vẽ 3 thumbnail 1280×720 (+ 1080×1920) chữ lớn tương phản cao, ghi tiêu đề / mô tả /
 *                    hashtag / chương ra `<mục>/goi-dang-bai/`. KHÔNG tự đăng.
 * troLyCongCu nạp ĐỘNG (nó nhập sổ đăng ký ⇒ nhập tĩnh thành vòng lúc khởi tạo).
 */
import { kichThuocXuat, type CauTg, type DuAn, type KhungXuat } from '../../../shared/duAn';
import { danLaiTheoKhung } from '../../../shared/danKhung';
import { TIEN_TO_LUOT, type Lenh } from '../../../shared/lenh';
import { presetTuTenTep, thamSoXuatLai, type ThongSoXuat } from '../../../shared/presetXuat';
import { batDauClip, tongDaiChuoi, viTriTrongChuoi } from '../../../shared/chuoi';
import { tuTrenTimeline, type Tu } from '../../../shared/phuDeDong';
import { dungTai } from '../../../shared/toc';
import {
  dinhGio, lenhSuaSoat, soat, soatBoCuc, TEN_LOAI_SOAT, tomTatSua, type DoBanXuat, type HopChu, type LoiSoat,
} from '../../../shared/soatBanXuat';
import { chonKhungDep, chuanHoaChuong, chuanHoaHashtag, gioYoutube, ngatChuThumbnail, tepChuGoi, ungVienChuong, type MauMat, type UngVienKhung } from '../../../shared/goiDangBai';
import { canhBaoPhanPhoiLai, ghiNguonChoDuAn, mucKhongPhanPhoiLai } from '../../../shared/khoLoi';
import { hopPhuDe, kichThuocLop } from '../ve';
import type { NguCanhTroLy } from '../troLyCongCu';
import type { XuLyCongCu } from './index';

const tl = () => import('../troLyCongCu');
const tron = (x: number, k = 2): number => Math.round(x * 10 ** k) / 10 ** k;
const banCua = (d: DuAn, nguon: string): 'vi' | 'viGoc' => (nguon === '' && d.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi');

// ── Soát ───────────────────────────────────────────────────────────────────────

export interface KetQuaSoat { mucId: string; tep: string | null; luc: number; tong: number; khung: { rong: number; cao: number }; do: DoBanXuat | null; loi: LoiSoat[]; coMocTu: boolean; xuat: ThongSoXuat | null }
/** Kết quả soát gần nhất (bảng Soát + sua_loi_soat dùng chung). */
export let ketQuaSoat: KetQuaSoat | null = null;
export const SU_KIEN_SOAT = 'ctlt-soat-doi';
const baoDoi = () => window.dispatchEvent(new CustomEvent(SU_KIEN_SOAT));
/** Trả lại kết quả soát (K6 soát bản viral của mục con xong thì khôi phục kết quả của dự án đang mở). */
export function datKetQuaSoat(x: KetQuaSoat | null): void { ketQuaSoat = x; baoDoi(); }

/** Mốc từng từ của mọi nguồn trong chuỗi ⇒ giây dựng (null nếu không nguồn nào có). */
async function tuTimeline(n: NguCanhTroLy): Promise<Tu[] | null> {
  const tu = new Map<string, Tu[]>();
  for (const x of new Set(n.duAn.chuoi.map((c) => c.nguon))) { const v = await window.ctlt.docMocTu(x || n.mucId); if (v?.length) tu.set(x, v); }
  if (!tu.size) return null;
  return tuTrenTimeline(n.duAn.chuoi, (x) => tu.get(x));
}

/** Hộp chữ (lớp chữ + phụ đề đốt) đo theo khung xuất W×H bằng cùng hàm vẽ — phân số 0..1 của khung. */
export function doHopChu(d: DuAn, cauVi: CauTg[], W: number, H: number, tong: number): HopChu[] {
  const ra: HopChu[] = [];
  for (const l of d.lop) {
    if (l.loai !== 'chu' || l.an || l.batDau >= tong || !l.noiDung.trim()) continue;
    const { w, h } = kichThuocLop(l, W, H);
    const cx = l.x * W + (l.neo === 'trai' ? w / 2 : l.neo === 'phai' ? -w / 2 : 0);
    const cy = l.y * H;
    ra.push({ id: l.id, ten: l.ten, a: l.batDau, b: l.ketThuc, x0: (cx - w / 2) / W, x1: (cx + w / 2) / W, y0: (cy - h / 2) / H, y1: (cy + h / 2) / H, x: l.x, y: l.y, co: l.co, coKhoa: (l.khoa?.length ?? 0) >= 2 });
  }
  if (d.phuDe.bat && d.phuDe.nguon !== 'goc' && cauVi.length) {
    let hop: { x0: number; y0: number; x1: number; y1: number } | null = null;
    for (const c of cauVi) {
      const h = hopPhuDe(d.phuDe, c.chu, null, W, H);
      if (h) hop = hop ? { x0: Math.min(hop.x0, h.x0), y0: Math.min(hop.y0, h.y0), x1: Math.max(hop.x1, h.x1), y1: Math.max(hop.y1, h.y1) } : h;
    }
    if (hop) ra.push({ id: 'phu-de', ten: 'Phụ đề', a: cauVi[0].batDau, b: cauVi[cauVi.length - 1].ketThuc, x0: hop.x0 / W, x1: hop.x1 / W, y0: hop.y0 / H, y1: hop.y1 / H });
  }
  return ra;
}

const KHUNG_SOAT: KhungXuat[] = ['16:9', '9:16', '1:1', 'goc'];
const doiKhung = (d: DuAn, k: KhungXuat): DuAn => (d.xuat.khung === k ? d
  : danLaiTheoKhung({ ...d, xuat: { ...d.xuat, khung: k, cachVua: 'cat' } }, { dungLai: true }).duAn);

/**
 * Chạy soát: `tep` = tên bản xuất (null = mới nhất), `chiDuAn` ⇒ bỏ phần đo tệp (chỉ chữ, vùng an toàn, lặng theo từ…).
 * `dsKhung` = các khung SẼ XUẤT thêm (K4b): mỗi khung soát bố cục (vùng UI nền tảng + chữ chồng chữ) trên bản đã tự dàn
 * lại cho khung đó; thiếu ⇒ dự án có mẫu motion / caption tự dàn ở 16:9 hoặc 9:16 thì soát thêm khung kia.
 */
export async function chaySoat(n: NguCanhTroLy, tep: string | null, chiDuAn = false, dsKhung?: KhungXuat[]): Promise<KetQuaSoat | string> {
  const d = n.duAn;
  const tong = tongDaiChuoi(d.chuoi);
  let doTep: DoBanXuat | null = null;
  if (!chiDuAn) {
    const r = await window.ctlt.soatBanXuat(n.mucId, tep);
    if (!r.ok || !r.do) return r.loi ?? 'Không đo được bản xuất.';
    doTep = r.do;
  }
  const md = await window.ctlt.docDuAn(n.mucId);
  const kx = kichThuocXuat(d.xuat.chatLuong, d.xuat.khung, md.rong ?? 1920, md.cao ?? 1080);
  // Bản xuất theo preset có thể khác khung dự án ⇒ đo hộp chữ theo đúng cỡ tệp.
  const W = doTep?.rong ?? kx.rong;
  const H = doTep?.cao ?? kx.cao;
  const tu = await tuTimeline(n);
  const doc = H > W * 1.3;
  // Khung của CHÍNH bản đo: khác khung đang dựng (xuất theo preset) ⇒ đo hộp trên bản đã tự dàn lại như lúc xuất.
  const rTep = W / H;
  const khungTep: KhungXuat = doc ? '9:16' : Math.abs(rTep - 1) < 0.03 ? '1:1' : Math.abs(rTep - 16 / 9) < 0.03 && d.xuat.khung !== 'goc' ? '16:9' : d.xuat.khung;
  const dTep = doiKhung(d, khungTep);
  const duAnSoat: DuAn = { ...dTep, xuat: { ...dTep.xuat, khung: doc ? '9:16' : dTep.xuat.khung === '9:16' ? 'goc' : dTep.xuat.khung } };
  const loi = soat(doTep, { duAn: duAnSoat, tong, tu, cau: n.cauVi, hop: doHopChu(dTep, n.cauVi, W, H, tong) }, { rong: W, cao: H });
  if (khungTep !== d.xuat.khung) {
    // Lệnh sửa bố cục áp lên khung ĐANG DỰNG — với bản khác khung thì không đúng chỗ ⇒ chỉ báo + hướng dẫn.
    for (const l of loi) if (l.loai === 'vung-an-toan' || l.loai === 'chong-chu') { l.sua = []; l.cachSua += ` (Bản ${khungTep} khác khung đang dựng ${d.xuat.khung}: datKhung ${khungTep} rồi soát lại để sửa tự động.)`; }
  }
  // Các khung sẽ xuất thêm: chỉ phần bố cục, mã lỗi + mô tả gắn tên khung.
  const coDanLai = d.lop.some((l) => l.danLai);
  const them = (dsKhung ?? (coDanLai && (d.xuat.khung === '16:9' || d.xuat.khung === '9:16') ? [d.xuat.khung === '16:9' ? '9:16' : '16:9'] as KhungXuat[] : []))
    .filter((k, i, a) => KHUNG_SOAT.includes(k) && k !== khungTep && a.indexOf(k) === i);
  for (const k of them) {
    const dk = doiKhung(d, k);
    const kk = kichThuocXuat(d.xuat.chatLuong, k, md.rong ?? 1920, md.cao ?? 1080);
    for (const l of soatBoCuc({ duAn: dk, tong, tu, cau: n.cauVi, hop: doHopChu(dk, n.cauVi, kk.rong, kk.cao, tong) }, { rong: kk.rong, cao: kk.cao })) {
      loi.push({
        ...l, ma: `${k}:${l.ma}`, moTa: `[Bản ${k}] ${l.moTa}`,
        // Bản khung khác tự dàn lại + né chồng lúc xuất; còn lỗi ⇒ chỗ trống không đủ — cần người quyết.
        sua: [], cachSua: `${l.cachSua} (Bản ${k}: mẫu motion / caption tự dàn khi xuất; còn lỗi ⇒ datKhung ${k} rồi sửa tay hoặc rút gọn chữ.)`,
      });
    }
  }
  loi.sort((p, q) => (p.muc === q.muc ? (p.t ?? -1) - (q.t ?? -1) : p.muc === 'loi' ? -1 : 1));
  // Thông số của CHÍNH bản đã soát (preset đọc từ tên tệp) ⇒ xuất lại sau khi sửa ra đúng cỡ/preset đó.
  // Soát CHỈ DỰ ÁN (không đo tệp) giữ thông số của bản đã soát trước đó cùng mục — không thì sua_loi_soat { tuXuat }
  // rơi về khung/chất lượng dự án (đo 15/12, H3: soát TikTok 1080×1920 → soát chiDuAn → xuất lại ra 9:16 720p).
  const xuat: ThongSoXuat | null = doTep ? { preset: presetTuTenTep(doTep.tep), khung: d.xuat.khung, chatLuong: d.xuat.chatLuong, rong: W, cao: H }
    : ketQuaSoat && ketQuaSoat.mucId === n.mucId ? ketQuaSoat.xuat : null;
  ketQuaSoat = { mucId: n.mucId, tep: doTep?.tep ?? null, luc: Date.now(), tong, khung: { rong: W, cao: H }, do: doTep, loi, coMocTu: !!tu, xuat };
  baoDoi();
  return ketQuaSoat;
}

const gonLoi = (l: LoiSoat) => ({
  ma: l.ma, loai: TEN_LOAI_SOAT[l.loai], muc: l.muc === 'loi' ? 'LỖI' : 'cảnh báo',
  luc: l.t === null ? 'cả bài' : `${dinhGio(l.t)}${l.den !== undefined ? `–${dinhGio(l.den)}` : ''}`, t: l.t, moTa: l.moTa, cachSua: l.cachSua, suaDuoc: l.sua.length > 0,
});

const soatBanXuat: XuLyCongCu = async (o, n) => {
  const dsKhung = Array.isArray(o.khung) ? o.khung.filter((k): k is KhungXuat => typeof k === 'string' && KHUNG_SOAT.includes(k as KhungXuat)) : undefined;
  const r = await chaySoat(n, typeof o.tep === 'string' && o.tep ? o.tep : null, o.chiDuAn === true, dsKhung);
  if (typeof r === 'string') return { loi: r };
  const soLoi = r.loi.filter((x) => x.muc === 'loi').length;
  // Toàn bộ chữ người xem sẽ đọc — để model soát thêm chính tả/ngữ nghĩa mà luật cục bộ không bắt được.
  const chu = [
    ...n.duAn.lop.filter((l) => l.loai === 'chu' && !l.an && !l.demSo).map((l) => ({ lop: l.id, t: tron(l.batDau), chu: l.loai === 'chu' ? l.noiDung : '' })),
    ...(n.duAn.phuDe.bat || n.duAn.xuat.kemPhuDeMem ? n.cauVi.slice(0, 200).map((c) => ({ phuDe: true, t: tron(c.batDau), chu: c.chu })) : []),
  ];
  return {
    ketQua: {
      tep: r.tep ?? '(chỉ soát dự án)', tongDai: tron(r.tong), khung: `${r.khung.rong}×${r.khung.cao}`,
      ...(r.do ? { doDo: { lufs: r.do.I, lra: r.do.lra, dinhThat: r.do.tp, dinhMau: r.do.sp, thoiLuong: r.do.thoiLuong } } : {}),
      coMocTu: r.coMocTu, soLoi, soCanhBao: r.loi.length - soLoi, loi: r.loi.map(gonLoi), chu,
      goiY: r.loi.some((x) => x.sua.length)
        ? 'Gọi sua_loi_soat (cả lượt một bước ⌘Z; ma = chỉ sửa mấy lỗi này) rồi mo_xuat và soat_ban_xuat lần nữa. Chính tả: soát thêm mảng "chu", sửa bằng thuc_hien_lenh suaLop {noiDung} hoặc sua_phu_de.'
        : r.loi.length ? 'Các mục còn lại cần người quyết định (không có lệnh sửa tự động).' : 'Sạch — sẵn sàng giao.',
      ...(r.coMocTu ? {} : { canhBao: 'Chưa có mốc từng từ (Whisper) ⇒ không soát được lệch phụ đề / nhạc che lời; im lặng đo trên bản xuất. Gọi tao_phu_de để có.' }),
    },
  };
};

/** Áp sửa các lỗi (mã `ma` hoặc tất cả) — MỘT bước ⌘Z; sửa .srt riêng (có .bak). */
export async function suaLoiSoat(n: NguCanhTroLy, ma: string[] | null): Promise<{ ketQua?: unknown; loi?: string }> {
  const kq = ketQuaSoat && ketQuaSoat.mucId === n.mucId ? ketQuaSoat : null;
  if (!kq) return { loi: 'Chưa soát — gọi soat_ban_xuat trước.' };
  const chon = kq.loi.filter((l) => l.sua.length && (!ma || ma.includes(l.ma)));
  if (!chon.length) return { ketQua: 'Không có lỗi nào sửa tự động được.' };
  const { lenh, maLenh, phuDe, maPhuDe, boQua } = lenhSuaSoat(chon, n.duAn);
  // Mã lỗi ⇒ lý do không sửa được. Chỉ lỗi KHÔNG có ở đây mới được đếm là "đã sửa" (trước 16/12 đếm cả lệnh bị từ chối).
  const hong = new Map(boQua.map((x) => [x.ma, x.lyDo] as const));
  const m = await tl();
  const gop = m.layLuotGop() ?? `${TIEN_TO_LUOT}soat-${Date.now()}`;
  const ra: string[] = [];
  lenh.forEach((l, i) => {
    const r = n.thucHien(l, gop);
    ra.push(`${l.loai}${r.loi ? `: LỖI ${r.loi}` : ''}`);
    if (r.loi) for (const ma of maLenh[i] ?? []) if (!hong.has(ma)) hong.set(ma, r.loi);
  });
  // Phụ đề (.srt): giây dựng ⇒ (nguồn, giây nguồn) theo chuỗi TRƯỚC khi cắt — nên đổi từ chuỗi cũ.
  let pd = '';
  if (phuDe.length) {
    const theoNguon = new Map<string, Array<{ t: number; chu: string }>>();
    const maNguon = new Map<string, string[]>();
    phuDe.forEach((p, i) => {
      const vt = viTriTrongChuoi(chuoiLucSoat ?? n.duAn.chuoi, p.t);
      if (!vt) { if (!hong.has(maPhuDe[i])) hong.set(maPhuDe[i], 'câu phụ đề nằm ngoài bản dựng'); return; }
      const c = (chuoiLucSoat ?? n.duAn.chuoi)[vt.i];
      theoNguon.set(c.nguon, [...(theoNguon.get(c.nguon) ?? []), { t: vt.tn, chu: p.chu }]);
      maNguon.set(c.nguon, [...(maNguon.get(c.nguon) ?? []), maPhuDe[i]]);
    });
    for (const [nguon, sua] of theoNguon) {
      const r = await m.xuLyCongCuTroLy('sua_phu_de', { nguon: nguon || n.mucId, sua }, n);
      pd += ` Phụ đề ${nguon || 'video chính'}: ${r.loi ?? String(r.ketQua)}`;
      if (r.loi) for (const ma of maNguon.get(nguon) ?? []) if (!hong.has(ma)) hong.set(ma, r.loi);
    }
  }
  const t = tomTatSua(chon, hong);
  // Lỗi không sửa được VẪN nằm trong danh sách (người dùng còn thấy, còn bấm lại được).
  ketQuaSoat = { ...kq, loi: kq.loi.filter((l) => !t.daSua.includes(l)) };
  baoDoi();
  if (!t.daSua.length) return { loi: `${t.cau}.` };
  return { ketQua: `${t.cau} — MỘT bước ⌘Z (${lenh.length} lệnh: ${ra.join(', ')}).${pd} Giờ XUẤT LẠI (mo_xuat) rồi soat_ban_xuat để kiểm.` };
}
/** Chuỗi clip lúc soát (mốc của lỗi tính theo chuỗi này). */
let chuoiLucSoat: DuAn['chuoi'] | null = null;

const suaLoiSoatCC: XuLyCongCu = async (o, n) => {
  const ma = Array.isArray(o.ma) ? o.ma.filter((x): x is string => typeof x === 'string') : null;
  chuoiLucSoat = n.duAn.chuoi;
  const xuatCu = ketQuaSoat && ketQuaSoat.mucId === n.mucId ? ketQuaSoat.xuat : null;
  const r = await suaLoiSoat(n, ma && ma.length ? ma : null);
  chuoiLucSoat = null;
  if (r.loi || o.tuXuat !== true) return r;
  const m = await tl();
  const x = await m.xuLyCongCuTroLy('mo_xuat', thamSoXuatLai(xuatCu, n.duAn.xuat), n);
  return { ketQua: `${String(r.ketQua)} ${x.loi ?? String(x.ketQua)}` };
};

// ── Gói đăng bài ────────────────────────────────────────────────────────────────

interface DuLieuGoi { mucId: string; tong: number; khung: UngVienKhung[] }
let duLieuGoi: DuLieuGoi | null = null;
export interface GoiDaGhi { mucId: string; thuMuc: string; tep: string[]; anh: Array<{ ten: string; url: string }>; tieuDe: string[]; canhBao: string[] }
export let goiGanNhat: GoiDaGhi | null = null;
export const SU_KIEN_GOI = 'ctlt-goi-dang-bai-doi';

/** Dò mặt trong tối đa ~40 s cảnh quay (rải theo clip) ⇒ ứng viên khung đẹp trên timeline. */
async function khungUngVien(n: NguCanhTroLy, tong: number): Promise<UngVienKhung[]> {
  const d = n.duAn;
  const dau = batDauClip(d.chuoi);
  const mau: MauMat[] = [];
  const tongNguon = d.chuoi.reduce((s, c) => s + (c.b - c.a), 0) || 1;
  for (const [i, c] of d.chuoi.entries()) {
    if (c.tat) continue;
    const phan = Math.max(2, Math.min(c.b - c.a, (40 * (c.b - c.a)) / tongNguon));
    const a = c.a + Math.max(0, (c.b - c.a - phan) / 2);
    const r = await window.ctlt.theoDoi(n.mucId, c.nguon, banCua(d, c.nguon), a, a + phan, 'mat');
    for (const x of r.ok ? r.mau ?? [] : []) if (x.t >= c.a && x.t < c.b) mau.push({ T: dau[i] + dungTai(c, x.t), r: x.r, ...(typeof x.c === 'number' ? { c: x.c } : {}) });
    if (mau.length > 400) break;
  }
  return chonKhungDep(mau, [...dau, tong], tong, 3);
}

const goiDuLieu = async (n: NguCanhTroLy): Promise<{ ketQua?: unknown; loi?: string }> => {
  const d = n.duAn;
  const tong = tongDaiChuoi(d.chuoi);
  if (tong < 1) return { loi: 'Bản dựng trống.' };
  const tu = n.cauVi.length ? null : await tuTimeline(n);
  const cau: CauTg[] = n.cauVi.length ? n.cauVi : (tu ?? []).map((w) => ({ batDau: w.a, ketThuc: w.b, chu: w.w }));
  const khung = await khungUngVien(n, tong);
  duLieuGoi = { mucId: n.mucId, tong, khung };
  const anh: string[] = [];
  // Ảnh xem trước chỉ để model nhìn — một khung trích hỏng không được làm hỏng cả bước.
  for (const k of khung) { const r = await window.ctlt.khungMau(n.mucId, d, k.T, 'mau').catch(() => null); if (r?.ok && r.url) anh.push(r.url); }
  const muc = (await window.ctlt.thuVien()).find((m) => m.id === n.mucId);
  return {
    ketQua: {
      tenMuc: muc?.tieuDe ?? n.mucId, tongDai: tron(tong), khungXuat: d.xuat.khung,
      transcript: cau.slice(0, 400).map((c) => ({ t: gioYoutube(c.batDau), a: tron(c.batDau), chu: c.chu })),
      ungVienChuong: ungVienChuong(batDauClip(d.chuoi), cau).slice(0, 30).map((x) => ({ ...x, gio: gioYoutube(x.t) })),
      khungThumbnail: khung.map((k, i) => ({ so: i + 1, t: k.T, coMat: !!k.mat, diem: k.diem })),
      huongDan: 'Ảnh kèm = 3 khung ứng viên (theo thứ tự so). Viết bằng tiếng Việt có dấu, đúng nội dung transcript, KHÔNG bịa: tieuDe = 3 phương án (≤ 70 ký tự, có từ khoá chính ở đầu, kiểu hook khác nhau); moTa = 2–4 câu (dòng đầu là hook); hashtag = 8–15 (từ khoá chính + chủ đề + nền tảng); chuong = [{t giây, ten}] mốc đầu 0, ≥ 3 chương, cách ≥ 10 s, dùng ungVienChuong + chỗ đổi chủ đề (video < 60 s thì bỏ chuong); thumbnail = 3 phương án [{chu: 2–5 từ IN HOA gây tò mò, chuPhu?: ≤ 6 từ, t?: giây dựng (mặc định khung ứng viên cùng số)}]. Rồi gọi goi_dang_bai {buoc:"ghi", ...}.',
    },
    anh,
  } as { ketQua: unknown };
};

const MAU_THUMB = [{ chu: '#ffe14d', phu: '#ffffff' }, { chu: '#ffffff', phu: '#ffe14d' }, { chu: '#6ee7ff', phu: '#ffffff' }];

/**
 * Vẽ một thumbnail W×H: khung nét của nguồn (mặt người dồn về một bên / nửa trên), nền tối dần phía chữ, chữ LỚN
 * IN HOA viền đen dày (tương phản cao, font có dấu tiếng Việt). Trả JPEG.
 */
async function veThumbnail(n: NguCanhTroLy, T: number, mat: [number, number, number, number] | null, chu: string, chuPhu: string, W: number, H: number, mau: { chu: string; phu: string }): Promise<{ blob: Blob; url: string } | null> {
  const d = n.duAn;
  const vt = viTriTrongChuoi(d.chuoi, T);
  if (!vt) return null;
  const c = d.chuoi[vt.i];
  const doc = H > W;
  const cx = mat ? mat[0] + mat[2] / 2 : 0.5;
  const cy = mat ? mat[1] + mat[3] * 0.45 : 0.4;
  // Ngang: mặt sang 1/3 (bên đang có sẵn), chữ bên kia. Dọc: mặt ở 1/3 trên, chữ dưới.
  const benTrai = cx < 0.5;
  const fx = doc ? 0.5 : benTrai ? 0.3 : 0.7;
  const fy = doc ? 0.33 : 0.45;
  const r = await window.ctlt.goiDangBaiKhung(n.mucId, c.nguon, banCua(d, c.nguon), vt.tn, W, H, cx, cy, fx, fy);
  if (!r.ok || !r.url) return null;
  const img = await new Promise<HTMLImageElement | null>((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = r.url!; });
  if (!img) return null;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d')!;
  g.drawImage(img, 0, 0, W, H);
  // Mặt rơi ở đâu trong ảnh ra ⇒ chữ đặt phía còn lại.
  const matX = r.iw ? (cx * r.iw - (r.x ?? 0)) / W : fx;
  const chuTrai = !doc && matX > 0.5;
  const vung = doc ? { x: W * 0.07, y: H * 0.5, w: W * 0.78, h: H * 0.28 } : { x: chuTrai ? W * 0.04 : W * 0.48, y: H * 0.1, w: W * 0.48, h: H * 0.8 };
  const nen = doc ? g.createLinearGradient(0, H * 0.4, 0, H) : chuTrai ? g.createLinearGradient(W * 0.62, 0, 0, 0) : g.createLinearGradient(W * 0.38, 0, W, 0);
  nen.addColorStop(0, 'rgba(0,0,0,0)');
  nen.addColorStop(0.45, 'rgba(0,0,0,0.55)');
  nen.addColorStop(1, 'rgba(0,0,0,0.82)');
  g.fillStyle = nen;
  g.fillRect(0, 0, W, H);
  await document.fonts.load('800 40px "Be Vietnam Pro"', 'ẮẰẲẴẶ Tiếng Việt').catch(() => []);
  const font = (co: number, dam = 800) => `${dam} ${co}px "Be Vietnam Pro", "Helvetica Neue", sans-serif`;
  const doRong = (s: string, co: number) => { g.font = font(co); return g.measureText(s).width + co * 0.16; };
  const chinh = chu.toLocaleUpperCase('vi');
  const caoPhu = chuPhu ? vung.h * 0.22 : 0;
  const k = ngatChuThumbnail(chinh, vung.w, vung.h - caoPhu, Math.round(H * (doc ? 0.085 : 0.2)), doRong, 3);
  const caoChinh = k.dong.length * k.co * 1.08;
  let y = vung.y + (vung.h - caoChinh - caoPhu) / 2;
  g.textBaseline = 'top';
  g.textAlign = doc ? 'center' : chuTrai ? 'left' : 'right';
  const xChu = doc ? W / 2 : chuTrai ? vung.x : vung.x + vung.w;
  g.lineJoin = 'round';
  for (const dong of k.dong) {
    g.font = font(k.co);
    g.shadowColor = 'rgba(0,0,0,0.6)';
    g.shadowBlur = k.co * 0.12;
    g.lineWidth = k.co * 0.16;
    g.strokeStyle = '#000000';
    g.strokeText(dong, xChu, y);
    g.shadowColor = 'transparent';
    g.fillStyle = mau.chu;
    g.fillText(dong, xChu, y);
    y += k.co * 1.08;
  }
  if (chuPhu) {
    const kp = ngatChuThumbnail(chuPhu, vung.w, caoPhu, Math.round(k.co * 0.42), (s, co) => { g.font = font(co, 700); return g.measureText(s).width; }, 2);
    y += kp.co * 0.25;
    for (const dong of kp.dong) {
      g.font = font(kp.co, 700);
      g.lineWidth = kp.co * 0.14;
      g.strokeStyle = '#000000';
      g.strokeText(dong, xChu, y);
      g.fillStyle = mau.phu;
      g.fillText(dong, xChu, y);
      y += kp.co * 1.15;
    }
  }
  const blob = await new Promise<Blob | null>((res) => cv.toBlob(res, 'image/jpeg', 0.9));
  return blob ? { blob, url: cv.toDataURL('image/jpeg', 0.8) } : null;
}

const chuoiDs = (v: unknown, toiDa: number): string[] => (Array.isArray(v) ? v : []).filter((x): x is string => typeof x === 'string' && !!x.trim()).map((x) => x.trim()).slice(0, toiDa);

export async function ghiGoi(o: Record<string, unknown>, n: NguCanhTroLy): Promise<{ ketQua?: unknown; loi?: string }> {
  const d = n.duAn;
  const tong = tongDaiChuoi(d.chuoi);
  const tieuDe = chuoiDs(o.tieuDe, 3).map((x) => x.slice(0, 100));
  const moTa = typeof o.moTa === 'string' ? o.moTa.trim().slice(0, 4500) : '';
  if (!tieuDe.length || !moTa) return { loi: 'Cần tieuDe (3 phương án) và moTa.' };
  const hashtag = chuanHoaHashtag(chuoiDs(o.hashtag, 40));
  const canhBao: string[] = [];
  const chuongVao = (Array.isArray(o.chuong) ? o.chuong : []).filter((x): x is { t: number; ten: string } => !!x && typeof x.t === 'number' && typeof x.ten === 'string');
  const ch = chuongVao.length ? chuanHoaChuong(chuongVao, tong) : { chuong: [] };
  if (ch.canhBao) canhBao.push(ch.canhBao);
  const thumbVao = (Array.isArray(o.thumbnail) ? o.thumbnail : []).filter((x): x is { chu: string; chuPhu?: string; t?: number } => !!x && typeof x.chu === 'string' && !!x.chu.trim()).slice(0, 3);
  if (!thumbVao.length) return { loi: 'Cần thumbnail: [{chu, chuPhu?, t?}] (3 phương án).' };
  const khung = duLieuGoi?.mucId === n.mucId ? duLieuGoi.khung : await khungUngVien(n, tong);
  const reels = typeof o.reels === 'boolean' ? o.reels : d.xuat.khung === '9:16' || tong <= 90;
  const tep: Array<{ ten: string; du: string | Uint8Array }> = [];
  const anh: Array<{ ten: string; url: string }> = [];
  for (const [i, th] of thumbVao.entries()) {
    const kv = typeof th.t === 'number' && th.t >= 0 && th.t < tong
      ? (khung.find((k) => Math.abs(k.T - th.t!) < 1) ?? { T: th.t, mat: null, diem: 0 })
      : (khung[i] ?? khung[0] ?? { T: tong * 0.3, mat: null, diem: 0 });
    const mau = MAU_THUMB[i % MAU_THUMB.length];
    const chuPhu = typeof th.chuPhu === 'string' ? th.chuPhu.trim().slice(0, 60) : '';
    for (const [W, H, duoi] of reels ? [[1280, 720, ''], [1080, 1920, '-doc']] as const : [[1280, 720, '']] as const) {
      const v = await veThumbnail(n, kv.T, kv.mat, th.chu.trim().slice(0, 60), chuPhu, W, H, mau);
      if (!v) { canhBao.push(`Không vẽ được thumbnail ${i + 1}${duoi}.`); continue; }
      const ten = `thumbnail-${i + 1}${duoi}.jpg`;
      tep.push({ ten, du: new Uint8Array(await v.blob.arrayBuffer()) });
      anh.push({ ten, url: v.url });
    }
  }
  const muc = (await window.ctlt.thuVien()).find((m) => m.id === n.mucId);
  // Ghi nguồn BẮT BUỘC của tài nguyên kho (CC-BY…) — nối vào cuối mô tả, như tệp "— ghi nguồn.txt" của bản xuất.
  const khoMuc = (await window.ctlt.kho()).muc;
  const gn = ghiNguonChoDuAn(d, khoMuc);
  // Giấy phép không cho mang tệp gốc đi (Mixkit…) ⇒ nhắc: gói chỉ mang video + chữ, đừng kèm tệp âm thanh gốc.
  const kpp = canhBaoPhanPhoiLai(mucKhongPhanPhoiLai(d, khoMuc));
  if (kpp) canhBao.push(kpp);
  tep.push(...tepChuGoi({ tieuDe, moTa, hashtag, chuong: ch.chuong, ghiNguon: gn.vanBan }));
  tep.push({
    ten: 'goi-dang-bai.json',
    du: JSON.stringify({
      phienBan: 1, taoLuc: new Date().toISOString(), muc: muc?.tieuDe ?? n.mucId, banXuat: muc?.banXuat[0]?.ten ?? null, tongDai: tron(tong),
      tieuDe, moTa, hashtag, ...(gn.vanBan ? { ghiNguon: gn.vanBan } : {}), chuong: ch.chuong.map((c) => ({ ...c, gio: gioYoutube(c.t) })),
      thumbnail: thumbVao.map((x, i) => ({ chu: x.chu, ...(x.chuPhu ? { chuPhu: x.chuPhu } : {}), tep: anh.filter((a) => a.ten.startsWith(`thumbnail-${i + 1}`)).map((a) => a.ten) })),
      ghiChu: 'App KHÔNG tự đăng — dán tay lên YouTube / TikTok / Reels.',
    }, null, 1),
  });
  const r = await window.ctlt.goiDangBaiGhi(n.mucId, tep);
  if (!r.ok || !r.thuMuc) return { loi: r.loi ?? 'Không ghi được gói.' };
  goiGanNhat = { mucId: n.mucId, thuMuc: r.thuMuc, tep: r.tep ?? [], anh, tieuDe, canhBao };
  window.dispatchEvent(new CustomEvent(SU_KIEN_GOI));
  return {
    ketQua: { thuMuc: r.thuMuc, tep: r.tep, soThumbnail: anh.length, ...(canhBao.length ? { canhBao } : {}), ghiChu: 'Đã ghi gói — KHÔNG đăng đi đâu. Ảnh kèm là các thumbnail đã vẽ.' },
    anh: anh.filter((a) => !a.ten.includes('-doc')).map((a) => a.url),
  } as { ketQua: unknown };
}

const goiDangBai: XuLyCongCu = async (o, n) => (o.buoc === 'ghi' ? ghiGoi(o, n) : goiDuLieu(n));

export const CONG_CU_SOAT: Record<string, XuLyCongCu> = {
  soat_ban_xuat: soatBanXuat,
  sua_loi_soat: suaLoiSoatCC,
  goi_dang_bai: goiDangBai,
};

/** Lệnh của "sửa hết" (cho bảng xem trước). */
export const lenhSuaHet = (d: DuAn): Lenh[] => (ketQuaSoat ? lenhSuaSoat(ketQuaSoat.loi, d).lenh : []);
