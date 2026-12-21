import { describe, expect, it } from 'vitest';
import { docDacTinh, docTienDo, doiSoMaHoa, dungLenhXuat, thuTuMaHoa, vietDsPhu, type ThamSoXuat } from './lenhXuat';

const goc: ThamSoXuat = {
  clip: [
    { tep: '/v/a [VI].mp4', a: 10, b: 20, coAm: true, amLuong: 1, vua: { kieu: 'gian' } },
    { tep: '/v/b.mov', a: 0, b: 5, coAm: false, amLuong: 1, vua: { kieu: 'nen-mo' } },
  ],
  amPhu: [],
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
    expect(l).toContain('[v0][v1]concat=n=2:v=1:a=0[vg]');
    expect(l).toContain('[a0][a1]concat=n=2:v=0:a=1[ac]');
    expect(l).toContain('[2:v]format=rgba');
    expect(l).toContain('[v1m][v1r]overlay=(W-w)/2:(H-h)/2');
    expect(a).toContain('3:s');
    expect(a.slice(-3)).toEqual(['-f', 'mp4', goc.ra]);
  });
  it('không tiếng ⇒ concat a=0, không mã hoá âm; clip tắt tiếng ⇒ im lặng', () => {
    const b = dungLenhXuat({ ...goc, coTieng: false, dsPhu: null, phuDeMem: [] });
    expect(loc(b)).toContain('concat=n=2:v=1:a=0[vg]');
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
  it('HEVC phần cứng: hevc_videotoolbox + thẻ hvc1; lượt trung gian (chiHinh) vẫn H.264', () => {
    const a = dungLenhXuat({ ...goc, maHoa: 'hevc_videotoolbox', chatLuong: '1080p' }).join(' ');
    expect(a).toContain('-c:v hevc_videotoolbox -b:v 8M -tag:v hvc1');
    expect(doiSoMaHoa('hevc_videotoolbox', '720p').join(' ')).toContain('-b:v 4M');
    // Apple Silicon: chất lượng cố định thay cho bitrate đích (cảnh dễ nén không còn ngốn 10 Mbps).
    expect(doiSoMaHoa('h264_videotoolbox', '1080p', true).join(' ')).toBe('-c:v h264_videotoolbox -q:v 68 -profile:v high');
    expect(doiSoMaHoa('hevc_videotoolbox', '720p', true).join(' ')).toBe('-c:v hevc_videotoolbox -q:v 65 -tag:v hvc1');
    expect(dungLenhXuat({ ...goc, maHoa: 'h264_videotoolbox', vtQ: true }).join(' ')).not.toContain('-b:v 5M');
    const nen = dungLenhXuat({ ...goc, maHoa: 'hevc_videotoolbox', chiHinh: true }).join(' ');
    expect(nen).toContain('-c:v h264_videotoolbox -b:v 40M');
    expect(nen).not.toContain('hevc');
  });
  it('chuỗi bộ mã hoá: ưu tiên phần cứng, bộ sau là đường lùi, lọc theo thứ máy có', () => {
    const du = ['h264_videotoolbox', 'hevc_videotoolbox', 'libx264'];
    expect(thuTuMaHoa('tu-dong', du)).toEqual(['h264_videotoolbox', 'libx264']);
    expect(thuTuMaHoa('hevc', du)).toEqual(['hevc_videotoolbox', 'h264_videotoolbox', 'libx264']);
    expect(thuTuMaHoa('phan-mem', du)).toEqual(['libx264', 'h264_videotoolbox']);
    expect(thuTuMaHoa('hevc', ['libx264'])).toEqual(['libx264']); // Windows / Linux: không có VideoToolbox
    expect(thuTuMaHoa('tu-dong', [])).toEqual([]);
  });
  it('nhạc nền từ kho: lặp, chuẩn hoá, mờ dần, đặt đúng giây, trộn không chia nhỏ tiếng; bản không tiếng vẫn có nhạc', () => {
    const am = { tep: '/kho/nhac.mp3', a: 3, batDau: 2.5, dai: 10, lapLai: true, heSo: 0.15, moVao: 1, moRa: 2 };
    const a = dungLenhXuat({ ...goc, amPhu: [am] });
    expect(a.join(' ')).toContain('-stream_loop -1 -i /kho/nhac.mp3');
    const l = loc(a);
    expect(l).toContain('[4:a]aresample=48000,aformat=channel_layouts=stereo,atrim=start=3,asetpts=PTS-STARTPTS,atrim=duration=10,volume=0.15,afade=t=in:d=1,afade=t=out:st=8:d=2,adelay=2500:all=1[m0]');
    expect(l).toContain('[ac][m0]amix=inputs=2:duration=first:normalize=0');
    expect(a[a.indexOf('[vra]') + 2]).toBe('[alm]');
    const b = dungLenhXuat({ ...goc, coTieng: false, amPhu: [{ ...am, lapLai: false }] });
    expect(loc(b)).toContain('anullsrc=r=48000:cl=stereo,atrim=duration=15[ac]');
    expect(b).toContain('-c:a');
    expect(b.join(' ')).not.toContain('stream_loop');
  });
  it('clip dùng tiếng đã tách: đầu vào riêng tua cùng khúc, thay tiếng video', () => {
    const a = dungLenhXuat({ ...goc, dsPhu: null, phuDeMem: [], clip: [{ ...goc.clip[0], tepAm: '/tl/k.giong.m4a' }, goc.clip[1]] });
    expect(a.join(' ')).toContain('-ss 10 -t 10 -i /tl/k.giong.m4a');
    expect(loc(a)).toContain('[2:a]aresample=48000,aformat=channel_layouts=stereo,volume=1,apad,atrim=duration=10');
    expect(loc(a)).not.toContain('[0:a]');
  });
  it('xử lý tiếng: khử ồn giọng, nhạc nền lùi khi nói (sidechain), hiệu ứng không bị hạ, chuẩn hoá −14 LUFS', () => {
    const nhac = { tep: '/kho/n.mp3', a: 0, batDau: 0, dai: 15, lapLai: false, heSo: 0.3, moVao: 0, moRa: 0 };
    const sfx = { ...nhac, tep: '/kho/s.wav', dai: 1, kieu: 'sfx' as const };
    const a = dungLenhXuat({ ...goc, amPhu: [nhac, sfx], xuLyAm: { khuNhieu: true, giamNhacKhiNoi: true, lufs: -14 } });
    const l = loc(a);
    expect(l).toContain('[ac]afftdn=nr=12:nf=-40:tn=1,atrim=start_sample=1200,asetpts=PTS-STARTPTS,apad=whole_dur=15[acn]'); // bù 25 ms trễ của afftdn
    expect(l).toContain('[acn]asplit=2[gn][gk]');
    expect(l).toContain('[m0][gk]sidechaincompress=');
    expect(l).toContain('[gn][mnd][m1]amix=inputs=3:duration=first');
    expect(l).toContain('[am]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[aln]');
    expect(a[a.indexOf('[vra]') + 2]).toBe('[alm]');
    // Không âm thanh phụ: chỉ khử ồn + chuẩn hoá thẳng trên tiếng clip.
    const b = dungLenhXuat({ ...goc, xuLyAm: { khuNhieu: false, giamNhacKhiNoi: true, lufs: -14 } });
    expect(loc(b)).toContain('[ac]loudnorm=I=-14');
    expect(loc(b)).not.toContain('sidechain');
  });
  it('tốc độ + chuyển cảnh có tay cầm (thời lượng không đổi) + Ken Burns + hiệu ứng nhịp + màu', () => {
    const t: ThamSoXuat = {
      ...goc, dsPhu: null, phuDeMem: [],
      clip: [
        { ...goc.clip[0], buoc: [{ a: 10, b: 20, v: 2 }], thoiLuongNguon: 60 },
        { ...goc.clip[1], chuyen: { kieu: 'whip-trai', dai: 0.6 }, chuyenDong: 'zoom-vao', thoiLuongNguon: 5 },
      ],
      nhip: { n: { theo: 'beat', punch: 1, rung: 0, chop: 0.5, rgb: 0 }, moc: [1, 2] },
      mau: { m: { lut: 'mau/x.cube', lutTen: 'X', lutManh: 0.5, sang: 0, tuongPhan: 0.2, baoHoa: 0, nhietDo: 0.5, hat: 0.3, toiVien: 0.4, lopPhu: null }, lut: '/kho/mau/x.cube', lopPhu: null },
    };
    const a = dungLenhXuat(t);
    const j = a.join(' ');
    // Clip 1 (tốc độ 2) cần tay cầm sau 0,3 s dựng = 0,6 s nguồn; clip 2 bắt đầu từ 0 ⇒ không có tay cầm trước ⇒ giữ khung 0,3 s.
    expect(j).toContain('-ss 10 -t 10.6 -i /v/a [VI].mp4');
    expect(j).toContain('-ss 0 -t 5 -i /v/b.mov');
    const l = loc(a);
    expect(l).toContain('setpts=(PTS-STARTPTS)/2');
    expect(l).toContain('atempo=2');
    expect(l).toContain('tpad=start_mode=clone:start_duration=0.3');
    expect(l).toContain('xfade=transition=slideleft:duration=0.6:offset=4.7');
    expect(l).toContain("avgblur=sizeX=48:sizeY=1:enable='between(t,4.7,5.3)'");
    expect(l).toContain('zoompan=z=');
    expect(l).toContain("eq=brightness='0.225*(");
    expect(l).toContain("lut3d=file='/kho/mau/x.cube'");
    expect(l).toContain('blend=all_mode=normal:all_opacity=0.5');
    expect(l).toContain('trim=duration=10[vh]'); // 10/2 + 5 = 10 giây dựng
  });
  it('chuyển cảnh GL: lấy khung đuôi/đầu đúng như vào xfade; bản xuất phủ khung đã vẽ lên đúng khoảng', () => {
    const c = [{ ...goc.clip[0], thoiLuongNguon: 60 }, { ...goc.clip[1], a: 1, chuyen: { kieu: 'gl:Accordion', dai: 0.5 } }];
    const lay = dungLenhXuat({ ...goc, clip: c, coTieng: false, dsPhu: null, phuDeMem: [], layCanh: [{ i: 1, raA: '/t/a%04d.png', raB: '/t/b%04d.png' }] });
    const l = loc(lay);
    expect(l).toContain('[v0]null[cv0_0]');
    expect(l).toContain('[cv0_0]trim=start=9.75,setpts=PTS-STARTPTS,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv,format=rgba,format=rgb24[ga1]'); // luồng 10,25 s (kèm tay cầm 0,25) ⇒ đuôi 0,5 s
    expect(l).toContain('[cv1_0]trim=duration=0.5,setpts=PTS-STARTPTS,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv,format=rgba,format=rgb24[gb1]');
    expect(lay.slice(-10)).toEqual(['-map', '[gb1]', '-an', '-f', 'image2', '-start_number', '0', '-pix_fmt', 'rgb24', '/t/b%04d.png']);
    expect(lay).not.toContain('-c:v');
    const xuat = dungLenhXuat({ ...goc, clip: c, chuyenGL: [{ i: 1, mau: '/t/g%04d.png' }] });
    const lx = loc(xuat);
    expect(xuat.join(' ')).toContain('-framerate 30 -start_number 0 -i /t/g%04d.png');
    // KHUNG047: offset đúng mép ô lưới (nối − d/2 = 9,75 s = ô 292,5 ⇒ ô 293 = 9,7667 s, làm tròn mili giây XUỐNG) — cùng ô
    // xfade vẫn trộn từ trước (khung đầu có pts ≥ 9,75), giờ ghi rõ để clip sau không trễ khi phần lẻ < ½.
    expect(lx).toContain('xfade=transition=fade:duration=0.5:offset=9.766[vg]');
    expect(lx).toMatch(/\[4:v\]scale=1280:720,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv,format=yuv420p,setpts=PTS-STARTPTS\+9\.766\/TB\[gl1\]/);
    expect(lx).toContain("[vg][gl1]overlay=0:0:eof_action=pass:enable='between(t,9.766,10.249)'[vgl1]");
    expect(lx).toContain('[vgl1]format=yuv420p');
  });
  it('video phủ: B-roll phủ kín khung, PiP bo góc + phông xanh, đặt đúng giây, trước màu toàn bài', () => {
    const a = dungLenhXuat({ ...goc, videoPhu: [
      { tep: '/v/broll.mp4', a: 3, b: 5, batDau: 2, vua: 'phu', x: 0.5, y: 0.5, rong: 1, bo: 0, khoaMau: null },
      { tep: '/v/pip.mov', a: 0, b: 4, batDau: 6, vua: 'khung', x: 0.75, y: 0.25, rong: 0.4, bo: 24, khoaMau: { mau: '#00ff00', nguong: 0.3, mem: 0.1 } },
    ] });
    expect(a.join(' ')).toContain('-ss 3 -t 2 -i /v/broll.mp4 -ss 0 -t 4 -i /v/pip.mov');
    const l = loc(a);
    expect(l).toContain("[4:v]setpts='PTS-STARTPTS+clip(STARTPTS,0,0.1/TB)+2/TB',fps=30,scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1,format=yuva420p,tpad=stop_mode=clone:stop=2[vp0]");
    expect(l).toContain("[vg][vp0]overlay=x=0:y=0:eof_action=pass:format=auto:enable='gte(t,1.9995)*lt(t,3.9995)'[vpo0]");
    expect(l).toContain('scale=512:-2,setsar=1,format=yuva420p,chromakey=color=0x00ff00:similarity=0.3:blend=0.1,geq=');
    expect(l).toContain("[vpo0][vp1]overlay=x=960-overlay_w/2:y=180-overlay_h/2:eof_action=pass:format=auto:enable='gte(t,5.9995)*lt(t,9.9995)'[vpo1]");
    expect(l).toContain('[vpo1]format=yuv420p');
  });
  it('chuỗi trống ⇒ báo lỗi rõ', () => {
    expect(() => dungLenhXuat({ ...goc, clip: [] })).toThrow(/trống/);
  });
});

