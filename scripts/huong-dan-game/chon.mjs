// node chon.mjs <nghe.json> — chọn seed có lời Whisper khớp chữ nhất ⇒ am/<id>.wav; in câu khớp kém.
import { readFileSync, copyFileSync, mkdirSync } from 'node:fs';
const nghe = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const cau = JSON.parse(readFileSync('cau.json', 'utf8'));
const chuan = (s) => s.toLowerCase().normalize('NFC').replace(/[^\p{L}\d\s]/gu, ' ').replace(/\s+/g, ' ').trim();
function khop(a, b) { const x = chuan(a), y = chuan(b); if (!x || !y) return 0; const m = x.length, n = y.length; let p = new Uint16Array(n + 1), c = new Uint16Array(n + 1);
  for (let i = 1; i <= m; i++) { for (let j = 1; j <= n; j++) c[j] = x[i - 1] === y[j - 1] ? p[j - 1] + 1 : Math.max(p[j], c[j - 1]); [p, c] = [c, p]; } return 2 * p[n] / (m + n); }
mkdirSync('am', { recursive: true });
let kem = 0;
for (const { id, hien } of cau) {
  const ung = Object.keys(nghe).filter((k) => k.startsWith(id + '-')).map((k) => ({ k, d: khop(nghe[k].text, hien), t: nghe[k].text }));
  if (!ung.length) { console.log('THIẾU', id, hien); continue; }
  ung.sort((a, b) => b.d - a.d);
  copyFileSync(`lo/${ung[0].k}.wav`, `am/${id}.wav`);
  if (ung[0].d < 0.9) { kem++; console.log(`${ung[0].d.toFixed(2)} ${ung[0].k}\n  CHỮ: ${hien}\n  NGHE: ${ung[0].t}`); }
}
console.log('khớp kém:', kem, '/', cau.length);
