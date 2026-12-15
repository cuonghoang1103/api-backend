/**
 * Kho tài nguyên CT Studio (`~/Documents/ct-studio-kho/kho.json`, xem README của kho) — phần thuần, có test.
 *
 * Kho nằm NGOÀI app: mục `duocDongGoiVaoApp: false` (Mixkit) chỉ được đọc từ thư mục kho trên máy, không bao giờ
 * đóng gói vào bản cài. App chỉ đọc kho, không ghi vào đó.
 */

export type LoaiKho =
  | 'chuyen-canh' | 'mau' | 'hieu-ung-am-thanh' | 'nhac-nen' | 'sticker-dong' | 'sticker' | 'khung' | 'lop-phu' | 'font'
  | 'lottie' | 'mo-hinh-3d' | 'preset-motion' | 'mau-du-an' | 'anh-stock';

export const LOAI_KHO: readonly LoaiKho[] = ['chuyen-canh', 'mau', 'hieu-ung-am-thanh', 'nhac-nen', 'sticker-dong', 'sticker', 'khung', 'lop-phu', 'font', 'lottie', 'mo-hinh-3d', 'preset-motion', 'mau-du-an', 'anh-stock'];

/** Đuôi tệp chính bắt buộc của từng loại mới (sai đuôi ⇒ bỏ mục: .lottie zip, .gltf rời… app chưa đọc). */
const DUOI_BAT_BUOC: Partial<Record<LoaiKho, RegExp>> = { lottie: /\.json$/i, 'mo-hinh-3d': /\.glb$/i, 'preset-motion': /\.json$/i, 'mau-du-an': /\.json$/i, 'anh-stock': /\.(jpe?g|png|webp)$/i };

export interface MucKho {
  id: string;
  loai: LoaiKho;
  nhom: string;
  ten: string;
  tenVi: string;
  the: string[];
  /** Đường dẫn tương đối so với thư mục kho (null với chuyển cảnh xfade dựng sẵn). */
  duongDan: string | null;
  xemTruoc?: { anh?: string; dong?: string; canh?: string; code?: string };
  tepKhac?: Record<string, string>;
  nguon: string;
  giayPhep: string;
  yeuCauGhiNguon: boolean;
  cauGhiNguon: string | null;
  duocDongGoiVaoApp: boolean;
  thoiLuong?: number;
  bpm?: number;
  doLonLUFS?: number;
  ffmpeg?: { filter: 'xfade'; transition: string };
  thamSo?: Array<{ ten: string; kieu: string; macDinh: unknown; goiY?: string }>;
  lut?: { ffmpeg: string };
  cheDoHoaTron?: 'overlay' | 'screen' | 'normal';
  lapLai?: boolean;
  hoFont?: string;
  mau?: string;
  /** Lottie: kích thước khung gốc. */
  kich?: { w: number; h: number };
  /** Mô hình 3D có hoạt hoạ (glTF animations). */
  coHoatHinh?: boolean;
}

export interface TrangThaiKho {
  /** Có thư mục kho + kho.json đọc được. */
  coKho: boolean;
  thuMuc: string;
  /** Kho có nhưng chưa đọc được (đang dựng dở, JSON hỏng) — lời nhắn cho người dùng. */
  loi: string | null;
  muc: MucKho[];
}

/** Đường dẫn tương đối an toàn trong kho: không tuyệt đối, không `..`, không ký tự điều khiển. */
export const laDuongKho = (v: unknown): v is string =>
  typeof v === 'string' && v.length > 0 && v.length <= 300 && !v.startsWith('/') && !v.includes('\\') && !/[\u0000-\u001f]/.test(v)
  && v.split('/').every((p) => p !== '' && p !== '.' && p !== '..');

const chuoi = (v: unknown, md = ''): string => (typeof v === 'string' ? v.slice(0, 500) : md);
const soDuong = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);

