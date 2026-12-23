/**
 * Lõi tuyết đọng (23/12/2026), thuần tính toán, không DOM ⇒ test được. Mỗi thanh (ô chat, thẻ, nút) mang một dải độ cao; chuột đi
 * qua thì phần tuyết bị gạt dồn thành quả cầu lăn. Thể tích (px²) chỉ chuyển chỗ: thanh ↔ cầu ↔ mảnh vụn; `roi` là phần tuyết trời
 * thêm vào, `mat` là phần rơi khỏi màn. Test khoá đẳng thức đó.
 */
export const DX = 4;
const TAU = Math.PI * 2;
const ngau = (i: number, s: number): number => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const muot = (x: number, s: number): number => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return ngau(i, s) * (1 - k) + ngau(i + 1, s) * k; };

export interface Thanh { x: number; y: number; w: number; bo: number; tran: number; hat: number; h: Float32Array; /** đích đang mọc tới */ dich: Float32Array; /** lớp mỏng thường ngày */ goc: Float32Array; /** gò cao khi để yên lâu; null = không có gò */ go: Float32Array | null; /** khoảng trống phía trên từng cột; quả nào đứng che chữ thì tự lăn ra chỗ trống */ trong?: Float32Array | null; cho: number; nong: number }
export interface Cau { /** thanh sinh ra quả này: canvas của nó vẽ quả cầu kể cả lúc rơi */ nha: Thanh; th: Thanh | null; /** trên thanh: cách mép trái; đang rơi: toạ độ màn */ u: number; y: number; v: number; vy: number; r: number; goc: number; hat: number; tu: number; /** người tuyết: bán kính đầu */ dau: number; vay: number; lac: number; /** độ cao lúc rời mép */ y0: number; /** đang tự lăn tới chỗ này */ toi: number | null; /** giây đã lăn; quá lâu (bị quả khác chặn) thì thôi, tan bớt */ lanDa: number }
export interface Manh { nha: Thanh; x: number; y: number; vx: number; vy: number; s: number; tuoi: number; doi: number }

export const rToiDa = (t: Thanh) => Math.max(6, t.tran * 1.3);
/** Mép trên của khung tại u: phẳng ở giữa, cong xuống theo bán kính ở hai góc. */
export function nenThanh(t: Pick<Thanh, 'w' | 'bo'>, u: number): number {
  const d = Math.min(u, t.w - u); if (d >= t.bo) return 0;
  const k = t.bo - Math.max(t.bo * 0.24, d); return t.bo - Math.sqrt(Math.max(0, t.bo * t.bo - k * k));
}
export function taoThanh(o: { x: number; y: number; w: number; bo: number; tran: number; hat: number }, day = 0): Thanh {
  const n = Math.max(4, Math.floor(o.w / DX)), h = new Float32Array(n), dich = new Float32Array(n), vai = Math.min(16, 5 + o.tran * 0.7);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * DX, d = Math.min(u - o.bo * 0.18, o.w - u - o.bo * 0.18), k = d <= 0 ? 0 : d >= vai ? 1 : Math.sqrt(1 - ((vai - d) / vai) ** 2);
    const go = 0.6 + 0.26 * muot(u / 74, o.hat) + 0.14 * muot(u / 21, o.hat + 1), u2 = muot(u / 38, o.hat + 2); // gò lớn, gò nhỏ, thỉnh thoảng một ụ
    dich[i] = o.tran * Math.min(1, go + (u2 > 0.8 ? (u2 - 0.8) * 1.4 : 0)) * k; h[i] = dich[i] * day;
  }
  return { ...o, h, dich, goc: dich.slice(), go: null, cho: 0, nong: 0 };
}
/**
 * Gò tuyết khi để yên lâu: cao thấp lệch tự nhiên. `trong[i]` = khoảng trống phía trên cột i (px) để gò không bao giờ che chữ;
 * hai cột cạnh nhau chỉ được chênh ít nên mép gò luôn thoai thoải.
 */
