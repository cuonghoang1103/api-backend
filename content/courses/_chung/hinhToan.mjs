/**
 * hinhToan — vẽ hình toán cho bài đọc (math-for-ml, machine-learning, statistics…): chỉ khai toạ độ, máy lo phần vẽ.
 *
 *   hinh({ x: [-1, 8], y: [-1, 9], rong: 420, ve: [
 *     { mui: [[0, 0], [3, 4]], mau: 'xanh', chu: 'q' },                    mũi tên
 *     { doan: [[3, 4], [3, 0]], net: 'dut' },                             đoạn thẳng
 *     { ham: (x) => x * x, tu: -1, den: 3, mau: 'cam', chu: 'y = x²' },   đồ thị hàm
 *     { diem: [[1, 2], [2, 3]], mau: 'la' },                              chấm
 *     { gay: [[0, 0], [1, 2], [2, 1]], mau: 'tim' },                      đường gấp khúc
 *     { vung: [[0, 0], [3, 0], [3, 4]], mau: 'xanh' },                    vùng tô nhạt
 *     { cot: [[1, 5], [2, 8]], be: 0.8, mau: 'cam' },                     cột [tâm, cao]
 *     { cung: [0, 0], r: 1.2, tu: 53, den: 90, chu: '37°' },              cung góc (độ, ngược chiều kim đồng hồ từ trục x)
 *     { elip: [0, 0], a: 2, b: 1, nghieng: 30, mau: 'xam' },              elip (đường đồng mức)
 *     { chu: ['label', 'nhãn'], tai: [4, 5], mau: 'cam', neo: 'giua' },   chữ
 *   ], truc: ['x label', 'nhãn trục x', 'y label', 'nhãn trục y'], vuong: true },
 *   'EN: what the picture shows', 'VI: hình cho thấy gì')
 *
 * Cột theo nhóm (không phải số đo) thì đặt tên từng nhóm thay cho số ở trục ngang: tenX: [[1, ['came', 'tới']], [2, ['no-show', 'vắng']]].
 * Trục dọc chỉ để xếp hàng (không có đơn vị) thì để trống hai tên trục dọc: truc: ['Bookings', 'Lượt đặt', '', ''] ⇒ máy bỏ số ở trục dọc.
 *
 * Trả [en, vi] như mọi hàm trong _chung. Hình là <img> dữ liệu SVG (bộ lọc HTML của trang học gỡ <svg> trần) có nền giấy ô ly riêng nên đọc
 * được ở cả giao diện sáng lẫn tối. Màu luôn đi kèm nhãn chữ, không bắt người đọc phân biệt chỉ bằng màu.
 */
const MAU = { xanh: '#1d4ed8', cam: '#c2410c', la: '#15803d', tim: '#7e22ce', hong: '#be185d', xam: '#64748b', den: '#0f172a' };
const thoat = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const so = (n) => { if (!Number.isFinite(n)) throw new Error('hinh: toạ độ không phải số'); return +n.toFixed(1); };
// Trục ĐẾM (phiếu, lượt, bước…) không có nửa phiếu ⇒ vạch chỉ rơi vào số nguyên. Trục dọc chỉ để xếp hàng ⇒ bỏ số.
const TRUC_DEM = /^(slips?|bookings?|booking pairs|shifts?|steps?|stages?|ranks?|rounds?|folds?|runs?|windows?|days?|days ahead|lead days|cases?|people|person|ticks|columns|devices|groups|sets|units|choices|readers?|rooms?|room order|room a to d|column a to c|layers?|positions?|semesters?|records?|class|k|leaf|tree|count|alerts|misses|tickets?|visits|absences|tokens|component|models?|methods?|pairs?|questions?|plan|draws|degree|splits?|audits|depth|votes|handovers|deliver(y|ies)|requests|word|approach|feature order|wednesday index|shift number|weeks?|months?)$/i;
const TRUC_XEP_HANG = /^(stage|part|timeline|markers?|splits?|set|sets of data|depth choice|choice|approach|event)$/i;
const BUOC = [0.01, 0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000, 2000, 5000, 10000];

function buocChia(khoang, soVach) { return BUOC.find((b) => khoang / b <= soVach) ?? khoang / soVach; }

