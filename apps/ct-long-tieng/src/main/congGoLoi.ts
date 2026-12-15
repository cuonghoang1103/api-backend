/**
 * Cổng gỡ lỗi Chromium (CDP, `--remote-debugging-port`) — KHÔNG mở ở bản đóng gói nếu không cố ý.
 *
 * CDP không có xác thực: tiến trình nào trên máy (kể cả trang web độc dùng DNS rebinding tới 127.0.0.1) nối vào là
 * lái được renderer — đọc dự án, chạy lệnh, bấm nút. Code của app chưa từng tự bật cổng này, nhưng Chromium nhận cờ
 * từ dòng lệnh, nên một lần `open -a … --args --remote-debugging-port=9447` là cổng mở suốt phiên mà không ai thấy.
 *
 * Luật (thuần, có test):
 * - Bản dev (chưa đóng gói): giữ nguyên cờ.
 * - Bản đóng gói: chỉ giữ khi chạy `--mock` (máy chủ giả, dùng cho thử nghiệm) hoặc có env `CTLT_DEBUG_PORT`.
 *   Ngoài ra ⇒ GỠ cờ trước khi app sẵn sàng (Chromium mở cổng sau `ready`, nên gỡ ở đây là cổng không mở).
 * - Env `CTLT_DEBUG_PORT=<cổng>` mà không có cờ ⇒ tự thêm cờ (lối mở chủ đích, có tên rõ ràng).
 *
 * Điều khiển app từ Claude Code / MCP KHÔNG dùng CDP: đi qua cầu HTTP 127.0.0.1 có khoá ngẫu nhiên mỗi lần chạy
 * (`troLy.ts › moCau`, tệp khoá quyền 600 ở `mcpNgoai.ts`).
 */
export const CO_GO_LOI = ['remote-debugging-port', 'remote-debugging-pipe'] as const;

export interface BoiCanhGoLoi {
  dongGoi: boolean;
  argv: readonly string[];
  env: Readonly<Record<string, string | undefined>>;
  /** Các cờ gỡ lỗi đang có trên dòng lệnh (lấy từ `app.commandLine.hasSwitch`). */
  coDangCo: readonly string[];
}

export type QuyetDinhGoLoi =
  | { loai: 'giu' }
  | { loai: 'go'; co: string[]; lyDo: string }
  | { loai: 'mo'; cong: string };

export function congEnv(env: BoiCanhGoLoi['env']): string | null {
  const v = (env.CTLT_DEBUG_PORT ?? '').trim();
  return /^\d{2,5}$/.test(v) && Number(v) >= 1024 && Number(v) <= 65535 ? v : null;
}

export function quyetDinhCongGoLoi(b: BoiCanhGoLoi): QuyetDinhGoLoi {
  const cong = congEnv(b.env);
  if (b.coDangCo.length === 0) return cong ? { loai: 'mo', cong } : { loai: 'giu' };
  if (!b.dongGoi || cong) return { loai: 'giu' };
  // CTLT_THU_CHAN_GO_LOI=1: chỉ để KIỂM luật này trên bản đóng gói chạy --mock (không giữ cổng nhờ --mock nữa).
  if ((b.argv.includes('--mock') || b.env.CTLT_MOCK === '1') && b.env.CTLT_THU_CHAN_GO_LOI !== '1') return { loai: 'giu' };
  return { loai: 'go', co: [...b.coDangCo], lyDo: 'Bản đóng gói không mở cổng gỡ lỗi (CDP không có xác thực). Cần thì chạy với CTLT_DEBUG_PORT=<cổng>.' };
}

/** Cầu HTTP nội bộ chỉ nhận Host đúng 127.0.0.1:<cổng> / localhost:<cổng> — chặn DNS rebinding (Host = tên miền lạ). */
export function hostHopLe(host: string | undefined, cong: number): boolean {
  return host === `127.0.0.1:${cong}` || host === `localhost:${cong}`;
}
