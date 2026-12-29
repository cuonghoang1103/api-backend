/** Máy chủ thay bản mới hay mạng chớp vài giây thì tự hỏi lại, đừng vội báo "chưa tải được tiến độ" (29/12/2026: 502 trong hai giây). Lỗi 4xx thì hỏi lại cũng vô ích. */
const CHO_MS = [1_500, 4_000, 9_000];
export async function hoiLai<T>(goi: () => Promise<T>, cho: readonly number[] = CHO_MS): Promise<T> {
  for (let i = 0; ; i += 1) {
    try { return await goi(); } catch (e) {
      const ma = (e as { response?: { status?: number } })?.response?.status;
      if (i >= cho.length || (ma !== undefined && ma < 500)) throw e;
      await new Promise((r) => setTimeout(r, cho[i]));
    }
  }
}
