#!/usr/bin/env node
/**
 * Dựng từ điển "Từ khoá trong đề" của phòng ôn từ các kho từ đã có, không gọi AI (23/12/2026).
 *   npx tsx scripts/exam-tu-khoa/dung.mjs          xem số liệu
 *   npx tsx scripts/exam-tu-khoa/dung.mjs --ghi    ghi content/exams/_tu-khoa/tu-dien.json
 * Nguồn: sổ từ theo môn (content/ctlanguage/so-chuyen-nganh), từ vựng chung (tu-vung, chu-de-tu), từ vựng Dekiru và JPD113, cùng phần
 * soạn thêm cho môn chưa có sổ ở content/exams/_tu-khoa/bo-sung.txt. Sửa một nguồn thì chạy lại với --ghi.
 * NGHĨA ĐÚNG NGỮ CẢNH: một từ thường có nhiều nghĩa ("entry" là sự đi vào, bút toán, mục nhập). Script đọc các câu đề đã có bản tiếng
 * Việt, đếm nghĩa nào thật sự xuất hiện trong bản dịch khi từ đó có trong câu tiếng Anh, theo từng nhóm môn, rồi ghi vào `nghia`.
 * Từ thường mà không nghĩa nào được bản dịch xác nhận thì không đưa vào, thà thiếu còn hơn dạy sai.
 * Mỗi mục: [chữ, phiên âm, nghĩa, nguồn]. Nguồn là mã môn thường ("mae101"), nhóm soạn thêm ("@kinh-doanh") hoặc cấp độ ("A2", "N5").
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const goc = process.cwd(); const CTL = path.join(goc, 'content/ctlanguage');
const doc = (thu) => fs.readdirSync(thu).filter((f) => f.endsWith('.json')).sort().map((f) => [f.replace('.json', ''), JSON.parse(fs.readFileSync(path.join(thu, f), 'utf8'))]);
const mang = (j) => (Array.isArray(j) ? j : j.tu ?? Object.values(j).find(Array.isArray) ?? []).flatMap((x) => (Array.isArray(x?.tu) ? x.tu : [x]));

/** Nghĩa ngắn cho thẻ: bỏ phần giảng giải sau gạch dài; mục nhiều nghĩa theo lĩnh vực giữ nguyên để lúc phục vụ chọn đúng nghĩa. */
export function gonNghia(s) {
  return s.split(' · ').map((p) => {
    const nhan = /^\(([^)]{2,30})\)\s*/.exec(p)?.[0] ?? '';
    const than = p.slice(nhan.length).split(/\s+[–—]\s+(?!\()/)[0].replace(/\s*[;:]\s*(?:khác|vd|ví dụ|xem|đọc)\b.*$/i, '').trim();
    const x = nhan + than;
    return x.length > 90 ? `${x.slice(0, 88).replace(/[\s,;(][^\s,;(]*$/, '')}…` : x;
  }).join(' · ');
}
const furi = (s) => ({ chu: s.replace(/\{([^|}]+)\|[^}]+\}/g, '$1'), doc: s.replace(/\{[^|}]+\|([^}]+)\}/g, '$1') });

