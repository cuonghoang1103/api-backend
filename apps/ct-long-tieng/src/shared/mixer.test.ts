import { describe, expect, it } from 'vitest';
import {
  apPreset, bieuThucKf, catKf, chanFfmpeg, chuanHoaDai, chuanHoaKfAm, chuanHoaMixer, chuoiKenhFfmpeg, DAI_MAC_DINH, daiCoTacDung, datDiemKf, dbTaiKf,
  heSoKf, kenhCua, kfHaDoan, lufsCuaKhoi, MASTER_MAC_DINH, mixerCoTacDung, PRESET_KENH, suaKenh, timPreset,
} from './mixer';
import { BoXuLyKenh, ChanDinh, dapTuyenEq, DongHo } from './mixerDsp';
import { apDung } from './lenh';
import { chuanHoaDuAn, duAnMoi } from './duAn';
import { dungLenhXuat, type ThamSoXuat } from './lenhXuat';

const sin = (f: number, bien: number, n = 48000) => Float32Array.from({ length: n }, (_, i) => bien * Math.sin((2 * Math.PI * f * i) / 48000));
const rmsDb = (a: Float32Array, tu = 0) => { let s = 0; for (let i = tu; i < a.length; i += 1) s += a[i] * a[i]; return 10 * Math.log10(s / (a.length - tu)); };
const chay = (k: Parameters<typeof chuanHoaDai>[0], L: Float32Array) => { const a = L.slice(); const b = L.slice(); new BoXuLyKenh(chuanHoaDai(k)).chay(a, b); return a; };

describe('mixer — mô hình', () => {
  it('chuẩn hoá: thiếu ⇒ undefined; dải rác ⇒ mặc định; kẹp số; ghi tắt true/false cho khối', () => {
    expect(chuanHoaMixer(undefined)).toBeUndefined();
    expect(chuanHoaMixer('x')).toBeUndefined();
    expect(chuanHoaDai(null)).toEqual(DAI_MAC_DINH);
    const k = chuanHoaDai({ amLuong: 99, nen: true, eq: { bat: true, bang: [null, { g: 40, f: 5 }] }, chan: { tran: 3 } });
    expect(k.amLuong).toBe(12);
    expect(k.nen.bat).toBe(true);
    expect(k.eq.bang[0]).toEqual(DAI_MAC_DINH.eq.bang[0]);
    expect(k.eq.bang[1]).toMatchObject({ g: 24, f: 20, kieu: 'dinh' });
    expect(k.chan.tran).toBe(0);
    const m = chuanHoaMixer({ kenh: { giong: { nen: { bat: true } }, la: {} }, master: { lufs: -16 } })!;
    expect(Object.keys(m.kenh)).toEqual(['giong']);
    expect(m.master).toEqual({ chan: { bat: true, tran: -2 }, lufs: -16 });
  });
  it('dải trung tính không có tác dụng ⇒ không có chuỗi ffmpeg', () => {
    expect(daiCoTacDung(DAI_MAC_DINH)).toBe(false);
    expect(chuoiKenhFfmpeg(DAI_MAC_DINH)).toBeNull();
    expect(chuoiKenhFfmpeg(chuanHoaDai({ eq: { bat: true } }))).toBeNull(); // EQ bật nhưng mọi băng 0 dB
    expect(mixerCoTacDung({ kenh: { giong: DAI_MAC_DINH }, master: MASTER_MAC_DINH })).toBe(false);
    expect(kenhCua({ kenh: { giong: DAI_MAC_DINH }, master: MASTER_MAC_DINH }, 'giong')).toBeNull();
  });
  it('chuỗi ffmpeg đúng thứ tự: EQ → nén → cổng → de-esser → chặn → cần gạt', () => {
    const s = chuoiKenhFfmpeg(PRESET_KENH[0].dai)!;
    const vt = ['lowshelf=', 'equalizer=', 'highshelf=', 'acompressor=', 'agate=', 'deesser=', 'alimiter='].map((x) => s.indexOf(x));
    expect(vt.every((x) => x >= 0)).toBe(true);
    expect([...vt].sort((a, b) => a - b)).toEqual(vt);
    expect(s).toContain('lowshelf=f=90:t=q:w=0.71:g=-6');
    expect(s).toContain('acompressor=threshold=0.0794328:ratio=3:attack=8:release=120:makeup=2.23872');
    expect(chuoiKenhFfmpeg(chuanHoaDai({ amLuong: -3 }))).toBe('volume=-3dB');
    expect(chuoiKenhFfmpeg(chuanHoaDai({ tat: true, nen: true }))).toBe('volume=0');
    expect(chanFfmpeg(-6)).toBe('alimiter=limit=0.501187:attack=5:release=50:level=false:latency=true');
  });
  it('preset: tìm theo mã / tên, áp giữ trạng thái tắt, sửa tay bỏ nhãn preset (chỉ kéo cần gạt thì giữ)', () => {
    expect(timPreset('Giọng podcast')?.ma).toBe('giong-podcast');
    expect(apPreset(undefined, 'giong', 'khong-co').loi).toMatch(/Không có preset/);
    let m = apPreset(undefined, 'giong', 'giong-podcast').mixer;
    expect(m.kenh.giong?.preset).toBe('giong-podcast');
    m = suaKenh(m, 'giong', { amLuong: -2 });
    expect(m.kenh.giong?.preset).toBe('giong-podcast');
    m = suaKenh(m, 'giong', { nen: { tiLe: 5 } });
    expect(m.kenh.giong?.preset).toBeUndefined();
    expect(m.kenh.giong?.nen).toMatchObject({ bat: true, tiLe: 5, nguong: -22 });
    m = suaKenh(m, 'master', { lufs: -16, chan: { tran: -1 } });
    expect(m.master).toEqual({ chan: { bat: true, tran: -1 }, lufs: -16 });
    expect(apPreset(m, 'giong', null).mixer.kenh.giong).toBeUndefined();
  });
});

