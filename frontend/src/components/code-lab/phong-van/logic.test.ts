/**
 *   npx tsx --test frontend/src/components/code-lab/phong-van/logic.test.ts
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { PvCuaToi, PvDe, PvGoi } from '@/types/code-lab';
import { LOC_RONG, chonNgauNhien, locDe, loTrinh, luoiLich, sapXep, tachTenDang, tenDangNgan, thongKe } from './logic';
import { datNgonDich } from '../../../lib/dich';

datNgonDich('vi'); // mặc định là tiếng Anh

const de = (id: number, moduleId: number, difficulty: PvDe['difficulty'], title: string, extra: Partial<PvDe> = {}): PvDe => ({
  id, slug: `d${id}`, title, trackSlug: 'dsa-interview-practice', moduleId, difficulty, minutes: 10 + id, points: 10, kind: 'practice',
  graded: true, solveCount: 0, acceptance: null, submissions: 0, ...extra,
});
const problems: PvDe[] = [
  de(1, 10, 'EASY', 'Lab check-in', { acceptance: 50 }),
  de(2, 10, 'MEDIUM', 'Voucher pairs', { acceptance: 20 }),
  de(3, 20, 'HARD', 'Đếm cặp phòng lab'),
  de(4, 30, 'EASY', 'Stack undo', { acceptance: 90 }),
];
const patterns: PvGoi['patterns'] = [
  { id: 10, trackSlug: 'dsa-interview-practice', slug: 'a', name: '1.1 Hash map & set: trade memory', sortOrder: 0 },
  { id: 20, trackSlug: 'dsa-interview-practice', slug: 'b', name: '1.2 Prefix sums', sortOrder: 1 },
  { id: 30, trackSlug: 'dsa-interview-practice', slug: 'c', name: '3.1 Stack: matching', sortOrder: 2 },
  { id: 40, trackSlug: 'dsa-interview-practice', slug: 'd', name: '4.1 Không có đề', sortOrder: 3 },
];
const me: PvCuaToi = {
  status: { 1: { s: 'SOLVED', n: 2, solvedAt: null }, 2: { s: 'IN_PROGRESS', n: 3, solvedAt: null } },
  streak: { hienTai: 1, daiNhat: 1, homNayXong: true }, hoatDong: {}, tuNgay: '2026-09-21', tongNop: 5,
};

describe('tên dạng', () => {
  it('tách số chương + bỏ emoji đầu', () => {
    assert.deepEqual(tachTenDang('10.3 ⭐ CS.3 Dynamic programming I'), { so: 10, ma: '10.3', ten: 'CS.3 Dynamic programming I' });
    assert.equal(tachTenDang('Không số').so, null);
    assert.equal(tenDangNgan('2.1 Two pointers: one pass'), 'Two pointers');
  });
});

describe('locDe', () => {
  it('tìm không dấu, lọc độ khó, trạng thái', () => {
    assert.deepEqual(locDe(problems, { ...LOC_RONG, q: 'dem cap' }, me).map((p) => p.id), [3]);
    assert.deepEqual(locDe(problems, { ...LOC_RONG, doKho: 'EASY' }, me).map((p) => p.id), [1, 4]);
    assert.deepEqual(locDe(problems, { ...LOC_RONG, trangThai: 'TODO' }, me).map((p) => p.id), [3, 4]);
    assert.deepEqual(locDe(problems, { ...LOC_RONG, dang: 10 }, me).map((p) => p.id), [1, 2]);
  });
});

describe('sapXep', () => {
  const goc = new Map(problems.map((p, i) => [p.id, i]));
  it('tỉ lệ đạt: null luôn cuối, cả hai chiều', () => {
    assert.deepEqual(sapXep(problems, 'tiLe', 'tang', goc).map((p) => p.id), [2, 1, 4, 3]);
    assert.deepEqual(sapXep(problems, 'tiLe', 'giam', goc).map((p) => p.id), [4, 1, 2, 3]);
  });
  it('độ khó giảm dần, hoà giữ thứ tự gốc', () => {
    assert.deepEqual(sapXep(problems, 'doKho', 'giam', goc).map((p) => p.id), [3, 2, 1, 4]);
  });
});

describe('chonNgauNhien', () => {
  it('ưu tiên đề chưa đạt', () => {
    for (const r of [0, 0.5, 0.99]) assert.notEqual(chonNgauNhien(problems, me, () => r)!.id, 1);
    assert.equal(chonNgauNhien([], me), null);
  });
});

describe('loTrinh + thongKe', () => {
  const goi = { patterns, problems, me };
  it('gom theo chương, bỏ dạng không có đề', () => {
    const ch = loTrinh(goi, 'dsa-interview-practice');
    assert.deepEqual(ch.map((c) => [c.so, c.ten, c.dangs.length, c.dat, c.tong]), [[1, 'Mảng & băm', 2, 1, 3], [3, 'Stack, queue & danh sách liên kết', 1, 0, 1]]);
  });
  it('thống kê theo độ khó, mạnh/yếu', () => {
    const t = thongKe(goi, 'dsa-interview-practice');
    assert.deepEqual(t.theoDoKho.map((x) => [x.doKho, x.dat, x.tong]), [['EASY', 1, 2], ['MEDIUM', 0, 1], ['HARD', 0, 1]]);
    assert.equal(t.manh[0].id, 10);
    assert.deepEqual(t.yeu.map((d) => d.id), [20, 30]);
  });
});

describe('luoiLich', () => {
  it('12 tuần trọn + tuần hiện tại, ô tương lai đánh dấu', () => {
    const l = luoiLich('2026-09-21', '2026-12-09', { '2026-12-08': { nop: 4, dat: 1 } });
    assert.equal(l.length, 12);
    assert.ok(l.every((c) => c.length === 7));
    const cuoi = l[11];
    assert.equal(cuoi[1].ngay, '2026-12-08');
    assert.equal(cuoi[1].muc, 3);
    assert.equal(cuoi[2].tuongLai, false);
    assert.equal(cuoi[3].tuongLai, true);
  });
});
