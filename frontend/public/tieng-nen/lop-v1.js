/**
 * TIẾNG NỀN — hai mươi lớp tổng hợp từng mẫu, chạy trong AudioWorklet (luồng âm thanh riêng).
 *
 * Không có tệp ghi âm nào và không có vòng lặp nào: mỗi giọt mưa, tiếng củi nổ, tiếng chim đều do bộ sinh ngẫu nhiên quyết
 * định đúng lúc nó kêu, nên nghe hai tiếng cũng không gặp lại một đoạn cũ.
 *
 * Tệp này nằm trong public/ vì `audioWorklet.addModule` cần một địa chỉ thật. Nó là ES module thuần:
 *   - trình duyệt nạp ⇒ có `registerProcessor` ⇒ đăng ký bộ xử lý 'tieng-nen';
 *   - Node nạp (test, đo LUFS, vẽ phổ) ⇒ chỉ lấy hàm;
 *   - trình duyệt không có AudioWorklet ⇒ luồng chính nạp rồi dựng sẵn một đoạn dài (xem lib/khongGian/tiengNen.ts).
 * ĐỔI ÂM THANH THÌ ĐỔI TÊN TỆP (lop-v2.js…) để máy đã nhớ bản cũ không trộn hai bản.
 */
const PI2 = Math.PI * 2;

