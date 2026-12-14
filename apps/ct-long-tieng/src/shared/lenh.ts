/**
 * LỚP LỆNH của trình dựng — cửa DUY NHẤT để đổi một dự án chỉnh sửa.
 *
 * Mọi thao tác (bấm nút, kéo trên khung xem/timeline, phím tắt, và từ đợt 2: khung chat AI ra lệnh qua IPC / MCP
 * cục bộ) đều là một `Lenh` có kiểu ⇒ `apDung(duAn, lenh)` trả dự án MỚI (không sửa tại chỗ) ⇒ lịch sử undo/redo
 * (`ghiLichSu`/`hoanTac`/`lamLai`). Hàm thuần, có test (`lenh.test.ts`).
 *
 * Tham số lệnh là dữ liệu KHÔNG tin (AI hoặc renderer gửi): mọi lớp sau khi đổi đều đi qua `chuanHoaLop`, mọi số
 * bị kẹp — một lệnh sai không bao giờ làm hỏng dự án, chỉ trả `loi`.
 *
 * `MO_TA_LENH` mô tả từng lệnh bằng lời — đợt 2 sinh JSON schema/tool cho AI từ đây.
 */
import {
  chuanHoaDuAn, chuanHoaLop, gopDoan, NHAN_DAN,
  type DuAn, type KhungXuat, type CachVua, type KieuHinh, type KieuPhuDe, type Lop, type RanhAm, type ChatLuong,
} from './duAn';

type PhanLop = Partial<Omit<Lop, 'loai' | 'id'>> & Record<string, unknown>;

export type Lenh =
  // Lớp phủ
  | { loai: 'themChu'; noiDung?: string; batDau: number; ketThuc?: number; kieu?: PhanLop }
  | { loai: 'themAnh'; tep: string; tiLe: number; batDau: number; ketThuc?: number; kieu?: PhanLop }
  | { loai: 'themHinh'; kieu: KieuHinh; batDau: number; ketThuc?: number; thuocTinh?: PhanLop }
  | { loai: 'themNhan'; kyTu: string; batDau: number; ketThuc?: number; kieu?: PhanLop }
  | { loai: 'suaLop'; id: string; thayDoi: PhanLop }
  | { loai: 'xoaLop'; id: string }
  | { loai: 'nhanBanLop'; id: string; lech?: number }
  | { loai: 'doiThuTuLop'; id: string; huong: 'len' | 'xuong' | 'tren-cung' | 'duoi-cung' }
  // Thời gian
  | { loai: 'catDauCuoi'; dau?: number; cuoi?: number | null }
  | { loai: 'catBoDoan'; a: number; b: number }
  | { loai: 'giuLaiDoan'; a: number; b: number }
  | { loai: 'tachXoa'; t: number; phia: 'truoc' | 'sau' }
  | { loai: 'datLaiCat' }
  // Mốc đánh dấu (M) — đợt 2: beat/downbeat từ bắt nhịp nhạc cũng là mốc
  | { loai: 'themDanhDau'; t: number; ten?: string; kieu?: 'tay' | 'beat' | 'downbeat' }
  | { loai: 'xoaDanhDau'; t: number; saiSo?: number }
  // Đoạn con (màn xem nguồn): chọn khúc hay trong clip dài
  | { loai: 'themDoanCon'; a: number; b: number; ten?: string; sao?: number }
  | { loai: 'suaDoanCon'; id: string; ten?: string; sao?: number }
  | { loai: 'xoaDoanCon'; id: string }
  | { loai: 'dungDoanCon'; id: string }
  // Âm thanh, phụ đề, khung, xuất
  | { loai: 'datAmThanh'; ranh?: RanhAm; amLuong?: number }
  | { loai: 'datPhuDe'; thayDoi: Partial<KieuPhuDe> }
  | { loai: 'datKhung'; khung?: KhungXuat; cachVua?: CachVua; reX?: number; reY?: number }
  | { loai: 'datXuat'; chatLuong?: ChatLuong; kemPhuDeMem?: boolean }
  | { loai: 'datAnhBia'; bat?: boolean; t?: number };

