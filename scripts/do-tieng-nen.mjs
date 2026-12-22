/**
 * Đo tiếng nền tổng hợp (frontend/public/tieng-nen/lop-v1.js): LUFS, đỉnh, tâm phổ, dao động theo thời gian, lặp lại, thời gian tính.
 *   node scripts/do-tieng-nen.mjs [--wav <thư mục>] [--giay 60] [--lop mua,sam] [--mix '{"mua":0.6}']
 * Chỉ dùng Node. Có --wav thì ghi thêm tệp WAV 16-bit để mở nghe hoặc vẽ phổ.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { BoTron, MA_LOP } from '../frontend/public/tieng-nen/lop-v1.js';

const SR = 48000;
export function dung(muc, giay, hat = 12345) {
  const n = Math.floor(giay * SR / 128) * 128, L = new Float32Array(n), R = new Float32Array(n), su = [], b = new BoTron(SR, hat, (e) => su.push(e));
  b.muc(muc); const t = process.hrtime.bigint(); for (let i = 0; i < n; i += 128) b.chay(L.subarray(i, i + 128), R.subarray(i, i + 128));
  return { L, R, su, tai: Number(process.hrtime.bigint() - t) / 1e9 / giay };
}
/** Độ to theo ITU-R BS.1770-4: lọc K, khối 400 ms, hai cổng. Hệ số cho 48 kHz. */
export function lufs(L, R) {
  const loc = (x, [b0, b1, b2, a1, a2]) => { const y = new Float64Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
  const K1 = [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585], K2 = [1, -2, 1, -1.99004745483398, 0.99007225036621];
  const k = [L, R].map((c) => loc(loc(c, K1), K2)), w = 0.4 * SR, b = []; for (let i = 0; i + w <= L.length; i += w / 4) { let s = 0; for (const c of k) { let q = 0; for (let j = i; j < i + w; j++) q += c[j] * c[j]; s += q / w; } b.push(s); }
  const to = (z) => -0.691 + 10 * Math.log10(z || 1e-12), tb = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1); const g1 = b.filter((z) => to(z) > -70), ng = to(tb(g1)) - 10; return { tich: to(tb(g1.filter((z) => to(z) > ng))), khoi: b.map(to) };
}
const pt = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
/** Năng lượng theo dải (%), bằng FFT 4096. */
export function pho(x) {
  const N = 4096, dai = [[20, 120], [120, 500], [500, 2000], [2000, 6000], [6000, 16000]], e = dai.map(() => 0); let tam = 0, tong = 0; const cs = new Float64Array(N / 2), sn = new Float64Array(N / 2); for (let i = 0; i < N / 2; i++) { cs[i] = Math.cos(2 * Math.PI * i / N); sn[i] = Math.sin(2 * Math.PI * i / N); }
  for (let o = 0; o + N <= x.length; o += N * 3) { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) { let j = 0; for (let b = 0, v = i; b < 12; b++, v >>= 1) j = (j << 1) | (v & 1); re[j] = x[o + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)); }
    for (let s = 2; s <= N; s <<= 1) { const h = s / 2, d = N / s; for (let i = 0; i < N; i += s) for (let k = 0; k < h; k++) { const a = i + k, b = a + h, c = cs[k * d], q = -sn[k * d], tr = re[b] * c - im[b] * q, ti = re[b] * q + im[b] * c; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; } }
    for (let k = 1; k < N / 2; k++) { const f = k * SR / N, p = re[k] * re[k] + im[k] * im[k]; tam += f * p; tong += p; dai.forEach(([a, b], i) => { if (f >= a && f < b) e[i] += p; }); } }
  return { tam: tam / tong, dai: e.map((v) => 100 * v / tong) };
}
/** Tương quan lớn nhất giữa một đoạn 1 giây ở đầu và mọi chỗ khác — gần 1 nghĩa là có đoạn lặp y nguyên. */
export function lap(x) { const m = SR, a = x.subarray(5 * SR, 5 * SR + m); let aa = 0; for (const v of a) aa += v * v; let to = 0; const buoc = 16; for (let o = 7 * SR; o + m < x.length; o += buoc) { let ab = 0, bb = 0; for (let i = 0; i < m; i += 97) { ab += a[i] * x[o + i]; bb += x[o + i] ** 2; } const c = Math.abs(ab) / Math.sqrt((aa / 97) * bb + 1e-12); if (c > to) to = c; } return to; }
export function wav(L, R) { const n = L.length, b = Buffer.alloc(44 + n * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40); for (let i = 0; i < n; i++) { b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), 44 + i * 4); b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), 46 + i * 4); } return b; }

export function do1(muc, giay, hat) {
  const { L, R, su, tai } = dung(muc, giay, hat), bo = 3 * SR, l = L.subarray(bo), r = R.subarray(bo), u = lufs(l, r); let dinh = 0, dc = 0, nhay = 0, xau = 0, ll = 0, rr = 0, lr = 0; for (let i = 0; i < l.length; i++) { const a = l[i], b = r[i]; if (!Number.isFinite(a + b)) xau++; dinh = Math.max(dinh, Math.abs(a), Math.abs(b)); dc += a; if (i) nhay = Math.max(nhay, Math.abs(a - l[i - 1])); ll += a * a; rr += b * b; lr += a * b; }
  return { lufs: u.tich, dinh: 20 * Math.log10(dinh || 1e-9), dc: dc / l.length, xau, nhay, rong: lr / Math.sqrt(ll * rr || 1), daoDong: pt(u.khoi, 0.95) - pt(u.khoi, 0.05), can: 10 * Math.log10(rr / ll), ...pho(l), su, tai, L, R };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const v = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }; const giay = +v('--giay', 60), ra = v('--wav', ''), mix = v('--mix', ''); const ds = mix ? [['mix', JSON.parse(mix)]] : v('--lop', MA_LOP.join(',')).split(',').map((k) => [k, { [k]: 1 }]); if (ra) mkdirSync(ra, { recursive: true });
  console.log('lớp     LUFS   đỉnh dB  dao động  tâm Hz   <120 <500 <2k  <6k <16k  L/R   lệch dB  lặp   CPU%');
  for (const [k, m] of ds) { const d = do1(m, giay); console.log(k.padEnd(6), d.lufs.toFixed(1).padStart(6), d.dinh.toFixed(1).padStart(8), d.daoDong.toFixed(1).padStart(8), d.tam.toFixed(0).padStart(8), ' ', d.dai.map((x) => x.toFixed(0).padStart(4)).join(' '), d.rong.toFixed(2).padStart(6), d.can.toFixed(1).padStart(7), lap(d.L).toFixed(2).padStart(6), (d.tai * 100).toFixed(1).padStart(6), d.xau ? `HỎNG ${d.xau}` : '', k === 'sam' ? `${d.su.length} cơn` : ''); if (ra) writeFileSync(`${ra}/${k}.wav`, wav(d.L, d.R)); }
}
