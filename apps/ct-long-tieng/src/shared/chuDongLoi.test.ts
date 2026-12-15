import { describe, expect, it } from 'vitest';
import { chonTuKhoa, emojiCho, lenhCaption, lenhChuDongTuLoi } from './chuDongLoi';
import { duAnMoi, type LopChu } from './duAn';
import { apDung } from './lenh';
import { khoangDong, trangThaiTu } from './hoatHinh';
import type { Tu } from './phuDeDong';

/** Lời mẫu kiểu "Tự quay nói chuyện" (Docker) — mỗi từ 0,3 s, nghỉ sau dấu câu. */
const LOI = 'Hôm nay mình nói về Docker. Container giúp ứng dụng chạy giống nhau trên mọi máy, nhanh hơn 10 lần!';
function tuMau(): Tu[] {
  let t = 0.5;
  return LOI.split(' ').map((w) => { const x = { a: +t.toFixed(3), b: +(t + 0.26).toFixed(3), w }; t += /[.,!]$/.test(w) ? 0.8 : 0.3; return x; });
}
const ap = (lenh: ReturnType<typeof lenhCaption>) => lenh.reduce((d, l) => apDung(d, l).duAn, duAnMoi(30)).lop as LopChu[];

describe('chọn từ khoá + emoji', () => {
  it('heuristic: bỏ từ dừng, ưu tiên số / thuật ngữ / tên riêng — tối đa một từ mỗi cụm', () => {
    const w = ['Hôm', 'nay', 'mình', 'nói', 'về', 'Docker.'];
    expect(chonTuKhoa(w, [[0, 1, 2], [3, 4, 5]])).toEqual([5]);
    expect(chonTuKhoa(['nhanh', 'hơn', '10', 'lần!'], [[0, 1, 2, 3]])).toEqual([2]);
    expect(chonTuKhoa(['và', 'là', 'của'], [[0, 1, 2]])).toEqual([]);
  });
  it('AI truyền tuKhoa ⇒ chỉ nhấn đúng các từ đó (không phân biệt hoa / dấu câu)', () => {
    expect(chonTuKhoa(['container', 'giúp', 'ứng', 'dụng'], [[0, 1], [2, 3]], ['ỨNG'])).toEqual([2]);
  });
  it('emoji theo nghĩa từ', () => {
    expect(emojiCho('Docker.')).toBe('🐳');
    expect(emojiCho('nhanh')).toBe('⚡');
    expect(emojiCho('xyz')).toBeNull();
  });
});

describe('caption Hormozi / MrBeast (kiểu mới của phụ đề động)', () => {
  it('Hormozi: IN HOA, 1–3 từ mỗi cụm, viền đen, bật từng từ, từ khoá tô vàng + phóng', () => {
    const lop = ap(lenhCaption(tuMau(), 'hormozi', { R: 9 / 16 }));
    expect(lop.length).toBeGreaterThan(5);
    for (const l of lop) {
      expect(l.noiDung).toBe(l.noiDung.toLocaleUpperCase('vi'));
      expect(l.noiDung.split(' ').length).toBeLessThanOrEqual(3);
      expect(l.vien).toMatchObject({ bat: true, mau: '#000000' });
      expect(l.chuDong?.kieu).toBe('pop-tu');
    }
    for (const l of lenhCaption(tuMau(), 'hormozi')) expect((l as { kieu: { ten: string } }).kieu.ten).toMatch(/^Phụ đề động \d+$/);
    const docker = lop.find((l) => l.noiDung.includes('DOCKER'))!;
    expect(docker.chuDong?.nhan).toEqual([docker.noiDung.split(' ').indexOf('DOCKER.')]);
    expect(docker.chuDong).toMatchObject({ mauNhan: '#ffe14d', phongNhan: 1.3 });
    // mốc từ đúng giây nói (tương đối đầu lớp)
    const t = tuMau();
    const i = t.findIndex((x) => x.w === 'Docker.');
    expect(docker.batDau + docker.chuDong!.tu[docker.noiDung.split(' ').indexOf('DOCKER.')]).toBeCloseTo(t[i].a, 3);
  });
  it('MrBeast: ≤ 2 từ + emoji của từ khoá, nảy, nghiêng so le; emoji false thì không có', () => {
    const lop = ap(lenhCaption(tuMau(), 'mrbeast', { R: 16 / 9 }));
    expect(lop.every((l) => l.chuDong?.kieu === 'nay-tu')).toBe(true);
    expect(lop.some((l) => l.noiDung.includes('🐳'))).toBe(true);
    expect(new Set(lop.map((l) => l.xoay))).toEqual(new Set([-3, 3]));
    const khong = ap(lenhCaption(tuMau(), 'mrbeast', { emoji: false }));
    expect(khong.some((l) => /\p{Extended_Pictographic}/u.test(l.noiDung))).toBe(false);
    for (const l of khong) expect(l.noiDung.split(' ').length).toBeLessThanOrEqual(2);
  });
  it('cỡ chữ co lại cho cụm dài vừa khung dọc', () => {
    const dai: Tu[] = [{ a: 0, b: 0.3, w: 'Containerization' }, { a: 0.3, b: 0.6, w: 'Orchestration' }, { a: 0.6, b: 0.9, w: 'Kubernetes' }];
    const [l] = ap(lenhCaption(dai, 'hormozi', { R: 9 / 16 }));
    expect(l.co).toBeLessThan(96);
  });
});

