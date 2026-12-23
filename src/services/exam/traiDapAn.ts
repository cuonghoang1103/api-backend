/**
 * "Câu này các đề chấm khác nhau" (23/12/2026). Cùng một câu nằm ở nhiều đề của một môn mà đáp án không giống nhau, và chưa
 * có nguồn chắc chắn để chọn. Lời chú được dựng lúc xem lời giải, từ đề đang có trong CSDL, không ghi vào tệp đề: sửa đề xong là
 * lời chú tự đúng theo.
 *
 * CHỈ nối vào `explanation` ở những chỗ đã được phép trả lời giải. Lời chú nêu đáp án của cả các đề khác, nên người đang thi tính
 * giờ một đề trong nhóm thì không thấy.
 */
import { prisma } from '../../config/database.js';
import { deHien } from './deAn.js';
import { deDangThi } from './khoaDeDangThi.js';
import { loaiDe, nhanDe, soDe, type DeTho } from './loaiDe.js';
import { logger } from '../../utils/logger.js';

type CauSo = { prompt: string; options: unknown; correctIndexes?: number[] | null };
export type CauCoLoiGiai = CauSo & { explanation: string | null };
const veAnh = (s: string) => (s.includes('|||') ? s.split('|||')[0] : s.split('<div class="ml-vi"')[0]);
/** Phần luật này PHẢI giống scripts/_exam-trung.mjs (scripts/exam-trung.test.mjs so hai bản trên toàn kho đề). */
export const chu = (s: unknown) => veAnh(String(s ?? '')).replace(/<\/?(?:div|p|span|strong|em|b|i|u|code|pre|sub|sup|br)\b[^>]*>/g, '').replace(/\s+/g, '').toLowerCase();
const phuongAn = (q: CauSo) => (Array.isArray(q.options) ? q.options as Array<{ text?: string } | null> : []).map((o) => String(o?.text ?? ''));
export function khoaCau(q: CauSo): string | null {
  const de = chu(q.prompt); const pa = phuongAn(q).map(chu);
  if (!de || pa.length < 2 || new Set(pa).size !== pa.length) return null;
  return [de, ...pa.sort()].join('¦');
}
export const dapCau = (q: CauSo) => { const pa = phuongAn(q); return (q.correctIndexes ?? []).map((i) => chu(pa[i])).sort().join('¦'); };
export function nhomTrai<Q extends CauSo>(cau: Array<{ de: string | number; q: Q }>): Map<string, Array<{ de: string | number; q: Q }>> {
  const nhom = new Map<string, Array<{ de: string | number; q: Q }>>();
  for (const x of cau) { const k = x.q.correctIndexes?.length ? khoaCau(x.q) : null; if (k) nhom.set(k, [...(nhom.get(k) ?? []), x]); }
  return new Map([...nhom].filter(([, v]) => {
    if (new Set(v.map((x) => dapCau(x.q))).size < 2) return false;
    const theoDe = new Map<string | number, Set<string>>();
    for (const x of v) theoDe.set(x.de, (theoDe.get(x.de) ?? new Set()).add(dapCau(x.q)));
    return [...theoDe.values()].every((s) => s.size === 1);
  }));
}

