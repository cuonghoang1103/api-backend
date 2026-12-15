/**
 * Vòng lặp Trợ lý AI chạy bằng CuongMini qua máy chủ (15/12/2026) — THUẦN, không Electron (test được).
 *
 * Máy chủ (`POST /api/v1/long-tieng/tro-ly/turn`) giữ khoá LLM + prompt + danh sách trắng tool; app giữ HỘI THOẠI và
 * CHẠY tool trên máy (qua MCP của trình dựng ⇒ lớp lệnh, ⌘Z được). Một câu hỏi = nhiều lượt máy chủ: lượt trả
 * `stop: 'tool_calls'` ⇒ chạy các `tool_call` vừa nhận, nối kết quả, gọi lại; `continue` ⇒ gọi lại ngay; `end` /
 * `max_steps` ⇒ xong. Sự kiện cho giao diện mang ĐÚNG hình stream-json của `claude -p` (TroLyAi.tsx đọc chung một kiểu).
 */

export type TinCuongMini =
  | { role: 'user'; content: string }
  | { role: 'assistant'; content: string | null; tool_calls?: Array<{ id: string; type: 'function'; function: { name: string; arguments: string } }>; [k: string]: unknown }
  | { role: 'tool'; tool_call_id: string; content: string; anh?: Array<{ media_type: string; data: string }> };

export interface CongCuMcp { name: string; description: string; inputSchema: unknown }

export type SuKienLuot =
  | { type: 'start' | 'text' | 'nghi' | 'cong' | 'server_tool'; [k: string]: unknown }
  | { type: 'tool_call'; id: string; name: string; args: Record<string, unknown> }
  | { type: 'done'; append: TinCuongMini[]; stop: 'end' | 'tool_calls' | 'continue' | 'max_steps' }
  | { type: 'error'; error: string; code?: string };

export interface KetQuaCongCu { text: string; anh: Array<{ media_type: string; data: string }>; loi: boolean }

/** Lỗi trước SSE (HTTP ≠ 200) — kèm mã + dữ liệu máy chủ trả. */
export class LoiLuot extends Error {
  constructor(message: string, public readonly ma?: string, public readonly data?: unknown) { super(message); }
}

export interface PhuThuocVong {
  /** Gọi một lượt máy chủ; đẩy từng sự kiện SSE vào `nhan`. Ném `LoiLuot` khi máy chủ từ chối trước SSE. */
  goiLuot(than: Record<string, unknown>, nhan: (e: SuKienLuot) => void, signal: AbortSignal): Promise<void>;
  /** Chạy một tool ctlt trên máy (tên NGẮN, vd `doc_du_an`). */
  goiCongCu(ten: string, thamSo: Record<string, unknown>): Promise<KetQuaCongCu>;
  /** Sự kiện stream-json cho giao diện. */
  bao(su: Record<string, unknown>): void;
}

export const TIEN_TO_CTLT = 'mcp__ctlt__';
/** Số lượt máy chủ tối đa cho MỘT câu hỏi (máy chủ còn trần bước riêng: 60 lời gọi tool một việc). */
export const TRAN_LUOT = 80;
/** Giữ tối đa chừng này tin trong lịch sử gửi lên (máy chủ từ chối > 600; nó còn tự cắt theo cửa sổ model). */
export const TRAN_TIN = 400;

/**
 * Ảnh khung hình chỉ giữ ở khối kết quả tool CUỐI (lượt đang chờ model nhìn): ảnh của các lượt trước model đã xem và
 * đã nói về nó — gửi lại mỗi lượt làm thân yêu cầu phình vài MB mỗi vòng (máy chủ chặn ở 9 MB).
 */
export function gonAnh(ds: readonly TinCuongMini[]): TinCuongMini[] {
  let cuoiAssistant = -1;
  for (let i = ds.length - 1; i >= 0; i--) if (ds[i]!.role === 'assistant') { cuoiAssistant = i; break; }
  return ds.map((m, i) => {
    if (m.role !== 'tool' || !m.anh?.length || i > cuoiAssistant) return m;
    const { anh: _a, ...con } = m;
    return { ...con, content: `${con.content}\n[${m.anh.length} ảnh khung hình đã xem ở bước này — không gửi lại]` };
  });
}

