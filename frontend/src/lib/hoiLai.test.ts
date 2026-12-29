import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hoiLai } from './hoiLai';

const loi = (status?: number) => Object.assign(new Error('x'), status ? { response: { status } } : {});

test('máy chủ thay bản vài giây (502, 503, mất mạng) thì hỏi lại tới khi có', async () => {
  const gap = [loi(502), loi(503), loi()];
  let n = 0;
  assert.equal(await hoiLai(async () => { n += 1; const e = gap.shift(); if (e) throw e; return 'có'; }, [0, 0, 0]), 'có');
  assert.equal(n, 4);
});

test('hỏng mãi thì báo lỗi, không hỏi vô tận', async () => {
  let n = 0;
  await assert.rejects(hoiLai(async () => { n += 1; throw loi(502); }, [0, 0]));
  assert.equal(n, 3);
});

test('lỗi 401, 404, 429 thì thôi ngay, không dội thêm lượt gọi', async () => {
  for (const ma of [401, 404, 429]) {
    let n = 0;
    await assert.rejects(hoiLai(async () => { n += 1; throw loi(ma); }, [0, 0]));
    assert.equal(n, 1, String(ma));
  }
});
