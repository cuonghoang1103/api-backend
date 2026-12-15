import { describe, expect, it } from 'vitest';
import { duAnMoi } from './duAn';
import { apDung, MO_TA_LENH } from './lenh';
import { giayNguonCua, luongMatNaXuat, sauNguoiCanVision, thuTuHieuUng, vungCuaLuong } from './lenhMatNa';
import { dungLenhXuat, type ThamSoXuat } from './lenhXuat';
import { chiaDoanMatNa, chuanHoaVungMatNa, daGiacMatNa, hinhTai, hopVideoTrongKhung, iou, khungRoto, locTangMatNa, toDaGiac, type MatNaHinh } from './matNaClip';

const d0 = duAnMoi(10);
const clip = d0.chuoi[0].id;
const them = (d = d0, them2: Record<string, unknown> = {}) => apDung(d, { loai: 'themMatNa', doiTuong: clip, hinh: { kieu: 'elip', x: 0.5, y: 0.4, rong: 0.2, cao: 0.3 }, hieuUng: { kieu: 'mo', manh: 30 }, ...them2 });

describe('mặt nạ clip — lệnh', () => {
  it('có đủ bốn lệnh trong MO_TA_LENH', () => {
    for (const k of ['themMatNa', 'suaMatNa', 'datKhoaMatNa', 'xoaMatNa']) expect(MO_TA_LENH).toHaveProperty(k);
  });
  it('thêm ⇒ vùng mới + hình, id "vùng/hình"; thêm hình thứ hai vào cùng vùng với phép trừ', () => {
    const r = them();
    expect(r.loi).toBeUndefined();
    const [v, h] = r.idMoi!.split('/');
    const vung = r.duAn.chuoi[0].vungMatNa!;
    expect(vung).toHaveLength(1);
    expect(vung[0]).toMatchObject({ id: v, hieuUng: { kieu: 'mo', manh: 30 } });
    expect(vung[0].matNa[0]).toMatchObject({ id: h, kieu: 'elip', phep: 'cong', x: 0.5, rong: 0.2 });
    expect(d0.chuoi[0].vungMatNa).toBeUndefined();
    const r2 = apDung(r.duAn, { loai: 'themMatNa', doiTuong: clip, vung: v, hinh: { kieu: 'chu-nhat', phep: 'tru', x: 0.5, y: 0.4, rong: 0.05, cao: 0.05 } });
    expect(r2.duAn.chuoi[0].vungMatNa![0].matNa.map((m) => m.phep)).toEqual(['cong', 'tru']);
  });
  it('đường tự do từ điểm khung ⇒ hộp bao + điểm chuẩn hoá; dựng lại đúng đa giác', () => {
    const ds: Array<[number, number]> = [[0.2, 0.2], [0.6, 0.2], [0.6, 0.7], [0.2, 0.7]];
    const r = apDung(d0, { loai: 'themMatNa', doiTuong: clip, hinh: { kieu: 'duong' }, diemKhung: ds });
    const m = r.duAn.chuoi[0].vungMatNa![0].matNa[0];
    expect(m).toMatchObject({ kieu: 'duong', x: 0.4, y: 0.45 });
    const dg = daGiacMatNa(m, 0, 1000, 500)!;
    expect(dg.map((p) => [Math.round(p[0]), Math.round(p[1])])).toEqual([[200, 100], [600, 100], [600, 350], [200, 350]]);
  });
  it('khoá theo giây DỰNG quy về giây NGUỒN; nội suy thẳng; xoá khoá', () => {
    const d1 = apDung(d0, { loai: 'suaClip', id: clip, a: 2, b: 8 }).duAn;
    const r = them(d1);
    const [v, h] = r.idMoi!.split('/');
    let d = apDung(r.duAn, { loai: 'datKhoaMatNa', doiTuong: clip, vung: v, hinh: h, t: 0 }).duAn;
    d = apDung(d, { loai: 'datKhoaMatNa', doiTuong: clip, vung: v, hinh: h, t: 4, thayDoi: { x: 0.9 } }).duAn;
    const m = d.chuoi[0].vungMatNa![0].matNa[0];
    expect(m.khoa!.map((k) => k.t)).toEqual([2, 6]);
    expect(giayNguonCua(d, clip, 2)).toBeCloseTo(4, 3);
    expect(hinhTai(m, 4).x).toBeCloseTo(0.7, 5);
    expect(hinhTai(m, 0).x).toBe(0.5);
    expect(hinhTai(m, 99).x).toBe(0.9);
    const x = apDung(d, { loai: 'datKhoaMatNa', doiTuong: clip, vung: v, hinh: h, t: 4, xoa: true }).duAn;
    expect(x.chuoi[0].vungMatNa![0].matNa[0].khoa).toHaveLength(1);
    expect(apDung(d, { loai: 'datKhoaMatNa', doiTuong: clip, vung: v, hinh: h, t: 9 }).loi).toBeTruthy();
  });
  it('sửa hiệu ứng / hình; xoá hình cuối ⇒ xoá vùng; đối tượng lạ ⇒ lỗi', () => {
    const r = them();
    const [v, h] = r.idMoi!.split('/');
    const s = apDung(r.duAn, { loai: 'suaMatNa', doiTuong: clip, vung: v, hinh: h, thayDoi: { mem: 40, dao: true }, hieuUng: { kieu: 'o-vuong', co: 20 } });
    expect(s.duAn.chuoi[0].vungMatNa![0]).toMatchObject({ hieuUng: { kieu: 'o-vuong', co: 20 } });
    expect(s.duAn.chuoi[0].vungMatNa![0].matNa[0]).toMatchObject({ mem: 40, dao: true });
    expect(apDung(r.duAn, { loai: 'xoaMatNa', doiTuong: clip, vung: v, hinh: h }).duAn.chuoi[0].vungMatNa).toBeUndefined();
    expect(apDung(d0, { loai: 'themMatNa', doiTuong: 'khong-co', hinh: { kieu: 'elip' } }).loi).toBeTruthy();
  });
  it('video phủ: hiệu ứng luôn là "cat"', () => {
    const p = apDung(d0, { loai: 'themVideoPhu', nguon: '', a: 0, b: 3, batDau: 1 });
    const r = apDung(p.duAn, { loai: 'themMatNa', doiTuong: p.idMoi!, hinh: { kieu: 'elip' }, hieuUng: { kieu: 'mo', manh: 10 } });
    expect(r.duAn.videoPhu[0].vungMatNa![0].hieuUng).toEqual({ kieu: 'cat' });
  });
  it('tách clip ⇒ hai nửa cùng giữ mặt nạ (khoá theo giây nguồn)', () => {
    const r = them();
    const d = apDung(r.duAn, { loai: 'catTai', t: 5 }).duAn;
    expect(d.chuoi).toHaveLength(2);
    expect(d.chuoi.every((c) => c.vungMatNa?.length === 1)).toBe(true);
  });
});

