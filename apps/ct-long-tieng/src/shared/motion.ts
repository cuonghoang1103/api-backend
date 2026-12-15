/**
 * Bộ MẪU MOTION dựng sẵn: lower third, intro, outro, đếm số, gạch đầu dòng hiện dần. THUẦN — mỗi mẫu trả một nhóm
 * lớp thô (chữ + hình, có sẵn hiệu ứng vào/ra, chữ động, khung hoá, đếm số) để lệnh `themMotion` đưa qua
 * `chuanHoaLop`. Sau khi chèn, từng lớp sửa tiếp như lớp thường (đổi chữ, màu, vị trí…).
 *
 * Bố cục tính theo tỉ lệ khung R = rộng/cao: `fx`/`fy` đổi "px ở khung cạnh ngắn 1080" sang toạ độ chuẩn 0..1, nên
 * cùng một mẫu đứng đúng ở 16:9, 9:16 và 1:1.
 */

import { MA_THU_VIEN, taoMauThuVien, type BrandMotion } from './thuVienMotion';

export type MauMotion = 'lower-third' | 'intro' | 'outro' | 'dem-so' | 'gach-dau-dong';
export const MAU_MOTION: MauMotion[] = ['lower-third', 'intro', 'outro', 'dem-so', 'gach-dau-dong'];
/** Mọi mã mẫu `themMotion` nhận: 5 mẫu gốc + 24 mẫu thư viện creator (K4, `thuVienMotion.ts`). */
export const MOI_MA_MOTION: string[] = [...MAU_MOTION, ...MA_THU_VIEN];
export const laMaMotion = (v: unknown): boolean => typeof v === 'string' && MOI_MA_MOTION.includes(v);
export const TEN_MOTION: Record<MauMotion, { ten: string; moTa: string; chu: string[] }> = {
  'lower-third': { ten: 'Lower third', moTa: 'Bảng tên góc dưới: tên + chức danh', chu: ['Hoàng Nghĩa Cường', 'Lập trình viên'] },
  intro: { ten: 'Intro', moTa: 'Tiêu đề mở đầu hiện từng từ + dòng phụ', chu: ['Tiêu đề video', 'Dòng giới thiệu ngắn'] },
  outro: { ten: 'Outro', moTa: 'Lời chào kết + nút kêu gọi', chu: ['Cảm ơn bạn đã xem', 'Đăng ký kênh', 'Hẹn gặp ở video sau'] },
  'dem-so': { ten: 'Đếm số', moTa: 'Số chạy từ A tới B + nhãn', chu: ['người theo dõi'] },
  'gach-dau-dong': { ten: 'Gạch đầu dòng', moTa: 'Các ý hiện dần từng dòng', chu: ['Ý thứ nhất', 'Ý thứ hai', 'Ý thứ ba'] },
};

export interface ThamSoMotion {
  /** Mẫu gốc (`MauMotion`) hoặc mã mẫu thư viện K4 (`td-dap-tu`, `lt-kinh-mo`, `co-khoanh`…). */
  mau: MauMotion | (string & {});
  batDau: number;
  ketThuc?: number;
  /** Các dòng chữ của mẫu (thiếu = chữ mẫu). Gạch đầu dòng: mỗi phần tử một ý (tối đa 8). */
  chu?: string[];
  /** Màu nhấn. */
  mau1?: string;
  /** Màu nền / tấm lót. */
  mau2?: string;
  /** Đếm số. */
  tu?: number;
  den?: number;
  truoc?: string;
  sau?: string;
  /** Intro: tiêu đề là chữ 3D bay vào (three.js) thay cho chữ hiện từng từ. */
  baChieu?: boolean;
  /** Mẫu thư viện K4: màu + font của brand kit, điểm cần chỉ của callout (toạ độ khung 0..1). */
  brand?: BrandMotion;
  diem?: [number, number];
}

type LopTho = Record<string, unknown>;
const laMau = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Chữ sáng hay tối thì đọc được trên nền `hex`. */
export function mauChuTren(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const sang = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return sang > 0.62 ? '#0b1220' : '#ffffff';
}