/** Các dạng chia hay gặp trong đề sơ cấp, ghi sẵn để khớp được 食べました, 書いて, 高かった mà không cần bộ tách từ. */
const NHOM1 = { う: ['い', 'って', 'った', 'わな'], く: ['き', 'いて', 'いた', 'かな'], ぐ: ['ぎ', 'いで', 'いだ', 'がな'], す: ['し', 'して', 'した', 'さな'], つ: ['ち', 'って', 'った', 'たな'], ぬ: ['に', 'んで', 'んだ', 'なな'], ぶ: ['び', 'んで', 'んだ', 'ばな'], む: ['み', 'んで', 'んだ', 'まな'], る: ['り', 'って', 'った', 'らな'] };
export function chiaDongTu(d, nhom) {
  if (nhom === 3) { const g = d.replace(/する$|くる$|来る$/, ''); return /来る$/.test(d) ? [d, `${g}来ま`, `${g}来て`, `${g}来た`, `${g}来な`] : /くる$/.test(d) ? [d, `${g}きま`, `${g}きて`, `${g}きた`, `${g}こな`] : [d, `${g}しま`, `${g}して`, `${g}した`, `${g}しな`]; }
  const g = d.slice(0, -1); if (nhom === 2) return [d, `${g}ま`, `${g}て`, `${g}た`, `${g}な`];
  const m = NHOM1[d.at(-1)]; if (!m) return [d];
  if (/(?:行く|いく)$/.test(d)) return [d, `${g}きま`, `${g}って`, `${g}った`, `${g}かな`];
  return [d, `${g}${m[0]}ま`, `${g}${m[1]}`, `${g}${m[2]}`, `${g}${m[3]}`];
}
/** Chuẩn hoá một mục tiếng Nhật: tách nhóm động từ, bỏ （な）, （する）, và sinh các dạng để dò trong đề. */
export function chuanNhat([chu, am, vi, nguon]) {
  const c = chu.split(/[／/]/)[0]; const a = (am || '').split(/[／/]/)[0];
  const v = /^(.+)［(.+)］\s*([123])?$/.exec(c); const va = /^(.+)［(.+)］/.exec(a); const bo = (x) => x.replace(/（[^）]*）|\([^)]*\)/g, '').trim();
  let ten = bo(c); let doc = bo(a); let dang;
  if (v) { ten = bo(v[1]); doc = va ? bo(va[1]) : doc; const n = Number(v[3]) || 1; dang = [...chiaDongTu(bo(v[2]), n), ...(va ? chiaDongTu(bo(va[2]), n) : [])]; }
  else if (/（する）|する$/.test(c)) { const g = ten.replace(/する$/, ''); dang = [g, ...(doc ? [doc.replace(/する$/, '')] : [])]; }
  else if (/い$/.test(ten) && !/（な）/.test(c) && /[一-龯]/.test(ten)) dang = [ten, doc].filter(Boolean).flatMap((x) => [x, `${x.slice(0, -1)}く`, `${x.slice(0, -1)}かった`]);
  else dang = [ten, doc].filter(Boolean);
  // Chuỗi kana quá ngắn dính vào mọi từ khác nên không dò.
  dang = [...new Set(dang)].filter((x) => (/[一-龯]/.test(x) ? x.length >= 1 : x.length >= 3) && !/[〜～…。]/.test(x));
  return ten && dang.length ? [ten, doc === ten ? '' : doc, vi, nguon, dang] : null;
}

