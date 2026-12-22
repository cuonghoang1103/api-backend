/** Lời chạy theo nhạc: đọc/ghi LRC và gắn giờ bằng cách gõ theo nhịp. */
export interface DongLrc { t: number; text: string }
export interface DongGo { text: string; t: number | null }
const tron = (x: number) => Math.round(x * 100) / 100;

export function chiaLrc(raw: string): { dong: DongLrc[]; thuong: string[] } {
  const dong: DongLrc[] = []; const thuong: string[] = [];
  const bu = Number(/^\s*\[offset:\s*([+-]?\d+)\s*\]/im.exec(raw)?.[1] ?? 0) / 1000; // offset dương ⇒ lời hiện SỚM hơn
  for (const l of raw.split(/\r?\n/)) {
    const moc = [...l.matchAll(/\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g)];
    if (moc.length && l.trimStart().startsWith('[')) {
      const text = l.replace(/\[\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?\]/g, '').trim();
      if (text) for (const m of moc) dong.push({ t: Math.max(0, tron(+m[1]! * 60 + +m[2]! + (m[3] ? Number(`0.${m[3]}`) : 0) - bu)), text });
    } else if (l.trim() && !/^\s*\[[a-z]+:.*\]\s*$/i.test(l)) thuong.push(l.trim());
  }
  return { dong: dong.sort((a, b) => a.t - b.t), thuong };
}
export const mocLrc = (t: number) => { const g = tron(Math.max(0, t)); return `${String(Math.floor(g / 60)).padStart(2, '0')}:${(g % 60).toFixed(2).padStart(5, '0')}`; };
export const thanhLrc = (d: DongLrc[]) => d.map((x) => `[${mocLrc(x.t)}] ${x.text}`).join('\n');

/** Gắn giờ cho dòng `i`; `t = null` là lùi: bỏ mốc dòng `i` và mọi dòng sau nó. */
export function ganNhip(ds: DongGo[], i: number, t: number | null): DongGo[] {
  return ds.map((d, j) => (t === null ? (j >= i ? { ...d, t: null } : d) : j === i ? { ...d, t: tron(t) } : d));
}
