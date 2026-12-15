/**
 * J3 — bộ vẽ mặt nạ clip bằng canvas 2D. MỘT bộ vẽ cho khung xem lẫn chuỗi PNG mặt nạ của bản xuất ⇒ hình dạng,
 * mềm viền, mở rộng / thu hẹp, đảo, cộng / trừ / giao giống hệt nhau ở hai phía.
 *
 * Kết quả: canvas W×H, mặt nạ nằm ở kênh ALPHA (màu trắng) — bản xuất ghi thẳng thành PNG, ffmpeg `alphaextract`.
 * Hiệu ứng trong vùng của khung xem (`veHieuUng`) dùng đúng công thức với `locHieuUngVung` (Gauss cùng σ, ô vuông cùng
 * lưới, chỉnh màu cùng ma trận CSS).
 */
import { coO, cssChinh, daGiacMatNa, khungRoto, sigmaMo, type HieuUngVung, type MatNaHinh, type VungMatNa } from '../../shared/matNaClip';
import type { HopKhung } from '../../shared/lenhMatNa';

/** Kho ảnh roto đã nạp: trả ảnh khung `i` của chuỗi `id` (null = chưa có ⇒ hình đó coi như rỗng ở lần vẽ này). */
export interface KhoRoto { lay(id: string, i: number): CanvasImageSource | null }

const tao = () => document.createElement('canvas');
function dat(cv: HTMLCanvasElement, w: number, h: number): CanvasRenderingContext2D {
  if (cv.width !== w) cv.width = w;
  if (cv.height !== h) cv.height = h;
  const c = cv.getContext('2d', { willReadFrequently: false })!;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
  c.filter = 'none';
  c.clearRect(0, 0, w, h);
  return c;
}

export class MayMatNa {
  private a = tao(); // hình thô (có lề)
  private b = tao(); // roto sau mở rộng / thu hẹp (có lề)
  private c = tao(); // sau mềm viền
  private d = tao(); // sau đảo
  private g = tao(); // vùng (ghép các hình)
  private e = tao(); // hiệu ứng
  private e2 = tao();
  private n = tao(); // ô vuông cỡ nhỏ

  /** Một hình ⇒ canvas W×H (alpha = độ phủ sau mềm viền + đảo; chưa nhân độ mờ). */
  private veHinh(m: MatNaHinh, tn: number, W: number, H: number, hop: HopKhung | null, kho: KhoRoto | null): HTMLCanvasElement {
    const s = Math.min(W, H) / 1080;
    const sigma = (m.mem * s) / 2;
    const no = m.no * s;
    const P = Math.ceil(sigma * 3 + Math.abs(no) + 2);
    const ca = dat(this.a, W + 2 * P, H + 2 * P);
    let nguon = this.a;
    ca.translate(P, P);
    ca.fillStyle = '#fff';
    ca.strokeStyle = '#fff';
    const ds = daGiacMatNa(m, tn, W, H);
    if (ds && ds.length >= 3) {
      const duong = () => { ca.beginPath(); ds.forEach(([x, y], i) => (i ? ca.lineTo(x, y) : ca.moveTo(x, y))); ca.closePath(); };
      duong();
      ca.fill();
      if (Math.abs(no) >= 0.25) {
        ca.lineJoin = 'round';
        ca.lineWidth = Math.abs(no) * 2;
        if (no < 0) ca.globalCompositeOperation = 'destination-out';
        duong();
        ca.stroke();
      }
    } else if (m.roto && hop && kho) {
      const i = khungRoto(m.roto, tn);
      const anh = i >= 0 ? kho.lay(m.roto.id, i) : null;
      if (anh) {
        ca.imageSmoothingEnabled = true;
        ca.imageSmoothingQuality = 'high';
        ca.drawImage(anh, hop.x * W, hop.y * H, hop.w * W, hop.h * H);
        if (Math.abs(no) >= 0.5) {
          // Mở rộng / thu hẹp mặt nạ ảnh: làm mờ Gauss σ = |no| / 1,5 rồi đặt ngưỡng ở mức ứng với mép dời đúng |no| px.
          const cb = dat(this.b, W + 2 * P, H + 2 * P);
          cb.filter = `blur(${(Math.abs(no) / 1.5).toFixed(2)}px)`;
          cb.drawImage(this.a, 0, 0);
          cb.filter = 'none';
          const im = cb.getImageData(0, 0, W + 2 * P, H + 2 * P);
          const px = im.data;
          const nguong = no > 0 ? 0.067 : 0.933;
          for (let k = 3; k < px.length; k += 4) px[k] = Math.max(0, Math.min(255, ((px[k] / 255 - nguong) / 0.08 + 0.5) * 255));
          cb.putImageData(im, 0, 0);
          nguon = this.b;
        }
      }
    }
    const cc = dat(this.c, W, H);
    if (sigma >= 0.3) cc.filter = `blur(${sigma.toFixed(2)}px)`;
    cc.drawImage(nguon, -P, -P);
    cc.filter = 'none';
    if (!m.dao) return this.c;
    const cd = dat(this.d, W, H);
    cd.fillStyle = '#fff';
    cd.fillRect(0, 0, W, H);
    cd.globalCompositeOperation = 'destination-out';
    cd.drawImage(this.c, 0, 0);
    return this.d;
  }

