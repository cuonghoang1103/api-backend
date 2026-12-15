import { describe, expect, it } from 'vitest';
import { duAnMoi } from './duAn';
import { apDung } from './lenh';
import { bieuThucMem, catTheoKhuc, chuanHoaTuZoom, conTroSangVideo, giaTriZoom, kepTam, khungZoom, locTuZoom, sinhTuZoom, timChoDung, tomTatTuZoom, vungSauZoom, zoomCuaClip, type DiemZoom } from './tuZoom';

type Mau = [number, number, number];

/** Rãnh giả 30 Hz: dừng ở A (1–3,5 s), đi nhanh sang B (dừng 4–6 s), đi nhanh sang C xa (dừng 9–11 s), lượn liên tục ở giữa. */
function ranhGia(): Mau[] {
  const ra: Mau[] = [];
  const diem = (t: number): [number, number] => {
    const di = (a: [number, number], b: [number, number], u: number): [number, number] => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    const A: [number, number] = [0.2, 0.25];
    const B: [number, number] = [0.55, 0.45];
    const C: [number, number] = [0.85, 0.8];
    if (t < 1) return di([0.5, 0.9], A, t);
    if (t < 3.5) return [A[0] + 0.01 * Math.sin(t * 3), A[1]]; // đi chậm trong vùng nhỏ
    if (t < 4) return di(A, B, (t - 3.5) / 0.5);
    if (t < 6) return B;
    if (t < 6.4) return di(B, [0.5, 0.5], (t - 6) / 0.4);
    if (t < 9) return [0.5 + 0.35 * Math.sin(t * 4), 0.5 + 0.3 * Math.cos(t * 5)]; // lượn nhanh khắp nơi
    if (t < 11) return C;
    return di(C, [0.1, 0.1], Math.min(1, (t - 11) / 0.3));
  };
  for (let k = 0; k <= 12 * 30; k += 1) { const t = k / 30; const [x, y] = diem(t); ra.push([t, x, y]); }
  return ra;
}

