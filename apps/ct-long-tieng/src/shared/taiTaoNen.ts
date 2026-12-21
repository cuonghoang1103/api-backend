/**
 * XOÁ VẬT & TÁI TẠO NỀN (21/12/2026) — phần thuật toán THUẦN (không I/O, chạy được trong vitest). Phần đọc / ghi khung
 * bằng ffmpeg nằm ở `main/xoaVat.ts`.
 *
 * KHÁC HẲN nhóm "che / làm mờ" (mo, o-vuong, mau, chinh): ở đây điểm ảnh của vật bị THAY bằng điểm ảnh nền ước lượng.
 * Hai cách, theo thứ tự ưu tiên:
 *  1. TỔNG HỢP THEO THỜI GIAN — vật (hoặc máy quay) di chuyển thì phần nền sau vật lộ ra ở khung khác. Ước lượng độ dời
 *     toàn khung giữa các khung liền nhau (khớp khối nhiều tầng, bỏ vùng vật, chính xác tới ~1 px ở cỡ gốc), rồi với mỗi
 *     điểm của vùng xoá ở khung t, lấy điểm cùng vị trí NỀN ở các khung gần nhất mà ở đó nó KHÔNG bị vật che (trung vị
 *     tối đa 3 khung, bù lệch sáng theo dải viền). Không mượn qua chỗ đổi cảnh.
 *  2. NỘI SUY KHÔNG GIAN — phần không khung nào thấy được (logo đứng yên trên cảnh tĩnh) lấp bằng màu xung quanh: bóc
 *     từng lớp từ mép vào (trung bình có trọng số các điểm đã biết) rồi làm trơn kiểu Laplace. Giống `delogo` của ffmpeg
 *     về bản chất: hợp vật NHỎ trên nền ĐỀU; nền có hoạ tiết / chi tiết sẽ thấy vệt nhoè.
 * Giới hạn (nói rõ trên giao diện): chỉ bù TỊNH TIẾN (không xoay / zoom / thị sai), vật to che nền suốt cảnh thì phải nội
 * suy, bóng / phản chiếu của vật nằm ngoài vùng vẽ thì vẫn còn.
 */

export interface Hop { x: number; y: number; w: number; h: number }

// ── Ước lượng chuyển động toàn khung ──────────────────────────────────────────────────────────────────────────

/** Thu nhỏ ảnh xám ×2 (trung bình 2×2); `mat` (1 = bỏ qua) gộp bằng OR. */
function thuNho(px: Uint8Array, w: number, h: number, mat: Uint8Array | null): { px: Uint8Array; w: number; h: number; mat: Uint8Array | null } {
  const w2 = Math.max(1, w >> 1);
  const h2 = Math.max(1, h >> 1);
  const ra = new Uint8Array(w2 * h2);
  const m2 = mat ? new Uint8Array(w2 * h2) : null;
  for (let y = 0; y < h2; y += 1) {
    for (let x = 0; x < w2; x += 1) {
      const i = 2 * y * w + 2 * x;
      ra[y * w2 + x] = (px[i] + px[i + 1] + px[i + w] + px[i + w + 1] + 2) >> 2;
      if (m2 && mat) m2[y * w2 + x] = mat[i] | mat[i + 1] | mat[i + w] | mat[i + w + 1];
    }
  }
  return { px: ra, w: w2, h: h2, mat: m2 };
}

/** Sai khác tuyệt đối trung bình khi đặt b dời (dx, dy) so với a, chỉ trên phần chồng nhau và ngoài mặt nạ; bước lấy mẫu `b`. */
function saiKhac(a: Uint8Array, b: Uint8Array, w: number, h: number, ma: Uint8Array | null, mb: Uint8Array | null, dx: number, dy: number, buoc: number): number {
  let s = 0;
  let n = 0;
  const x0 = Math.max(0, -dx);
  const x1 = Math.min(w, w - dx);
  const y0 = Math.max(0, -dy);
  const y1 = Math.min(h, h - dy);
  for (let y = y0; y < y1; y += buoc) {
    const ra = y * w;
    const rb = (y + dy) * w + dx;
    for (let x = x0; x < x1; x += buoc) {
      if (ma && ma[ra + x]) continue;
      if (mb && mb[rb + x]) continue;
      const d = a[ra + x] - b[rb + x];
      s += d < 0 ? -d : d;
      n += 1;
    }
  }
  // Phần chồng quá nhỏ ⇒ coi như tệ (tránh "khớp" ở mép).
  return n < Math.max(16, ((x1 - x0) * (y1 - y0)) / (buoc * buoc) * 0.25) ? 1e9 : s / n;
}