export function dungGo(t: Thanh, cao: number, trong: ArrayLike<number>) {
  const n = t.h.length, g = new Float32Array(n), dinh = 0.55 + 0.3 * ngau(t.hat, 31), rong = 0.3 + 0.16 * ngau(t.hat, 32);
  for (let i = 0; i < n; i++) { const p = i / n, le = Math.min(1, Math.min(i, n - 1 - i) * DX / 46), chuong = Math.exp(-(((p - dinh) / rong) ** 2)) * 0.62 + 0.38 * muot((p * t.w) / 210, t.hat + 33); g[i] = Math.max(t.goc[i], Math.min(trong[i] ?? 0, cao * chuong * Math.sqrt(1 - (1 - le) ** 2))); }
  // chỗ bị chữ chặn vẫn gồ ghề nhẹ, không phẳng lì
  for (let i = 0; i < n; i++) if ((trong[i] ?? 0) < cao) g[i] = Math.max(t.goc[i], g[i] * (0.72 + 0.28 * muot((i * DX) / 58, t.hat + 35)));
  for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let i = a; i !== b; i += d) g[i] = Math.min(g[i], g[i - d] + DX * 0.8 + (g[i - d] < 3 ? 1 : 0)); // sườn thoải
  for (let l = 0, R = Math.max(3, Math.round(cao / 11)); l < 3; l++) { const cu = g.slice(); for (let i = 0; i < n; i++) { let v = 0, k = 0; for (let q = -R; q <= R; q++) { const w = R + 1 - Math.abs(q); v += (cu[i + q] ?? 0) * w; k += w; } g[i] = Math.min(v / k, trong[i] ?? 0); } } // bo tròn vai và đỉnh
  for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let i = a; i !== b; i += d) g[i] = Math.min(g[i], g[i - d] + DX * 1.15 + (g[i - d] < 3 ? 1 : 0));
  for (let i = 0; i < n; i++) g[i] = Math.max(g[i], t.goc[i]);
  t.go = g;
}
/** Mức gò 0..1. */
export function datMuc(t: Thanh, muc: number) { const k = muc * muc * (3 - 2 * muc); for (let i = 0; i < t.dich.length; i++) t.dich[i] = t.goc[i] + (t.go ? (t.go[i] - t.goc[i]) * k : 0); }

export class BoTuyet {
  thanh: Thanh[] = []; cau: Cau[] = []; manh: Manh[] = [];
  /** tuyết trời thêm vào / mất khỏi màn, px² */
  roi = 0; mat = 0;
  /** hai cầu đủ lớn chạm nhau thì xếp thành người tuyết */
  xepNguoi = true;
  /** giây để một thanh trống đầy lại */
  giayDay = 48;
  day = 900;
  tong(): number { let s = 0; for (const t of this.thanh) { s += t.cho; for (const v of t.h) s += v * DX; } for (const c of this.cau) s += Math.PI * (c.r * c.r + c.dau * c.dau); for (const m of this.manh) s += Math.PI * m.s * m.s; return s; }
  dangDong(): boolean { return this.manh.length > 0 || this.cau.some((c) => !c.th || Math.abs(c.v) > 1 || c.toi !== null || c.vay > 0 || c.lac > 0.02 || c.tu < 0.4) || this.thanh.some((t) => t.nong > 0); }

  datThanh(ds: Thanh[]) { this.thanh = ds; const co = new Set(ds); this.cau = this.cau.filter((c) => { if (!c.th || co.has(c.th)) return true; this.mat += Math.PI * (c.r * c.r + c.dau * c.dau); return false; }); }
  /** Còn chỗ nào chưa đầy không. */
  conThieu(): boolean { return this.thanh.some((t) => { for (let i = 0; i < t.h.length; i += 3) if (t.dich[i] - t.h[i] > 0.3) return true; return false; }); }
  private o(t: Thanh, u: number) { return Math.max(0, Math.min(t.h.length - 1, Math.floor(u / DX))); }
  /** Đổ thể tích vào thanh quanh u thành một ụ rộng `rong`. */
  do(t: Thanh, u: number, the: number, rong: number) {
    if (the <= 0) return; const caoToi = Math.max(t.tran * 2.4, 14); if (t.h[this.o(t, u)] > caoToi) { this.mat += the * 0.8; the *= 0.2; } const n = Math.max(1, Math.round(rong / DX)), g = this.o(t, u); let tg = 0; const k: number[] = [];
    for (let i = -n; i <= n; i++) { const co = g + i >= 0 && g + i < t.h.length ? Math.cos((i / (n + 1)) * Math.PI * 0.5) ** 2 : 0; k.push(co); tg += co; }
    for (let i = -n; i <= n; i++) if (k[i + n]) t.h[g + i] += (the * k[i + n]) / tg / DX; t.nong = 1;
  }
  matTuyet(c: Cau): number { const t = c.th!; return t.y + nenThanh(t, c.u) - t.h[this.o(t, c.u)] * 0.7; }

