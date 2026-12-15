import { describe, expect, it } from 'vitest';
import { duAnMoi, type DuAn } from './duAn';
import { apDung } from './lenh';
import { batDauClip, tongDaiChuoi } from './chuoi';
import { buocToc, daiDung, nguonTai, tocTai } from './toc';
import { diemVelocity, khoangNhoe, mocVelocity } from './creator';
import { gopXung, locNhip, locNhoe, locNhoeDoThi, locXung, locXungTinh, soKhungNhoe, xungTai } from './hieuUng';
import { timChoSfx } from './amTuDong';
import { dungLenhXuat, gopBuocNgan, NGAN_BUOC } from './lenhXuat';

/** Hai clip (20 s + 13 s) và nhạc 120 BPM: nhịp mỗi 0,5 s, phách mạnh mỗi 2 s. */
function duAnNhac(): DuAn {
  let d = duAnMoi();
  d = { ...d, chuoi: [{ id: 'c1', nguon: '', a: 0, b: 20, amLuong: 1, tat: false }, { id: 'c2', nguon: '', a: 40, b: 53, amLuong: 1, tat: false }] };
  const beat: number[] = []; const down: number[] = [];
  for (let t = 0.5; t < 33; t += 0.5) (Math.round(t * 2) % 4 === 0 ? down : beat).push(t);
  return apDung(d, { loai: 'datMocNhip', beat: [...beat, ...down], downbeat: down }).duAn;
}

describe('K2 — velocity theo nhịp', () => {
  it('điểm đường cong: u tăng dần 0..1, chậm ở hai đầu, nhanh ở giữa', () => {
    const ds = diemVelocity(0.5, 2.6);
    expect(ds[0]).toEqual([0, 0.5]);
    expect(ds[ds.length - 1]).toEqual([1, 0.5]);
    for (let i = 1; i < ds.length; i += 1) expect(ds[i][0]).toBeGreaterThan(ds[i - 1][0]);
    expect(Math.max(...ds.map((p) => p[1]))).toBe(2.6);
  });

  it('mốc: phách mạnh mặc định, tự thưa khi quá dày, lùi về nhịp ÷ 4 khi thiếu phách mạnh', () => {
    const d = duAnNhac();
    expect(mocVelocity(d.danhDau, 'downbeat')).toEqual(Array.from({ length: 16 }, (_, i) => 2 + 2 * i));
    const b = mocVelocity(d.danhDau, 'beat');
    expect(b[1] - b[0]).toBeCloseTo(1, 5); // 0,5 s quá dày ⇒ lấy mỗi mốc thứ 2
    expect(mocVelocity(d.danhDau.filter((x) => x.loai !== 'downbeat'), 'downbeat').length).toBeGreaterThan(4);
  });

  it('một lệnh: tách tại phách, giữ nguyên tổng thời lượng + chỗ nối gốc, chậm đúng phách, mốc nhịp không trôi', () => {
    const d0 = duAnNhac();
    const r = apDung(d0, { loai: 'velocityNhip', manh: 'vua', chuyen: 'whip-trai' });
    expect(r.loi).toBeUndefined();
    const d = r.duAn;
    expect(d.chuoi.length).toBeGreaterThan(12);
    expect(tongDaiChuoi(d.chuoi)).toBeCloseTo(33, 1);
    const dau = batDauClip(d.chuoi);
    // Chỗ nối gốc (giây 20) vẫn ở đó và mang chuyển cảnh; chỗ tách theo nhịp thì không.
    const i2 = d.chuoi.findIndex((c) => c.id === 'c2');
    expect(dau[i2]).toBeCloseTo(20, 1);
    expect(d.chuoi[i2].chuyen?.kieu).toBe('whip-trai');
    expect(d.chuoi.filter((c) => c.chuyen)).toHaveLength(1);
    // Mỗi phách mạnh rơi đúng mép khúc (lệch < 1 khung) và tốc độ ở đó là mức chậm; giữa khúc nhanh ≥ 2×.
    for (const m of [2, 8, 14, 26]) {
      const k = dau.findIndex((x) => Math.abs(x - m) < 0.034);
      expect(k).toBeGreaterThan(0);
      const c = d.chuoi[k];
      expect(tocTai(c, nguonTai(c, 0.02))).toBeLessThan(0.8);
      expect(Math.max(...buocToc(c).map((b) => b.v))).toBeGreaterThan(2);
      expect(daiDung(c)).toBeCloseTo(2, 1);
    }
    // Nguồn không mất đoạn nào: khúc cuối của c1 vẫn kết thúc ở giây nguồn 20.
    expect(d.chuoi[i2 - 1].b).toBeCloseTo(20, 3);
    expect(d.danhDau.filter((x) => x.loai !== 'tay').map((x) => x.t)).toEqual(d0.danhDau.filter((x) => x.loai !== 'tay').map((x) => x.t));
    expect(d.hieuUngNhip).toMatchObject({ theo: 'downbeat', punch: 0.6, chop: 0.35, nhoe: 0.5 });
    // Chạy lại không tách thêm.
    const lai = apDung(d, { loai: 'velocityNhip', manh: 'manh', chuyen: 'zoom' }).duAn;
    expect(lai.chuoi).toHaveLength(d.chuoi.length);
    expect(lai.chuoi.filter((c) => c.chuyen).map((c) => c.id)).toEqual(['c2']); // chỗ tách theo nhịp không thành chỗ nối
    // "Chuyển cảnh mọi chỗ nối" gọi sau velocity cũng bỏ qua chỗ tách theo nhịp.
    expect(apDung(lai, { loai: 'chuyenCanhTatCa', kieu: 'whip-trai' }).duAn.chuoi.filter((c) => c.chuyen).map((c) => c.id)).toEqual(['c2']);
  });

  it('chưa có mốc nhịp ⇒ báo lỗi rõ', () => {
    const d = { ...duAnMoi(), chuoi: [{ id: 'c1', nguon: '', a: 0, b: 20, amLuong: 1, tat: false }] };
    expect(apDung(d, { loai: 'velocityNhip' }).loi).toMatch(/bat_nhip/);
  });
});

