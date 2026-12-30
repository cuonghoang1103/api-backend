/**
 * Luật mã nguồn: máy chấm trên web (luat.mjs) và `cham.mjs` người học tải về phải cho CÙNG kết quả.
 *   node --test may-cham/luat.test.mjs
 * Lấy đúng đoạn "source rules" trong khuôn cham.mjs của từng bộ, chạy song song với chamLuat() trên lời giải mẫu, code khởi đầu và vài mã cố ý phạm luật.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { LAB211_TEN, chamLuat } from './luat.mjs';

const GOC = path.join(import.meta.dirname, '..', 'content', 'codelab');
const BO = ['pro192-practice', 'csd201-practice'];

/** Phần luật của cham.mjs, chạy trên tệp trong bộ nhớ. */
function luatTrongDe(bo, tep) {
  const chu = fs.readFileSync(path.join(GOC, bo, 'nguon', '_cham-mau.mjs'), 'utf8');
  const doan = chu.slice(chu.indexOf('// ── 5. source rules'), chu.indexOf('const rules = ['));
  assert.ok(doan.length > 3000, `${bo}: không thấy đoạn luật trong cham.mjs`);
  return new Function('fs', 'path', 'crypto', 'HERE', 'DE', 'mine', `${doan}\nreturn { chay: (r) => r.rec ? recRule(r) : typeof r.fn === 'function' ? r.fn() : r.same ? sameRule(r) : regexRule(r), lab211: LAB211() };`)(
    { readFileSync: (f) => tep[f] }, path, crypto, '', { src: '' }, Object.keys(tep));
}
const srcCua = (ds) => Object.fromEntries((ds ?? []).filter((f) => /^src\/.+\.java$/.test(f.name)).map((f) => [f.name.slice(4), f.code]));
const deCua = (bo) => fs.readdirSync(path.join(GOC, bo)).filter((f) => f.endsWith('.json') && !f.startsWith('_')).flatMap((f) => JSON.parse(fs.readFileSync(path.join(GOC, bo, f), 'utf8')).exercises ?? []);

describe('luật mã nguồn', () => {
  for (const bo of BO) it(`${bo}: web và cham.mjs khớp nhau trên lời giải mẫu và code khởi đầu`, () => {
    let dem = 0;
    for (const ex of deCua(bo)) {
      const luat = (ex.testsJson?.kiem ?? []).filter((k) => k.luat).map((k) => k.luat);
      if (!luat.length) continue;
      for (const tep of [srcCua(ex.solutionCodeJson), { ...srcCua(ex.starterCodeJson) }]) {
        const de = luatTrongDe(bo, tep);
        for (const l of luat) { dem++; assert.deepEqual(chamLuat(tep, l), de.chay(l.lab211 ? de.lab211.find((x) => x.id === l.lab211) : l), `${ex.slug} ${JSON.stringify(l)}`); }
      }
    }
    assert.ok(dem > 50, `chỉ so được ${dem} lượt`);
  });

  it('bảy luật LAB211: mã phạm luật bị bắt đúng chỗ, giống cham.mjs', () => {
    const tep = { 'Main.java': 'import java.util.*;\nclass Main {\n  int tuoi;\n  private ArrayList<String> ds = new ArrayList<>();\n  // System.exit(0) trong chú thích thì không tính\n  String s = "System.exit(1)";\n  public String toString() { return s; }\n  void f(Scanner sc) {\n    int x = sc.nextInt();\n    switch (x) { case 1: break; }\n    try { x++; } catch (Exception e) { }\n    System.exit(0);\n  }\n}\n' };
    const de = luatTrongDe(BO[0], tep);
    for (const { id } of LAB211_TEN) { const r = chamLuat(tep, { lab211: id }); assert.ok(r.length, id); assert.deepEqual(r, de.chay(de.lab211.find((x) => x.id === id)), id); }
    assert.deepEqual(chamLuat(tep, { lab211: 'L1' }), ['Main.java:12']);
    assert.throws(() => chamLuat(tep, { lab211: 'L9' }), /luật lạ/);
  });
});
