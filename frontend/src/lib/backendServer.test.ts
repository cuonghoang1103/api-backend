import assert from 'node:assert/strict';
import { test } from 'node:test';
import { headerIpKhach } from './backendServer';

const yc = (h: Record<string, string>) => ({ headers: new Headers(h) });

test('headerIpKhach: chỉ tin X-Real-IP (nginx ghi đè), bỏ qua X-Forwarded-For do khách gửi', () => {
  assert.deepEqual(headerIpKhach(yc({ 'x-real-ip': '9.9.9.9', 'x-forwarded-for': '1.1.1.1, 9.9.9.9' })), { 'X-Forwarded-For': '9.9.9.9' });
  assert.deepEqual(headerIpKhach(yc({ 'x-forwarded-for': '1.1.1.1' })), {});
  assert.deepEqual(headerIpKhach(yc({ 'x-real-ip': '9.9.9.9, 1.1.1.1' })), {});
  assert.deepEqual(headerIpKhach(yc({ 'x-real-ip': '2001:db8::1' })), { 'X-Forwarded-For': '2001:db8::1' });
});
