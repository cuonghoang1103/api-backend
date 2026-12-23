/** Môn/bài Code Lab có tồn tại không: chỉ 404 đúng nghĩa mới là "không có" (24/12/2026). */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { TRANG_TINH_CODELAB, diaChiCodeLab, ipChuyenTiep, kiemCodeLab } from './codelabTonTai';

const G = 'http://x';
const tra = (ma: number, than: unknown = {}) => (async () => new Response(JSON.stringify(than), { status: ma })) as unknown as typeof fetch;
const meta = (mon: string) => ({ success: true, data: { title: 'A', track: { slug: mon } } });

test('nhận đúng địa chỉ môn và bài; trang tĩnh, đường sâu hơn, mã hỏng ⇒ null', () => {
  assert.deepEqual(diaChiCodeLab('/code-lab/python'), { mon: 'python', bai: null });
  assert.deepEqual(diaChiCodeLab('/code-lab/c/anagram/'), { mon: 'c', bai: 'anagram' });
  for (const p of ['/code-lab', '/code-lab/', '/code-lab/search', '/code-lab/phong-lab/5', '/code-lab/su-co/9', '/code-lab/a/b/opengraph-image', '/code-lab/%E0%A4%A', '/courses/python']) assert.equal(diaChiCodeLab(p), null, p);
});

test('danh sách trang tĩnh khớp thư mục app/code-lab (thêm trang mà quên thì khách nhận 404)', () => {
  const d = path.join(path.dirname(fileURLToPath(import.meta.url)), '../app/code-lab');
  const thuMuc = fs.readdirSync(d, { withFileTypes: true }).filter((x) => x.isDirectory() && !/^[[(_@]/.test(x.name)).map((x) => x.name);
  assert.deepEqual(thuMuc.sort(), [...TRANG_TINH_CODELAB].sort());
});

test('404 ⇒ không có; 5xx, 429, mất mạng, trả lời lạ ⇒ không rõ (không bao giờ thành 404)', async () => {
  for (const c of [{ mon: 'm1', bai: null }, { mon: 'm1', bai: 'b1' }]) {
    assert.deepEqual(await kiemCodeLab(c, G, {}, tra(404)), { trangThai: 'khong-co' });
    for (const ma of [429, 500, 502, 503, 504]) assert.deepEqual(await kiemCodeLab(c, G, {}, tra(ma)), { trangThai: 'khong-ro' }, String(ma));
    assert.deepEqual(await kiemCodeLab(c, G, {}, (async () => { throw new Error('ECONNREFUSED'); }) as unknown as typeof fetch), { trangThai: 'khong-ro' });
  }
  assert.deepEqual(await kiemCodeLab({ mon: 'm1', bai: 'b1' }, G, {}, tra(200, { success: true })), { trangThai: 'khong-ro' });
  assert.deepEqual(await kiemCodeLab({ mon: 'm1', bai: 'b1' }, G, {}, (async () => new Response('<html>', { status: 200 })) as unknown as typeof fetch), { trangThai: 'khong-ro' });
});

test('lỗi tạm và 404 không bị nhớ; "có" nhớ 5 phút', async () => {
  const c = { mon: 'm2', bai: 'b2' };
  assert.equal((await kiemCodeLab(c, G, {}, tra(503), 0)).trangThai, 'khong-ro');
  assert.equal((await kiemCodeLab(c, G, {}, tra(404), 1)).trangThai, 'khong-co');
  assert.equal((await kiemCodeLab(c, G, {}, tra(200, meta('m2')), 2)).trangThai, 'co');
  assert.equal((await kiemCodeLab(c, G, {}, tra(503), 60_000)).trangThai, 'co');
  assert.equal((await kiemCodeLab(c, G, {}, tra(404), 6 * 60_000)).trangThai, 'khong-co');
});

test('bài có thật mà sai môn ⇒ chỉ ra môn đúng, kể cả khi lấy từ bộ nhớ', async () => {
  assert.deepEqual(await kiemCodeLab({ mon: 'sai', bai: 'b3' }, G, {}, tra(200, meta('dung')), 0), { trangThai: 'co', monDung: 'dung' });
  assert.deepEqual(await kiemCodeLab({ mon: 'sai', bai: 'b3' }, G, {}, tra(503), 1), { trangThai: 'co', monDung: 'dung' });
  assert.deepEqual(await kiemCodeLab({ mon: 'dung', bai: 'b3' }, G, {}, tra(503), 1), { trangThai: 'co' });
});

test('gọi đúng API công khai: /meta (không đếm lượt xem), không cookie, có IP khách', async () => {
  const thay: Array<[string, unknown]> = [];
  const goi = (async (u: string, o: RequestInit) => { thay.push([u, o.headers]); return new Response('{}', { status: 404 }); }) as unknown as typeof fetch;
  const ip = ipChuyenTiep(new Headers({ 'x-real-ip': '1.2.3.4', cookie: 'a=b' }));
  await kiemCodeLab({ mon: 'c', bai: 'x y' }, G, ip, goi);
  await kiemCodeLab({ mon: 'c', bai: null }, G, ip, goi);
  assert.deepEqual(thay, [
    [`${G}/api/v1/code-lab/exercises/x%20y/meta`, { accept: 'application/json', 'x-forwarded-for': '1.2.3.4' }],
    [`${G}/api/v1/code-lab/tracks/c`, { accept: 'application/json', 'x-forwarded-for': '1.2.3.4' }],
  ]);
  assert.deepEqual(ipChuyenTiep(new Headers({ 'x-real-ip': 'x, evil' })), {});
});
