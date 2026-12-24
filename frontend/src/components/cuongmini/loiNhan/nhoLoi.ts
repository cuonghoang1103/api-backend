/** Trí nhớ của lời nhắn trên máy người dùng: câu vừa nói, lúc nói, số lần trong phiên, số lần bấm x hôm nay, lần ghé trước. Trình duyệt chặn lưu thì nhớ tạm trong trang. */
import { NHO_CAU } from './nhip';

const tam = new Map<string, string>(); type Noi = 'localStorage' | 'sessionStorage';
const doc = (k: string, o: Noi = 'localStorage'): string | null => { try { return window[o].getItem(k) ?? null; } catch { return tam.get(k) ?? null; } };
const ghi = (k: string, v: string, o: Noi = 'localStorage') => { try { window[o].setItem(k, v); } catch { tam.set(k, v); } };
const ngayMay = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

export const docGan = (): string[] => { try { const x: unknown = JSON.parse(doc('cm.loi.gan') ?? '[]'); return Array.isArray(x) ? x.filter((y): y is string => typeof y === 'string').slice(-NHO_CAU) : []; } catch { return []; } };
/** Ghi ngay lúc hiện. Mốc giờ dùng chung mọi tab nên mở mười tab cũng chỉ một lời nhắn mỗi lần. */
export function ghiDaNoi(id: string, nay: number): void { ghi('cm.loi.gan', JSON.stringify([...docGan().filter((x) => x !== id), id].slice(-NHO_CAU))); ghi('cm.loi.luc', String(nay)); ghi('cm.loi.lan', String(docLan() + 1), 'sessionStorage'); }
export const docLan = (): number => Number(doc('cm.loi.lan', 'sessionStorage')) || 0;
export const tuLanTruoc = (nay: number): number | null => { const l = Number(doc('cm.loi.luc')); return l > 0 && l <= nay ? nay - l : null; };
export function boHomNay(d: Date): number { const [n, s] = (doc('cm.loi.bo') ?? '').split('|'); return n === ngayMay(d) ? Number(s) || 0 : 0; }
export function ghiBo(d: Date): void { ghi('cm.loi.bo', `${ngayMay(d)}|${boHomNay(d) + 1}`); }
/** Số ngày vắng trước phiên này. Tính một lần đầu phiên rồi giữ, tải lại trang không mất. */
export function vangNgay(nay: number): number | null {
  const cu = doc('cm.loi.vang', 'sessionStorage'); if (cu !== null) { ghi('cm.loi.ghe', String(nay)); return cu === '' ? null : Number(cu); }
  const l = Number(doc('cm.loi.ghe')); const v = l > 0 ? Math.floor((nay - l) / 86_400_000) : null; ghi('cm.loi.ghe', String(nay)); ghi('cm.loi.vang', v === null ? '' : String(v), 'sessionStorage'); return v;
}
