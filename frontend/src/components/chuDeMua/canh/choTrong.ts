/** Phần tính của việc tìm sân: thuần, có test. */
import { DX } from '../v2/tuyetDong';

/** Một cách bày cảnh: bề ngang, chiều cao ở tỉ lệ 1, nhỏ nhất được thu tới đâu. Bày đầy đủ đứng trước. */
export interface CoCanh { rong: number; cao: number; nhoNhat: number; /** đứng ở đâu trong khoảng trống: 0 sát trái, mặc định 0.5 giữa */ can?: number }
/** Đoạn trống dài nhất cao từ `cao` trở lên. `trong` = chiều cao trống theo từng cột rộng DX. */
export function doanTrong(trong: ArrayLike<number>, cao: number): { dau: number; dai: number } { let a = -1, tot = { dau: 0, dai: 0 }; for (let i = 0; i <= trong.length; i++) { const ok = i < trong.length && trong[i] >= cao; if (ok && a < 0) a = i; if (!ok && a >= 0) { if (i - a > tot.dai) tot = { dau: a, dai: i - a }; a = -1; } } return { dau: tot.dau * DX, dai: tot.dai * DX }; }
/** Chọn cách bày và tỉ lệ lớn nhất vừa chỗ trống. Bày đầy đủ thu nhỏ vẫn hơn bày gọn, trừ khi phải thu dưới mức cho phép. */
export function chonCo(trong: ArrayLike<number>, ds: readonly CoCanh[]): { bo: number; ti: number; dau: number; dai: number } | null {
  for (const [bo, c] of ds.entries()) for (let ti = 1; ti >= c.nhoNhat - 0.001; ti -= 0.06) { const d = doanTrong(trong, c.cao * ti); if (d.dai >= c.rong * ti) return { bo, ti: Math.round(ti * 100) / 100, ...d }; }
  return null;
}