describe('kinetic typography từ lời', () => {
  it('chỉ lấy từ trong đoạn [tu, den), chữ giữa khung, từng từ theo mốc nói, từ khoá màu nhấn brand', () => {
    const lenh = lenhChuDongTuLoi(tuMau(), 2.5, 5.5, 'zoom', { R: 16 / 9, brand: { mau: { nhan: '#ff0055' } } });
    const lop = ap(lenh);
    expect(lop.length).toBeGreaterThan(0);
    expect(lop[0].batDau).toBeGreaterThanOrEqual(2.45);
    expect(lop.every((l) => l.chuDong?.kieu === 'zoom-tu' && l.x === 0.5)).toBe(true);
    expect(lenh.every((l) => (l as { kieu: { ten: string } }).kieu.ten.startsWith('Chữ động · '))).toBe(true);
    expect(lop.some((l) => (l.chuDong?.nhan?.length ?? 0) > 0 && l.chuDong?.mauNhan === '#ff0055')).toBe(true);
    expect(lenhChuDongTuLoi(tuMau(), 100, 101, 'nhay')).toEqual([]);
    expect(ap(lenhChuDongTuLoi(tuMau(), 0, 3, 'to-mau'))[0].chuDong?.kieu).toBe('karaoke');
  });
  it('pop-tu / zoom-tu: trạng thái từ + khoảng chuyển động cho bản xuất', () => {
    const cd = { kieu: 'zoom-tu' as const, tu: [0, 0.4], daiTu: 0.22, mauTu: [], nhoe: false };
    expect(trangThaiTu(cd, 0, 0.4, 0).tiLe).toBeCloseTo(2.4, 1);
    expect(trangThaiTu(cd, 0, 0.4, 0.3).tiLe).toBeCloseTo(1, 3);
    const pop = { ...cd, kieu: 'pop-tu' as const };
    expect(trangThaiTu(pop, 0, 0.4, 0).tiLe).toBeCloseTo(0.55, 2);
    expect(trangThaiTu(pop, 0, 0.4, 1).tiLe).toBeCloseTo(1, 3);
    const l = apDung(duAnMoi(10), { loai: 'themChu', noiDung: 'A B', batDau: 1, ketThuc: 3, kieu: { chuDong: { ...pop, nhan: [1], mauNhan: '#ff0000', phongNhan: 1.4 } } }).duAn.lop[0] as LopChu;
    expect(l.chuDong).toMatchObject({ kieu: 'pop-tu', nhan: [1], mauNhan: '#ff0000', phongNhan: 1.4 });
    expect(khoangDong(l).flat().map((x) => +x.toFixed(3))).toEqual([1, 1.22, 1.4, 1.62]);
  });
});
