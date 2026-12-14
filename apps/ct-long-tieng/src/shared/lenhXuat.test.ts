import { describe, expect, it } from 'vitest';
import { docDacTinh, docTienDo, dungLenhXuat, vietDsPhu, type ThamSoXuat } from './lenhXuat';

const goc: ThamSoXuat = {
  clip: [
    { tep: '/v/a [VI].mp4', a: 10, b: 20, coAm: true, amLuong: 1, vua: { kieu: 'gian' } },
    { tep: '/v/b.mov', a: 0, b: 5, coAm: false, amLuong: 1, vua: { kieu: 'nen-mo' } },
  ],
  rong: 1280,
  cao: 720,
  fps: 30,
  coTieng: true,
  dsPhu: '/tmp/ds.txt',
  phuDeMem: [{ duongDan: '/tmp/vi.srt', ngonNgu: 'vie', ten: 'Tiếng Việt' }],
  maHoa: 'libx264',
  chatLuong: '720p',
  ra: '/v/a [chỉnh sửa].mp4.part',
};
const loc = (a: string[]) => a[a.indexOf('-filter_complex') + 1];

describe('dungLenhXuat', () => {
  it('mỗi clip một đầu vào đã tua, concat đủ hình + tiếng, phủ chồng sau concat, map phụ đề', () => {
    const a = dungLenhXuat(goc);
    expect(a.slice(a.indexOf('-ss'), a.indexOf('-ss') + 6)).toEqual(['-ss', '10', '-t', '10', '-i', '/v/a [VI].mp4']);
    expect(a.filter((x) => x === '-i')).toHaveLength(4); // 2 clip + ảnh phủ + srt
    const l = loc(a);
    expect(l).toContain('[0:a]aresample=48000,aformat=channel_layouts=stereo,volume=1,apad,atrim=duration=10');
    expect(l).toContain('anullsrc=r=48000:cl=stereo,atrim=duration=5[a1]'); // clip không tiếng ⇒ im lặng đủ dài
    expect(l).toContain('[v0][a0][v1][a1]concat=n=2:v=1:a=1[vc][ac]');
    expect(l).toContain('[2:v]format=rgba');
    expect(l).toContain('[v1m][v1r]overlay=(W-w)/2:(H-h)/2');
    expect(a).toContain('3:s');
    expect(a.slice(-3)).toEqual(['-f', 'mp4', goc.ra]);
  });
  it('không tiếng ⇒ concat a=0, không mã hoá âm; clip tắt tiếng ⇒ im lặng', () => {
    const b = dungLenhXuat({ ...goc, coTieng: false, dsPhu: null, phuDeMem: [] });
    expect(loc(b)).toContain('concat=n=2:v=1:a=0[vc]');
    expect(b).not.toContain('-c:a');
    const c = dungLenhXuat({ ...goc, clip: [{ ...goc.clip[0], amLuong: 0 }] });
    expect(loc(c)).toContain('anullsrc');
  });
  it('cắt vùng theo từng clip', () => {
    const a = dungLenhXuat({ ...goc, rong: 1080, cao: 1920, clip: [{ ...goc.clip[0], vua: { kieu: 'cat', x: 656, y: 0, rong: 608, cao: 1080 } }] });
    expect(loc(a)).toContain('[0:v]crop=608:1080:656:0,scale=1080:1920');
  });
  it('videotoolbox dùng bitrate theo chất lượng', () => {
    const a = dungLenhXuat({ ...goc, maHoa: 'h264_videotoolbox', chatLuong: '1080p' });
    expect(a.join(' ')).toContain('-c:v h264_videotoolbox -b:v 10M');
  });
  it('chuỗi trống ⇒ báo lỗi rõ', () => {
    expect(() => dungLenhXuat({ ...goc, clip: [] })).toThrow(/trống/);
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