  /** Tuyết trời dày dần. dt lớn (tab vừa mở lại) vẫn đúng. */
  them(dt: number, he = 1) {
    for (const t of this.thanh) for (let i = 0; i < t.h.length; i++) { const thieu = t.dich[i] - t.h[i]; if (thieu <= 0) continue; const v = Math.min(thieu, ((t.dich[i] * dt) / this.giayDay) * he * (0.55 + 0.9 * muot(i / 11, t.hat + 5))); t.h[i] += v; this.roi += v * DX; }
  }

  /** Con trỏ đi từ (x0,y0) tới (x1,y1) trong dt giây. Trả thể tích gạt được (để phát tiếng lạo xạo). */
  quet(x0: number, y0: number, x1: number, y1: number, dt: number, R = 11): number {
    const dx = x1 - x0, vp = Math.max(-1500, Math.min(1500, dx / Math.max(dt, 0.004))), huong = Math.abs(dx) < 0.6 ? 0 : Math.sign(dx), buoc = Math.max(1, Math.ceil(Math.hypot(dx, y1 - y0) / DX)); let tongGat = 0;
    for (const t of this.thanh) {
      if (Math.max(x0, x1) < t.x - R || Math.min(x0, x1) > t.x + t.w + R || Math.max(y0, y1) < t.y - Math.max(t.tran * 2.6, 100) - R || Math.min(y0, y1) > t.y + 16) continue;
      let gat = 0;
      for (let b = 0; b <= buoc; b++) {
        const px = x0 + (dx * b) / buoc - t.x, py = y0 + ((y1 - y0) * b) / buoc - t.y; if (py > 15) continue;
        for (let i = Math.max(0, Math.floor((px - R * 0.75) / DX)); i <= Math.min(t.h.length - 1, Math.floor((px + R * 0.75) / DX)); i++) {
          const mong = ngau(i >> 1, t.hat + 9) > 0.3 ? 0.9 : 0.35, con = Math.max(mong, -(py + 9) + nenThanh(t, i * DX)); if (t.h[i] > con) { gat += (t.h[i] - con) * DX; t.h[i] = con; }
        }
      }
      if (gat > 0) { if (t.go) { t.go = null; datMuc(t, 0); } // tuyết dày: phần lớn bắn thành bụi, không dồn thành bức tường
        t.nong = 1; tongGat += gat; const bui = gat > 420 ? (gat - 420) * 0.72 : 0; this.mat += bui; t.cho += gat - bui;
        if (bui > 0) for (let k = 0; k < 3 && this.manh.length < 90; k++) { const s = 0.8 + ngau(this.manh.length * 3 + k, Math.floor(x1) % 17) * 1.7, a = Math.PI * s * s; if (this.mat < a) break; this.mat -= a; this.manh.push({ nha: t, x: x1 + (ngau(k, Math.floor(y1) % 13) - 0.5) * 26, y: y1 - 6 - ngau(k + 5, Math.floor(x1) % 11) * 16, vx: vp * 0.18 + (ngau(k + 9, this.manh.length) - 0.5) * 220, vy: -70 - ngau(k + 3, this.manh.length) * 190, s, tuoi: 0, doi: 0.55 + ngau(k, 6) * 0.35 }); }
      }
      const px = x1 - t.x, h = huong || (px < t.w / 2 ? 1 : -1);
      // cầu bị con trỏ chạm hoặc đang ở ngay trước hướng đẩy
      let dich: Cau | null = null, gan = 1e9;
      for (const c of this.cau) {
        if (c.th !== t) continue; const cao = this.matTuyet(c), top = cao - c.r * 2 - (c.dau ? c.dau * 1.7 : 0), dau = Math.min(x0, x1) - t.x - R - c.r, cuoi = Math.max(x0, x1) - t.x + R + c.r;
        if (c.u < dau - 4 || c.u > cuoi + 6 || y1 < top - R * 0.6 || y1 > t.y + 15) continue;
        if ((c.u - (x0 - t.x)) * h < -c.r * 0.6) continue; const d = Math.abs(c.u - px); if (d < gan) { gan = d; dich = c; }
      }
      if (t.cho > 0 && Math.abs(vp) > 260 && this.manh.length < 90) { const s = 0.7 + ngau(this.manh.length + Math.floor(x1), 3) * 1.1, a = Math.PI * s * s; if (t.cho > a * 3) { t.cho -= a; this.manh.push({ nha: t, x: x1 + h * R, y: t.y - 4 - t.tran * 0.5, vx: vp * (0.25 + 0.3 * ngau(Math.floor(x1), 4)), vy: -90 - 130 * ngau(Math.floor(y1 + x1), 5), s, tuoi: 0, doi: 0.9 }); } }
      if (!dich && t.cho > 16) { const r = Math.sqrt(t.cho / Math.PI); t.cho = 0; dich = this.cauMoi(t, px + h * (R * 0.7 + r), r, h); }
      if (dich) {
        this.lon(dich, t.cho); t.cho = 0;
        if (huong) {
          const nang = dich.dau ? 0.32 : 0.8, vm = Math.min(Math.abs(vp) * nang, dich.dau ? 240 : 900); if (dich.v * h < vm) dich.v = h * vm; if (dich.dau) dich.lac = Math.min(1, dich.lac + 0.25);
          const toi = px + h * (R * 0.55 + dich.r * 0.75); if (!dich.dau && (toi - dich.u) * h > 0) { const cu = dich.u; dich.u = toi; dich.goc += (toi - cu) / dich.r; }
        }
      }
    }
    return tongGat;
  }
  private cauMoi(t: Thanh, u: number, r: number, v: number): Cau { const c: Cau = { nha: t, th: t, u: Math.max(1, Math.min(t.w - 1, u)), y: 0, v, vy: 0, r, goc: 0, hat: Math.floor(ngau(Math.floor(u * 7 + r * 31), 8) * 1000), tu: 0, dau: 0, vay: 0, lac: 0, y0: 0, toi: null, lanDa: 0 }; this.cau.push(c); return c; }
  /** Cầu nhận thêm thể tích; đầy cỡ rồi thì phần dư sang quả trước mặt, chưa có quả nào thì thành quả mới, quá đông mới đùn thành ụ. */
  private lon(c: Cau, the: number, sau = 0) {
    if (the <= 0) return; const m = c.th ? rToiDa(c.th) : 22, h = Math.sign(c.v) || 1; let du: number;
    if (c.dau) { const s = Math.PI * (c.r * c.r + c.dau * c.dau), k = Math.min(Math.sqrt((s + the) / s), Math.max(1, m / c.r)); c.r *= k; c.dau *= k; du = s + the - Math.PI * (c.r * c.r + c.dau * c.dau); }
    else { const s = Math.PI * c.r * c.r + the; c.r = Math.max(c.r, Math.min(m, Math.sqrt(s / Math.PI))); du = s - Math.PI * c.r * c.r; }
    if (du <= 0.01) return; const t = c.th; if (!t) { this.mat += du; return; }
    const ke = sau < 3 ? this.cau.find((q) => q !== c && q.th === t && !q.dau && q.r > 0 && q.r < m * 0.98 && (q.u - c.u) * h > 0 && Math.abs(q.u - c.u) < c.r + q.r + 14) : undefined;
    if (ke) { ke.v ||= c.v; this.lon(ke, du, sau + 1); return; }
    const u = c.u + h * (c.r + Math.min(m, Math.sqrt(du / Math.PI)) + 1); if (du > 13 && u > 0 && u < t.w && this.cau.filter((q) => q.th === t && q.r > 0).length < 6) { const r = Math.min(m, Math.sqrt(du / Math.PI)); this.cauMoi(t, u, r, c.v); du -= Math.PI * r * r; }
    this.do(t, c.u + h * c.r, du, c.r * 3);
  }
  private vo(nha: Thanh, x: number, y: number, the: number, vx: number) { // vỡ vụn
    let con = the; const n = Math.min(14, 4 + Math.floor(the / 60)); for (let i = 0; i < n && this.manh.length < 160; i++) { const s = Math.min(3.4, Math.sqrt((the / n / Math.PI) * (0.4 + ngau(i, 11)))), a = Math.PI * s * s; if (a > con) break; con -= a; this.manh.push({ nha, x: x + (ngau(i, 12) - 0.5) * 10, y: y - ngau(i, 13) * 6, vx: vx * 0.4 + (ngau(i, 14) - 0.5) * 260, vy: -60 - ngau(i, 15) * 170, s, tuoi: 0, doi: 0.7 + ngau(i, 16) * 0.5 }); } this.mat += con;
  }

