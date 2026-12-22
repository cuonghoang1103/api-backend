/**
 * Gọi GET tới ĐÚNG địa chỉ IP đã kiểm (23/12/2026) — chặn DNS rebinding.
 *
 * `fetch` tự hỏi DNS lần nữa lúc nối: tên miền trả IP công khai ở lần kiểm rồi trả 127.0.0.1 ở lần nối là lọt vào mạng nội
 * bộ. Ở đây `lookup` của socket trả thẳng danh sách đã kiểm nên không có lần hỏi thứ hai. Host, SNI và chứng chỉ TLS vẫn
 * theo tên miền. Không theo chuyển hướng, không dùng lại kết nối cũ (kết nối cũ không biết đã nối tới IP nào).
 */
import http from 'node:http';
import https from 'node:https';
import { isIP, type LookupFunction } from 'node:net';
import { Readable } from 'node:stream';
import zlib from 'node:zlib';

export function lookupGhim(ips: readonly string[]): LookupFunction {
  const ds = ips.map((address) => ({ address, family: isIP(address) }));
  return (host, o, xong) => {
    const hop = ds.filter((d) => d.family && (!o.family || d.family === Number(String(o.family).replace('IPv', ''))));
    if (!hop.length) { xong(Object.assign(new Error(`không có địa chỉ đã kiểm cho ${host}`), { code: 'ENOTFOUND' }), '', 0); return; }
    if (o.all) xong(null, hop); else xong(null, hop[0]!.address, hop[0]!.family);
  };
}

const GIAI_NEN: Record<string, () => zlib.Gunzip | zlib.BrotliDecompress | zlib.Inflate> = {
  gzip: () => zlib.createGunzip(), 'x-gzip': () => zlib.createGunzip(), br: () => zlib.createBrotliDecompress(), deflate: () => zlib.createInflate(),
};

/** Như `fetch(url, { redirect: 'manual' })` nhưng chỉ nối tới `ips`. URL gõ thẳng IP thì chính IP đó phải nằm trong `ips`. */
export function goiGhimIp(url: string, o: { headers: Record<string, string>; ips: readonly string[]; signal?: AbortSignal }): Promise<Response> {
  return new Promise((duoc, hong) => {
    const u = new URL(url);
    const host = u.hostname.replace(/^\[|\]$/g, '');
    if (isIP(host) && !o.ips.includes(host)) { hong(new Error('địa chỉ chưa qua kiểm')); return; }
    const y = (u.protocol === 'https:' ? https : http).request({
      protocol: u.protocol, hostname: host, port: u.port || undefined, path: `${u.pathname}${u.search}`, method: 'GET',
      headers: { 'Accept-Encoding': 'gzip, br', ...o.headers }, lookup: lookupGhim(o.ips), agent: false, signal: o.signal,
    }, (r) => {
      const h = new Headers();
      for (let i = 0; i + 1 < r.rawHeaders.length; i += 2) { try { h.append(r.rawHeaders[i]!, r.rawHeaders[i + 1]!); } catch { /* header hỏng của máy chủ lạ */ } }
      const st = r.statusCode ?? 0;
      if (st < 200 || st > 599) { r.destroy(); hong(new Error(`mã trả về lạ (${st})`)); return; }
      if ([204, 205, 304].includes(st)) { r.resume(); duoc(new Response(null, { status: st, headers: h })); return; }
      const mo = GIAI_NEN[(h.get('content-encoding') ?? '').trim().toLowerCase()]?.();
      let than: Readable = r;
      if (mo) {
        r.on('error', (e) => mo.destroy(e)); mo.on('close', () => r.destroy());
        than = r.pipe(mo);
      }
      duoc(new Response(Readable.toWeb(than) as unknown as ReadableStream<Uint8Array>, { status: st, headers: h }));
    });
    y.on('error', (e) => hong(o.signal?.aborted ? o.signal.reason : e));
    y.end();
  });
}
