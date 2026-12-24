/**
 * codelab-so-vi-du.mjs — phép soát CON SỐ trong ví dụ của một đề Code Lab, không cần chạy lời giải (24/12/2026, CLVIDU2412).
 * Hai kiểu lỗi máy sinh đề hay mắc mà người đọc nhìn là mất tin:
 *   1. Phép tính viết trong Giải thích ra số khác số đứng sau dấu = hoặc ≈      "√128.3125 ≈ 11.34"
 *   2. Đầu ra và Giải thích nói về cùng một số mà lệch đúng một đơn vị cuối      "44.62" ở Output, "44.63" ở Giải thích
 * Làm tròn: chấp nhận cả nửa về chẵn (Python, C) lẫn nửa lên (Java, JavaScript) cho phép tính; hai chỗ trong CÙNG một ví dụ thì phải viết giống nhau.
 */
const KY = { '×': '*', '·': '*', '÷': '/', '−': '-', '–': '-', '²': '^2', '³': '^3' };
const SO = /(?<![\w.])\d+(?:\.\d+)?/;

/** Tính một biểu thức số học: + - * / ^ ** ( ) √ sqrt(). Không phải biểu thức thuần số thì trả null. */
export function tinh(chu) {
  let s = chu.replace(/[×·÷−–²³]/g, (c) => KY[c]).replace(/\*\*/g, '^').replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/(?<=[\d)] ?)x(?= ?[\d(√])/g, '*');
  let i = 0; const trang = () => { while (s[i] === ' ') i++; };
  const nguyenTu = () => {
    trang();
    if (s[i] === '-') { i++; const v = nguyenTu(); return v == null ? null : -v; }
    if (s[i] === '$') { i++; return nguyenTu(); }
    if (s[i] === '√') { i++; const v = nguyenTu(); return v == null || v < 0 ? null : Math.sqrt(v); }
    if (/^sqrt/i.test(s.slice(i))) { i += 4; trang(); if (s[i] !== '(') return null; const v = nguyenTu(); return v == null || v < 0 ? null : Math.sqrt(v); }
    if (s[i] === '(') { i++; const v = tong(); trang(); if (s[i] !== ')') return null; i++; return v; }
    const m = /^\d+(?:\.\d+)?/.exec(s.slice(i)); if (!m) return null; i += m[0].length; if (s[i] === '%') { i++; return Number(m[0]) / 100; } return Number(m[0]);
  };
  const mu = () => { const a = nguyenTu(); trang(); if (a == null || s[i] !== '^') return a; i++; const b = mu(); return b == null ? null : a ** b; };
  const tich = () => { let a = mu(); for (;;) { trang(); const c = s[i]; if (a == null || (c !== '*' && c !== '/')) return a; if (s[i + 1] === '/') return null; i++; const b = mu(); if (b == null) return null; a = c === '*' ? a * b : a / b; } };
  const tong = () => { let a = tich(); for (;;) { trang(); const c = s[i]; if (a == null || (c !== '+' && c !== '-')) return a; i++; const b = tich(); if (b == null) return null; a = c === '+' ? a + b : a - b; } };
  const v = tong(); trang(); return i === s.length && Number.isFinite(v) ? v : null;
}

const le = (so) => (so.split('.')[1] ?? '').length;
/** v viết với d chữ số lẻ có thể ra những chữ nào: nửa lên, nửa về chẵn, và cách máy in giá trị nhị phân. */
export function lamTron(v, d) {
  const m = 10 ** d; const x = Math.abs(v) * m; const nua = Math.abs(x - Math.floor(x) - 0.5) < 1e-6;
  const ds = nua ? [Math.floor(x), Math.floor(x) + 1] : [Math.round(x)];
  return new Set(ds.map((n) => (Math.sign(v) * n / m).toFixed(d).replace(/^-(0(?:\.0+)?)$/, '$1')));
}

