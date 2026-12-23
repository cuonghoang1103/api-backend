/**
 * TÌM BẰNG TỪ KHOÁ TRONG RAM (BM25) — phần THUẦN, không DB, không mạng (23/12/2026).
 *
 * Dùng chung cho: tìm khoá/bài theo chủ đề của CuongMini chat (`khoaTheoChuDe.ts`) và tìm đoạn trong một khoá của gia sư
 * (`courseTutor.caKhoa.ts`). Vì sao không dùng vector: kho embedding đang có là model tiếng Anh, tìm câu tiếng Việt kéo nhầm
 * môn (đo 10/09/2026, xem `ai.service.ts › maMonTrongCau`); từ khoá bỏ dấu + giữ nguyên định danh thì chính xác và rẻ.
 *
 * Chỉ mục chỉ giữ SỐ (mảng Uint32 đóng gói) + bảng từ; chữ của tài liệu do nơi gọi tự giữ hoặc đọc lại từ CSDL.
 */

/** Bỏ dấu + chữ thường. `đ` không tách được bằng NFD nên đổi riêng. */
export const boDauThuong = (s: string): string =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

/** Từ viết có ký hiệu: gộp thành một từ, nếu không thì mất ký hiệu là mất nghĩa ("C++" thành "c", "CI/CD" thành "ci" và "cd"). */
const KY_HIEU: Array<[RegExp, string]> = [
  [/(?<![a-z0-9])c\+\+/g, ' cpp '], [/(?<![a-z0-9])c#/g, ' csharp '], [/(?<![a-z0-9])f#/g, ' fsharp '], [/\.net(?![a-z0-9])/g, ' dotnet '],
  [/(?<![a-z0-9])ci\s*[/-]\s*cd(?![a-z0-9])/g, ' cicd '], [/(?<![a-z0-9])tcp\s*\/\s*ip(?![a-z0-9])/g, ' tcp ip tcpip '],
  [/(?<![a-z0-9])(node|next|express|vue|nest|three|socket)\.(js|io)(?![a-z0-9])/g, ' $1$2 $1 '],
];
const LA_HAN = /[\u3040-\u30ff\u3400-\u9fff]/;

/**
 * Câu ⇒ danh sách từ đã bỏ dấu. Định danh lập trình giữ NGUYÊN một từ (`useEffect` ⇒ `useeffect`) và thêm các mảnh ≥ 3 chữ của nó, nên
 * gõ "effect" cũng ra (`kemManh = false` cho câu hỏi: mảnh không phải ý riêng). Chữ Hán/Kana tách từng chữ (không có dấu cách để tách từ).
 */
export function tachTu(cau: string, kemManh = true): string[] {
  const ra: string[] = [];
  const manh = new Set<string>();
  if (kemManh) for (const m of cau.matchAll(/[A-Za-z_$][A-Za-z0-9_$]*/g)) {
    const t = m[0];
    if (!/[a-z][A-Z]|[A-Za-z]_[A-Za-z]/.test(t)) continue;
    for (const p of t.split(/(?<=[a-z0-9])(?=[A-Z])|[_$]+/)) if (p.length >= 3) manh.add(p.toLowerCase());
  }
  let s = boDauThuong(cau);
  for (const [re, thay] of KY_HIEU) s = s.replace(re, thay);
  for (const m of s.matchAll(/[\p{L}\p{N}_$]+/gu)) {
    if (LA_HAN.test(m[0])) ra.push(...m[0]); else if (m[0].length <= 40) ra.push(m[0]);
  }
  ra.push(...manh);
  return ra;
}

export interface TaiLieu { tu: string[] }
/** `diem` = BM25; `phu` = phần trọng số câu hỏi mà tài liệu này khớp (0–1). */
export interface KetQuaTim { doc: number; diem: number; phu: number }

/** Một ý của câu hỏi: khớp bất kỳ cách viết nào trong `cach` là được; mỗi cách là một cụm từ phải có đủ. `nang` = hệ số (mặc định 1). */
export interface YTim { cach: string[][]; nang?: number }

const K1 = 1.2; const B = 0.6;

export class ChiMucBm25 {
  private readonly ma = new Map<string, number>();
  private readonly dau: Uint32Array;
  /** Mỗi ô: số tài liệu << 8 | số lần (trần 255). */
  private readonly o: Uint32Array;
  private readonly dai: Uint16Array;
  private readonly tb: number;
  readonly soDoc: number;

  constructor(ds: Iterable<TaiLieu>) {
    const tam: number[][] = []; const dai: number[] = []; let tong = 0; let i = 0; let so = 0;
    for (const d of ds) {
      const dem = new Map<number, number>();
      for (const t of d.tu) {
        let id = this.ma.get(t); if (id === undefined) { id = tam.length; this.ma.set(t, id); tam.push([]); }
        dem.set(id, (dem.get(id) ?? 0) + 1);
      }
      for (const [id, n] of dem) { tam[id]!.push((i << 8) | Math.min(255, n)); so++; }
      dai.push(Math.min(65_535, d.tu.length)); tong += d.tu.length; i++;
    }
    this.soDoc = i; this.dai = Uint16Array.from(dai); this.tb = i ? tong / i : 1;
    this.dau = new Uint32Array(tam.length + 1); this.o = new Uint32Array(so);
    let v = 0; tam.forEach((ds2, id) => { this.dau[id] = v; for (const x of ds2) this.o[v++] = x; }); this.dau[tam.length] = v;
  }

  /** Số byte ước lượng (bảng từ của V8 tốn khoảng 90 byte một mục). */
  get byte(): number { return this.o.byteLength + this.dau.byteLength + this.dai.byteLength + this.ma.size * 90; }
  get soTu(): number { return this.ma.size; }

  idf(t: string): number {
    const id = this.ma.get(t); const n = id === undefined ? 0 : this.dau[id + 1]! - this.dau[id]!;
    return Math.log(1 + (this.soDoc - n + 0.5) / (n + 0.5));
  }
  co(t: string): boolean { return this.ma.has(t); }

  private diemCum(cum: string[]): Map<number, number> {
    let ra: Map<number, number> | null = null;
    for (const t of cum) {
      const id = this.ma.get(t); if (id === undefined) return new Map();
      const idf = this.idf(t); const nay = new Map<number, number>();
      for (let k = this.dau[id]!; k < this.dau[id + 1]!; k++) {
        const x = this.o[k]!; const doc = x >>> 8; const tf = x & 255;
        if (ra && !ra.has(doc)) continue;
        nay.set(doc, (ra?.get(doc) ?? 0) + (idf * tf * (K1 + 1)) / (tf + K1 * (1 - B + (B * this.dai[doc]!) / this.tb)));
      }
      ra = nay; if (!ra.size) break;
    }
    return ra ?? new Map();
  }

  /** Tìm theo các Ý. Ý không có trong kho vẫn tính vào mẫu số của `phu`, nên câu hỏi lạ sẽ có `phu` thấp. */
  tim(y: YTim[], toiDa = 50): KetQuaTim[] {
    const diem = new Map<number, number>(); const khop = new Map<number, number>(); let tong = 0;
    for (const { cach, nang = 1 } of y) {
      if (!cach.length) continue;
      const nangY = nang * Math.max(...cach.map((c) => Math.max(...c.map((t) => this.idf(t)))));
      tong += nangY;
      const tot = new Map<number, number>();
      for (const c of cach) for (const [doc, d] of this.diemCum(c)) if (d > (tot.get(doc) ?? 0)) tot.set(doc, d);
      for (const [doc, d] of tot) { diem.set(doc, (diem.get(doc) ?? 0) + d * nang); khop.set(doc, (khop.get(doc) ?? 0) + nangY); }
    }
    return [...diem].map(([doc, d]) => ({ doc, diem: d, phu: tong ? khop.get(doc)! / tong : 0 }))
      .sort((a, b) => b.diem - a.diem || a.doc - b.doc).slice(0, toiDa);
  }
}
