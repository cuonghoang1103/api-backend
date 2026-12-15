/**
 * Máy chủ GIẢ cho `POST /api/v1/long-tieng/tro-ly/turn` (chế độ `--mock`): nói đúng hợp đồng SSE của máy chủ thật
 * (start · text · tool_call · done{append, stop} · error) bằng một kịch bản cố định — để thử TRỌN vòng Trợ lý CuongMini
 * trong app (gọi máy chủ → chạy tool THẬT qua MCP + renderer → gọi lại) mà không chạm máy chủ / LLM thật.
 *
 * Kịch bản: câu mới ⇒ gọi doc_du_an · có kết quả doc_du_an ⇒ nếu câu hỏi nhắc "chữ" thì thuc_hien_lenh themChu
 * "CuongMini" 0–3 s, không thì trả lời độ dài + số clip · có kết quả thuc_hien_lenh ⇒ báo đã thêm. Câu có "lỗi máy chủ"
 * ⇒ khung error. Tool khai báo phải mang tên ctlt (không có ⇒ 400 như máy chủ thật).
 *
 * Kịch bản NHIỀU BƯỚC (UI04-TROLY, chụp khối "đang làm" / Dừng / Hoàn tác): câu có "TikTok" hoặc "nhiều bước" ⇒ chuỗi
 * doc_du_an → doc_phu_de → doc_kho {nhac} → thuc_hien_lenh themChu ×2 → tóm tắt; mỗi khung trả về sau ~1,8 s (đủ để
 * thấy tiến độ và bấm Dừng — Dừng huỷ fetch như máy chủ thật). Chỉ công cụ đọc + themChu: không đụng tệp, không gọi mạng.
 */
import type http from 'node:http';
import { randomUUID } from 'node:crypto';

type Tin = { role?: string; content?: unknown; tool_calls?: Array<{ id: string; function: { name: string } }>; tool_call_id?: string };

/** Chuỗi bước của kịch bản nhiều bước (bước sau chạy khi bước trước đã có kết quả). */
const CHUOI_NHIEU_BUOC: Array<{ ten: string; args: Record<string, unknown>; loi: string }> = [
  { ten: 'doc_du_an', args: {}, loi: '[CuongMini giả] Mình xem dự án trước.' },
  { ten: 'doc_phu_de', args: {}, loi: 'Đọc lời để chọn đoạn hay.' },
  { ten: 'doc_kho', args: { loai: 'nhac' }, loi: 'Tìm nhạc nền hợp nhịp.' },
  { ten: 'thuc_hien_lenh', args: { lenh: { loai: 'themChu', noiDung: 'TIKTOK 30S', batDau: 0, ketThuc: 3 } }, loi: 'Thêm hook chữ lớn 3 giây đầu.' },
  { ten: 'thuc_hien_lenh', args: { lenh: { loai: 'themChu', noiDung: 'Theo dõi để xem tiếp', batDau: 4, ketThuc: 7 } }, loi: 'Thêm lời kêu gọi.' },
];
const TRE_NHIEU_BUOC_MS = Number(process.env.CTLT_MOCK_TRO_LY_TRE ?? 1800);

export function xuLyTroLyGia(body: Record<string, unknown>, res: http.ServerResponse): void {
  const tinX = (Array.isArray(body.messages) ? body.messages : []) as Tin[];
  const cauX = String([...tinX].reverse().find((m) => m.role === 'user')?.content ?? '');
  if (/tiktok|nhiều bước/i.test(cauX) && tinX.length && Array.isArray(body.tools) && body.tools.length) {
    const h = setTimeout(() => xuLyNhieuBuoc(tinX, res), TRE_NHIEU_BUOC_MS);
    res.on('close', () => clearTimeout(h)); // Dừng ⇒ app huỷ fetch ⇒ không gửi gì nữa
    return;
  }
  xuLyMotBuoc(body, res);
}

