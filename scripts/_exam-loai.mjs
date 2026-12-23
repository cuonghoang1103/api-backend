/**
 * Bản .mjs của hai luật trong src/services/exam/loaiDe.ts, cho seed và script (chạy được khi chưa build TypeScript).
 * Test `scripts/exam-loai.test.mjs` so hai bản với nhau trên mọi đề trong content/exams.
 */
const phanMa = (code) => String(code || '').toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);

/** Đề cuối kỳ nhập nhầm thành PE viết (EX-01). */
export function laFeLuuNhamPe(e) {
  if (e.kind !== 'PE' || e.peType !== 'WRITE') return false;
  const p = phanMa(e.code);
  if (p.includes('PE')) return false;
  return p.includes('FE') || (/^(SP|SU|FA)\d{2}$/.test(p[0] ?? '') && p.some((x) => x === 'WRITING' || x === 'READING' || x === 'LISTENING'));
}

/** Đạt từ 5,0 trên thang 10, đúng 5,0 là đạt; thang khác lấy một nửa (EX-07, chủ web chốt 22/12/2026). */
export function diemDat(tongDiem) {
  const t = Number(tongDiem) || 10;
  return t >= 8 && t <= 12 ? 5 : Math.round(t * 50) / 100;
}
