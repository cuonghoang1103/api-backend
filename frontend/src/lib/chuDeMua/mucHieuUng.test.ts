/** npx tsx --test frontend/src/lib/chuDeMua/mucHieuUng.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { LOP_ROI, soBong } from '../../components/chuDeMua/v2/tuyetRoi';
import { chamNut, trangThaiNut, type LucNut } from './mucHieuUng';

const L = (o: Partial<LucNut> = {}): LucNut => ({ muc: 'day', mucMay: 'du', daChon: false, tatChuDe: false, ...o });
it('nút: chưa chọn gì là đang bật; tắt ở mức hay ở bảng chủ đề đều là tắt', () => { assert.equal(trangThaiNut(L()), 'bat'); assert.equal(trangThaiNut(L({ muc: 'tat' })), 'tat'); assert.equal(trangThaiNut(L({ tatChuDe: true })), 'tat'); assert.equal(trangThaiNut(L({ muc: 'tat', mucMay: 'nhe' })), 'tat'); });
it('web tự hạ thì mời bật đủ; người dùng tự chọn Nhẹ thì không mời', () => { assert.equal(trangThaiNut(L({ mucMay: 'nhe' })), 'nheTuDong'); assert.equal(trangThaiNut(L({ muc: 'nhe', mucMay: 'nhe', daChon: true })), 'bat'); });
it('một chạm: bật thì tắt, tắt thì về đúng mức cũ, bị hạ thì bật đủ', () => { assert.equal(chamNut('bat', 'day'), 'tat'); assert.equal(chamNut('tat', 'day'), 'day'); assert.equal(chamNut('tat', 'nhe'), 'nhe'); assert.equal(chamNut('nheTuDong', 'day'), 'day'); });
it('không quá 50 bông mỗi màn, điện thoại ít hơn; canvas rơi không quá 1×', () => { assert.ok(soBong(1440, 0) + soBong(1440, 1) <= 50); assert.ok(soBong(1920, 0) + soBong(1920, 1) <= 50); assert.ok(soBong(390, 0) + soBong(390, 1) <= 20); for (const l of LOP_ROI) assert.ok(l.ti <= 1); });
