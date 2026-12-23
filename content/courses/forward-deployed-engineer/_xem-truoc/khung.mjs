class S { constructor(vi, en) { this.vi = vi; this.en = en; } }
export const s = (vi, en = vi) => new S(vi, en);
const chon = (o, n) => (o instanceof S ? o[n] : Array.isArray(o) ? o.map((x) => chon(x, n)) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).filter(([k, v]) => !(k === 'dichTu' && n === 'vi') && v !== undefined).map(([k, v]) => [k, chon(v, n)])) : o);
/** lt: [[câu vi, dòng vi, câu en, dòng en]…]; mx: [tên, mẫu, [[mảnh, nghĩa]…]]; h: [hỏi, [đúng, sai, sai], vì sao] — đúng đứng đầu, xep-dap-an rải lại. */
export const lt = (...ds) => ({ cau: ds.map(([a, b, c, d]) => ({ cau: s(a, c), mau: s(b, d) })) });
export const mx = (...ds) => ({ kieu: 'mo-xe', muc: ds.map(([ten, mau, truong]) => ({ ten, mau, truong: truong.map(([t, nghia]) => ({ v: '', t, nghia })) })) });
export const dem = (tieuDe, moTa, ...nhom) => ({ kieu: 'dem', tieuDe, moTa, nhom: nhom.map(([ten, so, ghiChu]) => ({ ten, ghiChu, so })) });
export const h = (hoi, dapAn, vi) => ({ hoi, dapAn, dung: 0, vi });
export const bai = (o) => ({ trangThai: 'da-soat', vi: chon(o, 'vi'), en: chon(o, 'en') });
