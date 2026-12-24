/** npx tsx --test frontend/src/lib/chuDeMua/leHoi.test.ts */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { CAC_DAT_LE, CAC_LUA_CHON, DA_CO_CANH, TEN_LUA_CHON, doCuaRobot, giaiLe, laLe, leTheoNgay, ngayTet, ngayTrungThu, raLuaChon, tuLuaChon } from './leHoi';

const md = (d: Date) => `${d.getMonth() + 1}/${d.getDate()}`;
const le = (y: number, m: number, d: number) => leTheoNgay(new Date(y, m - 1, d), true);

describe('âm lịch Việt Nam', () => {
  // 2030: sóc lúc 23 giờ 07 ngày 2/2 giờ Việt Nam (đã sang 3/2 ở Bắc Kinh) nên Tết Việt Nam là 2/2; 2034: sóc 23 giờ 14 ngày 12/9 nên rằm là 26/9.
  it('mùng 1 Tết 2026–2040', () => assert.deepEqual(Array.from({ length: 15 }, (_, i) => md(ngayTet(2026 + i))), ['2/17', '2/6', '1/26', '2/13', '2/2', '1/23', '2/11', '1/31', '2/19', '2/8', '1/28', '2/15', '2/4', '1/24', '2/12']));
  it('các năm lệch lịch Trung Quốc: 1985 là 21/1, 2007 là 17/2, 1968 là 29/1', () => assert.deepEqual([1985, 2007, 1968].map((y) => md(ngayTet(y))), ['1/21', '2/17', '1/29']));
  it('rằm tháng Tám 2024–2035', () => assert.deepEqual(Array.from({ length: 12 }, (_, i) => md(ngayTrungThu(2024 + i))), ['9/17', '10/6', '9/25', '9/15', '10/3', '9/22', '9/12', '10/1', '9/19', '9/8', '9/26', '9/16']));
});

describe('lịch lễ tự động', () => {
  it('2027–2035: ngày Tết và đêm rằm luôn bật đúng lễ, hai tuần sau thì hết', () => {
    for (let y = 2027; y <= 2035; y++) {
      for (const k of [-7, 0, 6]) { const d = ngayTet(y); d.setDate(d.getDate() + k); assert.equal(leTheoNgay(d, true), 'tet', `${y} ${k}`); }
      const s = ngayTet(y); s.setDate(s.getDate() + 7); assert.notEqual(leTheoNgay(s, true), 'tet'); assert.equal(leTheoNgay(ngayTrungThu(y), true), 'trungThu', `${y}`);
    }
  });
  it('lễ dương lịch; trùng Tết thì Tết thắng', () => {
    assert.deepEqual([le(2027, 4, 30), le(2027, 9, 2), le(2028, 2, 14), le(2027, 3, 8), le(2027, 10, 20), le(2027, 10, 31), le(2027, 11, 1), le(2027, 11, 3), le(2027, 12, 24), le(2028, 1, 1)], ['quocLe', 'quocLe', 'valentine', 'phuNu', 'phuNu', 'halloween', null, 'sinhNhat', 'noel', 'namMoi']);
    assert.equal(le(2029, 2, 14), 'tet'); // mùng 2
  });
  it('lễ tự bật nào cũng có trong bảng chọn thì không tự bật và không có trong bảng chọn', () => {
    for (let d = new Date(2027, 0, 1); d.getFullYear() < 2028; d.setDate(d.getDate() + 1)) { const l = giaiLe('tuDong', d); if (l) assert.ok(DA_CO_CANH.has(l), l); }
    for (const l of CAC_LUA_CHON) if (l !== 'tat' && l !== 'tuDong') assert.ok(DA_CO_CANH.has(l));
  });
});

describe('lựa chọn của người dùng', () => {
  it('đi và về đúng một lựa chọn; đủ tên hai thứ tiếng', () => { for (const l of CAC_LUA_CHON) { const { chuDe, le: d } = tuLuaChon(l); assert.equal(raLuaChon(chuDe, d), l); for (const x of [TEN_LUA_CHON[l].ten, TEN_LUA_CHON[l].moTa]) assert.ok(x.vi && x.en); } });
  it('đồ của robot: đông thường vẫn mũ Noel, quốc lễ cầm cờ, tắt thì không mang gì', () => assert.deepEqual([doCuaRobot('dong', null), doCuaRobot('thu', null), doCuaRobot('xuan', 'tet'), doCuaRobot('ha', 'quocLe'), doCuaRobot(null, 'noel')], ['noel', 'thu', 'tet', 'quocLe', null]));
  it('máy chủ nhận đúng danh sách lễ của web', () => {
    const s = readFileSync(fileURLToPath(new URL('../../../../src/services/giaoDien/giaoDienWeb.ts', import.meta.url)), 'utf8'), m = /LE_HOP_LE = \[([^\]]+)\]/.exec(s); assert.ok(m);
    assert.deepEqual([...m[1].matchAll(/'(\w+)'/g)].map((x) => x[1]).sort(), [...CAC_DAT_LE].sort());
  });
});