/** Ngẫu nhiên nhanh, cho hạt giống được (test lặp lại đúng kết quả). */
export function taoNgau(hat) {
  let s = (hat >>> 0) || 0x9e3779b9;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const kep = (x, a, b) => (x < a ? a : x > b ? b : x);
const db = (x) => Math.pow(10, x / 20);

/** Lọc trạng thái (TPT SVF): đổi tần số giữa chừng không kêu lách tách. */
class Loc {
  constructor(sr) { this.sr = sr; this.a = 0; this.b = 0; this.lp = 0; this.bp = 0; this.hp = 0; }
  dat(f, q) { const g = Math.tan(Math.PI * kep(f, 10, this.sr * 0.45) / this.sr); this.k = 1 / q; this.h = 1 / (1 + g * (g + this.k)); this.g = g; return this; }
  chay(x) { const hp = (x - (this.g + this.k) * this.a - this.b) * this.h; const bp = this.g * hp + this.a; this.a = this.g * hp + bp; const lp = this.g * bp + this.b; this.b = this.g * bp + lp; this.hp = hp; this.bp = bp * this.k; this.lp = lp; return this; }
}
/** Ồn hồng (Kellet), bỏ phần dưới ~27 Hz để sóng không trôi lệch một phía. */
class Hong {
  constructor(r) { this.r = r; this.p = new Float64Array(7); this.c = 0; }
  lay() { const p = this.p, w = this.r() * 2 - 1; p[0] = 0.99886 * p[0] + w * 0.0555179; p[1] = 0.99332 * p[1] + w * 0.0750759; p[2] = 0.969 * p[2] + w * 0.153852; p[3] = 0.8665 * p[3] + w * 0.3104856; p[4] = 0.55 * p[4] + w * 0.5329522; p[5] = -0.7616 * p[5] - w * 0.016898; const o = (p[0] + p[1] + p[2] + p[3] + p[4] + p[5] + p[6] + w * 0.5362) * 0.11; p[6] = w * 0.115926; this.c += (o - this.c) * 0.0035; return o - this.c; }
}
/** Ồn nâu. */
class Nau {
  constructor(r, sr) { this.r = r; this.v = 0; this.c = 0; this.k = 1 - PI2 * 30 / sr; this.m = Math.sqrt(1 - this.k * this.k) * 1.7; this.kc = PI2 * 42 / sr; }
  /** Bỏ phần dưới ~40 Hz: loa không phát được, chỉ ăn mất khoảng trống của bộ chặn đỉnh. */
  lay() { this.v = this.v * this.k + (this.r() * 2 - 1) * this.m; this.c += (this.v - this.c) * this.kc; return this.v - this.c; }
}
/** Đường cong trôi chậm, không có chu kỳ: đi từ mốc ngẫu nhiên này tới mốc khác, độ dài mỗi chặng cũng ngẫu nhiên. */
class Troi {
  constructor(r, sr, giay, mu = 1) { this.r = r; this.sr = sr; this.giay = giay; this.mu = mu; this.a = r() ** mu; this.b = r() ** mu; this.t = 0; this.d = 1 / (sr * giay * (0.5 + r())); }
  lay(n = 1) { this.t += this.d * n; if (this.t >= 1) { this.t = 0; this.a = this.b; this.b = this.r() ** this.mu; this.d = 1 / (this.sr * this.giay * (0.5 + this.r())); } const t = this.t; return this.a + (this.b - this.a) * t * t * (3 - 2 * t); }
}
/** Bầy tiếng gõ tắt dần: mỗi con là một dao động hình sin tắt dần (rẻ, hàng trăm con vẫn nhẹ). */
class Bay {
  constructor(sr, so) { this.sr = sr; this.so = so; this.x = new Float64Array(so); this.y = new Float64Array(so); this.c = new Float64Array(so); this.s = new Float64Array(so); this.l = new Float32Array(so); this.p = new Float32Array(so); this.con = new Int32Array(so); this.dc = new Float64Array(so); this.tre = new Int32Array(so); this.vi = 0; }
  /** f Hz, giay = thời gian tắt còn 1/1000, to, pan −1..1, vuot = đổi cao độ mỗi giây (tỉ lệ), tre = trễ (mẫu). */
  go(f, giay, to, pan, vuot = 0, tre = 0) {
    const i = this.vi; this.vi = (i + 1) % this.so; const n = Math.max(8, Math.round(giay * this.sr)); const k = Math.exp(-6.9 / n), w = PI2 * kep(f, 20, this.sr * 0.45) / this.sr;
    this.x[i] = to; this.y[i] = 0; this.c[i] = Math.cos(w) * k; this.s[i] = Math.sin(w) * k; this.dc[i] = vuot ? w * vuot / this.sr : 0; const a = (pan + 1) * Math.PI / 4; this.l[i] = Math.cos(a); this.p[i] = Math.sin(a); this.con[i] = n; this.tre[i] = tre;
  }
  chay(L, R, n) {
    for (let i = 0; i < this.so; i++) {
      let con = this.con[i]; if (con <= 0) continue; let j = 0; if (this.tre[i] > 0) { if (this.tre[i] >= n) { this.tre[i] -= n; continue; } j = this.tre[i]; this.tre[i] = 0; }
      let x = this.x[i], y = this.y[i], c = this.c[i], s = this.s[i]; const l = this.l[i], p = this.p[i], dw = this.dc[i];
      for (; j < n && con > 0; j++, con--) { const x1 = x * c - y * s; y = x * s + y * c; x = x1; L[j] += y * l; R[j] += y * p; if (dw) { const c1 = c - s * dw; s += c * dw; c = c1; } }
      this.x[i] = x; this.y[i] = y; this.c[i] = c; this.s[i] = s; this.con[i] = con;
    }
  }
}
/** Vang nhỏ bốn đường trễ — để chim, chén, sấm không khô như kêu trong hộp. */
class Vang {
  constructor(sr, dai, tat, toi) { this.d = [0.0297, 0.0371, 0.0411, 0.0437].map((x) => new Float32Array(Math.round(x * dai * sr))); this.i = [0, 0, 0, 0]; this.g = this.d.map((b) => Math.pow(0.001, b.length / sr / tat)); this.lp = [0, 0, 0, 0]; this.toi = toi; this.l = 0; this.r = 0; }
  chay(x) {
    const o = [0, 0, 0, 0]; let t = 0;
    for (let k = 0; k < 4; k++) { const v = this.d[k][this.i[k]]; this.lp[k] += (v - this.lp[k]) * this.toi; o[k] = this.lp[k] * this.g[k]; t += o[k]; }
    t *= 0.5; for (let k = 0; k < 4; k++) { this.d[k][this.i[k]] = x + o[k] - t; if (++this.i[k] >= this.d[k].length) this.i[k] = 0; }
    this.l = o[0] - o[2]; this.r = o[1] - o[3];
  }
}
/** Bộ đếm sự kiện kiểu Poisson: trả số sự kiện rơi vào n mẫu. */
function poisson(r, tb) { let k = 0, p = Math.exp(-tb), s = p, u = r(); while (u > s && k < 60) { k++; p *= tb / k; s += p; } return k; }
/** Độ to đuôi dài: đa số nhỏ, thỉnh thoảng một tiếng to. */
const duoi = (r, mu) => Math.pow(r(), mu);

const LOP = {
  // ───────── nước
  mua(sr, r) {
    const a = new Hong(r), b = new Hong(r), hl = new Loc(sr).dat(420, 0.6), hr = new Loc(sr).dat(420, 0.6), ll = new Loc(sr).dat(7800, 0.6), lr = new Loc(sr).dat(7800, 0.6), nl = new Nau(r, sr), nr = new Nau(r, sr), t1 = new Troi(r, sr, 7), t2 = new Troi(r, sr, 2.3), bay = new Bay(sr, 96);
    return (L, R, n) => { const g = 0.72 + 0.36 * t1.lay(n) + 0.1 * t2.lay(n); for (let i = 0; i < n; i++) { L[i] += (ll.chay(hl.chay(a.lay()).hp).lp * 1.5 + nl.lay() * 0.05) * g; R[i] += (lr.chay(hr.chay(b.lay()).hp).lp * 1.5 + nr.lay() * 0.05) * g; }
      for (let k = poisson(r, 210 * g * n / sr); k > 0; k--) bay.go(1300 * Math.pow(5.2, r()), 0.004 + 0.012 * r(), 0.02 + 0.2 * duoi(r, 4), r() * 1.8 - 0.9, 0, r() * n | 0); bay.chay(L, R, n); };
  },
  kinh(sr, r) { // mưa gõ lên kính, ngoài trời nghe đục
    const a = new Hong(r), b = new Hong(r), ll = new Loc(sr).dat(520, 0.4), lr = new Loc(sr).dat(520, 0.4), con = new Troi(r, sr, 2.6, 1.7), con2 = new Troi(r, sr, 9), bay = new Bay(sr, 72); let chay = 0, chayF = 0;
    return (L, R, n) => { const g = con.lay(n), g2 = 0.7 + 0.5 * con2.lay(n); for (let i = 0; i < n; i++) { L[i] += ll.chay(a.lay()).bp * 0.62 * g2; R[i] += lr.chay(b.lay()).bp * 0.62 * g2; }
      for (let k = poisson(r, (9 + 46 * g) * n / sr); k > 0; k--) { const f = 850 + 1500 * r(), to = 0.05 + 0.34 * duoi(r, 3), p = r() * 1.5 - 0.75, d = r() * n | 0; bay.go(f, 0.016 + 0.02 * r(), to, p, 0, d); bay.go(f * (2.1 + 0.6 * r()), 0.008, to * 0.55, p, 0, d); }
      if (chay <= 0 && r() < 0.16 * n / sr) { chay = 0.5 + 0.9 * r(); chayF = 500 + 300 * r(); } if (chay > 0) { chay -= n / sr; if (r() < 38 * n / sr) bay.go(chayF * (0.8 + 0.7 * r()), 0.03, 0.045, 0.3, 7, r() * n | 0); } bay.chay(L, R, n); };
  },
  ton(sr, r) { // mái tôn: mỗi giọt làm rung vài mốt của tấm kim loại
    const M = [410, 655, 980, 1490, 2130, 3050, 4300], a = new Hong(r), b = new Hong(r), bl = new Loc(sr).dat(2300, 0.5), br = new Loc(sr).dat(2300, 0.5), con = new Troi(r, sr, 4), bay = new Bay(sr, 160);
    return (L, R, n) => { const g = 0.6 + 0.6 * con.lay(n); for (let i = 0; i < n; i++) { L[i] += bl.chay(a.lay()).bp * 0.75 * g; R[i] += br.chay(b.lay()).bp * 0.75 * g; }
      for (let k = poisson(r, 85 * g * n / sr); k > 0; k--) { const to = 0.03 + 0.26 * duoi(r, 3.4), p = r() * 1.7 - 0.85, d = r() * n | 0, l = 0.94 + 0.12 * r(), dau = r() * 4 | 0; for (let q = 0; q < 3; q++) { const f = M[Math.min(6, dau + q)] * l; bay.go(f, (0.05 - 0.011 * q) * (0.7 + 0.6 * r()), to * [0.8, 0.6, 0.36][q], p, 0, d); } } bay.chay(L, R, n); };
  },
  o(sr, r) { // trên tán ô: tiếng bụp căng của vải ngay trên đầu
    const a = new Hong(r), b = new Hong(r), hl = new Loc(sr).dat(700, 0.6), hr = new Loc(sr).dat(700, 0.6), ll = new Loc(sr).dat(4200, 0.6), lr = new Loc(sr).dat(4200, 0.6), con = new Troi(r, sr, 3.2), bay = new Bay(sr, 96);
    return (L, R, n) => { const g = 0.5 + 0.8 * con.lay(n); for (let i = 0; i < n; i++) { L[i] += ll.chay(hl.chay(a.lay()).hp).lp * 0.42; R[i] += lr.chay(hr.chay(b.lay()).hp).lp * 0.42; }
      for (let k = poisson(r, 48 * g * n / sr); k > 0; k--) { const to = 0.06 + 0.4 * duoi(r, 2.8), p = r() * 1.1 - 0.55, d = r() * n | 0, f = 210 + 250 * r(); bay.go(f, 0.045 + 0.025 * r(), to, p, -3, d); bay.go(f * 2.7, 0.014, to * 0.4, p, 0, d); bay.go(2400 + 1700 * r(), 0.005, to * 0.3, p, 0, d); } bay.chay(L, R, n); };
  },
  suoi(sr, r) { // suối: hàng trăm bong bóng nước, mỗi bóng kêu một nốt vút lên
    const a = new Hong(r), b = new Hong(r), bl = new Loc(sr), br = new Loc(sr), t = new Troi(r, sr, 1.4), t2 = new Troi(r, sr, 0.35), t3 = new Troi(r, sr, 6), bay = new Bay(sr, 120), nl = new Loc(sr).dat(260, 0.7), nr = new Loc(sr).dat(260, 0.7);
    return (L, R, n) => { const v = t.lay(n), v2 = t2.lay(n), v3 = t3.lay(n); bl.dat(900 + 900 * v + 260 * v2, 0.55); br.dat(1000 + 800 * v3 + 260 * v2, 0.55); const g = 0.45 + 0.25 * v2 + 0.2 * v; for (let i = 0; i < n; i++) { const x = a.lay(), y = b.lay(); L[i] += bl.chay(x).bp * g + nl.chay(x).lp * 0.12; R[i] += br.chay(y).bp * g + nr.chay(y).lp * 0.12; }
      for (let k = poisson(r, (60 + 60 * v) * n / sr); k > 0; k--) { const f = 380 * Math.pow(5.6, duoi(r, 1.3)); bay.go(f, 0.02 + 26 / f, 0.02 + 0.17 * duoi(r, 3), r() * 1.5 - 0.75, 4 + 9 * r(), r() * n | 0); } bay.chay(L, R, n); };
  },
  bien(sr, r) { // từng con sóng riêng: dâng, đổ, rồi bọt rút
    const mk = () => ({ t: 1e9, len: 0.0001, rut: 6, to: 0, pan: 0, f: new Loc(sr), g: new Loc(sr), h: new Hong(r) }); const S = [mk(), mk(), mk()], nl = new Hong(r), nr = new Hong(r), ll = new Loc(sr).dat(330, 0.6), lr = new Loc(sr).dat(330, 0.6), t = new Troi(r, sr, 8), sui = new Troi(r, sr, 0.05); let cho = 0, vi = 0;
    return (L, R, n) => { cho -= n / sr; if (cho <= 0) { const s = S[vi++ % 3]; s.t = 0; s.len = 2.8 + 2.2 * r(); s.rut = 4.6 + 3 * r(); s.to = 0.55 + 0.45 * r(); s.pan = r() * 1.1 - 0.55; cho = 5.6 + 5.4 * r(); }
      const nen = 0.55 + 0.4 * t.lay(n); for (let i = 0; i < n; i++) { L[i] += ll.chay(nl.lay()).lp * 0.42 * nen; R[i] += lr.chay(nr.lay()).lp * 0.42 * nen; }
      const su = 0.75 + 0.5 * sui.lay(n);
      for (const s of S) { if (s.t > s.len + s.rut) continue; const lenK = s.t < s.len, x = lenK ? s.t / s.len : (s.t - s.len) / s.rut; const e = lenK ? Math.pow(x, 2.6) : Math.pow(1 - x, 2.1); const f = lenK ? 240 + 2600 * Math.pow(x, 3.2) : 2840 - 1500 * Math.sqrt(x); s.f.dat(f, 0.55); const e1 = s.e ?? 0, de = (e - e1) / n; s.e = e; const a = (s.pan + 1) * Math.PI / 4, l = Math.cos(a) * 1.9, p = Math.sin(a) * 1.9, botD = lenK ? 0.16 * x : 0.5 * su, bot = s.bot = (s.bot ?? 0) + (botD - (s.bot ?? 0)) * 0.012; s.fg = (s.fg ?? 5200) + ((lenK ? 5200 : 3600 + 2200 * x) - (s.fg ?? 5200)) * 0.012; s.g.dat(s.fg, 0.6); for (let i = 0; i < n; i++) { const w = s.h.lay(), v = (s.f.chay(w).lp * 1.25 + s.g.chay(w).hp * bot) * (e1 + de * i) * s.to; L[i] += v * l; R[i] += v * p; } s.t += n / sr; } };
  },
  // ───────── trời
  sam(sr, r, bao) { // sấm theo cơn: chớp trước, tiếng sau; gần thì có tiếng nổ, xa chỉ còn rền
    const nl = new Nau(r, sr), nr = new Nau(r, sr), h = new Hong(r), h2 = new Hong(r), fl = new Loc(sr), fr = new Loc(sr), xe = new Loc(sr), v = new Vang(sr, 3.1, 3.4, 0.16), go = new Troi(r, sr, 0.28, 1.6), lan = new Troi(r, sr, 1.1); let cho = 5 + 6 * r(), tr = -1, gan = 0, dai = 0, t = 0, khe = 0, no = [], e1 = 0;
    return (L, R, n) => { const dt = n / sr; cho -= dt; if (cho <= 0 && tr < 0 && t >= dai) { gan = duoi(r, 1.5); tr = 0.35 + (1 - gan) * 3.6; bao?.({ chop: gan, sau: tr }); cho = 17 + 44 * r() * (0.6 + 0.8 * r()); }
      if (tr >= 0) { tr -= dt; if (tr < 0) { t = 0; e1 = 0; dai = 6 + 7 * r() + 3 * gan; khe = r() * 0.6 - 0.3; no = []; if (gan > 0.42) { let q = 0; const so = 3 + (r() * 5 | 0); for (let i = 0; i < so; i++) { no.push([q, (0.4 + 0.6 * r()) * (1 - i * 0.09)]); q += 0.03 + 0.15 * r(); } } } }
      const g0 = go.lay(n), l0 = lan.lay(n); if (t >= dai) { for (let i = 0; i < n; i++) { v.chay(0); L[i] += v.l * 0.3; R[i] += v.r * 0.3; nl.lay(); } return; }
      const x = t / dai; let e = Math.min(1, t / (0.5 - 0.42 * gan)) * Math.pow(1 - x, 1.7) * (0.35 + 0.95 * g0) * (0.55 + 0.6 * l0) * (0.55 + 0.6 * gan); let c = 0; for (const [q, a] of no) { const d = t - q; if (d >= 0) c = Math.max(c, a * Math.exp(-d * 15)); }
      const f = 70 + (90 + 420 * gan) * Math.pow(1 - x, 2.2); fl.dat(f * (1 + 0.2 * l0), 0.62); fr.dat(f * (1.18 - 0.2 * l0), 0.62); xe.dat(1500 + 2300 * gan, 0.5); const de = (e - e1) / n; c *= 0.34 * gan;
      for (let i = 0; i < n; i++) { const ee = e1 + de * i, k = xe.chay(h.lay()).lp * c * 2.2, a = fl.chay(nl.lay() * 0.9 + h2.lay() * 0.35).lp * ee, b = fr.chay(nr.lay() * 0.9 + h2.lay() * 0.2).lp * ee; v.chay((a + b) * 0.25 + k * 0.4); L[i] += a * (1 - khe) + k * (1 - khe) + v.l * 0.3; R[i] += b * (1 + khe) + k * (1 + khe) + v.r * 0.3; } e1 = e; t += dt; };
  },
  gio(sr, r) {
    const mk = (tan, rong, q, to) => ({ tan, rong, to, q, a: new Loc(sr), b: new Loc(sr), n: new Hong(r), m: new Hong(r), t: new Troi(r, sr, 3.4), u: new Troi(r, sr, 5.2, 1.6) }); const B = [mk(210, 260, 0.9, 1), mk(520, 480, 1.6, 0.62), mk(1150, 700, 3.2, 0.2)], con = new Troi(r, sr, 6.5, 1.3), rung = new Troi(r, sr, 0.22), nl = new Nau(r, sr), nr = new Nau(r, sr);
    return (L, R, n) => { const c = 0.18 + 0.95 * con.lay(n), rg = 0.86 + 0.28 * rung.lay(n); for (let i = 0; i < n; i++) { L[i] += nl.lay() * 0.05 * c; R[i] += nr.lay() * 0.05 * c; } for (const b of B) { const t = b.t.lay(n), u = b.u.lay(n), f = b.tan + b.rong * (0.55 * c + 0.45 * t); b.a.dat(f, b.q); b.b.dat(f * 1.07, b.q); const g = b.to * c * (0.35 + 0.9 * u) * rg, g0 = b.g ?? g, d = (g - g0) / n; b.g = g; for (let i = 0; i < n; i++) { const v = g0 + d * i; L[i] += b.a.chay(b.n.lay()).bp * v * 1.6; R[i] += b.b.chay(b.m.lay()).bp * v * 1.6; } } };
  },
  la(sr, r) { // tán lá: từng cụm lá đập vào nhau khi gió qua
    const con = new Troi(r, sr, 4.2, 1.5), cum = [0, 1, 2, 3].map((i) => ({ pan: -0.75 + 0.5 * i, n: new Hong(r), hp: new Loc(sr).dat(1700 + 500 * i, 0.6), lp: new Loc(sr).dat(6200 + 900 * i, 0.6), run: new Troi(r, sr, 0.045 + 0.012 * i, 1.8), vua: new Troi(r, sr, 0.9 + 0.4 * i, 1.4) })), bay = new Bay(sr, 48);
    return (L, R, n) => { const c = 0.1 + 0.95 * con.lay(n); for (const q of cum) { const g = c * (0.25 + 0.9 * q.vua.lay(n)) * (0.4 + 1.1 * q.run.lay(n)), g0 = q.g ?? g, d = (g - g0) / n; q.g = g; const a = (q.pan + 1) * Math.PI / 4, l = Math.cos(a) * 1.7, p = Math.sin(a) * 1.7; for (let i = 0; i < n; i++) { const v = q.lp.chay(q.hp.chay(q.n.lay()).hp).lp * (g0 + d * i); L[i] += v * l; R[i] += v * p; } }
      for (let k = poisson(r, 42 * c * c * n / sr); k > 0; k--) bay.go(2300 + 3600 * r(), 0.004 + 0.006 * r(), 0.015 + 0.09 * duoi(r, 3), r() * 1.8 - 0.9, 0, r() * n | 0); bay.chay(L, R, n); };
  },
  // ───────── sinh vật
  chim(sr, r) { // vài con chim, mỗi con một kiểu hót, đứng ở chỗ khác nhau, có quãng nghỉ
    const v = new Vang(sr, 1.5, 1.1, 0.35); const KIEU = [
      (c) => { const f = c.f, o = []; let t = 0; const so = 2 + (r() * 3 | 0); for (let i = 0; i < so; i++) { o.push([t, 0.13, f, f * 0.985, 1, 0]); o.push([t + 0.17, 0.17, f * 0.79, f * 0.77, 0.85, 0]); t += 0.46; } return o; },
      (c) => { const o = []; const so = 7 + (r() * 9 | 0), f = c.f * (0.95 + 0.1 * r()); for (let i = 0; i < so; i++) o.push([i * 0.071, 0.045, f * 1.16, f * 0.9, 0.35 + 0.65 * Math.sin(Math.PI * (i + 1) / (so + 1)), 0]); return o; },
      (c) => { const o = []; let t = 0; const so = 3 + (r() * 5 | 0); for (let i = 0; i < so; i++) { const f = c.f * (0.8 + 0.5 * r()), d = 0.06 + 0.13 * r(); o.push([t, d, f, f * (0.75 + 0.55 * r()), 0.5 + 0.5 * r(), r() < 0.4 ? 26 : 0]); t += d + 0.03 + 0.09 * r(); } return o; },
      (c) => { const o = []; const so = 1 + (r() * 3 | 0); for (let i = 0; i < so; i++) o.push([i * 0.24, 0.08, c.f * 1.3, c.f * 0.82, 0.9, 0]); return o; }];
    const CON = [[0, 3500, -0.6, 0.9], [1, 4300, 0.55, 0.5], [2, 2900, 0.15, 0.75], [3, 4900, -0.2, 0.42], [2, 3700, 0.85, 0.32]].map(([k, f, pan, to], i) => ({ k, f, pan, to, cho: 0.6 + i * 1.3 + 2 * r(), o: [], t: 0, ph: 0 })); const la = new Hong(r), lb = new Hong(r), fa = new Loc(sr).dat(1500, 0.5), fb = new Loc(sr).dat(1500, 0.5);
    return (L, R, n) => { const dt = 1 / sr; const X = new Float32Array(n); for (const c of CON) { if (!c.o.length) { c.cho -= n * dt; if (c.cho <= 0) { c.o = KIEU[c.k](c); c.t = 0; c.to1 = c.to * (0.6 + 0.4 * r()); } continue; } const a = (c.pan + 1) * Math.PI / 4, l = Math.cos(a), p = Math.sin(a); for (let i = 0; i < n; i++) { const s = c.o[0]; if (!s) break; const u = (c.t - s[0]) / s[1]; if (u >= 1) { c.o.shift(); if (!c.o.length) { c.cho = 1.8 + 7.5 * r() * (0.5 + r()); break; } } else if (u >= 0) { let f = s[2] + (s[3] - s[2]) * u; if (s[5]) f *= 1 + 0.035 * Math.sin(PI2 * s[5] * c.t); c.ph += PI2 * f * dt; const e = Math.sin(Math.PI * Math.pow(u, 0.7)); const y = (Math.sin(c.ph) + 0.10 * Math.sin(2 * c.ph)) * e * s[4] * c.to1 * 0.3; L[i] += y * l * 0.7; R[i] += y * p * 0.7; X[i] += y * 0.6; } c.t += dt; } if (c.ph > 1e4) c.ph %= PI2; }
      for (let i = 0; i < n; i++) { v.chay(X[i]); L[i] += v.l * 0.42 + fa.chay(la.lay()).lp * 0.018; R[i] += v.r * 0.42 + fb.chay(lb.lay()).lp * 0.018; } };
  },
  de(sr, r) { // dế: từng con kêu từng tiếng ba bốn nhịp, xa xa là cả bãi cỏ
    const CON = [[4150, -0.7, 0.55, 0.62], [4480, 0.6, 0.42, 0.71], [3890, 0.1, 0.3, 0.55], [4720, -0.25, 0.2, 0.83]].map(([f, pan, to, ky]) => ({ f, pan, to, ky, ph: 0, t: 0, so: 3 + (r() * 2 | 0), nghi: 0, lech: 1, troi: new Troi(r, sr, 9) })); const na = new Hong(r), nb = new Hong(r), ba = new Loc(sr).dat(4350, 9), bb = new Loc(sr).dat(4550, 9), xa = new Troi(r, sr, 5), rl = new Troi(r, sr, 0.055);
    return (L, R, n) => { const x0 = (0.4 + 0.6 * xa.lay(n)) * (0.55 + 0.7 * rl.lay(n)) * 0.55; for (let i = 0; i < n; i++) { L[i] += ba.chay(na.lay()).bp * x0; R[i] += bb.chay(nb.lay()).bp * x0; }
      for (const c of CON) { const m = c.troi.lay(n), a = (c.pan + 1) * Math.PI / 4, l = Math.cos(a), p = Math.sin(a), w = PI2 * c.f * (0.996 + 0.008 * m) / sr, to = c.to * (0.55 + 0.45 * m) * 0.16; if (c.nghi > 0) { c.nghi -= n / sr; continue; } for (let i = 0; i < n; i++) { const k = c.t * 31, q = Math.floor(k), u = k - q; if (q < c.so && u < 0.62) { c.ph += w; const e = Math.sin(Math.PI * u / 0.62); const y = Math.sin(c.ph) * e * e * to; L[i] += y * l; R[i] += y * p; } c.t += 1 / sr; if (c.t > c.ky * c.lech) { c.t = 0; c.lech = 0.94 + 0.12 * r(); c.so = 3 + (r() * 2 | 0); if (r() < 0.045) { c.nghi = 1.5 + 5 * r(); break; } } } if (c.ph > 1e4) c.ph %= PI2; } };
  },
  // ───────── trong nhà
  lua(sr, r) { // lửa: hơi lửa rền nhẹ, củi nổ thành chùm
    const nl = new Hong(r), nr = new Hong(r), ll = new Loc(sr).dat(360, 0.5), lr = new Loc(sr).dat(380, 0.5), h = new Hong(r), h2 = new Hong(r), xi = new Loc(sr).dat(3200, 0.5), xi2 = new Loc(sr).dat(3000, 0.5), phap = new Troi(r, sr, 0.16), t = new Troi(r, sr, 3), chum = new Troi(r, sr, 1.5, 2.6), bay = new Bay(sr, 90), b = new Loc(sr).dat(2400, 0.8); let nl2 = 0, nk = 1, np = 0, no = 0;
    return (L, R, n) => { const e = (0.45 + 0.5 * phap.lay(n)) * (0.65 + 0.5 * t.lay(n)), c = chum.lay(n); for (let i = 0; i < n; i++) { const w = xi.chay(h.lay()).hp * 0.09, w2 = xi2.chay(h2.lay()).hp * 0.09; L[i] += ll.chay(nl.lay()).lp * 0.34 * e + w * e; R[i] += lr.chay(nr.lay()).lp * 0.34 * e + w2 * e; }
      for (let k = poisson(r, (5 + 62 * c) * n / sr); k > 0; k--) { const to = 0.03 + 0.26 * duoi(r, 3.4), p = r() * 1.2 - 0.6, d = r() * n | 0; bay.go(1100 + 3900 * r(), 0.0022 + 0.007 * r(), to, p, 0, d); bay.go(600 + 900 * r(), 0.004 + 0.008 * r(), to * 0.6, p, 0, d); if (to > 0.17) { bay.go(130 + 110 * r(), 0.05, to * 0.5, p, -2, d); nl2 = to * 0.5; nk = Math.exp(-6.9 / (sr * (0.012 + 0.03 * r()))); np = p; } }
      if (nl2 > 0.001) { const a = (np + 1) * Math.PI / 4, l = Math.cos(a), p = Math.sin(a); for (let i = 0; i < n; i++) { const y = b.chay(r() * 2 - 1).bp * nl2; nl2 *= nk; L[i] += y * l; R[i] += y * p; } } no += n; bay.chay(L, R, n); };
  },
  quan(sr, r) { // quán cà phê: tiếng người rì rầm KHÔNG thành lời (nguyên âm ngẫu nhiên, nghe qua khoảng cách) + chén, máy pha
    const NA = [[700, 1150], [420, 1900], [320, 2150], [500, 950], [360, 800], [560, 1650]], NG = [105, 122, 138, 178, 205, 224, 116].map((f0, i) => ({ f0, pan: -0.9 + 0.3 * i, to: 0.5 + 0.5 * r(), ph: 0, a: new Loc(sr), b: new Loc(sr), f1: 500, f2: 1400, g1: 500, g2: 1400, am: 0, noi: r() < 0.6, cho: 3 * r(), e: 0, dich: 0, nh: new Troi(r, sr, 0.7) })); const xl = new Loc(sr).dat(2400, 0.6), xr = new Loc(sr).dat(2400, 0.6), v = new Vang(sr, 1.9, 0.9, 0.3), nl = new Hong(r), nr = new Hong(r), pl = new Loc(sr).dat(650, 0.5), pr = new Loc(sr).dat(650, 0.5), bay = new Bay(sr, 40), hoi = new Loc(sr).dat(5200, 0.6); let chen = 2 + 3 * r(), may = 14 + 20 * r(), mayCon = 0, me = 0; const X = new Float32Array(4096), Y = new Float32Array(4096);
    return (L, R, n) => { const dt = n / sr; for (let i = 0; i < n; i++) { X[i] = pl.chay(nl.lay()).lp * 0.10; Y[i] = pr.chay(nr.lay()).lp * 0.10; }
      for (const c of NG) { c.cho -= dt; if (c.cho <= 0) { c.noi = !c.noi; c.cho = c.noi ? 1.6 + 4.5 * r() : 0.7 + 3.4 * r(); } c.am -= dt; if (c.am <= 0) { c.am = 0.085 + 0.14 * r(); const q = NA[r() * 6 | 0]; c.g1 = q[0] * (c.f0 > 160 ? 1.15 : 1); c.g2 = q[1] * (c.f0 > 160 ? 1.12 : 1); c.dich = c.noi ? (r() < 0.2 ? 0.05 : 0.45 + 0.55 * r()) : 0; } c.f1 += (c.g1 - c.f1) * 0.09; c.f2 += (c.g2 - c.f2) * 0.09; c.a.dat(c.f1, 5); c.b.dat(c.f2, 7); const e0 = c.e; c.e += (c.dich - c.e) * Math.min(1, dt * 24); const d = (c.e - e0) / n, w = c.f0 * (0.9 + 0.28 * c.nh.lay(n)) / sr, a = (c.pan + 1) * Math.PI / 4, l = Math.cos(a) * c.to, p = Math.sin(a) * c.to; if (e0 < 1e-3 && c.e < 1e-3) continue; for (let i = 0; i < n; i++) { c.ph += w; if (c.ph >= 1) c.ph -= 1; const s = (c.ph < 0.42 ? Math.sin(Math.PI * c.ph / 0.42) : -0.35) + (r() - 0.5) * 0.18, y = (c.a.chay(s).bp * 0.6 + c.b.chay(s).bp * 0.75) * (e0 + d * i) * 0.34; X[i] += y * l; Y[i] += y * p; } }
      chen -= dt; if (chen <= 0) { chen = 1.6 + 8 * r() * r() + 1.5 * r(); const p = r() * 1.6 - 0.8, so = 1 + (r() * 2.4 | 0), g = 0.03 + 0.06 * r(), l0 = 0.9 + 0.25 * r(); for (let q = 0; q < so; q++) for (const [f, a, d] of [[2150, 1, 0.16], [3480, 0.6, 0.11], [5320, 0.35, 0.07]]) bay.go(f * l0, d, a * g * (1 - 0.35 * q), p, 0, (q * (0.07 + 0.06 * r()) * sr) | 0); }
      may -= dt; if (may <= 0 && mayCon <= 0) { mayCon = 3 + 4 * r(); may = 35 + 60 * r(); } mayCon -= dt; const m1 = me; me += ((mayCon > 0 ? 1 : 0) - me) * Math.min(1, dt * 2.2);
      for (let i = 0; i < n; i++) { const x = xl.chay(X[i]).lp, y = xr.chay(Y[i]).lp; v.chay((x + y) * 0.5); let h = 0; if (m1 > 1e-3) h = hoi.chay(r() * 2 - 1).bp * 0.022 * m1; L[i] += x * 0.8 + v.l * 0.8 + h * 0.6; R[i] += y * 0.8 + v.r * 0.8 + h; } bay.chay(L, R, n); };
  },
  quat(sr, r) { // quạt: gió đều, cánh quạt lướt, ù rất nhỏ
    const a = new Hong(r), b = new Hong(r), al = new Loc(sr).dat(620, 0.45), ar = new Loc(sr).dat(660, 0.45), cl = new Loc(sr).dat(2600, 0.5), cr = new Loc(sr).dat(2600, 0.5), t = new Troi(r, sr, 6); let ph = 0, u1 = 0;
    return (L, R, n) => { const f = 21.5 + 0.35 * t.lay(n); for (let i = 0; i < n; i++) { ph += f / sr; if (ph >= 1) ph -= 1; u1 += 2 * Math.PI * 49.6 / sr; if (u1 > PI2) u1 -= PI2; const m = 1 + 0.16 * Math.sin(PI2 * ph) + 0.05 * Math.sin(PI2 * 2 * ph + 1), x = a.lay(), y = b.lay(), u = Math.sin(u1) * 0.020 + Math.sin(u1 * 2 + 0.6) * 0.012; L[i] += (al.chay(x).lp * 0.6 + cl.chay(x).bp * 0.42) * m + u; R[i] += (ar.chay(y).lp * 0.6 + cr.chay(y).bp * 0.42) * m + u; } };
  },
  tau(sr, r) { // tàu: toa rền đều, bánh lăn qua mối nối ray thành từng cặp
    const nl = new Hong(r), nr = new Hong(r), ll = new Loc(sr).dat(340, 0.5), lr = new Loc(sr).dat(360, 0.5), h = new Hong(r), h2 = new Hong(r), bl = new Loc(sr).dat(760, 0.6), br = new Loc(sr).dat(820, 0.6), lac = new Troi(r, sr, 1.3), t = new Troi(r, sr, 11), bay = new Bay(sr, 48); let cho = 0.4, ken = 6 + 8 * r();
    const nhip = (tre, to, p) => { bay.go(66 + 8 * r(), 0.17, to * 0.95, p, -1.2, tre); bay.go(128 + 14 * r(), 0.09, to * 0.55, p, 0, tre); bay.go(410 + 60 * r(), 0.032, to * 0.24, p, 0, tre); bay.go(980 + 180 * r(), 0.018, to * 0.14, p, 0, tre + 30); };
    return (L, R, n) => { const g = 0.75 + 0.4 * lac.lay(n), van = 0.93 + 0.14 * t.lay(n); for (let i = 0; i < n; i++) { L[i] += ll.chay(nl.lay()).lp * 0.62 * g + bl.chay(h.lay()).bp * 0.30 * g; R[i] += lr.chay(nr.lay()).lp * 0.62 * g + br.chay(h2.lay()).bp * 0.30 * g; }
      cho -= n / sr; if (cho <= 0) { const ky = 1.42 / van; cho += ky; const a = 0.30 + 0.09 * r(), s = (x) => (x * sr / van) | 0; nhip(s(0), a, -0.25); nhip(s(0.155 + 0.006 * r()), a * 0.86, -0.2); nhip(s(0.60 + 0.012 * r()), a * 0.74, 0.25); nhip(s(0.755 + 0.012 * r()), a * 0.64, 0.3); }
      ken -= n / sr; if (ken <= 0) { ken = 7 + 16 * r(); const f = 1500 + 900 * r(), p = r() - 0.5; for (let q = 0; q < 3; q++) bay.go(f * (1 + 0.004 * q), 0.16, 0.012, p, 0.3, (q * 0.05 * sr) | 0); } bay.chay(L, R, n); };
  },
  // ───────── đều
  trang(sr, r) { const a = new Loc(sr).dat(13000, 0.6), b = new Loc(sr).dat(13000, 0.6); return (L, R, n) => { for (let i = 0; i < n; i++) { L[i] += a.chay(r() * 2 - 1).lp * 0.3; R[i] += b.chay(r() * 2 - 1).lp * 0.3; } }; },
  hong(sr, r) { const a = new Hong(r), b = new Hong(r); return (L, R, n) => { for (let i = 0; i < n; i++) { L[i] += a.lay(); R[i] += b.lay(); } }; },
  nau(sr, r) { const a = new Nau(r, sr), b = new Nau(r, sr), c = new Loc(sr).dat(28, 0.7), d = new Loc(sr).dat(28, 0.7); return (L, R, n) => { for (let i = 0; i < n; i++) { L[i] += c.chay(a.lay()).hp * 0.4; R[i] += d.chay(b.lay()).hp * 0.4; } }; },
  // ───────── bàn học
  tich(sr, r) { // đồng hồ để bàn: đúng một giây một tiếng, tích khác tắc
    const bay = new Bay(sr, 24); let dem = 0, le = 0;
    return (L, R, n) => { dem -= n; if (dem <= 0) { const tre = Math.max(0, dem + n) | 0; dem += sr; le ^= 1; const k = le ? 1 : 0.86, a = 0.5 * (0.95 + 0.1 * r()); bay.go(2350 * k, 0.018, a, 0.1, 0, tre); bay.go(3900 * k, 0.010, a * 0.6, 0.1, 0, tre); bay.go(620 * k, 0.035, a * 0.42, 0.1, 0, tre); bay.go(2900 * k, 0.010, a * 0.3, 0.1, 0, tre + (0.021 * sr | 0)); } bay.chay(L, R, n); };
  },
  but(sr, r) { // bút trên giấy: nét, chữ, dòng, rồi dừng nghĩ
    const w = new Hong(r), f = new Loc(sr).dat(3000, 0.8), g2 = new Loc(sr).dat(420, 0.8), xop = new Troi(r, sr, 0.004); let t = 0, dai = 0, cho = 0.3, to = 0, tan = 3000, net = 6, chu = 7, ph = 0;
    return (L, R, n) => { const dt = 1 / sr; for (let i = 0; i < n; i++) { if (cho > 0) { cho -= dt; if (cho <= 0) { t = 0; dai = 0.05 + 0.13 * r(); to = 0.45 + 0.55 * r(); tan = 2100 + 1900 * r(); f.dat(tan, 0.8); } const y0 = f.chay(0).bp; L[i] += y0; R[i] += y0; continue; } const u = t / dai; if (u >= 1) { if (--net > 0) cho = 0.02 + 0.06 * r(); else if (--chu > 0) { net = 3 + (r() * 9 | 0); cho = 0.14 + 0.24 * r(); } else { net = 5; chu = 4 + (r() * 8 | 0); cho = r() < 0.45 ? 3 + 5 * r() : 0.8 + 1.2 * r(); } continue; } if ((i & 31) === 0) f.dat(tan * (0.72 + 0.5 * Math.sin(Math.PI * u)), 0.8); const e = Math.sin(Math.PI * u) * to * (0.45 + 0.9 * xop.lay()), s = w.lay() * e; ph += 1; const y = f.chay(s).bp * 1.5 + g2.chay(s).bp * 0.5; L[i] += y * 0.85; R[i] += y; t += dt; } };
  },
};

/** Tiếng một lần: chuông hết giờ, mèo gừ, sấm gọi tay. */
const SU = {
  chuong(sr, r) { const b = new Bay(sr, 24); let c = 4.6 * sr | 0; const o = (f, tre, to) => [[1, 1, 3.6], [2.01, 0.5, 2.4], [2.98, 0.28, 1.6], [4.23, 0.13, 0.9]].forEach(([k, a, d]) => b.go(f * k, d, a * to, 0, 0, tre)); o(523.25, 0, 0.12); o(659.25, 0.42 * sr | 0, 0.105); o(783.99, 0.84 * sr | 0, 0.1); void r; return (L, R, n) => { b.chay(L, R, n); return (c -= n) > 0; }; },
  meo(sr, r) { let i0 = 0, l = 0; const N = 3 * sr | 0, f = new Loc(sr).dat(420, 0.6); return (L, R, n) => { for (let i = 0; i < n && i0 < N; i++, i0++) { const x = i0 / sr, q = x % 1.5, nhip = (x * (q < 0.8 ? 25 : 22)) % 1; l += ((r() * 2 - 1) - l) * 0.12; const y = f.chay(l * Math.exp(-nhip * 5)).lp * Math.sin(Math.PI * q / 1.5) * Math.min(1, x * 4) * Math.min(1, (3 - x) * 3) * 1.5; L[i] += y; R[i] += y; } return i0 < N; }; },
};

/**
 * Cân mỗi lớp về cùng một độ to: thanh kéo ở mức cao nhất ⇒ khoảng −20 LUFS (đo bằng scripts/do-tieng-nen.mjs).
 * Lớp thưa tiếng (bút, tích tắc, chim, sấm) cân theo đỉnh nên LUFS thấp hơn.
 */
export const CAN = {
  mua: 0.394, kinh: 0.961, ton: 0.831, o: 1.143, suoi: 0.982, bien: 0.799, sam: 0.72, gio: 1.196, la: 1.103, chim: 0.909, de: 1.644, lua: 2.603, quan: 3.623, quat: 1.173, tau: 1.459, trang: 0.426, hong: 0.384, nau: 0.38, tich: 0.869, but: 0.473,
};
export const MA_LOP = Object.keys(LOP);
/** Thanh 0..1 ⇒ hệ số nhân: tai nghe theo dB nên không nhân thẳng. */
export const doTo = (v) => (v <= 0 ? 0 : Math.pow(kep(v, 0, 1), 1.7));

/** Bộ trộn: gom các lớp đang bật, đổi mức êm, hạ tiếng khi có giọng nói, chặn đỉnh ở −1 dB. Dùng chung cho worklet, bản dựng sẵn và phép đo. */
export class BoTron {
  constructor(sr, hat, bao) { this.sr = sr; this.r = taoNgau(hat); this.bao = bao; this.l = new Map(); this.su = []; this.tong = 1; this.tongD = 1; this.nho = 1; this.nhoD = 1; this.gr = 1; this.a = new Float32Array(4096); this.b = new Float32Array(4096); }
  muc(m) { for (const k of MA_LOP) { const v = doTo(m[k] ?? 0) * CAN[k]; const c = this.l.get(k); if (c) c.d = v; else if (v > 0) this.l.set(k, { chay: LOP[k](this.sr, taoNgau(this.r() * 4294967295), this.bao), g: 0, d: v }); } }
  datNho(v) { this.nhoD = v; }
  datTong(v) { this.tongD = v; }
  tieng(k) { if (SU[k]) this.su.push(SU[k](this.sr, this.r)); }
  /** Ghi đè L, R. Trả false khi không còn gì để kêu. */
  chay(L, R) {
    const n = L.length, sr = this.sr; L.fill(0); R.fill(0); let con = false; const a = this.a.subarray(0, n), b = this.b.subarray(0, n), k7 = 1 - Math.exp(-n / sr / 0.45);
    for (const [k, c] of this.l) { const g0 = c.g; c.g += (c.d - c.g) * k7; if (c.d === 0 && c.g < 2e-5) { this.l.delete(k); continue; } con = true; a.fill(0); b.fill(0); c.chay(a, b, n); const d = (c.g - g0) / n; for (let i = 0; i < n; i++) { const g = g0 + d * i; L[i] += a[i] * g; R[i] += b[i] * g; } }
    const n0 = this.nho, t0 = this.tong; this.nho += (this.nhoD - this.nho) * (1 - Math.exp(-n / sr / (this.nhoD < this.nho ? 0.12 : 0.8))); this.tong += (this.tongD - this.tong) * (1 - Math.exp(-n / sr / 0.12)); const g0 = n0 * t0, dg = (this.nho * this.tong - g0) / n; for (let i = 0; i < n; i++) { const g = g0 + dg * i; L[i] *= g; R[i] *= g; }
    if (this.su.length) { con = true; this.su = this.su.filter((s) => s(L, R, n)); }
    // chặn đỉnh: hạ ngay trong khối có đỉnh, nhả chậm; dốc trong khối để không kêu lách tách
    let d = 0; for (let i = 0; i < n; i++) { const x = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (x > d) d = x; } const dich = d > 0.84 ? 0.84 / d : 1, r0 = this.gr; this.gr = dich < r0 ? dich : r0 + (dich - r0) * (1 - Math.exp(-n / sr / 0.35)); if (r0 < 1 || this.gr < 1) { const s = (this.gr - r0) / Math.min(n, 48); for (let i = 0; i < n; i++) { const g = i < 48 ? r0 + s * i : this.gr; L[i] = kep(L[i] * g, -0.89, 0.89); R[i] = kep(R[i] * g, -0.89, 0.89); } }
    return con;
  }
}

if (typeof registerProcessor === 'function') {
  registerProcessor('tieng-nen', class extends AudioWorkletProcessor {
    constructor() {
      super(); this.b = new BoTron(sampleRate, (Math.random() * 4294967295) >>> 0, (e) => this.port.postMessage(e)); this.im = 0;
      this.port.onmessage = ({ data: d }) => { if (d.muc) this.b.muc(d.muc); if (d.nho !== undefined) this.b.datNho(d.nho); if (d.tong !== undefined) this.b.datTong(d.tong); if (d.tieng) this.b.tieng(d.tieng); };
    }
    process(_v, ra) { const [L, R] = ra[0]; const con = this.b.chay(L, R ?? L); if (con) this.im = 0; else if (++this.im === 400) this.port.postMessage({ het: true }); return true; }
  });
}
