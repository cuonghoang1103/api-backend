/**
 * Đo một bản lồng tiếng đã xuất (để so trước/sau + đưa vào báo cáo): lỗ im trong nền, số đoạn cắt giữa câu, mức giọng gốc so
 * với giọng Việt khi đang đọc / ở khoảng nghỉ, khoảng lặng dài nhất GIỮA một đoạn đọc, LUFS + đỉnh.
 *   npx tsx do-ban.mts <thư mục kết quả có [VI].mp4, [VI + giọng gốc …].mp4, *.vi.srt, thong-tin.json>
 */
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { demLoIm, docMono, mucDb } from './doAm.ts';
import { doNhip, soCatGiuaCau } from './thuatToan.ts';

const D = path.resolve(process.argv[2]!);
const ds = readdirSync(D);
const fVi = ds.find((x) => x.endsWith('[VI].mp4'))!, fGoc = ds.find((x) => /\[VI \+ giọng gốc/.test(x) && x.endsWith('.mp4'));
const tt = JSON.parse(readFileSync(path.join(D, 'thong-tin.json'), 'utf8')) as { thoiLuong: number; cau: Array<{ src: string; vi: string; batDau?: number }> };
const giay = (s: string) => { const [h, m, r] = s.split(':'); return Number(h) * 3600 + Number(m) * 60 + Number(r!.replace(',', '.')); };
const srt = [...readFileSync(path.join(D, ds.find((x) => x.endsWith('.vi.srt'))!), 'utf8').matchAll(/(\d\d:\d\d:\d\d,\d{3}) --> (\d\d:\d\d:\d\d,\d{3})/g)].map((m) => [giay(m[1]!), giay(m[2]!)] as const);
const doTo = (f: string) => { const e = spawnSync('ffmpeg', ['-nostdin', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { maxBuffer: 1 << 29 }).stderr.toString().split('Summary:').pop()!; return { lufs: Number(/I:\s*(-?[\d.]+)/.exec(e)?.[1]), dinh: Number(/Peak:\s*(-?[\d.]+)/.exec(e)?.[1]) }; };
const SR = 44100;
const vi = docMono(path.join(D, fVi), SR);
const kq: Record<string, unknown> = { tep: fVi, thoiLuong: +(vi.length / SR).toFixed(2), soDoan: tt.cau.length };
kq.catGiuaCauGoc = soCatGiuaCau(tt.cau.map((c) => c.src));
kq.catGiuaCauViet = soCatGiuaCau(tt.cau.map((c) => c.vi ?? ''));
kq.VI = doTo(path.join(D, fVi));
kq.loImVI = demLoIm(vi, SR, 0.002);
// Khoảng lặng dài nhất BÊN TRONG một đoạn đọc (mức 50 ms < mức trung vị của đoạn − 14 dB): bản cũ có chỗ 2 s giữa câu.
let langMax = 0, langO = 0;
for (const [a, b] of srt) {
  const o: number[] = [];
  for (let t = a; t + 0.05 <= b; t += 0.05) o.push(mucDb(vi, Math.round(t * SR), Math.round(0.05 * SR)));
  const tv = [...o].sort((x, y) => x - y)[Math.floor(o.length / 2)] ?? -120;
  let run = 0;
  o.forEach((m, k) => { run = m < tv - 14 ? run + 1 : 0; if (run * 0.05 > langMax) { langMax = run * 0.05; langO = a + (k + 1 - run) * 0.05; } });
}
kq.langDaiNhatTrongDoan = { giay: +langMax.toFixed(2), tai: +langO.toFixed(2) };
// Khe lặng giữa các đoạn đọc (cuối đoạn này → đầu đoạn sau)
const khe = srt.slice(1).map(([a], k) => a - srt[k]![1]);
kq.kheGiuaDoan = { trungBinh: +(khe.reduce((s, x) => s + x, 0) / Math.max(1, khe.length)).toFixed(2), lonNhat: +Math.max(0, ...khe).toFixed(2) };
if (fGoc) {
  const vg = docMono(path.join(D, fGoc), SR);
  const N = Math.min(vi.length, vg.length);
  let sxy = 0, sxx = 0; for (let i = 0; i < N; i++) { sxy += vg[i]! * vi[i]!; sxx += vi[i]! * vi[i]!; }
  const g = sxy / sxx;
  const dd = new Float32Array(N); for (let i = 0; i < N; i++) dd[i] = vg[i]! - g * vi[i]!; // ≈ riêng giọng gốc
  const nangLuong = (x: Float32Array, ks: ReadonlyArray<readonly [number, number]>) => { let s = 0, c = 0; for (const [a, b] of ks) for (let i = Math.round(a * SR); i < Math.min(N, Math.round(b * SR)); i++) { s += x[i]! * x[i]!; c++; } return c ? 10 * Math.log10(s / c + 1e-12) : -120; };
  const noi = srt.map(([a, b]) => [a + 0.15, b - 0.15] as const).filter(([a, b]) => b > a);
  const nghi = srt.slice(1).map(([a], k) => [srt[k]![1] + 0.25, a - 0.15] as const).filter(([a, b]) => b - a > 0.1);
  kq.VIgoc = doTo(path.join(D, fGoc));
  kq.loImVIgoc = demLoIm(vg, SR, 0.002);
  kq.giongGoc = {
    mucKhiCoTiengViet: +nangLuong(dd, noi).toFixed(1), mucTiengVietKhiDoc: +nangLuong(vi, noi).toFixed(1),
    duoiTiengViet: +(nangLuong(vi, noi) - nangLuong(dd, noi)).toFixed(1),
    mucOKhoangNghi: nghi.length ? +nangLuong(dd, nghi).toFixed(1) : null, soKhoangNghi: nghi.length,
  };
}
// Nhịp: nghỉ ở ranh giới câu (cuối giọng câu trước → đầu giọng câu sau, theo mốc .vi.srt = mốc PCM), tốc độ âm tiết/giây, số câu tăng tốc.
{
  const cc = (tt.cau as Array<{ vi: string; batDau?: number; tempo?: number; chienLuoc?: string[] }>).filter((c) => c.vi && c.batDau !== undefined);
  const cau = cc.slice(0, srt.length).map((c, k) => ({ a: srt[k]![0], b: srt[k]![1], vi: c.vi, tempo: c.tempo }));
  const dem: Record<string, number> = {};
  for (const c of cc) for (const x of c.chienLuoc ?? []) dem[x] = (dem[x] ?? 0) + 1;
  Object.assign(kq, { nhip: doNhip(cau), ...(Object.keys(dem).length ? { chienLuoc: dem } : {}) });
}
console.log(JSON.stringify(kq, null, 1));