describe('K2 — hiệu ứng tại mốc + motion blur', () => {
  it('hieuUngTai: gắn / sửa / gỡ, mốc tay rỗng bị xoá khi gỡ, mốc nhịp chỉ gỡ hiệu ứng', () => {
    let d = duAnNhac();
    d = apDung(d, { loai: 'hieuUngTai', t: 5.2, kieu: 'glitch' }).duAn;
    d = apDung(d, { loai: 'hieuUngTai', t: 4, kieu: 'punch', manh: 0.9 }).duAn; // trùng phách mạnh ⇒ gắn vào mốc đó
    expect(d.danhDau.find((x) => x.t === 5.2)?.hu).toEqual({ kieu: 'glitch', manh: 0.7 });
    expect(d.danhDau.find((x) => x.t === 4)).toMatchObject({ loai: 'downbeat', hu: { kieu: 'punch', manh: 0.9 } });
    const d2 = apDung(d, { loai: 'hieuUngTai', t: 4, kieu: 'chop' }).duAn; // loại khác cùng mốc ⇒ lùi 0,02 s
    expect(d2.danhDau.find((x) => x.t === 4.02)?.hu?.kieu).toBe('chop');
    const n = d.danhDau.length;
    d = apDung(d, { loai: 'hieuUngTai', t: 5.2, xoa: true }).duAn;
    d = apDung(d, { loai: 'hieuUngTai', t: 4, xoa: true }).duAn;
    expect(d.danhDau).toHaveLength(n - 1);
    expect(d.danhDau.some((x) => x.hu)).toBe(false);
    expect(apDung(d, { loai: 'hieuUngTai', t: 1, kieu: 'nope' as never }).loi).toBeTruthy();
  });

  it('bộ lọc: nhịp cũ giữ nguyên chuỗi, gộp thêm cú tại mốc, khung tĩnh dùng cùng công thức xung', () => {
    const n = { theo: 'downbeat' as const, punch: 0.5, rung: 0, chop: 0.4, rgb: 0 };
    const cu = locNhip(n, [2, 4], 1920, 1080, 30);
    expect(cu[1]).toContain("z='1+0.08*(between(it,2,2.28)*(1-(it-2)/0.28)+between(it,4,4.28)*(1-(it-4)/0.28))'");
    expect(cu[3]).toBe("eq=brightness='0.18*(between(t,2,2.18)*(1-(t-2)/0.18)+between(t,4,4.18)*(1-(t-4)/0.18))':eval=frame");
    const x = gopXung(n, [2, 4], [{ t: 3, kieu: 'punch', manh: 1 }, { t: 3.5, kieu: 'glitch', manh: 1 }]);
    const moi = locXung(x, 1920, 1080, 30);
    expect(moi[1]).toContain('+0.16*(between(it,3,3.28)');
    expect(moi.some((f) => f.startsWith('rgbashift=rh=22:bh=-22:gv=11:enable='))).toBe(true);
    expect(xungTai(x.punch, 3.14, 0.28)).toBeCloseTo(0.5, 5);
    // Khung tĩnh giữa xung punch (z = 1 + 0,16·0,5): cắt 2W/z quanh tâm.
    const t = locXungTinh(x, 3.14, 960, 540, 0.5);
    expect(t[1]).toBe(`crop=${Math.round(1920 / 1.08)}:${Math.round(1080 / 1.08)}:${Math.round(960 - Math.round(1920 / 1.08) / 2)}:${Math.round(540 - Math.round(1080 / 1.08) / 2)}`);
    expect(locXungTinh(x, 10, 960, 540)).toEqual([]);
  });

  it('motion blur: số khung theo độ mạnh, chỉ bật ở đoạn nhanh / punch / chuyển cảnh', () => {
    expect([0, 0.25, 0.5, 1].map(soKhungNhoe)).toEqual([0, 3, 4, 6]);
    expect(locNhoe(0.5)).toEqual(["tmix=frames=4:weights='1 1 1 1'"]);
    expect(locNhoeDoThi(0.5, null, '[a]', '[b]')).toEqual(["[a]tmix=frames=4:weights='1 1 1 1'[b]"]);
    // KHUNGDU: không dùng enable của tmix (lệch 1–2 khung + mất khung) ⇒ nhánh tmix chồng lên đúng các khoảng.
    expect(locNhoeDoThi(0.5, [[1, 2], [3, 3.5]], '[a]', '[b]')).toEqual([
      '[a]split=2[b_g][b_p]', "[b_p]tmix=frames=4:weights='1 1 1 1'[b_t]", "[b_g][b_t]overlay=0:0:format=auto:enable='between(t,1,2)+between(t,3,3.5)'[b]",
    ]);
    expect(locNhoeDoThi(0.5, [], '[a]', '[b]')).toEqual(['[a]null[b]']);
    const d = apDung(duAnNhac(), { loai: 'velocityNhip', manh: 'vua', chuyen: 'zoom' }).duAn;
    const kh = khoangNhoe(d);
    expect(kh.length).toBeGreaterThan(8);
    expect(kh.length).toBeLessThanOrEqual(150);
    const phu = kh.reduce((s, [a, b]) => s + b - a, 0);
    expect(phu).toBeGreaterThan(5);
    expect(phu).toBeLessThan(26); // đoạn chậm không bị nhoè
    expect(kh.some(([a, b]) => a <= 20 && b >= 20)).toBe(true); // cửa sổ chuyển cảnh
    expect(apDung(d, { loai: 'datNhoe', manh: 0 }).duAn.hieuUngNhip.nhoe).toBeUndefined();
    expect(apDung(d, { loai: 'datNhoe', manh: 0.8, tatCa: true }).duAn.hieuUngNhip).toMatchObject({ nhoe: 0.8, nhoeTatCa: true });
  });

  it('K5 nhận sự kiện: punch nhịp ⇒ impact, whip ⇒ whoosh, glitch tại mốc ⇒ glitch, vụt nhanh ⇒ whoosh', () => {
    let d = apDung(duAnNhac(), { loai: 'velocityNhip', manh: 'manh', chuyen: 'whip-len' }).duAn;
    d = apDung(d, { loai: 'hieuUngTai', t: 11.3, kieu: 'glitch' }).duAn;
    const cho = timChoSfx(d, 2);
    expect(cho.some((x) => x.loai === 'whoosh' && Math.abs(x.t - 20) < 0.05)).toBe(true);
    expect(cho.some((x) => x.loai === 'impact' && x.nguon === 'hieuUngNhip')).toBe(true);
    expect(cho.some((x) => x.loai === 'glitch' && x.nguon === 'hieuUngTai')).toBe(true);
    expect(cho.some((x) => x.loai === 'whoosh' && x.nguon === 'tocDo')).toBe(true);
  });
});

