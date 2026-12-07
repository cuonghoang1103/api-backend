/**
 * Gọi máy chấm Java ở máy nhà (07/12/2026) — chữ ký HMAC hai chiều, máy tắt/bận/khởi động, giấu giá trị kiểm ẩn.
 *   npx tsx --test src/services/codeLab.mayChu.test.ts
 * Máy chấm giả = http server cục bộ ký bằng cùng khoá. Chấm THẬT: may-cham/thu-that.mjs trên máy nhà.
 */
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { chamJavaMayNha, coDaNgon, kyHmac, layMaJava, tinhLuotNgay } from './codeLab.mayChu.js';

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
    if (req.url === '/suc-khoe') return traKy(res, 200, { ok: cheDo !== 'khoi-dong' });
    let b = '';
    req.on('data', (d) => { b += d; });
    req.on('end', () => {
      const ck = kyHmac(KHOA, String(req.headers['x-ct-thoi-gian']), b);
      assert.equal(req.headers['x-ct-chu-ky'], ck, 'backend phải ký yêu cầu');
      yeuCauCuoi = JSON.parse(b);
      if (cheDo === 'ban') return traKy(res, 503, { ok: false, ma: 'BAN' });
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