describe('mặt nạ clip — chuẩn hoá + hình học', () => {
  it('chuẩn hoá kẹp giá trị, bỏ rác', () => {
    expect(chuanHoaVungMatNa('x')).toBeUndefined();
    const v = chuanHoaVungMatNa([{ id: 'v1', hieuUng: { kieu: 'mo', manh: 9999 }, matNa: [{ kieu: 'elip', x: 5, rong: -1, mem: 1e9, doMo: 7 }, { kieu: 'duong' }, 7] }])!;
    expect(v[0].hieuUng).toEqual({ kieu: 'mo', manh: 200 });
    expect(v[0].matNa).toHaveLength(1);
    const m = v[0].matNa[0];
    expect(m.x).toBeLessThanOrEqual(3);
    expect(m.rong).toBeGreaterThan(0);
    expect(m.doMo).toBe(1);
  });
  it('chữ nhật xoay 90° đổi chiều rộng–cao trên khung vuông', () => {
    const m = { id: 'h1', kieu: 'chu-nhat', phep: 'cong', x: 0.5, y: 0.5, rong: 0.4, cao: 0.2, xoay: 90, bo: 0, mem: 0, no: 0, dao: false, doMo: 1 } as MatNaHinh;
    const ds = daGiacMatNa(m, 0, 100, 100)!;
    const xs = ds.map((p) => p[0]);
    const ys = ds.map((p) => p[1]);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(20, 3);
    expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(40, 3);
  });
  it('IoU: elip dựng từ đa giác so với công thức elip > 0,98', () => {
    const m = { id: 'h1', kieu: 'elip', phep: 'cong', x: 0.5, y: 0.5, rong: 0.6, cao: 0.4, xoay: 0, bo: 0, mem: 0, no: 0, dao: false, doMo: 1 } as MatNaHinh;
    const W = 200, H = 100;
    const a = toDaGiac(daGiacMatNa(m, 0, W, H)!, W, H);
    const b = new Uint8Array(W * H);
    for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) if (((x + 0.5 - 100) / 60) ** 2 + ((y + 0.5 - 50) / 20) ** 2 <= 1) b[y * W + x] = 255;
    expect(iou(a, b)).toBeGreaterThan(0.98);
    expect(iou(a, new Uint8Array(W * H))).toBe(0);
  });
  it('khung roto theo giây nguồn; ngoài khúc ⇒ -1', () => {
    const r = { id: 'r00000000', a: 2, fps: 10, n: 30, rN: 1920, cN: 1080 };
    expect(khungRoto(r, 2)).toBe(0);
    expect(khungRoto(r, 3.04)).toBe(10);
    expect(khungRoto(r, 1)).toBe(-1);
    expect(khungRoto(r, 9)).toBe(-1);
  });
  it('hộp video trong khung ra: nền mờ = letterbox giữa khung', () => {
    const h = hopVideoTrongKhung('nen-mo', 1920, 1080, 9 / 16);
    expect(h.x).toBeCloseTo(0, 5);
    expect(h.w).toBeCloseTo(1, 5);
    expect(h.h).toBeCloseTo((9 / 16) * (9 / 16), 4);
    expect(h.y).toBeCloseTo((1 - h.h) / 2, 5);
    expect(hopVideoTrongKhung('gian', 1920, 1080, 16 / 9)).toEqual({ x: 0, y: 0, w: 1, h: 1 });
  });
  it('chia đoạn: gộp trạng thái trùng, tổng đúng độ dài', () => {
    const ds = chiaDoanMatNa(2, 10, (T) => (T < 1 ? 'a' : `b${Math.floor(T * 10)}`));
    expect(ds[0]).toMatchObject({ a: 0, khoa: 'a' });
    expect(ds[0].b).toBeCloseTo(1, 5);
    expect(ds.reduce((s, d) => s + d.b - d.a, 0)).toBeCloseTo(2, 6);
    expect(ds.length).toBe(11);
  });
});

