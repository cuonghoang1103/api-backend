/** THUẦN: tin của khung YouTube ⇒ đang phát (true), dừng (false), không liên quan (null). 1 = phát, 3 = đang đệm. */
export function trangThaiYouTube(goc: string, data: unknown): boolean | null {
  if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(goc) || typeof data !== 'string') return null;
  let o: { event?: string; info?: unknown };
  try { o = JSON.parse(data) as typeof o; } catch { return null; }
  const s = o?.event === 'onStateChange' ? o.info : (o?.info as { playerState?: unknown } | null | undefined)?.playerState;
  return typeof s === 'number' ? s === 1 || s === 3 : null;
}
