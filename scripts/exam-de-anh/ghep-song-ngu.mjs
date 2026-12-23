#!/usr/bin/env node
/**
 * Ghép trang đề ảnh với câu chữ đã có sẵn hai thứ tiếng trong kho đề (23/12/2026), để phòng ôn hiện ngay đề và phương án Anh Việt mà không
 * phải dịch lại. Nhiều đề ảnh chụp lại đúng những câu đã có bản chữ. Chỉ nhận khi đề bài khớp và MỌI phương án khớp một một.
 *   node scripts/exam-de-anh/ghep-song-ngu.mjs [--ghi]
 * Ra: content/exams/_de-anh-song-ngu.json = { "<MÃ>|<đề>": { "<trang>": ["<MÃ>|<đề chữ>", <vị trí câu>, "<phương án nào ứng với A, B, C…>", "<dấu vết>"] } }
 * Dấu vết (8 ký tự băm của đề bài) để máy chủ bỏ qua khi câu chữ đã bị sửa sau lần ghép này.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { DE, nap, tepDe } from './_kho.mjs';

const GIONG = { а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', х: 'x', т: 't', м: 'm', н: 'h', к: 'k', в: 'b', і: 'i', у: 'y' };
const boThe = (s) => String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ');
export const gocCua = (s) => boThe(/ml-en/.test(s) ? String(s).replace(/<(div|span)[^>]*ml-vi[\s\S]*$/, '') : String(s ?? '').split('|||')[0]);
export const chuan = (s) => String(s).toLowerCase().replace(/[а-яі]/g, (c) => GIONG[c] ?? c).normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, '');
export const dauVet = (prompt) => createHash('sha256').update(String(prompt)).digest('hex').slice(0, 8);
/** Mức giống 0..1 theo khoảng cách sửa, dừng sớm khi chắc chắn thấp. */
export function giong(a, b) {
  if (a === b) return 1; const n = Math.max(a.length, b.length); if (!n) return 0; const tran = Math.floor(n * 0.2) + 1;
  if (Math.abs(a.length - b.length) > tran) return 0;
  let cu = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const moi = [i]; let nho = i; for (let j = 1; j <= b.length; j++) { const v = Math.min(cu[j] + 1, moi[j - 1] + 1, cu[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); moi.push(v); if (v < nho) nho = v; } if (nho > tran) return 0; cu = moi; }
  return 1 - cu[b.length] / n;
}
export function tachTrang(chu) {
  const pa = []; const hoi = [];
  for (const d of String(chu).split('\n')) { const m = /^\s*([A-H])\s*[.)]\s*(.*)$/.exec(d) ?? /^\s*([a-h])[.)]\s+(.*)$/.exec(d); if (m && m[1].toUpperCase().charCodeAt(0) - 65 === pa.length) pa.push(m[2]); else if (pa.length) pa[pa.length - 1] += ` ${d}`; else hoi.push(d); }
  return { hoi: hoi.join(' '), pa };
}
const dong = (s) => s.split(' ');
/** Vết in chìm và số trang dính vào cuối phương án: thử cả bản cắt bớt một, hai từ cuối. */
const bienThe = (s) => { const t = dong(s.trim()); return [s, t.slice(0, -1).join(' '), t.slice(0, -2).join(' ')].map(chuan).filter((x, i) => i === 0 || x); };

export function ghepMot(trang, c) {
  const h = giong(chuan(trang.hoi), c.hoi); const nganHon = c.hoi.length > 24 && chuan(trang.hoi).includes(c.hoi);
  if (h < 0.93 && !nganHon) return null;
  if (trang.pa.length < 2 || trang.pa.length !== c.pa.length) return null;
  const dung = new Set(); let ra = '';
  for (const p of trang.pa) {
    const bt = bienThe(p); let tot = -1; let diem = 0;
    c.pa.forEach((q, i) => { if (dung.has(i)) return; for (const b of bt) { const g = q.length <= 3 ? (b === q ? 1 : 0) : giong(b, q); if (g > diem) { diem = g; tot = i; } } });
    if (tot < 0 || diem < 0.88) return null;
    dung.add(tot); ra += String(tot);
  }
  return ra;
}

