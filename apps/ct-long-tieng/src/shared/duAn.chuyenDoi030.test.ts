/**
 * CHUYỂN ĐỔI DỮ LIỆU 0.3.0 → HEAD: dự án người dùng tạo bằng bản 0.3.0 phải mở được, không mất gì.
 *
 * Fixture `__fixtures__/du-an-0.3.0/*.du-an.json` sinh bằng CHÍNH mã 0.3.0 (commit 996482a11) — `duAnMoi` + `apDung` của
 * lenh.ts 0.3.0, lưu bằng `luuDuAn` 0.3.0 — qua `scripts/chuyen-doi-030/sinh.test.ts` (cách chạy: README.md cạnh tệp đó).
 * `app-dong-goi-*.du-an.json` = tệp do BẢN ĐÓNG GÓI 0.3.0 lưu thật (lái bằng CDP, 15/12). `*.lenh.json` = chuỗi lệnh đã áp; `*.xuat-0.3.0.json` = đối số ffmpeg bản 0.3.0 dựng (so ở main/xuatChuyenDoi030.test.ts).
 *
 * Thay đổi CÓ CHỦ Ý giữa 0.3.0 và 0.3.1 trên dữ liệu dự án: KHÔNG có — `chuanHoaDuAn` của HEAD giữ nguyên mọi khoá/giá trị
 * của cả sáu fixture (kể cả số lẻ), không thêm khoá nào. Trường mới của 0.3.1 (vungMatNa, net, diemToc/cuaSo/tiengToc/nguoc/
 * dongBang, danLai, kfTuDong, amThanh.ducking, danhDau[].hu, hieuUngNhip.nhoe…) đều TUỲ CHỌN: thiếu = hành vi 0.3.0.
 * Nới trần (chỉ rộng ra, không kẹp giá trị cũ): lop.rong / lop.cao (hình) 2 → 4 (K4b).
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { chuanHoaDuAn, type DuAn } from './duAn';
import { apDung, type Lenh } from './lenh';
import { laDuckingCu030 } from './lenhAmTuDong';
import { dbTaiKf, kfHieuLuc } from './mixer';

const TM = path.join(__dirname, '__fixtures__/du-an-0.3.0');
const FIXTURE = fs.readdirSync(TM).filter((f) => f.endsWith('.du-an.json')).map((f) => f.replace('.du-an.json', '')).sort();
const doc = (ten: string): Record<string, unknown> => JSON.parse(fs.readFileSync(path.join(TM, `${ten}.du-an.json`), 'utf8'));
const json = <T>(x: T): T => JSON.parse(JSON.stringify(x));

/** Mọi khoá / giá trị của `cu` còn nguyên trong `moi` (đệ quy). Trả danh sách lệch "đường: cũ → mới". */
function lech(cu: unknown, moi: unknown, p = '', ra: string[] = []): string[] {
  if (typeof cu === 'number' && typeof moi === 'number') { if (Math.abs(cu - moi) > 1e-9) ra.push(`${p}: ${cu} → ${moi}`); return ra; }
  if (cu === null || typeof cu !== 'object') { if (cu !== moi) ra.push(`${p}: ${JSON.stringify(cu)} → ${JSON.stringify(moi)}`); return ra; }
  if (moi === null || typeof moi !== 'object') { ra.push(`${p}: ${JSON.stringify(cu).slice(0, 80)} → ${JSON.stringify(moi)}`); return ra; }
  if (Array.isArray(cu) && (!Array.isArray(moi) || cu.length !== moi.length)) ra.push(`${p}: mảng ${cu.length} phần tử → ${Array.isArray(moi) ? moi.length : typeof moi}`);
  for (const k of Object.keys(cu)) lech((cu as Record<string, unknown>)[k], (moi as Record<string, unknown>)[k], `${p}.${k}`, ra);
  return ra;
}
/** Khoá có ở `moi` mà `cu` không có (chuẩn hoá tự THÊM gì vào dự án cũ). */
function khoaThem(cu: unknown, moi: unknown, p = '', ra: string[] = []): string[] {
  if (!cu || !moi || typeof cu !== 'object' || typeof moi !== 'object') return ra;
  for (const k of Object.keys(moi)) {
    if (!(k in (cu as object))) ra.push(`${p}.${k}`);
    else khoaThem((cu as Record<string, unknown>)[k], (moi as Record<string, unknown>)[k], `${p}.${k}`, ra);
  }
  return ra;
}

function ap(d: DuAn, l: Record<string, unknown>): DuAn {
  const kq = apDung(d, l as unknown as Lenh, 3600);
  expect(kq.loi, `${String(l.loai)}: ${kq.loi}`).toBeUndefined();
  return kq.duAn;
}

