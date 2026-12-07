/**
 * Đề đa ngôn ngữ (07/12/2026) — lõi daNgon.mjs: đọc kiểu, đổi JS ⇄ dữ liệu, bắt tham số / tóm tắt (vòng tròn), so sánh,
 * code khởi đầu + harness Java/Python (biên dịch + chạy THẬT nếu máy có javac / python3).
 *   npx tsx --test frontend/src/components/code-lab/cham/daNgon.test.ts
 * Chấm thật trong hộp cát (docker, máy nhà): may-cham/tao-ca-thu.mjs + may-cham/thu-that.mjs.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  docKieu, tachKieu, tenThamSoJs, ctJs2Dl, ctDl2Js, maBatThamSo, maTomTat, chayMaJs, soKetQua, bangSau, danhGia, thamSoKiem,
  khoiDauJava, khoiDauPython, harnessJava, harnessPython, chuKyJava, chuKyPython, coDaNgon, type SpecDaNgon,
} from './daNgon.mjs';

const chayVm = (ma: string) => vm.runInNewContext(ma, {}, { timeout: 5000 });
const TAO = [
  'function __cay(a) { if (!a.length || a[0] == null) return null; var root = { val: a[0], left: null, right: null }, q = [root], h = 0, i = 1;',
  '  while (i < a.length) { var n = q[h++]; if (a[i] != null) { n.left = { val: a[i], left: null, right: null }; q.push(n.left); } i++;',
  '    if (i < a.length && a[i] != null) { n.right = { val: a[i], left: null, right: null }; q.push(n.right); } i++; } return root; }',
  'function __raCay(r) { var out = [], q = [r], h = 0; while (h < q.length) { var n = q[h++]; if (n == null) { out.push(null); continue; } out.push(n.val); q.push(n.left == null ? null : n.left, n.right == null ? null : n.right); }',
  '  while (out.length && out[out.length - 1] === null) out.pop(); return out; }',
  'function __ds(a) { var head = null; for (var i = a.length - 1; i >= 0; i--) head = { val: a[i], next: head }; return head; }',
  'function __raDs(h) { var out = []; while (h && out.length < 1000000) { out.push(h.val); h = h.next; } return out; }',
].join('\n');
const boc = (b: string) => `(function () {\n${TAO}\nreturn (${b});\n})()`;

describe('docKieu / tachKieu', () => {
  it('đọc chữ ký có tên và không tên', () => {
    const s = docKieu('(int[] prices, int target) -> long', 'countPairs');
    assert.deepEqual(s.vao, [{ kieu: 'int[]', ten: 'prices' }, { kieu: 'int', ten: 'target' }]);
    assert.equal(s.ra, 'long');
    const s2 = docKieu('(string[], int?) -> TreeNode', 'f', ['a', 'b']);
    assert.equal(s2.chuoi, '(string[] a, int? b) -> TreeNode');
    assert.equal(docKieu('() -> int', 'f').vao.length, 0);
  });
  it('từ chối kiểu ngoài từ vựng, tên là từ khoá, lệch số tham số', () => {
    assert.throws(() => docKieu('(int[][][] a) -> int', 'f'), /ngoài từ vựng/);
    assert.throws(() => docKieu('(char c) -> int', 'f'), /ngoài từ vựng/);
    assert.throws(() => docKieu('(int from) -> int', 'f'), /không dùng được/);
    assert.throws(() => docKieu('(int, int) -> int', 'f', ['a']), /khai 2 tham số/);
    assert.throws(() => docKieu('int -> int', 'f'), /sai dạng/);
    assert.deepEqual(tachKieu('int[]?'), { goc: 'int[]', nul: true });
  });
  it('lấy tên tham số từ code JS', () => {
    assert.deepEqual(tenThamSoJs('function countPairs(prices, target) {\n}', 'countPairs'), ['prices', 'target']);
    assert.equal(tenThamSoJs('const x = 1', 'f'), null);
  });
});

describe('JS ⇄ dữ liệu', () => {
  it('ListNode / TreeNode vòng tròn', () => {
    const cay = [1, 2, 3, null, 4, null, 5];
    assert.deepEqual(ctJs2Dl('TreeNode', ctDl2Js('TreeNode', cay)), cay);
    assert.deepEqual(ctJs2Dl('TreeNode', null), []);
    assert.equal(ctDl2Js('TreeNode', []), null);
    assert.deepEqual(ctJs2Dl('ListNode', ctDl2Js('ListNode', [3, 1, 2])), [3, 1, 2]);
    assert.equal(ctDl2Js('ListNode', []), null);
  });
  it('kiểm kiểu chặt: số nguyên, int 32 bit, null, mảng', () => {
    assert.throws(() => ctJs2Dl('int', 2.5), /số nguyên/);
    assert.throws(() => ctJs2Dl('int', 3e9), /vượt int/);
    assert.equal(ctJs2Dl('long', 3e9), 3e9);
    assert.throws(() => ctJs2Dl('string', null), /null/);
    assert.equal(ctJs2Dl('string?', null), null);
    assert.equal(ctJs2Dl('int?', undefined), null);
    assert.throws(() => ctJs2Dl('int[]', [1, null]), /cần số/);
    assert.deepEqual(ctJs2Dl('string[][]', [['a'], []]), [['a'], []]);
    assert.throws(() => ctJs2Dl('bool[]', [1]), /true\/false/);
    assert.equal(Object.is(ctJs2Dl('double', -0), 0), true);
  });
  it('danh sách có vòng ⇒ lỗi chứ không treo', () => {
    const a: { val: number; next: unknown } = { val: 1, next: null };
    a.next = a;
    assert.throws(() => ctJs2Dl('ListNode', a), /có vòng/);
  });
});

const SPEC_CP = docKieu('(int[] prices, int target) -> long', 'countPairs');
const SPEC_CAY = docKieu('(TreeNode root) -> TreeNode', 'mirror');

describe('bắt tham số + tóm tắt (vòng tròn)', () => {
  it('lời gọi đơn', () => {
    const ma = maBatThamSo('countPairs([30, 70, 50], 100)', SPEC_CP);
    assert.equal(chayVm(ma), '[[[30,70,50],100]]');
    assert.equal(chayMaJs(ma), '[[[30,70,50],100]]'); // realm hiện tại (đường trình duyệt)
    assert.equal(chayVm(maTomTat('countPairs([30, 70, 50], 100)', SPEC_CP, '[1]')), '1');
  });
  it('cây trong boc(): tham số là mảng theo tầng, kết quả đổi lại thành nút', () => {
    const goi = boc('__raCay(mirror(__cay([1, 2, 3, null, 4])))');
    assert.equal(chayVm(maBatThamSo(goi, SPEC_CAY)), '[[[1,2,3,null,4]]]');
    assert.equal(chayVm(maTomTat(goi, SPEC_CAY, '[[1,3,2,null,null,4]]')), '[1,3,2,null,null,4]');
  });
  it('kiểm hiệu năng gọi nhiều lần + phần tóm tắt ném lỗi với giá trị giả vẫn bắt đủ', () => {
    const goi = '(function () { var a = []; for (var i = 0; i < 1000; i++) a.push(i % 7); var r1 = countPairs(a, 6), r2 = countPairs(a, 3); if (r1 === 0) throw new Error("giá trị giả"); return [r1, r2]; })()';
    const calls = JSON.parse(String(chayVm(maBatThamSo(goi, SPEC_CP))));
    assert.equal(calls.length, 2);
    assert.equal(calls[0][0].length, 1000);
    assert.equal(chayVm(maTomTat(goi, SPEC_CP, '[5,9]')), '[5,9]');
    assert.throws(() => chayVm(maTomTat(goi, SPEC_CP, '[5]')), /nhiều lần hơn/);
  });
  it('sai kiểu ⇒ lỗi rõ ràng', () => {
    assert.throws(() => chayVm(maBatThamSo('countPairs(["a"], 1)', SPEC_CP)), /KIEU: .*cần số/);
    assert.throws(() => chayVm(maBatThamSo('countPairs([1])', SPEC_CP)), /1 tham số/);
    assert.throws(() => chayVm(maBatThamSo('1 + 1', SPEC_CP)), /không gọi countPairs/);
  });
});

describe('so sánh + đánh giá', () => {
  it('cùng luật máy chấm JS: thứ tự mảng, số chính xác; double có sai số mặc định', () => {
    assert.equal(soKetQua('int[]', [1, 2], [1, 2]), true);
    assert.equal(soKetQua('int[]', [2, 1], [1, 2]), false);
    assert.equal(soKetQua('long', 3, 3.0000001), false);
    assert.equal(soKetQua('double', 0.30000000000000004, 0.3), true);
    assert.equal(soKetQua('double', 1000000.4, 1000000), true);
    assert.equal(soKetQua('double', 1.01, 1), false);
    assert.equal(soKetQua('double', 1.01, 1, 0.05), true);
    assert.equal(bangSau({ a: 1, b: [1] }, { b: [1], a: 1 }), true);
  });
  it('danhGia: dữ liệu / sinh / quá giờ / lỗi / kiểm ẩn không lộ giá trị', () => {
    const k = { du: { args: [[1, 2], 3], mong: 1 } };
    assert.deepEqual(danhGia(SPEC_CP, k, { ok: true, ra: [1], ms: 1 }, chayVm), { dat: true, thay: '1', mong: '1' });
    assert.equal(danhGia(SPEC_CP, k, { ok: true, ra: [2] }, chayVm).dat, false);
    const an = danhGia(SPEC_CP, { ...k, an: true }, { ok: true, ra: [2] }, chayVm);
    assert.equal(an.thay, undefined);
    assert.equal(an.mong, undefined);
    assert.equal(danhGia(SPEC_CP, k, { tle: true, ms: 4000 }, chayVm).tle, true);
    assert.match(danhGia(SPEC_CP, k, { loi: 'ArithmeticException: / by zero', dong: 7 }, chayVm).thay ?? '', /dòng 7/);
    const sinh = { goi: '(function () { var a = [1, 2, 3]; return { tong: countPairs(a, 4) * 10 }; })()', mongDoi: { tong: 10 }, du: { sinh: 1 } };
    assert.equal(thamSoKiem(SPEC_CP, sinh, chayVm), '[[[1,2,3],4]]');
    assert.equal(danhGia(SPEC_CP, sinh, { ok: true, ra: [1] }, chayVm).dat, true);
    assert.equal(danhGia(SPEC_CP, sinh, { ok: true, ra: [2] }, chayVm).dat, false);
  });
  it('coDaNgon: cần daNgon + mọi kiểm có du', () => {
    const tj = { daNgon: { kieu: '() -> int', ham: 'f', ngon: ['java', 'python'] }, kiem: [{ du: { args: [], mong: 1 } }, { du: { sinh: 1 } }] };
    assert.equal(coDaNgon(tj, 'java'), true);
    assert.equal(coDaNgon(tj, 'go'), false);
    assert.equal(coDaNgon({ ...tj, kiem: [{}] }, 'java'), false);
  });
});

describe('code khởi đầu', () => {
  it('chữ ký Java/Python', () => {
    assert.equal(chuKyJava(SPEC_CP), 'public long countPairs(int[] prices, int target)');
    assert.equal(chuKyPython(SPEC_CP), 'def countPairs(self, prices: List[int], target: int) -> int:');
    const s = docKieu('(string? s, int[][] g, ListNode h) -> bool?', 'f');
    assert.equal(chuKyJava(s), 'public Boolean f(String s, int[][] g, ListNode h)');
    assert.equal(chuKyPython(s), 'def f(self, s: Optional[str], g: List[List[int]], h: Optional[ListNode]) -> Optional[bool]:');
    assert.match(khoiDauJava(SPEC_CAY), /Definition for a binary tree node/);
    assert.match(khoiDauPython(SPEC_CAY), /class Solution:\n {4}def mirror\(self, root: Optional\[TreeNode\]\) -> Optional\[TreeNode\]:\n {8}# Write your solution here\n {8}return None/);
  });
});

// ─── chạy THẬT harness (bỏ qua nếu máy không có javac / python3) ─────────────────────────────────
const co = (lenh: string) => spawnSync(lenh, ['--version'], { encoding: 'utf8' }).status === 0 || spawnSync(lenh, ['-version'], { encoding: 'utf8' }).status === 0;
const coJava = co('javac');
const coPython = co('python3');

function chayJava(spec: SpecDaNgon, ma: string, vao: string, tran = 3000) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ct-java-'));
  fs.writeFileSync(path.join(d, 'Solution.java'), ma);
  fs.writeFileSync(path.join(d, '__CtMain.java'), harnessJava(spec));
  fs.writeFileSync(path.join(d, 'vao.json'), vao);
  const bd = spawnSync('javac', ['-encoding', 'UTF-8', '-nowarn', '-d', d, path.join(d, 'Solution.java'), path.join(d, '__CtMain.java')], { encoding: 'utf8' });
  if (bd.status !== 0) { fs.rmSync(d, { recursive: true }); return { bienDich: bd.stderr }; }
  const r = spawnSync('java', ['-cp', d, '__CtMain', path.join(d, 'vao.json'), '0', String(tran)], { encoding: 'utf8', timeout: 30000 });
  fs.rmSync(d, { recursive: true });
  return { dong: r.stdout.split('\n').filter((l) => l.startsWith('@@CT {')).map((l) => JSON.parse(l.slice(5))), xong: r.stdout.includes('@@CT-XONG') };
}

describe('harness Java (javac + java thật)', { skip: !coJava && 'không có javac' }, () => {
  it('code khởi đầu biên dịch được và trượt', () => {
    const r = chayJava(SPEC_CP, khoiDauJava(SPEC_CP), '[[0,[[[1,2,3],4]]]]');
    assert.equal(r.xong, true);
    assert.deepEqual(r.dong?.[0].ra, [0]);
  });
  it('đúng · ngoại lệ có dòng · quá giờ ⇒ halt', () => {
    const ma = `import java.util.*;
class Solution {
    public long countPairs(int[] prices, int target) {
        if (target < 0) throw new IllegalStateException("âm");
        if (target == 999) { while (true) {} }
        System.out.println("đang đếm " + prices.length);
        HashMap<Integer, Integer> seen = new HashMap<>(); long c = 0;
        for (int p : prices) { c += seen.getOrDefault(target - p, 0); seen.merge(p, 1, Integer::sum); }
        return c;
    }
}`;
    const r = chayJava(SPEC_CP, ma, '[[0,[[[30,70,50,20,80],100]]],[1,[[[1],-1]]],[2,[[[1,2],3],[[1,1,1],2]]],[3,[[[1],999]]],[4,[[[1],1]]]]', 800);
    assert.equal(r.xong, false, 'kiểm 3 quá giờ ⇒ JVM halt, không tới @@CT-XONG');
    const [a, b, c, d] = r.dong ?? [];
    assert.deepEqual(a.ra, [2]);
    assert.match(a.out, /đang đếm 5/);
    assert.match(b.loi, /IllegalStateException: âm/);
    assert.equal(b.dong, 4);
    assert.deepEqual(c.ra, [1, 3]);
    assert.equal(d.tle, true);
    assert.equal(r.dong?.length, 4);
  });
  it('TreeNode / ListNode / chuỗi có ký tự đặc biệt', () => {
    const spec = docKieu('(TreeNode root, ListNode h, string s, string[] ds) -> string[]', 'f');
    const ma = `class Solution {
    public String[] f(TreeNode root, ListNode h, String s, String[] ds) {
        int n = 0; for (ListNode x = h; x != null; x = x.next) n += x.val;
        return new String[] { (root == null ? "null" : root.val + "/" + (root.right == null ? "-" : root.right.val)), String.valueOf(n), s + "\\"\\n\\\\é", ds.length + "" };
    }
}`;
    const r = chayJava(spec, ma, JSON.stringify([[0, [[[5, null, 7], [1, 2, 3], 'x"y', ['a', 'b']]]], [1, [[[], [], '', []]]]]));
    assert.deepEqual(r.dong?.[0].ra, [['5/7', '6', 'x"y"\n\\é', '2']]);
    assert.deepEqual(r.dong?.[1].ra, [['null', '0', '"\n\\é', '0']]);
  });
  it('trả về TreeNode / ListNode', () => {
    const spec = docKieu('(TreeNode root, ListNode h) -> TreeNode', 'g');
    const ma = `class Solution { public TreeNode g(TreeNode root, ListNode h) { if (root == null) return null; TreeNode t = root.left; root.left = root.right; root.right = t; return root; } }`;
    const r = chayJava(spec, ma, JSON.stringify([[0, [[[1, 2, 3, null, 4], [1]]]], [1, [[[], []]]]]));
    assert.deepEqual(r.dong?.[0].ra, [[1, 3, 2, null, null, null, 4]]);
    assert.deepEqual(r.dong?.[1].ra, [[]]);
  });
  it('sai chữ ký ⇒ lỗi biên dịch ở harness', () => {
    const r = chayJava(SPEC_CP, 'class Solution { public long countPairs(int[] p) { return 0; } }', '[]');
    assert.match(String(r.bienDich), /__CtMain\.java/);
  });
});

function chayPython(spec: SpecDaNgon, ma: string, calls: unknown[][]) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ct-py-'));
  const chuongTrinh = `${harnessPython(spec)}
import json as _j, sys as _s
_n = __ct_nap(${JSON.stringify(ma)})
if _n:
    print('NAP ' + _n)
else:
    for c in _j.loads(${JSON.stringify(JSON.stringify(calls))}):
        print('KQ ' + __ct_chay(_j.dumps(c)))
`;
  fs.writeFileSync(path.join(d, 'h.py'), chuongTrinh);
  const r = spawnSync('python3', ['-I', path.join(d, 'h.py')], { encoding: 'utf8', timeout: 20000 });
  fs.rmSync(d, { recursive: true });
  if (r.status !== 0) throw new Error(r.stderr);
  return r.stdout.split('\n').filter(Boolean).map((l) => (l.startsWith('NAP ') ? { nap: JSON.parse(l.slice(4)) } : JSON.parse(l.slice(3))));
}

describe('harness Python (python3 thật — cùng mã chạy trong Pyodide)', { skip: !coPython && 'không có python3' }, () => {
  it('class Solution: đúng / ngoại lệ có dòng / stdout gom riêng', () => {
    const ma = `from typing import List
class Solution:
    def countPairs(self, prices: List[int], target: int) -> int:
        if target < 0:
            raise ValueError("âm")
        print("đếm", len(prices))
        seen, c = {}, 0
        for p in prices:
            c += seen.get(target - p, 0)
            seen[p] = seen.get(p, 0) + 1
        return c
`;
    const [a, b, c] = chayPython(SPEC_CP, ma, [[[[30, 70, 50, 20, 80], 100]], [[[1], -1]], [[[1, 2], 3], [[1, 1, 1], 2]]]);
    assert.deepEqual(a.ra, [2]);
    assert.match(a.out, /đếm 5/);
    assert.match(b.loi, /ValueError: âm/);
    assert.equal(b.dong, 5);
    assert.deepEqual(c.ra, [1, 3]);
  });
  it('hàm cấp cao (không class) + TreeNode/ListNode', () => {
    const spec = docKieu('(TreeNode root, ListNode h) -> TreeNode', 'g');
    const ma = `def g(root, h):
    if root is None:
        return None
    root.left, root.right = root.right, root.left
    return root
`;
    const [a, b] = chayPython(spec, ma, [[[[1, 2, 3, null, 4], [1]]], [[[], []]]]);
    assert.deepEqual(a.ra, [[1, 3, 2, null, null, null, 4]]);
    assert.deepEqual(b.ra, [[]]);
  });
  it('lỗi cú pháp / thiếu Solution', () => {
    assert.match(chayPython(SPEC_CP, 'class Solution:\n    def countPairs(self, a, b)\n        return 0\n', [])[0].nap.loi, /SyntaxError/);
    assert.match(chayPython(SPEC_CP, 'x = 1\n', [])[0].nap.loi, /Không thấy class Solution/);
  });
  it('code khởi đầu Python chạy được và trượt', () => {
    const [a] = chayPython(SPEC_CP, khoiDauPython(SPEC_CP), [[[[1, 2, 3], 4]]]);
    assert.deepEqual(a.ra, [0]);
  });
});