describe('tự zoom theo con trỏ', () => {
  it('tìm đúng 3 chỗ dừng, bỏ đoạn lượn nhanh', () => {
    const cho = timChoDung(ranhGia(), 0.25, 1);
    expect(cho).toHaveLength(3);
    expect(cho[0].a).toBeLessThanOrEqual(1.1);
    expect(cho[0].b).toBeGreaterThan(3.3);
    expect(cho[1].cx).toBeCloseTo(0.55, 1);
    expect(cho[2].a).toBeGreaterThan(8.8);
  });

  it('A, B gần nhau ⇒ một lượt zoom có lia; C xa (nghỉ > 2 s) ⇒ zoom ra rồi vào lại', () => {
    const d = sinhTuZoom(ranhGia());
    const luot = tomTatTuZoom(d);
    expect(luot).toHaveLength(2);
    expect(luot[0].soChoDung).toBe(2);
    expect(luot[1].soChoDung).toBe(1);
    // Giữa hai lượt có lúc z = 1.
    expect(giaTriZoom(d, 7.5).z).toBeCloseTo(1, 5);
    // Đang dừng ở B: zoom hết mức, tâm = B (nằm trong [0.25, 0.75] nên không phải kẹp).
    const b = giaTriZoom(d, 5.5);
    expect(b.z).toBeCloseTo(2, 5);
    expect(b.cx).toBeCloseTo(0.55, 1);
    // Chỗ A ở mép trái-trên: tâm bị kẹp để khung 1/2 không lộ ra ngoài.
    const a = giaTriZoom(d, 2.5);
    expect(a.cx).toBeGreaterThanOrEqual(0.25 - 1e-9);
    expect(a.cy).toBeGreaterThanOrEqual(0.25 - 1e-9);
    // Khoá tăng dần thật sự, z trong [1, 2].
    d.forEach((x, i) => { if (i) expect(x[0]).toBeGreaterThan(d[i - 1][0]); expect(x[1]).toBeGreaterThanOrEqual(1); expect(x[1]).toBeLessThanOrEqual(2); });
  });

  it('chuyển động mượt: không có bước nhảy giữa hai khung liền nhau', () => {
    const d = sinhTuZoom(ranhGia(), { mucDo: 2.5 });
    let lonNhat = 0;
    for (let t = 0; t < 13; t += 1 / 60) {
      const p = giaTriZoom(d, t);
      const q = giaTriZoom(d, t + 1 / 60);
      lonNhat = Math.max(lonNhat, Math.abs(q.z - p.z), Math.abs(q.cx - p.cx), Math.abs(q.cy - p.cy));
    }
    // Tốc độ lớn nhất của đường cong sin = π/2 · Δ / thời gian; Δz = 1.5 trong 0.7 s ⇒ ≤ ~0.06 mỗi 1/60 s.
    expect(lonNhat).toBeLessThan(0.07);
  });

  it('mucDo / toiDa / không có chỗ dừng', () => {
    const d = sinhTuZoom(ranhGia(), { mucDo: 1.5, toiDa: 1 });
    expect(tomTatTuZoom(d)).toHaveLength(1);
    expect(Math.max(...d.map((x) => x[1]))).toBeCloseTo(1.5, 5);
    // Lượt dài nhất được giữ (A+B dài hơn C).
    expect(tomTatTuZoom(d)[0].soChoDung).toBe(2);
    const luon: Mau[] = Array.from({ length: 300 }, (_, k) => [k / 30, 0.5 + 0.4 * Math.sin(k / 3), 0.5 + 0.4 * Math.cos(k / 4)]);
    expect(sinhTuZoom(luon)).toEqual([]);
    expect(sinhTuZoom([])).toEqual([]);
  });

  it('rãnh nén kiểu I1 (đứng yên ⇒ kéo dài mẫu cuối) vẫn nhận ra chỗ dừng', () => {
    const r: Mau[] = [[0, 0.9, 0.9], [0.5, 0.6, 0.6], [0.533, 0.6, 0.6], [3, 0.6, 0.6], [3.03, 0.1, 0.1], [5, 0.1, 0.1]];
    const cho = timChoDung(r, 0.25, 1);
    expect(cho).toHaveLength(2);
    expect(cho[0].a).toBeGreaterThanOrEqual(0.3);
    expect(cho[0].a).toBeLessThanOrEqual(0.5);
    expect(cho[0].cx).toBeCloseTo(0.6, 2);
    expect([cho[0].b, cho[1].a, cho[1].b]).toEqual([3, 3.1, 5]);
  });

  it('đổi toạ độ nguồn ⇒ video chính (vùng cắt + lệch rãnh hình); quay cửa sổ ⇒ lỗi', () => {
    const r = { phienBan: 1, he: 'nguon', vung: [0.5, 0, 0.5, 0.5], mau: [[1, 0.75, 0.25], [2, 0.5, 0.5], [0.05, 1, 0.5]] };
    const v = conTroSangVideo(r, 0.1);
    expect('mau' in v && v.mau).toEqual([[0.9, 0.5, 0.5], [1.9, 0, 1]]);
    expect(conTroSangVideo({ ...r, he: 'man-hinh-chua-cua-so' })).toHaveProperty('loi');
    expect(conTroSangVideo({ he: 'nguon', mau: [] })).toHaveProperty('loi');
  });

  it('khung nhìn kẹp trong ảnh + vùng px sau zoom', () => {
    expect(khungZoom(2, 0.1, 0.9)).toEqual({ x: 0, y: 0.5, w: 0.5, h: 0.5 });
    expect(kepTam(2, 0.1)).toBe(0.25);
    expect(vungSauZoom({ x: 0, y: 0, rong: 1920, cao: 1080 }, 1920, 1080, { z: 2, cx: 0.5, cy: 0.5 })).toEqual({ x: 480, y: 270, rong: 960, cao: 540 });
    // Khung xuất là vùng cắt 608×1080 ở giữa nguồn 1920×1080: tâm nguồn (0.5, 0.5) = tâm vùng cắt.
    const v = vungSauZoom({ x: 656, y: 0, rong: 608, cao: 1080 }, 1920, 1080, { z: 2, cx: 0.5, cy: 0.5 });
    expect(v).toEqual({ x: 808, y: 270, rong: 304, cao: 540 });
  });

  it('chuẩn hoá + cắt theo khúc giữ nội suy y hệt', () => {
    const d = sinhTuZoom(ranhGia());
    expect(chuanHoaTuZoom(d)).toEqual(d);
    expect(chuanHoaTuZoom([[1, 1, 0.5, 0.5]])).toBeUndefined();
    expect(chuanHoaTuZoom([[2, 9, 2, -1], [1, 2, 0.5, 0.5], [1, 2, 0.4, 0.4], ['x']])).toEqual([[1, 2, 0.5, 0.5], [2, 4, 1, 0]]);
    const k = catTheoKhuc(d, 2, 5);
    for (let t = 2; t <= 5; t += 0.05) expect(giaTriZoom(k, t)).toEqual(giaTriZoom(d, t));
    expect(catTheoKhuc(d, 7.2, 7.6)).toEqual([]);
    expect(zoomCuaClip({ tuZoom: d }, 7.5)).toBeNull();
    expect(zoomCuaClip({}, 3)).toBeNull();
    expect(zoomCuaClip({ tuZoom: d }, 5)?.z).toBeCloseTo(2, 5);
  });

  it('biểu thức ffmpeg tính đúng như giaTriZoom (cùng đường cong sin)', () => {
    const d: DiemZoom[] = [[1, 1, 0.5, 0.5], [1.7, 2, 0.3, 0.4], [3, 2, 0.3, 0.4], [3.5, 2, 0.7, 0.6], [4, 1, 0.7, 0.6]];
    const e = bieuThucMem(d.map((x) => ({ t: x[0], v: x[1] })));
    // Đổi biểu thức ffmpeg sang JS rồi so từng giây.
    const f = new Function('t', `const clip=(v,a,b)=>Math.min(b,Math.max(a,v)),cos=Math.cos,PI=Math.PI;return ${e};`) as (t: number) => number;
    for (let t = 0; t <= 5; t += 0.037) expect(f(t)).toBeCloseTo(giaTriZoom(d, t).z, 6);
    const loc = locTuZoom(d.map(([t, z, x, y]) => ({ t, z, x, y })), 1280, 720);
    expect(loc).toMatch(/^scale=w='2\*trunc\(1280\*max\(1,/);
    expect(loc).toContain(':eval=frame:');
    expect(loc).toContain('crop=1280:720:');
    expect(locTuZoom([{ t: 0, z: 1, x: 0.5, y: 0.5 }], 1280, 720)).toBe('');
  });

  it('lệnh tuZoomTheoConTro / xoaTuZoom: áp lên clip video chính, bỏ reframe, cắt theo khúc; lưu qua chuẩn hoá', () => {
    const d0 = duAnMoi(12);
    const d1 = { ...d0, chuoi: [{ ...d0.chuoi[0], b: 6, theo: [[0, 0.5, 0.5]] as Array<[number, number, number]> }, { ...d0.chuoi[0], id: 'c2', a: 8, b: 12 }] };
    const r = apDung(d1, { loai: 'tuZoomTheoConTro', mau: ranhGia(), mucDo: 1.8 });
    expect(r.loi).toBeUndefined();
    const [c1, c2] = r.duAn.chuoi;
    expect(c1.theo).toBeUndefined();
    expect(c1.tuZoom?.length).toBeGreaterThan(3);
    expect(Math.max(...c1.tuZoom!.map((x) => x[1]))).toBeCloseTo(1.8, 5);
    expect(c2.tuZoom?.[0][0]).toBeLessThanOrEqual(8);
    const x = apDung(r.duAn, { loai: 'xoaTuZoom', clip: c1.id });
    expect(x.duAn.chuoi[0].tuZoom).toBeUndefined();
    expect(x.duAn.chuoi[1].tuZoom).toBeDefined();
    expect(apDung(d0, { loai: 'xoaTuZoom' }).loi).toBeTruthy();
    expect(apDung(d0, { loai: 'tuZoomTheoConTro', mau: [] }).loi).toBeTruthy();
    expect(apDung(d0, { loai: 'tuZoomTheoConTro', mau: 'rác' as never }).loi).toBeTruthy();
  });
});
