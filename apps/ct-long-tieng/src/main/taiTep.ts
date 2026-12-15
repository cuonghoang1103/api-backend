/**
 * Tải MỘT tệp model: tải tiếp phần dở (`.part` + Range), huỷ được, báo chập chờn, kiểm số byte + sha256 rồi mới đổi tên.
 * Không phụ thuộc Electron (nhận `fetch` tiêm vào) ⇒ test được bằng máy chủ http cục bộ. Lỗi mạng ⇒ câu tiếng Việt.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';

export type HamFetch = (url: string, init: { headers: Record<string, string>; signal: AbortSignal }) => Promise<Response>;

export class LoiTai extends Error {
  constructor(message: string, readonly kieu: 'mang' | 'huy' | 'sha' | 'may-chu' | 'dia') { super(message); }
}

/** sha256 của tệp (đọc theo luồng). */
export async function sha256Tep(p: string): Promise<string> {
  const h = crypto.createHash('sha256');
  for await (const c of fs.createReadStream(p, { highWaterMark: 4 << 20 })) h.update(c as Buffer);
  return h.digest('hex');
}

/** Lỗi mạng thô (Chromium net::ERR_*, Node ENOTFOUND…) ⇒ câu dễ hiểu. */
export function loiMangDeHieu(e: unknown, host: string): LoiTai {
  if (e instanceof LoiTai) return e;
  const m = String((e as Error)?.message ?? e) + String((e as { cause?: { code?: string } })?.cause?.code ?? '');
  if (/abort/i.test(m)) return new LoiTai('Đã huỷ tải.', 'huy');
  if (/NAME_NOT_RESOLVED|ENOTFOUND|EAI_AGAIN|INTERNET_DISCONNECTED|NETWORK_CHANGED|ADDRESS_UNREACHABLE|ENETUNREACH/i.test(m)) {
    return new LoiTai(`Không có mạng hoặc không tìm thấy máy chủ ${host}. Kiểm tra Internet rồi bấm Tải tiếp — phần đã tải được giữ lại.`, 'mang');
  }
  if (/TIMED_OUT|ETIMEDOUT|CONNECTION_(RESET|CLOSED|REFUSED|ABORTED|FAILED)|CONTENT_LENGTH_MISMATCH|INCOMPLETE_CHUNKED_ENCODING|EMPTY_RESPONSE|HTTP2_PROTOCOL_ERROR|ECONNRESET|ECONNREFUSED|socket|terminated|fetch failed|ERR_FAILED|chập chờn/i.test(m)) {
    return new LoiTai(`Mạng bị ngắt khi tải từ ${host}. Bấm Tải tiếp để tải nốt — phần đã tải được giữ lại.`, 'mang');
  }
  if (/BLOCKED/i.test(m)) return new LoiTai(`App chặn địa chỉ tải ${host} (không nằm trong danh sách nguồn chính thức).`, 'may-chu');
  if (/ENOSPC/i.test(m)) return new LoiTai('Ổ đĩa đầy — giải phóng dung lượng rồi tải lại.', 'dia');
  return new LoiTai(`Tải từ ${host} không được: ${m.slice(0, 160)}`, 'mang');
}

export interface TuyChonTai {
  url: string;
  dich: string;
  byte: number;
  sha256: string;
  fetch: HamFetch;
  signal?: AbortSignal;
  /** Báo số byte đã có (gồm phần dở trước đó). */
  bao?: (daTai: number) => void;
  /** Không nhận byte nào trong khoảng này ⇒ coi như đứt mạng. */
  choToiDaMs?: number;
}

/**
 * Tải `url` ⇒ `dich` (qua `dich.part`). Có `.part` ⇒ xin `Range` tải tiếp; máy chủ trả 200 ⇒ tải lại từ đầu.
 * Đủ byte ⇒ kiểm sha256; sai ⇒ XOÁ phần đã tải và ném lỗi `sha`. Lỗi mạng / huỷ ⇒ giữ `.part` để tải tiếp.
 */
