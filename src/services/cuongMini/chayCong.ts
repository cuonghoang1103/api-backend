/**
 * CHẠY MỘT LƯỢT CHẢY CHỮ TRÊN MỘT ĐIỂM (cổng + model) — dùng chung cho mọi bậc CuongMini (23/12/2026).
 *
 * Web có hai cổng trung gian: `gwai` (Claude, tuyến /v1/messages, mã cũ gọi là "rambo") và `modelapi` (tuyến /v1/chat/completions).
 * Ở đây có: hạn chờ chữ ĐẦU và hạn im lặng giữa chừng tách nhau, cầu dao theo từng điểm, số token thật cổng trả, tiền theo giá của đúng cổng đó.
 * Chọn điểm nào, theo thứ tự nào là việc của nơi gọi (`chatFree.ts`).
 */
import { toOpenAiContent, type ClaudeContentBlock } from '../claudeChat.js';
import { baoRamboHong, baoRamboOk, congAgent, gatewayKeyFor, gatewayRoot, ramboDangNghi, type MucSuyLuan } from '../llm/gateway.js';
import { GiuDauCau, laCauLoiTraLoiTuDo, laLoiTienHoacKhoa } from '../llm/cauLoiCong.js';
import { ghiGwaiHong, ghiPhucVu } from '../llm/soPhucVu.js';
import { logger } from '../../utils/logger.js';
import { tienCuaLuot } from './giaCong.js';
import { cauCuaNguoiHoi, LocRa } from './locRa.js';

export type Cong = 'gwai' | 'modelapi';
/** `muc`, `choChuDauMs` riêng cho điểm này (bỏ trống ⇒ theo yêu cầu). */
export interface Diem { cong: Cong; model: string; muc?: MucSuyLuan; choChuDauMs?: number }
export interface TinChat { role: 'user' | 'assistant'; content: string | ClaudeContentBlock[] }
export interface DungThat {
  cong: Cong; model: string; vao: number; ra: number; usd: number;
  /** Chạm trần độ dài. */
  biCat: boolean;
  /** Luồng đứt trước khi cổng báo xong ⇒ câu có thể cụt. */
  thieuKet: boolean;
}
export interface YeuCauChay {
  system: string;
  /** Hàm ⇒ dựng riêng cho từng điểm (vd PDF: gwai nhận tệp gốc, modelapi nhận chữ đã rút). */
  messages: TinChat[] | ((d: Diem) => Promise<TinChat[]> | TinChat[]); maxTokens: number; muc?: MucSuyLuan | null; nhietDo?: number;
  signal?: AbortSignal; choChuDauMs: number;
  /** Câu người dùng vừa hỏi, khi tin nhắn cuối còn lẫn ngữ cảnh; để biết họ có đang hỏi gốc gác của trợ lý không. */
  cauHoi?: string;
  /** Quá chừng này mà điểm đầu chưa ra chữ thì hỏi thêm điểm kế, ai ra chữ trước thì dùng. Bỏ trống ⇒ lần lượt từng điểm. */
  duaSauMs?: number;
  /** Tên đường cho bảng "cổng nào đang phục vụ" của quản trị. */
  duong?: string;
  /** Gọi đúng một lần khi model ĐÃ nhả chữ (kể cả gãy giữa chừng): số token và tiền của lượt. */
  khiXong?: (d: DungThat) => void;
}
export class LoiCong extends Error { constructor(m: string, readonly http?: number, readonly choMs?: number, readonly khoaHong = false) { super(m); } }

const IM_LANG_MS = 20_000;
const NGHI_MS = 60_000;
const nghi = new Map<string, { toi: number; lienTiep: number }>();
const khoa = (d: Diem) => `${d.cong}:${d.model}`;
/**
 * Cổng báo quá nhanh (429) ⇒ cả NHÓM model của cổng đó nghỉ. Đo 24/12/2026 trên modelapi: Haiku bị 429 thì mọi Claude của khoá đó cũng 429
 * (có lúc chỉ sau 4 câu trong 20 giây), còn nhóm GPT vẫn trả lời bình thường. Cổng không gửi `Retry-After`.
 */
