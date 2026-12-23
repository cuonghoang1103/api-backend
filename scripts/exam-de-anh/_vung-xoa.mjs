/** Tính chỗ phải xoá khỏi ảnh trang đề trước khi đưa cho người đang thi. Hàm thuần, test ở doc-trang.test.mjs. */
import { latin } from './_doc-trang.mjs';

const giua = (a) => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
const tron = (v) => Math.round(Math.max(0, Math.min(1, v)) * 10000) / 10000;

/** Bộ nhãn phương án A, B, C… cuối trang, thẳng cột. */
export function nhomNhan(q) {
  const n = q.net.map(([c, x, y, w, h, day]) => ({ c: latin(c).toUpperCase(), x, y, w, h, day })).filter((d) => d.day > 0 && /^[A-H]$/.test(d.c)).sort((a, b) => a.y - b.y);
  let bo = [];
  for (const d of n) { if (bo.length && (d.c <= bo[bo.length - 1].c || Math.abs(d.x - bo[0].x) > q.W * 0.012)) bo = []; bo.push(d); }
  return { n, bo };
}

/**
 * Phương án in đậm trên một trang: nét dày hơn hẳn các phương án khác. Chỉ xét bộ nhãn CUỐI trang (đề có hình thường in
 * A–D hai lần: trong hình rồi ở dưới). Không có gì rõ ràng thì trả null.
 */
export function timDam(q, o) {
  const { n, bo } = nhomNhan(q);
  if (bo.length < 2) {
    // Kiểu khung viền: phương án dựng lại bằng chữ web, nét thường 2,0–2,6 và nét đậm từ 3,4 (ảnh rộng 1800). OCR sót dòng kia vẫn kết luận được.
    const mot = n.filter((d) => d.day * (1800 / q.W) >= 3.2 && Math.abs(d.x / q.W - 0.0805) < 0.005 && d.y > q.H * 0.25);
    if (mot.length !== 1) return timChuXanh(q, o);
    const d = mot[0];
    return { chu: d.c, vung: [[tron((d.x - 6) / q.W), tron((d.y - 6) / q.H), tron(0.94 - (d.x - 6) / q.W), tron((d.h + 14) / q.H), 1]] };
  }
  // Kiểu "Câu N" không có cột chấm tròn: phương án đúng in đậm VÀ màu xanh lá; màu là dấu hiệu chắc hơn độ dày.
  const xanh = bo.filter((d) => q.mau.some((m) => m[4] === 0 && m[0] >= d.y + d.h * 0.15 - q.H * 0.005 && m[0] <= d.y + d.h * 0.75 && Math.abs(m[1] - d.x) < q.W * 0.012));
  const dam = xanh.length ? xanh : bo.filter((d) => d.day / giua(bo.filter((k) => k !== d).map((k) => k.day)) > 1.42);
  if (!dam.length || dam.length > bo.length / 2) return timChuXanh(q, o);
  const buoc = giua(bo.slice(1).map((d, i) => d.y - bo[i].y));
  // MỌI phương án, dòng vốn in đậm có số thứ năm = 1.
  // Từ nhãn tới sát lề phải, xuống tới ngay trên phương án kế tiếp (phương án dài xuống dòng cũng in đậm).
  return {
    chu: dam.map((d) => d.c).join(''),
    vung: bo.map((d, i) => { const sau = bo[i + 1]; const day = sau ? sau.y - 6 : Math.max(d.y + d.h + 6, Math.min(d.y + buoc, q.H * 0.94)); return [tron((d.x - 6) / q.W), tron((d.y - 6) / q.H), tron(0.94 - (d.x - 6) / q.W), tron((day - d.y + 6) / q.H), dam.includes(d) ? 1 : 0]; }),
  };
}

/**
 * Kiểu "Câu N" có cột chấm tròn A–E ở lề trái, đáp án là chấm tô xanh. Vị trí các chấm cố định theo bề rộng ảnh (đo trên 1.847
 * trang vừa có chấm vừa có chữ: A = 0,0573 · mỗi chấm cách 0,0229, không trang nào lệch), nên đọc được đáp án mà không cần OCR.
 */