  buoc(dt: number) {
    dt = Math.min(dt, 0.05);
    for (const t of this.thanh) { if (t.nong <= 0) continue; let dong = 0; for (let l = 0; l < 2; l++) for (let i = 0; i + 1 < t.h.length; i++) { const d = t.h[i] - t.h[i + 1], S = DX * 1.5; if (Math.abs(d) > S) { const v = (Math.abs(d) - S) * 0.3 * Math.sign(d); t.h[i] -= v; t.h[i + 1] += v; dong = Math.max(dong, Math.abs(v)); } } for (let i = 0; i + 1 < t.h.length; i++) { const cao = t.h[i] > t.h[i + 1] ? i : i + 1; if (Math.abs(t.h[i] - t.h[i + 1]) < 0.35 || t.h[cao] < Math.max(t.tran * 1.15, t.dich[cao] * 1.1)) continue; const v = (t.h[i] - t.h[i + 1]) * 0.16; t.h[i] -= v; t.h[i + 1] += v; dong = Math.max(dong, Math.abs(v)); } t.nong = dong > 0.02 ? 1 : t.nong - dt * 2; if (t.nong <= 0 && t.cho > 0) { this.do(t, t.w / 2, t.cho, 20); t.cho = 0; t.nong = 0; } }
    for (const c of this.cau) {
      c.tu += dt; if (c.vay > 0) c.vay = Math.max(0, c.vay - dt); c.lac *= Math.exp(-dt * 2.4);
      if (!c.th) { // đang rơi
        c.vy += 1500 * dt; c.u += c.v * dt; c.y += c.vy * dt; c.goc += (c.v * dt) / c.r; const the = Math.PI * (c.r * c.r + c.dau * c.dau);
        const xuong = this.thanh.find((t) => c.u > t.x && c.u < t.x + t.w && c.y + c.r >= t.y - t.h[this.o(t, c.u - t.x)] && c.y + c.r - c.vy * dt <= t.y + 2);
        if (xuong) { const s = Math.min(the, xuong.tran * 34); this.do(xuong, c.u - xuong.x, s * 0.75, c.r * 2.2); this.vo(c.nha, c.u, xuong.y - 4, the - s * 0.75, c.v); c.r = 0; } else if (c.y > this.day || c.y - c.y0 > 96) { this.vo(c.nha, c.u, c.y, the, c.v); c.r = 0; }
        continue;
      }
      const t = c.th; if (Math.abs(c.v) > 3) {
        const di = c.v * dt; c.u += di; if (!c.dau) c.goc += di / c.r; c.v *= Math.exp(-dt * (c.dau ? 5 : 1.1 + 9 / c.r));
        if (!c.dau && c.r < rToiDa(t)) { let an = 0; const a = this.o(t, c.u - c.r * 0.7), b = this.o(t, c.u + c.r * 0.7), k = Math.min(0.5, Math.abs(di) / c.r); for (let i = a; i <= b; i++) if (t.h[i] > 1) { const v = (t.h[i] - 1) * k; t.h[i] -= v; an += v * DX; } if (an) { t.nong = 1; this.lon(c, an); } }
      } else c.v = 0;
      this.neChu(c, t, dt);
      if (c.u < 0 || c.u > t.w) { const y = t.y + nenThanh(t, Math.max(0, Math.min(t.w, c.u))) - c.r; c.u += t.x; c.y = y; c.y0 = y; c.vay = 0; c.v = Math.sign(c.v) * Math.min(260, Math.abs(c.v) * 0.7); c.vy = -30; c.th = null; }
    }
    // va nhau
    for (let i = 0; i < this.cau.length; i++) for (let j = i + 1; j < this.cau.length; j++) {
      const a = this.cau[i], b = this.cau[j]; if (!a.r || !b.r || !a.th || a.th !== b.th || Math.abs(a.u - b.u) >= (a.r + b.r) * 0.84 - 0.4) continue;
      const [to, nho] = a.dau || (!b.dau && a.r >= b.r) ? [a, b] : [b, a], sTo = to.r ** 2 + to.dau ** 2, sNho = nho.r ** 2 + nho.dau ** 2, m = rToiDa(a.th), vChung = (to.v * sTo + nho.v * sNho) / (sTo + sNho);
      if (this.xepNguoi && !to.dau && !nho.dau && nho.r >= m * 0.5 && Math.min(a.tu, b.tu) > 0.9 && !this.cau.some((c) => c.dau && c.th === a.th)) { // chồng lên nhau; hai quả vừa tách từ một nhát quét thì chưa tính, người dùng phải tự lăn chúng vào nhau
        const s = sTo + sNho, k = Math.min(1, m / Math.sqrt(s * 0.68)); to.r = Math.sqrt(s * 0.68) * k; to.dau = Math.sqrt(s * 0.32) * k; to.goc = 0; to.vay = 1.8; to.lac = 1; to.v = vChung * 0.2; to.tu = 0; this.do(a.th, to.u, Math.PI * s * (1 - k * k), to.r * 3); nho.r = nho.dau = 0;
      } else if (!nho.dau && !to.dau && sTo + sNho <= m * m) { to.v = vChung; this.lon(to, Math.PI * sNho); nho.r = 0; } else { // đã đầy cỡ: đẩy nhau
        const h = Math.sign(nho.u - to.u) || 1, d = (a.r + b.r) * 0.86 - Math.abs(nho.u - to.u), kt = to.dau ? 0 : sNho / (sTo + sNho); nho.u += h * d * (1 - kt); to.u -= h * d * kt; const v = nho.v; nho.v = h * Math.max(v * h, Math.abs(to.v) * 0.9, d > 3 ? 20 : 0); if (!to.dau) to.v = vChung * 0.8; else { to.lac = Math.min(1, to.lac + Math.min(0.4, Math.abs(v) / 900)); nho.v = h * Math.min(Math.abs(v) * 0.35, 160); }
      }
    }
    // cầu bé đứng yên hoặc quá đông thì tan vào lớp tuyết
    for (const t of this.thanh) { const ds = this.cau.filter((c) => c.th === t && c.r > 0 && !c.dau).sort((a, b) => a.r - b.r); ds.forEach((c, i) => { if ((c.v === 0 && c.r < 2.6 && c.tu > 0.6) || ds.length - i > 6) { this.do(t, c.u, Math.PI * c.r * c.r, c.r * 2 + 4); c.r = 0; } }); }
    this.cau = this.cau.filter((c) => c.r > 0);
    for (const m of this.manh) { m.tuoi += dt; m.vy += 900 * dt; const y = m.y; m.x += m.vx * dt; m.y += m.vy * dt; const a = Math.PI * m.s * m.s; if (m.vy > 0) { const t = this.thanh.find((q) => m.x > q.x && m.x < q.x + q.w && y <= q.y && m.y >= q.y - q.h[this.o(q, m.x - q.x)]); if (t) { this.do(t, m.x - t.x, a, 6); m.s = 0; continue; } } if (m.tuoi > m.doi || m.y > this.day) { this.mat += a; m.s = 0; } }
    this.manh = this.manh.filter((m) => m.s > 0);
  }
  /** Quả đứng yên mà đỉnh chạm chữ phía trên: lăn tới chỗ trống gần nhất; cả thanh không có chỗ thì tan bớt cho vừa. */
  private neChu(c: Cau, t: Thanh, dt: number) {
    if (!t.trong || c.tu < 1.1) return; const cao = (r: number, d: number) => r * 1.9 + d * 2.1 + 2, can = cao(c.r, c.dau), vua = (u: number) => { for (let i = this.o(t, u - c.r); i <= this.o(t, u + c.r); i++) if (t.trong![i] < can) return false; return true; };
    if (c.toi !== null) { c.lanDa += dt; if (c.lanDa > 3) { c.toi = null; c.v = 0; return; } const con = c.toi - c.u; if (Math.abs(con) < 3 || vua(c.u)) { c.toi = null; c.v *= 0.2; return; } c.v = Math.sign(con) * Math.max(Math.abs(c.v), c.dau ? 70 : 130); return; }
    if (Math.abs(c.v) > 3 || vua(c.u)) return;
    if (c.lanDa <= 3) for (let d = 6; d < t.w; d += 6) for (const s of [1, -1]) { const u = c.u + s * d; if (u > c.r + 4 && u < t.w - c.r - 4 && vua(u)) { c.toi = u; return; } }
    const cu = c.r ** 2 + c.dau ** 2, k = Math.max(0.2, 1 - dt * 1.4); c.r *= k; c.dau *= k; this.mat += Math.PI * (cu - c.r ** 2 - c.dau ** 2); if (c.r < 3) { this.mat += Math.PI * (c.r ** 2 + c.dau ** 2); c.r = c.dau = 0; }
  }
  /** Bấm trúng người tuyết ⇒ vẫy tay. */
  vayTay(x: number, y: number): boolean { for (const c of this.cau) if (c.dau && c.th) { const b = this.matTuyet(c); if (Math.abs(x - c.th.x - c.u) < c.r + 8 && y < b + 4 && y > b - c.r * 2 - c.dau * 2.6) { c.vay = 2; c.lac = Math.max(c.lac, 0.5); return true; } } return false; }
}
export { TAU, muot, ngau };
