import { dich } from '../../../lib/dich';
/**
 * Kiểu dữ liệu chung của máy chấm Code Lab trong trình duyệt (đợt Academy 28/10/2026).
 * Lược đồ đầy đủ: content/codelab/README.md (+ web-foundations-practice/nguon/_luoc-do.mjs).
 */

/** Một kiểm (mục kiểm) như tác giả viết trong testsJson.kiem — để mở cho mọi loại. */
export interface Kiem {
  /** Chỉ số GỐC trong bộ kiểm đủ (máy chủ gắn) — kết quả Chạy thử/Nộp dùng nó. */
  i?: number;
  moTa: string;
  kiem?: string;
  an?: boolean;
  /** Chức năng (thang điểm) mà kiểm này thuộc về: `thangDiem[].ma`. */
  nhom?: string;
  [k: string]: unknown;
}

export interface ThangDiemMuc { ma: string; ten: string; diem: number; moTa?: string }

export interface TestsJson {
  loai: string;
  phienBan?: number;
  kiem?: Kiem[];
  thangDiem?: ThangDiemMuc[];
  /** Máy chủ gắn: tổng số kiểm của đề + số kiểm ẩn (chỉ chạy lúc Nộp). */
  soKiem?: number;
  soAn?: number;
  [k: string]: unknown;
}

export interface KetQuaKiem {
  /** Chỉ số gốc. */
  i: number;
  dat: boolean;
  /** Bỏ qua (máy chấm không làm được kiểm này ở đây) — không tính đạt, không tính trượt khi Chạy thử. */
  boQua?: string;
  an?: boolean;
  nhom?: string | null;
  moTa?: string;
  /** "Thấy gì" — giá trị nhận được / lý do trượt. Kiểm ẩn: để trống khi hiện. */
  thay?: string;
  /** Vì sao trượt khi không phải do chữ in ra khác: quá giờ, sập, phạm luật mã nguồn (máy chấm Java, kiểm mẫu). */
  loi?: string;
  /** Giá trị mong đợi (chỉ kiểm mẫu, loại js/console) — để hiện "mong đợi vs nhận". */
  mong?: string;
  ms?: number;
  /** Loại 'sql'/'sql-pg' (29/10 · 31/10/2026): bảng mong đợi / nhận được (≤ 30 dòng) + dòng thiếu/thừa — TestPanel vẽ bảng so. Kiểm ẩn: không có. */
  bangSql?: {
    mong?: { cot: string[]; hang: unknown[][]; tong?: number };
    thay?: { cot: string[]; hang: unknown[][]; tong?: number };
    thieu?: unknown[][];
    thua?: unknown[][];
    dongLech?: number;
  };
}

export type TepMap = Record<string, string>;

export interface DiemNhom { ma: string; ten: string; diem: number; dat: number; tong: number; diemDat: number }
export interface Diem { score: number; maxScore: number; nhom: DiemNhom[] }

/** Loại chấm chạy được trong trình duyệt hôm nay. */
export const LOAI_TRINH_DUYET = new Set(['dom', 'js', 'console', 'module', 'react', 'choice', 'order', 'table', 'sql', 'sql-pg', 'sql-pgvector', 'mutation', 'ts', 'py']);
export const LOAI_TINH = new Set(['choice', 'order', 'table']);
/**
 * Loại ĐỀ chờ máy chấm máy chủ (máy Linux nhà) — giao diện ghi "sắp có". Khác với đề `js` ĐA NGÔN NGỮ (07/12/2026,
 * `tests_json.daNgon`): những đề đó đã làm được bằng Java (máy chấm máy nhà) + Python (Pyodide) — xem daNgon.mjs.
 */
export const LOAI_MAY_CHU = new Set(['java', 'tsql', 'bash', 'python', 'text-ai']);

/** Đề Java nhiều tệp, đọc bàn phím, so chữ in ra (30/12/2026): máy chấm máy chủ đã làm được, không còn "sắp có". Bản gửi kèm trang chỉ có cờ `javaVao: true`. */
export const laJavaVaoRa = (tj: TestsJson | null | undefined): boolean => tj?.loai === 'java' && !!tj.javaVao;

export const TEN_LOAI: Record<string, string> = {
  get dom() { return dich('HTML/CSS · chấm DOM', 'HTML/CSS · DOM checks'); },
  get js() { return dich('JavaScript · gọi hàm', 'JavaScript · function calls'); },
  console: 'JavaScript · so output',
  module: 'ES modules',
  get react() { return dich('React · chấm giao diện', 'React · UI checks'); },
  get choice() { return dich('Trắc nghiệm', 'Multiple choice'); },
  get order() { return dich('Sắp xếp', 'Ordering'); },
  get table() { return dich('Điền bảng', 'Fill in the table'); },
  get sql() { return dich('SQL · PostgreSQL WASM (chế độ SQL Server)', 'SQL · PostgreSQL WASM (SQL Server mode)'); },
  python: 'Python',
  get py() { return dich('Python · chạy trong trình duyệt', 'Python · runs in the browser'); },
  get java() { return dich('Java · so chữ in ra', 'Java · compares the output'); },
  tsql: 'T-SQL',
  'sql-pg': 'SQL · PostgreSQL 18 (WASM)',
  'sql-pgvector': 'SQL · PostgreSQL 18 + pgvector (WASM)',
  get mutation() { return dich('Viết test · diệt đột biến', 'Write tests · kill mutants'); },
  get ts() { return dich('TypeScript · tsc + chạy test', 'TypeScript · tsc + tests'); },
  bash: 'Bash',
  get 'text-ai'() { return dich('Tự luận · AI chấm', 'Written answer · graded by AI'); },
  get manual() { return dich('Tự đánh dấu', 'Self-marked'); },
};