const nhomNghi = new Map<string, number>(); let so429 = 0;
const nhom = (d: Diem) => `${d.cong}:${d.model.split(/[-.]/)[0]}`;
/** `Retry-After` là số giây hoặc một thời điểm. Kẹp 5–120 giây; không có ⇒ 20 giây. THUẦN. */
export function choTheoRetryAfter(v: string | null, nay = Date.now()): number {
  const n = v == null || !v.trim() ? NaN : /^\d+$/.test(v.trim()) ? Number(v) * 1000 : Date.parse(v) - nay;
  return Number.isFinite(n) ? Math.min(120_000, Math.max(5_000, n)) : 20_000;
}

export function diemDungDuoc(d: Diem, nay = Date.now()): boolean {
  if ((nhomNghi.get(nhom(d)) ?? 0) > nay || (nghi.get(khoa(d))?.toi ?? 0) > nay) return false;
  return d.cong === 'gwai' ? !!congAgent() && !ramboDangNghi() : !!gatewayKeyFor(d.model);
}
/** Chỉ cho test. */
export const xoaNghi = (): void => { nghi.clear(); nhomNghi.clear(); };

const chuCua = (c: TinChat['content']): number => (typeof c === 'string' ? c.length : c.reduce((n, b) => n + (b.type === 'text' ? b.text.length : 4500), 0));

function yeuCau(d: Diem, o: YeuCauChay, tin: TinChat[]): { url: string; headers: Record<string, string>; body: string } {
  if (d.cong === 'gwai') {
    const g = congAgent()!; const k = String(g.key);
    return {
      url: `${g.root}/v1/messages`, headers: { 'x-api-key': k, authorization: `Bearer ${k}`, 'anthropic-version': '2023-06-01', 'content-type': 'application/json', accept: 'text/event-stream' },
      body: JSON.stringify({ model: d.model, max_tokens: o.maxTokens, system: o.system, messages: tin, stream: true }),
    };
  }
  return {
    url: `${gatewayRoot()}/v1/chat/completions`, headers: { authorization: `Bearer ${gatewayKeyFor(d.model)}`, 'content-type': 'application/json', accept: 'text/event-stream' },
    body: JSON.stringify({
      model: d.model, max_tokens: o.maxTokens, stream: true, stream_options: { include_usage: true },
      messages: [{ role: 'system', content: o.system }, ...tin.map((m) => ({ role: m.role, content: toOpenAiContent(m.content) }))],
      ...(o.nhietDo === undefined ? {} : { temperature: o.nhietDo }), ...((d.muc ?? o.muc) && /^gpt-/.test(d.model) ? { reasoning_effort: d.muc ?? o.muc } : {}),
    }),
  };
}

