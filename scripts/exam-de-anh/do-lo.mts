/**
 * Phép thử ngược: cho máy đoán đáp án CHỈ từ hình thức của dòng phương án (độ dày nét, độ đen, độ có màu, nền, độ nét), không đọc
 * nội dung, trên ảnh gốc và trên ảnh đã xoá đáp án. Sau khi xoá, máy phải không hơn đoán bừa.
 *   npx tsx scripts/exam-de-anh/do-lo.mts --quet quet.jsonl [--moi 1000] [--chi manh|dai|che] [--ds ra.json]
 */
import fs from 'node:fs';
import { docAnh, dayNet, docDong, xoaDapAn } from '../../src/services/exam/anhDe.js';
import { dsDeAnh } from './_kho.mjs';
import { nhomNhan } from './_vung-xoa.mjs';

const A = process.argv; const co = (t: string) => { const i = A.indexOf(t); return i < 0 ? null : A[i + 1]; };
const D = JSON.parse(fs.readFileSync('content/exams/_de-anh.json', 'utf8'));
const quet = new Map<string, any>(fs.readFileSync(co('--quet')!, 'utf8').split('\n').filter(Boolean).map((l) => { const q = JSON.parse(l); return [q.k, q]; }));
type Viec = { k: string; url: string; nhom: 'che' | 'manh' | 'dai'; hop: number[][]; dung: number; v: any; i: number };
let viec: Viec[] = [];
for (const d of await dsDeAnh()) {
  const v = D[`${d.ma}|${d.code}`]; if (!v) continue;
  d.anh.forEach((url: string, i: number) => {
    const nhom = v.dai?.[i] ? 'dai' : v.manh?.[i] ? 'manh' : v.che?.[i] ? 'che' : null; const k = `${d.ma}|${d.code}|${i + 1}`; const q = quet.get(k);
    if (!nhom || !q) return;
    let hop: number[][]; let dung: number;
    if (nhom === 'dai') { hop = v.dai[i]; dung = hop.filter((h) => h[4] > 0).length === 1 ? hop.findIndex((h) => h[4] > 0) : -1; }
    else {
      const { bo } = nhomNhan(q); hop = bo.map((x: any) => [(x.x - 5) / q.W, (x.y - 5) / q.H, 0.94 - x.x / q.W, (x.h + 10) / q.H]);
      dung = nhom === 'manh' && v.manh[i].length === bo.length && v.manh[i].filter((h: number[]) => h[4] > 0).length === 1 ? v.manh[i].findIndex((h: number[]) => h[4] > 0) : v.dap[i].length === 1 ? bo.findIndex((x: any) => x.c === v.dap[i]) : -1;
    }
    if (hop.length >= 2 && dung >= 0) viec.push({ k, url, nhom, hop, dung, v, i });
  });
}
if (co('--chi')) viec = viec.filter((x) => x.nhom === co('--chi'));
const moi = Number(co('--moi') ?? 0); if (moi) { viec = viec.map((x, i) => [((i * 7919) % 100003), x] as const).sort((a, b) => a[0] - b[0]).slice(0, moi).map((x) => x[1]); }
const TEN = ['nét', 'mực', 'màu mực', 'nền', 'màu nền', 'độ sắc'];
const dacTrung = (a: any, hop: number[][], dai: boolean) => hop.map(([x, y, w, h]) => {
  const x0 = Math.round((dai ? 0.1265 : x) * a.W); const x1 = Math.min(a.W, Math.round((dai ? 0.86 : x + w) * a.W)); const le = dai ? 0.006 * a.W : 0; const y0 = Math.max(0, Math.round(y * a.H + le)); const y1 = Math.min(a.H, Math.round((y + h) * a.H - le));
  const o = docDong(a, x0, y0, x1, y1); if (!o) return null;
  let muc = 0, mm = 0, n = 0, nen = 0, mn = 0, m = 0, sac = 0;
  for (let yy = 0; yy < o.h; yy++) for (let xx = 0; xx < o.w; xx++) {
    const i = ((o.y + yy) * a.W + o.x + xx) * 3; const r = a.d[i]; const g = a.d[i + 1]; const b = a.d[i + 2]; const l = r * 0.3 + g * 0.59 + b * 0.11; const s = Math.max(r, g, b) - Math.min(r, g, b); const t = o.t[yy * o.w + xx];
    if (t > 0.8) { muc += l; mm += s; n++; } else if (t < 0.03) { nen += l; mn += s; m++; }
    if (t > 0.25 && t < 0.75) sac += 1;
  }
  return [dayNet(o.t, o.w, o.h), n ? muc / n : 0, n ? mm / n : 0, m ? nen / m : 0, m ? mn / m : 0, n ? sac / n : 0];
});
type Mau = { nhom: string; k: string; dung: number; f: (number[] | null)[] };
const truoc: Mau[] = []; const sau: Mau[] = []; let xong = 0; let loi = 0; const tong = viec.length;
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let v = viec.shift(); v; v = viec.shift()) try {
    const goc = Buffer.from(await (await fetch(v.url)).arrayBuffer());
    const moiAnh = await xoaDapAn(goc, v.v.che?.[v.i] ?? [], v.v.manh?.[v.i] ?? [], v.v.dai?.[v.i] ?? []);
    truoc.push({ nhom: v.nhom, k: v.k, dung: v.dung, f: dacTrung(await docAnh(goc), v.hop, v.nhom === 'dai') }); sau.push({ nhom: v.nhom, k: v.k, dung: v.dung, f: dacTrung(await docAnh(moiAnh), v.hop, v.nhom === 'dai') });
    if (++xong % 500 === 0) console.log(`${xong}/${tong}`);
  } catch (e) { loi++; if (loi < 4) console.log(v.k, (e as Error).message); }
}));

