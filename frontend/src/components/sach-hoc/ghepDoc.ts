/**
 * Ghép các mảnh của bài xếp câu thành câu để ĐỌC: chữ Latin cách nhau một dấu cách, chữ Nhật và Trung viết liền.
 * Mảnh có thể mang phiên âm `{学|xué}`: giữ nguyên cho máy đọc, chỉ nhìn chữ gốc khi xét có cách hay không.
 * Không dùng để so đáp án.
 */
const LIEN = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々〜\u3000-\u303f\uff00-\uffef]/u;
const DAU_DONG = /^[.,!?;:…)\]”’]/;
const chuGoc = (s: string) => s.replace(/\{([^|{}]*)\|[^{}]*\}/g, '$1');

export function ghepDoc(manh: readonly string[]): string {
  let cau = '';
  for (const m of manh) {
    const x = m.trim();
    if (!x) continue;
    const truoc = [...chuGoc(cau)].at(-1), sau = [...chuGoc(x)][0] ?? '';
    cau += truoc === undefined || LIEN.test(truoc) || LIEN.test(sau) || DAU_DONG.test(x) ? x : ` ${x}`;
  }
  return cau;
}
