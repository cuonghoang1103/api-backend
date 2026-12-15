/**
 * J3 — kho ảnh mặt nạ roto đã nạp (ImageBitmap) của một mục thư viện. Khung đọc qua IPC (`rotoKhung`, PNG L + alpha),
 * giữ tối đa ~96 khung gần nhất (mỗi khung 540p ≈ 2 MB khi giải nén).
 */
import type { RotoMeta } from '../../shared/matNaClip';
import type { KhoRoto } from './veMatNa';

const TOI_DA = 96;

export class KhoRotoMuc implements KhoRoto {
  private anh = new Map<string, ImageBitmap>();
  private dangNap = new Map<string, Promise<void>>();
  /** Gọi khi có khung mới nạp xong (khung xem vẽ lại). */
  khiNap: () => void = () => undefined;

  constructor(private mucId: string) {}

  lay(id: string, i: number): CanvasImageSource | null {
    const k = `${id}/${i}`;
    const a = this.anh.get(k);
    if (a) { this.anh.delete(k); this.anh.set(k, a); }
    return a ?? null;
  }

  /** Nạp `so` khung từ `tu` (đã có thì bỏ qua). Trả khi xong. */
  nap(r: RotoMeta, tu: number, so = 1): Promise<void> {
    const dau = Math.max(0, Math.min(r.n - 1, tu));
    const n = Math.max(1, Math.min(32, so, r.n - dau));
    let a = dau;
    while (a < dau + n && this.anh.has(`${r.id}/${a}`)) a += 1;
    if (a >= dau + n) return Promise.resolve();
    const k = `${r.id}/${a}+${dau + n - a}`;
    const cu = this.dangNap.get(k);
    if (cu) return cu;
    const p = (async () => {
      const ds = await window.ctlt.rotoKhung(this.mucId, r.id, a, dau + n - a);
      await Promise.all(ds.map(async (u8, j) => {
        if (!u8.length) return;
        const bm = await createImageBitmap(new Blob([u8 as BlobPart], { type: 'image/png' })).catch(() => null);
        if (bm) this.anh.set(`${r.id}/${a + j}`, bm);
      }));
      while (this.anh.size > TOI_DA) { const cuNhat = this.anh.keys().next().value as string; this.anh.get(cuNhat)?.close(); this.anh.delete(cuNhat); }
      this.khiNap();
    })().finally(() => this.dangNap.delete(k));
    this.dangNap.set(k, p);
    return p;
  }
}

const kho = new Map<string, KhoRotoMuc>();
export function khoRotoCua(mucId: string): KhoRotoMuc {
  let k = kho.get(mucId);
  if (!k) { k = new KhoRotoMuc(mucId); kho.set(mucId, k); }
  return k;
}
