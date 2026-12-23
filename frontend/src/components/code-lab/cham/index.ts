/**
 * Máy chấm Code Lab trong TRÌNH DUYỆT — cửa vào duy nhất (đợt Academy 28/10/2026).
 *
 *   Chạy thử (`cheDo: 'chay'`) = các kiểm MẪU có trong payload trang bài (không `an`).
 *   Nộp     (`cheDo: 'nop'`)  = bộ kiểm ĐỦ lấy từ `GET /code-lab/exercises/:id/tests` (cả kiểm ẩn).
 *
 * Không có code người học nào chạy trên máy chủ. Lý do + giới hạn toàn vẹn: src/services/codeLab.cham.ts.
 * Kiểm toàn bộ đề bằng trình duyệt thật: `node scripts/codelab-kiem-cham-trinh-duyet.mjs`.
 */
import { chamJs } from './chamJs';
import { chamKhung } from './chamKhung';
import { chamMutation } from './chamMutation';
import { chamPy } from './chamPy';
import { chamPython } from './chamPython';
import { chamSql } from './chamSql';
import { chamTinh, type TraLoiTinh } from './chamTinh';
import { chamTs } from './chamTs';
import { tinhDiem } from './diem';
import { tachLoiNap } from './loiNap';
import { LOAI_TRINH_DUYET, type Diem, type KetQuaKiem, type TepMap, type TestsJson } from './kieu';

export * from './kieu';
export { tinhDiem, chapNhan, demDotBien } from './diem';
export type { TraLoiTinh } from './chamTinh';
export { moTruocTs } from './chamTs';
export { moTruocPython, dungPython, theoDoiPython, type TrangThaiPython } from './chamPython';
export { coDaNgon } from './daNgon.mjs';
export { tachLoiNap, nhanLoiNap } from './loiNap';

/** Ngôn ngữ làm bài của đề đa ngôn ngữ (07/12/2026): JS + Python chấm trong trình duyệt, Java ở máy chấm máy nhà. */
export type NgonLam = 'javascript' | 'java' | 'python';

export interface ChamVao {
  exerciseId: number;
  tj: TestsJson;
  files: TepMap;
  traLoi?: TraLoiTinh;
  onTung?: (r: KetQuaKiem) => void;
  /** Đề đa ngôn ngữ: 'python' ⇒ Pyodide (chamPython). Java KHÔNG chấm ở đây (máy chấm máy chủ). */
  ngon?: NgonLam;
}

export interface ChamRa {
  ketQua: KetQuaKiem[];
  dat: number;
  tong: number;
  diem: Diem;
  ms: number;
  /** Mọi kiểm trượt vì CÙNG một lỗi biên dịch/nạp (21/12/2026) ⇒ giao diện in một lần thay vì lặp ở từng kiểm. */
  loiNap: string | null;
}

export function chamDuoc(loai: string | null | undefined): boolean {
  return !!loai && LOAI_TRINH_DUYET.has(loai);
}

export async function chamBai({ exerciseId, tj, files, traLoi, onTung, ngon }: ChamVao): Promise<ChamRa> {
  const t0 = performance.now();
  const kiem = Array.isArray(tj.kiem) ? tj.kiem : [];
  let ketQua: KetQuaKiem[];
  if (ngon === 'java') throw new Error('Java chấm bằng máy chấm máy chủ, không chấm trong trình duyệt.');
  switch (ngon === 'python' ? 'python' : tj.loai) {
    case 'python': // 07/12/2026: đề đa ngôn ngữ — Pyodide trong Web Worker
      ketQua = await chamPython(tj, kiem, files, onTung);
      break;
    case 'py': // 23/12/2026: bài Python thuần (khoá /courses/python) — cùng worker Pyodide
      ketQua = await chamPy(tj, kiem, files, onTung);
      break;
    case 'js':
    case 'console':
    case 'module':
      ketQua = await chamJs(tj, kiem, files, onTung);
      break;
    case 'dom':
    case 'react':
      ketQua = await chamKhung(tj, kiem, files, onTung);
      break;
    case 'sql':
    case 'sql-pg': // 31/10/2026: PostgreSQL nguyên bản (chamSql chọn chế độ theo tj.loai)
    case 'sql-pgvector': // 24/12/2026: thêm pgvector + unaccent
      ketQua = await chamSql(tj, kiem, files, onTung);
      break;
    case 'mutation': // 01/11/2026: chấm BỘ TEST người học — chạy với code đúng rồi với từng đột biến
      ketQua = await chamMutation(tj, kiem, files, onTung);
      break;
    case 'ts': // 01/11/2026: TypeScript 6.0.3 (tự lưu, tải lười) — tsc trong Worker + chạy test như Node 22 bỏ kiểu
      ketQua = await chamTs(tj, kiem, files, onTung);
      break;
    case 'choice':
    case 'order':
    case 'table':
      ketQua = await chamTinh(exerciseId, tj, traLoi ?? {});
      ketQua.forEach((r) => onTung?.(r));
      break;
    default:
      throw new Error(`Loại chấm "${tj.loai}" chưa chạy được trong trình duyệt.`);
  }
  // kiểm "bỏ qua" (máy chấm không làm được ở đây) không tính vào tổng
  const tinh = ketQua.filter((r) => !r.boQua);
  return {
    ketQua,
    dat: tinh.filter((r) => r.dat).length,
    tong: tinh.length,
    diem: tinhDiem(tj, tinh),
    ms: Math.round(performance.now() - t0),
    loiNap: tachLoiNap(ketQua),
  };
}
