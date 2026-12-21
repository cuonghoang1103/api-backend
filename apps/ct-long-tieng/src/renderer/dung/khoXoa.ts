/**
 * Kho miếng vá XOÁ VẬT & TÁI TẠO NỀN đã nạp (ImageBitmap + vị trí px nguồn) của một mục thư viện, và hàm vẽ miếng vá vào
 * khung ra — DÙNG CHUNG cho khung xem (`MatNaXem`) lẫn chuỗi PNG của bản xuất (`xuatMatNa`) ⇒ xem trước = bản xuất.
 */
import type { Clip, DuAn } from '../../shared/duAn';
import { hopVideoCuaClip, tinhTrangXoa } from '../../shared/lenhMatNa';
import { khungXoa, type KetXoa, type VungMatNa } from '../../shared/matNaClip';

const TOI_DA = 120;

export class KhoXoaMuc {
  private anh = new Map<string, { bm: ImageBitmap; x: number; y: number }>();
  private dangNap = new Map<string, Promise<void>>();
  khiNap: () => void = () => undefined;

  constructor(private mucId: string) {}

  lay(id: string, i: number): { bm: ImageBitmap; x: number; y: number } | null {
    const k = `${id}/${i}`;
    const a = this.anh.get(k);
    if (a) { this.anh.delete(k); this.anh.set(k, a); }
    return a ?? null;
  }

  nap(r: KetXoa, tu: number, so = 1): Promise<void> {
    const dau = Math.max(0, Math.min(r.n - 1, tu));
    const n = Math.max(1, Math.min(32, so, r.n - dau));
    let a = dau;
    while (a < dau + n && this.anh.has(`${r.id}/${a}`)) a += 1;
    if (a >= dau + n) return Promise.resolve();
    const k = `${r.id}/${a}+${dau + n - a}`;
    const cu = this.dangNap.get(k);
    if (cu) return cu;
    const p = (async () => {
      const ds = await window.ctlt.xoaVatKhung(this.mucId, r.id, a, dau + n - a);
      await Promise.all(ds.map(async (x, j) => {
        if (!x.png.length) return;
        const bm = await createImageBitmap(new Blob([x.png as BlobPart], { type: 'image/png' })).catch(() => null);
        if (bm) this.anh.set(`${r.id}/${a + j}`, { bm, x: x.x, y: x.y });
      }));
      while (this.anh.size > TOI_DA) { const cuNhat = this.anh.keys().next().value as string; this.anh.get(cuNhat)?.bm.close(); this.anh.delete(cuNhat); }
      this.khiNap();
    })().finally(() => this.dangNap.delete(k));
    this.dangNap.set(k, p);
    return p;
  }
}

const kho = new Map<string, KhoXoaMuc>();
export function khoXoaCua(mucId: string): KhoXoaMuc {
  let k = kho.get(mucId);
  if (!k) { k = new KhoXoaMuc(mucId); kho.set(mucId, k); }
  return k;
}

/** Miếng vá cần cho các vùng xoá đang hiệu lực ở giây nguồn `tn` (chỉ vùng đã tính và còn khớp). */
export function miengCan(d: Pick<DuAn, 'xuat'>, clip: Clip, vung: VungMatNa[], tn: number): Array<{ ket: KetXoa; i: number }> {
  const ra: Array<{ ket: KetXoa; i: number }> = [];
  for (const v of vung) {
    if (v.hieuUng.kieu !== 'xoa' || !v.hieuUng.ket || tinhTrangXoa(d, clip, v) !== 'khop') continue;
    const i = khungXoa(v.hieuUng.ket, tn);
    if (i >= 0) ra.push({ ket: v.hieuUng.ket, i });
  }
  return ra;
}

/**
 * Vẽ miếng vá của các vùng xoá (đã lọc hiệu lực) lên `ctx` (khung ra W×H) — chỗ video nằm trong khung tính bằng đúng công
 * thức của bản xuất (`hopVideoCuaClip`). Trả số miếng thiếu (chưa nạp xong) để khung xem vẽ lại khi có.
 */
export function veMiengVa(ctx: CanvasRenderingContext2D, d: Pick<DuAn, 'xuat'>, clip: Clip, vung: VungMatNa[], tn: number, W: number, H: number, R: number, k: KhoXoaMuc): number {
  let thieu = 0;
  for (const { ket, i } of miengCan(d, clip, vung, tn)) {
    const m = k.lay(ket.id, i);
    if (!m) { thieu += 1; continue; }
    const hop = hopVideoCuaClip(d, clip, tn, R, ket.rN, ket.cN);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(m.bm, (hop.x + (m.x / ket.rN) * hop.w) * W, (hop.y + (m.y / ket.cN) * hop.h) * H, (ket.pw / ket.rN) * hop.w * W, (ket.ph / ket.cN) * hop.h * H);
  }
  return thieu;
}
