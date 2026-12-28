/** Từ gốc repo: npx tsx --test frontend/src/lib/nginxChanQuet.test.ts — luật chặn máy dò trong nginx không được chặn nhầm trang thật. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const conf = readFileSync(path.join(GOC, 'nginx/nginx.conf'), 'utf8');
const dong = conf.split('\n').find((l) => l.includes('location ~* ^/(?!api/'));
// Cú pháp dùng ở đây giống nhau giữa PCRE của nginx và RegExp của JS.
const luat = new RegExp(dong!.trim().replace(/^location ~\* /, '').replace(/ \{$/, ''), 'i');

test('chặn các địa chỉ máy dò hay hỏi', () => {
  for (const d of ['/.env', '/.env.example', '/blog/.env', '/a/b/.git/config', '/.git/HEAD', '/x.php', '/tech-trends/info.php', '/wp-login.PHP', '/a/b.php7', '/db.sql', '/config.bak', '/admin/.env', '/sendgrid.env']) assert.ok(luat.test(d), d);
});

test('không chặn trang và tệp thật', () => {
  const that = ['/', '/.well-known/security.txt', '/.well-known/acme-challenge/abc', '/.well-known/apple-app-site-association', '/courses/linux-bash', '/tech-trends/rss.xml', '/voice/rss.xml', '/sitemap.xml', '/robots.txt', '/sw.js',
    '/uploads/bai/nop.sql', '/uploads/a/.x', '/api/v1/work/files/a.php', '/api/v1/x/.github/workflows', '/_next/static/chunks/a.js', '/playground/index.html', '/courses/php', '/blog/hoc-sql', '/tech-trends/env-la-gi', '/repos/tag/next.js'];
  for (const d of that) assert.ok(!luat.test(d), d);
});

test('không tệp nào trong public/ và không trang nào trong app/ dính luật', () => {
  const git = (d: string) => execFileSync('git', ['-c', 'core.quotepath=false', 'ls-tree', '-r', '--name-only', 'HEAD', d], { cwd: GOC, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n').filter(Boolean);
  const cong = git('frontend/public/').map((f) => f.replace('frontend/public', ''));
  const trang = git('frontend/src/app/').filter((f) => /\/(page|route)\.tsx?$/.test(f)).map((f) => f.replace('frontend/src/app', '').replace(/\/\([^)]*\)/g, '').replace(/\/(page|route)\.tsx?$/, ''));
  assert.ok(cong.length > 500 && trang.length > 200, `${cong.length} tệp, ${trang.length} trang`);
  assert.deepEqual([...cong, ...trang].filter((d) => luat.test(d)), []);
});

test('.map nằm trong khối /_next/static/', () => {
  const khoi = conf.slice(conf.indexOf('location ^~ /_next/static/ {'));
  assert.match(khoi.slice(0, 700), /location ~ \\\.map\$ \{\s*return 404;/);
});
