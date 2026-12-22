/** Số kèm danh từ tiếng Anh: so(1, 'card', 'cards') → "1 card", so(3, 'card', 'cards') → "3 cards". */
export const so = (n: string | number, mot: string, nhieu: string): string => `${n} ${Number(n) === 1 ? mot : nhieu}`;
