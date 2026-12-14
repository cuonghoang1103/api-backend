import { describe, expect, it } from 'vitest';
import { docDacTinh, docTienDo, dungLenhXuat, vietDsPhu, type ThamSoXuat } from './lenhXuat';

const goc: ThamSoXuat = {
  video: '/v/a [VI].mp4',
  amThanh: '/v/a [VI].mp4',
  amLuong: 1,
  giu: [{ a: 10, b: 20 }, { a: 30, b: 35 }],
  rong: 1280,
  cao: 720,
  vua: { kieu: 'gian' },
  dsPhu: '/tmp/ds.txt',
  phuDeMem: [{ duongDan: '/tmp/vi.srt', ngonNgu: 'vie', ten: 'Tiếng Việt' }],
  maHoa: 'libx264',
  chatLuong: '720p',
  ra: '/v/a [chỉnh sửa].mp4.part',
};

describe('dungLenhXuat', () => {
  it('tua tới đoạn đầu, mốc trim trừ đi phần đã tua, map đủ luồng', () => {
    const a = dungLenhXuat(goc);
    expect(a.slice(a.indexOf('-ss'), a.indexOf('-ss') + 4)).toEqual(['-ss', '10', '-i', '/v/a [VI].mp4']);
    expect(a.filter((x) => x === '-i')).toHaveLength(3); // video (kiêm âm) + ảnh phủ + srt
    const loc = a[a.indexOf('-filter_complex') + 1];
    expect(loc).toContain('trim=start=0:end=10');
    expect(loc).toContain('trim=start=20:end=25');
    expect(loc).toContain('[1:v]format=rgba');
    expect(loc).toContain('concat=n=2:v=1:a=1[vc][ac]');
    expect(a).toContain('2:s');
    expect(a.slice(-3)).toEqual(['-f', 'mp4', goc.ra]);
  });
  it('âm từ tệp khác ⇒ đầu vào riêng cũng được tua; không tiếng ⇒ concat a=0', () => {
    const a = dungLenhXuat({ ...goc, amThanh: '/v/b.mp4', dsPhu: null, phuDeMem: [] });
    expect(a.filter((x) => x === '-ss')).toHaveLength(2);
    expect(a[a.indexOf('-filter_complex') + 1]).toContain('[1:a]volume=1');
    const b = dungLenhXuat({ ...goc, amThanh: null, dsPhu: null, phuDeMem: [], giu: [{ a: 0, b: 5 }] });
    const loc = b[b.indexOf('-filter_complex') + 1];
    expect(loc).toContain('concat=n=1:v=1:a=0[vc]');
    expect(loc).not.toContain('split');
    expect(b).not.toContain('-c:a');
  });
  it('khung khác tỉ lệ: cắt vùng / nền mờ', () => {
    const a = dungLenhXuat({ ...goc, rong: 1080, cao: 1920, vua: { kieu: 'cat', x: 656, y: 0, rong: 608, cao: 1080 } });
    expect(a[a.indexOf('-filter_complex') + 1]).toContain('[0:v]crop=608:1080:656:0,scale=1080:1920');
    const b = dungLenhXuat({ ...goc, rong: 1080, cao: 1920, vua: { kieu: 'nen-mo' } });
    const loc = b[b.indexOf('-filter_complex') + 1];
    expect(loc).toContain('boxblur');
    expect(loc).toContain('[mo][ro]overlay=(W-w)/2:(H-h)/2');
  });
  it('videotoolbox dùng bitrate theo chất lượng', () => {
    const a = dungLenhXuat({ ...goc, maHoa: 'h264_videotoolbox', chatLuong: '1080p' });
    expect(a.join(' ')).toContain('-c:v h264_videotoolbox -b:v 10M');
  });
  it('không còn đoạn ⇒ báo lỗi rõ', () => {
    expect(() => dungLenhXuat({ ...goc, giu: [] })).toThrow(/Không còn đoạn/);
  });
});

describe('vietDsPhu / docTienDo / docDacTinh', () => {
  it('danh sách concat lặp mục cuối, thoát dấu nháy', () => {
    expect(vietDsPhu([{ tep: "/t/k0.png", dai: 2 }, { tep: "/t/it's.png", dai: 1.5 }])).toBe(
      "ffconcat version 1.0\nfile '/t/k0.png'\nduration 2\nfile '/t/it'\\''s.png'\nduration 1.5\nfile '/t/it'\\''s.png'\n",
    );
  });
  it('đọc tiến độ', () => {
    expect(docTienDo('out_time_us=12500000')).toBe(12.5);
    expect(docTienDo('frame=10')).toBeNull();
  });
  it('đọc thời lượng + kích thước', () => {
    const s = '  Duration: 00:27:25.03, start: 0.000000, bitrate: 841 kb/s\n  Stream #0:0[0x1](und): Video: h264 (High) (avc1 / 0x31637661), yuv420p(tv, bt709, progressive), 1920x1080 [SAR 1:1 DAR 16:9], 700 kb/s, 30 fps';
    expect(docDacTinh(s)).toEqual({ thoiLuong: 1645.03, rong: 1920, cao: 1080, codec: 'h264', coAm: false });
    expect(docDacTinh(`${s}\n  Stream #0:1[0x2](und): Audio: aac (LC), 48000 Hz, stereo`).coAm).toBe(true);
    expect(docDacTinh('rác')).toEqual({ thoiLuong: null, rong: null, cao: null, codec: null, coAm: false });
  });
});
