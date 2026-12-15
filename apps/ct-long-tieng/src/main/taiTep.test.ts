import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { LoiTai, loiMangDeHieu, taiTep } from './taiTep';

const DU_LIEU = crypto.randomBytes(300_000);
const SHA = crypto.createHash('sha256').update(DU_LIEU).digest('hex');
let goc = '';
let srv: http.Server;
let ngatSau = 0; // > 0 ⇒ lượt kế tiếp chỉ gửi chừng ấy byte rồi cắt kết nối
let boQuaRange = false;
const daNhanRange: string[] = [];

beforeAll(async () => {
  srv = http.createServer((req, res) => {
    if (req.url === '/404') { res.statusCode = 404; res.end(); return; }
    const r = req.headers.range;
    daNhanRange.push(r ?? '');
    let tu = 0;
    if (r && !boQuaRange) {
      tu = Number(/bytes=(\d+)-/.exec(r)?.[1] ?? 0);
      res.writeHead(206, { 'Content-Length': DU_LIEU.length - tu, 'Content-Range': `bytes ${tu}-${DU_LIEU.length - 1}/${DU_LIEU.length}` });
    } else res.writeHead(200, { 'Content-Length': DU_LIEU.length });
    if (ngatSau > 0) { const n = ngatSau; ngatSau = 0; res.write(DU_LIEU.subarray(tu, tu + n), () => res.destroy()); return; }
    res.end(DU_LIEU.subarray(tu));
  });
  await new Promise<void>((r) => srv.listen(0, '127.0.0.1', () => r()));
  goc = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
});
afterAll(() => { srv.close(); });

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-tai-'));
const f = (u: string, init: { headers: Record<string, string>; signal: AbortSignal }) => fetch(u, init);

describe('taiTep', () => {
  it('tải đủ + đúng sha256 ⇒ đổi tên từ .part', async () => {
    const d = path.join(tmp(), 'a.bin');
    const bao: number[] = [];
    await taiTep({ url: `${goc}/a`, dich: d, byte: DU_LIEU.length, sha256: SHA, fetch: f, bao: (n) => bao.push(n) });
    expect(fs.readFileSync(d).equals(DU_LIEU)).toBe(true);
    expect(fs.existsSync(`${d}.part`)).toBe(false);
    expect(bao[bao.length - 1]).toBe(DU_LIEU.length);
  });

  it('đứt mạng giữa chừng ⇒ giữ .part, lượt sau tải tiếp bằng Range', async () => {
    const d = path.join(tmp(), 'b.bin');
    ngatSau = 100_000;
    const e = await taiTep({ url: `${goc}/b`, dich: d, byte: DU_LIEU.length, sha256: SHA, fetch: f }).catch((x: unknown) => x);
    expect(e).toBeInstanceOf(LoiTai);
    expect((e as LoiTai).kieu).toBe('mang');
    expect((e as LoiTai).message).toMatch(/Tải tiếp/);
    const co = fs.statSync(`${d}.part`).size;
    expect(co).toBeGreaterThan(0);
    daNhanRange.length = 0;
    await taiTep({ url: `${goc}/b`, dich: d, byte: DU_LIEU.length, sha256: SHA, fetch: f });
    expect(daNhanRange[0]).toBe(`bytes=${co}-`);
    expect(fs.readFileSync(d).equals(DU_LIEU)).toBe(true);
  });

  it('máy chủ không hỗ trợ Range (trả 200) ⇒ tải lại từ đầu, vẫn đúng', async () => {
    const d = path.join(tmp(), 'c.bin');
    fs.writeFileSync(`${d}.part`, DU_LIEU.subarray(0, 5000));
    boQuaRange = true;
    try { await taiTep({ url: `${goc}/c`, dich: d, byte: DU_LIEU.length, sha256: SHA, fetch: f }); } finally { boQuaRange = false; }
    expect(fs.readFileSync(d).equals(DU_LIEU)).toBe(true);
  });

  it('sai sha256 ⇒ xoá phần đã tải + lỗi sha', async () => {
    const d = path.join(tmp(), 'd.bin');
    const e = await taiTep({ url: `${goc}/d`, dich: d, byte: DU_LIEU.length, sha256: '0'.repeat(64), fetch: f }).catch((x: unknown) => x);
    expect((e as LoiTai).kieu).toBe('sha');
    expect((e as Error).message).toMatch(/sha256/);
    expect(fs.existsSync(d) || fs.existsSync(`${d}.part`)).toBe(false);
  });

  it('HTTP 404 ⇒ lỗi máy chủ tiếng Việt', async () => {
    const e = await taiTep({ url: `${goc}/404`, dich: path.join(tmp(), 'e.bin'), byte: 10, sha256: SHA, fetch: f }).catch((x: unknown) => x);
    expect((e as LoiTai).kieu).toBe('may-chu');
    expect((e as Error).message).toMatch(/HTTP 404/);
  });

  it('huỷ ⇒ lỗi huy, giữ .part', async () => {
    const d = path.join(tmp(), 'g.bin');
    const ac = new AbortController();
    const e = await taiTep({ url: `${goc}/g`, dich: d, byte: DU_LIEU.length, sha256: SHA, fetch: f, signal: ac.signal, bao: (n) => { if (n > 0) ac.abort(); } }).catch((x: unknown) => x);
    expect((e as LoiTai).kieu).toBe('huy');
    expect(fs.existsSync(d)).toBe(false);
  });

  it('không có mạng / host không tồn tại ⇒ câu dễ hiểu, không stack trace', async () => {
    const e = await taiTep({ url: 'http://khong-co-may-chu.invalid/x', dich: path.join(tmp(), 'h.bin'), byte: 10, sha256: SHA, fetch: f }).catch((x: unknown) => x);
    expect((e as LoiTai).kieu).toBe('mang');
    expect((e as Error).message).toMatch(/Không có mạng hoặc không tìm thấy máy chủ khong-co-may-chu\.invalid/);
    expect(loiMangDeHieu(new Error('net::ERR_INTERNET_DISCONNECTED'), 'x').message).toMatch(/Không có mạng/);
    expect(loiMangDeHieu(new Error('net::ERR_CONNECTION_RESET'), 'x').message).toMatch(/Mạng bị ngắt/);
    expect(loiMangDeHieu(new Error('net::ERR_CONTENT_LENGTH_MISMATCH'), 'x').message).toMatch(/Mạng bị ngắt/);
  });
});
