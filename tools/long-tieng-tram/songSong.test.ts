/**
 * Trạm 1.4 (17/12/2026) — làm SONG SONG nhiều việc: mỗi việc một Ctx (AsyncLocalStorage), bước GPU qua cổng LT_GPU_SONG_SONG.
 * Không gọi web thật / GPU: máy chủ HTTP giả trả 200 cho mọi lời gọi tiến độ; gọi thẳng các hàm qua `_chiDeThu`.
 * (Vòng chính thật với web giả phát 2 việc đã chạy tay trên máy nhà 17/12: việc 2 tải video TRƯỚC khi việc 1 xong 2,2 s.)
 */
import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';

const daNhan: string[] = [];
const sv = http.createServer((q, r) => {
  let b = '';
  q.on('data', (c) => { b += c; });
  q.on('end', () => { daNhan.push(`${q.url} ${b}`); r.writeHead(200, { 'content-type': 'application/json' }); r.end('{"data":{}}'); });
});
await new Promise<void>((ok) => sv.listen(0, '127.0.0.1', ok));
process.env.LT_API = `http://127.0.0.1:${(sv.address() as { port: number }).port}/api/v1`;
process.env.LT_TOKEN = 'thu';
process.env.LT_LAM = '/tmp/lt-song-song-thu';
const { _chiDeThu: t } = await import('./tram.mts');
const ngu = (ms: number) => new Promise((r) => setTimeout(r, ms));
const lamCtx = (id: string) => ({ id, trangThai: 'lam' as const, buoc: 'đầu', phanTram: 40, huy: false, con: new Set<never>() });
let dang = 0, max = 0;
const buocGpu = (ms: number) => async () => { dang++; max = Math.max(max, dang); await ngu(ms); dang--; return 1; };

test.after(() => { sv.close(); });

test('mỗi việc một Ctx: tiến độ của hai việc chạy chồng gửi đúng việc', async () => {
  const A = lamCtx('A'), B = lamCtx('B');
  await Promise.all([
    t.viecHien.run(A, async () => { await ngu(30); await t.baoTienDo('lam', 'A bước 1', 41); assert.equal(t.layCtx()?.id, 'A'); }),
    t.viecHien.run(B, async () => { await t.baoTienDo('lam', 'B bước 1', 12); await ngu(60); assert.equal(t.layCtx()?.id, 'B'); }),
  ]);
  assert.equal(A.buoc, 'A bước 1');
  assert.equal(B.buoc, 'B bước 1');
  assert.ok(daNhan.some((x) => x.includes('/A/tien-do') && x.includes('A bước 1')));
  assert.ok(daNhan.some((x) => x.includes('/B/tien-do') && x.includes('B bước 1')));
});

test('cổng GPU (mặc định 1): không bao giờ hai bước GPU cùng lúc; việc chờ báo "Chờ máy GPU" rồi trả lại bước cũ', async () => {
  max = 0;
  const C = lamCtx('C'), D = lamCtx('D');
  let thayCho = '';
  await Promise.all([
    t.viecHien.run(C, () => t.quaCongGpu('đọc', buocGpu(2500))),
    t.viecHien.run(D, async () => { await ngu(100); const p = t.quaCongGpu('tách + nghe', buocGpu(100)); await ngu(200); thayCho = D.buoc; return p; }),
  ]);
  assert.equal(max, 1);
  assert.match(thayCho, /Chờ máy GPU/);
  assert.equal(D.buoc, 'đầu');
});

test('huỷ trên web khi đang chờ cổng GPU ⇒ Huy, cổng nhả đúng', async () => {
  const E = lamCtx('E'), F = lamCtx('F');
  const pE = t.viecHien.run(E, () => t.quaCongGpu('đọc', buocGpu(3000)));
  const pF = t.viecHien.run(F, async () => { await ngu(100); return t.quaCongGpu('đọc', buocGpu(10)); });
  await ngu(600);
  F.huy = true;
  await assert.rejects(pF, (e: unknown) => e instanceof t.Huy);
  await pE;
  let vao = false;
  await t.viecHien.run(lamCtx('G'), () => t.quaCongGpu('x', async () => { vao = true; }));
  assert.ok(vao);
});

test('phần không-GPU của việc sau chạy CHỒNG lên bước GPU của việc trước', async () => {
  const t0 = Date.now();
  await Promise.all([
    t.viecHien.run(lamCtx('H'), async () => { await t.quaCongGpu('đọc', buocGpu(1500)); }),
    t.viecHien.run(lamCtx('I'), async () => { await ngu(1500); await t.quaCongGpu('đọc', buocGpu(1500)); }),
  ]);
  const tg = Date.now() - t0;
  assert.ok(tg < 3300, `tổng ${tg} ms (tuần tự 4500 ms)`);
});
