import { describe, expect, it } from 'vitest';
import { duAnMoi } from './duAn';
import { laUrlTaiVe, locMucKho, locNguonKho, type MucKho } from './kho';
import { canhBaoPhanPhoiLai, choVapTheoChuoi, chonMucTheoMoTa, dungDuoc, ghiNguonChoDuAn, gopHaiKho, laMucMeme, mucKhongPhanPhoiLai, thongKeNguon } from './khoLoi';

const muc = (id: string, x: Partial<MucKho> = {}): MucKho => ({
  id, loai: 'hieu-ung-am-thanh', nhom: 'whoosh', ten: id, tenVi: id, the: [], duongDan: `am-thanh/${id}.wav`, nguon: '', giayPhep: 'CC0-1.0',
  yeuCauGhiNguon: false, cauGhiNguon: null, duocDongGoiVaoApp: true, choPhepPhanPhoiLai: true, ...x,
});

describe('gopHaiKho', () => {
  const loi = [muc('a'), muc('b'), muc('chi-loi')];
  const ngoai = [muc('a', { tenVi: 'A ngoài' }), muc('b', { tenVi: 'B ngoài' }), muc('chi-ngoai'), muc('tai', { taiVe: 'https://incompetech.com/x.mp3', duocDongGoiVaoApp: false }), muc('mat')];
  it('trùng id ⇒ kho ngoài nếu có tệp, không thì bản lõi; chỉ lõi ⇒ lõi; chưa có tệp ⇒ coTep false', () => {
    const co = new Set(['ngoai:a', 'loi:a', 'loi:b', 'loi:chi-loi', 'ngoai:chi-ngoai']);
    const ra = gopHaiKho(loi, ngoai, (g, m) => co.has(`${g}:${m.id}`));
    const theo = Object.fromEntries(ra.map((m) => [m.id, m]));
    expect(theo.a.goc).toBe('ngoai');
    expect(theo.a.tenVi).toBe('A ngoài');
    expect(theo.b.goc).toBe('loi');
    expect(theo['chi-loi'].goc).toBe('loi');
    expect(theo['chi-ngoai'].coTep).toBe(true);
    expect(theo.tai.coTep).toBe(false);
    expect(dungDuoc(theo.tai)).toBe(true);
    expect(dungDuoc(theo.mat)).toBe(false);
    expect(ra).toHaveLength(6);
  });
  it('bản tải về được coi là có tệp', () => {
    const ra = gopHaiKho([], [muc('tai', { taiVe: 'https://incompetech.com/x.mp3' })], (g) => g === 'tai');
    expect(ra[0]).toMatchObject({ goc: 'tai', coTep: true });
  });
});

describe('taiVe + nguồn', () => {
  it('chỉ https + máy chủ trong danh sách trắng', () => {
    expect(laUrlTaiVe('https://incompetech.com/music/royalty-free/mp3-royaltyfree/Carefree.mp3')).toBe(true);
    expect(laUrlTaiVe('https://upload.wikimedia.org/a.ogg')).toBe(true);
    expect(laUrlTaiVe('http://incompetech.com/a.mp3')).toBe(false);
    expect(laUrlTaiVe('https://incompetech.com.evil.vn/a.mp3')).toBe(false);
    expect(laUrlTaiVe('https://u:p@dl.polyhaven.org/a')).toBe(false);
    expect(laUrlTaiVe('https://mixkit.co/a.wav')).toBe(false);
  });
  it('locMucKho giữ taiVe/nguonId hợp lệ; locNguonKho', () => {
    const raw = {
      nguon: { incompetech: { ten: 'Kevin MacLeod', url: 'https://incompetech.com', giayPhep: 'CC-BY-4.0', yeuCauGhiNguon: true, cauGhiNguon: 'x' }, 'x y': {} },
      muc: [
        { id: 'n/1', loai: 'nhac-nen', nhom: 'vui', ten: 'n', duongDan: 'am-thanh/n.mp3', nguonId: 'incompetech', taiVe: 'https://incompetech.com/n.mp3' },
        { id: 'n/2', loai: 'nhac-nen', nhom: 'vui', ten: 'n', duongDan: 'am-thanh/n2.mp3', taiVe: 'https://ac.vn/n.mp3' },
      ],
    };
    const ds = locMucKho(raw);
    expect(ds[0]).toMatchObject({ nguonId: 'incompetech', taiVe: 'https://incompetech.com/n.mp3' });
    expect(ds[1].taiVe).toBeUndefined();
    const ng = locNguonKho(raw);
    expect(Object.keys(ng)).toEqual(['incompetech']);
    expect(ng.incompetech.yeuCauGhiNguon).toBe(true);
    expect(thongKeNguon(ds, ng)[0]).toMatchObject({ id: 'incompetech', soMuc: 1 });
  });
});