// ── Lời chú ──
const thoat = (s: string) => s.replace(/&(?!(?:[a-z]+|#\d+|#x[\da-f]+);)/gi, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const gon = (s: string) => { const t = s.replace(/<[^<>]+>/g, ' ').replace(/\s+/g, ' ').trim(); return t.length > 70 ? `${t.slice(0, 68).replace(/&[^;\s]{0,8}$/, '').trim()}…` : t; };
const haiVe = (s: string): [string, string] => { const [a, b] = s.split('|||'); return [a, b?.trim() ? b : a]; };
const noi = (ds: string[], va: string) => (ds.length < 2 ? ds.join('') : `${ds.slice(0, -1).join(', ')} ${va} ${ds[ds.length - 1]}`);

export interface TheoDapAn { dap: string; de: DeTho[] }
/** Hai câu [Anh, Việt], chữ cái tính theo thứ tự phương án của câu đang xem. */
export function loiChu(q: CauSo, theo: TheoDapAn[]): [string, string] {
  const pa = phuongAn(q); const khoa = pa.map(chu);
  const moiDe = theo.flatMap((x) => x.de); const so = moiDe.map((e) => soDe(e));
  const dungSo = moiDe.every((e) => loaiDe(e) === 'FE') && so.every(Boolean) && new Set(so).size === so.length;
  const nhan = moiDe.map(nhanDe); const trungNhan = new Set(nhan).size !== nhan.length;
  const en: string[] = []; const vi: string[] = [];
  for (const { dap, de } of theo) {
    const vt = dap.split('¦').map((d) => khoa.indexOf(d)).filter((i) => i >= 0).sort((a, b) => a - b);
    const chon = (v: 0 | 1) => noi(vt.map((i) => `${String.fromCharCode(65 + i)} (${thoat(gon(haiVe(pa[i])[v]))})`), v ? 'và' : 'and');
    if (dungSo) {
      const ds = de.map((e) => soDe(e)!).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
      en.push(`Paper${ds.length > 1 ? 's' : ''} ${noi(ds, 'and')} mark${ds.length > 1 ? '' : 's'} ${chon(0)}.`);
      vi.push(`Đề số ${noi(ds, 'và')} chọn ${chon(1)}.`);
    } else {
      const ten = de.map((e) => haiVe(nhanDe(e)).map((t) => (trungNhan && e.code ? `${t} (${e.code})` : t)));
      en.push(`${chon(0)}: ${ten.map((t) => thoat(t[0])).join('; ')}.`);
      vi.push(`${chon(1)}: ${ten.map((t) => thoat(t[1])).join('; ')}.`);
    }
  }
  return [
    `Papers mark this question differently. ${en.join(' ')} No sure source settles it yet, so learn the reason, not the letter.`,
    `Câu này các đề chấm khác nhau. ${vi.join(' ')} Chưa có nguồn chắc chắn để chọn, nên hãy hiểu lý do, đừng học thuộc chữ cái.`,
  ];
}
/** Nối lời chú vào lời giải mà giữ nguyên khuôn hai thứ tiếng đang có. */
export function noiLoiChu(goc: string | null | undefined, [en, vi]: [string, string]): string {
  const g = String(goc ?? ''); const p = (nhan: string, s: string) => `<p><strong>${nhan}</strong> ${s}</p>`;
  const a = p('Note:', en); const b = p('Lưu ý:', vi);
  if (g.includes('|||')) { const [x, ...y] = g.split('|||'); return `${x}${a}|||${y.join('|||')}${b}`; }
  return `${g}<div class="ml-en">${a}</div><div class="ml-vi">${b}</div>`;
}

// ── Đọc từ CSDL ──
type ThanhVien = { id: number; examId: number; prompt: string; imageUrl: string | null; dap: string; exam: DeTho };
const HAN = 10 * 60_000;
const nho = new Map<number, { luc: number; v: Promise<Map<string, ThanhVien[]>> }>();
/** Chỉ dùng trong test. */
export const quenTraiDapAn = () => nho.clear();

async function docNhom(courseId: number): Promise<Map<string, ThanhVien[]>> {
  const ds = await prisma.examQuestion.findMany({
    where: { kind: 'MCQ', exam: { courseId, ...(await deHien()) } },
    select: { id: true, examId: true, prompt: true, imageUrl: true, options: true, correctIndexes: true, exam: { select: { kind: true, peType: true, code: true, title: true, source: true } } },
    orderBy: [{ examId: 'asc' }, { sortOrder: 'asc' }],
  });
  return new Map([...nhomTrai(ds.map((q) => ({ de: q.examId, q })))].map(([k, v]) => [k, v.map(({ q }) => ({ id: q.id, examId: q.examId, prompt: q.prompt, imageUrl: q.imageUrl, dap: dapCau(q), exam: q.exam }))]));
}
async function nhomCuaMon(courseId: number): Promise<Map<string, ThanhVien[]>> {
  const co = nho.get(courseId);
  if (co && Date.now() - co.luc < HAN) return co.v;
  const v = docNhom(courseId); nho.set(courseId, { luc: Date.now(), v });
  v.catch(() => nho.delete(courseId));
  return v;
}

/** Trả lại chính danh sách, câu nào các đề chấm khác nhau thì lời giải có thêm lời chú. Lỗi đọc CSDL ⇒ lời giải như cũ. */
export async function themTraiDapAn<Q extends CauCoLoiGiai>(courseId: number | null | undefined, userId: number, ds: Q[]): Promise<Q[]> {
  if (!courseId || !ds.length) return ds;
  try {
    const nhom = await nhomCuaMon(courseId);
    if (!nhom.size) return ds;
    const co = ds.map((q) => { const k = q.correctIndexes?.length ? khoaCau(q) : null; return k ? nhom.get(k) : undefined; });
    if (!co.some(Boolean)) return ds;
    const thi = await deDangThi(userId);
    return ds.map((q, i) => {
      const tv = co[i];
      if (!tv || (thi && tv.some((x) => thi.coCau(x)))) return q;
      const theo = new Map<string, Map<number, DeTho>>();
      for (const x of tv) theo.set(x.dap, (theo.get(x.dap) ?? new Map()).set(x.examId, x.exam));
      return { ...q, explanation: noiLoiChu(q.explanation, loiChu(q, [...theo].map(([dap, de]) => ({ dap, de: [...de.values()] })))) };
    });
  } catch (e) {
    logger.warn('[exam] không dựng được lời chú trái đáp án', { error: (e as Error).message });
    return ds;
  }
}
