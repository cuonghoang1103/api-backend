/** Mục 4b: tám màu nghĩa đạt 4,5:1 trên mọi nền chúng đứng ở hai giao diện; nút Chép ra lệnh dán chạy được. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chuDeChep, coLenhTrongPhien } from './chepLenh';
import { sanitizeHtml } from './utils';

const doc = (f: string) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const css = doc('../app/mau-lenh.css');
const v2 = doc('../app/ui-v2.css');
const bien = (khoi: string) => Object.fromEntries([...khoi.matchAll(/(--[\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]));
const khoi = (s: string, dau: string) => { const i = s.indexOf(dau); assert.ok(i >= 0, dau); return s.slice(i, s.indexOf('}', i)); };
const SANG = bien(khoi(css, ':root {'));
const TOI = bien(khoi(css, 'html.theme-dark,'));
const NEN_SANG = bien(v2.slice(0, v2.indexOf('html.theme-dark {')));
const NEN_TOI = bien(khoi(v2, 'html.theme-dark {'));
const doSang = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const tuongPhan = (a: string, b: string) => { const [x, y] = [doSang(a), doSang(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test('tám màu, mỗi màu ≥ 4,5:1 trên nền trang, nền ô mã trong câu, nền kết quả và nền khối mã', () => {
  assert.equal(Object.keys(SANG).length, 8);
  assert.deepEqual(Object.keys(SANG), Object.keys(TOI));
  const NEN = ['--c-canvas', '--c-surface', '--c-surface-2', '--c-code-inline-bg'];
  for (const [ten, m] of Object.entries(SANG)) for (const n of [...NEN.map((x) => NEN_SANG[x]), '#f5f5f8', '#ececf2']) assert.ok(tuongPhan(m, n) >= 4.5, `sáng ${ten} trên ${n}: ${tuongPhan(m, n).toFixed(2)}`);
  for (const [ten, m] of Object.entries(TOI)) for (const n of [...NEN.map((x) => NEN_TOI[x]), NEN_SANG['--c-code-bg'], NEN_TOI['--c-code-bg'], '#0d1117', '#0a0b0e', '#1f222b']) assert.ok(tuongPhan(m, n) >= 4.5, `tối ${ten} trên ${n}: ${tuongPhan(m, n).toFixed(2)}`);
});

test('kết quả terminal nhiều dòng giữ xuống dòng', () => {
  assert.match(css, /\.rich-content \.out \{[^}]*white-space: pre-wrap/);
});

test('chép phiên terminal: chỉ lệnh, không dấu nhắc, không kết quả', () => {
  const log = "$ sudo grep -c 'Failed password' /var/log/auth.log\n196\n$ grep -c x a83.log   # ← trên máy keodo\n7";
  assert.equal(chuDeChep(log), "sudo grep -c 'Failed password' /var/log/auth.log\ngrep -c x a83.log");
  assert.ok(coLenhTrongPhien(log));
  assert.equal(chuDeChep('hv@lab7:~$ ls -l\ntotal 0'), 'ls -l');
  assert.equal(chuDeChep('C5 (main)$ git status\nclean'), 'git status');
});

test('chép lệnh nhiều dòng: gạch chéo ngược, nháy chưa đóng, heredoc lấy đủ', () => {
  assert.equal(chuDeChep('$ docker run \\\n  -p 80:80 nginx\nabc123'), 'docker run \\\n  -p 80:80 nginx');
  assert.equal(chuDeChep("$ awk '{\n  print $1\n}' a.log\nx"), "awk '{\n  print $1\n}' a.log");
  assert.equal(chuDeChep("$ cat > a.txt <<'EOF'\n$ khong phai lenh\nEOF\nxong"), "cat > a.txt <<'EOF'\n$ khong phai lenh\nEOF");
});

test('khối không có dấu nhắc chép nguyên văn; "$" trong chữ không bị coi là dấu nhắc', () => {
  assert.equal(chuDeChep('const a = 1;\n  b'), 'const a = 1;\n  b');
  assert.equal(coLenhTrongPhien('giá $ 5\n$5'), false);
});

test('`<br>` kèm ký tự xuống dòng chỉ còn một dòng mới, dòng trống cố ý vẫn giữ', () => {
  assert.equal(sanitizeHtml('<div class="out">a<br>\nb<br/>\r\nc</div>'), '<div class="out">a<br>b<br>c</div>');
  assert.equal(sanitizeHtml('<div class="out">a<br><br>b\n\nc</div>'), '<div class="out">a<br><br>b\n\nc</div>');
});