export type LoaiLenh = Lenh['loai'];

export const MO_TA_LENH: Record<LoaiLenh, string> = {
  themChu: 'Chèn chữ (noiDung) hiện từ batDau tới ketThuc (giây NGUỒN); kieu: font, co (px khi cạnh ngắn của khung = 1080), mau #rrggbb, dam, nghieng, canh, vien{bat,mau,day}, nen{bat,mau,doMo,bo}, bong, x/y (tâm, 0..1), doMo.',
  themAnh: 'Chèn ảnh/logo đã có trong thư mục tài nguyên (tep = tên do app đặt), tiLe = rộng/cao ảnh; kieu: x, y, rong (0..1 bề rộng khung), doMo, bo.',
  themHinh: 'Chèn hình trang trí: kieu = chu-nhat | tron | khung | gach | mui-ten; thuocTinh: mau, doMoNen, mauVien, day, bo, rong, cao, x, y, xoay.',
  themNhan: 'Chèn nhãn dán emoji (kyTu), kieu: co, x, y, xoay.',
  suaLop: 'Sửa thuộc tính một lớp theo id (mọi trường của lớp trừ loai/id; batDau/ketThuc để dời thời gian).',
  xoaLop: 'Xoá lớp theo id.',
  nhanBanLop: 'Nhân bản lớp; lech = dời bản sao (giây), mặc định ngay sau bản gốc.',
  doiThuTuLop: 'Đưa lớp lên/xuống một bậc hoặc lên trên cùng/xuống dưới cùng (thứ tự vẽ).',
  catDauCuoi: 'Đặt điểm bắt đầu (dau) và/hoặc kết thúc (cuoi, null = tới hết) của bản dựng — giây nguồn.',
  catBoDoan: 'Cắt bỏ đoạn [a, b] (giây nguồn) khỏi bản dựng.',
  giuLaiDoan: 'Khôi phục đoạn [a, b] đã cắt bỏ.',
  tachXoa: 'Tách tại t rồi xoá phần trước hoặc phần sau (tương đương kéo điểm đầu/cuối tới t).',
  datLaiCat: 'Bỏ mọi cắt: dùng lại toàn bộ video.',
  themDanhDau: 'Đặt mốc đánh dấu tại t (giây nguồn), có thể kèm tên; kieu beat/downbeat dành cho bắt nhịp nhạc.',
  xoaDanhDau: 'Xoá mốc gần t nhất trong phạm vi saiSo giây (mặc định 0,25).',
  themDoanCon: 'Lưu đoạn con [a, b] (giây nguồn) — khúc hay trong clip dài, có tên và sao 0..5.',
  suaDoanCon: 'Đổi tên / số sao của đoạn con theo id.',
  xoaDoanCon: 'Xoá đoạn con theo id (không đụng tới phần cắt của bản dựng).',
  dungDoanCon: 'Dựng từ đoạn con: bản dựng bắt đầu/kết thúc đúng ở đoạn đó (cắt bỏ nằm ngoài đoạn bị bỏ).',
  datAmThanh: 'Chọn rãnh âm thanh (vi = chỉ giọng Việt / video gốc, viGoc = Việt + giọng gốc, tat = không tiếng) và âm lượng 0..2.',
  datPhuDe: 'Phụ đề đốt cứng vào hình: bat, nguon (vi | goc | ca-hai), font, co, mau, mauGoc, kieu (nen | vien | bong), viTri (duoi | tren).',
  datKhung: 'Khung bản xuất: khung (goc | 16:9 | 9:16 | 1:1), cachVua (cat | nen-mo), reX/reY (0..1, vị trí vùng cắt).',
  datXuat: 'Chất lượng xuất (720p | 1080p, tính theo cạnh ngắn) và có kèm phụ đề mềm không.',
  datAnhBia: 'Ảnh bìa: bat, t = giây nguồn của khung hình làm bìa.',
};

