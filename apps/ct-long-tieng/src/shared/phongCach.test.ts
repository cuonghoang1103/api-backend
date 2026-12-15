import { describe, expect, it } from 'vitest';
import { duAnMoi, type CauTg, type DuAn } from './duAn';
import { apDung, type Lenh } from './lenh';
import type { ThongKeLab } from './mauLop';
import {
  chuanHoaPhongCach, diemCatNhip, docGoiPhongCach, doKhung, doKieuChu, doNhip, gomAm, gomMau, gomPhuDe, ID_LOP_PHONG_CACH,
  giayNhipAp, kieuPhuDeTuPC, lenhApPhongCach, lenhZoomXenKe, nhipKhongSuyDuoc, phanLoaiChuyen, phongCachTuMoTa, PHAN_AP, SCHEMA_PHONG_CACH, taoGoiPhongCach,
  taoPhongCach, giayDoiHinh, tenKhongTrung, type DiemDoi, type DongChuDo, type DoThoPhongCach, type KhungDoPC, type PhongCach,
} from './phongCach';

/** Chuỗi điểm đổi khung 10 fps: nền nhiễu nhỏ, gai 1 khung ở mỗi mốc cắt. */
function diemCat(tong: number, cat: number[], o: { mo?: number[]; den?: number[] } = {}): DiemDoi[] {
  const ra: DiemDoi[] = [];
  for (let k = 0; k <= tong * 10; k += 1) {
    const t = Math.round(k) / 10;
    let s = 0.001 + (k % 3) * 0.0003;
    let y = 90;
    if (cat.some((c) => Math.abs(c - t) < 0.05)) s = 0.6;
    for (const m of o.mo ?? []) if (Math.abs(m - t) <= 0.25) s = Math.max(s, 0.15);
    for (const m of o.den ?? []) { if (Math.abs(m - t) <= 0.3) y = 5; if (Math.abs(m - t) < 0.05) s = 0.5; }
    ra.push({ t, s, y });
  }
  return ra;
}

const thongKe = (L: number, a = 0, b = 0, sd = 18): ThongKeLab => ({ tb: [L, a, b], lech: [sd, 6, 6], phanVi: [L - 30, L - 12, L, L + 12, L + 28], so: 1000 });
const dong = (y: number, h: number, chu: { tu?: number; hoa?: boolean; khoa: string }, x = 0.5): DongChuDo => ({
  hop: [x - 0.1, y - h / 2, 0.2, h], tin: 1, soTu: chu.tu ?? 1, soChuCai: 5, soHoa: chu.hoa ? 5 : 0, khoa: chu.khoa,
  kieu: { mau: [250, 210, 0], nen: false, mauNen: null, vien: true },
});
const khungMau = (L = 50) => ({ lab: thongKe(L), chroma: 15, toi: 0.05, vienDen: 0 });

/** Mẫu dọc 1080×1920 30 s: cắt mỗi 2 s, phụ đề IN HOA 1 từ ở y 0,78 đổi mỗi 0,5 s, có chữ "LIKE" lẻ. */
function thoMau(): DoThoPhongCach {
  const cat = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28];
  const khung: KhungDoPC[] = [];
  for (let i = 0; i < 60; i += 1) {
    const t = i * 0.5;
    khung.push({ t, mau: khungMau(), chu: [dong(0.78, 0.035, { hoa: true, khoa: `w${i}` }), ...(i % 10 === 0 ? [dong(0.3, 0.02, { tu: 3, khoa: 'nhan-co-dinh' }, 0.2)] : [])], cta: false });
  }
  const db = Array.from({ length: 1000 }, (_, k) => (k % 7 < 4 ? -18 : -40));
  return {
    laAnh: false, thoiLuong: 30, rong: 1080, cao: 1920, diem: diemCat(30, cat), khung,
    am: { db, khung: 0.03, vung: [{ a: 0, b: 30, loai: 'noi' }], bpm: 120 }, loi: null,
  };
}

