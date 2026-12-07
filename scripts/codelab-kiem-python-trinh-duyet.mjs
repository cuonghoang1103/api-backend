#!/usr/bin/env node
/**
 * codelab-kiem-python-trinh-duyet.mjs — chạy MÁY CHẤM PYTHON thật (Pyodide trong Web Worker, chamPython.ts) bằng
 * Chromium (Playwright) DƯỚI ĐÚNG CSP của web, trên vài đề DSA đa ngôn ngữ với bài làm Python viết tay
 * (đúng / sai / chậm / lỗi cú pháp / vòng lặp vô hạn / ListNode / TreeNode / kiểm hiệu năng gọi nhiều lần). 07/12/2026.
 *
 *   ../../../node_modules/.bin/tsx scripts/codelab-kiem-python-trinh-duyet.mjs [--xem]
 *
 * Cần mạng tới cdn.jsdelivr.net (Pyodide ~10 MB lần đầu). Thoát 1 nếu có ca sai mong đợi.
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(GOC, 'package.json'));
const { chromium } = require('playwright');
const esbuild = require('esbuild');
const { testsDayDu, testsCongKhai } = await import(path.join(GOC, 'src/services/codeLab.cham.ts'));

const DIR = path.join(GOC, 'content/codelab/dsa-interview-practice');
const de = {};
for (const f of fs.readdirSync(DIR).filter((x) => x.startsWith('dsa-interview-practice__'))) {
  for (const e of JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')).exercises) if (e.testsJson.daNgon) de[e.testsJson.daNgon.ham] = e;
}

const CA = [
  { ten: 'countPairs — code khởi đầu (phải trượt)', ham: 'countPairs', mong: 'coTruot', ma: null },
  { ten: 'countPairs — đúng (dict)', ham: 'countPairs', mong: 'tatCaDat', ma: `class Solution:
    def countPairs(self, prices: List[int], target: int) -> int:
        seen, c = {}, 0
        for p in prices:
            c += seen.get(target - p, 0)
            seen[p] = seen.get(p, 0) + 1
        return c
` },
  { ten: 'countPairs — hàm cấp cao (không class), có print', ham: 'countPairs', mong: 'tatCaDat', ma: `from collections import Counter
def countPairs(prices, target):
    print("n =", len(prices))
    seen, c = Counter(), 0
    for p in prices:
        c += seen[target - p]
        seen[p] += 1
    return c
` },
  { ten: 'countPairs — sai (thêm trước rồi mới kiểm)', ham: 'countPairs', mong: 'coTruot', ma: `class Solution:
    def countPairs(self, prices, target):
        seen, c = {}, 0
        for p in prices:
            seen[p] = seen.get(p, 0) + 1
            c += seen.get(target - p, 0)
        return c
` },
  { ten: 'countPairs — lỗi cú pháp', ham: 'countPairs', mong: 'loi:SyntaxError', ma: `class Solution:
    def countPairs(self, prices, target)
        return 0
` },
  { ten: 'countPairs — ngoại lệ có số dòng', ham: 'countPairs', mong: 'loi:ZeroDivisionError.*dòng 3', ma: `class Solution:
    def countPairs(self, prices, target):
        return len(prices) // 0
` },
  { ten: 'countPairs — vòng lặp vô hạn (Chạy thử, quá giờ ⇒ worker mới)', ham: 'countPairs', mong: 'coTle', chiMau: true, ma: `class Solution:
    def countPairs(self, prices, target):
        while True:
            pass
` },
  { ten: 'levelSums (TreeNode) — đúng', ham: 'levelSums', mong: 'tatCaDat', ma: `from collections import deque
class Solution:
    def levelSums(self, root: Optional[TreeNode]) -> List[int]:
        if root is None:
            return []
        out, q = [], deque([root])
        while q:
            s = 0
            for _ in range(len(q)):
                n = q.popleft(); s += n.val
                if n.left: q.append(n.left)
                if n.right: q.append(n.right)
            out.append(s)
        return out
` },
  { ten: 'insertSorted (ListNode) — đúng', ham: 'insertSorted', mong: 'tatCaDat', ma: `class Solution:
    def insertSorted(self, head: Optional[ListNode], val: int) -> Optional[ListNode]:
        dummy = ListNode(0, head); prev = dummy
        while prev.next is not None and prev.next.val <= val:
            prev = prev.next
        prev.next = ListNode(val, prev.next)
        return dummy.next
` },
  { ten: 'subtreeTotals (TreeNode → TreeNode) — đúng', ham: 'subtreeTotals', mong: 'tatCaDat', ma: `class Solution:
    def subtreeTotals(self, root):
        if root is None:
            return None
        l, r = self.subtreeTotals(root.left), self.subtreeTotals(root.right)
        return TreeNode(root.val + (l.val if l else 0) + (r.val if r else 0), l, r)
` },
  { ten: 'countPairs — đệ quy 200 000 tầng (phải báo lỗi gọn, không treo/sập trang)', ham: 'countPairs', mong: 'loi:Recursion|stack|máy chấm', chiMau: true, ma: `class Solution:
    def countPairs(self, prices, target):
        def f(n):
            return 0 if n == 0 else 1 + f(n - 1)
        return f(200000)
` },
  { ten: 'countPairs — đúng, chấm NGAY SAU ca đệ quy sập (worker phải hồi phục)', ham: 'countPairs', mong: 'tatCaDat', ma: `class Solution:
    def countPairs(self, prices, target):
        seen, c = {}, 0
        for p in prices:
            c += seen.get(target - p, 0)
            seen[p] = seen.get(p, 0) + 1
        return c
` },
  { ten: 'maxPortion (kiểm hiệu năng gọi 2 lần) — đúng', ham: 'maxPortion', mong: 'tatCaDat', ma: `class Solution:
    def maxPortion(self, bags, students):
        lo, hi = 1, max(bags) + 1
        while lo < hi:
            mid = (lo + hi) // 2
            c = 0
            for b in bags:
                c += b // mid
                if c >= students: break
            if c < students: hi = mid
            else: lo = mid + 1
        return lo - 1
` },
];

const goi = await esbuild.build({
  entryPoints: [path.join(GOC, 'frontend/src/components/code-lab/cham/index.ts')],
  bundle: true, format: 'iife', globalName: 'ClCham', write: false, target: 'es2020', platform: 'browser',
});
const cfg = require(path.join(GOC, 'frontend/next.config.js'));
const headers = await (cfg.headers ? cfg.headers() : cfg.default.headers());
const csp = headers.find((h) => h.source.startsWith('/:path')).headers.find((h) => h.key === 'Content-Security-Policy').value
  .replace(/;\s*upgrade-insecure-requests/, '');
const trang = `<!doctype html><html><head><meta charset="utf-8"></head><body><script>${goi.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
const sv = http.createServer((req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'content-security-policy': csp }); res.end(trang); });
await new Promise((r) => sv.listen(0, '127.0.0.1', r));

const trinhDuyet = await chromium.launch({ headless: !process.argv.includes('--xem') });
const page = await trinhDuyet.newPage();
const cspLoi = [];
page.on('console', (m) => { if (/Content Security Policy|Refused to/i.test(m.text())) cspLoi.push(m.text()); });
await page.goto(`http://127.0.0.1:${sv.address().port}/`);

function khop(mong, r) {
  const kq = r.ketQua;
  if (mong === 'tatCaDat') return kq.every((x) => x.dat);
  if (mong === 'coTruot') return kq.some((x) => !x.dat);
  if (mong === 'coTle') return kq.some((x) => /quá giờ/.test(x.thay || ''));
  if (mong.startsWith('loi:')) return kq.some((x) => !x.dat && new RegExp(mong.slice(4)).test(x.thay || ''));
  return false;
}

let dung = 0;
for (const c of CA) {
  const ex = de[c.ham];
  const tj = c.chiMau ? testsCongKhai(ex.testsJson, 1) : testsDayDu(ex.testsJson, 1);
  const ma = c.ma ?? ex.testsJson.daNgon.khoiDau.python;
  const t0 = Date.now();
  let r;
  try {
    r = await page.evaluate(async ({ tj, ma }) => {
      const kq = await window.ClCham.chamBai({ exerciseId: 1, tj, files: { 'solution.py': ma }, ngon: 'python' });
      return { ketQua: kq.ketQua.map((k) => ({ i: k.i, dat: k.dat, thay: k.thay, ms: k.ms })), dat: kq.dat, tong: kq.tong };
    }, { tj, ma });
  } catch (e) { r = { ketQua: [], loi: String(e.message || e) }; }
  const ok = !r.loi && khop(c.mong, r);
  if (ok) dung++;
  console.log(`${ok ? '✓' : '✗'} ${c.ten} — ${r.loi ? `LỖI ${r.loi.slice(0, 200)}` : `${r.dat}/${r.tong} đạt`} · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  if (!r.loi) {
    for (const x of r.ketQua.filter((y) => !y.dat).slice(0, 2)) console.log(`    kiểm ${x.i}: ${String(x.thay ?? '(ẩn)').slice(0, 160)}`);
    const ms = r.ketQua.filter((y) => typeof y.ms === 'number').map((y) => y.ms);
    if (ms.length) console.log(`    thời gian Python từng kiểm (ms): ${ms.map((m) => Number(m).toFixed(1)).join(' ')}`);
  }
}
console.log(`\n${dung}/${CA.length} ca đúng như mong đợi${cspLoi.length ? ` · ⚠ CSP chặn: ${cspLoi[0].slice(0, 200)}` : ' · không vi phạm CSP'}`);
await trinhDuyet.close();
sv.close();
process.exit(dung === CA.length && !cspLoi.length ? 0 : 1);
