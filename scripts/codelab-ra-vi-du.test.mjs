/** Phép soát con số trong ví dụ Code Lab + bản vá đề CSDL (WEB-64). `npx tsx --test scripts/codelab-ra-vi-du.test.mjs` */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { docThoai, lamTron, loiChuCuaDe, phepTinhSai, soatViDu, thoaiTrongDe, tinh } from './lib/codelab-so-vi-du.mjs';
import { COT, docDangCho, docDanhSach, vaDe, vaViDu } from './codelab-sua-vi-du.mjs';

const GOC = { input: '10.5\n4.25', output: 'Area: 44.62\nPerimeter: 29.50\nDiagonal: 11.34', explanation: 'Area = 10.5 × 4.25 = 44.625 → 44.63, Diagonal = √(110.25+18.0625) = √128.3125 ≈ 11.33' };

test('đề hình chữ nhật: bắt được cả đường chéo lẫn diện tích', () => {
  assert.deepEqual(soatViDu(GOC), ['đầu ra ghi 44.62, giải thích ghi 44.63', 'đầu ra ghi 11.34, giải thích ghi 11.33']);
  assert.deepEqual(soatViDu({ ...GOC, output: GOC.output.replace('11.34', '11.33'), explanation: GOC.explanation.replace('44.63', '44.62') }), []);
});

test('làm tròn: nửa về chẵn (Python) và nửa lên (Java) đều được', () => {
  assert.deepEqual([...lamTron(44.625, 2)].sort(), ['44.62', '44.63']);
  assert.deepEqual([...lamTron(128.3125 ** 0.5, 2)], ['11.33']);
  assert.equal(tinh('(1 + 2) × 3 ^ 2'), 27); assert.equal(tinh('√16 + 1'), 5); assert.equal(tinh('π × 2'), null);
});

test('phép tính sai thì báo', () => {
  for (const [chu, dung] of [['11+13+17+19+23+29 = 142', '112'], ['2×29.99 + 99.99 = 159.98', '159.97'], ['20+50=80', '70']]) assert.equal(phepTinhSai(chu)[0]?.dung, dung, chu);
});

test('không báo nhầm', () => {
  for (const chu of ['Area = π × 5² = 78.54', 'F × 9/5 + 32 = 212', '8 ^ 7 = 15', '7 / 2 = 3', '(5 * 3) - (10 / 2) = 15 - 5 = 10', 'the sum modulo 10^9+7 = 39', 'sum of indices 0-4 = 15', '1/2 * 2/3 = 1/3', '1/3 / 1/6 = 2', '0x60 = 96', '10 / 3 = 3.33', 'x + 1 = 5']) assert.deepEqual(phepTinhSai(chu), [], chu);
  assert.deepEqual(soatViDu({ input: 'WITHDRAW 0.01', output: '0.00', explanation: '0.01 is denied' }), []);
});

test('lời máy sinh đề tự nói', () => {
  for (const c of ['= 9500... Wait, let me recalculate', 'total 40.5… wait that\'s wrong', 'mex({1})=0? No wait, let me trace', 'gives 86.4... Wait: PremiumStrategy returns', 'FAILS. Wait - actually thirdparty.com differs',
    "is 14, 14/3=4.67. Hmm. Let me use: alpha=5", '10 = 10? Actually 5+4+5=14', "I'll match the expected output", 'I give up on trying', 'Bằng 12. Khoan đã, tính lại', 'à không, để mình tính lại']) assert.ok(docThoai(c), c);
  for (const c of ['Wait for the lock, then let the worker continue', '1s wait, then 2s wait', 'Files 1-2 start, files 3-5 wait. When file 1 finishes', 'mutual exclusion, hold and wait, no preemption, circular wait', 'WAIT, then compare offsets', 'BLPOP wait:otp 3',
    'q.wait.push(job)', 'the threads wait no longer', 'the container is actually throttled', 'Click Run. Wait until it is green.', "throw new Error('oops')", 'Let me know if it works', '// Wait for the server']) assert.equal(docThoai(c), null, c);
});