describe('đo nhịp cắt', () => {
  it('cắt mỗi 2 s ⇒ trung vị 2 s, 28 cắt/phút, phân bố dồn ô 2–4 s', () => {
    const { nhip, cat } = doNhip(diemCat(30, [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28]), 30);
    expect(cat).toHaveLength(14);
    expect(nhip!.soCanh).toBe(15);
    expect(nhip!.giayMoiCanh.trungVi).toBeCloseTo(2, 1);
    expect(nhip!.catMoiPhut).toBe(28);
    expect(nhip!.phanBo[2]).toBe(1);
  });
  it('video một cảnh: không cắt, không bịa nhịp đổi hình', () => {
    const { nhip, cat } = doNhip(diemCat(20, []), 20);
    expect(cat).toEqual([]);
    expect(nhip!.soCanh).toBe(1);
    expect(nhip!.giayMoiDoiHinh).toBeNull();
    // …và áp lên bản dựng dài KHÔNG tách theo "giây/cảnh" = độ dài mẫu (đo thật 16/12: link mp4 5 s một cảnh).
    const pc = taoPhongCach({ ...thoMau(), diem: diemCat(20, []), thoiLuong: 20 }, { ten: 'm', nguon: 'link', tenNguon: 'x' });
    expect(nhipKhongSuyDuoc(pc)).toBe(true);
    const cau = Array.from({ length: 13 }, (_, i) => ({ batDau: i * 3 + 0.2, ketThuc: i * 3 + 2.7, chu: `c${i}` }));
    expect(diemCatNhip(duAnMoi(40), cau, pc)).toEqual([]);
  });
  it('nhịp áp: cảnh quay thật dùng giây/cảnh (không dùng "đổi hình" do người đi lại); đồ hoạ nền tối / mô tả mới dùng đổi hình', () => {
    const goc = taoPhongCach(thoMau(), { ten: 'm', nguon: 'link', tenNguon: 'x' });
    const that = { ...goc, nhip: { ...goc.nhip!, soCanh: 4, giayMoiCanh: { ...goc.nhip!.giayMoiCanh, trungVi: 5.5 }, giayMoiDoiHinh: 1.2 }, mau: { ...goc.mau!, doHoaToi: false } };
    expect(giayNhipAp(that)).toBe(5.5);
    expect(giayNhipAp({ ...that, mau: { ...that.mau, doHoaToi: true } })).toBe(1.2);
    // Một cảnh liền quay thật, chỉ có "đổi hình" ⇒ không suy ra nhịp.
    expect(giayNhipAp({ ...that, nhip: { ...that.nhip, soCanh: 1 } })).toBeNull();
  });
  it('đổi hình cục bộ (đồ hoạ trên nền đứng yên) đếm riêng, không tính là cắt cảnh', () => {
    const d = diemCat(20, []).map((x) => ({ ...x, s: [3, 6, 9, 12, 15].some((c) => Math.abs(c - x.t) < 0.05) ? 0.05 : x.s }));
    expect(doNhip(d, 20).cat).toEqual([]);
    expect(giayDoiHinh(d)).toBeCloseTo(3, 1);
  });
  it('kiểu chuyển cảnh: gai 1 khung = cắt cứng, dâng nhiều khung = mờ, tụt đen = qua đen', () => {
    const d = diemCat(30, [5, 10, 15, 20], { mo: [25], den: [28] });
    const cc = phanLoaiChuyen(d, [5, 10, 15, 20, 25, 28])!;
    expect(cc.tiLe.cat).toBeCloseTo(4 / 6, 2);
    expect(cc.tiLe.mo).toBeCloseTo(1 / 6, 2);
    expect(cc.tiLe.den).toBeCloseTo(1 / 6, 2);
    expect(cc.chuDao).toBe('cat');
  });
});