function xuLyNhieuBuoc(tin: Tin[], res: http.ServerResponse): void {
  if (res.destroyed || res.writableEnded) return;
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
  const gui = (e: unknown) => res.write(`data: ${JSON.stringify(e)}\n\n`);
  const xong = (append: unknown[], stop: string) => {
    gui({ type: 'done', append, stop, usage: { inputTokens: 0, outputTokens: 0, costUsd: 0 }, quota: { daDung: 0, tran: 1, phanTram: 0, hoiLucNao: null }, nguCanh: { kyTu: 0, tran: 1, phanTram: 0, soLuotDaBo: 0 } });
    res.end();
  };
  gui({ type: 'start', model: 'CuongMini (máy chủ giả)', buoc: 0, tranBuoc: 60 });
  // Số bước đã chạy = số kết quả công cụ kể từ câu người dùng cuối.
  let iNguoi = -1;
  tin.forEach((m, i) => { if (m.role === 'user') iNguoi = i; });
  const daChay = tin.slice(iNguoi + 1).filter((m) => m.role === 'tool').length;
  const b = CHUOI_NHIEU_BUOC[daChay];
  if (!b) {
    const chu = '[CuongMini giả] Xong bản TikTok nháp: thêm hook "TIKTOK 30S" ở 0–3 s và lời kêu gọi ở 4–7 s. Cả lượt là một bước ⌘Z.';
    gui({ type: 'text', delta: chu });
    xong([{ role: 'assistant', content: chu }], 'end');
    return;
  }
  const id = `gia_${randomUUID().slice(0, 8)}`;
  gui({ type: 'text', delta: b.loi });
  gui({ type: 'tool_call', id, name: `mcp__ctlt__${b.ten}`, args: b.args });
  xong([{ role: 'assistant', content: b.loi, tool_calls: [{ id, type: 'function', function: { name: `mcp__ctlt__${b.ten}`, arguments: JSON.stringify(b.args) } }] }], 'tool_calls');
}

function xuLyMotBuoc(body: Record<string, unknown>, res: http.ServerResponse): void {
  const tin = (Array.isArray(body.messages) ? body.messages : []) as Tin[];
  const tools = (Array.isArray(body.tools) ? body.tools : []) as Array<{ name?: string }>;
  if (!tin.length || !tools.length) {
    res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ success: false, code: 'BAD_MESSAGES', message: 'Thiếu messages/tools.' }));
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
  const gui = (e: unknown) => res.write(`data: ${JSON.stringify(e)}\n\n`);
  const xong = (append: unknown[], stop: string) => {
    gui({ type: 'done', append, stop, usage: { inputTokens: 0, outputTokens: 0, costUsd: 0 }, quota: { daDung: 0, tran: 1, phanTram: 0, hoiLucNao: null }, nguCanh: { kyTu: 0, tran: 1, phanTram: 0, soLuotDaBo: 0 } });
    res.end();
  };
  const goiTool = (ten: string, args: Record<string, unknown>, loi: string) => {
    const id = `gia_${randomUUID().slice(0, 8)}`;
    gui({ type: 'text', delta: loi });
    gui({ type: 'tool_call', id, name: `mcp__ctlt__${ten}`, args });
    xong([{ role: 'assistant', content: loi, tool_calls: [{ id, type: 'function', function: { name: `mcp__ctlt__${ten}`, arguments: JSON.stringify(args) } }] }], 'tool_calls');
  };
  const traLoi = (chu: string) => { gui({ type: 'text', delta: chu }); xong([{ role: 'assistant', content: chu }], 'end'); };

  gui({ type: 'start', model: 'CuongMini (máy chủ giả)', buoc: 0, tranBuoc: 60 });
  const cauNguoi = String([...tin].reverse().find((m) => m.role === 'user')?.content ?? '');
  if (/lỗi máy chủ/i.test(cauNguoi)) { gui({ type: 'error', error: 'Máy chủ giả: lỗi theo yêu cầu.', code: 'LLM_ERROR' }); res.end(); return; }

  const cuoi = tin[tin.length - 1]!;
  if (cuoi.role === 'user') { goiTool('doc_du_an', {}, '[CuongMini giả] Mình đọc dự án trước.'); return; }
  if (cuoi.role === 'tool') {
    const truoc = [...tin].reverse().find((m) => m.role === 'assistant' && m.tool_calls?.some((c) => c.id === cuoi.tool_call_id));
    const ten = truoc?.tool_calls?.find((c) => c.id === cuoi.tool_call_id)?.function.name ?? '';
    if (ten === 'mcp__ctlt__doc_du_an') {
      if (/chữ/i.test(cauNguoi)) {
        goiTool('thuc_hien_lenh', { lenh: { loai: 'themChu', noiDung: 'CuongMini', batDau: 0, ketThuc: 3 } }, '[CuongMini giả] Thêm chữ ở 3 giây đầu.');
        return;
      }
      let tom = '';
      try {
        const d = JSON.parse(String(cuoi.content)) as { tongDai?: number; chuoi?: unknown[]; lop?: unknown[] };
        tom = `Bản dựng dài ${d.tongDai ?? '?'} giây, ${d.chuoi?.length ?? 0} clip, ${d.lop?.length ?? 0} lớp phủ.`;
      } catch { tom = `Đã đọc dự án (${String(cuoi.content).slice(0, 80)}…).`; }
      traLoi(`[CuongMini giả] ${tom}`);
      return;
    }
    if (ten === 'mcp__ctlt__thuc_hien_lenh') { traLoi(`[CuongMini giả] Đã thêm chữ "CuongMini" ở 0–3 giây (⌘Z để bỏ). Kết quả: ${String(cuoi.content).slice(0, 120)}`); return; }
  }
  traLoi('[CuongMini giả] Xong.');
}
