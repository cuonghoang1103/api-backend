#!/usr/bin/env node
/**
 * Gắn + KIỂM THẬT đề Java chấm máy (30/12/2026), bằng java có sẵn trên máy này. Không mạng, không Docker.
 *   node scripts/kiem-java-vao-ra.mjs --bo pro192-practice,csd201-practice [--ghi] [--chi <chữ trong tên tệp>] [--song 4] [--bo-qua-thu-cong]
 * `--bo`: tên bộ trong content/codelab, hoặc đường dẫn tới thư mục bộ; nhiều bộ cách nhau dấu phẩy. Bộ nào dựng theo khuôn cham.mjs của PRO192, CSD201
 * cũng dùng được. Đề muốn giữ tự chạy thì ghi vào _thu-cong.json của bộ. `--bo-qua-thu-cong`: thử cả những đề đó (chỉ để đo, không ghi được).
 * Đề không có cham.mjs (trắc nghiệm, tự luận…) thì bỏ qua, đếm ở `khac`.
 * Mỗi đề: lời giải mẫu chạy HAI lần đều đạt mọi kiểm và in ra giống nhau; mã khởi đầu phải trượt. Không đạt thì đề đó giữ nguyên là "tự chạy"
 * và lệnh kết thúc bằng mã 1. `--ghi`: ghi phần chấm máy vào content/codelab/<bộ>/*.json. Không có cờ: chỉ kiểm.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CO_JAVA, chay } from '../may-cham/hop.mjs';
import { chamVaoRa, kiemYeuCau } from '../may-cham/vaoRa.mjs';
import { chamMayDuoc, docDe, docThuCong, ganJavaVaoRa, laDeCham } from './lib/java-vao-ra.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const co = (t) => process.argv.includes(t); const gia = (t) => (co(t) ? process.argv[process.argv.indexOf(t) + 1] : null);
const TAM = fs.mkdtempSync(path.join(os.tmpdir(), 'java-vao-ra-')); process.on('exit', () => fs.rmSync(TAM, { recursive: true, force: true })); let so = 0;

/** Môi trường chạy bằng java của máy này, cùng cờ với hộp cát. */
export function moiTruongMay() {
  const goc = path.join(TAM, String(so += 1)); const ghi = (d, tep) => { fs.mkdirSync(d, { recursive: true }); for (const [t, s] of Object.entries(tep)) { const p = path.join(d, t); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); } };
  return {
    bienDich({ tep, release }) { ghi(path.join(goc, 'ma'), tep); return trong(path.join(goc, 'ma'), 'javac', [...(release ? ['--release', String(release), '-Xlint:-options'] : []), '-proc:none', '-encoding', 'UTF-8', '-nowarn', '-Xmaxerrs', '20', '-d', path.join(goc, 'r'), ...Object.keys(tep)], { timeoutMs: 60000 }); },
    chayCa({ main, vao, tep, giay }) { const w = path.join(goc, 'w'); fs.rmSync(w, { recursive: true, force: true }); ghi(w, tep); return trong(w, 'java', [...CO_JAVA, '-cp', path.join(goc, 'r'), main], { stdin: vao, timeoutMs: giay * 1000, tranOut: 2 * 1024 * 1024 }); },
    don() { fs.rmSync(goc, { recursive: true, force: true }); },
  };
}
const trong = (cwd, lenh, args, o) => chay('/bin/sh', ['-c', 'cd "$0" && exec "$@"', cwd, lenh, ...args], o);

export function yeuCauCua(ex, code) {
  const tep = Object.fromEntries(code.filter((t) => t.name.startsWith('src/') && t.name.endsWith('.java')).map((t) => [t.name, t.code])); const cham = Object.fromEntries(ex.starterCodeJson.filter((t) => t.name.startsWith('cham/')).map((t) => [t.name, t.code])); const j = ex.testsJson.javaVao;
  return { ngon: 'java-vao-ra', main: j.main, release: j.release, tep, cham, chung: j.chung, tranMs: 8000, kiem: ex.testsJson.kiem.map((k, i) => ({ i, an: false, ...(k.luat ? { luat: k.luat } : { vao: k.nhap, ra: k.mongDoi, tep: k.tep }) })) };
}
async function chamDe(ex, code) { const yc = yeuCauCua(ex, code); const sai = kiemYeuCau(yc); if (sai) throw new Error(`yêu cầu bị từ chối: ${sai}`); const mt = moiTruongMay(); try { return await chamVaoRa(yc, mt); } finally { mt.don(); } }