/** Cắt lịch sử về ≤ `tran` tin, cắt ở ĐẦU một câu hỏi của người (không để tin tool mồ côi). */
export function catLichSu(ds: TinCuongMini[], tran = TRAN_TIN): TinCuongMini[] {
  if (ds.length <= tran) return ds;
  for (let i = ds.length - tran; i < ds.length; i++) if (ds[i]!.role === 'user') return ds.slice(i);
  return ds.slice(-1);
}

const traTu = (m: TinCuongMini) => (m.role === 'tool' ? m.tool_call_id : null);

/**
 * Một câu hỏi. `hoiThoai` được SỬA TẠI CHỖ (nối câu hỏi + mọi tin máy chủ trả + kết quả tool) — main giữ nó theo phiên
 * để câu sau nhớ câu trước.
 */
export async function chayCauHoi(o: {
  hoiThoai: TinCuongMini[];
  cau: string;
  congCu: CongCuMcp[];
  huongDan: string;
  phien: string;
  signal: AbortSignal;
  pt: PhuThuocVong;
  ngayGio?: { ngay: string; tz: string; lechPhut: number };
  tranLuot?: number;
}): Promise<{ ok: boolean; loi?: string }> {
  const { hoiThoai, pt, phien, signal } = o;
  let congCu = o.congCu;
  const baoChu = (text: string) => pt.bao({ type: 'assistant', session_id: phien, message: { content: [{ type: 'text', text }] } });
  const baoGoi = (name: string, input: unknown) => pt.bao({ type: 'assistant', session_id: phien, message: { content: [{ type: 'tool_use', name, input }] } });
  const baoLoiCongCu = (text: string) => pt.bao({ type: 'user', session_id: phien, message: { content: [{ type: 'tool_result', is_error: true, content: [{ type: 'text', text }] }] } });

  const catCon = catLichSu(hoiThoai);
  if (catCon !== hoiThoai) hoiThoai.splice(0, hoiThoai.length, ...catCon);
  hoiThoai.push({ role: 'user', content: o.cau });
  let daBoCongCuLa = false;

  for (let luot = 0; luot < (o.tranLuot ?? TRAN_LUOT); luot++) {
    if (signal.aborted) return { ok: false, loi: 'Đã dừng.' };
    const suKien: SuKienLuot[] = [];
    try {
      await pt.goiLuot({
        messages: gonAnh(hoiThoai),
        tools: congCu.map((c) => ({ name: c.name, description: c.description, inputSchema: c.inputSchema })),
        huongDan: o.huongDan,
        ...(o.ngayGio ? { ngayGio: o.ngayGio } : {}),
      }, (e) => suKien.push(e), signal);
    } catch (e) {
      if (signal.aborted) return { ok: false, loi: 'Đã dừng.' };
      // Máy chủ CHƯA biết tool mới của app (chưa deploy danh sách trắng) ⇒ bỏ đúng các tool đó, thử lại một lần.
      const la = e instanceof LoiLuot && e.ma === 'TRO_LY_CONG_CU_LA' ? (e.data as { la?: unknown } | undefined)?.la : null;
      if (!daBoCongCuLa && Array.isArray(la) && la.length) {
        daBoCongCuLa = true;
        const bo = new Set(la.map(String));
        congCu = congCu.filter((c) => !bo.has(c.name) && !bo.has(`${TIEN_TO_CTLT}${c.name}`));
        luot--;
        continue;
      }
      return { ok: false, loi: (e as Error).message || 'Không gọi được máy chủ.' };
    }

    const loi = suKien.find((e): e is Extract<SuKienLuot, { type: 'error' }> => e.type === 'error');
    if (loi) return { ok: false, loi: loi.error };
    const xong = suKien.find((e): e is Extract<SuKienLuot, { type: 'done' }> => e.type === 'done');
    if (!xong) return { ok: false, loi: 'Mất kết nối với máy chủ giữa chừng — gửi lại câu hỏi.' };

    hoiThoai.push(...xong.append);
    for (const m of xong.append) if (m.role === 'assistant' && typeof m.content === 'string' && m.content.trim()) baoChu(m.content.trim());

    if (xong.stop === 'end' || xong.stop === 'max_steps') return { ok: true };
    if (xong.stop === 'continue') continue;

    // ── tool_calls: chạy trên máy những lời gọi máy chủ GIAO (khung tool_call), trả lỗi cho lời gọi còn treo ──
    const daTra = new Set(xong.append.map(traTu).filter(Boolean));
    const duocGiao = new Map(suKien.filter((e): e is Extract<SuKienLuot, { type: 'tool_call' }> => e.type === 'tool_call').map((e) => [e.id, e]));
    const cuoi = [...xong.append].reverse().find((m) => m.role === 'assistant') as Extract<TinCuongMini, { role: 'assistant' }> | undefined;
    const tenCho = new Set(congCu.map((c) => c.name));
    for (const c of cuoi?.tool_calls ?? []) {
      if (daTra.has(c.id)) continue;
      if (signal.aborted) return { ok: false, loi: 'Đã dừng.' };
      const giao = duocGiao.get(c.id);
      const ngan = c.function.name.startsWith(TIEN_TO_CTLT) ? c.function.name.slice(TIEN_TO_CTLT.length) : '';
      if (!giao || !ngan || !tenCho.has(ngan)) {
        hoiThoai.push({ role: 'tool', tool_call_id: c.id, content: `LỖI: công cụ "${c.function.name}" không được phép trong trình dựng.` });
        continue;
      }
      baoGoi(c.function.name, giao.args);
      let kq: KetQuaCongCu;
      try { kq = await o.pt.goiCongCu(ngan, giao.args ?? {}); } catch (e) { kq = { text: `LỖI: ${(e as Error).message}`, anh: [], loi: true }; }
      hoiThoai.push({ role: 'tool', tool_call_id: c.id, content: kq.text || '(trống)', ...(kq.anh.length ? { anh: kq.anh } : {}) });
      if (kq.loi) baoLoiCongCu(kq.text);
    }
  }
  return { ok: false, loi: `Đã chạm trần ${o.tranLuot ?? TRAN_LUOT} lượt cho câu này — nhờ tiếp bằng một câu ngắn hơn.` };
}