export function docCham(q, o) {
  if (!(o?.t ?? []).some((d) => /^c.u\s*\d+$/i.test(d[2]) && d[0] < q.H * 0.08)) return '';
  const buoc = Math.max(1, Math.round(q.H * 0.01)); const nhom = [];
  for (const m of q.mau) {
    if (m[4] !== 0 || m[1] <= q.W * 0.02 || m[1] >= q.W * 0.03 || m[2] <= q.W * 0.028 || m[2] >= q.W * 0.05) continue;
    const c = nhom[nhom.length - 1]; if (c && m[0] - c[1] <= buoc) c[1] = m[0]; else nhom.push([m[0], m[0]]);
  }
  const ra = [];
  for (const [t, d] of nhom) {
    const k = ((t + d + buoc) / 2 / q.W - 0.0573) / 0.0229;
    if (d - t > q.W * 0.03 || Math.abs(k - Math.round(k)) > 0.3 || k < -0.3 || k > 7.3) return '';
    ra.push(String.fromCharCode(65 + Math.round(k)));
  }
  return ra.join('');
}

/** OCR không đọc ra nhãn (tiếng Nhật, chữ bé) nhưng ở kiểu "Câu N" có đúng một cụm dòng chữ xanh ở lề trái: vẫn phải xoá, chữ cái để trống. */
function timChuXanh(q, o) {
  if (!(o?.t ?? []).some((d) => /^c.u\s*\d+$/i.test(d[2]) && d[0] < q.H * 0.08)) return null;
  const buoc = Math.max(1, Math.round(q.H * 0.01));
  const d = q.mau.filter((m) => m[4] === 0 && m[0] > q.H * 0.06 && m[1] > q.W * 0.015 && m[1] < q.W * 0.05 && m[2] < q.W * 0.94);
  if (!d.length || d.length > 8 || d[d.length - 1][0] - d[0][0] > buoc * 9) return null;
  return { chu: '', vung: [[tron((Math.min(...d.map((m) => m[1])) - 5) / q.W), tron((d[0][0] - 5) / q.H), 0.9, tron((d[d.length - 1][0] - d[0][0] + buoc + 9) / q.H), 1]] };
}

/**
 * Kiểu thẻ xanh có hình (MAS202, MAD101 SU26 B5…): phương án đúng là cả một DẢI tô xanh có viền và dấu tích. Tìm trên điểm ảnh
 * `d` (RGB). Chữ cái đếm theo chấm tròn xanh nhạt của các hàng phía trên. Trả { hop: [[x0, y0, x1, y1]…], khac: hàng còn lại, chu } theo điểm ảnh.
 */