/**
 * Phần lẻ (u, v) ∈ ±0,75 của độ dời quanh điểm nguyên (bx, by) bằng Lucas–Kanade 3 vòng (lấy mẫu song tuyến của b,
 * gradient trung tâm), bỏ điểm trong mặt nạ. null = ma trận suy biến (nền phẳng / sọc một hướng) hoặc không hội tụ.
 */
function phanLeLK(a: Uint8Array, b: Uint8Array, w: number, h: number, ma: Uint8Array | null, mb: Uint8Array | null, bx: number, by: number): [number, number] | null {
  const lay = (x: number, y: number): number => {
    const x0 = Math.floor(x); const y0 = Math.floor(y);
    const fx = x - x0; const fy = y - y0;
    const i = y0 * w + x0;
    return (b[i] * (1 - fx) + b[i + 1] * fx) * (1 - fy) + (b[i + w] * (1 - fx) + b[i + w + 1] * fx) * fy;
  };
  let u = 0; let v = 0;
  const bien = 3;
  const x0 = Math.max(bien, bien - bx); const x1 = Math.min(w - bien, w - bien - bx);
  const y0 = Math.max(bien, bien - by); const y1 = Math.min(h - bien, h - bien - by);
  if (x1 - x0 < 8 || y1 - y0 < 8) return null;
  const buoc = (x1 - x0) * (y1 - y0) > 40_000 ? 2 : 1;
  for (let vong = 0; vong < 3; vong += 1) {
    let gxx = 0; let gxy = 0; let gyy = 0; let bxr = 0; let byr = 0; let n = 0;
    for (let y = y0; y < y1; y += buoc) {
      for (let x = x0; x < x1; x += buoc) {
        const ia = y * w + x;
        const X = x + bx + u; const Y = y + by + v;
        const ib = Math.round(Y) * w + Math.round(X);
        if ((ma && ma[ia]) || (mb && mb[ib])) continue;
        const gx = (lay(X + 1, Y) - lay(X - 1, Y)) / 2;
        const gy = (lay(X, Y + 1) - lay(X, Y - 1)) / 2;
        const r = lay(X, Y) - a[ia];
        gxx += gx * gx; gxy += gx * gy; gyy += gy * gy; bxr += gx * r; byr += gy * r; n += 1;
      }
    }
    const det = gxx * gyy - gxy * gxy;
    if (n < 64 || det <= 1e-6 * (gxx + gyy) * (gxx + gyy) || gxx + gyy < n * 0.5) return null;
    const du = -(gyy * bxr - gxy * byr) / det;
    const dv = -(gxx * byr - gxy * bxr) / det;
    u += du; v += dv;
    if (Math.abs(u) > 0.75 || Math.abs(v) > 0.75) return null;
    if (Math.abs(du) < 0.005 && Math.abs(dv) < 0.005) break;
  }
  return [u, v];
}

/**
 * Độ dời nội dung từ khung a sang khung b (b(x + dx, y + dy) ≈ a(x, y)), đơn vị px của ảnh vào, có phần lẻ. `ma` / `mb`
 * = điểm bỏ qua (vùng vật). `sai` = sai khác trung bình sau khi khớp (0..255) — lớn bất thường ⇒ đổi cảnh.
 */