/** Chảy chữ từ một điểm. Ném khi lỗi, quá hạn chờ chữ đầu, im lặng giữa chừng, hoặc trả lời trống. */
export async function* chayDiem(d: Diem, o: YeuCauChay): AsyncGenerator<string, void, unknown> {
  const huy = new AbortController(); const theoKhach = () => huy.abort();
  o.signal?.addEventListener('abort', theoKhach, { once: true }); if (o.signal?.aborted) huy.abort();
  let hen: NodeJS.Timeout | undefined; let quaHan = false; let kyTu = 0; let vao = 0; let ra = 0; let tin: TinChat[] = []; let ket = ''; let dauCau = ''; const giu = d.cong === 'gwai' ? new GiuDauCau() : null;
  const dat = (ms: number) => { clearTimeout(hen); hen = setTimeout(() => { quaHan = true; huy.abort(); }, ms); };
  try {
    tin = typeof o.messages === 'function' ? await o.messages(d) : o.messages;
    dat(d.choChuDauMs ?? o.choChuDauMs);
    const y = yeuCau(d, o, tin);
    const res = await fetch(y.url, { method: 'POST', headers: y.headers, body: y.body, signal: huy.signal });
    if (!res.ok || !res.body) {
      const thong = await res.text().catch(() => ''); const khoaHong = laLoiTienHoacKhoa(res.status, thong.slice(0, 600));
      throw new LoiCong(`HTTP ${res.status}`, res.status, res.status === 429 && !khoaHong ? choTheoRetryAfter(res.headers.get('retry-after')) : undefined, khoaHong);
    }
    const doc = new TextDecoder(); let dem = '';
    for await (const mau of res.body as unknown as AsyncIterable<Uint8Array>) {
      dem += doc.decode(mau, { stream: true });
      const dong = dem.split('\n'); dem = dong.pop() ?? '';
      for (const l of dong) {
        const tho = l.trim(); if (!tho.startsWith('data:')) continue;
        const raw = tho.slice(5).trim(); if (!raw || raw === '[DONE]') continue;
        let e: any; try { e = JSON.parse(raw); } catch { continue; }
        if (e.type === 'error' || e.error) { const m = String(e.error?.message ?? 'cổng báo lỗi').slice(0, 200); throw new LoiCong(m, undefined, undefined, laLoiTienHoacKhoa(null, m)); }
        const dung = e.usage ?? e.message?.usage;
        if (dung) {
          vao = Math.max(vao, Number(dung.prompt_tokens ?? 0), Number(dung.input_tokens ?? 0) + Number(dung.cache_read_input_tokens ?? 0) + Number(dung.cache_creation_input_tokens ?? 0));
          ra = Math.max(ra, Number(dung.completion_tokens ?? dung.output_tokens ?? 0));
        }
        ket = e.choices?.[0]?.finish_reason || e.delta?.stop_reason || ket;
        const t: string = e.choices?.[0]?.delta?.content || (e.type === 'content_block_delta' && e.delta?.type === 'text_delta' ? e.delta.text : '') || '';
        if (t) {
          clearTimeout(hen); if (dauCau.length <= 240) dauCau += t;
          const ra = giu ? giu.day(t) : t; if (ra) { kyTu += ra.length; yield ra; }
          dat(IM_LANG_MS);
        }
        // Chưa có chữ thì giữ nguyên hạn chờ chữ đầu: khung rỗng tới đều không có nghĩa là model đang trả lời.
      }
    }
    if (quaHan || huy.signal.aborted) throw new LoiCong('ngắt');
    if (giu && !kyTu && laCauLoiTraLoiTuDo(dauCau)) throw new LoiCong(`cổng trả câu báo lỗi: ${dauCau.trim().slice(0, 100)}`, undefined, undefined, laLoiTienHoacKhoa(null, dauCau));
    const con = giu?.tha(); if (con) { kyTu += con.length; yield con; }
    if (!kyTu) throw new LoiCong('trả lời trống');
    nghi.delete(khoa(d)); if (d.cong === 'gwai') baoRamboOk(); ghiPhucVu(o.duong, d.cong, d.model);
  } catch (err) {
    const khoaHong = err instanceof LoiCong && err.khoaHong;
    if (d.cong === 'gwai' && !o.signal?.aborted) ghiGwaiHong(o.duong, quaHan ? 'quá hạn chờ' : err);
    if (!o.signal?.aborted && !kyTu) {
      if (err instanceof LoiCong && err.http === 429 && !khoaHong) {
        nhomNghi.set(nhom(d), Date.now() + err.choMs!);
        logger.warn('[cuongmini] cổng báo quá nhanh, cho nhóm model nghỉ', { nhom: nhom(d), model: d.model, nghiGiay: Math.round(err.choMs! / 1000), lanThu: ++so429 });
        throw err; // không phạt model và không tính cổng hỏng: chỉ là đi quá nhanh
      }
      const n = (nghi.get(khoa(d))?.lienTiep ?? 0) + 1;
      // Một lượt chậm chưa nói lên gì; lỗi thật từ cổng, hoặc hai lượt chậm liền nhau ⇒ nghỉ.
      nghi.set(khoa(d), { lienTiep: n, toi: !quaHan || n >= 2 ? Date.now() + NGHI_MS : 0 });
      if (d.cong === 'gwai' && !quaHan) baoRamboHong({ khoaHong, lyDo: err instanceof Error ? err.message : String(err) });
    }
    throw quaHan ? new LoiCong(kyTu ? 'im lặng giữa chừng' : 'quá hạn chờ chữ đầu') : err;
  } finally {
    clearTimeout(hen); o.signal?.removeEventListener('abort', theoKhach); huy.abort();
    if (kyTu) {
      const v = vao || Math.round((o.system.length + tin.reduce((n, m) => n + chuCua(m.content), 0)) / 3); const r = ra || Math.round(kyTu / 3);
      o.khiXong?.({ cong: d.cong, model: d.model, vao: v, ra: r, usd: tienCuaLuot(d.cong, d.model, v, r), biCat: ket === 'length' || ket === 'max_tokens', thieuKet: !ket });
    }
  }
}

