/** npx tsx --test frontend/src/lib/chuDeMua/mucHieuUng.test.ts */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { it } from 'node:test';
import { LOP_ROI, soBong } from '../../components/chuDeMua/v2/tuyetRoi';
import { bacBanDau, giuaDay, haBac } from './mucHieuUng';

it('khung hình càng dài càng hạ nhiều bậc; màn 60 và 120 Hz chạy tốt thì giữ nguyên', () => { assert.deepEqual([8.3, 16.7, 22, 30, 45, 90].map(haBac), [0, 0, 0, 1, 2, 3]); assert.equal(giuaDay([5, 100, 16, 17, 16]), 16); });
it('bậc ban đầu theo máy, lựa chọn của người dùng và lần đo trước', () => { assert.equal(bacBanDau(10, 8, 'day', null), 0); assert.equal(bacBanDau(10, 8, 'nhe', null), 1); assert.equal(bacBanDau(4, 8, 'day', null), 1); assert.equal(bacBanDau(2, 2, 'day', null), 2); assert.equal(bacBanDau(10, 8, 'day', '2'), 2); assert.equal(bacBanDau(10, 8, 'day', 'rác'), 0); assert.equal(bacBanDau(undefined, undefined, 'day', null), 0); });
it('không quá 50 bông mỗi màn, điện thoại ít hơn; canvas tuyết 1×, hoa lá tối đa 1,5× và máy yếu về 1×', () => { assert.ok(soBong(1440, 0) + soBong(1440, 1) <= 50); assert.ok(soBong(1920, 0) + soBong(1920, 1) <= 50); assert.ok(soBong(390, 0) + soBong(390, 1) <= 20); assert.equal(LOP_ROI.length, 2); const g = readFileSync(fileURLToPath(new URL('../../components/chuDeMua/v2/', import.meta.url)) + 'RoiBay.tsx', 'utf8'); assert.match(g, /it \? 1 : Math\.min\(1\.5, window\.devicePixelRatio/); assert.match(g, /i < 1 && cham === 1; i\+\+/); });
