/**
 * Tìm regex chạy chậm hơn tuyến tính trong src/ (REGEXTREO2312): đọc mọi regex viết sẵn bằng bộ phân tích TypeScript, tự sinh chuỗi xấu theo cấu
 * trúc từng regex, rồi ĐO ở hai, ba độ dài. Thời gian tăng nhanh hơn độ dài ⇒ báo. Không thấy: regex ghép động (`new RegExp(...)`) và regex
 * cần hai mẩu chữ khác nhau xen kẽ mới chậm.
 *   node scripts/_quet-regex.mjs           in danh sách chưa có trong scripts/regex-mien.json
 *   node scripts/_quet-regex.mjs --tat-ca  in cả chỗ đã miễn
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const GOC = path.resolve(import.meta.dirname, '..');
export const TEP_MIEN = path.join(import.meta.dirname, 'regex-mien.json');

/** [{ tep, dong, re }] — mọi regex viết sẵn trong src/. */
export async function layRegex() {
  const ts = (await import('typescript')).default; const ra = [];
  const di = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) di(f); else if (/\.(?:ts|mjs|js)$/.test(e.name) && !/\.test\.|\.d\.ts$|\.testkit\./.test(e.name)) doc(f); } };
  const doc = (f) => {
    const src = ts.createSourceFile(f, readFileSync(f, 'utf8'), ts.ScriptTarget.Latest, true);
    const go = (n) => { if (n.kind === ts.SyntaxKind.RegularExpressionLiteral) ra.push({ tep: path.relative(GOC, f), dong: src.getLineAndCharacterOfPosition(n.getStart()).line + 1, re: n.text }); ts.forEachChild(n, go); };
    go(src);
  };
  di(path.join(GOC, 'src')); return ra;
}

const KY = ['a', 'A', '0', ' ', '\n', '.', '-', '_', '/', '<', '>', '"', "'", '(', ')', '[', ']', '{', '}', '*', '#', '&', ';', ':', ',', '=', '@', '`', '~', '$', '%', '|', '\\', '+', '?', '!', 'à', '中', '\u200b', '\t', '’', '“'];
const cat = (re) => { const i = re.lastIndexOf('/'); return [re.slice(1, i), re.slice(i + 1)]; };
const boGY = (fl) => fl.replace(/[gy]/g, '');

/** Chuỗi xấu cho một regex: [phần đầu, mẩu lặp, phần đuôi]. */
function vecto(pat, fl) {
  const khop = (n) => KY.find((c) => { try { return new RegExp(`^(?:${n.raw})$`, boGY(fl)).test(c); } catch { return false; } });
  const mau = (n, lap) => {
    switch (n.type) {
      case 'Pattern': case 'Group': case 'CapturingGroup': return mau(n.alternatives[0], lap);
      case 'Alternative': return n.elements.map((e) => mau(e, lap)).join('');
      case 'Character': return String.fromCodePoint(n.value);
      case 'CharacterSet': case 'CharacterClass': case 'ExpressionCharacterClass': return khop(n) ?? 'a';
      case 'Quantifier': return mau(n.element, lap).repeat(Math.max(n.min, Math.min(n.max, lap)));
      default: return '';
    }
  };
  const ra = new Map(); const them = (a, b, c) => { if (b && b.length < 200) ra.set(JSON.stringify([a, b, c]), [a, b, c]); };
  const lap = [];
  const di = (n, truoc) => {
    if (n.alternatives) for (const a of n.alternatives) di(a, truoc);
    else if (n.type === 'Alternative') { let t = truoc; for (const e of n.elements) { di(e, t); t += mau(e, 1); } }
    else if (n.type === 'Quantifier') { if (n.max >= 100) lap.push([n, truoc]); di(n.element, truoc); }
  };
  di(pat, '');
  for (const [q, truoc] of lap) {
    const e = q.element; const con = new Set();
    for (const a of (e.type === 'Group' || e.type === 'CapturingGroup') ? e.alternatives : [e]) { con.add(mau(a, 1)); con.add(mau(a, 0)); }
    if (/CharacterClass|CharacterSet/.test(e.type)) KY.filter((c) => new RegExp(`^(?:${e.raw})$`, boGY(fl)).test(c)).slice(0, 14).forEach((c) => con.add(c));
    for (const b of con) for (const c of ['', '\u0001', '\n\u0001', 'b!']) { them(truoc, b, c); them('', b, c); }
    for (const b of [truoc, truoc + mau(q, 1), truoc + [...con][0]]) { them('', b, ''); them('', b, '\u0001'); if (b) { them('', `${b} `, ''); them('', `${b}\n`, ''); } }
  }
  return [...ra.values()];
}

