/**
 * Mẫu dự án theo thể loại: chuỗi lệnh áp một lần (một bước hoàn tác) + việc cần làm thêm trên máy (phụ đề, nhạc
 * kho theo từ khoá, cắt lặng…) do renderer/Trợ lý chạy. Dùng ở màn chào, nút "Áp mẫu" và công cụ `ap_mau_du_an`.
 */
import type { Lenh } from './lenh';

export type MaMauDuAn = 'vlog-doc' | 'reel-ex' | 'tiktok-xu-huong' | 'youtube-intro' | 'bai-giang';

export interface MauDuAn {
  ten: string;
  mo: string;
  lenh: Lenh[];
  /** Nhạc nền: từ khoá tìm trong kho (lofi, sôi động…) + âm lượng. */
  nhac?: { tim: string; amLuong: number };
  /** Chuyển cảnh cho mọi chỗ nối — áp SAU các việc cắt (lúc đầu chỉ có một clip). */
  chuyen?: { kieu: string; dai: number };
  /** Việc chạy thêm sau khi áp (theo thứ tự). */
  viec?: Array<'phu-de-dong' | 'cat-khoang-lang' | 'cat-tu-dem' | 'bat-nhip'>;
}

export const MAU_DU_AN: Record<MaMauDuAn, MauDuAn> = {
  'vlog-doc': {
    ten: 'Vlog dọc 9:16', mo: 'Clip iPhone / Pocket 3 ⇒ Reels, TikTok. Khung dọc, tiêu đề 3 giây đầu, màu phim ấm, nhạc chill.',
    lenh: [
      { loai: 'datKhung', khung: '9:16', cachVua: 'cat' },
      { loai: 'themChu', noiDung: 'Một ngày của mình', batDau: 0, ketThuc: 3, kieu: { co: 92, dam: true, y: 0.2, vien: { bat: true, mau: '#000000', day: 6 }, hoatHinh: { vao: 'truot-len', ra: 'mo', daiVao: 0.5, daiRa: 0.4 } } },
      { loai: 'datMau', thayDoi: { nhietDo: 0.35, tuongPhan: 0.12, hat: 0.25, toiVien: 0.35 } },
      { loai: 'datAmThanh', giamNhacKhiNoi: true, chuanHoa: true },
    ],
    nhac: { tim: 'chill', amLuong: 0.35 },
    chuyen: { kieu: 'mo', dai: 0.4 },
  },
  'reel-ex': {
    ten: 'Reel bài học EX', mo: 'Người nói 9:16: cắt lặng + từ đệm, phụ đề động từng từ, giọng rõ, nhạc học tập tự lùi, −14 LUFS.',
    lenh: [
      { loai: 'datKhung', khung: '9:16', cachVua: 'cat' },
      { loai: 'datAmThanh', lamRoGiong: true, khuNhieu: true, giamNhacKhiNoi: true, chuanHoa: true },
      { loai: 'themChu', noiDung: 'Bài học hôm nay', batDau: 0, ketThuc: 2.5, kieu: { co: 84, dam: true, y: 0.14, mau: '#ffe14d', vien: { bat: true, mau: '#111111', day: 7 }, hoatHinh: { vao: 'nay', ra: 'mo', daiVao: 0.5, daiRa: 0.3 } } },
      { loai: 'datMau', thayDoi: { tuongPhan: 0.1, baoHoa: 0.08, lamMin: 0.25 } },
      { loai: 'datXuat', chatLuong: '1080p', kemPhuDeMem: true },
    ],
    nhac: { tim: 'lofi', amLuong: 0.25 },
    viec: ['cat-tu-dem', 'cat-khoang-lang', 'phu-de-dong'],
  },
  'tiktok-xu-huong': {
    ten: 'TikTok xu hướng (theo nhịp)', mo: 'Khung dọc, chữ móc câu, nhạc sôi động, cắt theo nhịp + punch zoom trên phách mạnh.',
    lenh: [
      { loai: 'datKhung', khung: '9:16', cachVua: 'cat' },
      { loai: 'themChu', noiDung: 'Đợi tới cuối nhé', batDau: 0, ketThuc: 2.5, kieu: { co: 84, dam: true, mau: '#ffe14d', y: 0.18, vien: { bat: true, mau: '#111111', day: 7 }, chuDong: { kieu: 'nay-tu', tu: [], daiTu: 0.15, mauTu: [], nhoe: false } } },
      { loai: 'datHieuUngNhip', thayDoi: { theo: 'downbeat', punch: 0.5, chop: 0.25 } },
      { loai: 'datMau', thayDoi: { baoHoa: 0.25, tuongPhan: 0.18 } },
    ],
    nhac: { tim: 'sôi động', amLuong: 0.6 },
    chuyen: { kieu: 'whip-phai', dai: 0.3 },
    viec: ['bat-nhip'],
  },
  'youtube-intro': {
    ten: 'YouTube intro 16:9', mo: 'Ngang 1080p: tiêu đề lớn 4 giây đầu, thẻ tên, nhạc mở đầu, chuyển cảnh mờ, phụ đề mềm.',
    lenh: [
      { loai: 'datKhung', khung: '16:9', cachVua: 'nen-mo' },
      { loai: 'datXuat', chatLuong: '1080p', kemPhuDeMem: true },
      { loai: 'themChu', noiDung: 'Tiêu đề video', batDau: 0, ketThuc: 4, kieu: { co: 120, dam: true, y: 0.42, phatSang: 0.4, hoatHinh: { vao: 'phong', ra: 'mo', daiVao: 0.6, daiRa: 0.5 } } },
      { loai: 'themChu', noiDung: 'Cường Hoàng · cuongthai.com', batDau: 0.6, ketThuc: 4, kieu: { co: 40, y: 0.58, mau: '#d0d4da', hoatHinh: { vao: 'truot-len', ra: 'mo', daiVao: 0.5, daiRa: 0.5 } } },
      { loai: 'datAmThanh', giamNhacKhiNoi: true, chuanHoa: true },
    ],
    nhac: { tim: 'điện ảnh', amLuong: 0.4 },
    chuyen: { kieu: 'mo', dai: 0.5 },
  },
  'bai-giang': {
    ten: 'Bài giảng EX 16:9', mo: 'YouTube ngang 1080p, thẻ tên người 6 giây đầu, phụ đề mềm, giọng rõ.',
    lenh: [
      { loai: 'datKhung', khung: '16:9', cachVua: 'nen-mo' },
      { loai: 'datXuat', chatLuong: '1080p', kemPhuDeMem: true },
      { loai: 'datAmThanh', lamRoGiong: true, chuanHoa: true },
      { loai: 'themChu', noiDung: 'Cường Hoàng\nBài giảng', batDau: 0, ketThuc: 6, kieu: { co: 44, dam: true, x: 0.2, y: 0.82, canh: 'trai', nen: { bat: true, mau: '#12a9bb', doMo: 0.95, bo: 8 }, bong: false } },
    ],
  },
};