describe('MAU043 — nguồn ma trận 601 (SD thiếu thẻ…) đổi sang 709 ngay đầu vào', () => {
  const T601 = 'zscale=matrixin=170m:matrix=709:range=limited,format=yuv420p';
  it('clip 601 ⇒ [i:v] qua zscale trước mọi khâu; clip 709 / không ghi ⇒ lệnh y như cũ', () => {
    const cu = loc(dungLenhXuat(goc));
    expect(cu).not.toContain('zscale');
    const c601 = { ...goc, clip: goc.clip.map((c, i) => (i === 1 ? { ...c, maTran: '601' as const } : c)) };
    const l = loc(dungLenhXuat(c601));
    expect(l).toContain(`[1:v]${T601}[vhdr1]`);
    expect(l.split(';').filter((x) => x.startsWith('[0:v]')).join(';')).not.toContain('zscale');
    expect(loc(dungLenhXuat({ ...goc, clip: goc.clip.map((c) => ({ ...c, maTran: '709' as const })) }))).toBe(cu);
  });
  it('HDR thắng ma trận; làm nét K3 đọc luồng đã đổi', () => {
    const l = loc(dungLenhXuat({ ...goc, clip: [{ ...goc.clip[0], maTran: '601', net: 'unsharp=5:5:0.8' }] }));
    expect(l).toContain(`[0:v]${T601}[vhdr0]`);
    expect(l).toContain('[vhdr0]unsharp=5:5:0.8[vnet0]');
    const h = loc(dungLenhXuat({ ...goc, clip: [{ ...goc.clip[0], maTran: '601', hdr: 'hlg' }] }));
    expect(h).toContain('[0:v]zscale=transferin=arib-std-b67');
    expect(h).not.toContain('matrixin=170m');
  });
  it('video phủ 601 ⇒ đổi đầu chuỗi của nó', () => {
    const vp = { tep: '/b.mp4', a: 0, b: 2, batDau: 1, vua: 'phu' as const, x: 0.5, y: 0.5, rong: 1, bo: 0, khoaMau: null };
    const l = loc(dungLenhXuat({ ...goc, videoPhu: [{ ...vp, maTran: '601' }] }));
    expect(l).toMatch(new RegExp(`\\[\\d+:v\\]${T601.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')},setpts='PTS-STARTPTS`));
    expect(loc(dungLenhXuat({ ...goc, videoPhu: [vp] }))).not.toContain('zscale');
  });
});