it('có đủ sáu fixture 0.3.0 (4 sinh từ mã + 2 lưu bởi bản ĐÓNG GÓI 0.3.0 khi thử đầu-cuối)', () => {
  expect(FIXTURE).toEqual(['app-dong-goi-bai-ex', 'app-dong-goi-reel-doc', 'don-gian-khong-tinh-nang-moi', 'ex-day-du', 'moi-tao-trong', 'reel-multicam-doc']);
});

describe.each(FIXTURE)('dự án 0.3.0 "%s" mở ở HEAD', (ten) => {
  const goc = doc(ten);

  it('chuanHoaDuAn không ném, không làm rơi / đổi khoá hay giá trị nào, không tự thêm khoá', () => {
    const moi = json(chuanHoaDuAn(structuredClone(goc)));
    expect(lech(goc, moi)).toEqual([]);
    expect(khoaThem(goc, moi)).toEqual([]);
  });

  it('chuẩn hoá hai lần = một lần (ổn định — mở/lưu lặp lại không trôi)', () => {
    const mot = json(chuanHoaDuAn(structuredClone(goc)));
    expect(json(chuanHoaDuAn(structuredClone(mot)))).toEqual(mot);
  });
});

describe('lệnh MỚI của 0.3.1 chạy được trên dự án 0.3.0 (không mất phần cũ)', () => {
  const d0 = (): DuAn => chuanHoaDuAn(doc('ex-day-du'));

  it('velocityNhip (K2) — tách theo phách; lớp / âm / video phủ còn đủ (chỉ dời giờ theo clip đổi tốc độ — có chủ ý)', () => {
    const d = d0();
    const r = ap(d, { loai: 'velocityNhip', manh: 'vua' });
    expect(r.chuoi.length).toBeGreaterThan(d.chuoi.length);
    expect(r.chuoi.some((c) => c.diemToc?.length)).toBe(true);
    // velocity THAY đường cong tốc độ cũ (clip "hero" 1,5×) ⇒ độ dài clip đó đổi ⇒ mục phía sau dời theo (ripple) — đúng ý lệnh.
    expect(r.lop.map((l) => l.id)).toEqual(d.lop.map((l) => l.id));
    expect(r.lop.map((l) => (l.loai === 'chu' ? l.noiDung : l.loai))).toEqual(d.lop.map((l) => (l.loai === 'chu' ? l.noiDung : l.loai)));
    expect(r.amPhu.map((a) => a.id)).toEqual(d.amPhu.map((a) => a.id));
    expect(r.videoPhu.map((v) => v.id)).toEqual(d.videoPhu.map((v) => v.id));
    expect(json(r.mau)).toEqual(json(d.mau));
    expect(json(r.amThanh)).toEqual(json(d.amThanh));
  });

  it('hieuUngTai / datNhoe (K2) ghi trường mới, mốc cũ còn', () => {
    const d = d0();
    const r = ap(ap(d, { loai: 'hieuUngTai', t: 3, kieu: 'punch', manh: 0.8 }), { loai: 'datNhoe', manh: 0.5 });
    expect(r.danhDau.find((x) => Math.abs(x.t - 3) < 1e-6)?.hu?.kieu).toBe('punch');
    expect(r.hieuUngNhip.nhoe).toBe(0.5);
    expect(lech(json(d.danhDau.map(({ hu: _h, ...x }) => x)), json(r.danhDau.map(({ hu: _h, ...x }) => x)))).toEqual([]);
  });

  it('datNet (K3) + themMatNa (J3) + tocDo / dongBang (J7) trên clip của dự án cũ', () => {
    const d = d0();
    const id = d.chuoi[0].id;
    let r = ap(d, { loai: 'datNet', id, khuNhieu: 0.3, lamNet: 0.4 });
    expect(r.chuoi[0].net).toBeTruthy();
    r = ap(r, { loai: 'themMatNa', doiTuong: id, hinh: { kieu: 'elip', x: 0.5, y: 0.4, rong: 0.2, cao: 0.25 }, hieuUng: { kieu: 'mo', manh: 0.6 } });
    expect(r.chuoi[0].vungMatNa?.length).toBe(1);
    r = ap(r, { loai: 'tocDo', id: d.chuoi[4].id, preset: 'montage' });
    expect(r.chuoi.find((c) => c.id === d.chuoi[4].id)).toBeTruthy();
    // phần 0.3.0 của clip đầu (kfAm, look) vẫn còn
    expect(json(r.chuoi[0].kfAm)).toEqual(json(d.chuoi[0].kfAm));
    expect(json(r.chuoi[0].look)).toEqual(json(d.chuoi[0].look));
  });

  it('datKhung 16:9 → 9:16 (K4 dàn lại khung) — không lớp nào của dự án cũ bị xoá, nội dung chữ giữ nguyên', () => {
    const d = d0();
    const r = ap(d, { loai: 'datKhung', khung: '9:16' });
    expect(r.xuat.khung).toBe('9:16');
    expect(r.lop.map((l) => l.id)).toEqual(d.lop.map((l) => l.id));
    expect(r.lop.map((l) => (l.loai === 'chu' ? l.noiDung : l.loai))).toEqual(d.lop.map((l) => (l.loai === 'chu' ? l.noiDung : l.loai)));
  });
});

