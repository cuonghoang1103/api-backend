// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-web-security). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-security-as-a-developer-skill.mjs';
import c1 from './s01-injection.mjs';
const DA = { 0: c0, 1: c1 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