describe('gom số đo phụ đề / màu / âm', () => {
  it('phụ đề dưới, IN HOA, 1 từ/dòng, đổi ~0,5 s; nhãn cố định không đổi KHÔNG bị nhận là phụ đề', () => {
    const t = thoMau();
    const p = gomPhuDe(t.khung, t.rong, t.cao)!;
    expect(p.viTri).toBe('duoi');
    expect(p.viTriY).toBeCloseTo(0.78, 2);
    expect(p.inHoa).toBe(1);
    expect(p.tuMoiDong).toEqual({ tb: 1, toiDa: 1 });
    expect(p.giayMoiCum).toBeCloseTo(0.5, 2);
    expect(p.mauChu).toBe('#fad200');
    expect(p.vien).toBe(true);
    // cao 0,035 × 1920 / 1080 = 0,0622 cạnh ngắn
    expect(p.coTuongDoi).toBeCloseTo(0.0622, 3);
    // Chữ đồ hoạ đứng yên giữa khung (không đổi) ⇒ không phải phụ đề.
    const tinh = t.khung.map((k) => ({ ...k, chu: [dong(0.5, 0.04, { khoa: 'tieu-de' })] }));
    expect(gomPhuDe(tinh, 1920, 1080)).toBeNull();
  });
  it('màu: trung bình có trọng số + khung đen 2.39 từ dải đen + đồ hoạ nền tối', () => {
    const m = gomMau([{ t: 0, mau: { ...khungMau(40), vienDen: 0.12 }, chu: [], cta: false }, { t: 1, mau: { ...khungMau(60), vienDen: 0.12 }, chu: [], cta: false }])!;
    expect(m.sang).toBeCloseTo(50, 0);
    expect(m.khungDen).toBe('2.39');
    expect(m.doHoaToi).toBe(false);
    const toi = gomMau([{ t: 0, mau: { ...khungMau(6), toi: 0.9 }, chu: [], cta: false }])!;
    expect(toi.doHoaToi).toBe(true);
  });
  it('âm: nền đều dưới giọng ⇒ nhacSoGiongDb âm; SFX ở chỗ cắt có tiếng bật', () => {
    const db = Array.from({ length: 1000 }, () => -60);
    for (let k = 0; k < db.length; k += 1) { const t = k * 0.03; if (t > 2 && t < 28) db[k] = k % 6 < 3 ? -14 : -34; }
    for (const c of [10, 20]) for (let k = Math.round((c - 0.05) / 0.03); k < Math.round((c + 0.1) / 0.03); k += 1) db[k] = -2;
    const am = gomAm({ db, khung: 0.03, vung: [{ a: 2, b: 28, loai: 'noi' }], bpm: 100 }, [10, 20], 30)!;
    expect(am.nhacSoGiongDb).not.toBeNull();
    expect(am.nhacSoGiongDb!).toBeLessThan(-10);
    expect(am.coNhac).toBe(true);
    expect(am.sfxODoiCanh).toBe(1);
    expect(am.bpm).toBe(100);
  });
});

describe('đo trên điểm ảnh', () => {
  it('doKieuChu: chữ vàng viền đen trên nền sáng ⇒ màu vàng, có viền, không nền', () => {
    const w = 200; const h = 100;
    const px = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i += 1) { px[i * 4] = 170; px[i * 4 + 1] = 190; px[i * 4 + 2] = 200; px[i * 4 + 3] = 255; }
    const to = (x: number, y: number, r: number, g: number, b: number) => { const i = (y * w + x) * 4; px[i] = r; px[i + 1] = g; px[i + 2] = b; };
    // 5 nét dọc dày 4 px, viền đen 2 px mỗi bên.
    for (let s = 0; s < 5; s += 1) for (let y = 38; y < 62; y += 1) {
      const x0 = 60 + s * 16;
      for (let x = x0 - 2; x < x0 + 6; x += 1) to(x, y, 0, 0, 0);
      for (let x = x0; x < x0 + 4; x += 1) if (y > 39 && y < 60) to(x, y, 255, 215, 0);
    }
    const k = doKieuChu(px, w, h, [0.25, 0.3, 0.5, 0.4])!;
    expect(k.mau[0]).toBeGreaterThan(230);
    expect(k.mau[2]).toBeLessThan(40);
    expect(k.vien).toBe(true);
    expect(k.nen).toBe(false);
  });
  it('doKieuChu: chữ vàng trên tấm nền đen ⇒ nen + màu nền; chữ trắng trên nền tối ⇒ viền không đo được (null)', () => {
    const w = 200; const h = 100;
    const ve = (nen: [number, number, number], hopNen: [number, number, number] | null, chu: [number, number, number]) => {
      const px = new Uint8ClampedArray(w * h * 4);
      for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
        const i = (y * w + x) * 4;
        const trongHop = x >= 50 && x < 150 && y >= 30 && y < 70;
        const net = trongHop && y > 40 && y < 60 && (x - 60) % 16 < 4 && x >= 60 && x < 140;
        const m = net ? chu : trongHop && hopNen ? hopNen : nen;
        px[i] = m[0]; px[i + 1] = m[1]; px[i + 2] = m[2]; px[i + 3] = 255;
      }
      return doKieuChu(px, w, h, [0.25, 0.3, 0.5, 0.4])!;
    };
    const coNen = ve([120, 160, 90], [10, 10, 10], [255, 220, 0]);
    expect(coNen.nen).toBe(true);
    expect(coNen.mau[0]).toBeGreaterThan(240);
    expect(coNen.mauNen![0]).toBeLessThan(20);
    const toi = ve([14, 14, 20], null, [250, 250, 250]);
    expect(toi.nen).toBe(false);
    expect(toi.mau[0]).toBeGreaterThan(240);
    expect(toi.vien).toBeNull();
  });
  it('doKhung: dải đen trên/dưới ⇒ vienDen; khung tối hết ⇒ không nhận nhầm dải đen', () => {
    const w = 64; const h = 36;
    const px = new Uint8ClampedArray(w * h * 4).fill(255);
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const i = (y * w + x) * 4; const den = y < 4 || y >= h - 4; px[i] = den ? 0 : 120; px[i + 1] = den ? 0 : 100; px[i + 2] = den ? 0 : 80; }
    expect(doKhung(px, w, h, 1).vienDen).toBeCloseTo(4 / 36, 3);
    const toi = new Uint8ClampedArray(w * h * 4);
    expect(doKhung(toi, w, h, 1).vienDen).toBe(0);
    expect(doKhung(toi, w, h, 1).toi).toBe(1);
  });
});