  /** Ghép các hình của MỘT vùng ⇒ canvas W×H (dùng ngay — lần gọi sau ghi đè). */
  veVung(v: VungMatNa, tn: number, W: number, H: number, hop: HopKhung | null, kho: KhoRoto | null): HTMLCanvasElement {
    const cg = dat(this.g, W, H);
    v.matNa.forEach((m, i) => {
      const h = this.veHinh(m, tn, W, H, hop, kho);
      cg.globalAlpha = m.doMo;
      if (i === 0 && m.phep === 'tru') { cg.globalAlpha = 1; cg.fillStyle = '#fff'; cg.fillRect(0, 0, W, H); cg.globalAlpha = m.doMo; }
      cg.globalCompositeOperation = i === 0 && m.phep !== 'tru' ? 'source-over' : m.phep === 'tru' ? 'destination-out' : m.phep === 'giao' ? 'destination-in' : 'source-over';
      cg.drawImage(h, 0, 0);
    });
    cg.globalAlpha = 1;
    cg.globalCompositeOperation = 'source-over';
    return this.g;
  }

  /** Hợp nhiều vùng (cùng hiệu ứng) vào `ra` — `ra` được xoá trước. */
  veTang(ds: VungMatNa[], tn: number, W: number, H: number, hop: HopKhung | null, kho: KhoRoto | null, ra: HTMLCanvasElement): void {
    const c = dat(ra, W, H);
    for (const v of ds) c.drawImage(this.veVung(v, tn, W, H, hop, kho), 0, 0);
  }

  /**
   * Chạy hiệu ứng lên ảnh `nguon` (W×H, khung đầy đủ) ⇒ canvas W×H (chưa cắt theo mặt nạ). Mép ảnh được kéo dài ra lề
   * trước khi làm mờ (như gblur của ffmpeg lặp điểm mép) — không thì mép khung bị tối / trong suốt.
   */
  veHieuUng(h: HieuUngVung, nguon: CanvasImageSource, W: number, H: number): HTMLCanvasElement {
    const ngan = Math.min(W, H);
    if (h.kieu === 'mo') {
      const sg = sigmaMo(h.manh, ngan);
      const P = Math.ceil(sg * 3) + 1;
      const c2 = dat(this.e2, W + 2 * P, H + 2 * P);
      c2.imageSmoothingEnabled = false;
      c2.drawImage(nguon, P, P, W, H);
      // Kéo dài 1 px mép ra lề (bốn cạnh + bốn góc).
      c2.drawImage(this.e2, P, P, W, 1, P, 0, W, P);
      c2.drawImage(this.e2, P, P + H - 1, W, 1, P, P + H, W, P);
      c2.drawImage(this.e2, P, 0, 1, H + 2 * P, 0, 0, P, H + 2 * P);
      c2.drawImage(this.e2, P + W - 1, 0, 1, H + 2 * P, P + W, 0, P, H + 2 * P);
      const c = dat(this.e, W, H);
      c.filter = `blur(${sg.toFixed(2)}px)`;
      c.drawImage(this.e2, -P, -P);
      c.filter = 'none';
      return this.e;
    }
    if (h.kieu === 'o-vuong') {
      const o = coO(h.co, ngan);
      const w = Math.ceil(W / o);
      const cN = Math.ceil(H / o);
      const cn = dat(this.n, w, cN);
      cn.imageSmoothingEnabled = true;
      cn.imageSmoothingQuality = 'high';
      cn.drawImage(nguon, 0, 0, W, H, 0, 0, w, cN);
      const c = dat(this.e, W, H);
      c.imageSmoothingEnabled = false;
      c.drawImage(this.n, 0, 0, w, cN, 0, 0, W, H);
      return this.e;
    }
    const c = dat(this.e, W, H);
    if (h.kieu === 'mau') { c.fillStyle = h.mau; c.fillRect(0, 0, W, H); return this.e; }
    if (h.kieu === 'chinh') c.filter = cssChinh(h);
    c.drawImage(nguon, 0, 0, W, H);
    c.filter = 'none';
    return this.e;
  }
}
