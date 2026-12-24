/**
 * VÉ NGHE phía trình duyệt (MUS-14, 22/12/2026).
 *
 * Máy chủ chỉ phát nhạc khi link mang vé ký tạm 10 phút (`/music/stream/<id>?ve=…`). Trình phát luôn giữ sẵn MỘT vé tươi dùng
 * cho mọi bài: bấm bài nào cũng ghép link ngay trong cử chỉ chạm (iPhone chặn phát nếu phải chờ mạng), và tự xin vé mới khi
 * còn dưới 3 phút. Trong kho bài (store, localStorage, phòng nghe chung) chỉ lưu link KHÔNG vé.
 */
const CON_IT_MS = 3 * 60_000;

let ve: { ma: string; het: number } | null = null;
let dangXin: Promise<string | null> | null = null;
let biTuChoi = false;

/** Lần xin vé gần nhất hỏng vì máy chủ TỪ CHỐI (401/403), không phải vì mất mạng. */
export const veBiTuChoi = (): boolean => biTuChoi;

export function laLinkPhat(url: string | null | undefined): boolean {
  return /\/api\/v1\/music\/(stream\/\d+|nguon-mo\/phat\/[^/?]+)/.test(url ?? '');
}

export function boVe(url: string): string {
  if (!/[?&]ve=/.test(url)) return url;
  return url.replace(/([?&])ve=[^&#]*(&?)/, (_m, d: string, sau: string) => (sau ? d : '')).replace(/[?&]$/, '');
}

export function veConHan(bayGio = Date.now()): string | null {
  return ve && ve.het - bayGio > 5_000 ? ve.ma : null;
}

/** Ghép vé đang có vào link phát. Link khác (YouTube, nhạc bài viết, blob) giữ nguyên. */
export function linkCoVe(url: string): string {
  if (!laLinkPhat(url)) return url;
  const goc = boVe(url);
  const ma = veConHan();
  return ma ? `${goc}${goc.includes('?') ? '&' : '?'}ve=${encodeURIComponent(ma)}` : goc;
}

/** Xin vé mới. null = không được nghe (chưa đăng nhập / chưa có quyền) hoặc mất mạng. */
export function xinVe(): Promise<string | null> {
  dangXin ??= import('@/lib/api')
    .then(({ api }) => api.get<{ data: { ve: string; songGiay: number } }>('/music/ve'))
    .then((r) => {
      ve = { ma: r.data.data.ve, het: Date.now() + r.data.data.songGiay * 1000 };
      biTuChoi = false;
      return ve.ma;
    })
    .catch((e: { status?: number; response?: { status?: number } }) => { const ma = e?.response?.status ?? e?.status; biTuChoi = ma === 401 || ma === 403; return null; })
    .finally(() => { dangXin = null; });
  return dangXin;
}

/** Thẻ <audio> không cho biết mã lỗi. Hỏi lại link một lần: máy chủ trả 429 thì ra số giây phải chờ (1–900), còn lại 0. */
export async function giayPhaiCho(link: string, goi: typeof fetch = fetch): Promise<number> {
  try {
    const r = await goi(link, { headers: { Range: 'bytes=0-1' }, credentials: 'omit' });
    void r.body?.cancel();
    if (r.status !== 429) return 0;
    const s = Math.ceil(Number(r.headers.get('retry-after')));
    return Number.isFinite(s) && s > 0 ? Math.min(s, 900) : 60;
  } catch { return 0; }
}

/** Gọi thường xuyên lúc đang phát (mỗi nhịp timeupdate) — chỉ thật sự xin khi vé sắp hết. */
export function giuVeTuoi(bayGio = Date.now()): void {
  if (!ve || ve.het - bayGio < CON_IT_MS) void xinVe();
}

/** Đăng xuất / đổi tài khoản / mất quyền ⇒ vé cũ không được dùng tiếp. */
export function quenVe(): void { ve = null; }

export function datVeChoTest(v: { ma: string; het: number } | null): void { ve = v; }