test('soát cả đề: gợi ý, đầu ra mong đợi, chú thích trong mã; chuỗi trong mã thì không', () => {
  assert.deepEqual(thoaiTrongDe({ hintsJson: ['ok', 'Use 5. Wait, let me correct that'], outputSpec: '40 views — wait, ordered by title' }).map((x) => x.cho), ['outputSpec', 'hintsJson 2']);
  assert.equal(thoaiTrongDe({ starterCodeJson: [{ name: 'a.yml', code: 'x: 1\n# = 8.3 cores?? No wait...' }] }).length, 1);
  assert.equal(thoaiTrongDe({ starterCodeJson: [{ name: 'a.js', code: 'say("Hmm, wait, let me think")' }] }).length, 0);
  assert.equal(loiChuCuaDe({ examples: [{ input: '', output: '80', explanation: '20+50=80' }] }).length, 1, 'đề máy vừa sinh dùng tên cột khác');
});

test('mọi đề trong repo qua được chốt của kịch bản nạp đề', () => {
  const g = new URL('../content/codelab/', import.meta.url); let n = 0;
  for (const t of fs.readdirSync(g).filter((x) => /-practice$/.test(x))) for (const f of fs.readdirSync(new URL(`${t}/`, g)).filter((x) => x.startsWith(`${t}__`))) for (const e of JSON.parse(fs.readFileSync(new URL(`${t}/${f}`, g), 'utf8')).exercises) { n += 1; assert.deepEqual(loiChuCuaDe(e), [], `${t}/${e.title}`); }
  assert.ok(n > 5000, `chỉ thấy ${n} đề`);
});

