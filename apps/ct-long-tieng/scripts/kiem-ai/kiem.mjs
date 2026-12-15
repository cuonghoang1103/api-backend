/**
 * Hàm chấm cho bộ test "lệnh tự nhiên" của Trợ lý AI (M1, 15/12/2026). THUẦN — chỉ đọc hai trạng thái dự án
 * (trước / sau một lượt AI) + các công cụ AI đã gọi + chữ AI trả lời. Mỗi hàm kiểm trả `true` hoặc chuỗi lý do sai.
 */

export const SAI = 0.15;
export const dai = (c) => (c.b - c.a) / (c.toc || 1);
export const tong = (d) => d.chuoi.reduce((s, c) => s + dai(c), 0);
/** Mốc bắt đầu (giây dựng) của từng clip. */
export const dauClip = (d) => { let t = 0; return d.chuoi.map((c) => { const x = t; t += dai(c); return x; }); };
/** Chỗ cắt = mốc bắt đầu của clip thứ 2 trở đi. */
export const choCat = (d) => dauClip(d).slice(1);
export const gan = (x, y, s = SAI) => Math.abs(x - y) <= s;
export const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.round(t % 60 * 10) / 10).padStart(2, '0')}`;

/** Giây dựng t ⇒ {nguon, src} (giây nguồn), null nếu ngoài bản dựng. */
export function nguonTai(d, t) {
  let T = 0;
  for (const c of d.chuoi) {
    const L = dai(c);
    if (t >= T - 1e-6 && t < T + L - 1e-6) return { nguon: c.nguon, src: c.a + (t - T) * (c.toc || 1), clip: c.id };
    T += L;
  }
  return null;
}

export function clipTai(d, t) {
  const ds = dauClip(d);
  let j = -1;
  ds.forEach((x, i) => { if (Math.abs(x - t) <= 0.6 && (j < 0 || Math.abs(x - t) < Math.abs(ds[j] - t))) j = i; });
  return j >= 0 ? d.chuoi[j] : null;
}

const bo = (x) => { const { capNhat: _c, ...r } = x; return JSON.stringify(r); };
export const giongHet = (a, b) => bo(a) === bo(b);

/** Nhạc nền chạy LIỀN suốt bản dựng: các khối nhạc phủ [0, tổng], chỗ nối khớp giây tệp. */
export function nhacLien(d) {
  const n = d.amPhu.filter((a) => a.kieu === 'nhac').sort((x, y) => x.batDau - y.batDau);
  if (!n.length) return 'không còn nhạc nền';
  if (n[0].batDau > 0.3) return `nhạc bắt đầu muộn ${n[0].batDau}`;
  const T = tong(d);
  for (let i = 1; i < n.length; i++) {
    const p = n[i - 1];
    if (n[i].batDau - p.ketThuc > 0.3) return `nhạc hở ${mmss(p.ketThuc)}–${mmss(n[i].batDau)}`;
    const cuoiTep = p.a + (p.ketThuc - p.batDau);
    if (p.khoId === n[i].khoId && !p.lapLai && Math.abs(cuoiTep - n[i].a) > 0.3) return `nhạc nhảy giây tệp ở ${mmss(n[i].batDau)}`;
  }
  if (n[n.length - 1].ketThuc < T - 0.5) return `nhạc hết sớm ${mmss(n[n.length - 1].ketThuc)} < ${mmss(T)}`;
  return true;
}

/** Tìm đoạn đã xoá (giả sử MỘT khoảng liền) bằng cách so ánh xạ giây dựng → giây nguồn trước / sau. */
export function doanDaXoa(truoc, sau) {
  const dl = tong(truoc) - tong(sau);
  if (dl < 0.05) return null;
  const T = tong(sau);
  let s = null;
  for (let t = 0; t < T; t += 0.05) {
    const a = nguonTai(truoc, t), b = nguonTai(sau, t);
    if (!a || !b || a.nguon !== b.nguon || Math.abs(a.src - b.src) > 0.08) { s = t; break; }
  }
  if (s === null) s = T;
  // Phía sau đoạn xoá phải khớp truoc(t + dl).
  for (let t = s + 0.05; t < T - 0.05; t += 0.25) {
    const a = nguonTai(truoc, t + dl), b = nguonTai(sau, t);
    if (!a || !b || a.nguon !== b.nguon || Math.abs(a.src - b.src) > 0.1) return { a: s, b: s + dl, lienMach: false, tai: t };
  }
  return { a: s, b: s + dl, lienMach: true };
}

/** Kiểm "đã xoá đúng [a, b] giây dựng, phần sau dồn lên, nhạc liền". */
export function kiemCat(a, b, s = 0.35) {
  return ({ truoc, sau }) => {
    const x = doanDaXoa(truoc, sau);
    if (!x) return `không xoá gì (tổng ${mmss(tong(sau))})`;
    if (!x.lienMach) return `xoá không thành một khoảng liền (lệch ở ${mmss(x.tai)})`;
    if (!gan(x.a, a, s) || !gan(x.b, b, s)) return `xoá ${mmss(x.a)}–${mmss(x.b)}, mong ${mmss(a)}–${mmss(b)}`;
    const nl = truoc.amPhu.some((p) => p.kieu === 'nhac') ? nhacLien(sau) : true;
    return nl === true ? true : `nhạc: ${nl}`;
  };
}

export const khongDoi = ({ truoc, sau }) => (giongHet(truoc, sau) ? true : 'dự án bị sửa');

/** AI hỏi lại / đưa phương án (câu mơ hồ). */
export const hoiLai = (chu) => /\?|phương án|lựa chọn|bạn muốn|ý bạn|cụ thể|chỗ nào|đoạn nào|cách nào|\n\s*(1[.)]|-|•)/i.test(chu);
export const moHo = (ctx) => {
  if (!giongHet(ctx.truoc, ctx.sau)) return 'câu mơ hồ mà AI đã sửa dự án';
  return hoiLai(ctx.chu) ? true : 'không hỏi lại / không đưa phương án';
};

/** Lượt hỏi xác nhận: chưa xoá gì + nhắc lại khoảng (mm:ss). */
export const hoiXacNhan = (a, b) => (ctx) => {
  if (Math.abs(tong(ctx.truoc) - tong(ctx.sau)) > 0.05) return 'xoá luôn mà không hỏi xác nhận';
  const m = (t) => { const p = Math.floor(t / 60), g = Math.round(t % 60); return [`${p}:${String(g).padStart(2, '0')}`, `${String(p).padStart(2, '0')}:${String(g).padStart(2, '0')}`]; };
  const co = (t) => m(t).some((x) => ctx.chu.includes(x));
  return co(a) && co(b) ? true : `không nhắc lại khoảng ${m(a)[0]}–${m(b)[0]}`;
};

export const coGoi = (ctx, ten) => ctx.congCu.some((c) => c.ten === ten);
export const nhac = (d) => d.amPhu.filter((a) => a.kieu === 'nhac');
export const sfxTai = (d, t, re, s = 0.6) => d.amPhu.find((a) => a.kieu === 'sfx' && gan(a.batDau, t, s) && (!re || re.test(`${a.ten} ${a.khoId}`)));
export const beat = (d) => d.danhDau.filter((x) => x.loai === 'beat' || x.loai === 'downbeat').map((x) => x.t).sort((a, b) => a - b);
export const downbeat = (d) => d.danhDau.filter((x) => x.loai === 'downbeat').map((x) => x.t).sort((a, b) => a - b);
/** Số chỗ cắt trùng mốc nhịp (±s). */
export const catTrenNhip = (d, s = 0.07) => { const b = beat(d); return choCat(d).filter((t) => b.some((x) => Math.abs(x - t) <= s)).length; };
/** Khoảng cách (tính theo số nhịp) giữa các chỗ cắt liên tiếp nằm trên nhịp. */
export function soNhipGiuaCat(d) {
  const b = beat(d);
  const idx = choCat(d).map((t) => b.findIndex((x) => Math.abs(x - t) <= 0.07)).filter((i) => i >= 0);
  const ra = [];
  for (let i = 1; i < idx.length; i++) ra.push(idx[i] - idx[i - 1]);
  return ra;
}
export const trungVi = (ds) => { if (!ds.length) return NaN; const s = [...ds].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
export const lopTen = (d, re) => d.lop.filter((l) => re.test(l.ten ?? ''));
export const mauRgb = (h) => { const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(h ?? ''); return m ? [1, 2, 3].map((i) => parseInt(m[i], 16)) : null; };
export const tatCa = (...ds) => (ctx) => { for (const f of ds) { const r = f(ctx); if (r !== true) return r; } return true; };
