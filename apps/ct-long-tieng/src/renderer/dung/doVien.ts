/** Dò đường viền vùng không trong suốt của ảnh điểm (cho logo 3D đùn khối từ PNG). Thuần — có test. */

/** Đường viền vùng "đặc" của lưới nhị phân M×N ⇒ các vòng kín (toạ độ đỉnh lưới). Thuần — có test. */
export function doVien(dac: Uint8Array, M: number, N: number): Array<Array<[number, number]>> {
  const o = (x: number, y: number) => (x >= 0 && y >= 0 && x < M && y < N ? dac[y * M + x] : 0);
  const K = M + 1;
  // Cạnh có hướng, vùng đặc luôn nằm cùng một phía ⇒ vòng ngoài và vòng lỗ ngược chiều nhau.
  const ra = new Map<number, number[]>();
  const them = (x0: number, y0: number, x1: number, y1: number) => { const a = y0 * K + x0; const ds = ra.get(a); if (ds) ds.push(y1 * K + x1); else ra.set(a, [y1 * K + x1]); };
  for (let y = 0; y < N; y += 1) for (let x = 0; x < M; x += 1) {
    if (!dac[y * M + x]) continue;
    if (!o(x, y - 1)) them(x, y, x + 1, y);
    if (!o(x + 1, y)) them(x + 1, y, x + 1, y + 1);
    if (!o(x, y + 1)) them(x + 1, y + 1, x, y + 1);
    if (!o(x - 1, y)) them(x, y + 1, x, y);
  }
  const vong: Array<Array<[number, number]>> = [];
  for (const dau of [...ra.keys()]) {
    while (ra.get(dau)?.length) {
      const v: Array<[number, number]> = [];
      let a = dau;
      for (let buoc = 0; buoc < 4 * M * N + 8; buoc += 1) {
        v.push([a % K, Math.floor(a / K)]);
        const ds = ra.get(a);
        if (!ds?.length) break;
        a = ds.pop()!;
        if (a === dau) break;
      }
      if (v.length >= 4) vong.push(v);
    }
  }
  return vong;
}

/** Bớt điểm của vòng kín (Douglas–Peucker, sai số `eps` ô lưới). */
export function gonVong(v: Array<[number, number]>, eps: number): Array<[number, number]> {
  if (v.length < 8) return v;
  const giu = new Uint8Array(v.length);
  // Hai mốc xa nhau nhất theo x để cắt vòng thành hai nửa.
  let i0 = 0;
  let i1 = 0;
  v.forEach((p, i) => { if (p[0] < v[i0][0]) i0 = i; if (p[0] > v[i1][0]) i1 = i; });
  if (i0 === i1) return v;
  giu[i0] = 1; giu[i1] = 1;
  const n = v.length;
  const dp = (a: number, b: number) => {
    // đoạn a → b đi theo chiều tăng chỉ số (vòng)
    const dai = (b - a + n) % n;
    if (dai < 2) return;
    const [ax, ay] = v[a]; const [bx, by] = v[b];
    const L = Math.hypot(bx - ax, by - ay) || 1;
    let xa = 0; let ix = -1;
    for (let k = 1; k < dai; k += 1) {
      const [px, py] = v[(a + k) % n];
      const d = Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / L;
      if (d > xa) { xa = d; ix = (a + k) % n; }
    }
    if (xa > eps && ix >= 0) { giu[ix] = 1; dp(a, ix); dp(ix, b); }
  };
  dp(i0, i1); dp(i1, i0);
  return v.filter((_, i) => giu[i]);
}
