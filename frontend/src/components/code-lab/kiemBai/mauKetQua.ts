/** KẾT QUẢ MẪU của một đề, gom về một chỗ để so: ví dụ của đề, các ca trong tests/, chữ in ra của kiểm mẫu Python, ví dụ bóc từ thân đề cũ. Hàm thuần. */
import { pickLang } from '@/lib/utils';
import type { CodeExercise } from '@/types/code-lab';
import { extractExamples, looksLikeHtml } from '../problemParse';
import { soKetQua, tachDong } from './soKetQua';

export interface Mau { /** chữ gõ vào, rỗng = không có */ nhap: string; ra: string; /** giá trị hàm trả về, không phải chữ in ra màn hình */ giaTri?: true }
const TRAN = 12; const RUT_GON = /… \([^()\n]*(tests\/[\w./-]+\.out)\)\s*$/; const KHONG_NHAP = /^\s*\((?:no input|không nhập gì)\)\s*$/i;
export function layMau(ex: Pick<CodeExercise, 'examplesJson' | 'starterCodeJson' | 'problemHtml' | 'problemHtmlVi' | 'testsJson'>, lang: 'vi' | 'en'): Mau[] {
  const tj = ex.testsJson; const giaTri = !!tj && ['js', 'module', 'ts', 'py'].includes(tj.loai) && !tj.kiem?.some((k) => k.kiem === 'chay'); const ra: Mau[] = []; const co = new Set<string>(); const them = (nhap: string, x: string) => { const k = tachDong(x).join('\n'); if (!k || co.has(`${tachDong(nhap).join('\n')}\u0000${k}`) || ra.length >= TRAN) return; co.add(`${tachDong(nhap).join('\n')}\u0000${k}`); ra.push({ nhap, ra: x, ...(giaTri ? { giaTri } : {}) }); };
  const tep = new Map((ex.starterCodeJson ?? []).map((f) => [f.name, f.code]));
  for (const e of ex.examplesJson ?? []) {
    const vao = pickLang(e.input ?? '', lang); const r = pickLang(e.output ?? '', lang); const rut = RUT_GON.exec(r)?.[1]; const nhap = KHONG_NHAP.test(vao) ? '' : vao;
    if (!rut) them(nhap, r); else if (tep.has(rut)) them(tep.get(rut.replace(/\.out$/, '.in')) ?? nhap, tep.get(rut)!); // bản cụt mà so thì bài đúng cũng bị báo lệch
  }
  for (const n of [...tep.keys()].filter((x) => /^tests\/.+\.out$/.test(x)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))) them(tep.get(n.replace(/\.out$/, '.in')) ?? '', tep.get(n)!);
  for (const k of ex.testsJson?.loai === 'py' ? ex.testsJson.kiem ?? [] : []) if (!k.an && k.kiem === 'chay' && typeof k.mongDoi === 'string') them(typeof k.nhap === 'string' ? k.nhap : '', k.mongDoi);
  if (!ra.length) { const than = (lang === 'vi' && ex.problemHtmlVi) || pickLang(ex.problemHtml ?? '', lang) || ''; for (const e of extractExamples(than, looksLikeHtml(than) ? 'html' : 'md').examples) them(e.input ?? '', e.output ?? ''); }
  return ra;
}
/** So một phần dán vào với một mẫu. */
export const soMau = (m: Mau, chu: string) => soKetQua(m.ra, chu, { nhap: m.nhap, giaTri: m.giaTri });
/** Người học dán kết quả của ca khác: trả số ca khớp, không ca nào khớp thì giữ ca đang mở. */
export function timCa(mau: readonly Mau[], chu: string, dang: number): number { const khop = (i: number) => !!mau[i] && soMau(mau[i], chu).khop; if (khop(dang)) return dang; const i = mau.findIndex((_, j) => khop(j)); return i < 0 ? dang : i; }