export function timDai(d, W, H) {
  const at = (x, y) => (Math.round(y) * W + Math.round(x)) * 3;
  const dam = (i) => d[i + 1] - d[i] > 60 && d[i] < 150 && d[i + 1] < 195;
  const nenDai = (i) => d[i] > 185 && d[i] < 218 && d[i + 1] > 222 && d[i + 1] < 246 && d[i + 1] - d[i] > 20;
  const xanh = (i) => dam(i) || nenDai(i);
  const vien = [];
  for (let y = Math.round(H * 0.15); y < H * 0.97; y++) {
    let c = 0; let n = 0; for (let x = Math.round(W * 0.2); x < W * 0.8; x += 3) { n++; if (xanh((y * W + x) * 3)) c++; }
    if (c > n * 0.45) vien.push(y);
  }
  const nhom = []; // mỗi nhóm hàng liền nhau là một dải; đề chọn hai đáp án có hai dải
  for (const y of vien) { const c = nhom[nhom.length - 1]; if (c && y - c[1] <= Math.max(4, W * 0.004)) c[1] = y; else nhom.push([y, y]); }
  const ds = nhom.filter(([t, c]) => c - t > W * 0.03 && c - t < W * 0.2);
  if (!ds.length || ds.length > 4) return null;
  let x0 = W; let x1 = 0; for (const [t, c] of ds) for (let y = t; y <= c; y++) for (let x = Math.round(W * 0.06); x < W * 0.94; x++) if (dam((y * W + x) * 3)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  if (x1 - x0 < W * 0.6) { x0 = Math.round(W * 0.079); x1 = Math.round(W * 0.92); }
  // Chấm tròn của hàng khác: xanh nhạt, đậm hơn nền hàng. Đo ở mép trái chấm để không trúng chữ cái.
  const cham = []; let dang = null;
  for (let y = Math.round(H * 0.12); y < H * 0.97; y++) {
    const i = at(W * 0.0985, y); const la = d[i + 1] - d[i] > 12 && d[i + 1] - d[i] < 45 && d[i] > 190 && d[i] < 232;
    const m = at(W * 0.088, y); const nen = d[m] > 236 && d[m + 1] > 244;
    if (la && nen) { dang ??= y; } else if (dang != null) { if (y - dang > W * 0.004) cham.push((y + dang) / 2); dang = null; }
  }
  const gop = cham.filter((y, i) => !i || y - cham[i - 1] > W * 0.03);
  // Khung của các hàng khác: đo ở cột trống bên phải chữ, nền hàng hơi xanh so với nền trắng.
  const hang = gop.map((y) => { const xx = W * 0.885; const la = (yy) => { const k = at(xx, yy); return d[k] < 251 && d[k] > 232 && d[k + 1] - d[k] >= 2; }; let t = Math.round(y); let c = t; while (t > 0 && la(t - 1)) t--; while (c < H - 1 && la(c + 1)) c++; return [x0, t, x1, c]; }).filter(([, t, , c]) => c - t > W * 0.03 && c - t < W * 0.2);
  const chu = ds.map(([t], i) => gop.filter((y) => y < t).length + i);
  return { hop: ds.map(([t, c]) => [x0, t, x1, c]), khac: hang, chu: chu.every((k) => k < 8) ? chu.map((k) => String.fromCharCode(65 + k)).join('') : '' };
}

/**
 * Các ô phải tô phủ. `t` = kết quả docTrang, `q` = kết quả quét màu, `o` = OCR thô, `oDap` = ô đáp án của mọi trang cùng đề (để
 * bắt trang có in đáp án mà OCR bỏ sót: chỗ có màu nằm đúng cột đó).
 */
export function vungXoa(t, q, o, oDap) {
  const W = o?.w ?? q?.W; const H = o?.h ?? q?.H;
  if (!W || !H) return [];
  const ra = []; const them = (x0, y0, x1, y1) => ra.push([tron(x0), tron(y0), tron(x1 - x0), tron(y1 - y0)]);
  const dem = 0.006; const doc = (dem * W) / H;
  const kieuCot = (c) => c[0] < 0.05 && c[2] < 0.09 && c[3] < 0.03; // kiểu "Câu N": cột chấm tròn A–E, đáp án tô xanh, nhãn nhỏ bên dưới
  // Cùng kiểu "Câu N" có trang không có cột chấm, phương án nằm ngay lề trái: xoá cột là mất luôn phương án.
  const cot = t?.che ? kieuCot(t.che) : !!q && !!docCham(q, o);
  const tieuDe = (o?.t ?? []).find((d) => /^c.u\s*\d+$/i.test(d[2]) && d[0] < H * 0.08);
  if (cot && tieuDe) {
    const duoi = Math.max(t?.che ? t.che[1] + t.che[3] : 0, ...(q?.mau ?? []).filter((m) => m[1] < W * 0.05 && m[2] < W * 0.12).map((m) => m[0] / H + 0.012), ...(o?.t ?? []).filter((d) => /^[A-H]$/.test(latin(d[2])) && d[1] < W * 0.05).map((d) => (d[0] + (d[4] ?? 20)) / H));
    const phai = Math.max(0.055, t?.che ? t.che[0] + t.che[2] + dem * 2 : 0.1, ...(q?.mau ?? []).filter((m) => m[1] < W * 0.05 && m[2] < W * 0.12).map((m) => m[2] / W + dem));
    const tren = (tieuDe[0] + (tieuDe[4] ?? 30)) / H + (0.011 * W) / H;
    if (duoi > tren) them(0.004, tren, phai, duoi + doc);
    return ra;
  }
  if (t?.che) { them(t.che[0] - dem, t.che[1] - doc, t.che[0] + t.che[2] + dem * 2.5, t.che[1] + t.che[3] + doc); return ra; }
  if (tieuDe) return ra;
  // OCR không thấy dòng đáp án: tìm dải màu nằm đúng cột và cỡ của dòng đáp án ở các trang khác trong đề.
  if (oDap.length && q?.mau?.length) {
    const x = giua(oDap.map((c) => c[0])); const w = giua(oDap.map((c) => c[2]));
    const d = q.mau.filter((m) => Math.abs(m[1] / W - x) < 0.02 && (m[2] - m[1]) / W < w * 1.8);
    if (d.length && d.length <= 6) them(Math.min(...d.map((m) => m[1])) / W - dem, d[0][0] / H - doc, Math.max(...d.map((m) => m[2])) / W + dem * 2, d[d.length - 1][0] / H + 0.012 + doc);
  }
  return ra;
}