export function uocLuongDich(a: Uint8Array, b: Uint8Array, w: number, h: number, ma: Uint8Array | null = null, mb: Uint8Array | null = null, toiDa = 32): { dx: number; dy: number; sai: number } {
  const tang = [{ a, b, w, h, ma, mb }];
  while (tang.length < 3 && tang[tang.length - 1].w >= 48 && tang[tang.length - 1].h >= 48) {
    const t = tang[tang.length - 1];
    const na = thuNho(t.a, t.w, t.h, t.ma);
    const nb = thuNho(t.b, t.w, t.h, t.mb);
    tang.push({ a: na.px, b: nb.px, w: na.w, h: na.h, ma: na.mat, mb: nb.mat });
  }
  let bx = 0;
  let by = 0;
  for (let L = tang.length - 1; L >= 0; L -= 1) {
    const t = tang[L];
    const thoCung = L === tang.length - 1;
    const r = thoCung ? Math.ceil(toiDa / 2 ** L) : 2;
    const buoc = L === 0 && t.w * t.h > 60_000 ? 2 : 1;
    let tot = Infinity;
    let cx = bx;
    let cy = by;
    for (let dy = by - r; dy <= by + r; dy += 1) {
      for (let dx = bx - r; dx <= bx + r; dx += 1) {
        const e = saiKhac(t.a, t.b, t.w, t.h, t.ma, t.mb, dx, dy, buoc);
        if (e < tot - 1e-9 || (Math.abs(e - tot) < 1e-9 && Math.abs(dx) + Math.abs(dy) < Math.abs(cx) + Math.abs(cy))) { tot = e; cx = dx; cy = dy; }
      }
    }
    bx = cx;
    by = cy;
    if (L > 0) { bx *= 2; by *= 2; }
    else {
      // Phần lẻ: Lucas–Kanade quanh điểm nguyên (parabol trên sai khác tuyệt đối bị "hút" về số nguyên ⇒ cộng dồn qua
      // hàng chục khung trôi vài px — đo 21/12: 2,5 px sau 44 khung ở 1,42 px/khung). Hỏng (nền phẳng) ⇒ parabol.
      const lk = phanLeLK(t.a, t.b, t.w, t.h, t.ma, t.mb, bx, by);
      if (lk) return { dx: bx + lk[0], dy: by + lk[1], sai: tot };
      const e0 = tot;
      const lech = (exm: number, exp: number) => { const m = exm + exp - 2 * e0; return m > 1e-9 && exm < 1e8 && exp < 1e8 ? Math.max(-0.5, Math.min(0.5, (exm - exp) / (2 * m))) : 0; };
      const fx = lech(saiKhac(t.a, t.b, t.w, t.h, t.ma, t.mb, bx - 1, by, buoc), saiKhac(t.a, t.b, t.w, t.h, t.ma, t.mb, bx + 1, by, buoc));
      const fy = lech(saiKhac(t.a, t.b, t.w, t.h, t.ma, t.mb, bx, by - 1, buoc), saiKhac(t.a, t.b, t.w, t.h, t.ma, t.mb, bx, by + 1, buoc));
      return { dx: bx + fx, dy: by + fy, sai: e0 };
    }
  }
  return { dx: 0, dy: 0, sai: 0 };
}

/**
 * Chuỗi độ dời tích luỹ (vị trí gốc nền trong từng khung) + mã cảnh. `dich[i]` = độ dời khung i−1 → i. Cảnh mới khi sai
 * khác sau khớp vượt `nguongCat` hoặc gấp 4 lần trung vị gần đó (đổi cảnh thật nhảy vọt, rung máy thì không).
 */
export function tichLuyDich(dich: Array<{ dx: number; dy: number; sai: number }>, nguongCat = 28): { off: Array<[number, number]>; canh: number[] } {
  const off: Array<[number, number]> = [];
  const canh: number[] = [];
  let ox = 0;
  let oy = 0;
  let c = 0;
  const sai = dich.map((d) => d.sai);
  for (let i = 0; i < dich.length; i += 1) {
    if (i > 0) {
      const lan = sai.slice(Math.max(1, i - 8), i).sort((p, q) => p - q);
      const tv = lan.length ? lan[lan.length >> 1] : 0;
      if (dich[i].sai > nguongCat || (lan.length >= 3 && dich[i].sai > Math.max(6, tv * 4))) { c += 1; ox = 0; oy = 0; }
      else { ox += dich[i].dx; oy += dich[i].dy; }
    }
    off.push([ox, oy]);
    canh.push(c);
  }
  return { off, canh };
}

// ── Mặt nạ nhị phân + khoảng cách ─────────────────────────────────────────────────────────────────────────────

/** Mặt nạ trong hộp (giá trị 0/1). */
export interface MatHop extends Hop { m: Uint8Array }

