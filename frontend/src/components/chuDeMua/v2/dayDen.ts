/** Dây đèn Noel vẽ sẵn thành ảnh lặp ngang: 4 khối nền ảnh thay cho 160 thẻ (mỗi lần trang tính lại kiểu là phải duyệt hết số thẻ đó). */
const MAU = ['#ff4d57', '#ffc233', '#2fd07c', '#4aa8ff'];
export interface AnhDen { nen: string; sang: string[]; rong: number; cao: number }
export function veDayDen(toi: boolean, nho: boolean): AnhDen {
  const O = nho ? 34 : 46, N = 12, W = O * N, H = nho ? 18 : 28, D = Math.min(2, window.devicePixelRatio || 1), bw = nho ? 3.5 : 4.5, bh = nho ? 4 : 5.5, vong = nho ? 7 : 11;
  const tam = (f: (c: CanvasRenderingContext2D) => void) => { const v = document.createElement('canvas'); v.width = W * D; v.height = H * D; const c = v.getContext('2d')!; c.scale(D, D); f(c); return v.toDataURL(); };
  const bong = (c: CanvasRenderingContext2D, i: number, dam: number, quang: boolean) => {
    const x = i * O + O / 2, y = vong - 1 + (nho ? 3 : 4), m = MAU[i % 4]; c.globalAlpha = dam;
    if (quang) { const g = c.createRadialGradient(x, y + bh, 1, x, y + bh, bh * 2.6); g.addColorStop(0, m + 'cc'); g.addColorStop(1, m + '00'); c.fillStyle = g; c.fillRect(x - 16, y - 8, 32, 32); }
    const g = c.createRadialGradient(x - bw * 0.35, y + bh * 0.6, 0.5, x, y + bh, bh * 1.2); g.addColorStop(0, '#fff'); g.addColorStop(0.45, m); g.addColorStop(1, m); c.fillStyle = g; c.beginPath(); c.moveTo(x - bw * 0.6, y); c.bezierCurveTo(x - bw * 1.3, y + bh, x - bw * 0.8, y + bh * 2, x, y + bh * 2); c.bezierCurveTo(x + bw * 0.8, y + bh * 2, x + bw * 1.3, y + bh, x + bw * 0.6, y); c.fill(); c.globalAlpha = 1;
  };
  return {
    rong: W, cao: H,
    nen: tam((c) => { for (let i = 0; i < N; i++) { c.strokeStyle = toi ? '#4f8f68' : '#2f6b46'; c.lineWidth = 2; c.beginPath(); c.moveTo(i * O, -2); c.quadraticCurveTo(i * O + O / 2, vong * 2, (i + 1) * O, -2); c.stroke(); c.fillStyle = '#3b5145'; c.fillRect(i * O + O / 2 - 3, vong - 1, 6, nho ? 3.5 : 5); bong(c, i, 0.42, false); } }),
    sang: [0, 1, 2].map((k) => tam((c) => { for (let i = k; i < N; i += 3) bong(c, i, 1, true); })),
  };
}
