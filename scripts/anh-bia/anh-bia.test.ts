/** npx tsx --test scripts/anh-bia/anh-bia.test.ts */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { it } from 'node:test';
import { RONG_BIA, bienNho, maBia as maWeb, srcSetBia } from '../../frontend/src/lib/anhBiaNho';
// @ts-expect-error tệp .mjs không có kiểu
import { KHO, RONG, docThamSo, gomBia, lapViec, maBia, tenNho } from './keHoach.mjs';

const G = 'https://media.cuongthai.com/images/course-covers/'; const MAU = [`${G}react.png?v=1`, `${G}v2-2012/log-tu-a-den-z.png`, `${G}v3-2312/forward-deployed-engineer.png`, `${G}web-security.png?v=4`, `${G}a.b-c_d.webp`, `${G}../../bi-mat.png`, 'https://media.cuongthai.com/images/academy-covers/v3/PRN222.webp', 'https://i.ytimg.com/vi/x/hq.jpg', `${G}react.png?v=1&x=2`, '', null, undefined];
it('web và kịch bản đặt tên bản nhỏ giống hệt nhau', () => { assert.deepEqual([...RONG_BIA], RONG); for (const u of MAU) for (const r of RONG) { const k = tenNho(u, r); assert.equal(bienNho(u, r), k && `https://media.cuongthai.com/${k}`, String(u)); } });
it('chỉ nhận bìa khoá, không thoát khỏi thư mục riêng; đổi ?v= ra tên khác', () => {
  assert.equal(tenNho(`${G}react.png?v=1`, 480), 'images/bia-nho/v1/react-v1-480.webp'); assert.notEqual(tenNho(`${G}react.png?v=1`, 480), tenNho(`${G}react.png?v=2`, 480)); for (const u of MAU.slice(5)) assert.equal(tenNho(u, 480), null, String(u)); for (const u of MAU.slice(0, 5)) assert.ok(tenNho(u, 960).startsWith(KHO));
  assert.equal(srcSetBia(`${G}react.png?v=1`, new Set(['react-v1'])), 'https://media.cuongthai.com/images/bia-nho/v1/react-v1-480.webp 480w, https://media.cuongthai.com/images/bia-nho/v1/react-v1-960.webp 960w'); assert.equal(srcSetBia('https://i.ytimg.com/vi/x/hq.jpg'), null);
  assert.equal(srcSetBia(`${G}react.png?v=2`, new Set(['react-v1'])), null, 'bìa vừa thay thì dùng bìa gốc tới khi có bản nhỏ mới');
});
it('web chỉ xin bản nhỏ có trong danh sách đã kiểm: CDN nhớ 404 nên không được đoán', () => {
  for (const u of MAU) assert.equal(maWeb(u), maBia(u), String(u)); assert.equal(maBia(`${G}v2-2012/log-tu-a-den-z.png`), 'v2-2012/log-tu-a-den-z'); assert.equal(srcSetBia(`${G}react.png?v=1`, new Set()), null);
  const ds = JSON.parse(readFileSync(new URL('../../frontend/src/lib/anhBiaNho.co.json', import.meta.url), 'utf8')) as string[]; assert.ok(Array.isArray(ds)); for (const m of ds) assert.match(m, /^[\w./-]+$/); assert.equal(new Set(ds).size, ds.length);
});
it('tham số: bắt chọn đúng một chế độ, chữ lạ thì từ chối', () => { assert.equal(docThamSo(['--kho']).che, 'kho'); assert.equal(docThamSo(['--kiem']).che, 'kiem'); assert.equal(docThamSo(['--day', '--chi=react']).chi, 'react'); assert.equal(docThamSo(['--ra=/tmp/x']).che, 'ra'); for (const a of [[], ['--kho', '--day'], ['--day', '--ra=x'], ['--xoa'], ['--kho', '--goc=ftp://x']]) assert.throws(() => docThamSo(a)); });
it('gom bìa từ dữ liệu chương trình, bỏ trùng; bìa ngoài diện thì báo bỏ qua', () => { const d = { nam: [{ ky: [{ mon: [{ thumbnailUrl: MAU[0] }, { thumbnailUrl: MAU[0] }, { thumbnailUrl: null }] }] }], chuaXep: [{ thumbnailUrl: MAU[6] }] }; const x = lapViec(gomBia(d)); assert.equal(x.viec.length, 1); assert.deepEqual(x.bo, [MAU[6]]); assert.equal(x.viec[0].tep.length, 2); });
it('kịch bản chỉ thêm, không xoá, không ghi đè; web thiếu bản nhỏ thì lùi về bìa gốc', () => {
  const s = readFileSync(new URL('./tao-bia-nho.mjs', import.meta.url), 'utf8'); assert.doesNotMatch(s, /delete|DeleteObject/i); assert.ok(s.indexOf('objectExists(t.key)) { coSan') < s.indexOf('putObject(t.key') && s.includes('objectExists(t.key)) { coSan')); assert.match(s, /startsWith\(KHO\)/);
  const w = readFileSync(new URL('../../frontend/src/components/common/AnhBiaNho.tsx', import.meta.url), 'utf8'); assert.match(w, /onError=\{hong\}/); assert.match(w, /thieu\.add\(src\); setLuiVe\(src\)/); assert.match(w, /src=\{src\}/);
});