describe('preset: chỉ số đo, không nội dung gốc', () => {
  it('taoPhongCach ⇒ chuanHoa ổn định, JSON không chứa chữ / khoá băm / khung của mẫu', () => {
    const pc = taoPhongCach(thoMau(), { ten: 'Mẫu TikTok', nguon: 'video', tenNguon: 'tiktok.mp4' });
    expect(pc.schema).toBe(SCHEMA_PHONG_CACH);
    expect(chuanHoaPhongCach(pc)).toEqual(pc);
    const s = JSON.stringify(pc);
    for (const cam of ['nhan-co-dinh', 'w12', '"khoa"', '"hop"', '"chu"', '"diem"', '"khung"']) expect(s).not.toContain(cam);
    expect(pc.am!.bpm).toBe(120);
    expect(pc.nhip!.giayMoiCanh.trungVi).toBeCloseTo(2, 1);
    expect(pc.phuDe!.inHoa).toBe(1);
  });
  it('chuanHoa bỏ trường lạ (kể cả lời / khung nhét tay) và ghi chú không phải câu của máy', () => {
    const pc = taoPhongCach(thoMau(), { ten: 'A', nguon: 'video', tenNguon: 'a.mp4' });
    const ban = chuanHoaPhongCach({ ...pc, loi: 'xin chào các bạn', khung: ['data:image/png;base64,AAA'], phuDe: { ...pc.phuDe, chu: ['HELLO'] }, ghiChu: ['lời mẫu: xin chào', ...pc.ghiChu] })!;
    const s = JSON.stringify(ban);
    expect(s).not.toContain('xin chào');
    expect(s).not.toContain('HELLO');
    expect(s).not.toContain('base64');
    expect(chuanHoaPhongCach({ ...pc, schema: 99 })).toBeNull();
  });
  it('ghi chú của đường học từ NHIỀU ảnh qua được chuẩn hoá (trước đây bị lọc mất im lặng); chuỗi lạ vẫn bị bỏ', () => {
    const pc = taoPhongCach(thoMau(), { ten: 'A', nguon: 'anh', tenNguon: '3 ảnh' });
    const g = ['Học từ ảnh (3 ảnh, gộp) — chỉ có màu + kiểu chữ.', 'Bỏ qua 1 ảnh không đọc được (không tồn tại / không phải png-jpg-webp).', 'Ảnh khác tỉ lệ ảnh đầu: 1 — cỡ chữ tương đối có thể lệch.', 'chữ OCR của mẫu'];
    expect(chuanHoaPhongCach({ ...pc, ghiChu: g })!.ghiChu).toEqual(g.slice(0, 3));
  });
  it('gói tệp: ghi ⇒ đọc lại y nguyên; phiên bản mới hơn app ⇒ từ chối', () => {
    const pc = taoPhongCach(thoMau(), { ten: 'A', nguon: 'video', tenNguon: 'a.mp4' });
    const r = docGoiPhongCach(JSON.stringify(taoGoiPhongCach([pc])));
    expect(r.ok && r.ds).toEqual([pc]);
    expect(docGoiPhongCach(JSON.stringify({ ...taoGoiPhongCach([pc]), phienBan: 9 })).ok).toBe(false);
    expect(docGoiPhongCach('{').ok).toBe(false);
  });
  it('mô tả bằng chữ ⇒ nhịp nhanh, phụ đề vàng IN HOA giữa, màu ấm + khung đen', () => {
    const p = phongCachTuMoTa('nhịp nhanh kiểu tiktok, phụ đề vàng in hoa giữa màn hình, màu ấm điện ảnh');
    expect(p.nhip!.giayMoiCanh.trungVi).toBe(1.6);
    expect(p.phuDe).toMatchObject({ viTri: 'giua', mauChu: '#ffd400', inHoa: 1 });
    expect(p.mau).toMatchObject({ nhietDo: 12, khungDen: '2.39' });
    expect(phongCachTuMoTa('không có gì')).toEqual({});
  });
  it('mô tả thật (đo trong app 16/12): "chữ vàng to" là kiểu chữ, "nhạc sôi động" ⇒ âm, tên creator ⇒ từ khoá', () => {
    const b = phongCachTuMoTa('kiểu MrBeast: cắt rất nhanh, chữ vàng to, nhạc sôi động');
    expect(b.nhip!.giayMoiCanh.trungVi).toBe(0.9);
    expect(b.phuDe).toMatchObject({ mauChu: '#ffd400', coTuongDoi: 0.07, inHoa: 1, vien: true });
    expect(b.am).toMatchObject({ coNhac: true, bpm: 128, sfxODoiCanh: 0.5 });
    expect(b.mau!.baoHoa).toBe(26);
    expect(b.chuyenCanh!.chuDao).toBe('nhanh');
    const v = phongCachTuMoTa('phong cách vlog nhẹ nhàng, màu ấm, phụ đề nhỏ');
    expect(v.nhip!.giayMoiCanh.trungVi).toBe(4);
    expect(v.phuDe).toMatchObject({ coTuongDoi: 0.035, viTri: 'duoi', mauChu: '#ffffff' });
    expect(v.mau!.nhietDo).toBe(12);
    expect(v.am).toBeUndefined();
  });
  it('mô tả: khớp NGUYÊN TỪ ("toàn", "subscribe", "tối giản" không kích hoạt "to" / "sub" / "tối"); "không phụ đề" / "không nhạc" ⇒ bỏ', () => {
    expect(phongCachTuMoTa('nhắc subscribe ở cuối').phuDe).toBeUndefined();
    expect(phongCachTuMoTa('phụ đề toàn màn hình').phuDe!.coTuongDoi).toBe(0.05);
    expect(phongCachTuMoTa('giao diện tối giản, màu ấm').mau!.sang).toBe(52);
    expect(phongCachTuMoTa('nhanh, không phụ đề, không nhạc')).toEqual({ nhip: expect.anything() });
  });
});

