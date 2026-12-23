/**
 * Tìm môn và đề (EX-04): bỏ dấu, "CSD 201" = "csd201", mỗi từ khớp riêng, "kỳ 5" là một điều kiện, gõ sai một ký tự của mã
 * môn thì gợi ý mã đúng. Hàm thuần, dùng chung cho trang chọn môn và ô tìm đề trong trang môn.
 */
export const boDau = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

/** Câu gõ ⇒ các từ khoá: gộp mã môn có khoảng trắng ("csd 201"), học kỳ ("sp 26") và "kỳ 5" / "term 5". */
export function tachTu(cau: string): string[] {
  return boDau(cau)
    .replace(/\b(?:ky|term|hoc ky)\s*(\d)\b/g, ' ky$1 ')
    .replace(/\b(sp|su|fa)\s+(?:20)?(\d{2})\b/g, '$1$2')
    .replace(/\b(sp|su|fa)20(\d{2})\b/g, '$1$2')
    .replace(/\b([a-z]{3})[\s-]+(\d{3}[a-z]?)\b/g, '$1$2')
    .split(/[^a-z0-9.#+]+/).filter(Boolean);
}

/** Chuỗi để so của một môn, dựng một lần. */
export const chuoiTim = (phan: Array<string | null | undefined>) => ` ${boDau(phan.filter(Boolean).join(' ')).replace(/\|\|\|/g, ' ')} `;

/** Mỗi từ phải khớp. Từ hai ký tự phải trùng đầu một chữ, một ký tự phải là cả chữ, để "c" không khớp mọi môn. */
export const khop = (chuoi: string, tu: string[]) => tu.every((t) => (t.length < 3 || /^ky\d$/.test(t) ? new RegExp(`[^a-z0-9]${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}${t.length === 1 || /^ky\d$/.test(t) ? '(?![a-z0-9])' : ''}`).test(chuoi) : chuoi.includes(t)));

/** Khoảng cách sửa có tính đổi chỗ hai ký tự liền nhau; dừng sớm khi quá 1. */
function lechMot(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  const [dai, ngan] = a.length > b.length ? [a, b] : [b, a];
  return dai.slice(i + 1) === ngan.slice(i);
}

/** Không có kết quả: mã môn gần nhất với một từ đã gõ. */
export function goiYMa(tu: string[], ma: string[]): string | null {
  for (const t of tu) {
    if (t.length < 4 || !/\d/.test(t)) continue;
    const c = ma.find((m) => lechMot(boDau(m), t)) ?? ma.find((m) => lechMot(boDau(m).replace(/[a-z]$/, ''), t));
    if (c) return c;
  }
  return null;
}
