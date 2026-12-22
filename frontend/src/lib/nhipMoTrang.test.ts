/** Mở trang không gọi trùng (WEB-41): `npx tsx --test frontend/src/lib/nhipMoTrang.test.ts` */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { phaiDayCaiDat, viecKhiNoi } from './nhipMoTrang';

const FE = path.resolve(__dirname, '../..');
// Job kiểm backend không cài thư viện của frontend ⇒ bỏ qua phần chạy store thật.
const thieu = fs.existsSync(path.join(FE, 'node_modules/zustand')) ? false : 'chưa cài frontend/node_modules';
test('mở một trang: mỗi đường đúng một lượt; nối lại thì tải lại; đổi tài khoản không dùng bản nhớ cũ', { skip: thieu }, () => {
  const ra = execFileSync(process.execPath, ['--import', 'tsx', path.join(__dirname, 'moTrang.harness.ts')], { cwd: path.resolve(FE, '..'), encoding: 'utf8', env: { ...process.env, TSX_TSCONFIG_PATH: path.join(FE, 'tsconfig.json'), NODE_TEST_CONTEXT: '' } });
  const kq = JSON.parse(/^KQ (.*)$/m.exec(ra)![1]) as { moTrang: Record<string, number>; noiLai: Record<string, number>; taiKhoan: string[]; kenh: { minh: number; tabKhac: number } };
  for (const d of ['GET /users/me/preferences', 'GET /messages/unread-count', 'GET /messages/online', 'GET /messages/threads', 'GET /work/projects/7/edit-lock']) assert.equal(kq.moTrang[d], 1, `${d}: ${JSON.stringify(kq.moTrang)}`);
  assert.equal(kq.moTrang['PATCH /users/me/preferences'], undefined, 'hai mốc bằng nhau thì không đẩy lại cài đặt');
  for (const d of ['GET /messages/unread-count', 'GET /messages/online', 'GET /messages/threads']) assert.equal(kq.noiLai[d], 1, `nối lại: ${d}`);
  assert.deepEqual(kq.taiKhoan, ['mot', 'hai']);
  assert.deepEqual(kq.kenh, { minh: 0, tabKhac: 1 });
});

test('việc khi socket nối; khi nào đẩy cài đặt', () => {
  const v = (daTungNoi: boolean, daDut: boolean, napDauLuc: number) => viecKhiNoi({ daTungNoi, daDut, napDauLuc, bayGio: 1_000_000 });
  assert.equal(v(false, false, 0), 'KHONG');
  assert.equal(v(true, false, 0), 'KHONG'); // lượt báo thứ hai của lần nối đầu
  assert.equal(v(true, false, 999_000), 'KHONG');
  assert.equal(v(true, true, 999_000), 'BAT_KIP');
  assert.equal(v(false, false, 900_000), 'BAT_KIP'); // REST tải xong lâu rồi socket mới nối được
  assert.deepEqual([phaiDayCaiDat('2026-01-02', '2026-01-02'), phaiDayCaiDat('2026-01-03', '2026-01-02'), phaiDayCaiDat('2026-01-01', '2026-01-02'), phaiDayCaiDat('2026-01-01', null), phaiDayCaiDat(null, null)], [false, true, false, true, false]);
});
