/** Phân tích chữ đọc được từ MỘT ảnh trang đề. Hàm thuần, test ở doc-trang.test.mjs. Dòng: [y, x, chữ, rộng, cao]. */
const LA = { А: 'A', В: 'B', С: 'C', Е: 'E', Н: 'H', О: 'O', Р: 'P', М: 'M', К: 'K', Т: 'T', Х: 'X', а: 'a', с: 'c', е: 'e', о: 'o', р: 'p', х: 'x', у: 'y' };
export const latin = (s) => s.replace(/[А-я]/g, (c) => LA[c] ?? c);
// Chỉ ở đầu dòng: "A. Đáp án A" là một PHƯƠNG ÁN (đề nghe tiếng Trung), không phải dòng đáp án.
const RE_DAP = /^\W{0,3}(?:[ĐDđd][áàaăâ]p|[ĐDđd].p)\s*[áàaăâ]n(?:\s*tham\s*kh.o)?\s*[:.]?\s*[[{(|]*\s*([A-H](?:\s*[,;.&+]?\s*[A-H])*)\b/;
const RE_RAC = /multiple\s*choice|choose\s*\d|^question\b|^câu\s*\d+|^HAWK$|exam$|techdy|^\W*$/i;

/** @returns {{pa:number, chon:number, dap:string, chu:string[], luaChon:string[], hoi:string, che:number[]|null}} */
export function docTrang(o) {
  const ds = (o.t ?? []).map(([y, x, s, w, h]) => ({ y, x, s: latin(s).trim(), w, h })).filter((d) => d.s);
  const ca = ds.map((d) => d.s).join('\n');
  const chon = Number(/choose\s*(\d)/i.exec(ca)?.[1] ?? (/choose\s*one/i.test(ca) ? 1 : 0)) || 0;

  let dap = ''; let che = null;
  for (const d of ds) {
    const m = RE_DAP.exec(d.s);
    if (!m) continue;
    dap = [...new Set(m[1].replace(/[^A-H]/g, ''))].sort().join('');
    if (d.w && o.w && o.h) che = [d.x / o.w, d.y / o.h, d.w / o.w, d.h / o.h].map((v) => Math.round(v * 10000) / 10000);
    break;
  }

  // Phương án: các dòng "A. …" thẳng cột, liên tiếp từ A.
  const dau = ds.flatMap((d, i) => { const m = /^[(\[]?([A-Ha-h])\s?[.):,]\s*(.*)$/.exec(d.s); return m && !RE_DAP.test(d.s) ? [{ ...d, i, k: m[1].toUpperCase().charCodeAt(0) - 65, chu: m[2] }] : []; });
  let tot = [];
  for (const a of dau.filter((d) => d.k === 0)) {
    const day = [a];
    for (const d of dau.filter((q) => q.y > a.y).sort((p, q) => p.y - q.y)) if (d.k === day.length && Math.abs(d.x - a.x) < (o.w ?? 1500) * 0.03) day.push(d);
    if (day.length > tot.length || (day.length === tot.length && day.length)) tot = day;
  }
  // Phương án là hình hoặc bị đọc sót: đếm nhãn A, B, C… đứng riêng ở cột trái.
  const nhan = new Set(ds.filter((d) => /^[A-H]$/.test(d.s)).map((d) => d.s.charCodeAt(0) - 65));
  const maxNhan = nhan.size >= 2 ? Math.max(...nhan) + 1 : 0;
  // Đọc sót dòng giữa (A, B, _, D, E): nhãn xa nhất đứng thẳng cột với các nhãn khác cho biết có tới phương án nào.
  const cot = dau.filter((d) => dau.filter((q) => q !== d && Math.abs(q.x - d.x) < (o.w ?? 1500) * 0.012).length >= 1);
  const maxCot = cot.length >= 2 && cot.every((d, j) => !j || [...cot].sort((p, q) => p.y - q.y)[j].k >= [...cot].sort((p, q) => p.y - q.y)[j - 1].k) ? Math.max(...cot.map((d) => d.k)) + 1 : 0;
  // Không thấy nhãn nào (nhãn là ô màu): đếm các dòng thẳng cột, cách đều nhau, nằm dưới câu hỏi.
  let deu = 0;
  if (!dau.length && !maxNhan) {
    const nd = ds.filter((d) => !RE_RAC.test(d.s) && !RE_DAP.test(d.s) && (!o.h || d.y < o.h * 0.9)).sort((a, b) => a.y - b.y);
    for (const a of nd) {
      const n = nd.filter((d) => d.y >= a.y && Math.abs(d.x - a.x) < (o.w ?? 1500) * 0.006); const cach = n.slice(1).map((d, j) => d.y - n[j].y);
      if (n.length >= 3 && n.length <= 8 && Math.max(...cach) < Math.min(...cach) * 1.35) { deu = n.length; break; }
    }
  }
  let pa = Math.max(tot.length >= 2 ? tot.length : 0, maxNhan, maxCot, deu);
  for (const c of dap) pa = pa ? Math.max(pa, c.charCodeAt(0) - 64) : pa;
  if (pa === 1) pa = 0;
  // Ảnh nhỏ, OCR chỉ thấy một dòng "D. …": vẫn là câu trắc nghiệm.
  if (!pa) { const xa = Math.max(0, ...dau.map((d) => d.k)); if (xa >= 1) pa = Math.max(4, xa + 1); }
  if (!pa && (dap || chon)) pa = Math.max(4, ...[...dap].map((c) => c.charCodeAt(0) - 64));
  // Thừa một nút thì vô hại, thiếu một nút là người học không chọn được: chỉ tin "hai phương án" khi rõ là câu đúng/sai,
  // "ba phương án" thường là đọc sót một dòng nên luôn mở tới D.
  const dungSai = tot.length === 2 && tot.every((d) => /^(true|false|yes|no|đúng|sai|correct|incorrect)\b/i.test(d.chu.trim()));
  if (pa && pa < 4 && !dungSai) pa = 4;

  // Ảnh chụp cả bảng nhiều câu một trang: một hàng nút A–D không trả lời được, coi như không phải trắc nghiệm.
  if (ds.filter((d) => /^question\s*\d+$/i.test(d.s)).length >= 2) { pa = 0; dap = ''; }

  const rac = (d) => RE_RAC.test(d.s) || RE_DAP.test(d.s) || /^[A-H]$/.test(d.s) || (o.h && d.y > o.h * 0.93) || /^[A-Z]{3}\d{3}[a-z]?[_ ]/i.test(d.s);
  const sach = ds.filter((d) => !rac(d));
  const x0 = tot[0]?.x; const y0 = tot[0]?.y ?? Infinity;
  const hoi = sach.filter((d) => d.y < y0 - 2 && !dau.some((q) => q.i === ds.indexOf(d))).map((d) => d.s).join(' ');
  const luaChon = tot.map((a, i) => [a.chu, ...sach.filter((d) => d.y > a.y + 2 && d.y < (tot[i + 1]?.y ?? Infinity) - 2 && !tot.includes(d) && (x0 == null || d.x >= x0 - 20)).map((d) => d.s)].join(' ').trim());
  return { nhieuCau: pa === 0 && ds.filter((d) => /^question\s*\d+$/i.test(d.s)).length >= 2, pa: Math.min(pa, 8), chon, dap, hoi, luaChon, chu: sach.map((d) => d.s), che };
}

export const chuanChu = (s) => latin(String(s ?? '')).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '');
/** Độ giống nhau 0..1 theo cụm ba ký tự (Dice), chịu được vài lỗi đọc. */
export function giong(a, b) {
  const x = chuanChu(a); const y = chuanChu(b);
  if (!x || !y) return 0;
  if (x === y) return 1;
  if (x.length < 6 || y.length < 6) return 0;
  const dem = new Map(); for (let i = 0; i < x.length - 2; i++) { const k = x.slice(i, i + 3); dem.set(k, (dem.get(k) ?? 0) + 1); }
  let chung = 0; for (let i = 0; i < y.length - 2; i++) { const k = y.slice(i, i + 3); const n = dem.get(k); if (n) { chung++; dem.set(k, n - 1); } }
  return (2 * chung) / (x.length + y.length - 4);
}

/**
 * Tìm đáp án của câu trong ảnh từ một câu đã có đáp án cùng môn. Chỉ nhận khi đề bài gần như y hệt, MỌI phương án ghép được một-một
 * và phương án đúng khớp rõ hơn hẳn phương án đứng nhì. Không chắc thì trả ''.
 * @param {{hoi:string, luaChon:string[]}} trang  @param {{hoi:string, luaChon:string[], dung:number[]}} cau
 */
export function ghepDapAn(trang, cau) {
  if (trang.luaChon.length < 2 || trang.luaChon.length !== cau.luaChon.length || !cau.dung.length) return '';
  if (giong(trang.hoi, cau.hoi) < 0.92) return '';
  const cho = cau.luaChon.map((c) => {
    const d = trang.luaChon.map((t, i) => [chuanChu(t) === chuanChu(c) ? 1 : giong(t, c), i]).sort((a, b) => b[0] - a[0]);
    return d[0][0] >= 0.88 && d[0][0] - (d[1]?.[0] ?? 0) > 0.03 ? d[0][1] : -1;
  });
  if (cho.includes(-1) || new Set(cho).size !== cho.length) return '';
  return cau.dung.map((i) => String.fromCharCode(65 + cho[i])).sort().join('');
}
