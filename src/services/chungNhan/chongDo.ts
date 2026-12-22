/**
 * Chống dò mã chứng nhận: chỉ đếm lượt tra KHÔNG ra tờ nào (404). `skipSuccessfulRequests` của express-rate-limit cộng trước
 * rồi trừ sau khi trả lời, nên cả lớp chung một IP mở cùng lúc một tờ đúng vẫn chạm trần; lỗi 5xx cũng bị tính là dò.
 */
export function taoChongDo(max = 30, cuaSo = 10 * 60_000, tranKhoa = 20_000) {
  const dem = new Map<string, { n: number; het: number }>();
  const lay = (k: string, luc: number) => { const d = dem.get(k); if (d && d.het <= luc) { dem.delete(k); return undefined; } return d; };
  return {
    /** Số giây còn bị chặn, 0 = được tra. */
    conChan(k: string, luc = Date.now()): number { const d = lay(k, luc); return d && d.n >= max ? Math.max(1, Math.ceil((d.het - luc) / 1000)) : 0; },
    ghiSai(k: string, luc = Date.now()): void {
      const d = lay(k, luc); if (d) { d.n++; return; }
      // Map giữ thứ tự thêm và mọi mục sống như nhau, nên mục đầu luôn là mục hết hạn sớm nhất.
      for (const [c, v] of dem) { if (v.het > luc && dem.size < tranKhoa) break; dem.delete(c); }
      dem.set(k, { n: 1, het: luc + cuaSo });
    },
    get size() { return dem.size; },
  };
}