// ── Tệp kho: mẫu dự án / preset motion dạng JSON (loai "mau-du-an" / "preset-motion") ──

const VIEC_HOP_LE = new Set(['phu-de-dong', 'cat-khoang-lang', 'cat-tu-dem', 'bat-nhip']);
const laLenhTho = (x: unknown): x is Lenh => !!x && typeof x === 'object' && typeof (x as { loai?: unknown }).loai === 'string';

/** {phienBan:1, lenh:[…]} ⇒ danh sách lệnh (tối đa 200; lệnh sai kiểu bị bỏ — apDung sẽ từ chối lệnh sai nội dung). */
export function docPresetMotion(j: unknown): Lenh[] | null {
  if (!j || typeof j !== 'object') return null;
  const o = j as Record<string, unknown>;
  if (o.phienBan !== 1 || !Array.isArray(o.lenh)) return null;
  const ds = o.lenh.filter(laLenhTho).slice(0, 200);
  return ds.length ? ds : null;
}

/** Thay tham chiếu "$i" (idMoi của lệnh thứ i trong cùng tệp) ở các trường id / lop / lopId. Không có ⇒ giữ nguyên chuỗi. */
export function thayThamChieu(l: Lenh, idMoi: Array<string | undefined>): Lenh {
  const x = { ...(l as Record<string, unknown>) };
  for (const k of ['id', 'lop', 'lopId']) {
    const v = x[k];
    const m = typeof v === 'string' ? /^\$(\d{1,3})$/.exec(v) : null;
    if (m && idMoi[Number(m[1])]) x[k] = idMoi[Number(m[1])];
  }
  return x as unknown as Lenh;
}

/** Dời các lệnh có batDau/ketThuc (tương đối từ 0) tới giây t0 trên timeline. */
export function dichLenh(ds: Lenh[], t0: number): Lenh[] {
  return ds.map((l) => {
    const x = { ...(l as Record<string, unknown>) };
    if (typeof x.batDau === 'number') x.batDau = x.batDau + t0;
    if (typeof x.ketThuc === 'number') x.ketThuc = x.ketThuc + t0;
    if (x.loai === 'datKhoa' && typeof x.t === 'number') x.t = x.t + t0; // khoá hình tính theo giây dựng
    return x as unknown as Lenh;
  });
}

export function docMauDuAnKho(j: unknown): MauDuAn | null {
  const lenh = docPresetMotion(j);
  if (!lenh) return null;
  const o = j as Record<string, unknown>;
  const s = (v: unknown, md: string) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, 200) : md);
  const nh = o.nhac && typeof o.nhac === 'object' ? o.nhac as Record<string, unknown> : null;
  const ch = o.chuyen && typeof o.chuyen === 'object' ? o.chuyen as Record<string, unknown> : null;
  return {
    ten: s(o.ten, 'Mẫu từ kho'), mo: s(o.mo, ''), lenh,
    ...(nh && typeof nh.tim === 'string' ? { nhac: { tim: nh.tim.slice(0, 60), amLuong: typeof nh.amLuong === 'number' ? Math.min(1, Math.max(0, nh.amLuong)) : 0.3 } } : {}),
    ...(Array.isArray(o.viec) ? { viec: o.viec.filter((v): v is NonNullable<MauDuAn['viec']>[number] => typeof v === 'string' && VIEC_HOP_LE.has(v)) } : {}),
    ...(ch && typeof ch.kieu === 'string' ? { chuyen: { kieu: ch.kieu, dai: typeof ch.dai === 'number' ? ch.dai : 0.4 } } : {}),
  };
}
