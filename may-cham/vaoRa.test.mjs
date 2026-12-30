/**
 * node --test may-cham/vaoRa.test.mjs : phần thuần của kiểu "nhiều tệp, đọc bàn phím, so chữ in ra". Môi trường chạy là giả, không cần java hay docker.
 * Chạy java thật trên cả bộ đề: node scripts/kiem-java-vao-ra.mjs
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { chamVaoRa, giongNhau, kiemYeuCau } from './vaoRa.mjs';

const YC = (them = {}) => ({ ngon: 'java-vao-ra', main: 'Main', tep: { 'src/Main.java': 'class Main {}' }, kiem: [{ i: 0, vao: '1\n', ra: 'a\nb\n' }, { i: 1, an: true, vao: '2\n', ra: 'x\n' }], ...them });
const chayRa = (out, them = {}) => ({ ma: 0, out, err: '', quaGio: false, tranOut: false, ms: 120, ...them });
/** `ds`: kết quả từng ca theo thứ tự. */
const may = (ds, bd = { ma: 0, out: '', err: '' }) => { const goi = []; return { goi, bienDich: async (x) => { goi.push(['bd', x]); return bd; }, chayCa: async (x) => { goi.push(['ca', x]); const r = ds.shift(); if (!r) throw new Error('chạy thừa'); return r; } }; };

describe('kiểm yêu cầu', () => {
  it('chỉ nhận .java dưới src/, không thoát thư mục, có trần số tệp và dung lượng', () => {
    assert.equal(kiemYeuCau(YC()), null); assert.equal(kiemYeuCau(YC({ tep: { 'src/bank/Account.java': 'x' } })), null);
    for (const ten of ['src/../a.java', '../src/A.java', '/etc/A.java', 'src//A.java', 'src/A.sh', 'src/A.java\n', 'src/a b.java', 'src/A.java/../../x.java', 'Main.java', 'src/-J.java', 'src/.A.java', 'src\\A.java', 'cham/Kiem.java', `src/${'a/'.repeat(9)}A.java`]) assert.match(kiemYeuCau(YC({ tep: { [ten]: 'x' } })) ?? '', /tên tệp/, ten);
    assert.match(kiemYeuCau(YC({ tep: { 'src/A.java': 'x', 'src/a.java': 'y' } })), /trùng tên/); assert.match(kiemYeuCau(YC({ tep: Object.fromEntries(Array.from({ length: 81 }, (_, i) => [`src/A${i}.java`, 'x'])) })), /quá 80/);
    assert.match(kiemYeuCau(YC({ tep: { 'src/A.java': 'x'.repeat(100 * 1024 + 1) } })), /quá lớn/); assert.match(kiemYeuCau(YC({ tep: { 'src/A.java': 'x'.repeat(90_000), 'src/B.java': 'x'.repeat(90_000), 'src/C.java': 'x'.repeat(90_000) } })), /quá lớn/); assert.match(kiemYeuCau(YC({ tep: {} })), /thiếu code/);
  });
  it('main, release, tệp dữ liệu, ca: sai dạng thì từ chối', () => {
    for (const main of ['Main; rm', '-version', '', 'a..B', null]) assert.match(kiemYeuCau(YC({ main })), /main/, String(main)); assert.match(kiemYeuCau(YC({ release: 7 })), /release/);
    assert.match(kiemYeuCau(YC({ chung: { f: { '../x.txt': 'a' } } })), /dữ liệu/); assert.equal(kiemYeuCau(YC({ chung: { f: { 'data/x.txt': 'a' } }, kiem: [{ i: 0, vao: '', ra: 'a', tep: 'f' }] })), null);
    assert.match(kiemYeuCau(YC({ kiem: [{ i: 0, vao: '', ra: 'a', tep: 'khac' }] })), /tệp không có/); assert.match(kiemYeuCau(YC({ kiem: [] })), /kiem/); assert.match(kiemYeuCau(YC({ kiem: [{ i: 0, vao: 1, ra: '' }] })), /ca sai/);
  });
});

describe('so chữ in ra', () => {
  it('bỏ khoảng trắng cuối dòng, xuống dòng Windows, dòng trống cuối; còn lại phải đúng từng chữ', () => {
    assert.ok(giongNhau('a\nb\n', 'a  \r\nb\t\r\n\r\n')); for (const s of ['a\nB\n', 'a\n b\n', 'a\n\nb\n', 'a\n', 'a\nb\nc\n', '\na\nb\n', '']) assert.ok(!giongNhau('a\nb\n', s), JSON.stringify(s));
  });
});

