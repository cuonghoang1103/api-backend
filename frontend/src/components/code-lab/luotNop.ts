/**
 * Lượt nộp × đề đa ngôn ngữ (21/12/2026, mục 66 + 69 danh sách rà soát Code Lab).
 *
 * Mọi tệp của mọi ngôn ngữ nằm chung `files` (lưu/nộp một lần) — trang chỉ HIỆN tệp của ngôn ngữ đang chọn. Một lượt nộp
 * vì thế chứa cả tệp JS, Java lẫn Python lúc nộp. Ngôn ngữ CHẤM của lượt nằm ở `gradeKind`: 'java' (máy chấm máy chủ),
 * 'python' (Pyodide), còn lại là JavaScript (loại chấm gốc của đề: fn/js/react…).
 *
 * Trước đây nút "Nạp code" thay TOÀN BỘ `files` bằng code của lượt mà không hỏi, và không đổi tab ngôn ngữ: đang ở
 * Python mà nạp một lượt JS thì editor hiện tệp Python CŨ của lượt đó (thường là code khởi đầu), bản nháp Python đang gõ
 * mất luôn, còn code JS nằm khuất ở tab JS. Các hàm dưới đây là phần thuần (kiểm được bằng `npx tsx --test`).
 */
import type { CodeBlock } from '@/types/code-lab';

export type NgonLam = 'javascript' | 'java' | 'python';

export const TEN_NGON: Record<NgonLam, string> = { javascript: 'JavaScript', java: 'Java', python: 'Python' };

/** Tệp nào thuộc ngôn ngữ nào (theo đuôi tệp). */
export const laTepCua = (n: NgonLam) => (f: Pick<CodeBlock, 'name'>) =>
  n === 'java' ? /\.java$/i.test(f.name) : n === 'python' ? /\.py$/i.test(f.name) : !/\.(java|py)$/i.test(f.name);

/** Ngôn ngữ chấm của một lượt nộp, suy từ `gradeKind` (cột đã có sẵn — không cần đổi CSDL). */
export function ngonCuaLuot(s: { gradeKind: string | null | undefined }): NgonLam {
  const k = (s.gradeKind || '').toLowerCase();
  return k === 'java' ? 'java' : k === 'python' ? 'python' : 'javascript';
}

/** Mảng tệp hợp lệ của một lượt nộp (lượt trắc nghiệm/bảng lưu câu trả lời, không phải tệp). */
export function tepCuaLuot(code: unknown): CodeBlock[] {
  if (!Array.isArray(code)) return [];
  return code
    .filter((b): b is CodeBlock => !!b && typeof b === 'object' && typeof (b as CodeBlock).name === 'string' && typeof (b as CodeBlock).code === 'string')
    .map((b) => ({ name: b.name, language: b.language, code: b.code }));
}

/**
 * `files` mới sau khi nạp một lượt.
 *  - Đề MỘT ngôn ngữ (`ngon` = null): thay toàn bộ như cũ.
 *  - Đề đa ngôn ngữ: CHỈ thay tệp của ngôn ngữ lượt đó; bản nháp các ngôn ngữ khác giữ nguyên. Lượt không có tệp nào của
 *    ngôn ngữ đó (dữ liệu lạ) ⇒ không thay gì của ngôn ngữ ấy.
 */
export function filesSauKhiNap(hienTai: CodeBlock[], luot: CodeBlock[], ngon: NgonLam | null): CodeBlock[] {
  if (!ngon) return luot.map((b) => ({ ...b }));
  const cua = laTepCua(ngon);
  const moi = luot.filter(cua);
  if (!moi.length) return hienTai;
  return [...hienTai.filter((f) => !cua(f)), ...moi.map((b) => ({ ...b }))];
}

const chuanHoa = (ds: CodeBlock[]) =>
  ds.map((f) => `${f.name}\u0000${f.code.replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').trimEnd()}`).sort().join('\u0001');

/** Hai bộ tệp có cùng nội dung không (bỏ khác biệt khoảng trắng cuối dòng / CRLF). */
export function cungNoiDung(a: CodeBlock[], b: CodeBlock[]): boolean {
  return chuanHoa(a) === chuanHoa(b);
}

/**
 * Nạp lượt có làm MẤT bản đang soạn không? Có, khi bản hiện tại của ngôn ngữ đó (a) khác bản sắp nạp và (b) không phải
 * code khởi đầu nguyên vẹn (mất code khởi đầu thì chẳng mất gì). `khoiDau` = tệp khởi đầu của ngôn ngữ đó (rỗng = không biết).
 */
export function seMatBanNhap(hienTai: CodeBlock[], sauNap: CodeBlock[], ngon: NgonLam | null, khoiDau: CodeBlock[] = []): boolean {
  const loc = (ds: CodeBlock[]) => (ngon ? ds.filter(laTepCua(ngon)) : ds);
  const cu = loc(hienTai);
  const moi = loc(sauNap);
  if (!cu.length || cu.every((f) => !f.code.trim())) return false;
  if (cungNoiDung(cu, moi)) return false;
  if (khoiDau.length && cungNoiDung(cu, khoiDau)) return false;
  return true;
}

/**
 * Lượt ĐẠT nhanh nhất theo TỪNG ngôn ngữ. JS/Python chạy trong trình duyệt của người học (máy mỗi người một khác), Java
 * đo ở máy chấm máy chủ — gộp chung một "nhanh nhất" là so táo với cam.
 */
export function nhanhNhatTheoNgon<T extends { accepted: boolean; ms: number | null; gradeKind: string | null }>(luot: T[]): Array<{ ngon: NgonLam; luot: T }> {
  const tot = new Map<NgonLam, T>();
  for (const s of luot) {
    if (!s.accepted || s.ms == null) continue;
    const n = ngonCuaLuot(s);
    const cu = tot.get(n);
    if (!cu || s.ms < (cu.ms ?? Infinity)) tot.set(n, s);
  }
  const thuTu: NgonLam[] = ['javascript', 'java', 'python'];
  return thuTu.filter((n) => tot.has(n)).map((n) => ({ ngon: n, luot: tot.get(n)! }));
}

/** Lời giải chính thức có tệp của ngôn ngữ này không (đề đa ngôn ngữ thường chỉ có bản JS). */
export function loiGiaiCoNgon(solution: Pick<CodeBlock, 'name'>[], ngon: NgonLam): boolean {
  return solution.some(laTepCua(ngon));
}
