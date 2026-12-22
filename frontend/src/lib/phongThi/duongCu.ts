/** Đổi địa chỉ cũ của phòng thi sang trang môn mới. Hàm thuần, test ở phongThi.test.ts. */
const mot = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
const LOAI: Record<string, string> = { FE: 'fe', READING: 'fe', PE: 'pe', SPEAKING: 'pe', PT: 'pt', pe: 'pe', fe: 'fe', 'tien-bo': 'tien-bo' };

/** /exam?course=X&kind=Y&section=Z và /exam/mo-phong?course=X&tab=pe. Không có mã môn hợp lệ ⇒ null. */
export function duongCu(q: Record<string, string | string[] | undefined>): string | null {
  const ma = mot(q.course).trim();
  if (!/^[A-Za-z][A-Za-z0-9-]{1,79}$/.test(ma)) return null;
  const p = new URLSearchParams();
  const chuong = mot(q.section);
  const the = /^\d+$/.test(chuong) ? 'chuong' : LOAI[mot(q.kind)] ?? LOAI[mot(q.tab)];
  if (the) p.set('the', the);
  if (/^\d+$/.test(chuong)) p.set('chuong', chuong);
  const s = p.toString();
  return `/exam/${ma}${s ? `?${s}` : ''}`;
}
