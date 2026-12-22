/** Số ít, số nhiều và số thập phân cho các bảng chữ. Hàm THUẦN, không React: test nạp thẳng được. */
/** "1 lesson" · "2 lessons" (chỉ dùng trong bảng tiếng Anh). */
export const soIt = (n: number, mot: string, nhieu = `${mot}s`) => `${n} ${n === 1 ? mot : nhieu}`;

/** Số thập phân: 7,5 · 7.5 */
export const soThap = (n: number, l: 'vi' | 'en') => (l === 'vi' ? String(n).replace('.', ',') : String(n));
