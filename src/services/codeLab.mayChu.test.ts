/**
 * Gọi máy chấm Java ở máy nhà (07/12/2026) — chữ ký HMAC hai chiều, máy tắt/bận/khởi động, giấu giá trị kiểm ẩn.
 *   npx tsx --test src/services/codeLab.mayChu.test.ts
 * Máy chấm giả = http server cục bộ ký bằng cùng khoá. Chấm THẬT: may-cham/thu-that.mjs trên máy nhà.
 */
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { chamJavaMayNha, chamJavaVaoRa, coDaNgon, kyHmac, laJavaVaoRa, layMaJava, layTepJava, tinhLuotNgay } from './codeLab.mayChu.js';

const KHOA = 'k'.repeat(64);
const TJ = {
  loai: 'js',
  daNgon: { phienBan: 1, ham: 'countPairs', kieu: '(int[] prices, int target) -> long', ngon: ['java', 'python'] },
  kiem: [
    { moTa: 'mẫu', goi: 'countPairs([1,2],3)', mongDoi: 1, du: { args: [[1, 2], 3], mong: 1 } },
    { moTa: 'ẩn', an: true, goi: 'countPairs([1],2)', mongDoi: 0, du: { args: [[1], 2], mong: 0 } },
    { moTa: 'hiệu năng', an: true, goi: '(function(){ return countPairs([1,1],2); })()', mongDoi: 1, du: { sinh: 1 } },
  ],
};

type CheDoGia = 'ok' | 'ky-sai' | 'ban' | 'khoi-dong';
let cheDo: CheDoGia = 'ok';
/** Kiểu máy chấm giả khai ở /suc-khoe. undefined = máy chấm bản cũ (chưa biết khai). */
let kieuMay: string[] | undefined = ['java', 'java-vao-ra'];
let traLoiVaoRa: { ma?: number; than: Record<string, unknown> } | null = null;
let yeuCauCuoi: Record<string, unknown> | null = null;
let server: http.Server;

function traKy(res: http.ServerResponse, ma: number, obj: unknown, khoa = KHOA) {
  const than = JSON.stringify(obj);
  const tg = Date.now();
  res.writeHead(ma, { 'content-type': 'application/json', 'x-ct-thoi-gian': String(tg), 'x-ct-chu-ky': kyHmac(khoa, tg, than) });
  res.end(than);
}