describe('mixer — keyframe âm lượng', () => {
  it('chuẩn hoá: sắp, kẹp, bỏ trùng mốc; nhận cả {t, db}', () => {
    expect(chuanHoaKfAm([[3, -100], [1, 0], { t: 2, db: 20 }, [2.004, 5], ['x', 1], [-1, 0]])).toEqual([[1, 0], [2, 5], [3, -60]]);
    expect(chuanHoaKfAm([])).toBeUndefined();
  });
  it('nội suy tuyến tính theo dB, giữ mức hai đầu', () => {
    const kf = chuanHoaKfAm([[1, 0], [2, -12], [5, -12], [6, 0]])!;
    expect(dbTaiKf(kf, 0)).toBe(0);
    expect(dbTaiKf(kf, 1.5)).toBeCloseTo(-6);
    expect(dbTaiKf(kf, 3)).toBe(-12);
    expect(dbTaiKf(kf, 9)).toBe(0);
    expect(heSoKf(kf, 3)).toBeCloseTo(0.2512, 3);
    expect(heSoKf(undefined, 3)).toBe(1);
  });
  it('biểu thức ffmpeg là tổng phẳng các đoạn clip()', () => {
    expect(bieuThucKf(undefined)).toBeNull();
    expect(bieuThucKf([[1, 0], [2, -12], [5, -12], [6, 0]])).toBe('pow(10\\,(0-12*clip((t-1)/1\\,0\\,1)+12*clip((t-5)/1\\,0\\,1))/20)');
  });
  it('hạ một đoạn: 4 điểm quanh khoảng, giữ điểm ngoài', () => {
    expect(kfHaDoan(undefined, 10, 13, -12)).toEqual([[10, 0], [10.3, -12], [12.7, -12], [13, 0]]);
    expect(kfHaDoan([[0, -3], [20, -3]], 10, 13, -12, 0.5)).toEqual([[0, -3], [10, -3], [10.5, -15], [12.5, -15], [13, -3], [20, -3]]);
  });
  it('cắt clip: hai nửa giữ mức tại chỗ cắt; thêm / dời điểm', () => {
    const [a, b] = catKf([[0, 0], [4, -12]], 2);
    expect(a).toEqual([[0, 0], [2, -6]]);
    expect(b).toEqual([[0, -6], [2, -12]]);
    expect(datDiemKf([[1, 0]], 1.01, -5)).toEqual([[1.01, -5]]);
  });
});

