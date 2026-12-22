/**
 * Kết xuất mọi tiếng động của khoá ngoại ngữ bằng chính mã chạy trên web (OfflineAudioContext, trình duyệt không giao diện) rồi đo:
 * LUFS tức thời lớn nhất (BS.1770, cửa sổ 400 ms), đỉnh, lệch một chiều, mẫu đầu/cuối, trọng tâm phổ, phần năng lượng dưới 200 Hz.
 *   node scripts/am-thanh-hoc/do.mjs [thư-mục-ghi-WAV]
 * Đích ở mức Vừa: tiếng thường −21, tiếng nhẹ −25, nền −36 LUFS. Cột "hệ số nên đặt" là `to` cần ghi vào tieng.ts.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'esbuild';
import { chromium } from 'playwright';

export const TEN = {
  tauVao: 'Nhật 1 - Tàu vào ga', lenTau: 'Nhật 2 - Lên tàu, rời ga', doiGa: 'Nhật 3 - Đổi ga, biển lật', dongDau: 'Nhật 4 - Đóng dấu', congDung: 'Nhật 5 - Cổng soát vé, đúng', congSai: 'Nhật 6 - Cổng soát vé, sai', mayVe: 'Nhật 7 - Máy bán vé, lưu lịch', trongToa: 'Nhật 8 - Nền trong toa',
  datKim: 'Anh 1 - Đặt kim xuống đĩa', gatCan: 'Anh 2 - Nhấc cần', buiDia: 'Anh 3 - Nền bụi đĩa', rutBia: 'Anh 4 - Lật chồng đĩa', cassette: 'Anh 5 - Phím cassette', diaXuoc: 'Anh 6 - Đĩa xước khi sai', mayBam: 'Anh 7 - Máy bấm khi học xong', butKhoanh: 'Anh 8 - Bút khoanh lịch',
  nganGo: 'Trung 1 - Kéo ngăn gỗ', dayNgan: 'Trung 2 - Đẩy ngăn vào', khoiGo: 'Trung 3 - Khối gỗ chạm nhau', butLong: 'Trung 4 - Bút lông trên giấy', canDong: 'Trung 5 - Cân đồng ngân', goiThuoc: 'Trung 6 - Đặt gói thuốc, chọn ngày', chieng: 'Trung 7 - Chiêng khi học xong', chuongGio: 'Trung 8 - Chuông gió', amSoi: 'Trung 9 - Nền ấm sôi',
};
const DICH = { tauVao: -19, lenTau: -19, trongToa: -36, buiDia: -36, amSoi: -36, doiGa: -23, congSai: -24, dongDau: -22, mayVe: -24, mayBam: -23.5, gatCan: -25, cassette: -25, khoiGo: -24, dayNgan: -23, goiThuoc: -24, butLong: -26, butKhoanh: -25, canDong: -23, chieng: -21, chuongGio: -23 };

function loc(x, b, a) { const y = new Float64Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; }
function trongSoK(x, fs) {
  let K = Math.tan(Math.PI * 1681.974450955533 / fs), Q = 0.7071752369554196; const Vh = 10 ** (3.999843853973347 / 20), Vb = Vh ** 0.4996667741545416;
  let m = 1 + K / Q + K * K;
  const y = loc(x, [(Vh + Vb * K / Q + K * K) / m, 2 * (K * K - Vh) / m, (Vh - Vb * K / Q + K * K) / m], [2 * (K * K - 1) / m, (1 - K / Q + K * K) / m]);
  K = Math.tan(Math.PI * 38.13547087602444 / fs); Q = 0.5003270373238773; m = 1 + K / Q + K * K;
  return loc(y, [1, -2, 1], [2 * (K * K - 1) / m, (1 - K / Q + K * K) / m]);
}
export function lufs(kenh, fs) {
  const w = Math.round(fs * 0.4), buoc = Math.round(fs * 0.05), ks = kenh.map((x) => trongSoK(x, fs)), n = ks[0].length; let max = 0;
  for (let i = -w + buoc; i < n; i += buoc) { let s = 0; for (const k of ks) for (let j = Math.max(0, i); j < Math.min(n, i + w); j++) s += k[j] * k[j]; max = Math.max(max, s * (kenh.length === 1 ? 2 : 1) / w); } // một kênh phát ra cả hai loa
  return -0.691 + 10 * Math.log10(max + 1e-12);
}
function pho(x, fs) {
  const N = 4096, cs = new Float64Array(N / 2);
  for (let o = 0; o < x.length; o += N) {
    const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = (x[o + i] ?? 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
    for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) [re[i], re[j]] = [re[j], re[i]]; }
    for (let L = 2; L <= N; L <<= 1) for (let i = 0; i < N; i += L) for (let k = 0; k < L / 2; k++) { const g = -2 * Math.PI * k / L, c = Math.cos(g), s = Math.sin(g), p = i + k, q = p + L / 2, r = re[q] * c - im[q] * s, t = re[q] * s + im[q] * c; re[q] = re[p] - r; im[q] = im[p] - t; re[p] += r; im[p] += t; }
    for (let k = 0; k < N / 2; k++) cs[k] += re[k] ** 2 + im[k] ** 2;
  }
  let tong = 0, tam = 0, thap = 0, cao = 0; cs.forEach((v, k) => { const f = k * fs / N; tong += v; tam += v * f; if (f < 200) thap += v; if (f > 6000) cao += v; });
  return { tam: tam / tong, thap: thap / tong, cao: cao / tong };
}
export function wav(kenh, fs) {
  const n = kenh[0].length, k = kenh.length, b = Buffer.alloc(44 + n * k * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * k * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(k, 22); b.writeUInt32LE(fs, 24); b.writeUInt32LE(fs * k * 2, 28); b.writeUInt16LE(k * 2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * k * 2, 40);
  for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, kenh[c][i])) * 32767), 44 + (i * k + c) * 2);
  return b;
}
const goi = await build({ entryPoints: [new URL('../../frontend/src/lib/amThanhHoc/tieng.ts', import.meta.url).pathname], bundle: true, format: 'iife', globalName: 'T', write: false });
const tr = await chromium.launch(), p = await tr.newPage();
await p.setContent('<p>đo</p>'); await p.addScriptTag({ content: goi.outputFiles[0].text });
const ra = process.argv[2]; if (ra) mkdirSync(ra, { recursive: true });
const layMot = (ten, hat) => p.evaluate(async ([t, h]) => { const b = await T.ketXuat(t, h), o = []; for (let k = 0; k < b.numberOfChannels; k++) { const u = new Uint8Array(b.getChannelData(k).buffer.slice(0)); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); o.push(btoa(s)); } return { o, to: T.TIENG[t].to }; }, [ten, hat]);
const bang = [];
for (const ten of Object.keys(TEN)) {
  let xau = null;
  for (const hat of [1, 2, 3]) {
    const { o, to } = await layMot(ten, hat), fs = 44100, kenh = o.map((s) => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); });
    const L = lufs(kenh, fs), dinh = Math.max(...kenh.map((x) => x.reduce((a, v) => Math.max(a, Math.abs(v)), 0))), f = pho(kenh[0], fs);
    const m = { ten, dai: +(kenh[0].length / fs).toFixed(2), LUFS: +L.toFixed(1), 'đỉnh dBFS': +(20 * Math.log10(dinh)).toFixed(1), DC: +(Math.max(...kenh.map((x) => Math.abs(x.reduce((a, v) => a + v, 0) / x.length)))).toExponential(1), 'mẫu đầu/cuối': kenh[0][0].toFixed(4) + ' / ' + kenh[0].at(-1).toFixed(4), 'nối vòng': Math.abs(kenh[0][0] - kenh[0].at(-1)).toFixed(3), 'tâm phổ Hz': Math.round(f.tam), '<200Hz %': Math.round(f.thap * 100), '>6k %': Math.round(f.cao * 100), 'hệ số nên đặt': +(to * 10 ** (((DICH[ten] ?? -21) - L) / 20)).toFixed(2) };
    if (!xau || m['đỉnh dBFS'] > xau['đỉnh dBFS']) xau = m;
    if (hat === 1 && ra) writeFileSync(join(ra, `${TEN[ten]}.wav`), wav(kenh, fs));
  }
  bang.push(xau);
}
const TEP = [];
for (const [ten, ds] of await p.evaluate(() => Object.entries(T.TIENG).filter(([, v]) => v.tep).map(([k, v]) => [k, v.tep]))) {
  for (const [i, [tep, to]] of ds.entries()) {
    const b64 = readFileSync(new URL(`../../frontend/public/sounds/khoa-hoc/${tep}.mp3`, import.meta.url)).toString('base64');
    const x = new Float32Array(await p.evaluate(async ([s, k]) => { const b = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer); return [...T.gotTep(b, k).getChannelData(0)]; }, [b64, to]));
    const L = lufs([x], 44100), dinh = x.reduce((a, v) => Math.max(a, Math.abs(v)), 0), f = pho(x, 44100);
    const he = Math.min(to * 10 ** (((DICH[ten] ?? -21) - L) / 20), (to * 0.63) / dinh); // đỉnh không quá −4 dBFS dù tiếng rất ngắn
    TEP.push({ ten, tep, dai: +(x.length / 44100).toFixed(2), LUFS: +L.toFixed(1), 'đỉnh dBFS': +(20 * Math.log10(dinh)).toFixed(1), 'tâm phổ Hz': Math.round(f.tam), 'hệ số nên đặt': +he.toFixed(2) });
    if (ra) writeFileSync(join(ra, `${TEN[ten]} (thu thật${ds.length > 1 ? ` ${i + 1}` : ''}).wav`), wav([x], 44100));
  }
}
console.table(bang); console.table(TEP);
await tr.close();
