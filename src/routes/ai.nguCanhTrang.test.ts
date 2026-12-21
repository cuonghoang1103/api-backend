/**
 * Tuyến `POST /api/v1/ai/chat` nhận `nguCanhTrang` (CUONGMINITRANG2112) — KHÔNG gọi LLM thật.
 *
 * `npx tsx --test src/routes/ai.nguCanhTrang.test.ts`
 *
 * Gắn router thật lên một express trần, thay `aiService.streamChat` bằng generator giả để bắt `chatContext` mà route
 * dựng, và dựng một máy Redis giả (RESP tối thiểu) cho `quotaMiddleware` — không cần Redis/Postgres/khoá LLM.
 * Kiểm: ngữ cảnh hợp lệ ⇒ tới service đã cắt; hỏng ⇒ bỏ qua mà lượt chat vẫn chạy; phòng thi ⇒ không còn nội dung đề.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

process.env.NODE_ENV ??= 'test';
process.env.STORAGE_SANDBOX ??= '1';

/* ── Redis giả: đủ cho MULTI/INCR/EXPIRE/EXEC của quota.service + lệnh bắt tay của node-redis. ── */
const dem = new Map<string, number>();
const redisGia = net.createServer((sock) => {
  let dem_ = Buffer.alloc(0);
  let hangDoi: string[][] | null = null;
  const traLoi = (cmd: string[]): string => {
    const ten = (cmd[0] ?? '').toUpperCase();
    if (ten === 'MULTI') { hangDoi = []; return '+OK\r\n'; }
    if (ten === 'EXEC') {
      const ds = hangDoi ?? [];
      hangDoi = null;
      return `*${ds.length}\r\n` + ds.map((c) => chay(c)).join('');
    }
    if (hangDoi) { hangDoi.push(cmd); return '+QUEUED\r\n'; }
    return chay(cmd);
  };
  const chay = (cmd: string[]): string => {
    const ten = (cmd[0] ?? '').toUpperCase();
    if (ten === 'INCR') { const v = (dem.get(cmd[1]) ?? 0) + 1; dem.set(cmd[1], v); return `:${v}\r\n`; }
    if (ten === 'EXPIRE') return ':1\r\n';
    if (ten === 'PING') return '+PONG\r\n';
    if (ten === 'GET') return '$-1\r\n';
    return '+OK\r\n';
  };
  sock.on('data', (chunk) => {
    dem_ = Buffer.concat([dem_, chunk]);
    // Tách từng mảng RESP `*n\r\n$len\r\narg\r\n…`.
    for (;;) {
      const s = dem_.toString('utf8');
      if (!s.startsWith('*')) { dem_ = Buffer.alloc(0); return; }
      const lines = s.split('\r\n');
      const n = Number(lines[0].slice(1));
      if (lines.length < 1 + n * 2 + 1) return;
      const cmd: string[] = [];
      for (let i = 0; i < n; i++) cmd.push(lines[2 + i * 2]);
      const used = lines.slice(0, 1 + n * 2).join('\r\n').length + 2;
      dem_ = Buffer.from(s.slice(used), 'utf8');
      sock.write(traLoi(cmd));
      if (!dem_.length) return;
    }
  });
  sock.on('error', () => {});
});

let http: Server;
let base = '';
let batDuoc: Record<string, unknown> | null = null;

before(async () => {
  await new Promise<void>((r) => redisGia.listen(0, '127.0.0.1', r));
  process.env.REDIS_HOST = '127.0.0.1';
  process.env.REDIS_PORT = String((redisGia.address() as AddressInfo).port);
  process.env.REDIS_PASSWORD = '';

  const express = (await import('express')).default;
  const router = (await import('./ai.routes.js')).default;
  const { aiService } = await import('../services/ai.service.js');
  // Generator giả: bắt ngữ cảnh rồi chảy một mẩu — không cổng LLM nào bị gọi.
  (aiService as unknown as { streamChat: unknown }).streamChat = async function* (ctx: Record<string, unknown>) {
    batDuoc = ctx;
    yield 'ok';
  };
  const app = express();
  app.use(express.json({ limit: '2mb' }));
  app.use('/api/v1/ai', router);
  http = app.listen(0, '127.0.0.1');
  await new Promise<void>((r) => http.once('listening', () => r()));
  base = `http://127.0.0.1:${(http.address() as AddressInfo).port}`;
});

after(() => {
  http?.close();
  redisGia.close();
  // Module nạp kèm (prisma, redis client, hẹn giờ nền) có thể giữ vòng sự kiện — test xong thì thoát hẳn.
  setTimeout(() => process.exit(process.exitCode ?? 0), 200).unref();
});

async function goi(than: Record<string, unknown>): Promise<string> {
  batDuoc = null;
  const res = await fetch(`${base}/api/v1/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(than),
  });
  assert.equal(res.status, 200);
  return res.text();
}

test('ngữ cảnh hợp lệ ⇒ service nhận bản đã kiểm + cắt', async () => {
  const sse = await goi({
    message: 'phần này mình chưa hiểu',
    nguCanhTrang: {
      loai: 'mo-phong',
      tieuDe: 'Xưởng mô phỏng · 4 trụ cột OOP',
      duongDan: '/simulation?scenario=oop-pillars&view=encap',
      buoc: 'Bước 3/12 — Encapsulation',
      noiDung: 'x'.repeat(30_000),
      hack: 'trường lạ',
    },
  });
  assert.match(sse, /"type":"chunk","text":"ok"/);
  assert.match(sse, /"type":"done"/);
  const nc = batDuoc?.nguCanhTrang as Record<string, string> | undefined;
  assert.ok(nc, 'route phải chuyển nguCanhTrang xuống service');
  assert.equal(nc.loai, 'mo-phong');
  assert.equal(nc.buoc, 'Bước 3/12 — Encapsulation');
  assert.ok(nc.noiDung.length <= 6000, 'nội dung đã bị cắt');
  assert.equal('hack' in nc, false);
  assert.equal(batDuoc?.message, 'phần này mình chưa hiểu');
});

test('ngữ cảnh hỏng ⇒ bỏ qua, lượt chat VẪN chạy', async () => {
  const sse = await goi({ message: 'xin chào', nguCanhTrang: { tieuDe: 42 } });
  assert.match(sse, /"text":"ok"/);
  assert.ok(batDuoc);
  assert.equal(batDuoc.nguCanhTrang, undefined);
});

test('không gửi ngữ cảnh ⇒ y như cũ', async () => {
  await goi({ message: 'xin chào' });
  assert.equal(batDuoc?.nguCanhTrang, undefined);
});

test('phòng thi tính giờ ⇒ service không thấy nội dung đề', async () => {
  await goi({ message: 'câu này đáp án gì', nguCanhTrang: { loai: 'thi-that', chan: true, tieuDe: 'PRF192 FE', duongDan: '/exam/7', noiDung: 'Câu 3: …' } });
  const nc = batDuoc?.nguCanhTrang as Record<string, unknown>;
  assert.equal(nc.chan, true);
  assert.equal(nc.noiDung, undefined);
});