describe('mixer — DSP xem trước', () => {
  it('EQ: chuông +6 dB ở 1 kHz nâng đúng 6 dB, xa tần số thì gần 0', () => {
    const k = { eq: { bat: true, bang: [null, { f: 1000, g: 6, q: 1 }] } };
    expect(rmsDb(chay(k, sin(1000, 0.1)), 24000) - rmsDb(sin(1000, 0.1), 24000)).toBeCloseTo(6, 1);
    expect(Math.abs(rmsDb(chay(k, sin(60, 0.1)), 24000) - rmsDb(sin(60, 0.1), 24000))).toBeLessThan(0.2);
    expect(dapTuyenEq(chuanHoaDai(k).eq.bang, 1000)).toBeCloseTo(6, 2);
  });
  it('máy nén 4:1 ngưỡng −20: sin −8 dBFS (RMS −11) bị hạ; sin rất nhỏ thì nguyên', () => {
    const k = { nen: { bat: true, nguong: -20, tiLe: 4, tanCong: 5, nha: 100, bu: 0 } };
    const to = sin(500, 0.4); const nho = sin(500, 0.005);
    const giam = rmsDb(chay(k, to), 24000) - rmsDb(to, 24000);
    expect(giam).toBeLessThan(-5);
    expect(giam).toBeGreaterThan(-9);
    expect(Math.abs(rmsDb(chay(k, nho), 24000) - rmsDb(nho, 24000))).toBeLessThan(0.01);
  });
  it('cổng ồn: dưới ngưỡng hạ đúng `giam`, trên ngưỡng nguyên', () => {
    const k = { cong: { bat: true, nguong: -40, giam: -18, tanCong: 5, nha: 100 } };
    const nho = sin(500, 0.001); const to = sin(500, 0.3);
    expect(rmsDb(chay(k, nho), 24000) - rmsDb(nho, 24000)).toBeCloseTo(-18, 0);
    expect(Math.abs(rmsDb(chay(k, to), 24000) - rmsDb(to, 24000))).toBeLessThan(0.01);
  });
  it('chặn đỉnh: không mẫu nào vượt trần; dưới trần giữ nguyên (chỉ trễ)', () => {
    const c = new ChanDinh(-6);
    const L = sin(300, 0.9); const R = L.slice();
    c.chay(L, R);
    expect(Math.max(...L.map(Math.abs))).toBeLessThanOrEqual(10 ** (-6 / 20) + 1e-6);
    const c2 = new ChanDinh(-1); const a = sin(300, 0.2); const goc = a.slice(); const b = a.slice();
    c2.chay(a, b);
    expect(a[c2.doTre + 1000]).toBeCloseTo(goc[1000], 6);
  });
  it('cần gạt + tắt', () => {
    expect(rmsDb(chay({ amLuong: -6 }, sin(500, 0.2))) - rmsDb(sin(500, 0.2))).toBeCloseTo(-6, 3);
    expect(Math.max(...chay({ tat: true }, sin(500, 0.2)))).toBe(0);
  });
  it('đồng hồ: sin 997 Hz −20 dBFS hai kênh ⇒ ≈ −20 LUFS… (K ≈ 0 dB ở 1 kHz, hai kênh +3) và đỉnh 0,1', () => {
    const d = new DongHo();
    const L = sin(997, 0.1, 48000);
    const kh = [];
    for (let i = 0; i < L.length; i += 128) kh.push(...d.do(L.subarray(i, i + 128), L.subarray(i, i + 128)));
    expect(kh.length).toBe(10);
    expect(kh[5].dinh).toBeCloseTo(0.1, 3);
    // BS.1770: sin 997 Hz biên A ở cả hai kênh ⇒ −0,691 + 10·log10(2·A²/2) = 20·log10(A) − 0,69 (+ K ≈ +0,7 dB ở 1 kHz) ≈ −20 LUFS.
    expect(lufsCuaKhoi(kh.map((x) => x.nangLuong), 4)).toBeCloseTo(-20, 0);
    expect(lufsCuaKhoi([], 4)).toBe(-Infinity);
  });
});