describe('chấm', () => {
  it('đạt và trượt; kiểm ẩn không trả chữ in ra; chữ mong đợi không bao giờ tới chỗ chạy', async () => {
    const mt = may([chayRa('a\nb\n'), chayRa('y\n')]); const r = await chamVaoRa(YC({ cham: { 'cham/Kiem.java': 'class Kiem {}' } }), mt);
    assert.deepEqual(r.ketQua, [{ i: 0, dat: true, ms: 120, thay: 'a\nb\n' }, { i: 1, dat: false, ms: 120 }]); assert.deepEqual(Object.keys(mt.goi[0][1].tep), ['src/Main.java', 'cham/Kiem.java']);
    for (const [, x] of mt.goi.slice(1)) { assert.deepEqual(Object.keys(x).sort(), ['giay', 'main', 'tep', 'vao']); }
  });
  it('sập, in quá nhiều, hết bộ nhớ, quá giờ: trượt kèm lý do dù chữ có khớp; quá giờ hai ca thì thôi', async () => {
    const mot = async (x) => (await chamVaoRa(YC({ kiem: [{ i: 0, vao: '', ra: 'a' }] }), may([chayRa('a', x)]))).ketQua[0];
    const sap = await mot({ ma: 1, err: 'Exception in thread "main" java.lang.NullPointerException\n\tat Main.main(Main.java:3)' }); assert.equal(sap.dat, false); assert.match(sap.loi, /^SAP\n.*NullPointer/);
    assert.equal((await mot({ ma: null, tranOut: true })).loi, 'IN_QUA_NHIEU'); assert.equal((await mot({ ma: 137 })).loi, 'HET_BO_NHO');
    const cham = chayRa('', { ma: 137, ms: 8010 }); const kq = (await chamVaoRa(YC({ kiem: [0, 1, 2, 3].map((i) => ({ i, an: i === 3, vao: '', ra: 'a' })) }), may([cham, cham]))).ketQua; assert.deepEqual(kq.map((k) => k.loi), ['QUA_GIO', 'QUA_GIO', 'CHUA_CHAY', undefined]); assert.ok(kq.every((k) => k.tle && !k.dat));
  });
  it('lỗi biên dịch: chưa chạy ca nào, thông báo không lộ đường dẫn máy', async () => {
    const r = await chamVaoRa(YC(), may([], { ma: 1, out: '', err: '/in/ma/src/Main.java:1: error: x' })); assert.equal(r.bienDich.ok, false); assert.deepEqual(r.ketQua, []); assert.doesNotMatch(r.bienDich.loi, /\/in\//);
  });
  it('máy trục trặc thì ném lỗi để web báo "chưa chấm được", không báo bài sai', async () => {
    const ban = (e) => e.ma === 'BAN'; await assert.rejects(chamVaoRa(YC(), may([], { ma: 137, out: '', err: '' })), ban); await assert.rejects(chamVaoRa(YC(), may([], { ma: null, quaGio: true, out: '', err: '' })), ban);
    await assert.rejects(chamVaoRa(YC(), may([chayRa('', { ma: 1, err: 'Error response from daemon: container x is not running' })])), ban);
  });
  it('luật mã nguồn chấm trên tệp của người học, tên tính từ src/', async () => {
    const kiem = [{ i: 0, luat: { re: '\\brecord\\b', need: true } }, { i: 1, luat: { lab211: 'L1' } }, { i: 2, luat: { rec: 'yes', fn: 'f' } }]; const chay = async (ma) => (await chamVaoRa(YC({ kiem, tep: { 'src/Main.java': ma } }), may([]))).ketQua;
    assert.deepEqual((await chay('record A(){} class Main { int f(int n) { return n < 1 ? 0 : f(n - 1); } }')).map((k) => k.dat), [true, true, true]);
    const x = await chay('class Main { /* record */ int f(int n) {\n System.exit(0); return 1; } }'); assert.deepEqual(x.map((k) => k.dat), [false, false, false]); assert.match(x[1].loi, /Main\.java:2/);
  });
});
