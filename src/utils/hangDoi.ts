/** Hàng đợi nhỏ trong tiến trình: nhiều nhất `chay` việc cùng lúc, nhiều nhất `cho` việc đứng chờ, quá nữa thì gọi `day()` để ném lỗi. */
export function taoHangDoi(chay: number, cho: number, day: () => Error) {
  let dang = 0; const hang: (() => void)[] = [];
  return async function xep<T>(viec: () => Promise<T>): Promise<T> {
    if (dang >= chay) { if (hang.length >= cho) throw day(); await new Promise<void>((r) => hang.push(r)); } else dang++;
    // Xong thì trao thẳng chỗ cho người đứng đầu hàng, `dang` không đổi.
    try { return await viec(); } finally { const ke = hang.shift(); if (ke) ke(); else dang--; }
  };
}

/** Đếm lượt theo người trong ngày (UTC), xin TRƯỚC khi làm nên bấm dồn cùng lúc không lách được. */
export function taoLuotNgay(max: number) {
  let ngay = ''; const dem = new Map<number, number>();
  const sang = () => { const h = new Date().toISOString().slice(0, 10); if (h !== ngay) { ngay = h; dem.clear(); } };
  return {
    xin(uid: number): boolean { sang(); const n = dem.get(uid) ?? 0; if (n >= max) return false; dem.set(uid, n + 1); return true; },
    /** Trả lại lượt khi rốt cuộc không tốn gì. */
    tra(uid: number): void { sang(); const n = dem.get(uid) ?? 0; if (n > 0) dem.set(uid, n - 1); },
  };
}
