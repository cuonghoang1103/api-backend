import { describe, expect, it } from 'vitest';
import { gomGhiNguon, heSoChuanHoa, laDuongKho, locMucKho, tepAnhCua, timKho } from './kho';

const raw = {
  fontBiLoai: [{ ten: 'Bebas Neue', thieu: 'Ơơ' }],
  muc: [
    { id: 'sticker/a', loai: 'sticker', nhom: 'openmoji', ten: 'grin', tenVi: '😀 cười toe', the: ['vui'], duongDan: 'sticker/a.svg', tepKhac: { png: 'sticker/a.png', xau: '../x' }, yeuCauGhiNguon: true, cauGhiNguon: 'OpenMoji — CC BY-SA 4.0', duocDongGoiVaoApp: true },
    { id: 'sticker/b', loai: 'sticker', nhom: 'openmoji', ten: 'b', duongDan: 'sticker/b.svg', yeuCauGhiNguon: true, cauGhiNguon: 'OpenMoji — CC BY-SA 4.0' },
    { id: 'phu-tro/x', loai: 'phu-tro', duongDan: 'x.png' },
    { id: 'font/bebas', loai: 'font', ten: 'Bebas Neue Regular', hoFont: 'Bebas Neue', duongDan: 'font/b.ttf' },
    { id: 'font/anton', loai: 'font', ten: 'Anton', hoFont: 'Anton', duongDan: 'font/a.ttf' },
    { id: 'nhac/1', loai: 'nhac-nen', nhom: 'lofi-hoc-tap', ten: 'Chill', tenVi: 'Chill — Lofi học tập', duongDan: 'am-thanh/nhac/1.mp3', thoiLuong: 96, doLonLUFS: -10, bpm: 90, duocDongGoiVaoApp: false },
    { id: 'cc/fade', loai: 'chuyen-canh', duongDan: null, ffmpeg: { filter: 'xfade', transition: 'fade' } },
    { id: 'cc/hong', loai: 'chuyen-canh', duongDan: null },
    { id: 'xau', loai: 'sticker', duongDan: '/etc/passwd' },
    { id: 'sticker/a', loai: 'sticker', duongDan: 'trung.png' },
    'rác',
  ],
};

describe('kho CT Studio', () => {
  it('lọc mục: ẩn phu-tro, font thiếu dấu, đường dẫn ra ngoài kho, mục trùng/hỏng', () => {
    const ds = locMucKho(raw);
    expect(ds.map((m) => m.id)).toEqual(['sticker/a', 'sticker/b', 'font/anton', 'nhac/1', 'cc/fade']);
    expect(ds[0].tepKhac).toEqual({ png: 'sticker/a.png' });
    expect(tepAnhCua(ds[0])).toBe('sticker/a.png');
    expect(ds[3]).toMatchObject({ duocDongGoiVaoApp: false, doLonLUFS: -10, bpm: 90 });
    expect(locMucKho(null)).toEqual([]);
    expect(locMucKho({ muc: 'đang dựng' })).toEqual([]);
  });
  it('đường dẫn kho an toàn', () => {
    expect(laDuongKho('am-thanh/nhac/a b.mp3')).toBe(true);
    for (const x of ['', '/a', 'a/../b', 'a//b', 'a\\b', './a']) expect(laDuongKho(x)).toBe(false);
  });
  it('tìm không dấu theo tên + thẻ', () => {
    const ds = locMucKho(raw);
    expect(timKho(ds, 'cuoi').map((m) => m.id)).toEqual(['sticker/a']);
    expect(timKho(ds, 'hoc tap').map((m) => m.id)).toEqual(['nhac/1']);
  });
  it('ghi nguồn: chỉ mục yêu cầu, không lặp câu', () => {
    const ds = locMucKho(raw);
    expect(gomGhiNguon(ds, ['sticker/a', 'sticker/b', 'nhac/1', 'khong-co'])).toBe('Tài nguyên sử dụng trong video:\n• OpenMoji — CC BY-SA 4.0\n');
    expect(gomGhiNguon(ds, ['nhac/1'])).toBe('');
  });
  it('chuẩn hoá độ to về −16 LUFS', () => {
    expect(heSoChuanHoa(-10)).toBeCloseTo(0.501, 3);
    expect(heSoChuanHoa(null)).toBe(1);
    expect(heSoChuanHoa(-60)).toBeCloseTo(10, 5); // kẹp +20 dB
  });
});