/** Khoảng cách (chamfer 3-4, ≈ px) từ mỗi điểm của hộp `ra` tới mặt nạ `mat` (điểm trong mặt nạ = 0). */
export function khoangCach(mat: MatHop, ra: Hop): Float32Array {
  const { w, h } = ra;
  const INF = 1e9;
  const d = new Float32Array(w * h).fill(INF);
  for (let y = 0; y < mat.h; y += 1) {
    const yy = mat.y + y - ra.y;
    if (yy < 0 || yy >= h) continue;
    for (let x = 0; x < mat.w; x += 1) {
      const xx = mat.x + x - ra.x;
      if (xx >= 0 && xx < w && mat.m[y * mat.w + x]) d[yy * w + xx] = 0;
    }
  }
  const a = 1;
  const b = Math.SQRT2;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = y * w + x;
      let v = d[i];
      if (x > 0) v = Math.min(v, d[i - 1] + a);
      if (y > 0) {
        v = Math.min(v, d[i - w] + a);
        if (x > 0) v = Math.min(v, d[i - w - 1] + b);
        if (x < w - 1) v = Math.min(v, d[i - w + 1] + b);
      }
      d[i] = v;
    }
  }
  for (let y = h - 1; y >= 0; y -= 1) {
    for (let x = w - 1; x >= 0; x -= 1) {
      const i = y * w + x;
      let v = d[i];
      if (x < w - 1) v = Math.min(v, d[i + 1] + a);
      if (y < h - 1) {
        v = Math.min(v, d[i + w] + a);
        if (x < w - 1) v = Math.min(v, d[i + w + 1] + b);
        if (x > 0) v = Math.min(v, d[i + w - 1] + b);
      }
      d[i] = v;
    }
  }
  return d;
}