const dsBo = (gia('--bo') ?? '').split(',').map((x) => x.trim()).filter(Boolean).map((x) => path.resolve(GOC, 'content/codelab', x)); const thuHet = co('--bo-qua-thu-cong');
if (!dsBo.length || dsBo.some((d) => !fs.existsSync(d))) { console.error('Thiếu --bo <tên bộ>, hoặc bộ không có trong content/codelab.'); process.exit(2); } if (thuHet && co('--ghi')) { console.error('--bo-qua-thu-cong chỉ để đo, không đi cùng --ghi.'); process.exit(2); }
const viec = []; const tepDe = []; const kq = { dat: {}, thuCong: {}, khac: 0, hong: [], ca: 0, caAn: 0, luat: 0, chamNhat: 0 };
for (const dir of dsBo) for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json') && !x.startsWith('_')).sort()) {
  const bo = path.basename(dir); const giu = (thuHet ? null : docThuCong(dir)) ?? {}; if (gia('--chi') && !f.includes(gia('--chi'))) continue; const p = path.join(dir, f); const j = JSON.parse(fs.readFileSync(p, 'utf8')); const t = { p, j, doi: false, cu: JSON.stringify(j) }; tepDe.push(t); j.exercises.forEach((ex, n) => { if (laDeCham(ex)) viec.push({ bo, giu, t, n, ex }); else kq.khac += 1; });
}
async function lam({ bo, giu, t, n, ex }) {
  const de = docDe(ex); if (!chamMayDuoc(de, ex, giu)) { kq.thuCong[bo] = (kq.thuCong[bo] ?? 0) + 1; if (!giu[de?.id]) kq.hong.push([de?.id ?? ex.title, 'máy chấm không làm được đề này và _thu-cong.json chưa ghi lý do']); return; }
  const moi = ganJavaVaoRa(ex, giu); const loi = [];
  try {
    const a = await chamDe(moi, moi.solutionCodeJson); const b = await chamDe(moi, moi.solutionCodeJson); const ds = moi.testsJson.kiem;
    if (!a.bienDich.ok) loi.push(`lời giải không biên dịch: ${a.bienDich.loi.slice(0, 200)}`); for (const r of a.ketQua) if (!r.dat) loi.push(`lời giải trượt kiểm ${r.i + 1} "${ds[r.i].moTa}": ${(r.loi ?? r.thay ?? '').slice(0, 200)}`);
    if (JSON.stringify(a.ketQua.map((r) => [r.dat, r.thay])) !== JSON.stringify(b.ketQua.map((r) => [r.dat, r.thay]))) loi.push('chạy hai lần ra khác nhau'); kq.chamNhat = Math.max(kq.chamNhat, ...a.ketQua.map((r) => r.ms ?? 0));
    const k = await chamDe(moi, moi.starterCodeJson); if (k.bienDich.ok && k.ketQua.every((r) => r.dat)) loi.push('mã khởi đầu đã qua hết');
    if (!loi.length) { kq.ca += ds.filter((x) => !x.luat).length; kq.caAn += ds.filter((x) => x.an).length; kq.luat += ds.filter((x) => x.luat).length; if (k.bienDich.ok && ds.every((x, i) => x.an || k.ketQua[i].dat)) kq.nhoCaAn = (kq.nhoCaAn ?? 0) + 1; }
  } catch (e) { loi.push(String(e.message)); }
  if (loi.length) { kq.hong.push([de.id, ...loi]); return; } kq.dat[bo] = (kq.dat[bo] ?? 0) + 1; t.j.exercises[n] = moi;
}
let i = 0; await Promise.all(Array.from({ length: Number(gia('--song')) || 4 }, async () => { while (i < viec.length) { await lam(viec[i++]); if (i % 50 === 0) console.log(`… ${i}/${viec.length}`); } }));
if (co('--ghi')) for (const d of dsBo) if (!fs.existsSync(path.join(d, '_thu-cong.json'))) fs.writeFileSync(path.join(d, '_thu-cong.json'), '{}\n'); // từ nay codelab-xuat-de.mjs tự gắn phần chấm máy cho bộ này
if (co('--ghi')) for (const t of tepDe) if (JSON.stringify(t.j) !== t.cu) fs.writeFileSync(t.p, `${JSON.stringify(t.j, null, 2)}\n`);
console.log(JSON.stringify({ ...kq, hong: kq.hong.length }, null, 1)); for (const h of kq.hong) console.log('✗', h.join(' | ')); process.exitCode = kq.hong.length ? 1 : 0;