describe('mặt nạ clip — bản xuất', () => {
  it('luồng xuất: một tầng mỗi hiệu ứng, ngoài clip là khung trống; mặt nạ tĩnh = 1 đoạn', () => {
    let d = apDung(d0, { loai: 'catTai', t: 4 }).duAn;
    const c2 = d.chuoi[1].id;
    d = apDung(d, { loai: 'themMatNa', doiTuong: c2, hinh: { kieu: 'elip' }, hieuUng: { kieu: 'mo', manh: 30 } }).duAn;
    const l = luongMatNaXuat(d, 10, 16 / 9);
    expect(l).toHaveLength(1);
    expect(l[0].loai).toBe('tang');
    expect(l[0].doan.map((x) => [Math.round(x.a * 10) / 10, x.khoa === ''])).toEqual([[0, true], [4, false]]);
    expect(vungCuaLuong(d, l[0], 2)).toBeNull();
    expect(vungCuaLuong(d, l[0], 6)!.tn).toBeCloseTo(6, 3);
    expect(thuTuHieuUng(d)).toEqual([{ kieu: 'mo', manh: 30 }]);
  });
  it('"trước": lớp sau-người chỉ nằm trên clip có vật roto ⇒ khỏi cần Vision', () => {
    let d = apDung(d0, { loai: 'catTai', t: 4 }).duAn;
    d = apDung(d, { loai: 'themChu', noiDung: 'SAU', batDau: 5, ketThuc: 8 }).duAn;
    d = apDung(d, { loai: 'suaLop', id: d.lop[0].id, thayDoi: { sauNguoi: true } }).duAn;
    expect(sauNguoiCanVision(d, 10)).toBe(true);
    d = apDung(d, { loai: 'themMatNa', doiTuong: d.chuoi[1].id, hinh: { kieu: 'elip' }, hieuUng: { kieu: 'truoc' } }).duAn;
    expect(sauNguoiCanVision(d, 10)).toBe(false);
    const l = luongMatNaXuat(d, 10, 16 / 9);
    expect(l.find((x) => x.loai === 'truoc')!.khoang).toEqual([{ a: 4, b: 10 }]);
    d = apDung(d, { loai: 'suaLop', id: d.lop[0].id, thayDoi: { batDau: 2 } }).duAn;
    expect(sauNguoiCanVision(d, 10)).toBe(true);
  });
  const goc: ThamSoXuat = {
    clip: [{ tep: '/v/a.mp4', a: 0, b: 10, coAm: true, amLuong: 1, vua: { kieu: 'gian' } }],
    amPhu: [], rong: 1280, cao: 720, fps: 30, coTieng: true, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p', ra: '/v/ra.mp4.part',
  };
  const loc = (a: string[]) => a[a.indexOf('-filter_complex') + 1];
  it('ffmpeg: tầng làm mờ = alphaextract + gblur + alphamerge + overlay, áp trước video phủ', () => {
    const a = dungLenhXuat({ ...goc, tangMatNa: [{ ds: '/tmp/mn0.txt', hu: { kieu: 'mo', manh: 30 } }], videoPhu: [{ tep: '/v/b.mp4', a: 0, b: 2, batDau: 1, vua: 'phu', x: 0.5, y: 0.5, rong: 0.3, bo: 0, khoaMau: null }] });
    expect(a).toContain('/tmp/mn0.txt');
    const f = loc(a);
    expect(f).toMatch(/alphaextract/);
    expect(f).toMatch(/gblur=sigma=20/);
    expect(f).toMatch(/alphamerge/);
    expect(f.indexOf('[mno0]')).toBeLessThan(f.indexOf('[vp0]overlay'));
    expect(loc(dungLenhXuat(goc))).not.toMatch(/alphaextract/);
  });
  it('ffmpeg: mặt nạ video phủ ⇒ tách nền trước khi phủ rồi ghép qua mặt nạ', () => {
    const a = dungLenhXuat({ ...goc, videoPhu: [{ tep: '/v/b.mp4', a: 0, b: 2, batDau: 1, vua: 'phu', x: 0.5, y: 0.5, rong: 0.3, bo: 0, khoaMau: null, matNa: '/tmp/vp.txt' }] });
    const f = loc(a);
    expect(a).toContain('/tmp/vp.txt');
    expect(f).toMatch(/split=2\[vpn0\]\[vpq0\]/);
    expect(f).toMatch(/\[vpy0\]\[vpk0\]alphamerge\[vpl0\]/);
  });
  it('ffmpeg: vật roto "trước" không cần tách người ⇒ phủ tầng sau rồi dán lại vật', () => {
    const a = dungLenhXuat({ ...goc, truoc: { ds: '/tmp/tr.txt', dsPhuSau: '/tmp/sau.txt', khoang: [{ a: 0, b: 10 }] } });
    const f = loc(a);
    expect(a).toContain('/tmp/tr.txt');
    expect(a).toContain('/tmp/sau.txt');
    expect(f).toMatch(/\[trq\]\[trm\]alphamerge\[trg\]/);
    expect(f).toMatch(/\[vst\]/);
  });
  it('locTangMatNa: tô màu dùng nguồn color cắt đúng độ dài', () => {
    const f = locTangMatNa({ kieu: 'mau', mau: '#102030' }, 3, '[a]', '[b]', 'k', 1280, 720, 30, 5).join(';');
    expect(f).toMatch(/color=/);
    expect(f).toMatch(/\[3:v\]format=rgba,alphaextract/);
  });
});
