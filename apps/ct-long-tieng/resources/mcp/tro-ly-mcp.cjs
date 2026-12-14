#!/usr/bin/env node
/**
 * MCP (stdio) của Trợ lý AI trong CT Lồng Tiếng. Chạy bằng chính Electron (ELECTRON_RUN_AS_NODE=1), do `claude -p`
 * khởi động theo --mcp-config mà app sinh ra. Không tự làm gì: mỗi lời gọi công cụ được chuyển về app qua cầu HTTP
 * cục bộ (127.0.0.1 + khoá ngẫu nhiên của phiên) ⇒ app chạy đúng LỚP LỆNH của trình dựng (⌘Z được).
 * Không phụ thuộc thư viện ngoài — JSON-RPC 2.0 tách dòng.
 */
'use strict';
const http = require('node:http');

const CAU = process.env.CTLT_CAU || '';
const KHOA = process.env.CTLT_KHOA || '';

const CONG_CU = [
  {
    name: 'doc_du_an',
    description: 'Đọc trạng thái dự án dựng đang mở: độ dài, khung xuất, đầu phát, chuỗi clip (id, khúc nguồn, tốc độ, chuyển cảnh), lớp phủ (id, loại, chữ, thời gian, vị trí, hiệu ứng), âm thanh phụ, màu toàn bài, mốc nhịp. Gọi trước khi sửa.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'danh_sach_lenh',
    description: 'Danh sách mọi lệnh của trình dựng kèm mô tả tham số. Đọc trước khi gọi thuc_hien_lenh.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'thuc_hien_lenh',
    description: 'Chạy một lệnh hoặc một mảng lệnh của trình dựng (JSON đúng như danh_sach_lenh mô tả, có trường "loai"). Mỗi lần gọi = một bước hoàn tác. Trả kết quả từng lệnh (lỗi / id lớp mới).',
    inputSchema: {
      type: 'object',
      properties: { lenh: { description: 'Một lệnh {loai, ...} hoặc mảng lệnh.', anyOf: [{ type: 'object' }, { type: 'array', items: { type: 'object' } }] } },
      required: ['lenh'],
      additionalProperties: false,
    },
  },
  {
    name: 'doc_phu_de',
    description: 'Đọc phụ đề (lời nói) theo thời gian của bản dựng: [{a, b, chu}] — giây dựng. Dùng để đặt chữ/hiệu ứng đúng lúc nói một câu.',
    inputSchema: { type: 'object', properties: { tu: { type: 'number' }, den: { type: 'number' } }, additionalProperties: false },
  },
  {
    name: 'doc_kho',
    description: 'Liệt kê tài nguyên trong kho studio có thể dùng (font, nhạc, LUT, lớp phủ, sticker, chuyển cảnh…). loai = font | nhac | lut | lop-phu | sticker | sfx | chuyen-canh (bỏ trống = tóm tắt).',
    inputSchema: { type: 'object', properties: { loai: { type: 'string' } }, additionalProperties: false },
  },
];

function goiApp(ten, thamSo) {
  return new Promise((resolve) => {
    if (!CAU) { resolve({ loi: 'Thiếu cầu nối tới app.' }); return; }
    const u = new URL('/goi', CAU);
    const body = Buffer.from(JSON.stringify({ ten, thamSo }));
    const req = http.request(u, { method: 'POST', headers: { 'content-type': 'application/json', 'content-length': body.length, 'x-ctlt-khoa': KHOA }, timeout: 60000 }, (res) => {
      let s = '';
      res.setEncoding('utf8');
      res.on('data', (c) => { s += c; });
      res.on('end', () => { try { resolve(JSON.parse(s)); } catch { resolve({ loi: `Trả lời lạ (${res.statusCode}).` }); } });
    });
    req.on('error', (e) => resolve({ loi: `Không nối được app: ${e.message}` }));
    req.on('timeout', () => { req.destroy(); resolve({ loi: 'App không trả lời kịp.' }); });
    req.end(body);
  });
}

function gui(x) { process.stdout.write(`${JSON.stringify(x)}\n`); }

async function xuLy(m) {
  if (m.method === 'initialize') {
    return { protocolVersion: (m.params && m.params.protocolVersion) || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'ctlt', version: '1.0.0' } };
  }
  if (m.method === 'tools/list') return { tools: CONG_CU };
  if (m.method === 'ping') return {};
  if (m.method === 'tools/call') {
    const ten = m.params && m.params.name;
    if (!CONG_CU.some((c) => c.name === ten)) return { content: [{ type: 'text', text: `Không có công cụ ${ten}.` }], isError: true };
    const kq = await goiApp(ten, (m.params && m.params.arguments) || {});
    const text = typeof kq.ketQua === 'string' ? kq.ketQua : JSON.stringify(kq.ketQua ?? kq, null, 0);
    return { content: [{ type: 'text', text: (kq.loi ? `LỖI: ${kq.loi}` : text).slice(0, 60000) }], isError: !!kq.loi };
  }
  throw Object.assign(new Error(`Không hỗ trợ ${m.method}`), { code: -32601 });
}

let dem = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => {
  dem += c;
  let i;
  while ((i = dem.indexOf('\n')) >= 0) {
    const dong = dem.slice(0, i).trim();
    dem = dem.slice(i + 1);
    if (!dong) continue;
    let m;
    try { m = JSON.parse(dong); } catch { gui({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }); continue; }
    if (m.id === undefined || m.id === null) continue; // thông báo (notifications/initialized…)
    xuLy(m).then((result) => gui({ jsonrpc: '2.0', id: m.id, result }), (e) => gui({ jsonrpc: '2.0', id: m.id, error: { code: e.code || -32603, message: e.message } }));
  }
});
process.stdin.on('end', () => process.exit(0));