describe('meme + tìm theo mô tả', () => {
  const ds = [
    muc('cuoi', { nhom: 'meme-cuoi', tenVi: 'Cười ha hả', the: ['meme', 'hài', 'cười'], thoiLuong: 2 }),
    muc('boom', { nhom: 'meme-boom', tenVi: 'Vine boom', the: ['meme', 'hài', 'troll'] }),
    muc('vo-tay', { nhom: 'vo-tay', tenVi: 'Vỗ tay và cười', the: ['vỗ tay'] }),
    muc('whoosh', { tenVi: 'Vút', the: ['vút'] }),
  ];
  it('laMucMeme theo nhóm meme-', () => {
    expect(ds.filter(laMucMeme).map((m) => m.id)).toEqual(['cuoi', 'boom']);
  });
  it('"tiếng cười" ⇒ mục meme cười (thẻ thắng tên); "boom troll" ⇒ boom; không khớp ⇒ null', () => {
    expect(chonMucTheoMoTa(ds, 'tiếng cười')?.id).toBe('cuoi');
    expect(chonMucTheoMoTa(ds, 'chen tieng cuoi')?.id).toBe('cuoi');
    expect(chonMucTheoMoTa(ds, 'boom troll')?.id).toBe('boom');
    expect(chonMucTheoMoTa(ds, 'vỗ tay')?.id).toBe('vo-tay');
    expect(chonMucTheoMoTa(ds, 'xyz')).toBeNull();
    expect(chonMucTheoMoTa(ds, 'cười', ['nhac-nen'])).toBeNull();
  });
});

describe('choVapTheoChuoi', () => {
  it('giây nguồn ⇒ giây dựng; chỗ đã cắt bỏ thì bỏ; tốc độ 2× co lại', () => {
    const ch = [
      { id: 'c1', nguon: '', a: 0, b: 10, amLuong: 1, tat: false },
      { id: 'c2', nguon: '', a: 20, b: 30, amLuong: 1, tat: false, toc: 2 },
    ];
    const r = choVapTheoChuoi(ch, [
      { nguon: '', a: 5, b: 5.5, ly: 'tu' },
      { nguon: '', a: 15, b: 16, ly: 'ngap' }, // đã cắt
      { nguon: '', a: 24, b: 25, ly: 'tu' },
      { nguon: 'khac', a: 1, b: 2, ly: 'tu' },
    ]);
    expect(r).toEqual([
      { t: 5, dai: 0.5, ly: 'tu', nguon: '' },
      { t: 12, dai: 0.5, ly: 'tu', nguon: '' },
    ]);
  });
});

describe('choVapTheoChuoi — chỗ vấp đã bị cắt', () => {
  it('mốc ở mối nối nơi từ đệm từng nằm', () => {
    const ch = [
      { id: 'c1', nguon: '', a: 0, b: 1.17, amLuong: 1, tat: false },
      { id: 'c2', nguon: '', a: 1.41, b: 3.13, amLuong: 1, tat: false },
      { id: 'c3', nguon: '', a: 3.49, b: 5, amLuong: 1, tat: false },
    ];
    const r = choVapTheoChuoi(ch, [{ nguon: '', a: 1.14, b: 1.44, ly: 'tu' }, { nguon: '', a: 3.1, b: 3.52, ly: 'tu' }]);
    expect(r.map((x) => [x.t, x.daCat])).toEqual([[1.17, true], [2.89, true]]);
  });
});