describe('vietDsPhu / docTienDo / docDacTinh', () => {
  it('danh sách concat lặp mục cuối, thoát dấu nháy', () => {
    expect(vietDsPhu([{ tep: "/t/k0.png", dai: 2 }, { tep: "/t/it's.png", dai: 1.5 }])).toBe(
      "ffconcat version 1.0\nfile '/t/k0.png'\noption framerate 1000\nduration 1.998\nfile '/t/it'\\''s.png'\noption framerate 1000\nduration 1.502\nfile '/t/it'\\''s.png'\noption framerate 1000\n",
    );
  });
  it('khung 1/30 s không trôi: mốc đổi ảnh thứ k nằm ngay TRƯỚC k/30 (≤ 2,5 ms), không bao giờ sau', () => {
    const buoc = 1 / 30;
    // Mốc như `chiaKhungPhu` sinh ra: k/30 làm tròn 1e-6.
    const moc = Array.from({ length: 901 }, (_, k) => Math.round(k * buoc * 1e6) / 1e6);
    const ds = moc.slice(1).map((b, i) => ({ tep: `/t/k${i}.png`, dai: b - moc[i] }));
    const dai = vietDsPhu(ds).split('\n').filter((d) => d.startsWith('duration ')).map((d) => Number(d.slice(9)));
    let t = 0;
    for (let k = 1; k < 900; k += 1) {
      t += dai[k - 1];
      expect(t).toBeLessThanOrEqual(k / 30);
      expect(k / 30 - t).toBeLessThan(0.0025);
    }
  });
  it('đọc tiến độ', () => {
    expect(docTienDo('out_time_us=12500000')).toBe(12.5);
    expect(docTienDo('frame=10')).toBeNull();
  });
  it('đọc thời lượng + kích thước', () => {
    const s = '  Duration: 00:27:25.03, start: 0.000000, bitrate: 841 kb/s\n  Stream #0:0[0x1](und): Video: h264 (High) (avc1 / 0x31637661), yuv420p(tv, bt709, progressive), 1920x1080 [SAR 1:1 DAR 16:9], 700 kb/s, 30 fps';
    expect(docDacTinh(s)).toEqual({ thoiLuong: 1645.03, rong: 1920, cao: 1080, codec: 'h264', coAm: false, hdr: null, maTran: '709' });
    expect(docDacTinh(`${s}\n  Stream #0:1[0x2](und): Audio: aac (LC), 48000 Hz, stereo`).coAm).toBe(true);
    expect(docDacTinh('rác')).toEqual({ thoiLuong: null, rong: null, cao: null, codec: null, coAm: false, hdr: null, maTran: '709' });
  });

  it('tách người: lượt 1 chỉ hình nền; lượt 2 dùng nền sẵn, xoá phông theo đoạn, chữ sau người dán người lên trên', () => {
    const a1 = dungLenhXuat({ ...goc, chiHinh: true, dsPhu: null, phuDeMem: [], ra: '/tmp/nen.mp4' });
    expect(a1).toContain('-an');
    expect(a1[a1.indexOf('-map') + 1]).toBe('[vc]');
    expect(a1[a1.length - 1]).toBe('/tmp/nen.mp4');
    const a2 = dungLenhXuat({ ...goc, nenSan: '/tmp/nen.mp4', tachNguoi: { mat: '/tmp/mat.mkv', dsPhuSau: '/tmp/sau.txt', xoaPhong: [{ a: 3, b: 7, kieu: 'mo' }] } });
    const l = loc(a2);
    expect(l).not.toContain('[0:v]'); // chuỗi hình bỏ qua — dùng nền sẵn
    expect(l).toMatch(/\[\d+:v\]setpts=PTS-STARTPTS,fps=30,format=yuv420p,trim=duration=15\[vc\]/);
    expect(l).toContain("overlay=enable='between(t,3,7)'");
    expect(l).toContain('[sn1][mk1]alphamerge[sng]');
    expect(l).toContain('[vsn][phu]overlay');
    expect(a2.filter((x) => x === '-i')).toHaveLength(7); // 2 clip + phủ + srt + nền + mặt nạ + phủ sau
  });

  it('tầng hoà trộn: trộn cả khung theo chế độ rồi giữ chỗ có hình bằng alpha, trước lớp phủ thường', () => {
    const a = dungLenhXuat({ ...goc, tangHoa: [{ ds: '/tmp/h0.txt', che: 'screen' }, { ds: '/tmp/h1.txt', che: 'bad mode;' }] });
    const l = loc(a);
    expect(a.filter((x) => x === '/tmp/h0.txt')).toHaveLength(1);
    expect(a).not.toContain('/tmp/h1.txt'); // tên chế độ lạ bị loại (không chèn được vào filtergraph)
    expect(l).toContain('[hg0][hr0]blend=all_mode=screen[hx0]');
    expect(l).toContain('[hx0][hm0]alphamerge,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv,format=yuva420p[hy0]');
    expect(l.indexOf('[ho0]')).toBeLessThan(l.indexOf('[phu]overlay'));
  });
  it('chiTieng (I6b): chỉ map tiếng đã trộn + chuẩn LUFS, không hình, không phủ, đúng bộ mã hoá', () => {
    const nhac = { tep: '/k/nhac.mp3', a: 0, batDau: 0, dai: 15, lapLai: true, heSo: 0.5, moVao: 0, moRa: 0, kieu: 'nhac' as const };
    for (const [dd, ma, f] of [['m4a', 'aac', 'ipod'], ['mp3', 'libmp3lame', 'mp3'], ['wav', 'pcm_s16le', 'wav']] as const) {
      const a = dungLenhXuat({ ...goc, dsPhu: '/tmp/ds.txt', amPhu: [nhac], xuLyAm: { khuNhieu: false, giamNhacKhiNoi: true, lufs: -14 }, ra: `/v/a [âm thanh].${dd}.part`, chiTieng: dd });
      const l = loc(a);
      expect(l).toContain('loudnorm=I=-14');
      expect(l).toContain('[a0][a1]concat=n=2:v=0:a=1[ac]');
      expect(l).not.toMatch(/concat=n=2:v=1|overlay|scale=|\[vg\]/);
      expect(a).not.toContain('/tmp/ds.txt');
      expect(a).toContain('-vn');
      expect(a[a.indexOf('-c:a') + 1]).toBe(ma);
      expect(a.slice(-3)).toEqual(['-f', f, `/v/a [âm thanh].${dd}.part`]);
      expect(a.filter((x) => x === '-map')).toHaveLength(1);
    }
    expect(() => dungLenhXuat({ ...goc, coTieng: false, chiTieng: 'm4a' })).toThrow(/không có tiếng/);
  });
});
