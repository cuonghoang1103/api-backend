import { spawn } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/** Chạy tro-ly-mcp.cjs thật với một cầu HTTP giả; trả các thamSo app nhận được + kết quả JSON-RPC. */
async function chay(env: Record<string, string>, tin: unknown[]): Promise<{ nhan: Array<{ ten: string; thamSo: Record<string, unknown> }>; tra: Array<{ id: number; result?: unknown }> }> {
  const nhan: Array<{ ten: string; thamSo: Record<string, unknown> }> = [];
  const sv = http.createServer((req, res) => {
    let s = '';
    req.on('data', (c) => { s += c; });
    req.on('end', () => { const b = JSON.parse(s) as { ten: string; thamSo: Record<string, unknown> }; nhan.push({ ten: b.ten, thamSo: b.thamSo }); res.end(JSON.stringify({ ketQua: 'ok' })); });
  });
  await new Promise<void>((r) => sv.listen(0, '127.0.0.1', r));
  const cong = (sv.address() as { port: number }).port;
  const p = spawn(process.execPath, [path.resolve(__dirname, '../../resources/mcp/tro-ly-mcp.cjs')], { env: { ...process.env, CTLT_CAU: `http://127.0.0.1:${cong}`, CTLT_KHOA: 'k', ...env } });
  const tra: Array<{ id: number; result?: unknown }> = [];
  let dem = '';
  p.stdout.setEncoding('utf8');
  const xong = new Promise<void>((r) => p.stdout.on('data', (c: string) => {
    dem += c;
    for (let i = dem.indexOf('\n'); i >= 0; i = dem.indexOf('\n')) { tra.push(JSON.parse(dem.slice(0, i))); dem = dem.slice(i + 1); }
    if (tra.length >= tin.length) r();
  }));
  for (const t of tin) p.stdin.write(`${JSON.stringify(t)}\n`);
  await xong;
  p.kill();
  sv.close();
  return { nhan, tra };
}

describe('CHEO — mucId tuỳ chọn ở MCP của trình dựng', () => {
  it('schema mọi công cụ tới trình dựng có mucId (không bắt buộc); công cụ cấp app thì không', async () => {
    const { tra } = await chay({}, [{ jsonrpc: '2.0', id: 1, method: 'tools/list' }]);
    const ds = (tra[0].result as { tools: Array<{ name: string; inputSchema: { properties?: Record<string, unknown>; required?: string[] } }> }).tools;
    const th = ds.find((c) => c.name === 'thuc_hien_lenh')!;
    expect(th.inputSchema.properties?.mucId).toBeTruthy();
    expect(th.inputSchema.required ?? []).not.toContain('mucId');
    expect(ds.every((c) => c.name === 'mo_du_an' || c.name === 'danh_sach_muc' || c.name === 'trang_thai_app' || c.inputSchema.properties?.mucId)).toBe(true);
  });
  it('Trợ lý trong app (CTLT_MUC_ID): tự gắn mucId vào lời gọi chưa có; lời gọi đã có mucId giữ nguyên; không env ⇒ như cũ', async () => {
    const goi = (id: number, args: Record<string, unknown>) => ({ jsonrpc: '2.0', id, method: 'tools/call', params: { name: 'doc_du_an', arguments: args } });
    const a = await chay({ CTLT_MUC_ID: '2026-12-15 A' }, [goi(1, {}), goi(2, { mucId: '2026-12-15 B' })]);
    expect(a.nhan.map((x) => x.thamSo.mucId)).toEqual(['2026-12-15 A', '2026-12-15 B']);
    const b = await chay({}, [goi(1, {})]);
    expect(b.nhan[0].thamSo).toEqual({});
  });
});