/** Hộp bao các điểm 1 của mặt nạ (null = rỗng). */
export function hopBao(mat: MatHop): Hop | null {
  let x0 = Infinity; let y0 = Infinity; let x1 = -1; let y1 = -1;
  for (let y = 0; y < mat.h; y += 1) for (let x = 0; x < mat.w; x += 1) if (mat.m[y * mat.w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < 0 ? null : { x: mat.x + x0, y: mat.y + y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

export const noHop = (h: Hop, p: number, W: number, H: number): Hop => {
  const x = Math.max(0, h.x - p);
  const y = Math.max(0, h.y - p);
  return { x, y, w: Math.max(0, Math.min(W, h.x + h.w + p) - x), h: Math.max(0, Math.min(H, h.y + h.h + p) - y) };
};
export const hopGop = (a: Hop | null, b: Hop | null): Hop | null => {
  if (!a) return b;
  if (!b) return a;
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
};

// ── Lấp một khung ────────────────────────────────────────────────────────────────────────────────────────────

/** Một khung đã giải mã (chỉ phần cửa sổ cần dùng, RGB) + vùng xoá (đã nở) của khung đó. */
export interface KhungXoa {
  /** Cửa sổ RGB trong toạ độ khung. */
  cua: Hop;
  rgb: Uint8Array;
  /** Vùng cần lấp (đã nở vùng an toàn) — toạ độ khung; null = khung không có vùng xoá. */
  lap: MatHop | null;
  /** Vị trí gốc nền trong khung (tích luỹ độ dời) + mã cảnh. */
  off: [number, number];
  canh: number;
  /** Băm hình dạng vùng (để bỏ qua nhanh khung có vùng y hệt mà không dời). */
  bam: string;
}

export interface KetQuaLap {
  /** Hộp miếng vá (toạ độ khung) — null = không có gì để vá. */
  hop: Hop | null;
  /** RGBA w×h của hộp. */
  rgba: Uint8Array | null;
  /** Số điểm lõi lấp theo thời gian / không gian. */
  thoiGian: number;
  khongGian: number;
}

const doc = (k: KhungXoa, x: number, y: number): number => {
  const cx = x - k.cua.x;
  const cy = y - k.cua.y;
  if (cx < 0 || cy < 0 || cx >= k.cua.w || cy >= k.cua.h) return -1;
  return (cy * k.cua.w + cx) * 3;
};
const trongLap = (k: KhungXoa, x: number, y: number): boolean => {
  const l = k.lap;
  if (!l) return false;
  const lx = x - l.x;
  const ly = y - l.y;
  return lx >= 0 && ly >= 0 && lx < l.w && ly < l.h && l.m[ly * l.w + lx] === 1;
};

/** Bán kính tự khớp lại tối đa (px) — nơi gọi `lapKhung` phải giữ cửa sổ khung nguồn rộng thêm ngần này. */
export const R_KHOP = 8;

/**
 * Độ dời nguyên (dx, dy) trong ±R quanh (dx0, dy0) làm dải viền của t (loai = 1) khớp nhất với s (trung bình bình
 * phương, bỏ điểm nằm trong vùng xoá của s). Thiếu điểm so (< 24) ⇒ giữ dự đoán. Hoà ⇒ gần dự đoán hơn.
 */
function khopVien(t: KhungXoa, s: KhungXoa, hop: Hop, loai: Uint8Array, w: number, h: number, dx0: number, dy0: number, R: number): [number, number] {
  const diem: number[] = [];
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) if (loai[y * w + x] === 1 && doc(t, hop.x + x, hop.y + y) >= 0) diem.push(x, y);
  const soDiem = diem.length / 2;
  if (soDiem < 24 || R <= 0) return [dx0, dy0];
  const buoc = soDiem > 1500 ? Math.ceil(soDiem / 1500) : 1;
  let tot = Infinity; let bx = dx0; let by = dy0;
  for (let dy = dy0 - R; dy <= dy0 + R; dy += 1) {
    for (let dx = dx0 - R; dx <= dx0 + R; dx += 1) {
      let e = 0; let n = 0;
      for (let k = 0; k < soDiem; k += buoc) {
        const X = hop.x + diem[2 * k]; const Y = hop.y + diem[2 * k + 1];
        const is = doc(s, X + dx, Y + dy);
        if (is < 0 || trongLap(s, X + dx, Y + dy)) continue;
        const it = doc(t, X, Y);
        const a0 = t.rgb[it] - s.rgb[is]; const a1 = t.rgb[it + 1] - s.rgb[is + 1]; const a2 = t.rgb[it + 2] - s.rgb[is + 2];
        e += a0 * a0 + a1 * a1 + a2 * a2; n += 1;
      }
      if (n < Math.max(24, (soDiem / buoc) * 0.5)) continue;
      const m = e / n;
      const gan = Math.abs(dx - dx0) + Math.abs(dy - dy0) < Math.abs(bx - dx0) + Math.abs(by - dy0);
      if (m < tot - 1e-6 || (Math.abs(m - tot) <= 1e-6 && gan)) { tot = m; bx = dx; by = dy; }
    }
  }
  return Number.isFinite(tot) ? [bx, by] : [dx0, dy0];
}

/**
 * Lấp vùng xoá của khung `ds[iT]`: theo thời gian từ các khung khác trong `ds` (cùng cảnh, gần trước), phần còn lại nội
 * suy không gian. `vien` = bề rộng dải mềm ngoài vùng lấp (px) — alpha giảm dần, giá trị lấy từ khung khác nếu có.
 * `chiKhongGian` = bỏ bước thời gian.
 */
export function lapKhung(ds: KhungXoa[], iT: number, W: number, H: number, vien: number, chiKhongGian = false, toiDaMau = 3): KetQuaLap {
  const t = ds[iT];
  if (!t.lap) return { hop: null, rgba: null, thoiGian: 0, khongGian: 0 };
  const loi = hopBao(t.lap);
  if (!loi) return { hop: null, rgba: null, thoiGian: 0, khongGian: 0 };
  const V = Math.max(0, Math.ceil(vien));
  const hop = noHop(loi, V + 1, W, H);
  const { w, h } = hop;
  const dk = khoangCach(t.lap, hop);
  const n = w * h;
  // Loại điểm: 2 = lõi (phải lấp), 1 = dải mềm, 0 = ngoài.
  const loai = new Uint8Array(n);
  let soLoi = 0;
  for (let i = 0; i < n; i += 1) { if (dk[i] < 0.5) { loai[i] = 2; soLoi += 1; } else if (dk[i] <= V + 0.5) loai[i] = 1; }
  // Mẫu theo thời gian: tối đa `toiDaMau` mẫu / điểm (RGB).
  const mau = new Uint8Array(n * toiDaMau * 3);
  const soMau = new Uint8Array(n);
  let conLoi = soLoi;
  if (!chiKhongGian) {
    const thuTu: number[] = [];
    for (let k = 1; k < ds.length; k += 1) { if (iT - k >= 0) thuTu.push(iT - k); if (iT + k < ds.length) thuTu.push(iT + k); }
    for (const iS of thuTu) {
      if (conLoi === 0) break;
      const s = ds[iS];
      if (s.canh !== t.canh) continue;
      const dx0 = Math.round(s.off[0] - t.off[0]);
      const dy0 = Math.round(s.off[1] - t.off[1]);
      if (dx0 === 0 && dy0 === 0 && s.bam === t.bam) continue; // vùng y hệt, không dời ⇒ không điểm nào lộ ra
      // Tự khớp lại độ dời nguyên trong ±R quanh dự đoán bằng dải viền (điểm gốc của t đã biết): độ dời cộng dồn có thể
      // trôi vài px khi mượn từ khung xa (21/12: sọc + bậc gãy ở ca máy lia). R lớn dần theo khoảng cách khung.
      const [dx, dy] = khopVien(t, s, hop, loai, w, h, dx0, dy0, Math.min(R_KHOP, 2 + Math.ceil(0.15 * Math.abs(iS - iT))));
      if (dx === 0 && dy === 0 && s.bam === t.bam) continue;
      // Bù lệch sáng: so dải mềm (điểm gốc của t đã biết) với điểm tương ứng ở s.
      let c0 = 0; let c1 = 0; let c2 = 0; let cn = 0;
      for (let y = 0; y < h; y += 1) {
        for (let x = 0; x < w; x += 1) {
          const i = y * w + x;
          if (loai[i] !== 1) continue;
          const X = hop.x + x; const Y = hop.y + y;
          const it = doc(t, X, Y);
          const is = doc(s, X + dx, Y + dy);
          if (it < 0 || is < 0 || trongLap(s, X + dx, Y + dy)) continue;
          c0 += t.rgb[it] - s.rgb[is]; c1 += t.rgb[it + 1] - s.rgb[is + 1]; c2 += t.rgb[it + 2] - s.rgb[is + 2]; cn += 1;
        }
      }
      const bu = cn >= 12 ? [c0 / cn, c1 / cn, c2 / cn].map((v) => Math.max(-30, Math.min(30, v))) : [0, 0, 0];
      let coIch = 0;
      for (let y = 0; y < h; y += 1) {
        for (let x = 0; x < w; x += 1) {
          const i = y * w + x;
          if (!loai[i] || soMau[i] >= toiDaMau) continue;
          const X = hop.x + x + dx; const Y = hop.y + y + dy;
          if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
          const is = doc(s, X, Y);
          if (is < 0 || trongLap(s, X, Y)) continue;
          const o = (i * toiDaMau + soMau[i]) * 3;
          mau[o] = Math.max(0, Math.min(255, Math.round(s.rgb[is] + bu[0])));
          mau[o + 1] = Math.max(0, Math.min(255, Math.round(s.rgb[is + 1] + bu[1])));
          mau[o + 2] = Math.max(0, Math.min(255, Math.round(s.rgb[is + 2] + bu[2])));
          if (soMau[i] === 0 && loai[i] === 2) conLoi -= 1;
          soMau[i] += 1;
          coIch += 1;
        }
      }
      void coIch;
    }
  }
  // Ảnh làm việc: gốc của t, lõi thay bằng trung vị mẫu.
  const anh = new Float32Array(n * 3);
  const biet = new Uint8Array(n);
  let thoiGian = 0;
  const tv = (a: number[]) => { a.sort((p, q) => p - q); return a.length === 3 ? a[1] : a.length === 2 ? (a[0] + a[1]) / 2 : a[0]; };
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = y * w + x;
      const it = doc(t, hop.x + x, hop.y + y);
      if (loai[i] === 2 && soMau[i] === 0) continue; // chờ nội suy không gian
      if (soMau[i] > 0 && loai[i] > 0) {
        for (let c = 0; c < 3; c += 1) {
          const ds3: number[] = [];
          for (let k = 0; k < soMau[i]; k += 1) ds3.push(mau[(i * toiDaMau + k) * 3 + c]);
          anh[i * 3 + c] = tv(ds3);
        }
        if (loai[i] === 2) thoiGian += 1;
      } else if (it >= 0) { anh[i * 3] = t.rgb[it]; anh[i * 3 + 1] = t.rgb[it + 1]; anh[i * 3 + 2] = t.rgb[it + 2]; }
      biet[i] = 1;
    }
  }
  const khongGian = noiSuyKhongGian(anh, biet, w, h);
  // RGBA: lõi đặc, dải mềm giảm dần (chỉ có tác dụng khi dải có mẫu thời gian — không có thì giá trị = gốc).
  const rgba = new Uint8Array(n * 4);
  for (let i = 0; i < n; i += 1) {
    if (!loai[i]) continue;
    rgba[i * 4] = Math.round(anh[i * 3]);
    rgba[i * 4 + 1] = Math.round(anh[i * 3 + 1]);
    rgba[i * 4 + 2] = Math.round(anh[i * 3 + 2]);
    rgba[i * 4 + 3] = loai[i] === 2 ? 255 : Math.round(255 * Math.max(0, Math.min(1, 1 - (dk[i] - 0.5) / Math.max(1, V))));
  }
  return { hop, rgba, thoiGian, khongGian };
}

/**
 * Nội suy không gian các điểm chưa biết (`biet` = 0) của ảnh RGB float `anh` (w×h): bóc lớp từ mép vào — mỗi điểm lấy
 * trung bình trọng số 1/d² các điểm đã biết trong bán kính 4 — rồi làm trơn Laplace chỉ trên phần vừa lấp. Trả số điểm.
 */
export function noiSuyKhongGian(anh: Float32Array, biet: Uint8Array, w: number, h: number): number {
  const n = w * h;
  const lap: number[] = [];
  let bien: number[] = [];
  const da = new Uint8Array(n);
  for (let i = 0; i < n; i += 1) {
    if (biet[i]) continue;
    lap.push(i);
    const x = i % w; const y = (i / w) | 0;
    if ((x > 0 && biet[i - 1]) || (x < w - 1 && biet[i + 1]) || (y > 0 && biet[i - w]) || (y < h - 1 && biet[i + w])) { bien.push(i); da[i] = 1; }
  }
  if (!lap.length) return 0;
  const R = 4;
  const daBiet = Uint8Array.from(biet);
  let vong = 0;
  while (bien.length && vong < 10_000) {
    vong += 1;
    const moi: number[] = [];
    const gt: number[] = [];
    for (const i of bien) {
      const x = i % w; const y = (i / w) | 0;
      let s0 = 0; let s1 = 0; let s2 = 0; let sw = 0;
      for (let yy = Math.max(0, y - R); yy <= Math.min(h - 1, y + R); yy += 1) {
        for (let xx = Math.max(0, x - R); xx <= Math.min(w - 1, x + R); xx += 1) {
          const j = yy * w + xx;
          if (!daBiet[j]) continue;
          const d2 = (xx - x) ** 2 + (yy - y) ** 2;
          const k = 1 / (d2 + 0.25);
          s0 += anh[j * 3] * k; s1 += anh[j * 3 + 1] * k; s2 += anh[j * 3 + 2] * k; sw += k;
        }
      }
      gt.push(sw ? s0 / sw : 0, sw ? s1 / sw : 0, sw ? s2 / sw : 0);
    }
    bien.forEach((i, k) => { anh[i * 3] = gt[k * 3]; anh[i * 3 + 1] = gt[k * 3 + 1]; anh[i * 3 + 2] = gt[k * 3 + 2]; daBiet[i] = 1; });
    for (const i of bien) {
      const x = i % w; const y = (i / w) | 0;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) if (j >= 0 && !daBiet[j] && !da[j]) { da[j] = 1; moi.push(j); }
    }
    bien = moi;
  }
  // Làm trơn: Jacobi trên phần vừa lấp, biên giữ nguyên — xoá vệt "nan quạt" của bước bóc lớp.
  const lan = Math.min(60, 8 + Math.ceil(Math.sqrt(lap.length)));
  const tam = new Float32Array(lap.length * 3);
  for (let k = 0; k < lan; k += 1) {
    lap.forEach((i, q) => {
      const x = i % w; const y = (i / w) | 0;
      let s0 = 0; let s1 = 0; let s2 = 0; let c = 0;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) if (j >= 0) { s0 += anh[j * 3]; s1 += anh[j * 3 + 1]; s2 += anh[j * 3 + 2]; c += 1; }
      tam[q * 3] = s0 / c; tam[q * 3 + 1] = s1 / c; tam[q * 3 + 2] = s2 / c;
    });
    lap.forEach((i, q) => { anh[i * 3] = tam[q * 3]; anh[i * 3 + 1] = tam[q * 3 + 1]; anh[i * 3 + 2] = tam[q * 3 + 2]; });
  }
  return lap.length;
}