export interface KetQuaLenh {
  duAn: DuAn;
  /** Mã lớp vừa tạo (lệnh thêm / nhân bản). */
  idMoi?: string;
  loi?: string;
}

const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const THOI_LUONG_MAC_DINH = 5;

/** Mã lớp mới không trùng: `l<n>`. */
export function taoIdLop(d: DuAn): string {
  const co = new Set(d.lop.map((l) => l.id));
  let n = d.lop.length + 1;
  while (co.has(`l${n}`)) n += 1;
  return `l${n}`;
}

function themLop(d: DuAn, tho: Record<string, unknown>): KetQuaLenh {
  if (d.lop.length >= 200) return { duAn: d, loi: 'Tối đa 200 lớp trong một dự án.' };
  const id = taoIdLop(d);
  const l = chuanHoaLop({ ...tho, id }, d.lop.length);
  if (!l) return { duAn: d, loi: 'Lớp không hợp lệ.' };
  return { duAn: { ...d, lop: [...d.lop, l] }, idMoi: id };
}

const khung = (batDau: unknown, ketThuc: unknown) => {
  const a = so(batDau) ? Math.max(0, batDau) : 0;
  return { batDau: a, ketThuc: so(ketThuc) && ketThuc > a ? ketThuc : a + THOI_LUONG_MAC_DINH };
};