/** Nhóm lớp thô của một mẫu trong khung tỉ lệ R (rộng/cao). Thứ tự = thứ tự vẽ (dưới → trên). */
export function taoMotion(ts: ThamSoMotion, R: number): LopTho[] {
  if (!(MAU_MOTION as string[]).includes(ts.mau)) return taoMauThuVien(ts.mau, ts, R);
  const r = so(R) && R > 0.2 && R < 5 ? R : 16 / 9;
  const fx = (px: number) => (px * Math.min(r, 1)) / (1080 * r);
  const fy = (px: number) => (px * Math.min(r, 1)) / 1080;
  const m1 = laMau(ts.mau1) ? ts.mau1 : '#22d3e6';
  const m2 = laMau(ts.mau2) ? ts.mau2 : '#0b1220';
  const mauSan = TEN_MOTION[ts.mau as MauMotion].chu;
  const dsChu = (Array.isArray(ts.chu) ? ts.chu : []).filter((x): x is string => typeof x === 'string').map((x) => x.trim().slice(0, 200));
  const chu = (i: number) => dsChu[i] || (dsChu.length ? '' : mauSan[i] ?? '');
  const a = so(ts.batDau) ? Math.max(0, ts.batDau) : 0;
  const ket = (md: number) => (so(ts.ketThuc) && ts.ketThuc > a + 0.5 ? ts.ketThuc : a + md);
  const ra = { ra: 'mo', daiRa: 0.4 };
  const nen = (b: number, doMo: number): LopTho => ({
    loai: 'hinh', kieu: 'chu-nhat', ten: 'Nền mờ', x: 0.5, y: 0.5, rong: 1.02, cao: 1.02, mau: m2, doMoNen: doMo, day: 0, bo: 0, batDau: a, ketThuc: b,
    hoatHinh: { vao: 'mo', daiVao: 0.4, ...ra },
  });
  const chuCoBan = { loai: 'chu', font: 'Be Vietnam Pro', dam: true, bong: true, mau: '#ffffff' };

  switch (ts.mau) {
    case 'lower-third': {
      const b = ket(5);
      // Khung DỌC: cỡ chữ đo theo cạnh ngắn (rộng 1080) nên bảng tên trông bé trên màn hình cao ⇒ phóng 1,4 lần
      // (chữ, tấm lót, lề) — vẫn vừa vùng an toàn TikTok/Reels với tên + chức danh thường gặp.
      const k = r < 1 ? 1.4 : 1;
      const le = 80 * k;
      const y = r < 1 ? 0.72 : 0.8;
      const ten = chu(0) || mauSan[0];
      const phu = chu(1);
      const coTen = Math.round(58 * k);
      const coPhu = Math.round(34 * k);
      // Bề rộng tấm lót ƯỚC theo số ký tự (chỉ ảnh hưởng mép phải của tấm; chữ thì neo mép trái nên luôn thẳng).
      const rongPx = Math.max(ten.length * coTen * 0.56, phu.length * coPhu * 0.54) + (34 + 56) * k;
      const cao = (phu ? 140 : 100) * k;
      return [
        { loai: 'hinh', kieu: 'chu-nhat', ten: 'Lower third · tấm lót', x: fx(le + rongPx / 2), y, rong: fx(rongPx), cao: fy(cao), mau: m2, doMoNen: 0.82, day: 0, bo: 10, batDau: a, ketThuc: b, hoatHinh: { vao: 'truot-phai', daiVao: 0.45, ...ra } },
        { loai: 'hinh', kieu: 'chu-nhat', ten: 'Lower third · vạch', x: fx(le + 5 * k), y, rong: fx(10 * k), cao: fy(cao), mau: m1, doMoNen: 1, day: 0, bo: 4, batDau: a, ketThuc: b, hoatHinh: { vao: 'truot-xuong', daiVao: 0.4, ...ra } },
        { ...chuCoBan, ten: `Lower third · ${ten.slice(0, 24)}`, noiDung: ten, neo: 'trai', x: fx(le + 34 * k), y: phu ? y - fy(26 * k) : y, co: coTen, bong: false, batDau: a + 0.12, ketThuc: b, hoatHinh: { vao: 'truot-phai', daiVao: 0.45, ...ra } },
        ...(phu ? [{ ...chuCoBan, ten: `Lower third · ${phu.slice(0, 24)}`, noiDung: phu, neo: 'trai', x: fx(le + 34 * k), y: y + fy(34 * k), co: coPhu, dam: false, bong: false, mau: m1, batDau: a + 0.28, ketThuc: b, hoatHinh: { vao: 'truot-phai', daiVao: 0.45, ...ra } }] : []),
      ];
    }
    case 'intro': {
      const b = ket(4);
      const tieuDe = chu(0) || mauSan[0];
      const phu = chu(1);
      const co = Math.max(56, Math.min(120, Math.round((r < 1 ? 900 : 1500) / Math.max(6, tieuDe.length) / 0.56)));
      return [
        nen(b, 0.55),
        ts.baChieu
          ? { ...chuCoBan, ten: `Intro · ${tieuDe.slice(0, 24)}`, noiDung: tieuDe, x: 0.5, y: 0.45, co, mau: m1, bong: false, batDau: a, ketThuc: b, baChieu: { day: 0.5, chatLieu: 'kim-loai', dong: 'bay-vao', tocDo: 1, nghiengX: 0, nghiengY: 0 }, hoatHinh: { vao: 'khong', daiVao: 0.4, ...ra } }
          : { ...chuCoBan, ten: `Intro · ${tieuDe.slice(0, 24)}`, noiDung: tieuDe, x: 0.5, y: 0.45, co, batDau: a + 0.1, ketThuc: b, chuDong: { kieu: 'tung-tu', tu: [], daiTu: 0.4, mauTu: [], nhoe: true }, hoatHinh: { vao: 'khong', daiVao: 0.4, ...ra } },
        { loai: 'hinh', kieu: 'gach', ten: 'Intro · gạch', x: 0.5, y: 0.45 + fy(co * 0.85), rong: fx(260), mau: m1, day: 8, batDau: a + 0.3, ketThuc: b, khoa: [{ t: 0, x: 0.5, y: 0.45 + fy(co * 0.85), tiLe: 0.02, xoay: 0, doMo: 1, em: 'ra' }, { t: 0.7, x: 0.5, y: 0.45 + fy(co * 0.85), tiLe: 1, xoay: 0, doMo: 1, em: 'ra' }], hoatHinh: { vao: 'khong', daiVao: 0.4, ...ra } },
        ...(phu ? [{ ...chuCoBan, ten: `Intro · ${phu.slice(0, 24)}`, noiDung: phu, x: 0.5, y: 0.45 + fy(co * 0.85 + 62), co: 42, dam: false, batDau: a + 0.8, ketThuc: b, hoatHinh: { vao: 'truot-len', daiVao: 0.5, ...ra } }] : []),
      ];
    }
    case 'outro': {
      const b = ket(5);
      const loi = chu(0) || mauSan[0];
      const nut = chu(1);
      const cuoi = chu(2);
      const co = Math.max(52, Math.min(92, Math.round((r < 1 ? 900 : 1400) / Math.max(6, loi.length) / 0.56)));
      return [
        nen(b, 0.62),
        { ...chuCoBan, ten: `Outro · ${loi.slice(0, 24)}`, noiDung: loi, x: 0.5, y: 0.38, co, batDau: a + 0.1, ketThuc: b, hoatHinh: { vao: 'phong', daiVao: 0.5, ...ra } },
        ...(nut ? [{ ...chuCoBan, ten: `Outro · nút ${nut.slice(0, 20)}`, noiDung: nut, x: 0.5, y: 0.38 + fy(co * 0.9 + 80), co: 50, bong: false, mau: mauChuTren(m1), nen: { bat: true, mau: m1, doMo: 1, bo: 60 }, batDau: a + 0.6, ketThuc: b, hoatHinh: { vao: 'nay', daiVao: 0.6, ...ra } }] : []),
        ...(cuoi ? [{ ...chuCoBan, ten: `Outro · ${cuoi.slice(0, 24)}`, noiDung: cuoi, x: 0.5, y: 0.38 + fy(co * 0.9 + 218), co: 34, dam: false, batDau: a + 1.1, ketThuc: b, hoatHinh: { vao: 'mo', daiVao: 0.6, ...ra } }] : []),
      ];
    }
    case 'dem-so': {
      const b = ket(4);
      const nhan = chu(0);
      const den = so(ts.den) ? ts.den : 1000;
      const tu = so(ts.tu) ? ts.tu : 0;
      const thapPhan = Number.isInteger(den) && Number.isInteger(tu) ? 0 : 1;
      return [
        { ...chuCoBan, ten: 'Đếm số', noiDung: '0', x: 0.5, y: 0.45, co: r < 1 ? 170 : 200, mau: m1, batDau: a, ketThuc: b, demSo: { tu, den, thapPhan, truoc: typeof ts.truoc === 'string' ? ts.truoc : '', sau: typeof ts.sau === 'string' ? ts.sau : '', dai: Math.min(2.5, (b - a) * 0.7), nhom: true }, hoatHinh: { vao: 'phong', daiVao: 0.4, ...ra } },
        ...(nhan ? [{ ...chuCoBan, ten: `Đếm số · ${nhan.slice(0, 24)}`, noiDung: nhan, x: 0.5, y: 0.45 + fy(170), co: 46, dam: false, batDau: a + 0.3, ketThuc: b, hoatHinh: { vao: 'truot-len', daiVao: 0.5, ...ra } }] : []),
      ];
    }
    default: {
      const y = (dsChu.length ? dsChu : mauSan).filter(Boolean).slice(0, 8);
      const cach = 0.7;
      const b = ket(y.length * cach + 3);
      const le = r < 1 ? 90 : 200;
      const buoc = 100;
      const y0 = 0.5 - fy(((y.length - 1) * buoc) / 2);
      return y.flatMap((dong, i): LopTho[] => {
        const bd = Math.min(b - 0.6, a + i * cach);
        const yy = y0 + fy(i * buoc);
        return [
          { loai: 'hinh', kieu: 'tron', ten: `Ý ${i + 1} · chấm`, x: fx(le), y: yy, rong: fx(24), cao: fy(24), mau: m1, doMoNen: 1, day: 0, batDau: bd, ketThuc: b, hoatHinh: { vao: 'nay', daiVao: 0.4, ...ra } },
          { ...chuCoBan, ten: `Ý ${i + 1} · ${dong.slice(0, 24)}`, noiDung: dong, neo: 'trai', x: fx(le + 44), y: yy, co: 54, batDau: bd, ketThuc: b, hoatHinh: { vao: 'truot-phai', daiVao: 0.45, ...ra } },
        ];
      });
    }
  }
}
