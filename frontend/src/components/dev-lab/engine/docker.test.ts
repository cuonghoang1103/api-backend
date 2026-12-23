/** npx tsx --test frontend/src/components/dev-lab/engine/docker.test.ts */
import assert from 'node:assert/strict';
import test from 'node:test';
import { chayLenh, KICH_BAN, lenhDuoc, type Lenh, type MaAnh } from './docker';

const cuoi = (a: MaAnh, ...l: Lenh[]) => { const x = chayLenh(a, l); return x[x.length - 1]; };
test('create chưa có tiến trình; run = create + start; tiến trình chính xong thì container dừng', () => {
  const c = cuoi('api', 'create').c!; assert.deepEqual([c.tt, c.pid1], ['created', false]);
  assert.deepEqual(cuoi('api', 'run').c, cuoi('api', 'create', 'start').c);
  const j = cuoi('job', 'run').c!; assert.deepEqual([j.tt, j.ma, j.log], ['exited', 0, ['done']]);
});
test('stop: có bắt SIGTERM ⇒ 0; phớt lờ ⇒ chờ 10 giây rồi 137; kill ⇒ 137 ngay', () => {
  assert.equal(cuoi('api', 'run', 'stop').c!.ma, 0);
  assert.equal(cuoi('sleep', 'run', 'stop').c!.ma, 137); assert.ok(cuoi('sleep', 'run', 'stop').giay - cuoi('sleep', 'run').giay >= 10);
  assert.equal(cuoi('api', 'run', 'kill').c!.ma, 137);
});
test('restart giữ lớp ghi; rm mất lớp ghi, volume còn và gắn lại được', () => {
  assert.deepEqual(cuoi('api', 'run', 'write', 'restart').c!.ghi, ['/tmp/a.txt']);
  assert.deepEqual(cuoi('api', 'run', 'write', 'stop', 'start').c!.ghi, ['/tmp/a.txt']);
  const x = cuoi('api', 'run', 'write', 'rmf'); assert.equal(x.c, null); assert.deepEqual(x.vol, ['/data/b.txt']);
  const m = cuoi('api', 'run', 'write', 'rmf', 'run'); assert.deepEqual([m.c!.ghi, m.vol], [[], ['/data/b.txt']]);
});
test('rm khi đang chạy báo lỗi và không xoá; xoá xong thì không còn container', () => {
  const x = cuoi('api', 'run', 'rm'); assert.equal(x.loi, true); assert.equal(x.c!.tt, 'running'); assert.match(x.term[x.term.length - 1].chu, /container is running/);
  assert.equal(cuoi('api', 'run', 'stop', 'rm').c, null); assert.deepEqual(lenhDuoc(null), ['create', 'run']);
});
test('mọi dãy lệnh hợp lệ dài tới 4: bất biến luôn đúng', () => {
  let so = 0; const di = (a: MaAnh, l: Lenh[]) => {
    const c = cuoi(a, ...l).c; so++;
    if (c) { assert.equal(c.pid1, c.tt === 'running' || c.tt === 'paused', l.join()); assert.equal(c.ma === null, c.tt === 'created' || c.pid1, l.join()); }
    if (l.length < 4) for (const n of lenhDuoc(c)) di(a, [...l, n]);
  };
  for (const a of ['api', 'sleep', 'job'] as const) di(a, []); assert.ok(so > 200, String(so));
});
test('kịch bản mẫu: lệnh nào cũng dùng được ở đúng lúc của nó', () => {
  for (const [k, b] of Object.entries(KICH_BAN)) b.lenh.forEach((l, i) => assert.ok(lenhDuoc(cuoi(b.anh, ...b.lenh.slice(0, i)).c).includes(l), `${k}[${i}] ${l}`));
});