async function chay() {
  const kho = new Map(); const theoCau = new Map();
  for (const f of tepDe().filter((x) => !x.endsWith('-DE-GOC.mjs'))) {
    let s; try { s = await nap(f); } catch { continue; }
    const ma = s?.course?.courseCode; if (!ma) continue;
    for (const e of s.exams ?? []) if (e.isPublished !== false) (e.questions ?? []).forEach((q, i) => {
      if ((q.kind ?? 'MCQ') !== 'MCQ' || !q.options?.length) return;
      const hoi = chuan(gocCua(q.prompt)); if (hoi.length < 6) return;
      const m = { k: `${ma}|${e.code}`, i, hoi, pa: q.options.map((o) => chuan(gocCua(o.text ?? o))), vet: dauVet(q.prompt), ma };
      if (new Set(m.pa).size !== m.pa.length || m.pa.some((x) => !x)) return;
      theoCau.set(`${m.k}|${i}`, m);
      const dau = hoi.slice(0, 10); (kho.get(dau) ?? kho.set(dau, []).get(dau)).push(m);
    });
  }
  const ra = {}; let trang = 0; let co = 0; const theoMon = {};
  for (const f of fs.readdirSync(`${DE}/_de-anh-chu`)) {
    const ma = f.replace('.json', ''); const j = JSON.parse(fs.readFileSync(`${DE}/_de-anh-chu/${f}`, 'utf8')); theoMon[ma] = [0, 0];
    for (const code of Object.keys(j)) j[code].forEach((chu, i) => {
      trang += 1; theoMon[ma][1] += 1; if (!chu) return;
      const t = tachTrang(chu); const ds = (kho.get(chuan(t.hoi).slice(0, 10)) ?? []).sort((a, b) => Number(b.ma === ma) - Number(a.ma === ma));
      for (const c of ds) { const g = ghepMot(t, c); if (g) { (ra[`${ma}|${code}`] ??= {})[i] = [c.k, c.i, g, c.vet]; co += 1; theoMon[ma][0] += 1; break; } }
    });
  }
  // Đề ảnh chụp đúng một đề chữ, cùng thứ tự câu và phương án: câu máy đọc mất đề bài thì lấy theo vị trí, miễn là phần đọc được có trong câu đó.
  let theoViTri = 0;
  for (const [k, m] of Object.entries(ra)) {
    const [ma, code] = k.split('|'); const chu = JSON.parse(fs.readFileSync(`${DE}/_de-anh-chu/${ma}.json`, 'utf8'))[code];
    const dem = {}; for (const [i, v] of Object.entries(m)) if (Number(i) === v[1] && /^0?1?2?3?4?5?$/.test(v[2])) dem[v[0]] = (dem[v[0]] ?? 0) + 1;
    const [goc, n] = Object.entries(dem).sort((a, b) => b[1] - a[1])[0] ?? []; if (!goc || n < chu.length * 0.5) continue;
    chu.forEach((c, i) => {
      const q = theoCau.get(`${goc}|${i}`); if (m[i] || !q) return;
      const tu = [...new Set((String(c).toLowerCase().match(/[a-z]{4,}/g) ?? []))]; const het = q.hoi + q.pa.join('');
      if (tu.length < 4 || tu.filter((x) => het.includes(chuan(x))).length < tu.length * 0.7) return;
      m[i] = [goc, i, q.pa.map((_, j) => j).join(''), q.vet]; theoViTri += 1; co += 1; theoMon[ma][0] += 1;
    });
  }
  console.log(`trong đó ${theoViTri} trang ghép theo vị trí câu`);
  console.log(`${trang} trang ảnh, ${co} trang ghép được với câu chữ có sẵn hai thứ tiếng (${(co / trang * 100).toFixed(1)}%), ${Object.keys(ra).length} đề`);
  console.log(Object.entries(theoMon).filter(([, v]) => v[0]).sort((a, b) => b[1][0] - a[1][0]).slice(0, 25).map(([m, v]) => `${m} ${v[0]}/${v[1]}`).join('  '));
  if (process.argv.includes('--ghi')) fs.writeFileSync(`${DE}/_de-anh-song-ngu.json`, `{\n${Object.entries(ra).sort((a, b) => a[0].localeCompare(b[0])).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}\n`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await chay();
