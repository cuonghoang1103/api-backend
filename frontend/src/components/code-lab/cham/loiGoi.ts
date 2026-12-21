/**
 * Lời gọi của kiểm mẫu, dạng cho NGƯỜI đọc (22/12/2026) — chỉ để HIỂN THỊ, máy chấm vẫn chạy nguyên `kiem.goi`.
 *
 * `goi` của đề dsa-interview bọc sẵn hàm dựng cây/danh sách (`__cay`, `__ds`…) và mã sinh đầu vào lớn; vài bộ khác để kết quả
 * trong biến nội bộ (`__KQ`). In thẳng ra là người học thấy ruột máy chấm thay vì ca kiểm.
 */
import type { Kiem } from './kieu';

/** `s[mo]` là "(" ⇒ vị trí ")" khớp, bỏ qua ngoặc trong chuỗi; không khớp ⇒ -1. */
function dongNgoac(s: string, mo: number): number {
  let sau = 0;
  let nhay = '';
  for (let i = mo; i < s.length; i++) {
    const c = s[i];
    if (nhay) { if (c === '\\') i++; else if (c === nhay) nhay = ''; continue; }
    if (c === '"' || c === "'" || c === '`') nhay = c;
    else if (c === '(') sau++;
    else if (c === ')' && --sau === 0) return i;
  }
  return -1;
}

/** `__raDs(f(__ds([1,2])))` ⇒ `f([1,2])`: bỏ vỏ bốn hàm dựng dữ liệu, giữ bên trong. */
function boVo(s: string): string {
  const m = /\b__(?:raCay|cay|raDs|ds)\(/.exec(s);
  if (!m) return s;
  const mo = m.index + m[0].length - 1;
  const dong = dongNgoac(s, mo);
  return dong < 0 ? s : boVo(s.slice(0, m.index) + s.slice(mo + 1, dong) + s.slice(dong + 1));
}

/** null ⇒ không có gì đáng in (dòng mô tả của kiểm đã nói đủ). `ham` = tên hàm người học, nếu đề khai. */
export function loiGoiDep(k: Kiem, ham?: string): string | null {
  const goi = typeof k.goi === 'string' ? k.goi.trim() : '';
  if (!goi) return null;
  const lon = !!(k.du as { sinh?: unknown } | undefined)?.sinh || /\b__s\b/.test(goi);
  let chu = goi;
  if (lon || /\bfunction __/.test(goi)) {
    // Thân kiểm bọc trong IIFE: phần người đọc cần là biểu thức của `return` cuối cùng.
    const cuoi = goi.slice(goi.lastIndexOf('return ') + 7).replace(/;?\s*\}\)\(\)\s*;?$/, '').trim();
    if (lon) {
      const ten = ham ?? /(?:^|[^.\w$])((?!__|R\b)[A-Za-z$][\w$]*)\(/.exec(boVo(cuoi))?.[1];
      return ten ? `${ten}(…)  // đầu vào lớn, tự sinh` : null;
    }
    chu = cuoi.startsWith('(') && dongNgoac(cuoi, 0) === cuoi.length - 1 ? cuoi.slice(1, -1) : cuoi;
  }
  chu = boVo(chu).replace(/\b__module\(/g, 'require(');
  if (/\b__\w/.test(chu)) return null;
  const chuanBi = typeof k.chuanBi === 'string' ? k.chuanBi.trim() : '';
  return (chuanBi && !/\b__\w/.test(chuanBi) ? `${chuanBi}\n` : '') + chu;
}
