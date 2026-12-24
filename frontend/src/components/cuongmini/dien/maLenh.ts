/**
 * MÃ CHẠY TRÊN CỬA SỔ. Mã thật, đúng cú pháp, mỗi dòng tối đa 22 ký tự. Mỗi mảnh là [chữ, loại]: k từ khoá · s chuỗi · n số · c ghi chú · còn lại là chữ thường.
 * Cỡ lớn hiện chữ, cỡ góc trang hiện vạch cùng độ dài. dien.test.ts đưa mã JavaScript và bash cho trình phân tích thật để chắc không sai cú pháp.
 */
export type Manh = readonly [string, ('k' | 's' | 'n' | 'c' | '')?]; export interface MotMa { tep: string; dong: ReadonlyArray<readonly Manh[]> }
export const MA = {
  js: { tep: 'tong.js', dong: [[['const ', 'k'], ['tong = ds']], [['  .filter(x => x > '], ['0', 'n'], [')']], [['  .reduce((a, b) =>']], [['    a + b, '], ['0', 'n'], [');']]] },
  java: { tep: 'Diem.java', dong: [[['for ', 'k'], ['('], ['int ', 'k'], ['i = '], ['0', 'n'], [';']], [['     i < n; i++) {']], [['  tong += diem[i];']], [['}']]] },
  sql: { tep: 'diem.sql', dong: [[['SELECT ', 'k'], ['ten, diem']], [['FROM ', 'k'], ['sinh_vien']], [['WHERE ', 'k'], ['diem >= '], ['8', 'n']], [['ORDER BY ', 'k'], ['diem '], ['DESC', 'k'], [';']]] },
  bash: { tep: 'don-log.sh', dong: [[['#!/bin/bash', 'c']], [['for ', 'k'], ['f '], ['in ', 'k'], ['*.log; '], ['do', 'k']], [['  gzip '], ['"$f"', 's']], [['done', 'k']]] },
} as const satisfies Record<string, MotMa>;
export type TenMa = keyof typeof MA;
/** Những màn không phải mã đang gõ: hiện dần theo số `viet`. */
export const MAN = {
  loi: { tep: 'lỗi', dong: [[['TypeError: Cannot', 'k']], [['read properties of', 'k']], [['null (reading '], ["'gia'", 's'], [')']], [['at tong.js:3:14', 'c']]] },
  chay: { tep: 'chạy thử', dong: [[['$ ', 'c'], ['node tong.js']], [['42', 'n']], [['$ ', 'c']]] },
  test: { tep: 'kiểm thử', dong: [[['✓ ', 'n'], ['adds items']], [['✓ ', 'n'], ['applies coupon']], [['✓ ', 'n'], ['empties cart']], [['3 passed', 'n']]] },
} as const satisfies Record<string, MotMa>;
export type TenMan = 'ma' | keyof typeof MAN;
const MAU: Record<string, string> = { k: '#ff9db5', s: '#ffd257', n: '#7fe0c2', c: '#8790bd', '': '#dbe4ff' };
const CO_CHU = 5.7; export const RONG_CHU = 3.42; const X0 = 6; const Y0 = 22.5; const CACH = 9;
const an = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Vẽ một màn. Mỗi mảnh nhớ nó bắt đầu từ ký tự thứ mấy (`data-tu`) và dài bao nhiêu, để gõ tới đâu hiện tới đó. */
export function veMan(m: MotMa, vach: boolean): { svg: string; tong: number } {
  let tong = 0; let svg = ''; m.dong.forEach((d, i) => { let cot = 0; for (const [chu, loai = ''] of d) { const lui = chu.length - chu.trimStart().length; const c = chu.trimStart(); const x = X0 + (cot + lui) * RONG_CHU; const y = Y0 + i * CACH; if (c) svg += vach ? `<rect data-tu="${tong + lui}" data-dai="${c.trimEnd().length}" x="${x}" y="${y - 4.6}" width="0" height="5" rx="1.8" fill="${MAU[loai]}"/>` : `<text data-tu="${tong + lui}" data-dai="${c.length}" data-chu="${an(c)}" x="${x}" y="${y}" font-size="${CO_CHU}" fill="${MAU[loai]}"/>`; tong += chu.length; cot += chu.length; } });
  return { svg, tong };
}
/** Con trỏ đứng ở đâu khi đã hiện `k` ký tự. */
export function conTro(m: MotMa, k: number): [number, number] { let con = k; for (let i = 0; i < m.dong.length; i += 1) { const dai = m.dong[i].reduce((a, [c]) => a + c.length, 0); if (con <= dai || i === m.dong.length - 1) return [X0 + Math.min(con, dai) * RONG_CHU + 0.8, Y0 + i * CACH]; con -= dai; } return [X0, Y0]; }
