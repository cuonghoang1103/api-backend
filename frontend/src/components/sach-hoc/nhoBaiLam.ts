'use client';

/**
 * Nhớ bài làm dở của từng bài tập trên máy này (WEB-51, 22/12/2026) — tải lại trang không mất đáp án đã gõ/chọn.
 * Chỉ localStorage: điểm vẫn đồng bộ qua `useTienDo`, còn chữ đang gõ thì mỗi máy một bản. Kèm dấu của đề: bài tập được
 * sửa lại (thêm câu, đổi thứ tự) thì bản nhớ cũ bị bỏ, không gán nhầm đáp án sang câu khác. Chỉ sửa lời giải, gợi ý hay
 * đáp án chấp nhận thêm thì bản nhớ vẫn giữ.
 */
import { useEffect, useRef, useState } from 'react';
import { useCourse } from './tutorContext';

const khoa = (kho: string, id: string) => `${kho}:lam:${id}`;

/** Băm ngắn (djb2) — chỉ để biết đề có đổi không. */
function bam(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
const KHONG_PHAI_DE = new Set(['why', 'hint', 'answers']);

/** `<băm cả đề>.<băm phần người học trả lời>`. Bản nhớ ghi trước 29/12/2026 chỉ có nửa đầu. */
export function dauDe(items: unknown): string {
  return `${bam(JSON.stringify(items) ?? '')}.${bam(JSON.stringify(items, (k, v) => (KHONG_PHAI_DE.has(k) ? undefined : v)) ?? '')}`;
}

/** Đề đã sửa sau khi lên mạng mà câu nào vẫn ở chỗ đó, phương án nào vẫn đúng/sai như cũ ⇒ nhận cả dấu cũ (nửa đầu). */
const DAU_CU_VAN_HOP: Record<string, string> = {
  'a0d13-bt-trac-nghiem': '9f88qh', 'd12-noi-chon': '16utho2', 'gtd28-bt-chon': '1427wwh', 'gtd7-bt-chon': 'vn44jh',
  't3d6-noi-chon': 'e6dv0a', 't4d15-noi-chon': '1h2l59u', 't4d21-soat-6-luot': '1jef35y', 't4d22-viet-chon': 'i99al7',
  't4d29-bt-sua-loi': 'jogh4i', 't4d30-kt-ngu-phap-chon': '1srdlxf', 't4d7-wh-cleft-dich': '1t8myh8', 't5d1-bt-dich': '1hjt042',
  't5d1-np-chon': '192ffke', 't5d10-viet-mau-dong-tu': '1xaillj', 't5d17-bt-so-nhieu': '1qm42gz', 't5d25-bt-process': '16wb6r7',
  't5d25-kiem-cuoi': 'hh4qzg', 't5d25-muoi-hai-loi': '1937n9v', 't5d25-process': 'eeln5v', 't5d3-mao-tu-chon': '12dwrnq',
  't5d9-bt-so-sanh': '7k9sel', 't5d9-treo': '1gg29gv',
};
function hopDe(id: string, cu: string | undefined, nay: string): boolean {
  if (!cu) return false;
  const [caDe, traLoi] = cu.split('.');
  const [caDeNay, traLoiNay] = nay.split('.');
  return caDe === caDeNay || (!!traLoi && traLoi === traLoiNay) || DAU_CU_VAN_HOP[id] === caDe;
}

export function docBaiLam<T>(kho: string, id: string, dau: string): Partial<T> | null {
  try {
    const v = JSON.parse(localStorage.getItem(khoa(kho, id)) || 'null') as { d?: string; v?: Partial<T> } | null;
    return v && hopDe(id, v.d, dau) && v.v && typeof v.v === 'object' ? v.v : null;
  } catch { return null; }
}
/** Đã làm mấy câu ở lần làm dở nhớ trên máy (0 = chưa đụng tới, hoặc đề đã đổi). Đếm theo hình dạng bản nhớ của từng loại bài. */
export function demDaLam(kho: string, id: string, items: unknown): number {
  const v = docBaiLam<{ vals: string[]; pick: object; done: object; first: object }>(kho, id, dauDe(items));
  if (!v) return 0;
  if (Array.isArray(v.vals)) return v.vals.filter((x) => typeof x === 'string' && x.trim()).length;
  return Object.keys(v.pick ?? v.done ?? v.first ?? {}).length;
}
/** `v = null` ⇒ quên. */
export function ghiBaiLam(kho: string, id: string, dau: string, v: object | null): void {
  try {
    if (v) localStorage.setItem(khoa(kho, id), JSON.stringify({ d: dau, v }));
    else localStorage.removeItem(khoa(kho, id));
  } catch { /* chế độ riêng tư / bộ nhớ đầy: chỉ mất phần nhớ */ }
}
export function quenBaiLam(kho: string, ids: string[]): void {
  for (const id of ids) ghiBaiLam(kho, id, '', null);
}

/** Bản đã nhớ (đọc một lần lúc mở bài) + tự ghi lại mỗi khi `hienTai` đổi. `trong` = chưa làm gì ⇒ không để lại rác. */
export function useBanNho<T extends object>(id: string, items: unknown): { cu: Partial<T>; nho: (hienTai: T, trong: boolean) => void } {
  const kho = useCourse()?.storageKey ?? 'sach-hoc';
  const [dau] = useState(() => dauDe(items));
  const [cu] = useState<Partial<T>>(() => (typeof window === 'undefined' ? {} : docBaiLam<T>(kho, id, dau) ?? {}));
  const truoc = useRef<string | null>(null);
  const cho = useRef<{ v: T; trong: boolean } | null>(null);
  useEffect(() => {
    const x = cho.current;
    if (!x) return;
    const chuoi = x.trong ? '' : JSON.stringify(x.v);
    if (truoc.current === null) { truoc.current = chuoi; return; } // lần vẽ đầu: chưa ai làm gì
    if (truoc.current === chuoi) return;
    truoc.current = chuoi;
    ghiBaiLam(kho, id, dau, x.trong ? null : x.v);
  });
  return { cu, nho: (v, trong) => { cho.current = { v, trong }; } };
}
