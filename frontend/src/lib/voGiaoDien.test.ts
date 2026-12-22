/** Giao diện mới / cũ của khoá ngôn ngữ. Chạy từ gốc repo: npx tsx --test frontend/src/lib/voGiaoDien.test.ts */
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { MAC_DINH_KHOA, THUOC_TINH_CHO, bootScript, chonVo, datRieng, docRieng, macDinhTu } from './voGiaoDien';
import { docBaiLam, ghiBaiLam } from '../components/sach-hoc/nhoBaiLam';

class Kho { m = new Map<string, string>(); getItem(k: string) { return this.m.get(k) ?? null; } setItem(k: string, v: string) { this.m.set(k, String(v)); } removeItem(k: string) { this.m.delete(k); } }
let kho = new Kho();
beforeEach(() => { kho = new Kho(); (globalThis as { localStorage?: unknown }).localStorage = kho; });

test('thứ tự: URL → người học chọn → admin đặt → bản mới', () => {
  assert.equal(chonVo({ url: 'cu', rieng: 'moi', macDinh: 'moi' }), 'cu');
  assert.equal(chonVo({ rieng: 'moi', macDinh: 'cu' }), 'moi');
  assert.equal(chonVo({ macDinh: 'cu' }), 'cu');
  assert.equal(chonVo({}), 'moi');
});

test('giá trị lạ ở tầng nào thì bỏ qua tầng đó, không chặn tầng dưới', () => {
  assert.equal(chonVo({ url: 'xanh', rieng: 'CU', macDinh: 'cu' }), 'cu');
  assert.equal(chonVo({ url: null, rieng: 1, macDinh: {} }), 'moi');
  for (const d of [null, undefined, 'x', {}, { voKhoa: null }, { voKhoa: { nhat: 'v3' } }, { voKhoa: { anh: 'cu' } }]) assert.equal(macDinhTu(d, 'nhat'), 'moi');
  assert.equal(macDinhTu({ voKhoa: { nhat: 'cu' } }, 'nhat'), 'cu');
});

test('mặc định theo khoá: tiếng Nhật bản mới, tiếng Anh bản cũ cho tới khi duyệt; admin đặt thì theo admin', () => {
  for (const d of [null, {}, { voKhoa: {} }, { voKhoa: { anh: 'v3' } }]) assert.equal(macDinhTu(d, 'anh'), 'cu');
  assert.equal(macDinhTu({ voKhoa: { anh: 'moi' } }, 'anh'), 'moi');
  assert.equal(macDinhTu(null, 'nhat'), 'moi');
  assert.equal(chonVo({ url: 'moi', macDinh: macDinhTu(null, 'anh') }), 'moi', '?vo=moi xem được bản mới');
  // Mặc định ở trang và ở máy chủ phải khớp (đọc chữ, không import: backend kéo theo Prisma).
  const mayChu = readFileSync('src/services/giaoDien/giaoDienWeb.ts', 'utf8').match(/voKhoa: \{ ([^}]+) \}, capNhat/)![1];
  assert.equal(mayChu, Object.entries(MAC_DINH_KHOA).map(([k, v]) => `${k}: '${v}'`).join(', '));
});

test('đổi qua đổi lại không đụng tiến độ, lịch, điểm, đáp án đã nhớ', () => {
  const tienDo = JSON.stringify({ done: ['b0-hiragana', 'b1-tu-vung'], scores: { 'b1-np-trac-nghiem': 80 }, plan: { start: '2026-12-22', days: [2], time: '20:00' } });
  kho.setItem('dekiru-v1:state', tienDo);
  kho.setItem('dekiru-v1:dau-da-xem', '[1]');
  ghiBaiLam('dekiru-v1', 'b1-np-trac-nghiem', 'abc', { pick: { 0: 1, 3: 2 } });
  const truoc = new Map(kho.m);
  for (const v of ['cu', 'moi', 'cu'] as const) { datRieng('nhat', v); assert.equal(docRieng('nhat'), v); }
  kho.removeItem('ct-vo-nhat');
  assert.deepEqual(kho.m, truoc);
  assert.deepEqual(docBaiLam('dekiru-v1', 'b1-np-trac-nghiem', 'abc'), { pick: { 0: 1, 3: 2 } });
});

test('mỗi khoá nhớ riêng; trình duyệt chặn lưu trữ thì vẫn đổi được trong phiên', () => {
  datRieng('nhat', 'cu');
  assert.equal(docRieng('anh'), null);
  (globalThis as { localStorage?: unknown }).localStorage = { getItem() { throw new Error('chặn'); }, setItem() { throw new Error('chặn'); } };
  datRieng('trung', 'cu');
  assert.equal(docRieng('trung'), 'cu');
});

test('script chống nháy: chỉ che khi bản người học chọn khác bản máy chủ vẽ sẵn, luôn tự gỡ', () => {
  const chay = (search: string, luu: string | null, macDinh: 'moi' | 'cu') => {
    const co = new Set<string>(); let hen: (() => void) | null = null;
    vm.runInNewContext(bootScript('nhat', macDinh), {
      document: { documentElement: { setAttribute: (k: string) => co.add(k), removeAttribute: (k: string) => co.delete(k) } },
      location: { search }, localStorage: { getItem: () => luu }, setTimeout: (f: () => void) => { hen = f; },
    });
    const che = co.has(THUOC_TINH_CHO);
    (hen as (() => void) | null)?.();
    assert.equal(co.size, 0);
    return che;
  };
  assert.equal(chay('', null, 'moi'), false);
  assert.equal(chay('', 'moi', 'moi'), false);
  assert.equal(chay('', 'cu', 'moi'), true);
  assert.equal(chay('?bai=x&vo=cu', null, 'moi'), true);
  assert.equal(chay('?vo=moi', 'cu', 'moi'), false, 'URL thắng lựa chọn đã lưu');
  assert.equal(chay('', null, 'cu'), false);
  assert.equal(chay('?vo=cuuu', null, 'moi'), false);
});