describe('áp preset ⇒ lệnh', () => {
  const pc = (): PhongCach => taoPhongCach(thoMau(), { ten: 'Mẫu', nguon: 'video', tenNguon: 'm.mp4' });
  /** Dự án 40 s, 1 clip, có nhạc, câu nói mỗi 3 s. */
  function duAn(): { d: DuAn; cau: CauTg[] } {
    let d = duAnMoi(40);
    d = apDung(d, { loai: 'themAmPhu', khoId: 'n1', tep: 'nhac/a.mp3', kieu: 'nhac', batDau: 0, ketThuc: 40, thoiLuongTep: 60, amLuong: 0.8 }, 40).duAn;
    d = apDung(d, { loai: 'themChu', noiDung: 'Chữ của tôi', batDau: 1, ketThuc: 4 }, 40).duAn;
    const cau = Array.from({ length: 13 }, (_, i) => ({ batDau: i * 3 + 0.2, ketThuc: i * 3 + 2.7, chu: `câu ${i}` }));
    return { d, cau };
  }
  const chay = (d: DuAn, lenh: Lenh[]) => lenh.reduce((x, l) => { const r = apDung(x, l, 40); expect(r.loi).toBeUndefined(); return r.duAn; }, d);

  it('bỏ qua theo NGUỒN: preset từ mô tả chữ / ảnh nói đúng lý do (không phải "mẫu không có tiếng")', () => {
    const { d } = duAn();
    const now = new Date().toISOString();
    const chu = chuanHoaPhongCach({ schema: SCHEMA_PHONG_CACH, ten: 'c', taoLuc: now, suaLuc: now, nguon: { loai: 'chu', ten: '' }, ...phongCachTuMoTa('nhịp nhanh'), ghiChu: [] })!;
    const r = lenhApPhongCach(d, chu, { thongKeDich: thongKe(55), khungDoc: false, phan: PHAN_AP });
    expect(r.boQua).toEqual(expect.arrayContaining(['màu: mô tả không nói tới màu', 'phụ đề: mô tả không nói tới phụ đề', 'âm: mô tả không nói tới âm']));
    const anh = { ...pc(), nguon: { ...pc().nguon, loai: 'anh' as const }, am: null, chuyenCanh: null };
    expect(lenhApPhongCach(d, anh, { thongKeDich: thongKe(55), khungDoc: false, phan: ['am', 'chuyenCanh'] }).boQua)
      .toEqual(['chuyển cảnh: học từ ảnh — không có số đo chuyển cảnh', 'âm: học từ ảnh — không có số đo âm']);
  });
  it('màu từ MÔ TẢ: đổi tương đối điều được nói (ấm ⇒ b* tăng, bão hoà giữ ×1), không khớp tuyệt đối theo độ lệch gợi ý', () => {
    const { d } = duAn();
    const now = new Date().toISOString();
    const mk = (m: string) => chuanHoaPhongCach({ schema: SCHEMA_PHONG_CACH, ten: 'c', taoLuc: now, suaLuc: now, nguon: { loai: 'chu', ten: '' }, ...phongCachTuMoTa(m), ghiChu: [] })!;
    // Bản dựng trời biển: L* 55, a −2, b −20 (xanh), độ lệch a/b thấp.
    const dich = { ...thongKe(55, -2, -20), lech: [18, 3, 3] as [number, number, number] };
    const am = lenhApPhongCach(d, mk('vlog màu ấm'), { thongKeDich: dich, khungDoc: false, phan: ['mau'] }).lenh[0] as { lop: { khop: { kL: number; cL: number; ka: number; kb: number; cb: number } } };
    expect(am.lop.khop).toMatchObject({ kL: 1, cL: 0, ka: 1, kb: 1, cb: 12 });
    // b' của điểm xanh −30 phải ẤM lên (trước đây −30·2 + … ⇒ xanh hơn).
    expect(-30 * am.lop.khop.kb + am.lop.khop.cb).toBeGreaterThan(-30);
    const tuoi = lenhApPhongCach(d, mk('màu tươi sáng'), { thongKeDich: dich, khungDoc: false, phan: ['mau'] }).lenh[0] as { lop: { khop: { ka: number; cL: number } } };
    expect(tuoi.lop.khop.ka).toBe(1.4);
    expect(tuoi.lop.khop.cL).toBe(6);
  });
  it('mô tả có nhạc sôi động + dự án có nhạc ⇒ nhạc lùi khi nói + cần gạt nhạc theo mức gợi ý', () => {
    const { d } = duAn();
    const now = new Date().toISOString();
    const chu = chuanHoaPhongCach({ schema: SCHEMA_PHONG_CACH, ten: 'c', taoLuc: now, suaLuc: now, nguon: { loai: 'chu', ten: '' }, ...phongCachTuMoTa('nhạc sôi động'), ghiChu: [] })!;
    const sau = chay(d, lenhApPhongCach(d, chu, { thongKeDich: null, khungDoc: false, phan: ['am'] }).lenh);
    expect(sau.amThanh.giamNhacKhiNoi).toBe(true);
    expect(sau.amThanh.mixer?.kenh?.nhac?.amLuong).toBe(-8);
  });
  it('màu + phụ đề + âm: lệnh hợp lệ, không đụng lớp chữ / clip của người dùng', () => {
    const { d } = duAn();
    const r = lenhApPhongCach(d, pc(), { thongKeDich: thongKe(55, 2, 4), khungDoc: true, phan: PHAN_AP });
    const sau = chay(d, r.lenh);
    expect(sau.mauLop?.find((l) => l.id === ID_LOP_PHONG_CACH)?.manh).toBe(0.6);
    expect(sau.phuDe).toMatchObject({ viTri: 'duoi', mau: '#fad200', kieu: 'vien', vungAnToan: true, bat: false });
    expect(sau.lop).toEqual(d.lop);
    expect(sau.chuoi).toEqual(d.chuoi);
    expect(r.goiY.join(' ')).toContain('phu_de_dong');
    // Áp lại ⇒ sửa lớp cũ, không chồng thêm lớp.
    const lan2 = chay(sau, lenhApPhongCach(sau, pc(), { thongKeDich: thongKe(55, 2, 4), khungDoc: true, phan: ['mau'] }).lenh);
    expect(lan2.mauLop?.filter((l) => l.id === ID_LOP_PHONG_CACH)).toHaveLength(1);
  });
  it('mẫu đồ hoạ nền tối ⇒ lớp khớp giữ nguyên độ sáng (kL 1, cL 0)', () => {
    const { d } = duAn();
    const toi = { ...pc(), mau: { ...pc().mau!, doHoaToi: true, lab: { tb: [7, 2, -5] as [number, number, number], lech: [10, 5, 6] as [number, number, number], phanVi: [4, 4, 4, 6, 20] } } };
    const sau = chay(d, lenhApPhongCach(d, toi, { thongKeDich: thongKe(55), khungDoc: false, phan: ['mau'] }).lenh);
    const k = sau.mauLop!.find((l) => l.id === ID_LOP_PHONG_CACH)!.khop!;
    expect(k.kL).toBe(1);
    expect(k.cL).toBe(0);
  });
  it('chuyển cảnh: dự án đã có chuyển cảnh của người dùng ⇒ giữ nguyên', () => {
    let { d } = duAn();
    d = apDung(d, { loai: 'catTai', t: 20 }, 40).duAn;
    const mo = { ...pc(), chuyenCanh: { tiLe: { cat: 0, mo: 1, den: 0, flash: 0, nhanh: 0 }, chuDao: 'mo' as const, daiTB: 0.5 } };
    const r1 = lenhApPhongCach(d, mo, { thongKeDich: null, khungDoc: false, phan: ['chuyenCanh'] });
    expect(r1.lenh).toEqual([{ loai: 'chuyenCanhTatCa', kieu: 'mo', dai: 0.5 }]);
    d = apDung(d, { loai: 'suaClip', id: d.chuoi[1].id, chuyen: { kieu: 'flash', dai: 0.3 } } as Lenh, 40).duAn;
    const r2 = lenhApPhongCach(d, mo, { thongKeDich: null, khungDoc: false, phan: ['chuyenCanh'] });
    expect(r2.lenh).toEqual([]);
    expect(r2.boQua.join()).toContain('giữ nguyên');
  });
  it('nhịp: tách CHỈ ở khe giữa câu, cách ≥ 0,8 × nhịp mẫu; zoom xen kẽ; tổng độ dài không đổi', () => {
    const { d, cau } = duAn();
    const ts = diemCatNhip(d, cau, pc());
    expect(ts.length).toBeGreaterThan(5);
    for (const t of ts) expect(cau.some((c) => t > c.batDau && t < c.ketThuc)).toBe(false);
    for (let i = 1; i < ts.length; i += 1) expect(ts[i] - ts[i - 1]).toBeGreaterThanOrEqual(1.6 - 1e-9);
    const sau = chay(d, ts.map((t) => ({ loai: 'catTai', t }) as Lenh));
    expect(sau.chuoi).toHaveLength(ts.length + 1);
    const z = lenhZoomXenKe(sau, ts);
    expect(z.length).toBe(Math.ceil(ts.length / 2));
    const cuoi = chay(sau, z);
    expect(cuoi.chuoi.filter((c) => c.chuyenDong === 'zoom-vao')).toHaveLength(z.length);
    expect(cuoi.chuoi.reduce((s, c) => s + (c.b - c.a), 0)).toBeCloseTo(40, 3);
    // Không có câu ⇒ không tách.
    expect(diemCatNhip(d, [], pc())).toEqual([]);
  });
  it('kiểu phụ đề: cỡ từ tỉ lệ cạnh ngắn, nền ⇒ "nen", không đo được viền ⇒ "vien"', () => {
    const p = { ...pc().phuDe!, coTuongDoi: 0.0658, inHoa: 1, nen: false, vien: null };
    // Mẫu 1 từ/dòng ⇒ trần 72 (phụ đề app là cả câu); mẫu nhiều từ/dòng giữ cỡ đo (≈ 99).
    expect(kieuPhuDeTuPC(p, false)).toMatchObject({ co: 72, kieu: 'vien', viTri: 'duoi' });
    expect(kieuPhuDeTuPC({ ...p, tuMoiDong: { tb: 5, toiDa: 7 } }, false).co).toBe(99);
    expect(kieuPhuDeTuPC({ ...p, nen: true, viTri: 'tren' }, false)).toMatchObject({ kieu: 'nen', viTri: 'tren' });
    // Khung dọc: phụ đề câu cũng trần 72 (cạnh ngắn là chiều ngang — 99 px thành 5–6 dòng che giữa khung).
    expect(kieuPhuDeTuPC({ ...p, tuMoiDong: { tb: 5, toiDa: 7 } }, true).co).toBe(72);
  });
  it('bản dựng nền gần đen + mẫu sáng ⇒ lớp khớp giữ độ sáng (không kéo nền đen thành xám)', () => {
    const { d } = duAn();
    const sau = chay(d, lenhApPhongCach(d, pc(), { thongKeDich: thongKe(7.4, 1, -2), khungDoc: true, phan: ['mau'] }).lenh);
    const k = sau.mauLop!.find((l) => l.id === ID_LOP_PHONG_CACH)!.khop!;
    expect([k.kL, k.cL]).toEqual([1, 0]);
    expect(lenhApPhongCach(d, pc(), { thongKeDich: thongKe(7.4, 1, -2), khungDoc: true, phan: ['mau'] }).daLam[0]).toContain('bản dựng là đồ hoạ nền tối');
    // Mẫu chỉ hơi sáng hơn (L* 27 — ảnh chụp lẫn đồ hoạ) vẫn phải giữ nền đen.
    const vua = { ...pc(), mau: { ...pc().mau!, sang: 27.2, lab: { ...pc().mau!.lab, tb: [27.2, -1, -4] as [number, number, number] } } };
    const k2 = chay(d, lenhApPhongCach(d, vua, { thongKeDich: thongKe(7.4, 1, -2), khungDoc: true, phan: ['mau'] }).lenh).mauLop!.find((l) => l.id === ID_LOP_PHONG_CACH)!.khop!;
    expect([k2.kL, k2.cL]).toEqual([1, 0]);
  });
});

describe('L2 — tên preset không trùng', () => {
  const ds = [{ id: 'a', ten: 'Từ mô tả' }, { id: 'b', ten: 'Từ mô tả (2)' }, { id: 'c', ten: 'Mẫu · youtube.com' }];
  it('trùng tên ⇒ thêm số kế tiếp, không phân biệt hoa thường', () => {
    expect(tenKhongTrung('Từ mô tả', ds)).toBe('Từ mô tả (3)');
    expect(tenKhongTrung('mẫu · YOUTUBE.com', ds)).toBe('mẫu · YOUTUBE.com (2)');
  });
  it('không trùng ⇒ giữ nguyên; lưu lại chính nó (cùng id) ⇒ không tự đổi tên', () => {
    expect(tenKhongTrung('Vlog ấm', ds)).toBe('Vlog ấm');
    expect(tenKhongTrung('Mẫu · youtube.com', ds, 'c')).toBe('Mẫu · youtube.com');
  });
});
