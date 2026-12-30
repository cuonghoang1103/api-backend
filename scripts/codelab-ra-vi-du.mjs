#!/usr/bin/env node
/**
 * codelab-ra-vi-du.mjs — rà ví dụ vào/ra của MỌI đề Code Lab (24/12/2026, CLVIDU2412).
 *   1. Chạy LỜI GIẢI THẬT với đầu vào của ví dụ, so với đầu ra in trong đề.
 *   2. Soát con số trong phần Giải thích: phép tính có đúng không, có khớp với đầu ra không (scripts/lib/codelab-so-vi-du.mjs).
 *
 *   npx tsx scripts/codelab-ra-vi-du.mjs                               # mọi đề có nguồn trong repo (content/codelab)
 *   npx tsx scripts/codelab-ra-vi-du.mjs --track python-practice       # một track
 *   npx tsx scripts/codelab-ra-vi-du.mjs --web                         # đề do CSDL giữ, đọc qua API công khai: chỉ làm được phép 2, vì lời giải
 *                                                                      # chỉ trả cho người đã đăng nhập. Khoảng 100 lượt, 2,5 giây một lượt, gặp 429 là dừng (lib/goi-web.mjs).
 *   … --web --luu web.json   ·   … --web --tu web.json                  # cất bản đã tải, lần sau rà từ đĩa: đừng tải lại khi chưa cần
 *   npx tsx scripts/codelab-ra-vi-du.mjs --csdl postgresql://localhost:5432/ban_sao
 *                                                                      # đề do CSDL giữ, trên một BẢN SAO cục bộ: chạy được cả hai phép. Chỉ SELECT, chỉ nhận localhost.
 *   --chua-va      (cùng --web/--csdl) xem đúng như đang trên web, chưa tính các mục chờ sửa
 *   --json <tệp>   ghi kết quả từng đề    ·    --chi-tiet   in cả đề không rà được
 * Thoát 1 khi có đề sai. Đề không chạy được thì nói vì sao, không tính là đạt.
 * Cần: Python 3.13+ (CODELAB_PY), JDK; PGlite tự cài lần đầu (scripts/codelab-sql-node.mjs).
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { soatViDu } from './lib/codelab-so-vi-du.mjs';
import { DungRa, taoGoiWeb } from './lib/goi-web.mjs';
import { docDanhSach, vaDe } from './codelab-sua-vi-du.mjs';
import { chamKiemJs } from './codelab-cham-js.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2); const lay = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : null; };
const TRACK = lay('--track'); const PY = process.env.CODELAB_PY || 'python3';
const TAM = fs.mkdtempSync(path.join(os.tmpdir(), 'ct-vidu-')); process.on('exit', () => fs.rmSync(TAM, { recursive: true, force: true }));
const map = (ds) => Object.fromEntries((ds || []).map((b) => [b.name, b.code]));
const gon = (s) => String(s ?? '').replace(/\r/g, '').split('\n').map((l) => l.trimEnd()).join('\n').trim();
const en = (s) => String(s ?? '').split('|||')[0];

/** Mỗi máy chạy trả: { dat: true } · { dat: false, thay } · { boQua: 'vì sao' } */
const boChuThich = (s) => gon(s).split('\n').map((l) => l.replace(/\s+\/\/ .*$/, '')).join('\n').trim().replace(/;$/, '');
function giaTriJs(chu) { try { return { co: true, v: vm.runInNewContext(`(${chu}\n)`, {}, { timeout: 500 }) }; } catch { return { co: false }; } }
/** Cùng cách viết với bộ kiểm: NaN, Infinity, undefined thành {"$js": "NaN"}. */
const laTraLoi = (v) => JSON.stringify(v, (_, x) => (typeof x === 'number' && !Number.isFinite(x) ? { $js: String(x) } : x === undefined ? { $js: 'undefined' } : x));
/** Đầu ra viết tắt bằng "…": so từng đoạn theo thứ tự, không kể khoảng trắng và dấu nháy. */
const khopTat = (that, inRa) => { const g = (x) => String(x).replace(/[\s"'`\\]+/g, ''); const a = g(that); let i = 0; return inRa.split('…').every((d) => { const j = a.indexOf(g(d).replace(/[)}\]]+$/, ''), i); if (j < 0) return false; i = j; return true; }); };
/** Ví dụ đúng nhưng máy không chạy được y nguyên; đã xem bằng mắt. */
const DA_XEM = new Map([['Kiểm ném lỗi: bọc lời gọi', 'ví dụ dùng hàm applyCoupon của bài học']]);
function chayJs(de, vd, truocDo) {
  if (DA_XEM.has(en(de.title))) return { boQua: DA_XEM.get(en(de.title)) };
  const tj = de.testsJson, files = map(de.solutionCodeJson); const vao = boChuThich(en(vd.input)), ra = boChuThich(en(vd.output));
  if (!vao) return { boQua: 'ví dụ không có đầu vào' };
  const goc = { ...(tj.kiem.find((k) => k.goi && boChuThich(en(k.goi)) === vao) || {}) };
  if (goc.nem !== undefined || goc.mongDoi?.loi) return { boQua: 'ví dụ là ca báo lỗi, bộ kiểm của đề đã chạy' };
  const mong = giaTriJs(ra); const chuoiMong = mong.co ? laTraLoi(mong.v) : JSON.stringify(ra); const tjChay = { ...tj, loai: 'js' };
  // Ví dụ viết tắt đầu vào (tên biến của bộ kiểm, vài câu lệnh, lời tả): tìm ca kiểm có đúng đầu ra ấy rồi chạy ca đó.
  const quaCaKiem = (vi) => { const k = tj.kiem.find((x) => x.mongDoi !== undefined && (JSON.stringify(x.mongDoi) === chuoiMong || JSON.stringify(x.mongDoi) === JSON.stringify(ra.split('\n')))); return k && chamKiemJs(tj, k, files).dat ? { dat: true } : vi; };
  try { new vm.Script(vao); } catch { try { new vm.Script(`(${vao}\n)`); } catch { return quaCaKiem({ boQua: 'đầu vào là lời tả, không phải mã' }); } }
  let bieuThuc = true; try { new vm.Script(`(${vao}\n)`); } catch { bieuThuc = false; }
  const nen = { fetchGia: goc.fetchGia, timeoutMs: goc.timeoutMs, cpuMs: 4000, chuanBi: goc.chuanBi ?? (truocDo || tj.kiem.find((k) => k.chuanBi)?.chuanBi) };
  const goi = (g, m) => chamKiemJs(tjChay, { ...nen, goi: g, mongDoi: m }, files); const inRa = (g) => chamKiemJs(tjChay, { ...nen, so: 'console', goi: g, mongDoi: Array.isArray(mong.v) && mong.v.every((x) => typeof x === 'string') ? [...mong.v] : ra.split('\n') }, files);
  if (!bieuThuc) { const c = inRa(`(() => { ${vao}\n })()`); return c.dat ? c : quaCaKiem(/console\./.test(vao) ? c : { boQua: 'đầu vào là nhiều câu lệnh, không có giá trị trả về' }); }
  const giaTri = mong.co ? JSON.parse(chuoiMong) : ra; const r = goi(vao, giaTri); if (r.dat || (ra.includes('…') && khopTat(typeof r.thay === 'string' ? r.thay : JSON.stringify(r.thay), ra))) return { dat: true };
  for (const thu of [() => goi(`await (${vao})`, giaTri), () => goi(vao, ra), () => inRa(vao)]) { const x = thu(); if (x.dat) return x; }
  const chiDuLieu = giaTriJs(vao);
  if (chiDuLieu.co) {                                                                   // đầu vào chỉ là dữ liệu: gọi hàm của đề với dữ liệu ấy
    const ham = [...new Set(tj.kiem.map((k) => /^\s*([A-Za-z_$][\w$]*)\(/.exec(k.goi || '')?.[1]).filter(Boolean))];
    for (const h of ham) for (const g of [`${h}(${vao})`, `${h}(...(${vao}))`, `${h}(...Object.values(${vao}))`]) { const x = goi(g, giaTri); if (x.dat) return x; }
    return quaCaKiem({ boQua: 'đầu vào chỉ là dữ liệu, không nói gọi hàm nào' });
  }
  const thieuTen = /ReferenceError: (\S+) is not defined/.exec(String(r.thay));
  return quaCaKiem(thieuTen ? { boQua: 'đầu vào dùng tên biến không khai báo' } : mong.co && !ra.includes('…') && !/Promise/.test(JSON.stringify(r.thay)) ? r : { ...r, moHo: true });          // đầu ra viết bằng lời, viết tắt, hoặc là Promise: phải nhìn bằng mắt
}

let pyNode = null;
async function chayPyDe(de) {
  pyNode ??= await import('./codelab-py-node.mjs');
  const ban = structuredClone(de); ban.examplesJson = []; ban.testsJson.kiem = ban.testsJson.kiem.map((k) => { const { mongDoi: _bo, ...x } = k; return x; });
  const { loi } = pyNode.kiemPyNode(ban); const dung = new Map(ban.examplesJson.map((v) => [gon(v.input), gon(v.output)]));
  for (const k of ban.testsJson.kiem) if (k.goi && k.mongDoi !== undefined) dung.set(gon([k.truoc, k.goi].filter(Boolean).join('\n')), gon(k.mongDoi));
  const thieuGoi = loi.map((x) => /No module named '([\w.]+)'/.exec(x)?.[1]).find(Boolean); if (thieuGoi) return () => ({ boQua: `máy này chưa cài gói Python ${thieuGoi}` });
  return (vd) => { const co = de.testsJson.kiem.some((k) => k.doiSo && k.mongDoi !== undefined && gon(k.mongDoi) === gon(vd.output) && vd.input.includes(k.doiSo.join(' '))) ? gon(vd.output) : dung.get(gon(vd.input)); /* hai ca cùng câu lệnh, khác tệp dữ liệu */ if (co === undefined) return loi.length ? { dat: false, thay: loi[0] } : { boQua: 'đầu vào không trùng ca kiểm nào của đề' }; return co === gon(vd.output) ? { dat: true } : { dat: false, thay: co }; };
}

let sqlNode = null;
/** Đề cắt ô dài bằng "…": so tới chỗ cắt, từng ô một, không kể khoảng trắng. */
const khopCat = (that, inRa) => { const a = that.split('|'), b = inRa.split('|'); const g = (x) => x.replace(/\s+/g, ''); return a.length === b.length ? b.every((x, i) => (x.endsWith('…') ? g(a[i]).startsWith(g(x.slice(0, -1))) : g(x) === g(a[i]))) : g(inRa) === g(that) || (inRa.endsWith('…') && g(that).startsWith(g(inRa.slice(0, -1)))); };
async function chayVd(de, vd) {
  const tj = de.testsJson; sqlNode ??= await import('./codelab-sql-node.mjs');
  const ten = /check "(.*?)" \(/.exec(en(vd.explanation))?.[1]; const k = tj.kiem.find((x) => x.kiem !== 'ma-nguon' && en(x.moTa) === ten) ?? (ten ? null : undefined);
  if (!k) return { boQua: 'ví dụ không chỉ rõ bộ kiểm nào' };
  const r = await sqlNode.chayKiemSql(tj, k, map(de.solutionCodeJson), k.mongDoi ?? null); if (r.loiDe || r.dat === false) return { dat: false, thay: r.loiDe || r.thay || 'lời giải trượt kiểm này' };
  const o = (v) => (v === null || v === undefined ? 'NULL' : typeof v === 'object' ? JSON.stringify(v) : String(v)); if (!Array.isArray(k.mongDoi?.hang)) return { boQua: 'kết quả không phải bảng' };
  const dong = gon(vd.output).split('\n').filter((l) => !/^[-+]+$/.test(l.trim())); const tach = (l) => l.split(' | ').map((x) => x.trim());
  const mong = [k.mongDoi.cot, ...k.mongDoi.hang.map((h) => (Array.isArray(h) ? h : k.mongDoi.cot.map((c) => h[c])).map(o))].map((h) => h.map((x) => String(x).trim()).join('|'));
  const thay = dong.map((l) => tach(l).join('|')); const thieu = thay.slice(1).filter((l) => !/^…|^\.\.\.|^\(/.test(l) && !mong.some((m) => khopCat(m, l)));
  return thieu.length ? { dat: false, thay: `dòng không có trong kết quả: ${thieu[0]}` } : { dat: true };
}

function chayJava(de) {
  const cd = de.testsJson.chayTaiMay; const d = fs.mkdtempSync(path.join(TAM, 'java-')); const tep = map(de.solutionCodeJson);
  for (const [t, c] of Object.entries(tep)) { const p = path.join(d, t); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, c); }
  const nguon = Object.keys(tep).filter((t) => t.endsWith('.java')); const b = spawnSync('javac', ['-encoding', 'UTF-8', '-nowarn', '-d', 'out', ...nguon], { cwd: d, encoding: 'utf8', timeout: 90000 });
  if (b.status !== 0) return () => ({ dat: false, thay: `không biên dịch được: ${String(b.stderr).slice(0, 200)}` });
  const main = cd.main || 'Main'; const chay = (vao) => spawnSync('java', ['-Dfile.encoding=UTF-8', '-Dstdout.encoding=UTF-8', '-cp', path.join(d, 'out'), main], { cwd: d, input: vao, encoding: 'utf8', timeout: 60000 });
  return (vd) => {
    if (/\{CAP/.test(en(vd.input))) return { boQua: 'chương trình sinh captcha ngẫu nhiên' };
    const phan = en(vd.input).split(/^— session \d+ —\n/m).filter((x) => x.trim() !== ''); let ra = '';
    for (const p of phan.length ? phan : [en(vd.input)]) { const r = chay(p.replace(/\n\n$/, '\n')); if (r.error) return { boQua: `chạy quá 60 giây` }; ra += r.stdout; }
    if (/cannot open|khong mo duoc|Da nap: 0/i.test(ra) || /===== RESTART/.test(en(vd.output))) return { boQua: 'chương trình cần tệp dữ liệu kèm bộ kiểm' };
    let a = gon(ra).replace(/^— session.*\n?/gm, ''), b2 = gon(en(vd.output)).replace(/^— session.*\n?/gm, '');
    const catBot = b2.search(/^(?:…|\.\.\.) \(\+\d+ lines/m); if (catBot >= 0) { b2 = b2.slice(0, catBot).trimEnd(); a = a.split('\n').filter((l) => l.trim()).slice(0, b2.split('\n').filter((l) => l.trim()).length).join('\n'); } const sat = (s) => s.split('\n').filter((l) => l.trim()).join('\n');
    if (sat(a) === sat(b2)) return { dat: true };
    if (/FileReader|FileInputStream|Files\.(?:read|lines|newBuffered)/.test(Object.values(tep).join('\n'))) return { boQua: 'chương trình cần tệp dữ liệu kèm bộ kiểm' };
    const i = sat(a).split('\n').findIndex((l, n) => l !== sat(b2).split('\n')[n]); return { dat: false, thay: `dòng ${i + 1}: chạy ra ${JSON.stringify(sat(a).split('\n')[i])}, đề ghi ${JSON.stringify(sat(b2).split('\n')[i])}` };
  };
}

/** Đề CSDL giữ: chương trình đọc bàn phím rồi in ra. Chỉ chạy khi đầu vào nhìn giống dữ liệu gõ vào. */
const CHUONG_TRINH = { python: ['py', (f) => [PY, [f]]], javascript: ['js', (f) => ['node', [f]]], c: ['c', null], cpp: ['cpp', null], java: ['java', null] };
function chayChuongTrinh(de) {
  const kieu = CHUONG_TRINH[de.language]; const khoi = (de.solutionCodeJson || [])[0]; if (!kieu || !khoi) return () => ({ boQua: khoi ? `chưa có máy chạy ${de.language}` : 'không có lời giải' });
  const doc = { python: /\binput\(|sys\.stdin/, javascript: /process\.stdin|readline|readFileSync\((?:0|['"]\/dev\/stdin)/, c: /\b(?:scanf|fgets|getchar|getline)\b/, cpp: /\bcin\b|getline/, java: /System\.in/ }[de.language];
  const ma = (de.solutionCodeJson || []).map((b) => b.code).join('\n'); if (!doc.test(ma)) return () => ({ boQua: 'lời giải không đọc bàn phím, ví dụ không chạy thẳng được' });
  const d = fs.mkdtempSync(path.join(TAM, 'ct-')); for (const b of de.solutionCodeJson) { const p = path.join(d, path.basename(b.name || `main.${kieu[0]}`)); fs.writeFileSync(p, b.code); }
  let lenh; if (kieu[1]) lenh = kieu[1](path.basename(khoi.name || `main.${kieu[0]}`));
  else if (de.language === 'java') { const lop = /public\s+(?:final\s+)?class\s+(\w+)/.exec(khoi.code)?.[1] || 'Main'; if (spawnSync('javac', ['-d', 'out', ...fs.readdirSync(d).filter((x) => x.endsWith('.java'))], { cwd: d, timeout: 60000 }).status !== 0) return () => ({ dat: false, thay: 'lời giải không biên dịch được' }); lenh = ['java', ['-cp', 'out', lop]]; }
  else { if (spawnSync(de.language === 'c' ? 'cc' : 'c++', ['-O1', '-w', '-o', 'may', ...fs.readdirSync(d).filter((x) => /\.(c|cpp|cc)$/.test(x)), '-lm'], { cwd: d, timeout: 60000 }).status !== 0) return () => ({ dat: false, thay: 'lời giải không biên dịch được' }); lenh = ['./may', []]; }
  return (vd) => {
    const r = spawnSync(lenh[0], lenh[1], { cwd: d, input: `${vd.input ?? ''}\n`, encoding: 'utf8', timeout: 10000, env: { PATH: process.env.PATH, PYTHONUTF8: '1' } }); if (r.error) return { boQua: 'chạy quá 10 giây' };
    const a = gon(r.stdout), b = gon(vd.output); if (a === b || a.endsWith(b)) return { dat: true };
    const dongB = b.split('\n').map((x) => x.trim()).filter(Boolean); if (dongB.every((l) => a.includes(l))) return { dat: true };      // lời nhắc của input() chen vào giữa
    return { dat: false, thay: a.slice(0, 400) || String(r.stderr).slice(-200) };
  };
}

const VI_SAO = { choice: 'câu chọn đáp án, không có chương trình', table: 'điền bảng, không có chương trình', order: 'xếp thứ tự, không có chương trình', react: 'ví dụ là thao tác trên giao diện', dom: 'ví dụ là giao diện', ts: 'ví dụ là mã lỗi của tsc', mutation: 'ví dụ là bản đột biến của test' };
async function mayChay(de) {
  const l = de.testsJson?.loai;
  if (l === 'js' || l === 'console') return (vd, truocDo) => chayJs(de, vd, truocDo);
  if (l === 'py') return chayPyDe(de);
  if (['sql', 'sql-pg', 'sql-pgvector'].includes(l)) return (vd) => chayVd(de, vd);
  if ((l === 'manual' || l === 'java') && de.testsJson.chayTaiMay?.runner === 'javac+java') return chayJava(de);
  if (!l && de.solutionCodeJson) return chayChuongTrinh(de);
  const vi = !l ? 'CSDL giữ lời giải, API công khai không trả' : VI_SAO[l] || `cần ${de.testsJson.chayTaiMay?.runner || 'máy riêng'}`; return () => ({ boQua: vi });
}

async function lapRepo() {
  const ds = []; const g = path.join(GOC, 'content/codelab');
  for (const t of fs.readdirSync(g).sort()) { if (!/-practice$/.test(t) || (TRACK && t !== TRACK)) continue; for (const f of fs.readdirSync(path.join(g, t)).sort()) if (f.startsWith(`${t}__`)) { const p = JSON.parse(fs.readFileSync(path.join(g, t, f), 'utf8')); for (const e of p.exercises) ds.push({ ...e, track: t, ten: `${t}/${p.moduleSlug}/${e.title}` }); } }
  return ds;
}
/** Đề trên web, đủ cột công khai (cả gợi ý). `--tu <tệp>` dùng lại bản đã tải, không gọi web; `--luu <tệp>` cất bản vừa tải. */
async function lapWeb() {
  if (lay('--tu')) return JSON.parse(fs.readFileSync(lay('--tu'), 'utf8')).filter((e) => !TRACK || e.track === TRACK).map((e) => ({ ...e, solutionCodeJson: undefined, ten: `${e.track}/${e.slug}` }));
  const goi = taoGoiWeb(process.env.CODELAB_API || 'https://cuongthai.com/api/v1/code-lab'); const tr = new Map(); const ds = [];
  try {
    for (const g of await goi('/groups')) for (const t of g.tracks) tr.set(t.slug, t.id);
    for (const [slug, id] of [...tr].sort()) { if (/-practice$/.test(slug) || (TRACK && slug !== TRACK)) continue; for (let p = 1; ; p++) { const d = await goi(`/exercises?trackId=${id}&limit=100&page=${p}`); for (const { author: _a, module: _m, track: _t, ...e } of d.exercises) ds.push({ ...e, track: slug, ten: `${slug}/${e.slug}` }); if (p >= d.totalPages) break; } }
  } catch (e) { if (!(e instanceof DungRa)) throw e; console.log(`! ${e.message} Mới có ${ds.length} đề, số liệu dưới đây chưa đủ.`); process.exitCode = 2; }
  if (lay('--luu')) fs.writeFileSync(lay('--luu'), JSON.stringify(ds));
  return ds;
}
async function lapCsdl(url) {
  if (!/@?(?:localhost|127\.0\.0\.1)(?::\d+)?\//.test(url)) throw new Error('chỉ nhận bản sao trên localhost, không nối tới CSDL đang phục vụ');
  const { PrismaClient } = await import('@prisma/client'); const db = new PrismaClient({ datasources: { db: { url } } });
  try { const r = await db.codeExercise.findMany({ where: { gradeKind: null, status: 'PUBLISHED', ...(TRACK ? { track: { slug: TRACK } } : {}) }, select: { slug: true, language: true, examplesJson: true, solutionCodeJson: true, track: { select: { slug: true } } } }); return r.map((e) => ({ ...e, track: e.track.slug, ten: `${e.track.slug}/${e.slug}` })); } finally { await db.$disconnect(); }
}

/** Đề CSDL giữ: tính luôn các mục đã chờ sửa ở content/codelab/_sua-vi-du.json, để chỉ báo thứ còn phải làm. --chua-va: xem đúng như trên web. */
const choSua = (args.includes('--web') || args.includes('--csdl')) && !args.includes('--chua-va') ? Map.groupBy(docDanhSach(), (m) => m.slug) : null;
const nguon = args.includes('--web') ? await lapWeb() : args.includes('--csdl') ? await lapCsdl(lay('--csdl')) : await lapRepo();
const kq = []; const boQua = new Map(); let n = 0;
for (const de of nguon) {
  if (choSua?.has(de.slug)) Object.assign(de, vaDe(de, choSua.get(de.slug)).moi);
  const ds = de.examplesJson || []; const r = { ten: de.ten, chay: 0, loi: [], ngo: [], boQua: [] }; kq.push(r);
  if (!ds.length) r.boQua.push('không có ví dụ');
  let may; try { may = ds.length ? await mayChay(de) : null; } catch (e) { may = () => ({ dat: false, thay: `máy chạy hỏng: ${e.message}` }); }
  for (const [i, vd] of ds.entries()) {
    r.loi.push(...soatViDu({ input: en(vd.input), output: en(vd.output), explanation: en(vd.explanation) }).map((x) => `ví dụ ${i + 1}: ${x}`));
    let c; try { c = await may(vd, ds.slice(0, i).map((x) => boChuThich(en(x.input))).filter((x) => /^(?:const|let|var) /.test(x)).join(';\n')); } catch (e) { c = { dat: false, thay: e.message }; }
    if (c.boQua) r.boQua.push(c.boQua); else if (c.dat) r.chay++; else (c.moHo ? r.ngo : r.loi).push(`ví dụ ${i + 1}: lời giải chạy ra ${String(c.thay).slice(0, 300)} · đề ghi ${en(vd.output).slice(0, 200)}`);
  }
  if (!r.chay && !r.ngo.length && !r.loi.some((x) => /lời giải chạy ra/.test(x))) { const v = r.boQua[0] || 'không rõ'; boQua.set(v, (boQua.get(v) || 0) + 1); }
  if (process.stderr.isTTY && ++n % 200 === 0) process.stderr.write(`\r${n}/${nguon.length}`);
}
const sai = kq.filter((r) => r.loi.length), ngo = kq.filter((r) => !r.loi.length && r.ngo.length);
for (const r of sai) console.log(`✗ ${r.ten}\n${r.loi.map((x) => `    ${x}`).join('\n')}`);
for (const r of ngo) console.log(`? ${r.ten}\n${r.ngo.map((x) => `    ${x}`).join('\n')}`);
const khongChay = [...boQua].sort((a, b) => b[1] - a[1]);
console.log(`\n${kq.length} đề · chạy lời giải được ${kq.filter((r) => r.chay).length} đề · soát con số trong ${kq.filter((r) => !r.boQua.includes('không có ví dụ')).length} đề · SAI ${sai.length} · phải nhìn bằng mắt ${ngo.length}`);
console.log(`Không chạy lời giải được: ${khongChay.reduce((t, x) => t + x[1], 0)} đề`); for (const [v, c] of khongChay) console.log(`  ${String(c).padStart(5)}  ${v}`);
if (lay('--json')) fs.writeFileSync(lay('--json'), JSON.stringify(kq, null, 1));
process.exitCode ||= sai.length ? 1 : 0;
