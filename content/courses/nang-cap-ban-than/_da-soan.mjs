// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-nang-cap-ban-than). Chương đã soạn thay chỗ chương khung cùng chỉ số.
// (06/12/2026: chưa có chương nào soạn xong — ghep.mjs sẽ ghi đè tệp này khi chương đầu tiên xong.)
const DA = {};
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