test('mọi kịch bản ghi đề đều có chốt', () => {
  for (const f of ['seed-authored', 'xuat-de', 'upgrade-exercises', 'bulk-gen', 'regen-defective']) assert.match(fs.readFileSync(new URL(`codelab-${f}.mjs`, import.meta.url), 'utf8'), /loiChuCuaDe\(/, f);
});

test('bản vá: cột ngoài ví dụ, gợi ý, mã mẫu; cột lạ thì từ chối', () => {
  const de = { outputSpec: 'a', hintsJson: ['x', 'y'], starterCodeJson: [{ name: 'f', code: 'c' }], solutionCodeJson: 's' };
  const r = vaDe(de, [{ truong: 'outputSpec', cu: 'a', moi: 'b' }, { goiY: 2, truong: 'hintsJson', cu: 'y', moi: 'z' }, { maMau: 1, truong: 'starterCodeJson', cu: 'c', moi: 'd' }, { truong: 'solutionCodeJson', cu: 's', moi: 't' }]);
  assert.deepEqual([r.moi.outputSpec, r.moi.hintsJson, r.moi.starterCodeJson[0].code, r.moi.solutionCodeJson, r.sua, r.lech.length], ['b', ['x', 'z'], 'd', 's', 3, 1]);
  assert.deepEqual(r.cot, ['outputSpec', 'hintsJson', 'starterCodeJson']); assert.deepEqual(de.hintsJson, ['x', 'y']);
});

test('bản vá: khớp thì sửa, sửa rồi thì thôi, lệch thì để nguyên', () => {
  const muc = [{ viDu: 1, truong: 'output', cu: 'a', moi: 'b' }]; const goc = [{ input: '1', output: 'a' }];
  const r = vaViDu(goc, muc); assert.equal(r.moi[0].output, 'b'); assert.equal(goc[0].output, 'a'); assert.equal(r.sua, 1);
  assert.deepEqual([vaViDu(r.moi, muc).sua, vaViDu(r.moi, muc).daXong], [0, 1]);
  const l = vaViDu([{ output: 'c' }], muc); assert.deepEqual([l.sua, l.moi[0].output, l.lech.length], [0, 'c', 1]);
  assert.equal(vaViDu(null, muc).lech.length, 1);
});

test('danh sách vá: đủ ô, không trùng, chữ mới không còn lỗi soát được', () => {
  const ds = docDanhSach(); assert.ok(ds.length > 50);
  const vt = (m) => [m.slug, m.viDu ?? '', m.goiY ?? '', m.maMau ?? '', m.truong].join('/'); assert.equal(new Set(ds.map(vt)).size, ds.length);
  for (const m of ds) {
    assert.ok(m.cu !== m.moi && m.moi && m.cu != null, vt(m)); assert.ok(m.viDu ? ['input', 'output', 'explanation'].includes(m.truong) : m.goiY || m.maMau || COT.includes(m.truong), vt(m));
    assert.equal(docThoai(m.moi), null, vt(m));
  }
  for (const [slug, muc] of Map.groupBy(ds.filter((m) => m.viDu), (m) => `${m.slug} ví dụ ${m.viDu}`)) assert.deepEqual(soatViDu(Object.fromEntries(muc.map((m) => [m.truong, m.moi]))), [], slug);
});

test('đáp án mới do mã tính ra, khớp với danh sách vá', { skip: spawnSync('python3', ['--version']).status !== 0 && 'máy không có python3' }, () => {
  const r = spawnSync('python3', [new URL('codelab-giai/chay.py', import.meta.url).pathname], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stdout + r.stderr);
});

test('bản vá trước đã lên web thì vẫn vá tiếp được; mục đang chờ thì không áp', () => {
  const m = [{ truong: 'outputSpec', cu: 'a', cuKhac: ['b'], moi: 'c' }]; for (const co of ['a', 'b']) assert.equal(vaDe({ outputSpec: co }, m).moi.outputSpec, 'c');
  assert.equal(vaDe({ outputSpec: 'c' }, m).daXong, 1); assert.equal(vaDe({ outputSpec: 'z' }, m).lech.length, 1);
  const cho = new Set(docDangCho().map((x) => x.slug)); assert.ok(docDangCho().every((x) => x.cho.length > 40)); assert.ok(docDanhSach().every((x) => !cho.has(x.slug)));
  assert.deepEqual([...cho].sort(), JSON.parse(fs.readFileSync(new URL('../content/codelab/_de-mau-thuan.json', import.meta.url), 'utf8')).muc.map((x) => x.slug).sort());
});

const VL = new URL('codelab-giai/viet-lai/', import.meta.url).pathname; const raCua = (slug, vd) => docDangCho().find((m) => m.slug.startsWith(slug) && m.viDu === vd && m.truong === 'output').moi;
const bash = ['bash', '/opt/homebrew/bin/bash'].find((b) => spawnSync(b, ['-c', '((BASH_VERSINFO[0] * 100 + BASH_VERSINFO[1] >= 403))']).status === 0);
test('lời giải mẫu của đề cây thư mục ra đúng ví dụ mới', { skip: !bash && 'cần bash 4.3 trở lên' }, () => {
  for (const i of [1, 2]) assert.equal(spawnSync(bash, [`${VL}tree_analyzer.sh`], { input: fs.readFileSync(`${VL}tree_analyzer.vd${i}.txt`), encoding: 'utf8' }).stdout.trimEnd(), raCua('build-a-directory-tree', i));
});

test('lời giải mẫu của đề sắp vật trong suốt biên dịch được, ra đúng ví dụ mới', { skip: spawnSync('c++', ['--version']).status !== 0 && 'máy không có c++' }, () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ct-ts-')); fs.writeFileSync(path.join(d, 'main.cpp'), '#include "transparent_sorter.h"\nint main() { parseAndProcess(); return 0; }\n');
  try { const b = spawnSync('c++', ['-std=c++17', `-I${VL}`, '-o', 'may', 'main.cpp'], { cwd: d, encoding: 'utf8' }); assert.equal(b.status, 0, b.stderr); assert.equal(spawnSync(path.join(d, 'may'), { input: fs.readFileSync(`${VL}transparent_sorter.vd1.txt`), encoding: 'utf8' }).stdout.trimEnd(), raCua('implement-transparency', 1)); } finally { fs.rmSync(d, { recursive: true, force: true }); }
});