describe('ghiNguonChoDuAn', () => {
  it('gom câu ghi nguồn của mục CC-BY đang dùng (âm thanh, lớp ảnh, LUT); mục CC0 vẫn liệt kê', () => {
    const kho = [
      muc('nhac', { loai: 'nhac-nen', yeuCauGhiNguon: true, cauGhiNguon: '"Carefree" Kevin MacLeod (incompetech.com)', giayPhep: 'CC-BY-4.0' }),
      muc('stk', { loai: 'sticker', duongDan: 'sticker/a.png', yeuCauGhiNguon: true, cauGhiNguon: 'OpenMoji — CC BY-SA 4.0' }),
      muc('lut', { loai: 'mau', duongDan: 'mau/a.cube' }),
      muc('cuoi', { nhom: 'meme-cuoi' }),
    ];
    const d = duAnMoi(10);
    const co = ghiNguonChoDuAn({
      ...d,
      amPhu: [{ id: 'am1', khoId: 'nhac', tep: 'am-thanh/nhac.wav' } as never, { id: 'am2', khoId: 'cuoi', tep: 'am-thanh/cuoi.wav' } as never],
      lop: [{ id: 'l1', loai: 'anh', khoId: 'stk' } as never],
      mau: { ...d.mau, lut: 'mau/a.cube' },
    }, kho);
    expect(co.batBuoc).toBe(true);
    expect(co.vanBan).toContain('Kevin MacLeod');
    expect(co.vanBan).toContain('OpenMoji');
    expect(co.muc.map((m) => m.id).sort()).toEqual(['cuoi', 'lut', 'nhac', 'stk']);
    expect(co.khongPhanPhoiLai).toEqual([]);
    expect(ghiNguonChoDuAn(d, kho)).toEqual({ vanBan: '', batBuoc: false, muc: [], khongPhanPhoiLai: [] });
  });
  it('gồm video phủ B-roll từ kho (CC BY) và HDRI của lớp 3D; mục Mixkit đánh dấu không phân phối lại', () => {
    const kho = [
      muc('vs', { loai: 'video-stock', duongDan: 'stock/video/a.mp4', yeuCauGhiNguon: true, cauGhiNguon: '"Dark Skies" — Daduxio, CC BY 3.0', giayPhep: 'CC-BY-3.0' }),
      muc('hd', { loai: 'hdri', duongDan: '3d/hdri/x_2k.hdr' }),
      muc('mx', { giayPhep: 'LicenseRef-Mixkit', choPhepPhanPhoiLai: false, duocDongGoiVaoApp: false }),
    ];
    const d = duAnMoi(10);
    const x = {
      ...d,
      videoPhu: [{ id: 'vp1', khoId: 'vs' } as never],
      amPhu: [{ id: 'am1', khoId: 'mx', tep: 'am-thanh/mx.wav' } as never],
      lop: [{ id: 'l1', loai: 'chu', baChieu: { hdri: '3d/hdri/x_2k.hdr' } } as never],
    };
    const g = ghiNguonChoDuAn(x, kho);
    expect(g.vanBan).toContain('Dark Skies');
    expect(g.muc.map((m) => m.id).sort()).toEqual(['hd', 'mx', 'vs']);
    expect(g.khongPhanPhoiLai).toEqual(['mx']);
    const kp = mucKhongPhanPhoiLai(x, kho);
    expect(kp.map((m) => m.id)).toEqual(['mx']);
    expect(canhBaoPhanPhoiLai(kp)).toContain('“mx”');
    expect(canhBaoPhanPhoiLai([])).toBe('');
  });
});
