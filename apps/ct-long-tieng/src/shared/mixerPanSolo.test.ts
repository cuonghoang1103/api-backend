/**
 * MIXER-PSM 16/12 — pan / solo / cần gạt master: mô hình, lệnh + ⌘Z, bộ lọc ffmpeg của bản xuất, DSP xem trước, dự án cũ.
 */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  apPreset, chuanHoaDai, chuanHoaMaster, chuanHoaMixer, chuoiKenhFfmpeg, coSolo, DAI_MAC_DINH, gatMaster, heSoPan, kenhCua,
  MASTER_MAC_DINH, mixerCoTacDung, panFfmpeg, suaKenh,
} from './mixer';
import { BoXuLyKenh } from './mixerDsp';
import { apDung, ghiLichSu, hoanTac, lamLai, type LichSu } from './lenh';
import { chuanHoaDuAn, duAnMoi, type DuAn } from './duAn';
import { dungLenhXuat, type ThamSoXuat } from './lenhXuat';

const sin = (n = 4800) => Float32Array.from({ length: n }, (_, i) => 0.5 * Math.sin((2 * Math.PI * 1000 * i) / 48000));
const rms = (a: Float32Array) => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / a.length);

describe('pan', () => {
  it('hệ số: giữa = [1,1], trái hẳn = [1,0], phải hẳn = [0,1], −50 ⇒ phải −5,3 dB; không bao giờ > 1', () => {
    expect(heSoPan(undefined)).toEqual([1, 1]);
    expect(heSoPan(0)).toEqual([1, 1]);
    expect(heSoPan(-100)).toEqual([1, 0]);
    expect(heSoPan(100)).toEqual([0, 1]);
    const [l, r] = heSoPan(-50);
    expect(l).toBe(1);
    expect(20 * Math.log10(r)).toBeCloseTo(-5.33, 1);
    for (let p = -100; p <= 100; p += 5) for (const g of heSoPan(p)) { expect(g).toBeGreaterThanOrEqual(0); expect(g).toBeLessThanOrEqual(1); }
    expect(heSoPan(-300)).toEqual([1, 0]);
  });
  it('bộ lọc ffmpeg: ép stereo rồi pan; giữa ⇒ không có gì', () => {
    expect(panFfmpeg(0)).toBeNull();
    expect(panFfmpeg(-100)).toBe('aformat=channel_layouts=stereo,pan=stereo|c0=1*c0|c1=0*c1');
    expect(chuoiKenhFfmpeg(chuanHoaDai({ pan: -100 }))).toBe('aformat=channel_layouts=stereo,pan=stereo|c0=1*c0|c1=0*c1');
    // pan đứng SAU cần gạt
    expect(chuoiKenhFfmpeg(chuanHoaDai({ amLuong: -3, pan: 40 }))).toMatch(/^volume=-3dB,aformat=channel_layouts=stereo,pan=stereo\|c0=0\.\d+\*c0\|c1=1\*c1$/);
    // tắt tiếng thắng pan
    expect(chuoiKenhFfmpeg(chuanHoaDai({ tat: true, pan: -100 }))).toBe('volume=0');
  });
  it('DSP xem trước dùng cùng hệ số: trái hẳn ⇒ kênh phải im, kênh trái nguyên', () => {
    const L = sin(); const R = sin();
    new BoXuLyKenh(chuanHoaDai({ pan: -100 })).chay(L, R);
    expect(rms(R)).toBe(0);
    expect(rms(L)).toBeCloseTo(rms(sin()), 6);
    const L2 = sin(); const R2 = sin();
    new BoXuLyKenh(chuanHoaDai({ pan: 60, amLuong: -6 })).chay(L2, R2);
    const [gl, gr] = heSoPan(60);
    const g = Math.pow(10, -6 / 20);
    expect(rms(L2)).toBeCloseTo(rms(sin()) * g * gl, 6);
    expect(rms(R2)).toBeCloseTo(rms(sin()) * g * gr, 6);
  });
});

