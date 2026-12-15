import { describe, expect, it } from 'vitest';
import { chonClipMoHinh, chuanHoaLottie, chuanHoaMoHinh, giayMoHinh, khoangDongLopDong, khungLottie, kiemGlb, kiemLottie, lamSachLottie } from './lopDong';
import { chiaKhungPhu, chuanHoaLop, duAnMoi } from './duAn';
import { apDung } from './lenh';

const LT = { v: '5.7.4', fr: 30, ip: 0, op: 60, w: 400, h: 300, layers: [], assets: [] };

function glb(json: Record<string, unknown>, phienBan = 2): Uint8Array {
  let j = new TextEncoder().encode(JSON.stringify(json));
  if (j.length % 4) { const d = new Uint8Array(j.length + 4 - (j.length % 4)).fill(0x20); d.set(j); j = d; }
  const b = new Uint8Array(20 + j.length);
  const dv = new DataView(b.buffer);
  dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, phienBan, true); dv.setUint32(8, b.length, true);
  dv.setUint32(12, j.length, true); dv.setUint32(16, 0x4e4f534a, true);
  b.set(j, 20);
  return b;
}

describe('Lottie — kiểm tệp, làm sạch', () => {
  it('nhận tệp bodymovin, trả kích thước + độ dài', () => {
    expect(kiemLottie(LT)).toEqual({ w: 400, h: 300, fr: 30, ip: 0, op: 60, dai: 2 });
  });
  it('từ chối JSON thường và ảnh ngoài tệp; nhận ảnh base64', () => {
    expect(kiemLottie({ phienBan: 1, lenh: [] })).toHaveProperty('loi');
    expect(kiemLottie({ ...LT, assets: [{ id: 'a', u: 'images/', p: 'img_0.png' }] })).toHaveProperty('loi');
    expect(kiemLottie({ ...LT, assets: [{ id: 'a', u: '', p: 'https://x.test/a.png' }] })).toHaveProperty('loi');
    expect(kiemLottie({ ...LT, assets: [{ id: 'a', p: 'data:image/png;base64,AAAA', e: 1 }, { id: 'c', layers: [] }] })).not.toHaveProperty('loi');
  });
  it('làm sạch: bỏ đường dẫn ảnh ngoài và nguồn tải font', () => {
    const j = lamSachLottie({ ...LT, assets: [{ id: 'a', u: 'http://x.test/', p: 'a.png' }, { id: 'b', p: 'data:image/png;base64,AA' }], fonts: { list: [{ fName: 'Roboto', fPath: 'https://fonts.googleapis.com/css?family=Roboto', origin: 1, fOrigin: 'g' }] } });
    expect(j.assets[0]).toMatchObject({ p: '', u: '' });
    expect(j.assets[1]).toMatchObject({ p: 'data:image/png;base64,AA', e: 1, u: '' });
    expect(j.fonts.list[0]).toMatchObject({ fPath: '', fOrigin: 'n', origin: 0 });
    expect(JSON.stringify(j)).not.toMatch(/https?:\/\//);
  });
});

describe('Lottie — khung theo giây (tất định)', () => {
  const lap = chuanHoaLottie({ dai: 2 });
  it('lặp: quay vòng theo độ dài tệp, tốc độ nhân thời gian', () => {
    expect(khungLottie(lap, 0, 30, 60)).toBe(0);
    expect(khungLottie(lap, 1.2, 30, 60)).toBe(36);
    expect(khungLottie(lap, 3.2, 30, 60)).toBe(36);
    expect(khungLottie({ ...lap, tocDo: 2 }, 0.5, 30, 60)).toBe(30);
    expect(khungLottie(lap, 2, 30, 60)).toBe(0);
  });
  it('không lặp: đứng ở khung cuối', () => {
    const mot = chuanHoaLottie({ lap: false, dai: 2 });
    expect(khungLottie(mot, 1, 30, 60)).toBe(30);
    expect(khungLottie(mot, 2, 30, 60)).toBe(59);
    expect(khungLottie(mot, 99, 30, 60)).toBe(59);
  });
  it('cùng một giây ⇒ cùng một khung dù tính từ mốc khung 1/30 làm tròn', () => {
    for (let k = 0; k < 300; k += 1) expect(khungLottie(lap, Math.round((k / 30) * 1e6) / 1e6, 30, 60)).toBe(k % 60);
  });
});

describe('Mô hình .glb', () => {
  it('nhận glTF 2.0 nhị phân, báo có hoạt hoạ', () => {
    expect(kiemGlb(glb({ asset: { version: '2.0' }, animations: [{}], buffers: [{ byteLength: 4 }] }))).toEqual({ coHoatHinh: true, soHoatHinh: 1 });
    expect(kiemGlb(glb({ asset: { version: '2.0' } }))).toEqual({ coHoatHinh: false, soHoatHinh: 0 });
  });
  it('từ chối: không phải glb, glTF 1, Draco / KTX2, tệp ngoài', () => {
    expect(kiemGlb(new TextEncoder().encode('{"asset":{"version":"2.0"}}   '))).toHaveProperty('loi');
    expect(kiemGlb(glb({}, 1))).toHaveProperty('loi');
    expect(kiemGlb(glb({ extensionsRequired: ['KHR_draco_mesh_compression'] }))).toHaveProperty('loi');
    expect(kiemGlb(glb({ extensionsUsed: ['KHR_texture_basisu'] }))).toHaveProperty('loi');
    expect(kiemGlb(glb({ buffers: [{ uri: 'scene.bin' }] }))).toHaveProperty('loi');
    expect(kiemGlb(glb({ images: [{ uri: 'https://x.test/a.png' }] }))).toHaveProperty('loi');
    expect(kiemGlb(glb({ images: [{ uri: 'data:image/png;base64,AA' }, { bufferView: 0 }] }))).not.toHaveProperty('loi');
  });
  it('giây hoạt hoạ: lặp quay vòng, không lặp đứng ở tư thế cuối, tắt = 0', () => {
    const mh = chuanHoaMoHinh({ coHoatHinh: true, dai: 2 });
    expect(giayMoHinh(mh, 3.2)).toBeCloseTo(1.2, 9);
    expect(giayMoHinh({ ...mh, lap: false }, 5)).toBeCloseTo(2 - 1e-4, 9);
    expect(giayMoHinh({ ...mh, coHoatHinh: false }, 5)).toBe(0);
    expect(giayMoHinh({ ...mh, tocDo: 0 }, 5)).toBe(0);
  });
});

describe('Lớp Lottie / mô hình trong dự án', () => {
  const TEP_LT = 'abcdef0123456789.json';
  const TEP_MH = 'abcdef0123456789.glb';
  it('chuẩn hoá theo đuôi tệp: .json luôn có lottie, .glb luôn có moHinh + baChieu, ảnh thường không có', () => {
    const lt = chuanHoaLop({ loai: 'anh', tep: TEP_LT, lottie: { tocDo: 99 }, baChieu: true, thiSai: { tep: 'abcdef0123456789.png' } }, 0);
    expect(lt).toMatchObject({ loai: 'anh', lottie: { tocDo: 5, lap: true, dai: 0 } });
    expect(lt).not.toHaveProperty('baChieu');
    expect(lt).not.toHaveProperty('thiSai');
    const mh = chuanHoaLop({ loai: 'anh', tep: TEP_MH }, 0);
    expect(mh).toMatchObject({ moHinh: { coHoatHinh: false, tocDo: 1 }, baChieu: { dong: 'xoay' } });
    const anh = chuanHoaLop({ loai: 'anh', tep: 'abcdef0123456789.png', lottie: {}, moHinh: {} }, 0);
    expect(anh).not.toHaveProperty('lottie');
    expect(anh).not.toHaveProperty('moHinh');
  });
  it('lệnh themLottie / themMoHinh3d tạo lớp, suaLop gộp sâu, sai đuôi ⇒ lỗi', () => {
    let d = duAnMoi(20);
    const a = apDung(d, { loai: 'themLottie', tep: TEP_LT, tiLe: 4 / 3, dai: 2, batDau: 1, ketThuc: 6, lottie: { lap: false } });
    expect(a.loi).toBeUndefined();
    d = a.duAn;
    expect(d.lop[0]).toMatchObject({ loai: 'anh', tep: TEP_LT, batDau: 1, ketThuc: 6, lottie: { lap: false, dai: 2, tocDo: 1 } });
    d = apDung(d, { loai: 'suaLop', id: a.idMoi!, thayDoi: { lottie: { tocDo: 2 } } }).duAn;
    expect(d.lop[0]).toMatchObject({ lottie: { lap: false, dai: 2, tocDo: 2 } });
    const b = apDung(d, { loai: 'themMoHinh3d', tep: TEP_MH, batDau: 0, moHinh: { coHoatHinh: true, dai: 3 }, baChieu: { dong: 'lac' } });
    expect(b.duAn.lop[1]).toMatchObject({ tiLe: 1, moHinh: { coHoatHinh: true, dai: 3, lap: true }, baChieu: { dong: 'lac', tocDo: 1 } });
    const c = apDung(b.duAn, { loai: 'suaLop', id: b.idMoi!, thayDoi: { baChieu: { nghiengX: 20 }, moHinh: { tocDo: 0.5 } } }).duAn;
    expect(c.lop[1]).toMatchObject({ moHinh: { coHoatHinh: true, dai: 3, tocDo: 0.5 }, baChieu: { dong: 'lac', nghiengX: 20 } });
    expect(apDung(d, { loai: 'themLottie', tep: TEP_MH, tiLe: 1, batDau: 0 }).loi).toMatch(/\.json/);
    expect(apDung(d, { loai: 'themMoHinh3d', tep: 'abcdef0123456789.png', batDau: 0 }).loi).toMatch(/\.glb/);
  });
  it('khoảng động: Lottie lặp = cả lớp, chạy một lần = một vòng; mô hình đứng yên không hoạt hoạ = không động', () => {
    expect(khoangDongLopDong({ batDau: 1, ketThuc: 9, lottie: { tocDo: 1, lap: true, dai: 2 } })).toEqual([[1, 9]]);
    expect(khoangDongLopDong({ batDau: 1, ketThuc: 9, lottie: { tocDo: 2, lap: false, dai: 2 } })).toEqual([[1, 2]]);
    expect(khoangDongLopDong({ batDau: 1, ketThuc: 9, moHinh: { coHoatHinh: false, tocDo: 1, lap: true, dai: 0 } })).toEqual([]);
    expect(khoangDongLopDong({ batDau: 1, ketThuc: 9, moHinh: { coHoatHinh: true, tocDo: 1, lap: false, dai: 3 } })).toEqual([[1, 4]]);
  });
  it('bản xuất chia khung: Lottie lặp ⇒ mỗi khung 1/30 một ảnh; chạy một lần ⇒ sau vòng đầu là MỘT ảnh tĩnh', () => {
    let d = apDung(duAnMoi(20), { loai: 'themLottie', tep: TEP_LT, tiLe: 1, dai: 2, batDau: 1, ketThuc: 5 }).duAn;
    let ds = chiaKhungPhu(d, [], [], 0, 6).filter((x) => x.khoa);
    expect(ds.length).toBe(120);
    expect(ds[36].t).toBeCloseTo(1 + 36 / 30, 5);
    d = apDung(d, { loai: 'suaLop', id: d.lop[0].id, thayDoi: { lottie: { lap: false } } }).duAn;
    ds = chiaKhungPhu(d, [], [], 0, 6).filter((x) => x.khoa);
    expect(ds.length).toBe(61);
    expect(ds[60]).toMatchObject({ a: 3, b: 5 });
    // Mô hình xoay tròn: động suốt lớp; đứng yên + không hoạt hoạ ⇒ một ảnh.
    let m = apDung(duAnMoi(20), { loai: 'themMoHinh3d', tep: TEP_MH, batDau: 0, ketThuc: 2 }).duAn;
    expect(chiaKhungPhu(m, [], [], 0, 2).filter((x) => x.khoa).length).toBe(60);
    m = apDung(m, { loai: 'suaLop', id: m.lop[0].id, thayDoi: { baChieu: { dong: 'khong' } } }).duAn;
    expect(chiaKhungPhu(m, [], [], 0, 2).filter((x) => x.khoa).length).toBe(1);
  });
});

describe('Mô hình 3D — chọn clip hoạt hoạ', () => {
  const DS = [{ ten: 'Idle', dai: 2 }, { ten: 'Walk', dai: 1.2 }, { ten: 'Run', dai: 0.8 }, { ten: 'TPose', dai: 0 }];
  it('chonClipMoHinh: tên (cả không phân biệt hoa thường), chỉ số, mặc định = clip đầu dài > 0', () => {
    expect(chonClipMoHinh(undefined, DS)).toBe(0);
    expect(chonClipMoHinh('Run', DS)).toBe(2);
    expect(chonClipMoHinh('walk', DS)).toBe(1);
    expect(chonClipMoHinh(1, DS)).toBe(1);
    expect(chonClipMoHinh('khong-co', DS)).toBe(0);
    expect(chonClipMoHinh(9, DS)).toBe(0);
    expect(chonClipMoHinh(undefined, [{ ten: 'Rest', dai: 0 }, { ten: 'Spin', dai: 3 }])).toBe(1);
    expect(chonClipMoHinh(undefined, [])).toBe(-1);
  });
  it('chuẩn hoá: dai luôn là độ dài clip đang chọn; chọn clip khi chưa biết danh sách ⇒ dai 0 (động suốt lớp)', () => {
    expect(chuanHoaMoHinh({ coHoatHinh: true, dai: 2, dsClip: DS, clip: 'Run' })).toMatchObject({ clip: 'Run', dai: 0.8 });
    expect(chuanHoaMoHinh({ coHoatHinh: true, dai: 9, dsClip: DS })).toMatchObject({ dai: 2 });
    expect(chuanHoaMoHinh({ coHoatHinh: true, dai: 2, clip: 'Run' })).toMatchObject({ clip: 'Run', dai: 0 });
    expect(chuanHoaMoHinh({ clip: '  ', dsClip: [] })).not.toHaveProperty('clip');
    expect(chuanHoaMoHinh({ clip: -1 })).not.toHaveProperty('clip');
    expect(chuanHoaMoHinh({ dsClip: Array.from({ length: 200 }, (_, i) => ({ ten: `c${i}`, dai: 1 })) }).dsClip).toHaveLength(64);
  });
  it('suaLop {moHinh: {clip}} đổi clip + độ dài; clip không có ⇒ lỗi kèm danh sách; null ⇒ về mặc định; khoảng động theo clip mới', () => {
    const a = apDung(duAnMoi(20), { loai: 'themMoHinh3d', tep: 'abcdef0123456789.glb', batDau: 0, ketThuc: 6, moHinh: { coHoatHinh: true, lap: false, dsClip: DS } });
    expect(a.duAn.lop[0]).toMatchObject({ moHinh: { dai: 2 } });
    const b = apDung(a.duAn, { loai: 'suaLop', id: a.idMoi!, thayDoi: { moHinh: { clip: 'Run' } } });
    expect(b.loi).toBeUndefined();
    const l = b.duAn.lop[0] as { moHinh: { clip: string; dai: number; lap: boolean; tocDo: number; coHoatHinh: boolean } };
    expect(l.moHinh).toMatchObject({ clip: 'Run', dai: 0.8, lap: false });
    expect(khoangDongLopDong({ batDau: 0, ketThuc: 6, moHinh: l.moHinh })).toEqual([[0, 0.8]]);
    const sai = apDung(b.duAn, { loai: 'suaLop', id: a.idMoi!, thayDoi: { moHinh: { clip: 'Jump' } } });
    expect(sai.loi).toMatch(/không có clip hoạt hoạ "Jump".*"Run"/);
    expect(apDung(duAnMoi(20), { loai: 'themMoHinh3d', tep: 'abcdef0123456789.glb', batDau: 0, moHinh: { dsClip: DS, clip: 7 } }).loi).toMatch(/clip hoạt hoạ "7"/);
    const c = apDung(b.duAn, { loai: 'suaLop', id: a.idMoi!, thayDoi: { moHinh: { clip: null } } }).duAn.lop[0] as unknown as { moHinh: Record<string, unknown> };
    expect(c.moHinh).not.toHaveProperty('clip');
    expect(c.moHinh.dai).toBe(2);
  });
});
