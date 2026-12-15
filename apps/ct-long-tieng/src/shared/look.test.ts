import { describe, expect, it } from 'vitest';
import { chuanHoaLook, gopDoanLook, locLook, locLookDoan, lookCoTacDung, lookTuPreset, PRESET_LOOK, thamSoLook } from './look';
import { apDung } from './lenh';
import { chuanHoaDuAn, duAnMoi } from './duAn';

describe('look — preset + chuẩn hoá', () => {
  it('mọi preset có LUT kho look-*.cube và tác dụng', () => {
    for (const ma of Object.keys(PRESET_LOOK)) {
      const l = lookTuPreset(ma)!;
      expect(l.lut).toMatch(/^mau\/look-[a-z-]+\.cube$/);
      expect(lookCoTacDung(l)).toBe(true);
    }
    expect(Object.keys(PRESET_LOOK)).toEqual(expect.arrayContaining(['cinematic', 'vlog-am', 'tech-toi']));
  });
  it('cường độ nhân mọi hiệu ứng, giữ cỡ hạt + khung đen', () => {
    const a = lookTuPreset('cinematic', 1)!;
    const b = lookTuPreset('cinematic', 0.5)!;
    expect(b.hat).toBeCloseTo(a.hat / 2, 3);
    expect(b.lutManh).toBeCloseTo(0.5, 3);
    expect(b.hatCo).toBe(a.hatCo);
    expect(b.khungDen).toBe('2.39');
  });
  it('kẹp số, chặn đường dẫn lạ', () => {
    const l = chuanHoaLook({ lut: '../../etc/x.cube', hat: 9, hatCo: 0, khungDen: '4:3', preset: 'bay' })!;
    expect(l.lut).toBeNull();
    expect(l.hat).toBe(1);
    expect(l.hatCo).toBe(1);
    expect(l.khungDen).toBe('');
    expect(l.preset).toBe('');
  });
});

describe('look — tham số vật lý', () => {
  it('khung đen 2.39 trên 1920×1080 = 138 px mỗi dải; khung dọc cũng tính; khung rộng hơn tỉ lệ ⇒ không dải', () => {
    const l = lookTuPreset('cinematic')!;
    expect(thamSoLook(l, 1920, 1080).bars).toBe(138);
    expect(thamSoLook(l, 1080, 1920).bars).toBe(Math.round((1920 - 1080 / 2.39) / 4) * 2);
    expect(thamSoLook({ ...l, khungDen: '1.85' }, 2400, 1000).bars).toBe(0);
  });
  it('hạt / quầng / quang sai theo cạnh ngắn (540p = nửa 1080p)', () => {
    const l = lookTuPreset('phim-am')!;
    const a = thamSoLook(l, 1920, 1080);
    const b = thamSoLook(l, 960, 540);
    expect(b.glow!.sigma).toBeCloseTo(a.glow!.sigma / 2, 2);
    expect(b.glow!.Wq).toBe(120);
    expect(a.hat!.Wg).toBe(Math.round(1920 / 2.2));
    expect(a.ca!.Wr).toBeGreaterThan(1920);
  });
});