/** Đọc luồng SSE (`data: {json}\n\n`, dòng `:` là nhịp tim) ⇒ từng sự kiện. */
export async function docSse(luong: ReadableStream<Uint8Array>, nhan: (e: SuKienLuot) => void): Promise<void> {
  const dec = new TextDecoder();
  const doc = luong.getReader();
  let dem = '';
  for (;;) {
    const { value, done } = await doc.read();
    if (value) dem += dec.decode(value, { stream: true });
    let i: number;
    while ((i = dem.indexOf('\n\n')) >= 0) {
      const khung = dem.slice(0, i);
      dem = dem.slice(i + 2);
      const du = khung.split('\n').filter((d) => d.startsWith('data:')).map((d) => d.slice(5).trimStart()).join('\n');
      if (!du) continue;
      try { nhan(JSON.parse(du) as SuKienLuot); } catch { /* khung hỏng ⇒ bỏ */ }
    }
    if (done) return;
  }
}

/** Kết quả MCP `tools/call` ({content:[text|image], isError}) ⇒ chữ + ảnh cho tin `role:'tool'`. */
export function tuKetQuaMcp(r: unknown): KetQuaCongCu {
  const o = (r && typeof r === 'object' ? r : {}) as { content?: unknown; isError?: unknown };
  const ds = Array.isArray(o.content) ? o.content as Array<Record<string, unknown>> : [];
  const text = ds.filter((k) => k.type === 'text').map((k) => String(k.text ?? '')).join('\n');
  const anh = ds.filter((k) => k.type === 'image' && typeof k.data === 'string' && /^image\/(png|jpeg|webp)$/.test(String(k.mimeType)))
    .slice(0, 6).map((k) => ({ media_type: String(k.mimeType), data: String(k.data) }));
  return { text, anh, loi: o.isError === true };
}