before(async () => {
  server = http.createServer((req, res) => {
    if (req.url === '/suc-khoe') return traKy(res, 200, { ok: cheDo !== 'khoi-dong', ...(kieuMay ? { kieu: kieuMay } : {}) });
    let b = '';
    req.on('data', (d) => { b += d; });
    req.on('end', () => {
      const ck = kyHmac(KHOA, String(req.headers['x-ct-thoi-gian']), b);
      assert.equal(req.headers['x-ct-chu-ky'], ck, 'backend phải ký yêu cầu');
      yeuCauCuoi = JSON.parse(b);
      if (cheDo === 'ban') return traKy(res, 503, { ok: false, ma: 'BAN' });
      if (yeuCauCuoi!.ngon === 'java-vao-ra' && traLoiVaoRa) return traKy(res, traLoiVaoRa.ma ?? 200, traLoiVaoRa.than);
      const kiem = (yeuCauCuoi!.kiem as Array<{ i: number }>);
      const kq = { ok: true, bienDich: { ok: true }, ms: 1234, ketQua: kiem.map((k) => ({ i: k.i, dat: k.i !== 1, thay: 'nhận X', mong: 'mong Y', ms: 1.5 })) };
      traKy(res, 200, kq, cheDo === 'ky-sai' ? 'khoá-khác'.padEnd(64, 'x') : KHOA);
    });
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  process.env.CODELAB_CHAM_URL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  process.env.CODELAB_CHAM_KHOA = KHOA;
});
after(() => server.close());

const ma = [{ name: 'Solution.java', language: 'java', code: 'class Solution {}' }, { name: 'solution.js', code: 'x' }];

describe('codeLab.mayChu', () => {
  it('coDaNgon / layMaJava', () => {
    assert.equal(coDaNgon(TJ, 'java'), true);
    assert.equal(coDaNgon(TJ, 'go'), false);
    assert.equal(coDaNgon({ ...TJ, kiem: [{ goi: 'x' }] }, 'java'), false);
    assert.equal(layMaJava(ma), 'class Solution {}');
    assert.equal(layMaJava([{ name: 'Main.java', code: 'm' }]), 'm');
    assert.equal(layMaJava('trần'), 'trần');
    assert.equal(layMaJava([{ name: 'a.py', code: 'p' }]), '');
  });

  it('Chạy thử: chỉ gửi kiểm mẫu; kiểm dữ liệu không mang goi/mongDoi', async () => {
    cheDo = 'ok';
    const r = await chamJavaMayNha(TJ, ma, 'chay');
    const kiem = yeuCauCuoi!.kiem as Array<Record<string, unknown>>;
    assert.equal(kiem.length, 1);
    assert.equal(kiem[0].goi, undefined);
    assert.deepEqual(r.ketQua.map((k) => k.i), [0]);
    assert.equal(r.ketQua[0].mong, 'mong Y');
  });

  it('Nộp: mọi kiểm; kiểm sinh mang goi + mongDoi; kiểm ẩn không lộ nhận/mong', async () => {
    const r = await chamJavaMayNha(TJ, ma, 'nop');
    const kiem = yeuCauCuoi!.kiem as Array<Record<string, unknown>>;
    assert.equal(kiem.length, 3);
    assert.equal(kiem[2].goi, TJ.kiem[2].goi);
    assert.equal(kiem[2].mongDoi, 1);
    assert.deepEqual(r.ketQua.map((k) => [k.i, k.dat, k.an ?? false]), [[0, true, false], [1, false, true], [2, true, true]]);
    assert.equal(r.ketQua[1].thay, undefined);
    assert.equal(r.ketQua[1].mong, undefined);
    assert.equal(r.ketQua[0].thay, 'nhận X');
  });

  it('chữ ký phản hồi sai ⇒ 502; bận ⇒ 503 BAN; khởi động ⇒ 503', async () => {
    cheDo = 'ky-sai';
    await assert.rejects(chamJavaMayNha(TJ, ma, 'nop'), (e: { statusCode?: number; code?: string }) => e.statusCode === 502 && e.code === 'CODELAB_MAY_CHAM_CHU_KY');
    cheDo = 'ban';
    await assert.rejects(chamJavaMayNha(TJ, ma, 'nop'), (e: { statusCode?: number; code?: string }) => e.statusCode === 503 && e.code === 'CODELAB_MAY_CHAM_BAN');
    cheDo = 'khoi-dong';
    await assert.rejects(chamJavaMayNha(TJ, ma, 'nop'), (e: { statusCode?: number; code?: string }) => e.statusCode === 503 && e.code === 'CODELAB_MAY_CHAM_KHOI_DONG');
    cheDo = 'ok';
  });

  it('máy nhà tắt (không ai nghe cổng) ⇒ 503 tiếng Việt, nhanh', async () => {
    const cu = process.env.CODELAB_CHAM_URL;
    process.env.CODELAB_CHAM_URL = 'http://127.0.0.1:9';
    const t0 = Date.now();
    await assert.rejects(chamJavaMayNha(TJ, ma, 'chay'), (e: { statusCode?: number; message: string }) => e.statusCode === 503 && /đang tắt/.test(e.message));
    assert.ok(Date.now() - t0 < 5000);
    process.env.CODELAB_CHAM_URL = cu;
  });

  it('thiếu khoá ⇒ 503 chưa bật; thiếu code ⇒ 400', async () => {
    delete process.env.CODELAB_CHAM_KHOA;
    await assert.rejects(chamJavaMayNha(TJ, ma, 'chay'), (e: { code?: string }) => e.code === 'CODELAB_MAY_CHAM_CHUA_BAT');
    process.env.CODELAB_CHAM_KHOA = KHOA;
    await assert.rejects(chamJavaMayNha(TJ, [{ name: 'a.py', code: 'x' }], 'chay'), /Thiếu code Java/);
    await assert.rejects(chamJavaMayNha({ ...TJ, daNgon: undefined }, ma, 'chay'), /chưa chấm được bằng Java/);
  });

  it('trần ngày theo người', () => {
    process.env.CODELAB_CHAM_TRAN_NGAY = '300';
    for (let i = 0; i < 300; i++) tinhLuotNgay(987654);
    assert.throws(() => tinhLuotNgay(987654), /300 lượt/);
    tinhLuotNgay(987655);
  });
});

describe('chamJavaVaoRa: nhiều tệp, đọc bàn phím, so chữ in ra', () => {
  const TJ2 = {
    loai: 'java', javaVao: { main: 'Main', chung: { f1: { 'data.txt': 'x' } } },
    kiem: [
      { kiem: 'chay', moTa: 'mẫu', nhap: '1\n', mongDoi: 'một\n', tep: 'f1' },
      { kiem: 'chay', moTa: 'ẩn', an: true, nhap: '2\n', mongDoi: 'BÍ MẬT\n' },
      { kiem: 'luat', moTa: 'luật', luat: { re: 'x', id: 'R1' } },
    ],
  };
  const DE = [{ name: 'src/Main.java', code: 'khởi đầu' }, { name: 'cham/Kiem.java', code: 'class Kiem { /* của đề */ }' }, { name: 'cham.mjs', code: 'node' }];
  const BAI = [{ name: 'src/Main.java', code: 'class Main {}' }, { name: 'src/bank/Account.java', code: 'package bank;' }, { name: 'cham/Kiem.java', code: 'class Kiem { /* sửa để ăn gian */ }' }, { name: 'data.txt', code: 'y' }];
  const kq = (ketQua: unknown[], bienDich: unknown = { ok: true }) => ({ than: { ok: true, bienDich, ms: 900, ketQua } });
  type Loi = { statusCode?: number; code?: string; message: string };

  it('chỉ nhận tệp trong src/, lấy lớp kiểm của ĐỀ, gửi đủ ca khi nộp và chỉ ca mẫu khi chạy thử', async () => {
    assert.equal(laJavaVaoRa(TJ2), true); assert.equal(laJavaVaoRa({ ...TJ2, loai: 'manual' }), false); assert.equal(laJavaVaoRa({ ...TJ2, javaVao: true }), false); assert.equal(laJavaVaoRa(TJ), false);
    traLoiVaoRa = kq([{ i: 0, dat: true, thay: 'một\n', ms: 12.4 }, { i: 1, dat: false, thay: 'BÍ MẬT lộ', tle: true, loi: 'QUA_GIO' }, { i: 2, dat: false, loi: 'Main.java:3' }]);
    const r = await chamJavaVaoRa(TJ2, DE, BAI, 'nop');
    assert.deepEqual(yeuCauCuoi!.tep, { 'src/Main.java': 'class Main {}', 'src/bank/Account.java': 'package bank;' });
    assert.deepEqual(yeuCauCuoi!.cham, { 'cham/Kiem.java': 'class Kiem { /* của đề */ }' });
    assert.equal((yeuCauCuoi!.kiem as unknown[]).length, 3);
    assert.deepEqual(r.ketQua[0], { i: 0, dat: true, an: undefined, nhom: null, thay: 'một\n', mong: 'một\n', ms: 12 });
    assert.ok(!JSON.stringify(r).includes('BÍ MẬT'), 'kiểm ẩn không lộ chữ mong đợi lẫn chữ in ra');
    assert.equal(r.ketQua[1].thay, 'quá giờ'); assert.equal(r.ketQua[1].loi, undefined); assert.equal(r.ketQua[2].loi, 'Tại: Main.java:3');
    traLoiVaoRa = kq([{ i: 0, dat: false, thay: 'hai\n', loi: 'SAP\njava.lang.ArithmeticException' }, { i: 2, dat: true }]);
    const c = await chamJavaVaoRa(TJ2, DE, BAI, 'chay');
    assert.deepEqual((yeuCauCuoi!.kiem as Array<{ i: number }>).map((k) => k.i), [0, 2]);
    assert.equal(c.ketQua[0].loi, 'Chương trình dừng vì lỗi:\njava.lang.ArithmeticException');
  });

  it('máy chấm bản cũ ⇒ "chưa chấm được", KHÔNG báo bài sai', async () => {
    const laMayCu = (e: Loi) => e.statusCode === 503 && e.code === 'CODELAB_MAY_CHAM_CU' && /^Chưa chấm được bài này/.test(e.message) && /không phải lỗi bài/.test(e.message);
    kieuMay = undefined; yeuCauCuoi = null;
    await assert.rejects(chamJavaVaoRa(TJ2, DE, BAI, 'nop'), laMayCu);
    assert.equal(yeuCauCuoi, null, 'không gửi bài sang máy chấm không hiểu');
    assert.equal((await chamJavaMayNha(TJ, ma, 'chay')).ketQua.length, 1, 'kiểu gọi hàm vẫn chạy với máy chấm cũ');
    kieuMay = ['java', 'java-vao-ra'];
    traLoiVaoRa = { ma: 400, than: { ok: false, ma: 'YEU_CAU_SAI', loi: 'chỉ chấm java' } };
    await assert.rejects(chamJavaVaoRa(TJ2, DE, BAI, 'nop'), laMayCu);
  });

  it('máy chấm trả thiếu ca ⇒ 502, không phải trượt; lỗi biên dịch ⇒ mọi ca trượt kèm lời javac', async () => {
    traLoiVaoRa = kq([{ i: 0, dat: true, thay: 'một\n' }]);
    await assert.rejects(chamJavaVaoRa(TJ2, DE, BAI, 'nop'), (e: Loi) => e.statusCode === 502 && e.code === 'CODELAB_MAY_CHAM_HONG');
    traLoiVaoRa = kq([], { ok: false, loi: 'src/Main.java:1: error' });
    const r = await chamJavaVaoRa(TJ2, DE, BAI, 'nop');
    assert.equal(r.bienDich.loi, 'src/Main.java:1: error'); assert.ok(r.ketQua.every((k) => !k.dat && k.thay === 'lỗi biên dịch'));
    traLoiVaoRa = null;
  });

  it('tên tệp lạ, trùng, quá nhiều, quá dài ⇒ từ chối trước khi gửi đi', () => {
    assert.deepEqual(layTepJava([{ name: 'Main.java', code: 'm' }, { name: 'notes.md', code: '#' }]), { 'src/Main.java': 'm' });
    for (const name of ['../Main.java', 'src/../../etc/A.java', '/tmp/A.java', 'src/a b.java', 'src/A.java/../B.java', 'lib/A.java', 'src\\..\\A.java']) assert.throws(() => layTepJava([{ name, code: 'x' }]), /không dùng được/, name);
    assert.throws(() => layTepJava([{ name: 'Main.java', code: 'a' }, { name: 'src/Main.java', code: 'b' }]), /cùng tên/);
    assert.throws(() => layTepJava(Array.from({ length: 81 }, (_, i) => ({ name: `src/A${i}.java`, code: 'x' }))), /Quá nhiều tệp/);
    assert.throws(() => layTepJava([{ name: 'src/Main.java', code: 'x'.repeat(200 * 1024 + 1) }]), /quá dài/);
    assert.throws(() => layTepJava([{ name: 'cham/Kiem.java', code: 'x' }]), /Thiếu code Java/);
  });
});