/**
 * Đọc nội dung kho.json (đã JSON.parse) ⇒ danh sách mục dùng được. Chịu được kho chưa xong: mục thiếu trường/sai kiểu
 * bị bỏ qua từng mục, không làm hỏng cả kho. Ẩn `phu-tro` và font trong `fontBiLoai` (thiếu dấu tiếng Việt).
 */
export function locMucKho(raw: unknown): MucKho[] {
  if (typeof raw !== 'object' || raw === null) return [];
  const o = raw as Record<string, unknown>;
  const biLoai = new Set(
    (Array.isArray(o.fontBiLoai) ? o.fontBiLoai : []).map((f) => (typeof f === 'object' && f ? chuoi((f as Record<string, unknown>).ten) : chuoi(f))).filter(Boolean),
  );
  const ds = Array.isArray(o.muc) ? o.muc : [];
  const ra: MucKho[] = [];
  const daCo = new Set<string>();
  for (const x of ds.slice(0, 20_000)) {
    if (typeof x !== 'object' || x === null) continue;
    const m = x as Record<string, unknown>;
    const loai = m.loai as LoaiKho;
    if (!LOAI_KHO.includes(loai)) continue; // phu-tro và loại lạ
    const id = chuoi(m.id);
    if (!id || daCo.has(id)) continue;
    const duongDan = m.duongDan === null || m.duongDan === undefined ? null : laDuongKho(m.duongDan) ? m.duongDan : undefined;
    if (duongDan === undefined) continue;
    const ff = typeof m.ffmpeg === 'object' && m.ffmpeg ? (m.ffmpeg as Record<string, unknown>) : null;
    if (duongDan === null && !(ff && typeof ff.transition === 'string')) continue; // không tệp, không filter ⇒ vô dụng
    const duoi = DUOI_BAT_BUOC[loai];
    if (duoi && !(duongDan && duoi.test(duongDan))) continue;
    const kich = typeof m.kich === 'object' && m.kich ? (m.kich as Record<string, unknown>) : null;
    const hoFont = chuoi(m.hoFont) || undefined;
    if (loai === 'font' && ((hoFont && biLoai.has(hoFont)) || [...biLoai].some((b) => chuoi(m.ten).startsWith(b)))) continue;
    const xt = typeof m.xemTruoc === 'object' && m.xemTruoc ? (m.xemTruoc as Record<string, unknown>) : {};
    const xemTruoc = Object.fromEntries(['anh', 'dong', 'canh', 'code'].filter((k) => laDuongKho(xt[k])).map((k) => [k, xt[k] as string]));
    const tk = typeof m.tepKhac === 'object' && m.tepKhac ? (m.tepKhac as Record<string, unknown>) : {};
    const tepKhac = Object.fromEntries(Object.entries(tk).filter(([, v]) => laDuongKho(v)) as Array<[string, string]>);
    const lut = typeof m.lut === 'object' && m.lut && typeof (m.lut as Record<string, unknown>).ffmpeg === 'string' ? { ffmpeg: (m.lut as Record<string, string>).ffmpeg } : undefined;
    daCo.add(id);
    ra.push({
      id, loai,
      nhom: chuoi(m.nhom, 'khác'),
      ten: chuoi(m.ten, id),
      tenVi: chuoi(m.tenVi) || chuoi(m.ten, id),
      the: Array.isArray(m.the) ? m.the.filter((t): t is string => typeof t === 'string').slice(0, 30) : [],
      duongDan,
      ...(Object.keys(xemTruoc).length ? { xemTruoc } : {}),
      ...(Object.keys(tepKhac).length ? { tepKhac } : {}),
      nguon: chuoi(m.nguon),
      giayPhep: chuoi(m.giayPhep),
      yeuCauGhiNguon: m.yeuCauGhiNguon === true,
      cauGhiNguon: typeof m.cauGhiNguon === 'string' && m.cauGhiNguon.trim() ? m.cauGhiNguon.trim().slice(0, 1000) : null,
      duocDongGoiVaoApp: m.duocDongGoiVaoApp === true,
      thoiLuong: soDuong(m.thoiLuong),
      bpm: soDuong(m.bpm),
      doLonLUFS: soDuong(m.doLonLUFS),
      ...(ff && typeof ff.transition === 'string' ? { ffmpeg: { filter: 'xfade' as const, transition: ff.transition } } : {}),
      ...(Array.isArray(m.thamSo) ? { thamSo: m.thamSo.filter((t) => typeof t === 'object' && t) as MucKho['thamSo'] } : {}),
      ...(lut ? { lut } : {}),
      ...(['overlay', 'screen', 'normal'].includes(m.cheDoHoaTron as string) ? { cheDoHoaTron: m.cheDoHoaTron as MucKho['cheDoHoaTron'] } : {}),
      ...(typeof m.lapLai === 'boolean' ? { lapLai: m.lapLai } : {}),
      ...(hoFont ? { hoFont } : {}),
      ...(typeof m.mau === 'string' ? { mau: m.mau } : {}),
      ...(kich && soDuong(kich.w) && soDuong(kich.h) ? { kich: { w: kich.w as number, h: kich.h as number } } : {}),
      ...(typeof m.coHoatHinh === 'boolean' ? { coHoatHinh: m.coHoatHinh } : {}),
    });
  }
  return ra;
}