describe('mixer — lệnh + bản xuất', () => {
  const d0 = chuanHoaDuAn({ ...duAnMoi(30), amPhu: [{ id: 'n1', khoId: 'k', tep: 'am/nhac.mp3', kieu: 'nhac', batDau: 5, ketThuc: 25, thoiLuongTep: 60 }, { id: 's1', khoId: 'k', tep: 'am/ting.wav', kieu: 'sfx', batDau: 2, ketThuc: 3, thoiLuongTep: 1 }] });
  it('datKenhAm / apPresetKenh: gộp đè, kênh lạ ⇒ lỗi; dự án cũ không có mixer', () => {
    expect(d0.amThanh.mixer).toBeUndefined();
    const r = apDung(d0, { loai: 'apPresetKenh', kenh: 'giong', preset: 'Giọng podcast' });
    expect(r.duAn.amThanh.mixer?.kenh.giong?.preset).toBe('giong-podcast');
    const r2 = apDung(r.duAn, { loai: 'datKenhAm', kenh: 'nhac', thayDoi: { amLuong: -4, chan: { bat: true, tran: -6 } } });
    expect(r2.duAn.amThanh.mixer?.kenh.nhac).toMatchObject({ amLuong: -4, chan: { bat: true, tran: -6 } });
    expect(r2.duAn.amThanh.mixer?.kenh.giong?.preset).toBe('giong-podcast');
    expect(apDung(d0, { loai: 'datKenhAm', kenh: 'la' as never, thayDoi: { amLuong: 1 } }).loi).toBeTruthy();
    expect(apDung(d0, { loai: 'apPresetKenh', kenh: 'giong', preset: 'la' }).loi).toMatch(/Không có preset/);
    expect(apDung(r.duAn, { loai: 'datKenhAm', kenh: 'master', thayDoi: { lufs: -16 } }).duAn.amThanh.mixer?.master.lufs).toBe(-16);
  });
  it('datKeyframeAm: theo id, theo kênh + khoảng giây DỰNG, xoá; cắt clip thì chia đường', () => {
    const r = apDung(d0, { loai: 'datKeyframeAm', kenh: 'nhac', ha: { tu: 10, den: 13, db: -12 } });
    expect(r.duAn.amPhu[0].kfAm).toEqual([[5, 0], [5.3, -12], [7.7, -12], [8, 0]]); // tính từ batDau = 5
    expect(r.duAn.amPhu[1].kfAm).toBeUndefined();
    expect(apDung(d0, { loai: 'datKeyframeAm', kenh: 'sfx', ha: { tu: 10, den: 13, db: -12 } }).loi).toMatch(/Không có khối/);
    const r2 = apDung(d0, { loai: 'datKeyframeAm', id: 'c1', diem: [[0, 0], [4, -12]] });
    expect(r2.duAn.chuoi[0].kfAm).toEqual([[0, 0], [4, -12]]);
    const r3 = apDung(r2.duAn, { loai: 'catTai', t: 2 });
    expect(r3.duAn.chuoi.map((c) => c.kfAm)).toEqual([[[0, 0], [2, -6]], [[0, -6], [2, -12]]]);
    expect(apDung(r2.duAn, { loai: 'datKeyframeAm', id: 'c1', diem: null }).duAn.chuoi[0].kfAm).toBeUndefined();
    expect(apDung(d0, { loai: 'datKeyframeAm', id: 'khong-co', diem: [] }).loi).toBeTruthy();
  });
  const ts = (them: Partial<ThamSoXuat> = {}): ThamSoXuat => ({
    clip: [{ tep: '/v.mp4', a: 0, b: 10, coAm: true, amLuong: 1, vua: { kieu: 'gian' } }],
    amPhu: [{ tep: '/n.mp3', a: 0, batDau: 0, dai: 10, lapLai: false, heSo: 0.5, moVao: 0, moRa: 0, kieu: 'nhac' }, { tep: '/s.wav', a: 0, batDau: 1, dai: 1, lapLai: false, heSo: 1, moVao: 0, moRa: 0, kieu: 'sfx' }],
    rong: 1920, cao: 1080, fps: 30, coTieng: true, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '1080p', ra: '/ra.mp4',
    xuLyAm: { khuNhieu: false, giamNhacKhiNoi: true, lufs: -14 }, ...them,
  });
  const loc = (t: ThamSoXuat) => { const a = dungLenhXuat(t); return a[a.indexOf('-filter_complex') + 1]; };
  it('KHÔNG có mixer / mixer trung tính ⇒ lệnh xuất y như cũ', () => {
    const cu = dungLenhXuat(ts());
    expect(dungLenhXuat(ts({ xuLyAm: { khuNhieu: false, giamNhacKhiNoi: true, lufs: -14, mixer: { kenh: { giong: DAI_MAC_DINH, nhac: DAI_MAC_DINH }, master: MASTER_MAC_DINH } } }))).toEqual(cu);
    expect(loc(ts())).toContain('[ac]asplit=2[gn][gk];[m0][gk]sidechaincompress');
    expect(loc(ts())).toContain('[gn][mnd][m1]amix=inputs=3');
  });
  it('có mixer: giọng qua dải trước khi khoá ducking, nhạc qua dải TRƯỚC ducking, hiệu ứng qua dải, master theo trần', () => {
    const mixer = chuanHoaMixer({ kenh: { giong: PRESET_KENH[0].dai, nhac: PRESET_KENH[2].dai, sfx: { amLuong: -6 } }, master: { chan: { tran: -1 }, lufs: -16 } })!;
    const s = loc(ts({ xuLyAm: { khuNhieu: false, giamNhacKhiNoi: true, lufs: -16, mixer } }));
    expect(s).toContain(`[ac]${chuoiKenhFfmpeg(mixer.kenh.giong)}[kgk];`);
    expect(s).toContain(`[m0]${chuoiKenhFfmpeg(mixer.kenh.nhac)}[knk];`);
    expect(s).toContain('[m1]volume=-6dB[ksk];');
    expect(s).toContain('[kgk]asplit=2[gn][gk];[knk][gk]sidechaincompress');
    expect(s).toContain('[gn][mnd][ksk]amix=inputs=3');
    expect(s).toContain('loudnorm=I=-16');
    expect(s).toContain(`[aln]${chanFfmpeg(-1)}[alm]`);
  });
  it('keyframe ⇒ volume eval=frame sau khi đặt lại mốc thời gian; tách kênh ⇒ thêm đầu ra WAV', () => {
    const t = ts({ tachKenh: { giong: '/g.wav', nhac: '/n.wav', sfx: '/s.wav', master: '/m.wav' } });
    t.clip[0].kfAm = [[0, 0], [4, -12]];
    t.amPhu[0].kfAm = [[1, 0], [2, -12]];
    const a = dungLenhXuat(t);
    const s = a[a.indexOf('-filter_complex') + 1];
    expect(s).toContain("asetpts=PTS-STARTPTS,volume=eval=frame:volume='pow(10\\,(0-12*clip((t-0)/4\\,0\\,1))/20)'[a0]");
    expect(s).toContain("volume=0.5,volume=eval=frame:volume='pow(10\\,(0-12*clip((t-1)/1\\,0\\,1))/20)',adelay=0:all=1[m0]");
    expect(s).toContain('[ac]asplit=2[kgx][kgt]');
    expect(a.join(' ')).toContain('-map [kgt] -vn -c:a pcm_f32le -f wav /g.wav -map [knt] -vn -c:a pcm_f32le -f wav /n.wav -map [kst] -vn -c:a pcm_f32le -f wav /s.wav -map [almt] -vn -c:a pcm_f32le -f wav /m.wav');
  });
});
