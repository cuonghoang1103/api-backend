/** Đồ dùng cho test chống regex chạy chậm: đo thời gian, và sinh chuỗi ngắn để so kết quả cũ với mới. */
import assert from 'node:assert/strict';

/** `fn` phải xong dưới `ms`. Đo tối đa ba lần, lấy số nhỏ nhất giữa đồng hồ và thời gian CPU: máy đang bận không được làm test đỏ.
 * Máy của GitHub chậm hơn Mac vài lần nên trần nhân ba khi có `CI`: mã chạy tuyến tính vẫn lọt, mã bùng nổ theo cấp số vẫn đỏ. */
export function nhanh(ten: string, fn: () => unknown, ms = 200): void {
  if (process.env.CI) ms *= 3;
  let min = Infinity;
  for (let i = 0; i < 3 && min >= ms; i++) {
    const t = performance.now(); const c = process.cpuUsage(); try { fn(); } catch { /* báo lỗi sớm cũng là nhanh */ }
    const d = process.cpuUsage(c); min = Math.min(min, performance.now() - t, (d.user + d.system) / 1000);
  }
  assert.ok(min < ms, `${ten}: ${min.toFixed(0)} ms (trần ${ms} ms)`);
}

/** `so` chuỗi ghép ngẫu nhiên từ `bang`, dài 0–`dai` mảnh. Hạt giống cố định nên lần nào chạy cũng như nhau. */
export function* ngauNhien(bang: string | string[], so: number, dai = 9): Generator<string> {
  const b = typeof bang === 'string' ? [...bang] : bang; let x = 2_463_534_242;
  const r = (n: number) => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) % n; };
  for (let i = 0; i < so; i++) yield Array.from({ length: r(dai + 1) }, () => b[r(b.length)]).join('');
}