/**
 * LỖI tìm được (CHEO/CHUYEN 15/12): 0.3.0 `duckingNhac` ghi đường ducking vào `kfAm` của nhạc; 0.3.1 dời đường ducking sang
 * `kfTuDong` và coi `kfAm` là keyframe TAY ⇒ chạy lại ducking trên dự án 0.3.0 hạ nhạc HAI lần (−20 dB), tắt ducking còn
 * −10 dB + sidechain bật lại. Nay `laDuckingCu030` nhận dấu vết 0.3.0 và lần chạy lại / tắt thay đường cũ (như 0.3.0 làm).
 */
describe('ducking keyframe của 0.3.0 (kfAm nhạc) gặp duckingNhac của 0.3.1', () => {
  const d0 = (): DuAn => chuanHoaDuAn(doc('ex-day-du'));
  const LOI = [[2, 8], [12, 20], [26, 33]];

  it('fixture đúng là ducking 0.3.0: kfAm trên nhạc, giamNhacKhiNoi tắt, chưa có amThanh.ducking', () => {
    const d = d0();
    expect(d.amPhu[0].kfAm?.length).toBeGreaterThan(4);
    expect(d.amThanh.giamNhacKhiNoi).toBe(false);
    expect(d.amThanh.ducking).toBeUndefined();
    expect(laDuckingCu030(d)).toBe(true);
    expect(dbTaiKf(kfHieuLuc(d.amPhu[0]), 5)).toBe(-10);
  });

  it('dự án do bản ĐÓNG GÓI 0.3.0 lưu: bài EX đã ducking ⇒ nhận ra; reel (keyframe tay, sidechain bật) ⇒ không', () => {
    expect(laDuckingCu030(chuanHoaDuAn(doc('app-dong-goi-bai-ex')))).toBe(true);
    expect(laDuckingCu030(chuanHoaDuAn(doc('app-dong-goi-reel-doc')))).toBe(false);
  });

  it('mở ra KHÔNG tự đổi gì (vẫn −10 dB ở chỗ có lời — bản xuất y như 0.3.0)', () => {
    expect(json(d0().amPhu)).toEqual(json(doc('ex-day-du').amPhu));
  });

  it('chạy lại duckingNhac ⇒ hạ đúng MỘT lần (không −20 dB); keyframe tay của SFX giữ nguyên', () => {
    const d = d0();
    const r = ap(d, { loai: 'duckingNhac', loi: LOI, muc: -10 });
    expect(r.amPhu[0].kfAm).toBeUndefined();
    expect(r.amPhu[0].kfTuDong?.length).toBeGreaterThan(4);
    expect(dbTaiKf(kfHieuLuc(r.amPhu[0]), 5)).toBe(-10);
    expect(json(r.amPhu[1].kfAm)).toEqual(json(d.amPhu[1].kfAm));
    expect(laDuckingCu030(r)).toBe(false);
    // lần chạy lại thứ hai (dự án nay đã là dạng 0.3.1) cũng vẫn một lần
    expect(dbTaiKf(kfHieuLuc(ap(r, { loai: 'duckingNhac', loi: LOI, muc: -10 }).amPhu[0]), 5)).toBe(-10);
  });

  it('tắt ducking ⇒ nhạc về 0 dB + sidechain bật lại (không còn đường 0.3.0 sót lại)', () => {
    const r = ap(d0(), { loai: 'duckingNhac', tat: true });
    expect(r.amPhu[0].kfAm).toBeUndefined();
    expect(dbTaiKf(kfHieuLuc(r.amPhu[0]), 5)).toBe(0);
    expect(r.amThanh.giamNhacKhiNoi).toBe(true);
  });

  it('KHÔNG đụng keyframe tay thật: mức lẻ, hoặc dự án còn bật "nhạc lùi khi nói"', () => {
    const d = d0();
    const tay = { ...d, amPhu: d.amPhu.map((a, i) => (i === 0 ? { ...a, kfAm: [[0, 0], [3, -7.3], [6, -2.1], [9, -5], [12, 0]] as Array<[number, number]> } : a)) };
    expect(laDuckingCu030(tay)).toBe(false);
    expect(json(ap(tay, { loai: 'duckingNhac', loi: LOI }).amPhu[0].kfAm)).toEqual(json(tay.amPhu[0].kfAm));
    const batSidechain = { ...d, amThanh: { ...d.amThanh, giamNhacKhiNoi: true } };
    expect(laDuckingCu030(batSidechain)).toBe(false);
    expect(json(ap(batSidechain, { loai: 'duckingNhac', loi: LOI }).amPhu[0].kfAm)).toEqual(json(d.amPhu[0].kfAm));
  });
});