export async function taiTep(o: TuyChonTai): Promise<void> {
  const host = (() => { try { return new URL(o.url).host; } catch { return o.url; } })();
  const part = `${o.dich}.part`;
  let co = (await fsp.stat(part).catch(() => null))?.size ?? 0;
  if (co > o.byte) { await fsp.rm(part, { force: true }); co = 0; }
  const ac = new AbortController();
  const huyNgoai = () => ac.abort();
  if (o.signal?.aborted) throw new LoiTai('Đã huỷ tải.', 'huy');
  o.signal?.addEventListener('abort', huyNgoai);
  let im: ReturnType<typeof setTimeout> | null = null;
  let chapChon = false;
  const henIm = () => {
    if (im) clearTimeout(im);
    im = setTimeout(() => { chapChon = true; ac.abort(); }, o.choToiDaMs ?? 45_000);
  };
  try {
    if (co < o.byte) {
      henIm();
      let r: Response;
      try {
        r = await o.fetch(o.url, { headers: { 'User-Agent': 'CT-Studio-app', ...(co > 0 ? { Range: `bytes=${co}-` } : {}) }, signal: ac.signal });
      } catch (e) { throw chapChon ? loiMangDeHieu(new Error('chập chờn'), host) : o.signal?.aborted ? new LoiTai('Đã huỷ tải.', 'huy') : loiMangDeHieu(e, host); }
      if (r.status === 416 && co > 0) { await fsp.rm(part, { force: true }); throw new LoiTai('Phần tải dở không khớp máy chủ — đã xoá, bấm Tải lại.', 'may-chu'); }
      if (!r.ok || !r.body) throw new LoiTai(`Máy chủ ${host} trả lỗi HTTP ${r.status} — thử lại sau.`, 'may-chu');
      const tiep = r.status === 206 && co > 0;
      if (!tiep) co = 0;
      const ghi = fs.createWriteStream(part, { flags: tiep ? 'a' : 'w' });
      const loiGhi = new Promise<never>((_, rej) => ghi.on('error', (e) => rej(loiMangDeHieu(e, host))));
      loiGhi.catch(() => undefined);
      try {
        const doc = r.body.getReader();
        o.bao?.(co);
        for (;;) {
          let kq: ReadableStreamReadResult<Uint8Array>;
          try { kq = await Promise.race([doc.read(), loiGhi]); } catch (e) {
            throw chapChon ? loiMangDeHieu(new Error('chập chờn'), host) : o.signal?.aborted ? new LoiTai('Đã huỷ tải.', 'huy') : loiMangDeHieu(e, host);
          }
          if (kq.done) break;
          henIm();
          co += kq.value.length;
          if (co > o.byte) throw new LoiTai(`Tệp trên ${host} lớn hơn dự kiến — nguồn đã đổi, không dùng.`, 'sha');
          if (!ghi.write(kq.value)) await Promise.race([new Promise<void>((res) => ghi.once('drain', () => res())), loiGhi]);
          o.bao?.(co);
        }
      } finally {
        await new Promise<void>((res) => ghi.end(() => res()));
      }
      if (co < o.byte) throw new LoiTai(`Mạng bị ngắt khi tải từ ${host} (mới được ${Math.round((co / o.byte) * 100)}%). Bấm Tải tiếp để tải nốt.`, 'mang');
    }
    if (im) clearTimeout(im);
    const sha = await sha256Tep(part);
    if (sha !== o.sha256) {
      await fsp.rm(part, { force: true });
      throw new LoiTai(`Tệp tải về sai mã kiểm tra sha256 (có thể bị hỏng hoặc bị tráo) — đã xoá. Bấm Tải lại.`, 'sha');
    }
    await fsp.rename(part, o.dich);
  } catch (e) {
    if (e instanceof LoiTai && e.kieu === 'sha') await fsp.rm(part, { force: true }).catch(() => undefined);
    throw e;
  } finally {
    if (im) clearTimeout(im);
    o.signal?.removeEventListener('abort', huyNgoai);
  }
}