function gomDekiru() {
  const thu = path.join(goc, 'frontend/src/app/language/[code]/dekiru/bai'); const ra = [];
  for (const f of fs.readdirSync(thu).filter((x) => /^bai\d+\.ts$/.test(x)).sort((a, b) => parseInt(a.slice(3), 10) - parseInt(b.slice(3), 10))) {
    for (const m of fs.readFileSync(path.join(thu, f), 'utf8').matchAll(/\{ w: '((?:[^'\\]|\\.)+)', pos: '((?:[^'\\]|\\.)*)', ipa: '(?:[^'\\]|\\.)*', vi: '((?:[^'\\]|\\.)+)'/g)) {
      if (/câu/.test(m[2])) continue;
      const w = furi(m[1].replace(/（お）|\(お\)|[〜～…]/g, '').trim());
      const vi = furi(m[3].replace(/\\'/g, "'")).chu;
      if (!w.chu || /[。？\s]/.test(w.chu)) continue;
      ra.push([w.chu, w.doc, vi, 'dekiru']);
    }
  }
  return ra;
}

export async function dung() {
  const ra = { en: [], ja: [], zh: [] };
  for (const nn of ['en', 'ja', 'zh']) {
    for (const [ma, j] of doc(path.join(CTL, 'so-chuyen-nganh', nn))) for (const x of mang(j)) ra[nn].push([x.chu, x.doc ?? '', gonNghia(x.nghia), ma.replace(/-\d+$/, '')]);
    for (const kho of ['tu-vung', 'chu-de-tu']) for (const [, j] of doc(path.join(CTL, kho, nn))) for (const x of mang(j)) if (x?.chu && x.nghia) ra[nn].push([x.chu, x.doc ?? '', gonNghia(x.nghia), x.cap ?? '?']);
  }
  const { WORDS } = await import(pathToFileURL(path.join(goc, 'content/vocab/jpd113-vocab.mjs')).href);
  ra.ja.unshift(...gomDekiru(), ...WORDS.map((w) => [w.word.replace(/（[^）]*）|[〜～]/g, ''), w.kana.replace(/（[^）]*）|[〜～]/g, ''), w.meaning, 'jpd113']));
  ra.ja = ra.ja.map(chuanNhat).filter(Boolean);
  let nhom = '';
  for (const d of fs.readFileSync(path.join(goc, 'content/exams/_tu-khoa/bo-sung.txt'), 'utf8').split('\n')) {
    if (!d.trim() || d.startsWith('#')) continue;
    if (d.startsWith('@')) { nhom = d.trim(); continue; }
    const [chu, vi, am] = d.split('|').map((x) => x.trim()); if (!chu || !vi || !nhom) throw new Error(`bo-sung.txt: dòng hỏng "${d}"`);
    ra.en.push([chu, am ?? '', vi, nhom]);
  }
  // Mục soạn thêm chưa có phiên âm thì mượn của mục cùng chữ.
  const am = new Map(ra.en.filter((x) => x[1]).map((x) => [x[0].toLowerCase(), x[1]]));
  const ghep = (c) => { const t = c.split(/[\s-]+/).map((x) => am.get(x)?.replace(/^\/|\/$/g, '')); return t.length > 1 && t.every(Boolean) ? `/${t.join(' ')}/` : ''; };
  for (const x of ra.en) if (!x[1]) x[1] = am.get(x[0].toLowerCase()) ?? ghep(x[0].toLowerCase());
  // Trùng chữ và cùng nguồn thì giữ mục đầu.
  for (const nn of Object.keys(ra)) { const co = new Set(); ra[nn] = ra[nn].filter((x) => { const k = `${x[0].toLowerCase()}|${x[3]}`; if (co.has(k)) return false; co.add(k); return true; }); }
  return ra;
}

const TACH = /[a-z][a-z0-9+#]*(?:['’-][a-z0-9]+)*/gi;
const dem1 = (s) => ` ${s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;
/** Tách phần nghĩa thành từng nghĩa ngắn để dò trong bản dịch. */
export const cacNghia = (s) => [...new Set(s.split(' · ').flatMap((p) => p.replace(/^\([^)]*\)\s*/, '').replace(/\([^)]*\)/g, '').split(/\s*[;,/:]\s*/)).map((x) => x.replace(/[….]+$/, '').trim()).filter((x) => x.length >= 2 && x.length <= 34))];

/** Đếm nghĩa theo nhóm môn trên các câu đề song ngữ. Trả { từ: { nhóm | '*': nghĩa } }. */
export async function hocNghia(en) {
  const { dangGoc, chuDeDoc } = await import('../../src/services/exam/tuKhoa.ts'); const { thongTinMon } = await import('../../src/services/exam/monThi.ts');
  const { nap, tepDe } = await import('../exam-de-anh/_kho.mjs');
  const nghiaCua = new Map(); // từ ⇒ các nghĩa ngắn, mọi nguồn
  for (const [chu, , vi] of en) { const k = chu.toLowerCase(); const co = nghiaCua.get(k) ?? new Set(); for (const x of cacNghia(vi)) if (x.toLowerCase() !== k) co.add(x); nghiaCua.set(k, co); }
  const theoDau = new Map(); for (const [k, ds] of nghiaCua) { const t = k.match(TACH); if (t && t.length <= 4 && ds.size) (theoDau.get(t[0]) ?? theoDau.set(t[0], []).get(t[0])).push({ k, t, ds: [...ds].map((x) => [x, dem1(x)]) }); }
  const cau = [];
  for (const f of tepDe()) {
    let s; try { s = await nap(f); } catch { continue; }
    const ma = s?.course?.courseCode ?? s?.course?.slug; if (!ma || /^(JPD|JIT|CHN|CHI|KOR)/.test(ma)) continue; const nhom = thongTinMon(ma, ma).nhom;
    const hai = (x) => { const v = String(x ?? ''); const i = v.indexOf('|||'); if (i >= 0) return [v.slice(0, i), v.slice(i + 3)]; const j = v.search(/<(?:div|span)[^>]*ml-vi/); return j > 0 ? [v.slice(0, j), v.slice(j)] : null; };
    for (const e of s.exams ?? []) if (e.isPublished !== false) for (const q of e.questions ?? []) for (const x of [q.prompt, ...(q.options ?? []).map((o) => o?.text ?? o)]) { const h = hai(x); if (!h) continue; const a = chuDeDoc(h[0]); const b = dem1(chuDeDoc(h[1])); if (b.length > 8 && a.length < 1500) cau.push([nhom, a, b]); }
  }
  console.log(`${cau.length} đoạn song ngữ`);
  // Tần suất nền của mỗi nghĩa, để chữ quá phổ biến ("cho", "là") không thắng nhờ trùng ngẫu nhiên.
  const mau = cau.filter((_, i) => i % Math.ceil(cau.length / 2500) === 0).map((c) => c[2]); const nen = new Map();
  const tan = (n) => { let v = nen.get(n); if (v == null) { v = mau.reduce((x, c) => x + (c.includes(n) ? 1 : 0), 0) / mau.length; nen.set(n, v); } return v; };
  const D = new Map();
  for (const [nhom, a, b] of cau) {
    const tk = (a.match(TACH) ?? []).map(dangGoc); const xong = new Set();
    for (let i = 0; i < tk.length; i++) for (const g of tk[i]) for (const w of theoDau.get(g) ?? []) {
      if (xong.has(w.k) || !w.t.every((x, n) => tk[i + n]?.includes(x))) continue; xong.add(w.k);
      const d = D.get(w.k) ?? D.set(w.k, {}).get(w.k);
      for (const n of [nhom, '*']) { const o = (d[n] ??= { n: 0, s: {} }); o.n += 1; }
      for (const [x, y] of w.ds) if (b.includes(y)) for (const n of [nhom, '*']) d[n].s[x] = (d[n].s[x] ?? 0) + 1;
    }
  }
  const ra = {};
  for (const [k, d] of D) for (const [n, o] of Object.entries(d)) {
    if (o.n < 3) continue;
    // Bằng điểm thì nghĩa dài hơn cụ thể hơn: "tập huấn luyện" thắng "tập".
    const ds = Object.entries(o.s).map(([x, c]) => [x, c / o.n, c / o.n / (tan(dem1(x)) + 0.002)]).filter((x) => x[1] >= 0.12 && x[2] >= 2.5).sort((p, q) => q[1] * (1 + q[0].length / 60) - p[1] * (1 + p[0].length / 60));
    if (ds[0]) (ra[k] ??= {})[n] = ds[0][0];
  }
  // Nghĩa chung ('*') phải được ít nhất hai nhóm môn xác nhận; "dividend = số bị chia" chỉ đúng ở môn toán thì ở lại môn toán.
  for (const [k, v] of Object.entries(ra)) if (v['*']) { const s = D.get(k); const c = Object.entries(s).filter(([n, o]) => n !== '*' && (o.s[v['*']] ?? 0) >= 2); if (c.length < 2) { if (c[0] && !v[c[0][0]]) v[c[0][0]] = v['*']; delete v['*']; } }
  // Nhóm môn gặp từ này nhiều lần mà bản dịch không xác nhận nghĩa nào: để trống, đừng mượn nghĩa của nhóm khác.
  for (const [k, v] of Object.entries(ra)) if (v['*']) for (const [n, o] of Object.entries(D.get(k))) if (n !== '*' && !v[n] && o.n >= 8 && (o.s[v['*']] ?? 0) / o.n < 0.05) v[n] = '';
  for (const [k, v] of Object.entries(ra)) { for (const n of Object.keys(v)) if (n !== '*' && v[n] === v['*']) delete v[n]; if (!Object.keys(v).length) delete ra[k]; }
  return ra;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const d = await dung(); const nghia = await hocNghia(d.en);
  // 320 từ thông dụng nhất của tiếng Anh (NGSL): người học nào cũng đã biết.
  const quen = JSON.parse(fs.readFileSync(path.join(CTL, 'chuan/en/ngsl.json'), 'utf8')).tu.filter((x) => x.rank <= 320).map((x) => x.w); const f = path.join(goc, 'content/exams/_tu-khoa/tu-dien.json');
  const s = `{\n${Object.entries(d).map(([nn, ds]) => `"${nn}":[\n${ds.map((x) => JSON.stringify(x)).join(',\n')}\n]`).join(',\n')},\n"nghia":{\n${Object.entries(nghia).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n},\n"quen":${JSON.stringify(quen)}\n}\n`;
  console.log(Object.keys(nghia).length, 'từ có nghĩa được bản dịch xác nhận'); console.log(Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v.length])), `${Math.round(s.length / 1024)} KB`);
  if (process.argv.includes('--ghi')) fs.writeFileSync(f, s); else console.log('Chưa ghi. Thêm --ghi để ghi tệp.');
}