describe('K2 — bản xuất với bước tốc độ ngắn', () => {
  it('gộp bước tiếng: đoạn ≥ 0,25 s, tổng thời lượng ra giữ nguyên', () => {
    const d = apDung(duAnNhac(), { loai: 'velocityNhip', manh: 'vua', theo: 'beat', moi: 2 }).duAn;
    const c = d.chuoi[3];
    const ph = buocToc(c).map((x) => ({ tu: x.a - c.a, den: x.b - c.a, v: x.v }));
    expect(ph.some((p) => p.den - p.tu < NGAN_BUOC)).toBe(true); // khúc 1 s chia 24 bước ⇒ bước ~0,04 s
    const g = gopBuocNgan(ph);
    const ra = (ds: typeof ph) => ds.reduce((s, p) => s + (p.den - p.tu) / p.v, 0);
    expect(g.length).toBeLessThan(ph.length / 3);
    expect(g.every((p) => p.den - p.tu >= 0.12)).toBe(true);
    expect(ra(g)).toBeCloseTo(ra(ph), 6);
    expect(g[0].tu).toBe(ph[0].tu);
    expect(g[g.length - 1].den).toBe(ph[ph.length - 1].den);
  });
  it('lấy khung chuyển cảnh GL: clip không kề chỗ nối GL không được dựng (đầu ra bỏ lửng ⇒ ffmpeg từ chối)', () => {
    const k = { tep: '/v/a.mp4', a: 0, b: 4, coAm: false, amLuong: 1, vua: { kieu: 'gian' as const }, thoiLuongNguon: 60 };
    const clip = [k, { ...k, a: 4, b: 8 }, { ...k, a: 10, b: 14 }, { ...k, a: 20, b: 24, chuyen: { kieu: 'gl:CrossZoom', dai: 0.4 } }];
    const args = dungLenhXuat({ clip, amPhu: [], rong: 1280, cao: 720, fps: 30, coTieng: false, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p', ra: '', layCanh: [{ i: 3, raA: '/t/a%04d.png', raB: '/t/b%04d.png' }] } as never);
    const l = args[args.indexOf('-filter_complex') + 1];
    expect(l).toContain('[v2]null[cv2_0]');
    expect(l).toContain('[v3]null[cv3_0]');
    expect(l).not.toContain('[v0]');
    expect(l).not.toContain('[v1]');
  });
});