/** Tệp ảnh dùng làm lớp phủ cho sticker/khung: ưu tiên PNG, rồi WebP (động), rồi tệp chính (SVG). */
export function tepAnhCua(m: MucKho): string | null {
  return m.tepKhac?.png ?? m.tepKhac?.webp ?? m.duongDan;
}

/** Ảnh xem trước nhỏ trong lưới kho. */
export function anhXemCua(m: MucKho): string | null {
  if (m.xemTruoc?.anh) return m.xemTruoc.anh;
  if (m.xemTruoc?.canh) return m.xemTruoc.canh;
  if (m.loai === 'sticker' || m.loai === 'sticker-dong' || m.loai === 'khung' || m.loai === 'anh-stock') return tepAnhCua(m);
  return null;
}

/** Tìm theo tên Việt/tên gốc/thẻ, bỏ dấu, mọi từ phải khớp. */
export const boDau = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
export function timKho(ds: MucKho[], q: string): MucKho[] {
  const tu = boDau(q).split(/\s+/).filter(Boolean);
  if (!tu.length) return ds;
  return ds.filter((m) => {
    const h = boDau(`${m.tenVi} ${m.ten} ${m.nhom} ${m.the.join(' ')}`);
    return tu.every((t) => h.includes(t));
  });
}

/**
 * Lời ghi nguồn cho bản xuất: gom `cauGhiNguon` của các mục đã dùng có `yeuCauGhiNguon`, mỗi câu một dòng, không lặp
 * (Kevin MacLeod mỗi bài đã có câu riêng nên tự thành khối riêng). Trả '' nếu không cần ghi gì.
 */
export function gomGhiNguon(ds: MucKho[], idDaDung: Iterable<string>): string {
  const theoId = new Map(ds.map((m) => [m.id, m]));
  const dong: string[] = [];
  for (const id of new Set(idDaDung)) {
    const m = theoId.get(id);
    if (!m?.yeuCauGhiNguon || !m.cauGhiNguon) continue;
    if (!dong.includes(m.cauGhiNguon)) dong.push(m.cauGhiNguon);
  }
  return dong.length ? `Tài nguyên sử dụng trong video:\n${dong.map((d) => `• ${d}`).join('\n')}\n` : '';
}

/** Mức to chuẩn của âm thanh kho trước khi áp âm lượng người dùng (README kho: khoảng −16 LUFS). */
export const LUFS_CHUAN = -16;

/** Hệ số (tuyến tính) đưa một tệp có độ to `lufs` về mức chuẩn; không biết ⇒ 1. Giới hạn ±20 dB. */
export function heSoChuanHoa(lufs: number | null | undefined, mucTieu = LUFS_CHUAN): number {
  if (typeof lufs !== 'number' || !Number.isFinite(lufs)) return 1;
  const db = Math.max(-20, Math.min(20, mucTieu - lufs));
  return Math.pow(10, db / 20);
}
