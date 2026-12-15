import { describe, expect, it } from 'vitest';
import { chuanHoaDuAn, duAnMoi, type CauTg } from './duAn';
import type { MucKho } from './kho';
import { NHIP_TAN_SO } from './nhip';
import { diemVaoRa, gapQuangTam, goiYNhac, moodCua, phanTichNhac, phanTichVideo, type ChiMucNhac } from './nhacMood';

/** Nhạc giả 120 BPM: click mỗi beat, trống bass mỗi phách mạnh; khúc [to0, to1] to gấp 4 lần. */
function nhacGia(bpm: number, giay: number, to0: number, to1: number): Float32Array {
  const sr = NHIP_TAN_SO;
  const x = new Float32Array(Math.round(giay * sr));
  const P = 60 / bpm;
  let rng = 11;
  for (let i = 0, t = 0.2; t < giay - 0.2; i += 1, t += P) {
    const o = Math.round(t * sr);
    const g = t >= to0 && t < to1 ? 1 : 0.25;
    for (let k = 0; k < 0.03 * sr && o + k < x.length; k += 1) { rng = (rng * 1103515245 + 12345) & 0x7fffffff; x[o + k] += g * 0.3 * ((rng / 0x7fffffff) * 2 - 1) * Math.exp(-k / (0.005 * sr)); }
    if (i % 4 === 0) for (let k = 0; k < 0.15 * sr && o + k < x.length; k += 1) x[o + k] += g * 0.9 * Math.sin((2 * Math.PI * 60 * k) / sr) * Math.exp(-k / (0.05 * sr));
  }
  return x;
}

const bai = (nhom: string, the: string[], tep: string, thoiLuong = 90): MucKho => ({
  id: `nhac-nen/${nhom}/${tep}`, loai: 'nhac-nen', nhom, ten: tep, tenVi: tep, the, duongDan: `am-thanh/nhac/${nhom}/${tep}.mp3`, nguon: '', giayPhep: 'CC-BY-4.0',
  yeuCauGhiNguon: true, cauGhiNguon: `${tep} — Kevin MacLeod (incompetech.com), CC BY 4.0`, duocDongGoiVaoApp: true, choPhepPhanPhoiLai: true, thoiLuong, doLonLUFS: -16,
});

describe('K5 — phân tích bài nhạc', () => {
  const cm = phanTichNhac(nhacGia(120, 40, 20, 32), 120);
  it('BPM đo bằng nhip.ts ≈ 120; phách mạnh cách đều 2 s; khúc hay nằm trong khúc to', () => {
    expect(Math.abs(gapQuangTam(cm.bpm, 120) - 120)).toBeLessThan(3);
    expect(cm.downbeat.length).toBeGreaterThan(12);
    const kc = cm.downbeat.slice(1).map((x, i) => x - cm.downbeat[i]);
    for (const x of kc.slice(1, -1)) expect(Math.abs(x - 2)).toBeLessThan(0.1);
    expect(cm.doanHay[0]).toBeGreaterThanOrEqual(18);
    expect(cm.doanHay[1]).toBeLessThanOrEqual(36);
    expect(cm.nl).toHaveLength(40);
  });
  it('điểm vào là một phách mạnh, video phủ khúc to, mờ cuối bắt đầu đúng phách và hết đúng lúc video hết', () => {
    const v = diemVaoRa(cm, 40, 12);
    expect(cm.downbeat.some((x) => Math.abs(x - v.a) < 0.01) || v.a === 0).toBe(true);
    expect(v.a).toBeGreaterThanOrEqual(17);
    expect(v.a + 12).toBeLessThanOrEqual(36);
    expect(v.ketThuc).toBe(12);
    const batDauMo = v.a + 12 - v.moRa;
    expect(cm.downbeat.some((x) => Math.abs(x - batDauMo) < 0.02)).toBe(true);
    expect(v.moRa).toBeGreaterThanOrEqual(1.5);
    expect(v.moRa).toBeLessThanOrEqual(4.5);
  });
  it('bài ngắn hơn video ⇒ lặp', () => {
    expect(diemVaoRa(cm, 40, 70)).toMatchObject({ a: 0, lapLai: true, ketThuc: 70 });
  });
});

describe('K5 — mood + gợi ý', () => {
  it('thẻ kho ⇒ mood; số đo kéo năng lượng', () => {
    const md = moodCua(bai('lofi-hoc-tap', ['relaxed', 'calming'], 'lofi'), null);
    expect(md.mood).toContain('thu-gian');
    const manh = moodCua(bai('soi-dong', ['driving', 'intense'], 'rock'), { dai: 90, bpm: 140, downbeat: [], nl: Array(90).fill(-12), sang: 3000, doanHay: [0, 30] } as ChiMucNhac);
    expect(manh.mood).toEqual(expect.arrayContaining(['manh-me']));
    expect(manh.nangLuong).toBeGreaterThan(md.nangLuong);
    expect(manh.nhip).toBe('nhanh');
  });
  it('video bài giảng nói nhiều ⇒ gợi ý nhạc thư giãn; reel cắt dày ⇒ nhạc sôi động; 3 bài khác nhau', () => {
    const kho = [
      bai('lofi-hoc-tap', ['relaxed', 'calming'], 'lofi1'), bai('lofi-hoc-tap', ['relaxed'], 'lofi2'), bai('nhe-nhang', ['calming'], 'nhe'),
      bai('soi-dong', ['driving', 'intense', 'bright'], 'rock1'), bai('soi-dong', ['bouncy', 'bright'], 'rock2'), bai('hoi-hop', ['dark', 'suspenseful'], 'toi'),
    ];
    const chiMuc: Record<string, ChiMucNhac> = Object.fromEntries(kho.map((m) => [m.duongDan!, { dai: 90, bpm: m.nhom === 'soi-dong' ? 128 : 80, downbeat: [], nl: Array(90).fill(m.nhom === 'soi-dong' ? -11 : -24), sang: m.nhom === 'soi-dong' ? 3000 : 1200, doanHay: [10, 40] } as ChiMucNhac]));
    const giang = chuanHoaDuAn({ ...duAnMoi(300), chuoi: [{ id: 'c1', nguon: '', a: 0, b: 240, amLuong: 1, tat: false }] }, 300);
    const cau: CauTg[] = Array.from({ length: 40 }, (_, i) => ({ batDau: i * 6, ketThuc: i * 6 + 5, chu: 'hôm nay mình sẽ nói về docker và container nhé các bạn' }));
    const v = phanTichVideo(giang, cau);
    expect(v.loai).toBe('bai-giang');
    const g = goiYNhac(kho, chiMuc, v);
    expect(g).toHaveLength(3);
    expect(new Set(g.map((x) => x.tep)).size).toBe(3);
    expect(g[0].mood).toContain('thu-gian');
    expect(g[0].ghiNguon).toMatch(/CC BY/);
    const reel = chuanHoaDuAn({ ...duAnMoi(30), xuat: { ...duAnMoi(30).xuat, khung: '9:16' }, chuoi: Array.from({ length: 10 }, (_, i) => ({ id: `c${i + 1}`, nguon: '', a: i * 3, b: i * 3 + 2.5, amLuong: 1, tat: false })) }, 30);
    const vr = phanTichVideo(reel, []);
    expect(vr.loai).toBe('reel');
    expect(goiYNhac(kho, chiMuc, vr)[0].nhom).toBe('soi-dong');
    // mood người dùng nói rõ thắng phần đoán
    expect(goiYNhac(kho, chiMuc, vr, { mood: ['hoi-hop'] })[0].tep).toMatch(/toi/);
  });
});
