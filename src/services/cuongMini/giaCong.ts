/**
 * GIÁ THẬT theo CỔNG, đô la của cổng cho 1 triệu token (23/12/2026). Dùng để tính ngăn dùng thử và ghi sổ, không phải bảng giá của hãng.
 *
 * modelapi: đọc `GET /api/pricing` (hệ số model × 2 $ × hệ số nhóm của khoá) rồi đối chiếu số trừ thật của khoá sau một loạt câu:
 *   claude-haiku-5-5 tính ra 1,67 $/1.000 câu, sổ trừ 1,56. Giá đổi thì đọc lại hai chỗ đó.
 * Model không có trong bảng ⇒ lùi về bảng ước lượng `llm/gateway.ts › priceOf`.
 * Đè bằng env: `CUONGMINI_GIA_CONG={"gwai:claude-sonnet-5-5":{"in":0.2,"out":1}}`.
 */
import { priceOf } from '../llm/gateway.js';

export const GIA: Record<string, { in: number; out: number }> = {
  'modelapi:claude-haiku-5-5': { in: 0.2, out: 1 },
  'modelapi:gpt-6.1-terra': { in: 1.8, out: 9 },
  'modelapi:gpt-5.6-terra': { in: 1.8, out: 10.8 },
  'modelapi:gpt-5.6-luna': { in: 0.18, out: 1.08 },
  'modelapi:gpt-6-luna': { in: 4.5, out: 9 },
  'modelapi:gpt-6-sol': { in: 4.5, out: 9 },
};
export function giaCuaCong(cong: string, model: string): { in: number; out: number } {
  const k = `${cong}:${model}`;
  try { const g = (JSON.parse(process.env.CUONGMINI_GIA_CONG || '{}') as Record<string, { in?: number; out?: number }>)[k]; if (g && Number.isFinite(g.in) && Number.isFinite(g.out)) return { in: Number(g.in), out: Number(g.out) }; } catch { /* env hỏng ⇒ dùng bảng */ }
  return GIA[k] ?? priceOf(model);
}
export const tienCuaLuot = (cong: string, model: string, vao: number, ra: number): number => { const g = giaCuaCong(cong, model); return (vao * g.in + ra * g.out) / 1_000_000; };