export function svgToan({ x = [-1, 6], y = [-1, 6], rong = 420, cao, vuong = false, ve = [], truc, luoi = true, soTruc = true, tenX }, ngonNgu) {
  // Nhãn chỉ khai một lần cho cả hai tiếng mà là con số thì bản Việt đổi dấu chấm thập phân thành dấu phẩy.
  const phay = (s) => (ngonNgu ? String(s).replace(/^([^\d(]*\d+)\.(\d+\s*%?)$/, '$1,$2') : String(s));
  const chon = (c) => (Array.isArray(c) ? c[ngonNgu] : phay(c));
  // Có khai trục mà bỏ trống tên trục dọc ⇒ chiều dọc chỉ để xếp hàng, số trên đó vô nghĩa nên không vẽ.
  const soDoc = soTruc && !(truc && ((!truc[2] && !truc[3]) || TRUC_XEP_HANG.test(truc[2])));
  const L = soTruc ? 34 : 14, R = 14, T = truc ? 30 : 14, D = (soTruc ? 24 : 14) + (truc ? 16 : 0);
  const w = rong - L - R; const h = vuong ? (w * (y[1] - y[0])) / (x[1] - x[0]) : (cao ?? Math.round(rong * 0.62)) - T - D;
  const H = Math.round(h + T + D);
  if (H > 640) throw new Error(`hinh: cao ${H}px, thu nhỏ khoảng y hoặc rong`);
  const X = (v) => so(L + ((v - x[0]) / (x[1] - x[0])) * w); const Y = (v) => so(T + ((y[1] - v) / (y[1] - y[0])) * h);
  const trong = ([a, b]) => { const s = 1e-9; if (a < x[0] - s || a > x[1] + s || b < y[0] - s || b > y[1] + s) throw new Error(`hinh: điểm (${a}, ${b}) nằm ngoài khung`); return [a, b]; };
  const ra = []; const nhan = [];
  const dem = (i, k) => (truc && TRUC_DEM.test(truc[i] ?? '') ? Math.max(1, Math.ceil(k)) : k);
  const bx = dem(0, buocChia(x[1] - x[0], 9)), by = dem(2, buocChia(y[1] - y[0], 8));
  const vach = (a, b, k) => { const r = []; for (let i = Math.ceil(a / k - 1e-9); i * k <= b + 1e-9; i++) r.push(+(i * k).toFixed(4)); return r; };
  for (const [v, ten] of tenX ?? []) nhan.push(`<text x="${X(v)}" y="${so(T + h + 15)}" text-anchor="middle" fill="#334155" font-size="12">${thoat(chon(ten))}</text>`);
  if (!tenX) for (const v of vach(x[0], x[1], bx)) { if (luoi) ra.push(`<line x1="${X(v)}" y1="${T}" x2="${X(v)}" y2="${so(T + h)}" stroke="#dbe4ee"/>`); if (soTruc) nhan.push(`<text x="${X(v)}" y="${so(T + h + 15)}" text-anchor="middle" fill="#475569" font-size="11">${phay(v).replace('-', '−')}</text>`); }
  for (const v of vach(y[0], y[1], by)) { if (luoi && (soDoc || !soTruc)) ra.push(`<line x1="${L}" y1="${Y(v)}" x2="${so(L + w)}" y2="${Y(v)}" stroke="#dbe4ee"/>`); if (soDoc) nhan.push(`<text x="${L - 6}" y="${so(Y(v) + 4)}" text-anchor="end" fill="#475569" font-size="11">${phay(v).replace('-', '−')}</text>`); }
  if (y[0] <= 0 && y[1] >= 0) ra.push(`<line x1="${L}" y1="${Y(0)}" x2="${so(L + w)}" y2="${Y(0)}" stroke="#94a3b8" stroke-width="1.4"/>`);
  if (x[0] <= 0 && x[1] >= 0) ra.push(`<line x1="${X(0)}" y1="${T}" x2="${X(0)}" y2="${so(T + h)}" stroke="#94a3b8" stroke-width="1.4"/>`);
  const hop = [];
  const chu = (s, px0, py0, mau, neo = 'middle') => {
    const c = String(chon(s)); const r = c.length * 7.9; let trai = px0 - (neo === 'middle' ? r / 2 : neo === 'end' ? r : 0);
    trai = Math.min(Math.max(trai, 4), rong - r - 4); const px = trai + (neo === 'middle' ? r / 2 : neo === 'end' ? r : 0); const py = Math.min(Math.max(py0, T + 10), T + h - 3);
    const o = [trai + 2, py - 11, trai + r - 2, py + 2]; const de = hop.find((k) => o[0] < k[2] && o[2] > k[0] && o[1] < k[3] && o[3] > k[1]);
    if (de) throw new Error(`hinh: nhãn "${c}" chồng lên "${de[4]}", thêm lech: [dx, dy] (px)`); hop.push([...o, c]);
    nhan.push(`<text x="${so(px)}" y="${so(py)}" text-anchor="${neo}" fill="${mau}" font-size="14" font-weight="600" stroke="#fbfdff" stroke-width="4" paint-order="stroke">${thoat(c)}</text>`); };
  for (const v of ve) {
    const m = MAU[v.mau ?? (v.mui || v.ham || v.gay ? 'xanh' : 'xam')]; if (!m) throw new Error(`hinh: không có màu ${v.mau}`);
    const net = v.net === 'dut' ? ' stroke-dasharray="5 4"' : ''; const day = v.day ?? 2.4;
    if (v.mui) {
      const [[a, b], [c, d]] = v.mui.map(trong); const x1 = X(a), y1 = Y(b), x2 = X(c), y2 = Y(d); const g = Math.atan2(y2 - y1, x2 - x1); const n = 11;
      if (Math.hypot(x2 - x1, y2 - y1) < 6) throw new Error('hinh: mũi tên quá ngắn');
      ra.push(`<line x1="${x1}" y1="${y1}" x2="${so(x2 - Math.cos(g) * 7)}" y2="${so(y2 - Math.sin(g) * 7)}" stroke="${m}" stroke-width="${day}"${net}/><path d="M${x2} ${y2}L${so(x2 - n * Math.cos(g - 0.42))} ${so(y2 - n * Math.sin(g - 0.42))}L${so(x2 - n * Math.cos(g + 0.42))} ${so(y2 - n * Math.sin(g + 0.42))}Z" fill="${m}"/>`);
      if (v.chu) { const t = v.giua ? 0.5 : 1; const mx = x1 + (x2 - x1) * t, my = y1 + (y2 - y1) * t; chu(v.chu, mx + (v.lech?.[0] ?? (v.giua ? 14 * Math.sin(g) : 12 * Math.cos(g))), my + 5 + (v.lech?.[1] ?? (v.giua ? -14 * Math.cos(g) : 12 * Math.sin(g))), m); }
    } else if (v.doan) { const [p, q] = v.doan.map(trong); ra.push(`<line x1="${X(p[0])}" y1="${Y(p[1])}" x2="${X(q[0])}" y2="${Y(q[1])}" stroke="${m}" stroke-width="${v.day ?? 1.8}"${net}/>`); if (v.chu) chu(v.chu, (X(p[0]) + X(q[0])) / 2 + (v.lech?.[0] ?? 0), (Y(p[1]) + Y(q[1])) / 2 + (v.lech?.[1] ?? -6), m);
    } else if (v.ham || v.gay) {
      let ds = v.gay; if (v.ham) { const tu = v.tu ?? x[0], den = v.den ?? x[1]; ds = Array.from({ length: 121 }, (_, i) => { const a = tu + ((den - tu) * i) / 120; return [a, v.ham(a)]; }).filter(([, b]) => Number.isFinite(b) && b >= y[0] && b <= y[1]); } else ds.forEach(trong);
      if (ds.length < 2) throw new Error('hinh: đường cong nằm ngoài khung'); ra.push(`<polyline points="${ds.map(([a, b]) => `${X(a)},${Y(b)}`).join(' ')}" fill="none" stroke="${m}" stroke-width="${day}" stroke-linejoin="round"${net}/>`);
      if (v.chu) { const c = ds[Math.round((ds.length - 1) * (v.nhanO ?? 0.85))]; chu(v.chu, X(c[0]) + (v.lech?.[0] ?? 0), Y(c[1]) + (v.lech?.[1] ?? -9), m); }
    } else if (v.vung) ra.push(`<polygon points="${v.vung.map(trong).map(([a, b]) => `${X(a)},${Y(b)}`).join(' ')}" fill="${m}" fill-opacity="0.16"/>`);
    else if (v.cot) for (const [a, b] of v.cot) { const be = v.be ?? bx * 0.8; const y0 = Math.max(0, y[0]); trong([a, b]); ra.push(`<rect x="${X(a - be / 2)}" y="${Math.min(Y(b), Y(y0))}" width="${so(X(a + be / 2) - X(a - be / 2))}" height="${so(Math.abs(Y(b) - Y(y0)))}" fill="${m}" fill-opacity="0.75"/>`); }
    else if (v.diem) { v.diem.map(trong).forEach(([a, b]) => ra.push(v.kieu === 'x' ? `<path d="M${so(X(a) - 4)} ${so(Y(b) - 4)}l8 8m0 -8l-8 8" stroke="${m}" stroke-width="2.2"/>` : `<circle cx="${X(a)}" cy="${Y(b)}" r="${v.r ?? 4}" fill="${m}"/>`)); if (v.chu) { const c = v.diem.at(-1); chu(v.chu, X(c[0]) + (v.lech?.[0] ?? 0), Y(c[1]) + (v.lech?.[1] ?? -9), m); } }
    else if (v.cung) { const g = (d) => (d * Math.PI) / 180; const p = (d) => [X(v.cung[0] + v.r * Math.cos(g(d))), Y(v.cung[1] + v.r * Math.sin(g(d)))]; const ds = Array.from({ length: 25 }, (_, i) => p(v.tu + ((v.den - v.tu) * i) / 24).join(',')); ra.push(`<polyline points="${ds.join(' ')}" fill="none" stroke="${m}" stroke-width="1.8"/>`); if (v.chu) { const t = g((v.tu + v.den) / 2); chu(v.chu, X(v.cung[0] + v.r * 1.35 * Math.cos(t)) + (v.lech?.[0] ?? 0), Y(v.cung[1] + v.r * 1.35 * Math.sin(t)) + 5 + (v.lech?.[1] ?? 0), m); } }
    else if (v.elip) ra.push(`<ellipse cx="${X(v.elip[0])}" cy="${Y(v.elip[1])}" rx="${so((v.a / (x[1] - x[0])) * w)}" ry="${so((v.b / (y[1] - y[0])) * h)}" transform="rotate(${-(v.nghieng ?? 0)} ${X(v.elip[0])} ${Y(v.elip[1])})" fill="none" stroke="${m}" stroke-width="${v.day ?? 1.8}"${net}/>`);
    else if (v.chu && v.tai) { trong(v.tai); chu(v.chu, X(v.tai[0]), Y(v.tai[1]) + 5, m, { giua: 'middle', trai: 'start', phai: 'end' }[v.neo ?? 'giua']); }
    else throw new Error(`hinh: không hiểu ${Object.keys(v)}`);
  }
  if (truc) { const [ex, vx, ey, vy] = truc; nhan.push(`<text x="${so(L + w)}" y="${H - 5}" text-anchor="end" fill="#334155" font-size="12">${thoat(ngonNgu ? vx : ex)}</text><text x="8" y="17" fill="#334155" font-size="12">${thoat(ngonNgu ? vy : ey)}</text>`); }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${rong} ${H}" width="${rong}" height="${H}" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif"><rect width="${rong}" height="${H}" rx="10" fill="#fbfdff"/>${ra.join('')}${nhan.join('')}</svg>`;
}

const goi = (svg) => 'data:image/svg+xml,' + svg.replace(/[%#<>"&?\r\n]/g, (c) => encodeURIComponent(c));

export function hinh(o, en, vi) {
  if (!en || !vi || en.length < 20 || vi.length < 20) throw new Error('hinh: thiếu lời tả hình hai tiếng (từ 20 ký tự)');
  return [en, vi].map((t, i) => `<p style="text-align:center"><img class="hinh-toan" style="margin:0 auto 6px" src="${goi(svgToan(o, i))}" alt="${thoat(t)}"><small>${thoat(t)}</small></p>`);
}