/** Thời gian CPU của riêng luồng này (Node cũ thì dùng đồng hồ): máy đang chạy việc khác không làm số đo tăng lên. */
const gio = () => { if (!process.threadCpuUsage) return performance.now(); const c = process.threadCpuUsage(); return (c.user + c.system) / 1000; };
const ctx = vm.createContext({});
function chay(re, chuoi) {
  const [s, fl] = cat(re); Object.assign(ctx, { S: chuoi, p: s, f: fl.includes('g') ? fl : `${fl}g` });
  const t = gio();
  try { vm.runInContext('S.replace(new RegExp(p, f), "")', ctx, { timeout: 1000 }); } catch (e) { return /timed out/.test(e.message) ? 1000 : 0; }
  return gio() - t;
}

/** null = chạy tuyến tính (hoặc không đo ra gì); số = mili giây ở 12.000 ký tự (trần 1.000). */
export function doMot(re, parser) {
  const [s, fl] = cat(re); let pat;
  try { pat = parser.parsePattern(s, 0, s.length, { unicode: fl.includes('u'), unicodeSets: fl.includes('v') }); } catch { return null; }
  const vs = vecto(pat, fl); if (!vs.length) return null;
  const chuoi = ([a, b, c], n) => a + b.repeat(Math.ceil(n / b.length)) + c;
  // Lọc nhanh ở 800 ký tự, cả loạt trong một lần chạy: tuyến tính chỉ vài micro giây, bình phương từ khoảng 0,1 ms. Quá giờ ⇒ đo từng chuỗi.
  Object.assign(ctx, { ds: vs.map((v) => chuoi(v, 800)), p: s, f: fl.includes('g') ? fl : `${fl}g`, gio: () => performance.now(), ra: [] }); let xet = vs;
  try { vm.runInContext('{ const R = new RegExp(p, f); "a".replace(R, ""); ds.forEach((x, i) => { const t = gio(); x.replace(R, ""); if (gio() - t > 0.05) ra.push(i); }); }', ctx, { timeout: 300 }); xet = ctx.ra.map((i) => vs[i]); } catch { /* đo từng chuỗi */ }
  for (const v of xet) {
    const tao = (n) => chuoi(v, n);
    // Hai lần liền phải cùng chậm: máy bận một nhịp không được thành báo động giả.
    const cham = (n, toiThieu) => { let t = chay(re, tao(n)); if (t >= toiThieu) t = Math.min(t, chay(re, tao(n))); return t; };
    const t1 = cham(2000, 0.4); if (t1 < 0.4) continue;
    const t2 = cham(6000, 8); if (t2 < 8 || t2 / t1 < 4) continue;
    // Bình phương thường mất trên 150 ms ở đây. Ngưỡng 50 để máy nhanh vẫn bắt được, còn máy CI chậm không báo nhầm.
    const t3 = t2 >= 1000 ? 1000 : cham(12_000, 50);
    if (t3 >= 1000 || (t3 >= 50 && t3 / t2 > 2.7)) return Math.round(t3);
  }
  return null;
}

/** Đo song song mọi regex khác nhau. Trả Map<regex, ms>. */
export async function doTatCa(ds) {
  const viec = [...new Set(ds)]; const so = Math.max(1, Math.min(4, os.availableParallelism() - 2)); const ra = new Map();
  await Promise.all(Array.from({ length: so }, (_, i) => new Promise((ok, loi) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: viec.filter((_x, k) => k % so === i), execArgv: [] });
    w.on('message', (m) => m.forEach(([re, ms]) => ra.set(re, ms))); w.on('error', loi); w.on('exit', ok);
  })));
  return ra;
}
if (!isMainThread && Array.isArray(workerData)) {
  const { RegExpParser } = await import('@eslint-community/regexpp'); const parser = new RegExpParser({ ecmaVersion: 2025 });
  parentPort.postMessage(workerData.map((re) => [re, doMot(re, parser)]).filter((x) => x[1] != null));
}

/** Miễn: { "<lý do>": { "<tệp>": ["/regex/cờ", …] } }. */
export const docMien = () => (existsSync(TEP_MIEN) ? JSON.parse(readFileSync(TEP_MIEN, 'utf8')) : {});

if (isMainThread && process.argv[1] === fileURLToPath(import.meta.url)) {
  const mien = new Set(process.argv.includes('--tat-ca') ? [] : Object.values(docMien()).flatMap((o) => Object.entries(o).flatMap(([t, ds]) => ds.map((r) => `${t}\t${r}`))));
  const ds = (await layRegex()).filter((x) => !mien.has(`${x.tep}\t${x.re}`)); const cham = await doTatCa(ds.map((x) => x.re));
  const hien = ds.filter((x) => cham.has(x.re));
  for (const x of hien) console.log(`${x.tep}:${x.dong}\t${cham.get(x.re)}\t${x.re}`);
  console.error(`${ds.length} regex, ${hien.length} chỗ chậm hơn tuyến tính chưa miễn`);
}
