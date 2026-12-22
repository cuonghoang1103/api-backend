#!/usr/bin/env node
/**
 * Dựng `content/exams/_de-anh.json` (số phương án, số phải chọn, đáp án, chỗ che của từng trang) và
 * `content/exams/_de-anh-chu/<MÃ>.json` (chữ đọc được, chỉ cho gia sư AI) từ kết quả OCR (EX-02).
 *
 *   1. swiftc -O scripts/exam-de-anh/ocr.swift -o /tmp/ocr && /tmp/ocr < anh.tsv > ocr.jsonl      # macOS, chạy tại máy, không tốn tiền
 *      anh.tsv mỗi dòng: mã môn ⇥ mã đề ⇥ số trang ⇥ URL ảnh ⇥ (tuỳ chọn) đường dẫn ảnh trên máy — in bằng `--in-tsv`
 *   2. node scripts/exam-de-anh/dung.mjs --ocr <tệp.jsonl …>            # in thống kê
 *      node scripts/exam-de-anh/dung.mjs --ocr <tệp.jsonl …> --ghi
 *
 * Đáp án lấy theo thứ tự tin cậy: (T) người/AI đọc tay ở `_de-anh-tay.json` → (I) in sẵn trên trang đề → (G) câu cùng môn đã có
 * đáp án, đề bài và mọi phương án khớp. Số đáp án khác số "Choose N answers" ghi trên trang thì BỎ, để trống. Không đoán.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { laFeLuuNhamPe } from '../_exam-loai.mjs';
import { chuanChu, docTrang, ghepDapAn } from './_doc-trang.mjs';

const DE = 'content/exams';
const i0 = process.argv.indexOf('--ocr');
const TEP = i0 < 0 ? [] : process.argv.slice(i0 + 1).filter((x) => x.endsWith('.jsonl'));
const GHI = process.argv.includes('--ghi');
const nap = async (f) => (await import(pathToFileURL(path.resolve(DE, f)).href)).default;
const tep = fs.readdirSync(DE).filter((f) => f.endsWith('.mjs'));

const deAnh = [];
for (const f of tep.filter((x) => x.endsWith('-DE-GOC.mjs'))) {
  const s = await nap(f);
  for (const e of s.exams) if ((laFeLuuNhamPe(e) || e.kind === 'FE') && e.questions.every((q) => q.kind === 'WRITE' && q.imageUrl)) deAnh.push({ ma: s.course.courseCode, code: e.code, anh: e.questions.map((q) => q.imageUrl) });
}
if (process.argv.includes('--in-tsv')) { fs.writeSync(1, deAnh.flatMap((d) => d.anh.map((u, i) => [d.ma, d.code, i + 1, u].join('\t'))).join('\n') + '\n'); process.exit(0); }
if (!TEP.length) { console.error('Thiếu --ocr <tệp.jsonl …>'); process.exit(2); }

const ocr = new Map();
for (const f of TEP) for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
  if (!l) continue;
  let o; try { o = JSON.parse(l); } catch { continue; }
  if (!o.t) continue;
  const k = `${o.ma}|${o.code}|${o.so}`; const cu = ocr.get(k);
  if (!cu || (o.t[0]?.length ?? 0) >= (cu.t[0]?.length ?? 0)) ocr.set(k, o);
}

// Kho câu chữ đã có đáp án, theo môn.
const boThe = (s) => String(s ?? '').split('|||')[0].replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ');
const kho = new Map();
for (const f of tep.filter((x) => !x.endsWith('-DE-GOC.mjs'))) {
  let s; try { s = await nap(f); } catch { continue; }
  const ma = s?.course?.courseCode; if (!ma) continue;
  for (const e of s.exams ?? []) for (const q of e.questions ?? []) if ((q.kind ?? 'MCQ') === 'MCQ' && q.correctIndexes?.length && q.options?.length) {
    (kho.get(ma) ?? kho.set(ma, []).get(ma)).push({ hoi: boThe(/ml-en/.test(q.prompt) ? q.prompt.replace(/<div class="ml-vi">[\s\S]*$/, '') : q.prompt), luaChon: q.options.map((o) => boThe(o.text)), dung: q.correctIndexes });
  }
}
const tay = fs.existsSync(`${DE}/_de-anh-tay.json`) ? JSON.parse(fs.readFileSync(`${DE}/_de-anh-tay.json`, 'utf8')) : {};

const trai = []; const ra = {}; const chu = {}; const dem = { trang: 0, thieuOcr: 0, tracNghiem: 0, T: 0, I: 0, G: 0, boLech: 0, trai: 0, soCung: 0 };
const trangTheoMon = new Map();
for (const d of deAnh) {
  d.trang = d.anh.map((_, i) => { const o = ocr.get(`${d.ma}|${d.code}|${i + 1}`); return o ? docTrang(o) : null; });
  // Đề khác cùng môn có đáp án in sẵn cũng là nguồn ghép.
  for (const t of d.trang) if (t?.dap && t.luaChon.length >= 2 && (!t.chon || t.chon === t.dap.length)) {
    (trangTheoMon.get(d.ma) ?? trangTheoMon.set(d.ma, []).get(d.ma)).push({ hoi: t.hoi, luaChon: t.luaChon, dung: [...t.dap].map((c) => c.charCodeAt(0) - 65), cua: d.code });
  }
}
for (const d of deAnh) {
  const k = `${d.ma}|${d.code}`; const nguonCau = [...(kho.get(d.ma) ?? []), ...(trangTheoMon.get(d.ma) ?? []).filter((x) => x.cua !== d.code)];
  const dau = new Map(); for (const c of nguonCau) { const h = chuanChu(c.hoi).slice(0, 12); (dau.get(h) ?? dau.set(h, []).get(h)).push(c); }
  let pa = ''; let chon = ''; let nguon = ''; const dap = []; const che = {};
  // Cả đề thường cùng một số phương án: trang đọc ít hơn số phổ biến của đề thì lấy số phổ biến (trừ câu đúng/sai).
  const pho = Number(Object.entries(d.trang.reduce((m, t) => { if (t?.pa) m[t.pa] = (m[t.pa] ?? 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 4);
  d.trang.forEach((t, i) => {
    dem.trang += 1; if (!t) dem.thieuOcr += 1;
    const n = t?.pa ? (t.pa === 2 ? 2 : Math.max(t.pa, pho)) : 0; if (n) dem.tracNghiem += 1;
    let x = ''; let s = '-';
    const hop = (v) => !!v && (!t?.chon || t.chon === v.length) && [...v].every((c) => c.charCodeAt(0) - 65 < (n || 8));
    let ghep = '';
    if (t && t.hoi) for (const c of dau.get(chuanChu(t.hoi).slice(0, 12)) ?? []) { ghep = ghepDapAn(t, c); if (ghep) break; }
    if (t?.dap && ghep) { dem.soCung += 1; if (ghep !== t.dap) { dem.trai += 1; trai.push({ de: k, trang: i + 1, inSan: t.dap, trongWeb: ghep, hoi: t.hoi.slice(0, 160), anh: d.anh[i] }); } }
    if (tay[k]?.dap?.[i]) { x = tay[k].dap[i]; s = 'T'; }
    else if (hop(t?.dap)) { x = t.dap; s = 'I'; }
    else if (!t?.dap && hop(ghep)) { x = ghep; s = 'G'; }
    else if (t?.dap) dem.boLech += 1;
    if (s !== '-') dem[s] += 1;
    pa += String(n); chon += String(Math.min(t?.chon ?? 0, 9)); dap.push(x); nguon += s;
    if (t?.che) che[i] = t.che;
  });
  ra[k] = { pa, chon, dap, nguon, ...(Object.keys(che).length ? { che } : {}) };
  (chu[d.ma] ??= {})[d.code] = d.trang.map((t) => (t ? t.chu.join('\n').slice(0, 1800) : ''));
}
const du = Object.values(ra).map((x) => x.dap.filter(Boolean).length / x.dap.length);
console.log(`${deAnh.length} đề · ${dem.trang} trang (thiếu OCR ${dem.thieuOcr}) · trắc nghiệm ${dem.tracNghiem}`);
console.log(`đáp án: đọc tay ${dem.T}, in sẵn ${dem.I}, ghép câu cùng môn ${dem.G}, bỏ vì số đáp án không khớp ${dem.boLech}`);
console.log(`đối chiếu in sẵn với câu cùng môn: ${dem.soCung} trang so được, ${dem.trai} trang khác nhau`);
console.log(`đề đủ đáp án: ${du.filter((x) => x === 1).length} · từ 90%: ${du.filter((x) => x >= 0.9).length} · có một phần: ${du.filter((x) => x > 0 && x < 0.9).length} · chưa có câu nào: ${du.filter((x) => x === 0).length}`);
const iTrai = process.argv.indexOf('--khac'); // danh sách để người soát: đáp án in trên trang đề khác đáp án trong web
if (iTrai > 0) fs.writeFileSync(process.argv[iTrai + 1], JSON.stringify(trai, null, 1));
if (GHI) {
  fs.writeFileSync(`${DE}/_de-anh.json`, `{\n${Object.entries(ra).sort((a, b) => a[0].localeCompare(b[0])).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}\n`);
  fs.mkdirSync(`${DE}/_de-anh-chu`, { recursive: true });
  for (const [ma, v] of Object.entries(chu)) fs.writeFileSync(`${DE}/_de-anh-chu/${ma}.json`, JSON.stringify(v));
  console.log('Đã ghi.');
}
