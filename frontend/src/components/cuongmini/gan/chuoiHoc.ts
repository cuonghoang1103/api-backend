/** Sổ đúng, sai của người học trong lần ngồi học này. Thuần, có test. Chỉ nhớ trong trang: tải lại là sổ mới. */
export interface SoHoc { /** đúng liền */ dung: number; /** sai liền */ sai: number; luc: number; /** câu đã sai mà chưa sửa được */ no: readonly string[]; /** vừa sai một câu không rõ tên */ vuaSai: boolean; cauTruoc?: string }
export const SO_DAU: SoHoc = { dung: 0, sai: 0, luc: 0, no: [], vuaSai: false };
/** Nghỉ lâu hơn chừng này (ms) thì chuỗi cũ không tính nữa. */
export const GIU_CHUOI = 15 * 60_000;
export type MaKetQua = 'bai.dung' | 'bai.dung3' | 'bai.dung5' | 'bai.dung10' | 'bai.saiDung' | 'bai.sai' | 'bai.sai3';
/** Ghi một câu vừa chấm. `cau` là tên câu (nếu biết) để nhận ra "sai rồi làm đúng" cả khi quay lại sau vài câu khác. */
export function ghiKetQua(so0: SoHoc, k: 'dung' | 'sai', nay: number, cau?: string): { so: SoHoc; ma: MaKetQua } {
  const so = so0.luc && nay - so0.luc > GIU_CHUOI ? SO_DAU : so0;
  if (k === 'sai') { const sai = so.sai + 1; return { so: { dung: 0, sai, luc: nay, no: cau && !so.no.includes(cau) ? [...so.no, cau].slice(-60) : so.no, vuaSai: !cau, cauTruoc: cau }, ma: sai % 3 === 0 ? 'bai.sai3' : 'bai.sai' }; }
  /* làm lại đúng câu vừa đúng thì không cộng chuỗi */ const dung = cau && cau === so.cauTruoc && so.dung ? so.dung : so.dung + 1; const sua = cau ? so.no.includes(cau) : so.vuaSai; const moi = dung !== so.dung;
  const ma: MaKetQua = moi && dung % 10 === 0 ? 'bai.dung10' : moi && dung === 5 ? 'bai.dung5' : sua ? 'bai.saiDung' : moi && dung === 3 ? 'bai.dung3' : 'bai.dung';
  return { so: { dung, sai: 0, luc: nay, no: cau ? so.no.filter((x) => x !== cau) : so.no, vuaSai: false, cauTruoc: cau }, ma };
}
/** Chọn câu thứ mấy: đi hết lượt mới lặp. `trong` = chỉ được chọn trong mấy câu này. */
export function chonLoiHoc(n: number, gan: readonly number[], ngau = Math.random(), trong?: readonly number[]): number { const goc = trong ?? Array.from({ length: n }, (_, i) => i); const ds = goc.filter((i) => !gan.includes(i)); const d = ds.length ? ds : goc; return d[Math.min(d.length - 1, Math.floor(ngau * d.length))]; }
/** Ai diễn: con lớn, hoặc con nhỏ, không bao giờ cả hai. */
export const lenDuoc = ({ lon, nho }: { lon: boolean; nho: boolean }): 'lon' | 'nho' | null => (lon ? 'lon' : nho ? 'nho' : null);