describe('mô hình — trường tuỳ chọn, dự án cũ', () => {
  it('giá trị mặc định KHÔNG được ghi ra (pan 0 / solo false / master 0 dB) ⇒ dự án cũ y nguyên', () => {
    expect(chuanHoaDai({ pan: 0, solo: false })).toEqual(DAI_MAC_DINH);
    expect(chuanHoaMaster({ amLuong: 0 })).toEqual(MASTER_MAC_DINH);
    expect(chuanHoaDai({ pan: -37.4 }).pan).toBe(-37);
    expect(chuanHoaDai({ pan: 400 }).pan).toBe(100);
    expect(chuanHoaDai({ solo: 'co' }).solo).toBeUndefined();
    expect(chuanHoaMaster({ amLuong: -99 }).amLuong).toBe(-60);
    expect(gatMaster(undefined)).toBe(0);
  });
  it('fixture 0.3.0 có mixer: chuẩn hoá lại không thêm trường mới, JSON giữ nguyên', () => {
    const tep = path.join(__dirname, '__fixtures__/du-an-0.3.0/ex-day-du.du-an.json');
    const goc = JSON.parse(fs.readFileSync(tep, 'utf8')) as { amThanh: { mixer: unknown } };
    const m = chuanHoaMixer(goc.amThanh.mixer)!;
    expect(JSON.stringify(m)).not.toMatch(/"pan"|"solo"/);
    expect(m.master.amLuong).toBeUndefined();
    expect(chuanHoaMixer(JSON.parse(JSON.stringify(m)))).toEqual(m);
    const d = chuanHoaDuAn(goc);
    expect(chuanHoaDuAn(JSON.parse(JSON.stringify(d)))).toEqual(d);
  });
  it('preset giữ pan / solo; sửa pan / solo không bỏ nhãn preset', () => {
    let m = suaKenh(undefined, 'nhac', { pan: -100, solo: true });
    m = apPreset(m, 'nhac', 'nhac-nen-diu').mixer;
    expect(m.kenh.nhac).toMatchObject({ pan: -100, solo: true, preset: 'nhac-nen-diu' });
    m = suaKenh(m, 'nhac', { pan: 20 });
    expect(m.kenh.nhac?.preset).toBe('nhac-nen-diu');
  });
});

describe('solo', () => {
  it('có dải solo ⇒ dải không solo im (kể cả kênh chưa có dải); dải solo trung tính vẫn cho qua', () => {
    const m = suaKenh(undefined, 'giong', { solo: true });
    expect(coSolo(m)).toBe(true);
    expect(kenhCua(m, 'giong')).toBeNull();
    expect(kenhCua(m, 'nhac')?.tat).toBe(true);
    expect(kenhCua(m, 'sfx')?.tat).toBe(true);
    expect(chuoiKenhFfmpeg(kenhCua(m, 'nhac'))).toBe('volume=0');
    expect(mixerCoTacDung(m)).toBe(true);
    // hai dải solo cùng lúc
    const m2 = suaKenh(m, 'sfx', { solo: true });
    expect(kenhCua(m2, 'sfx')).toBeNull();
    expect(kenhCua(m2, 'nhac')?.tat).toBe(true);
    // bỏ solo ⇒ về như cũ, không còn trường
    const m3 = suaKenh(suaKenh(m2, 'giong', { solo: false }), 'sfx', { solo: false });
    expect(coSolo(m3)).toBe(false);
    expect(JSON.stringify(m3)).not.toContain('solo');
    expect(mixerCoTacDung(m3)).toBe(false);
  });
});

describe('lệnh + ⌘Z', () => {
  const lam = (ls: LichSu, d: DuAn, khoa: string | null, luc: number) => ghiLichSu(ls, d, khoa, luc);
  it('pan / solo / master là datKenhAm; kéo cần gạt cả đường gộp MỘT bước ⌘Z; hoàn tác từng bước về như cũ', () => {
    const d0 = chuanHoaDuAn(duAnMoi(30));
    let ls: LichSu = { hienTai: d0, truoc: [], sau: [], gop: null };
    let luc = 1000;
    for (const p of [-10, -40, -80, -100]) {
      const r = apDung(ls.hienTai, { loai: 'datKenhAm', kenh: 'nhac', thayDoi: { pan: p } });
      expect(r.loi).toBeUndefined();
      ls = lam(ls, r.duAn, 'mixer-nhac-pan', (luc += 30));
    }
    expect(ls.truoc.length).toBe(1);
    expect(ls.hienTai.amThanh.mixer?.kenh.nhac?.pan).toBe(-100);
    const rS = apDung(ls.hienTai, { loai: 'datKenhAm', kenh: 'giong', thayDoi: { solo: true } });
    ls = lam(ls, rS.duAn, null, (luc += 2000));
    for (const g of [-1, -3, -6]) {
      const r = apDung(ls.hienTai, { loai: 'datKenhAm', kenh: 'master', thayDoi: { amLuong: g } });
      ls = lam(ls, r.duAn, 'mixer-master-gat', (luc += 30));
    }
    expect(ls.truoc.length).toBe(3);
    expect(ls.hienTai.amThanh.mixer?.master.amLuong).toBe(-6);
    expect(ls.hienTai.amThanh.mixer?.kenh.giong?.solo).toBe(true);
    ls = hoanTac(ls);
    expect(ls.hienTai.amThanh.mixer?.master.amLuong).toBeUndefined();
    ls = hoanTac(ls);
    expect(coSolo(ls.hienTai.amThanh.mixer)).toBe(false);
    ls = hoanTac(ls);
    expect(ls.hienTai).toBe(d0);
    expect(ls.hienTai.amThanh.mixer).toBeUndefined();
    ls = lamLai(lamLai(lamLai(ls)));
    expect(ls.hienTai.amThanh.mixer?.master.amLuong).toBe(-6);
  });
  it('kênh lạ ⇒ lỗi; thayDoi rỗng ⇒ lỗi', () => {
    const d0 = chuanHoaDuAn(duAnMoi(30));
    expect(apDung(d0, { loai: 'datKenhAm', kenh: 'la' as never, thayDoi: { pan: 1 } }).loi).toBeTruthy();
    expect(apDung(d0, { loai: 'datKenhAm', kenh: 'nhac', thayDoi: {} }).loi).toBeTruthy();
  });
});