/**
 * Thử lần lượt các điểm tới khi có chữ. Đã chảy chữ rồi mới gãy ⇒ KẾT THÚC êm với phần đã có (không lặp lại câu trả lời qua model khác).
 * Trả `true` khi có câu trả lời. `khiLui` cho nơi gọi ghi log. Cổng báo 429 thì cả nhóm model đó nghỉ, nên các điểm cùng nhóm phía sau cũng bị bỏ qua.
 */
export async function* chayChuoi(ds: readonly Diem[], o: YeuCauChay, khiLui?: (d: Diem, loi: unknown, daChay: number) => void): AsyncGenerator<string, boolean, unknown> {
  const daThu = new Set<Diem>();
  for (const [i, d] of ds.entries()) {
    if (o.signal?.aborted) return false;
    if (daThu.has(d) || !diemDungDuoc(d)) continue;
    let n = 0; const loc = new LocRa(o.system, o.cauHoi ?? cauCuoi(o.messages), typeof o.messages === 'function' ? [] : cauCuaNguoiHoi(o.messages as never));
    let luong: AsyncGenerator<string, void, unknown> = chayDiem(d, o); let dau: IteratorResult<string, void> | null = null; let dung = d;
    try {
      const ke = o.duaSauMs ? ds.slice(i + 1).find((x) => !daThu.has(x) && diemDungDuoc(x) && nhom(x) !== nhom(d)) : undefined;
      if (ke) { const t = await dua(d, ke, o, () => { daThu.add(ke); }, khiLui); luong = t.luong; dau = t.dau; dung = t.diem; }
      for (let r = dau ?? await luong.next(); !r.done; r = await luong.next()) { n += r.value.length; const x = loc.day(r.value); if (x) yield x; }
      const c = loc.xong(); if (c) yield c; return true;
    } catch (e) {
      const c = n && !o.signal?.aborted ? loc.xong() : ''; if (c) yield c;
      if (o.signal?.aborted) return n > 0;
      khiLui?.(dung, e, n);
      if (n) return true;
    } finally { void luong.return?.().catch(() => {}); }
  }
  return false;
}
const cauCuoi = (m: YeuCauChay['messages']): string => { const c = typeof m === 'function' ? undefined : m.at(-1)?.content; return typeof c === 'string' ? c : ''; };

/**
 * ĐUA CHỮ ĐẦU: đo 24/12/2026, một phần mười số lượt chờ hơn 8 giây vì cổng đang nghẽn, trong khi cổng kia vẫn rảnh. Điểm đầu im quá `duaSauMs` thì hỏi thêm
 * điểm kế; ai ra chữ trước thì dùng, bên kia huỷ ngay (không tính là hỏng, không ghi tiền). Cả hai hỏng thì ném lỗi của điểm đầu.
 */
async function dua(a: Diem, b: Diem, o: YeuCauChay, daDungB: () => void, khiLui?: (d: Diem, loi: unknown, daChay: number) => void): Promise<{ luong: AsyncGenerator<string, void, unknown>; dau: IteratorResult<string, void>; diem: Diem }> {
  let thang: Diem | null = null;
  const mo = (d: Diem) => { const huy = new AbortController(); const theo = () => huy.abort(); o.signal?.addEventListener('abort', theo, { once: true }); const luong = chayDiem(d, { ...o, signal: huy.signal, khiXong: (x) => { if (thang === d) o.khiXong?.(x); } }); return { d, huy, luong, dau: luong.next().then((r) => ({ r, d })) }; };
  const x = mo(a); let hen: NodeJS.Timeout | undefined;
  const som = await Promise.race([x.dau.then((k) => k, (e: unknown) => ({ loi: e })), new Promise<null>((r) => { hen = setTimeout(() => r(null), o.duaSauMs); })]).finally(() => clearTimeout(hen));
  if (som) { thang = a; if ('loi' in som) throw som.loi; return { luong: x.luong, dau: som.r, diem: a }; }
  daDungB(); const y = mo(b);
  try {
    const k = await Promise.any([x.dau, y.dau]); thang = k.d; const thua = k.d === a ? y : x; thua.dau.catch(() => {}); thua.huy.abort(); void thua.luong.return().catch(() => {});
    return { luong: (k.d === a ? x : y).luong, dau: k.r, diem: k.d };
  } catch (e) { const loi = (e as AggregateError).errors ?? [e]; khiLui?.(b, loi[1], 0); throw loi[0]; }
}