/** Băm ngắn (FNV-1a 32 bit, hex) — dấu vân tay của thứ đã tính, để biết kết quả còn khớp dự án không. */
export function bamChuoi(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

// ── Mặt nạ vùng xoá trên khung NGUỒN ─────────────────────────────────────────────────────────────────────────

/** Hình mặt nạ tối thiểu cần để dựng vùng xoá (tránh vòng phụ thuộc với matNaClip). */
export interface HinhVungXoa { phep: 'cong' | 'tru' | 'giao'; no: number; daGiac: Array<[number, number]> | null }

/**
 * Vùng cần lấp của một khung (px nguồn rN×cN): các đa giác (toạ độ KHUNG RA chuẩn 0..1, đã nội suy khoá ở giây đó) quy về
 * nguồn qua `hop` (chỗ video nằm trong khung ra), ghép cộng / trừ / giao, rồi NỞ thêm `noAnToan` px (+ "mở rộng" của
 * hình) — viền nén / quầng sáng quanh logo in sẵn nằm ngoài nét vẽ, không nở thì còn vệt.
 */
export function matLapTai(hinh: HinhVungXoa[], hop: Hop, rN: number, cN: number, noAnToan: number): MatHop | null {
  const ds = hinh.filter((h) => h.daGiac && h.daGiac.length >= 3).map((h) => ({ ...h, p: h.daGiac!.map(([x, y]) => [((x - hop.x) / hop.w) * rN, ((y - hop.y) / hop.h) * cN] as [number, number]) }));
  if (!ds.length) return null;
  const no = Math.max(0, noAnToan + Math.max(0, ...ds.map((h) => h.no)));
  let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity;
  for (const h of ds) if (h.phep !== 'tru') for (const [x, y] of h.p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  if (!Number.isFinite(x0)) return null;
  const P = Math.ceil(no) + 2;
  const bx = Math.max(0, Math.floor(x0) - P);
  const by = Math.max(0, Math.floor(y0) - P);
  const bw = Math.min(rN, Math.ceil(x1) + P) - bx;
  const bh = Math.min(cN, Math.ceil(y1) + P) - by;
  if (bw <= 0 || bh <= 0) return null;
  let goc: Uint8Array | null = null;
  for (const h of ds) {
    const m = toDaGiacCuc(h.p.map(([x, y]) => [x - bx, y - by] as [number, number]), bw, bh);
    if (!goc) { goc = h.phep === 'tru' ? m.map((v) => 1 - v) : m; continue; }
    for (let i = 0; i < m.length; i += 1) goc[i] = h.phep === 'tru' ? goc[i] & (1 - m[i]) : h.phep === 'giao' ? goc[i] & m[i] : goc[i] | m[i];
  }
  const loi: MatHop = { x: bx, y: by, w: bw, h: bh, m: goc! };
  if (!hopBao(loi)) return null;
  if (no < 0.5) return loi;
  const dk = khoangCach(loi, loi);
  const ra = new Uint8Array(bw * bh);
  for (let i = 0; i < ra.length; i += 1) ra[i] = dk[i] <= no + 0.01 ? 1 : 0;
  return { x: bx, y: by, w: bw, h: bh, m: ra };
}

/** Tô đa giác (even-odd) ⇒ 0/1 (bản riêng để tệp này không phụ thuộc matNaClip). */
function toDaGiacCuc(ds: Array<[number, number]>, w: number, h: number): Uint8Array {
  const ra = new Uint8Array(w * h);
  for (let y = 0; y < h; y += 1) {
    const py = y + 0.5;
    const xs: number[] = [];
    for (let i = 0; i < ds.length; i += 1) {
      const [x1, y1] = ds[i];
      const [x2, y2] = ds[(i + 1) % ds.length];
      if ((y1 <= py && y2 > py) || (y2 <= py && y1 > py)) xs.push(x1 + ((py - y1) / (y2 - y1)) * (x2 - x1));
    }
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil(xs[i] - 0.5)); x < Math.min(w, xs[i + 1] - 0.5); x += 1) ra[y * w + x] = 1;
  }
  return ra;
}

/** Băm nhanh một mặt nạ trong hộp (so "vùng y hệt" giữa hai khung). */
export function bamMat(m: MatHop | null): string {
  if (!m) return '';
  let h = 0x811c9dc5;
  for (let i = 0; i < m.m.length; i += 1) { h ^= m.m[i]; h = Math.imul(h, 0x01000193) >>> 0; }
  return `${m.x},${m.y},${m.w},${m.h},${h.toString(16)}`;
}
