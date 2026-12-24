/** WEB-41: người đăng nhập theo tài khoản, khách theo IP, token rác không tạo thùng mới, trần IP, XFF giả. */
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import express from 'express';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET ||= 'khoa-chi-dung-cho-test-khoa-chi-dung-cho-test';
const { config } = await import('../config/env.js');
const { taoGioiHanChung } = await import('./gioiHanChung.js');
const { taoVe } = await import('../services/nhac/veNghe.js');

const kyToken = (userId: unknown, bi = config.jwtSecret, han: string | number = '1h') =>
  jwt.sign({ userId, roles: [] }, bi, { expiresIn: han as never });

async function voi(o: { max: number; maxIp: number }, f: (goi: (h?: Record<string, string>, hoi?: string) => Promise<{ status: number; headers: Headers; body: any }>) => Promise<void>) {
  const app = express();
  app.set('trust proxy', 'loopback, linklocal, uniquelocal'); // y như src/index.ts
  app.use(cookieParser());
  app.use('/api/', ...taoGioiHanChung({ windowMs: 60_000, ...o }));
  app.get('/api/x', (_q, r) => { r.json({ ok: true }); });
  const sv = http.createServer(app);
  await new Promise<void>((r) => sv.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${(sv.address() as AddressInfo).port}/api/x`;
  try {
    await f(async (headers = {}, hoi = '') => { const r = await fetch(url + hoi, { headers }); return { status: r.status, headers: r.headers, body: await r.json() }; });
  } finally { sv.closeAllConnections(); sv.close(); }
}
// nginx nối IP thật vào CUỐI header.
const tu = (ip: string, token?: string, gia?: string) => ({
  'x-forwarded-for': gia ? `${gia}, ${ip}` : ip, ...(token ? { authorization: `Bearer ${token}` } : {}),
});

test('chung Wi-Fi: mỗi tài khoản một thùng, người này hết không khoá người kia', () => voi({ max: 2, maxIp: 100 }, async (goi) => {
  const a = kyToken(1), b = kyToken(2);
  for (let i = 0; i < 2; i++) assert.equal((await goi(tu('9.9.9.9', a))).status, 200);
  const het = await goi(tu('9.9.9.9', a));
  assert.equal(het.status, 429);
  const cho = Number(het.headers.get('retry-after'));
  assert.ok(cho >= 1 && cho <= 60);
  assert.equal(het.body.code, 'RATE_LIMIT_EXCEEDED');
  assert.equal(het.body.retryAfter, cho);
  assert.equal((await goi(tu('9.9.9.9', b))).status, 200);
  assert.equal((await goi(tu('9.9.9.9'))).status, 200);
  // Đổi mạng không được thùng mới; cookie và Bearer cùng một thùng.
  assert.equal((await goi(tu('8.8.8.8', a))).status, 429);
  assert.equal((await goi({ 'x-forwarded-for': '8.8.4.4', cookie: `backend_token=${a}` })).status, 429);
}));

test('token giả / sai khoá / hết hạn / userId lạ ⇒ thùng IP chung, không tạo thùng mới', () => voi({ max: 4, maxIp: 100 }, async (goi) => {
  const rac = ['abc', kyToken(1, 'khoa-gia-khoa-gia-khoa-gia-khoa-gia'), kyToken(1, config.jwtSecret, -10), kyToken('u-la')];
  for (const t of rac) assert.equal((await goi(tu('9.9.9.9', t))).status, 200);
  assert.equal((await goi(tu('9.9.9.9', 'token-moi'))).status, 429);
  assert.equal((await goi(tu('9.9.9.9'))).status, 429);
}));

test('X-Forwarded-For giả không đổi được thùng', () => voi({ max: 2, maxIp: 100 }, async (goi) => {
  for (const gia of ['1.1.1.1', '2.2.2.2']) assert.equal((await goi(tu('9.9.9.9', undefined, gia))).status, 200);
  assert.equal((await goi(tu('9.9.9.9', undefined, '3.3.3.3'))).status, 429);
  assert.equal((await goi(tu('7.7.7.7'))).status, 200);
}));

test('trần IP: nhiều tài khoản cùng một IP vẫn bị chặn, IP khác không sao', () => voi({ max: 10, maxIp: 3 }, async (goi) => {
  for (const id of [1, 2, 3]) assert.equal((await goi(tu('9.9.9.9', kyToken(id)))).status, 200);
  const r = await goi(tu('9.9.9.9', kyToken(4)));
  assert.equal(r.status, 429);
  assert.ok(Number(r.headers.get('retry-after')) >= 1);
  assert.equal((await goi(tu('8.8.8.8', kyToken(4)))).status, 200);
}));

test('máy chủ Next trong mạng Docker (không XFF) dùng trần IP, không phải mức một khách', () => voi({ max: 1, maxIp: 3 }, async (goi) => {
  for (let i = 0; i < 3; i++) assert.equal((await goi()).status, 200);
  assert.equal((await goi()).status, 429);
}));

test('link phát nhạc mang vé: tính cho người của vé, khách cùng mạng hết lượt không làm tắt nhạc', () => voi({ max: 2, maxIp: 100 }, async (goi) => {
  const ve = (id: number | null, giay = 600) => `?ve=${encodeURIComponent(taoVe(id, 'n', giay))}`;
  for (let i = 0; i < 2; i++) assert.equal((await goi(tu('9.9.9.9'))).status, 200);
  assert.equal((await goi(tu('9.9.9.9'))).status, 429, 'giỏ khách của mạng đã đầy');
  assert.equal((await goi(tu('9.9.9.9'), ve(7))).status, 200);
  assert.equal((await goi(tu('9.9.9.9'), ve(7, -60))).status, 200, 'vé vừa hết hạn giữa bài vẫn là người đó');
  assert.equal((await goi(tu('9.9.9.9'), ve(7))).status, 429, 'vé không phải lối đi miễn giới hạn');
  assert.equal((await goi(tu('9.9.9.9', kyToken(7)))).status, 429, 'vé và đăng nhập của cùng người chung một giỏ');
  for (const x of [`${ve(8)}x`, '?ve=8.zzzzzz.n.abc', ve(null), ve(8, -5 * 3600), '?ve=a&ve=b']) assert.equal((await goi(tu('9.9.9.9'), x)).status, 429, `vé rác tính như khách: ${x.slice(0, 12)}`);
}));
