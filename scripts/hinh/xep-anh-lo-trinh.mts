// Chạy LẠI sau mỗi lần `tu-vung-ai.mts --lap` (lệnh đó xếp theo cấp). ve-ai giữ thứ tự khai trong tệp ⇒ từ học trước được vẽ trước.
// Xếp lại scripts/hinh/ai/tu-vung.json theo thứ tự HỌC: JA theo cấp (600 từ đầu — user học Nhật trước, 29/11), EN theo ngày 1→60, EN theo ngày phần còn lại, rồi phần còn lại như cũ.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const chuanNghia = (s: string) => s.normalize('NFC').toLowerCase().replace(/\s*\([^)]*\)\s*/g, ' ').split(/[;|]/)[0]!.trim().replace(/\s+/g, ' ');
const khongDau = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
function tenAnh(nghia: string): string { const n = chuanNghia(nghia); const slug = khongDau(n).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40).replace(/-$/, '') || 'x'; return `ai-tu-${slug}-${createHash('sha1').update(n).digest('hex').slice(0, 4)}`; }
import { khoHtv } from '../../src/services/ctlanguage/hocTuVung.ts';
const F = new URL('./ai/tu-vung.json', import.meta.url).pathname;
const P: Record<string, string> = JSON.parse(readFileSync(F, 'utf8'));
const tuAnh = (lt: any) => lt.nhom.flatMap((n: any) => n.bai.flatMap((b: any) => b.tu.map((t: any) => (typeof t.anh === 'string' && t.anh.startsWith('ai-')) ? t.anh : (t.nghia ? tenAnh(t.nghia) : null)).filter(Boolean)));
const en = khoHtv('en'); const ja = khoHtv('ja');
const ngay = en.theoNgay!; const enNgay = tuAnh(ngay);
const nDau = tuAnh({ nhom: [{ bai: ngay.nhom.flatMap((n: any) => n.bai).slice(0, 60) }] }).length;
const thuTu = [...tuAnh(ja.theoCap).slice(0, 600), ...enNgay.slice(0, nDau), ...enNgay.slice(nDau), ...tuAnh(ja.theoCap), ...tuAnh(khoHtv('zh').theoCap)];
const ra: Record<string, string> = {}; let co = 0;
for (const s of thuTu) if (P[s] && !(s in ra)) { ra[s] = P[s]; co++; }
for (const [k, v] of Object.entries(P)) if (!(k in ra)) ra[k] = v;
console.log({ tong: Object.keys(P).length, xepTheoLoTrinh: co, tuNgay1den60: nDau, thieuAnhTrongTu: enNgay.length === 0 ? 'KHÔNG thấy trường anh' : 'ok' });
if (Object.keys(ra).length !== Object.keys(P).length) throw new Error('lệch số');
writeFileSync(F, JSON.stringify(ra, null, 1) + '\n');
