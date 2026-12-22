/** Bộ đệm LRU có trần theo BYTE và theo số mục. Vượt trần thì bỏ mục lâu không dùng nhất; mục to hơn cả trần thì không giữ. */
export function taoLruByte<V>(o: { tranByte: number; tranMuc?: number; coCua: (v: V) => number }) {
  const dem = new Map<string, { v: V; co: number }>(); const dangTao = new Map<string, Promise<V>>(); let tong = 0;
  const bo = (k: string) => { const c = dem.get(k); if (c) { tong -= c.co; dem.delete(k); } };
  const lay = (k: string): V | undefined => { const c = dem.get(k); if (!c) return undefined; dem.delete(k); dem.set(k, c); return c.v; };
  const dat = (k: string, v: V): void => {
    bo(k); const co = o.coCua(v); if (co > o.tranByte) return;
    dem.set(k, { v, co }); tong += co;
    for (const x of dem.keys()) { if (tong <= o.tranByte && dem.size <= (o.tranMuc ?? Infinity)) break; bo(x); }
  };
  return {
    lay, dat,
    /** Có thì trả ngay, chưa có thì tạo; nhiều người hỏi cùng lúc chỉ tạo một lần. Tạo hỏng thì không nhớ. */
    layHoacTao(k: string, tao: () => Promise<V>): Promise<V> {
      const co = lay(k); if (co !== undefined) return Promise.resolve(co);
      const dang = dangTao.get(k); if (dang) return dang;
      const p = tao().then((v) => { dat(k, v); return v; }).finally(() => dangTao.delete(k));
      dangTao.set(k, p); return p;
    },
    get byte() { return tong; }, get muc() { return dem.size; },
  };
}
/** Chuỗi JS chiếm tối đa 2 byte một ký tự (chữ Việt luôn là 2), cộng phần vỏ của mục. */
export const byteChuoi = (s: string): number => s.length * 2 + 100;
