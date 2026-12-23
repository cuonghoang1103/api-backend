/** Linux & Bash — bộ dựng đề (tệp "_" ⇒ bộ xuất bỏ qua). Dùng lại jsBai của authentication-practice: đáp án mong đợi tính bằng cách CHẠY lời giải. */
import { doiDau, goi, jsBai as goc, nguon, tn } from '../../authentication-practice/nguon/_auth.mjs';

export { doiDau, goi, nguon, tn };
export const KHOA = 'linux-bash';
export const jsBai = (s) => ({ ...goc(s), the: ['linux', 'bash'] });
export const hien = (s) => `<pre>${String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>`;