describe('bản xuất — bộ lọc ffmpeg', () => {
  const ts = (them: Partial<ThamSoXuat> = {}): ThamSoXuat => ({
    clip: [{ tep: '/v.mp4', a: 0, b: 10, coAm: true, amLuong: 1, vua: { kieu: 'gian' } }],
    amPhu: [{ tep: '/n.mp3', a: 0, batDau: 0, dai: 10, lapLai: false, heSo: 0.5, moVao: 0, moRa: 0, kieu: 'nhac' }],
    rong: 1920, cao: 1080, fps: 30, coTieng: true, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '1080p', ra: '/ra.mp4',
    xuLyAm: { khuNhieu: false, giamNhacKhiNoi: false, lufs: null }, ...them,
  });
  const loc = (t: ThamSoXuat) => { const a = dungLenhXuat(t); return a[a.indexOf('-filter_complex') + 1]; };
  it('pan nhạc trái hẳn ⇒ bus nhạc qua pan; giọng không đổi', () => {
    const mixer = chuanHoaMixer({ kenh: { nhac: { pan: -100 } } })!;
    const s = loc(ts({ xuLyAm: { khuNhieu: false, giamNhacKhiNoi: false, lufs: null, mixer } }));
    expect(s).toContain('[m0]aformat=channel_layouts=stereo,pan=stereo|c0=1*c0|c1=0*c1[knk];');
    expect(s).toContain('[ac][knk]amix=inputs=2');
  });
  it('solo giọng ⇒ nhạc volume=0; master −6 dB đứng TRƯỚC loudnorm + chặn đỉnh', () => {
    const mixer = chuanHoaMixer({ kenh: { nhac: { pan: -100 }, giong: { solo: true } }, master: { amLuong: -6 } })!;
    const s = loc(ts({ xuLyAm: { khuNhieu: false, giamNhacKhiNoi: false, lufs: -14, mixer } }));
    expect(s).toContain('[m0]volume=0[knk];');
    const iVol = s.indexOf('[am]volume=-6dB[amg]');
    const iLn = s.indexOf('[amg]loudnorm=');
    const iChan = s.indexOf('alimiter=');
    expect(iVol).toBeGreaterThan(0);
    expect(iLn).toBeGreaterThan(iVol);
    expect(iChan).toBeGreaterThan(iLn);
    // chuẩn hoá tắt ⇒ cần gạt đi thẳng vào chặn đỉnh
    const s2 = loc(ts({ xuLyAm: { khuNhieu: false, giamNhacKhiNoi: false, lufs: null, mixer } }));
    expect(s2).toMatch(/\[am\]volume=-6dB\[amg\];\[amg\]alimiter=/);
  });
  it('master 0 dB ⇒ không có bộ lọc cần gạt master (dự án cũ y như trước)', () => {
    const mixer = chuanHoaMixer({ kenh: { nhac: { amLuong: -3 } }, master: { amLuong: 0 } })!;
    expect(loc(ts({ xuLyAm: { khuNhieu: false, giamNhacKhiNoi: false, lufs: null, mixer } }))).not.toContain('[amg]');
  });
});