/** Áp một lệnh. `thoiLuong` (giây nguồn) để kẹp các mốc cắt; không biết thì truyền Infinity. */
export function apDung(d: DuAn, lenh: Lenh, thoiLuong = Infinity): KetQuaLenh {
  const L = lenh as Lenh & Record<string, unknown>;
  const kep = (t: number) => Math.max(0, Math.min(t, thoiLuong));
  switch (lenh.loai) {
    case 'themChu': {
      const k = (lenh.kieu ?? {}) as Record<string, unknown>;
      const noiDung = typeof lenh.noiDung === 'string' && lenh.noiDung.trim() ? lenh.noiDung : 'Nhập chữ';
      return themLop(d, { x: 0.5, y: 0.82, ...k, loai: 'chu', noiDung, ten: noiDung.slice(0, 40), ...khung(lenh.batDau, lenh.ketThuc) });
    }
    case 'themAnh':
      return themLop(d, { x: 0.86, y: 0.14, rong: 0.16, ...(lenh.kieu ?? {}), loai: 'anh', tep: lenh.tep, tiLe: lenh.tiLe, ten: 'Logo', ...khung(lenh.batDau, lenh.ketThuc) });
    case 'themHinh':
      return themLop(d, { rong: 0.3, cao: 0.2, ...(lenh.thuocTinh ?? {}), loai: 'hinh', kieu: lenh.kieu, ten: TEN_HINH[lenh.kieu] ?? 'Hình', ...khung(lenh.batDau, lenh.ketThuc) });
    case 'themNhan': {
      const ky = typeof lenh.kyTu === 'string' && lenh.kyTu ? lenh.kyTu : NHAN_DAN[0];
      return themLop(d, { x: 0.5, y: 0.4, co: 140, ...(lenh.kieu ?? {}), loai: 'nhan', kyTu: ky, ten: `Nhãn ${ky}`, ...khung(lenh.batDau, lenh.ketThuc) });
    }
    case 'suaLop': {
      const i = d.lop.findIndex((l) => l.id === lenh.id);
      if (i < 0) return { duAn: d, loi: `Không có lớp "${String(lenh.id)}".` };
      const cu = d.lop[i];
      const thayDoi = { ...(typeof lenh.thayDoi === 'object' && lenh.thayDoi ? lenh.thayDoi : {}) } as Record<string, unknown>;
      delete thayDoi.loai;
      delete thayDoi.id;
      // Gộp sâu cho vien/nen (sửa một trường không xoá các trường kia).
      for (const k of ['vien', 'nen'] as const) {
        if (k in cu && typeof thayDoi[k] === 'object' && thayDoi[k]) thayDoi[k] = { ...(cu as unknown as Record<string, object>)[k], ...(thayDoi[k] as object) };
      }
      const l = chuanHoaLop({ ...cu, ...thayDoi, id: cu.id, loai: cu.loai }, i);
      if (!l) return { duAn: d, loi: 'Thay đổi làm lớp không hợp lệ.' };
      const lop = d.lop.slice();
      lop[i] = l;
      return { duAn: { ...d, lop } };
    }
    case 'xoaLop':
      if (!d.lop.some((l) => l.id === lenh.id)) return { duAn: d, loi: `Không có lớp "${String(lenh.id)}".` };
      return { duAn: { ...d, lop: d.lop.filter((l) => l.id !== lenh.id) } };
    case 'nhanBanLop': {
      const cu = d.lop.find((l) => l.id === lenh.id);
      if (!cu) return { duAn: d, loi: `Không có lớp "${String(lenh.id)}".` };
      const dai = cu.ketThuc - cu.batDau;
      const lech = so(lenh.lech) ? lenh.lech : dai;
      return themLop(d, { ...cu, batDau: cu.batDau + lech, ketThuc: cu.ketThuc + lech, ten: `${cu.ten} (bản sao)`.slice(0, 80) });
    }
    case 'doiThuTuLop': {
      const i = d.lop.findIndex((l) => l.id === lenh.id);
      if (i < 0) return { duAn: d, loi: `Không có lớp "${String(lenh.id)}".` };
      const lop = d.lop.slice();
      const [l] = lop.splice(i, 1);
      const j = lenh.huong === 'len' ? Math.min(lop.length, i + 1) : lenh.huong === 'xuong' ? Math.max(0, i - 1) : lenh.huong === 'tren-cung' ? lop.length : 0;
      lop.splice(j, 0, l);
      return { duAn: { ...d, lop } };
    }
    case 'catDauCuoi': {
      let { catDau, catCuoi } = d;
      if (so(lenh.dau)) catDau = kep(lenh.dau);
      if (lenh.cuoi === null) catCuoi = null;
      else if (so(lenh.cuoi)) catCuoi = kep(lenh.cuoi) >= thoiLuong - 0.01 ? null : kep(lenh.cuoi);
      if (catCuoi !== null && catCuoi - catDau < 0.1) return { duAn: d, loi: 'Điểm kết thúc phải sau điểm bắt đầu.' };
      return { duAn: { ...d, catDau, catCuoi } };
    }
    case 'catBoDoan': {
      if (!so(lenh.a) || !so(lenh.b)) return { duAn: d, loi: 'Thiếu mốc a/b.' };
      const a = kep(Math.min(lenh.a, lenh.b));
      const b = kep(Math.max(lenh.a, lenh.b));
      if (b - a < 0.05) return { duAn: d, loi: 'Đoạn cắt quá ngắn.' };
      return { duAn: { ...d, catBo: gopDoan([...d.catBo, { a, b }]) } };
    }
    case 'giuLaiDoan': {
      if (!so(lenh.a) || !so(lenh.b)) return { duAn: d, loi: 'Thiếu mốc a/b.' };
      const a = Math.min(lenh.a, lenh.b);
      const b = Math.max(lenh.a, lenh.b);
      const catBo = d.catBo.flatMap((c) => {
        if (c.b <= a || c.a >= b) return [c];
        const ra = [];
        if (c.a < a) ra.push({ a: c.a, b: a });
        if (c.b > b) ra.push({ a: b, b: c.b });
        return ra;
      }).filter((c) => c.b - c.a >= 0.05);
      return { duAn: { ...d, catBo } };
    }
    case 'tachXoa':
      if (!so(lenh.t)) return { duAn: d, loi: 'Thiếu mốc t.' };
      return apDung(d, lenh.phia === 'truoc' ? { loai: 'catDauCuoi', dau: lenh.t } : { loai: 'catDauCuoi', cuoi: lenh.t }, thoiLuong);
    case 'themDanhDau': {
      if (!so(lenh.t)) return { duAn: d, loi: 'Thiếu mốc t.' };
      if (d.danhDau.length >= 5000) return { duAn: d, loi: 'Quá nhiều mốc.' };
      const t = kep(lenh.t);
      if (d.danhDau.some((x) => Math.abs(x.t - t) < 0.01)) return { duAn: d, loi: 'Đã có mốc ở đây.' };
      return { duAn: chuanHoaDuAn({ ...d, danhDau: [...d.danhDau, { t, loai: lenh.kieu ?? 'tay', ten: lenh.ten ?? '' }] }) };
    }
    case 'xoaDanhDau': {
      if (!so(lenh.t)) return { duAn: d, loi: 'Thiếu mốc t.' };
      const ss = so(lenh.saiSo) ? lenh.saiSo : 0.25;
      let gan = -1;
      d.danhDau.forEach((x, i) => { if (Math.abs(x.t - lenh.t) <= ss && (gan < 0 || Math.abs(x.t - lenh.t) < Math.abs(d.danhDau[gan].t - lenh.t))) gan = i; });
      if (gan < 0) return { duAn: d, loi: 'Không có mốc nào ở gần.' };
      return { duAn: { ...d, danhDau: d.danhDau.filter((_, i) => i !== gan) } };
    }
    case 'themDoanCon': {
      if (!so(lenh.a) || !so(lenh.b)) return { duAn: d, loi: 'Thiếu mốc a/b.' };
      const a = kep(Math.min(lenh.a, lenh.b));
      const b = kep(Math.max(lenh.a, lenh.b));
      if (b - a < 0.1) return { duAn: d, loi: 'Đoạn con quá ngắn.' };
      if (d.doanCon.length >= 500) return { duAn: d, loi: 'Tối đa 500 đoạn con.' };
      const co = new Set(d.doanCon.map((x) => x.id));
      let n = d.doanCon.length + 1;
      while (co.has(`d${n}`)) n += 1;
      const id = `d${n}`;
      const moi = chuanHoaDuAn({ ...d, doanCon: [...d.doanCon, { id, a, b, ten: lenh.ten ?? `Đoạn ${n}`, sao: lenh.sao ?? 0 }] });
      return { duAn: moi, idMoi: id };
    }
    case 'suaDoanCon': {
      const i = d.doanCon.findIndex((x) => x.id === lenh.id);
      if (i < 0) return { duAn: d, loi: `Không có đoạn con "${String(lenh.id)}".` };
      const doanCon = d.doanCon.slice();
      doanCon[i] = { ...doanCon[i], ...pick(L, ['ten', 'sao']) } as typeof doanCon[number];
      return { duAn: chuanHoaDuAn({ ...d, doanCon }) };
    }
    case 'xoaDoanCon':
      if (!d.doanCon.some((x) => x.id === lenh.id)) return { duAn: d, loi: `Không có đoạn con "${String(lenh.id)}".` };
      return { duAn: { ...d, doanCon: d.doanCon.filter((x) => x.id !== lenh.id) } };
    case 'dungDoanCon': {
      const x = d.doanCon.find((y) => y.id === lenh.id);
      if (!x) return { duAn: d, loi: `Không có đoạn con "${String(lenh.id)}".` };
      return { duAn: { ...d, catDau: x.a, catCuoi: x.b >= thoiLuong - 0.01 ? null : x.b, catBo: d.catBo.filter((c) => c.b > x.a && c.a < x.b) } };
    }
    case 'datLaiCat':
      return { duAn: { ...d, catDau: 0, catCuoi: null, catBo: [] } };
    case 'datAmThanh':
      return { duAn: chuanHoaDuAn({ ...d, amThanh: { ...d.amThanh, ...pick(L, ['ranh', 'amLuong']) } }) };
    case 'datPhuDe':
      return { duAn: chuanHoaDuAn({ ...d, phuDe: { ...d.phuDe, ...(typeof lenh.thayDoi === 'object' && lenh.thayDoi ? lenh.thayDoi : {}) } }) };
    case 'datKhung':
      return { duAn: chuanHoaDuAn({ ...d, xuat: { ...d.xuat, ...pick(L, ['khung', 'cachVua', 'reX', 'reY']) } }) };
    case 'datXuat':
      return { duAn: chuanHoaDuAn({ ...d, xuat: { ...d.xuat, ...pick(L, ['chatLuong', 'kemPhuDeMem']) } }) };
    case 'datAnhBia':
      return { duAn: chuanHoaDuAn({ ...d, anhBia: { ...d.anhBia, ...pick(L, ['bat', 't']) } }) };
    default:
      return { duAn: d, loi: `Lệnh lạ: ${String((lenh as { loai?: unknown }).loai)}` };
  }
}

