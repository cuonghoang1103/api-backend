/**
 * CHUỖI CỔNG CỦA CuongMini Pro / Pro 2 / Max (23/12/2026) — khung chat và gia sư bài học dùng chung.
 *
 * gwai (Claude) → modelapi → chính hãng nếu còn tiền (nơi gọi lo) → 3.11. Trước đó sau gwai là cổng chính hãng, mà key ở đó đã hết tiền, nên
 * gwai hỏng một cái là người dùng Pro rơi thẳng xuống 3.11.
 *
 * Chọn model modelapi theo số đo 23/12/2026 (5 câu khó, có một câu đọc mã trong ảnh; số ở docs/cuongmini-pro-max-2026-12-23.md). Các model
 * "6.1-sol", "6.2-sol", "6.3-astra", "opus-5-6" trên cổng này có hệ số giá gấp ~15 lần nên không dùng.
 * Đè bằng env: `CUONGMINI_LUI_PRO`, `CUONGMINI_LUI_PRO2`, `CUONGMINI_LUI_MAX` (tên model trên modelapi, cách nhau bằng dấu phẩy).
 */
import { modelChinhHangCuaBac, type MaBacClaude } from '../aiChatChinhHang.js';
import type { Diem } from './chayCong.js';

const LUI: Record<MaBacClaude, { env: string; mac: string[] }> = {
  'cuongmini-pro': { env: 'CUONGMINI_LUI_PRO', mac: ['claude-haiku-5-5', 'gpt-6.1-terra'] },
  'cuongmini-pro-2': { env: 'CUONGMINI_LUI_PRO2', mac: ['gpt-6-sol'] },
  'cuongmini-max': { env: 'CUONGMINI_LUI_MAX', mac: ['claude-opus-5-5', 'gpt-6.2-astra'] },
};

/** Hạn chờ chữ đầu: Claude trên gwai đo tối đa ~7 giây, GPT có suy luận tối đa ~21 giây; câu dài và có tệp thì lâu hơn. */
export function diemCuaBac(bac: MaBacClaude): Diem[] {
  const env = process.env[LUI[bac].env]?.split(',').map((x) => x.trim()).filter(Boolean);
  return [
    { cong: 'gwai', model: modelChinhHangCuaBac(bac), choChuDauMs: bac === 'cuongmini-max' ? 60_000 : 40_000 },
    ...(env?.length ? env : LUI[bac].mac).map((model): Diem => ({ cong: 'modelapi', model, muc: 'medium', choChuDauMs: 75_000 })),
  ];
}