describe('look — chuỗi lọc ffmpeg', () => {
  it('đủ các khâu, nhãn vào/ra đúng', () => {
    const loc = locLook({ ...lookTuPreset('cinematic')!, vienMau: 0.2 }, '/k/mau/look-cinematic-teal-cam.cube', 1920, 1080, 30, '[vk]', '[vc]');
    const s = loc.join(';');
    expect(s.startsWith('[vk]format=yuv420p,split=2')).toBe(true);
    expect(s).toContain('setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv,format=rgba,lut3d=');
    expect(s).toMatch(/range=tv,format=yuv420p/);
    expect(s).toContain("lut3d=file='/k/mau/look-cinematic-teal-cam.cube'");
    for (const x of ['extractplanes=r', 'gblur=', 'blend=all_mode=screen', 'vignette=angle=', 'noise=c0s=', 'grainmerge', 'fillborders=top=138:bottom=138']) expect(s).toContain(x);
    expect(loc[loc.length - 1].endsWith('[vc]')).toBe(true);
    // Độ mạnh LUT < 1: blend normal = TRÊN·o + DƯỚI·(1 − o) ⇒ nhánh LUT phải là đầu vào TRÊN.
    const m = locLook({ ...lookTuPreset('cinematic')!, lutManh: 0.3 }, '/k/a.cube', 1920, 1080, 30, '[vk]', '[vc]').join(';');
    expect(m).toMatch(/\[lkl3\]\[lkl4\]blend=all_mode=normal:all_opacity=0\.3/);
    expect(m).toMatch(/\[lkl2\]lut3d=/);
  });
  it('nhiều đoạn ⇒ split/trim/concat, đoạn không look để nguyên', () => {
    const l = lookTuPreset('tech-toi')!;
    const s = locLookDoan([{ tu: 0, den: 2, look: l, lut: '/a.cube' }, { tu: 2, den: 5, look: null, lut: null }], 1280, 720, 30, '[x]', '[y]').join(';');
    expect(s).toContain('[x]split=2');
    expect(s).toContain('trim=start=0:end=2');
    expect(s).toContain('concat=n=2:v=1:a=0[y]');
  });
  it('gộp đoạn kề cùng look', () => {
    const l = lookTuPreset('moody')!;
    expect(gopDoanLook([{ dai: 1, look: l }, { dai: 2, look: l }, { dai: 1, look: null }])).toEqual([{ tu: 0, den: 3, look: l }, { tu: 3, den: 4, look: null }]);
  });
});

describe('look — lệnh apLook / datLook', () => {
  const d0 = chuanHoaDuAn({ ...duAnMoi(10), chuoi: [{ id: 'c1', nguon: '', a: 0, b: 5, amLuong: 1, tat: false }, { id: 'c2', nguon: '', a: 5, b: 10, amLuong: 1, tat: false }] });
  it('áp cả dự án, chỉnh lại thông số, bỏ', () => {
    const a = apDung(d0, { loai: 'apLook', preset: 'cinematic', cuongDo: 0.8 }).duAn;
    expect(a.look?.preset).toBe('cinematic');
    const b = apDung(a, { loai: 'datLook', thayDoi: { khungDen: '', hat: 0.5 } }).duAn;
    expect(b.look?.khungDen).toBe('');
    expect(b.look?.hat).toBe(0.5);
    expect(b.look?.lut).toBe(a.look?.lut);
    expect(apDung(b, { loai: 'apLook', preset: null }).duAn.look).toBeUndefined();
    expect(apDung(d0, { loai: 'apLook', preset: 'khong-co' }).loi).toBeTruthy();
  });
  it('look riêng của clip ghi đè; "khong" giữ ghi đè tắt; null về theo dự án', () => {
    const a = apDung(apDung(d0, { loai: 'apLook', preset: 'vlog-am' }).duAn, { loai: 'apLook', preset: 'tech-toi', clip: 'c2' }).duAn;
    expect(a.chuoi[1].look?.preset).toBe('tech-toi');
    expect(a.chuoi[0].look).toBeUndefined();
    const b = apDung(a, { loai: 'apLook', preset: 'khong', clip: 'c2' }).duAn;
    expect(b.chuoi[1].look && lookCoTacDung(b.chuoi[1].look)).toBe(false);
    expect(b.chuoi[1].look).toBeDefined();
    expect(apDung(b, { loai: 'apLook', preset: null, clip: 'c2' }).duAn.chuoi[1].look).toBeUndefined();
    // datLook trên clip chưa có look riêng ⇒ bắt đầu từ look dự án
    const c = apDung(apDung(d0, { loai: 'apLook', preset: 'vlog-am' }).duAn, { loai: 'datLook', clip: 'c1', thayDoi: { khungDen: '2.39' } }).duAn;
    expect(c.chuoi[0].look?.lut).toBe('mau/look-vlog-am.cube');
    expect(c.chuoi[0].look?.khungDen).toBe('2.39');
  });
  it('look sống qua chuẩn hoá + tách clip', () => {
    const a = apDung(d0, { loai: 'apLook', preset: 'moody', clip: 'c1' }).duAn;
    const b = apDung(a, { loai: 'catTai', t: 2 }, 10).duAn;
    expect(b.chuoi.filter((c) => c.look?.preset === 'moody')).toHaveLength(2);
    expect(chuanHoaDuAn(JSON.parse(JSON.stringify(b))).chuoi[0].look?.preset).toBe('moody');
  });
});