const TEN_HINH: Record<string, string> = { 'chu-nhat': 'Khối màu', tron: 'Hình tròn', khung: 'Khung viền', gach: 'Gạch chân', 'mui-ten': 'Mũi tên' };

function pick(o: Record<string, unknown>, k: string[]): Record<string, unknown> {
  const r: Record<string, unknown> = {};
  for (const x of k) if (o[x] !== undefined) r[x] = o[x];
  return r;
}

// ── Lịch sử (undo/redo) ─────────────────────────────────────────────────────

export interface LichSu {
  hienTai: DuAn;
  truoc: DuAn[];
  sau: DuAn[];
  /** Khoá gộp + mốc của bước gần nhất: kéo thanh trượt / kéo lớp liên tục chỉ thành MỘT bước hoàn tác. */
  gop: { khoa: string; luc: number } | null;
}

export const TRAN_LICH_SU = 200;

export function lichSuMoi(d: DuAn): LichSu {
  return { hienTai: d, truoc: [], sau: [], gop: null };
}

/** Ghi trạng thái mới. Cùng `khoaGop` trong vòng `cuaSoGop` ms ⇒ thay bước cuối thay vì thêm bước. */
export function ghiLichSu(ls: LichSu, moi: DuAn, khoaGop: string | null, luc: number, cuaSoGop = 800): LichSu {
  if (moi === ls.hienTai) return ls;
  const gop = !!khoaGop && !!ls.gop && ls.gop.khoa === khoaGop && luc - ls.gop.luc <= cuaSoGop && ls.truoc.length > 0;
  const truoc = gop ? ls.truoc : [...ls.truoc, ls.hienTai].slice(-TRAN_LICH_SU);
  return { hienTai: moi, truoc, sau: [], gop: khoaGop ? { khoa: khoaGop, luc } : null };
}

export function hoanTac(ls: LichSu): LichSu {
  if (!ls.truoc.length) return ls;
  return { hienTai: ls.truoc[ls.truoc.length - 1], truoc: ls.truoc.slice(0, -1), sau: [ls.hienTai, ...ls.sau], gop: null };
}

export function lamLai(ls: LichSu): LichSu {
  if (!ls.sau.length) return ls;
  return { hienTai: ls.sau[0], truoc: [...ls.truoc, ls.hienTai], sau: ls.sau.slice(1), gop: null };
}

/** Một lệnh trọn vẹn trên lịch sử: áp + ghi. Lệnh lỗi ⇒ lịch sử giữ nguyên. */
export function thucHienLenh(ls: LichSu, lenh: Lenh, thoiLuong: number, khoaGop: string | null, luc: number): { ls: LichSu; kq: KetQuaLenh } {
  const kq = apDung(ls.hienTai, lenh, thoiLuong);
  if (kq.loi) return { ls, kq };
  return { ls: ghiLichSu(ls, kq.duAn, khoaGop, luc), kq };
}