/** Phần phép tính đứng cuối vế trái, hoặc null khi phía trước nó còn dính thứ không phải số (π, tên biến, ký hiệu): lúc đó số không đủ để kết luận. */
function vePhep(ve) {
  const m = /(?:sqrt|[\d\s.+*/^×·÷−–√²³()$x-]|,(?=\d{3}(?!\d)))*$/i.exec(ve); let p = m[0]; const truoc = ve.slice(0, m.index);
  if (truoc && !/(?:[:;("'`,!?]|[A-Za-zÀ-ỹ]{2,}|\))\s*$/.test(truoc)) return null;
  if (/[A-Za-zÀ-ỹ_)]$/.test(truoc) && !/^\s/.test(p)) return null;
  if (/\bmod(?:ulo)?\s*$/i.test(truoc) || (/[A-Za-zÀ-ỹ]\s*$/.test(truoc) && /^\s*\d+[-–]\d+\s*$/.test(p)) || /\d\/\d+ \/ \d+\/\d/.test(p)) return null;   // "mod 10^9+7", "indices 0-4", phân số "1/3 / 1/6"
  p = p.trim();
  while (/^\([^()]*$/.test(p)) p = p.slice(1).trim();                            // "(5 + 3 = 8" trong ngoặc đơn của câu
  if (/\b0x|^0x/i.test(p) || /^[-+*/^×·÷x)]/.test(p) || !/\d\s*(?:[-+*/^×·÷−–x]|\*\*)\s*[($√\d-]|[√²³]|sqrt/.test(p) || /\d\s+\d/.test(p)) return null;
  return p;
}

/** Phép tính trong chữ: "a × b = c", chuỗi nhiều dấu bằng thì so từng cặp kề nhau có số ở vế phải. */
export function phepTinhSai(chu) {
  const sai = [];
  for (const dong of String(chu ?? '').split(/\n|[;,](?!\d{3}(?!\d))\s|\.\s|→|=>|⇒|->/)) {
    const ve = dong.split(/≈|(?<![=<>!:])=(?!=)/); if (ve.length < 2) continue;
    for (let k = 0; k + 1 < ve.length; k++) {
      const trai = vePhep(ve[k]); if (trai == null) continue;
      const phai = /^\s*\$?(-?\d[\d,]*(?:\.\d+)?)(?![\d.]*\s*[%*/^×·÷+²³(x]|\s-\s|[\w])/.exec(ve[k + 1]); if (!phai) continue;
      const v = tinh(trai); if (v == null) continue;
      const so = phai[1].replace(/,/g, ''); const d = le(so);
      if (lamTron(v, d).has(Number(so).toFixed(d)) || Math.abs(Math.trunc(v * 10 ** d) / 10 ** d - Number(so)) < 1e-9) continue;      // cắt bớt (chia nguyên) cũng chấp nhận
      if (/^\d+ *\^ *\d+$/.test(trai) && (([x, y]) => (x ^ y) === Number(so))(trai.split('^').map(Number))) continue;                 // ^ là XOR trong đề về bit
      sai.push({ phep: `${trai} = ${phai[1]}`, dung: String(Number(v.toFixed(Math.max(d, 4)))) });
    }
  }
  return sai;
}

const soLe = (chu) => new Set((String(chu ?? '').match(/(?<![\w.])-?\d+\.\d+(?![\w.]*\.\d)/g) ?? []));
/** Đầu ra và Giải thích lệch nhau đúng một đơn vị ở chữ số cuối (từ 2 chữ số lẻ). */
export function lechMotDonVi(vd) {
  const vao = soLe(vd.input); const ra = soLe(vd.output), gt = soLe(vd.explanation); const lech = [];
  for (const a of ra) for (const b of gt) if (!vao.has(a) && !vao.has(b) && le(a) >= 2 && le(a) === le(b) && !gt.has(a) && !ra.has(b) && Math.abs(Math.abs(Number(a) - Number(b)) * 10 ** le(a) - 1) < 1e-6) lech.push({ ra: a, giaiThich: b });
  return lech;
}

/** Máy sinh đề tự nói một mình rồi để lọt vào đề: "Wait, let me recalculate". Người học đọc mà không biết con số nào là thật. */
const DOC_THOAI = /\bwait,? (?:let|recalc|the|that|no\b|i\b|actually)|\bwait\.\.\.|\blet me (?:re-?|correct|fix|trace|verify|provide|adjust|use a|think)|\blet's (?:re-?calculate|re-?check|recompute)|\bhmm\b|\bon second thought|that can't be right|there's a mismatch|\bi said \d/i;
export const docThoai = (chu) => DOC_THOAI.exec(String(chu ?? ''))?.[0] ?? null;

export function soatViDu(vd) {
  return [
    ...['input', 'output', 'explanation'].flatMap((k) => { const m = docThoai(vd[k]); return m ? [`lời máy tự nói lọt vào ${k}: "${m}"`] : []; }),
    ...phepTinhSai(vd.explanation).map((x) => `phép tính: "${x.phep}", tính ra ${x.dung}`),
    ...lechMotDonVi(vd).map((x) => `đầu ra ghi ${x.ra}, giải thích ghi ${x.giaiThich}`),
  ];
}