/** Đoán: theo từng dấu hiệu (lấy lớn nhất, nhỏ nhất, gần trung vị nhất) và một hồi quy logistic ghép mọi dấu hiệu, kiểm chéo 5 phần. */
function danhGia(ds: Mau[]) {
  const ok = ds.filter((x) => x.f.every(Boolean)) as (Mau & { f: number[][] })[]; const bua = ok.reduce((s, x) => s + 1 / x.f.length, 0) / Math.max(1, ok.length); const kq: [string, number][] = [];
  const z = ok.map((x) => x.f.map((r) => r.map((v, j) => { const c = x.f.map((q) => q[j]).sort((a, b) => a - b); const g = c[c.length >> 1]; const lech = Math.max(1e-6, c.reduce((s, q) => s + Math.abs(q - g), 0) / c.length); return (v - g) / Math.max(lech, Math.abs(g) * 0.01 + 1e-4); })));
  const acc = (diem: (r: number[]) => number) => ok.reduce((s, x, i) => { const p = z[i].map(diem); const m = Math.max(...p); const d = p.filter((v) => v === m).length; return s + (p[x.dung] === m ? 1 / d : 0); }, 0) / Math.max(1, ok.length);
  TEN.forEach((t, j) => { kq.push([`${t} cao nhất`, acc((r) => r[j])]); kq.push([`${t} thấp nhất`, acc((r) => -r[j])]); kq.push([`${t} gần giữa nhất`, acc((r) => -Math.abs(r[j]))]); });
  const dt = (r: number[]) => [...r.map((v) => Math.max(-3, Math.min(3, v))), ...r.map((v) => Math.min(3, Math.abs(v)))];
  let dung = 0; for (let p = 0; p < 5; p++) {
    const w = new Array(TEN.length * 2).fill(0);
    for (let lan = 0; lan < 60; lan++) { const g = new Array(w.length).fill(0); let n = 0; ok.forEach((x, i) => { if (i % 5 === p) return; const X = z[i].map(dt); const s = X.map((r) => r.reduce((a, v, j) => a + v * w[j], 0)); const m = Math.max(...s); const e = s.map((v) => Math.exp(v - m)); const t = e.reduce((a, b) => a + b, 0); n++; X.forEach((r, c) => { const d = (c === x.dung ? 1 : 0) - e[c] / t; r.forEach((v, j) => { g[j] += d * v; }); }); }); g.forEach((v, j) => { w[j] += (0.5 * v) / Math.max(1, n); }); }
    ok.forEach((x, i) => { if (i % 5 !== p) return; const s = z[i].map((r) => dt(r).reduce((a, v, j) => a + v * w[j], 0)); if (s.indexOf(Math.max(...s)) === x.dung) dung++; });
  }
  return { n: ok.length, bua, manh: kq.sort((a, b) => b[1] - a[1]).slice(0, 3), ghep: dung / Math.max(1, ok.length) };
}
const pc = (v: number) => `${(v * 100).toFixed(1)}%`;
console.log(`${xong} trang, lỗi ${loi}`);
for (const g of ['che', 'manh', 'dai']) for (const [t, ds] of [['trước', truoc], ['sau', sau]] as const) { const r = danhGia(ds.filter((x) => x.nhom === g)); if (r.n) console.log(`${g.padEnd(5)} ${t.padEnd(6)} n=${r.n} · đoán bừa ${pc(r.bua)} · ghép mọi dấu hiệu ${pc(r.ghep)} · mạnh nhất: ${r.manh.map(([a, b]) => `${a} ${pc(b)}`).join(', ')}`); }
if (co('--ds')) fs.writeFileSync(co('--ds')!, JSON.stringify(sau));
process.exit(0);
