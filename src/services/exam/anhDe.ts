/**
 * Ảnh trang đề dành cho lúc ĐANG THI (23/12/2026): nhiều trang gốc in sẵn đáp án, nên trước khi nộp máy chủ chỉ trả đường
 * `/exams/anh/<mã>`, tức bản đã xoá đáp án dựng tại đây. Che bằng CSS thì ảnh gốc vẫn tải được. Sau khi nộp mới trả đường ảnh gốc.
 *
 * Ba cách xoá, toạ độ nằm ở `content/exams/_de-anh.json`:
 *   che  — tô phủ bằng màu nền ngay cạnh (dòng "Đáp án: C", cột chấm tròn A–E tô xanh)
 *   manh — phương án đúng in ĐẬM, có đề còn in màu xanh: vẽ lại TẤT CẢ phương án, cùng một cây bút, cùng màu mực
 *   dai  — phương án đúng là một dải tô xanh có dấu tích: dựng lại TẤT CẢ các hàng, cùng khung, chấm, nhãn và nét
 * Chỉ sửa riêng dòng đáp án là không đủ: dòng vẽ lại khác các dòng còn lại cũng là một dấu hiệu.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import sharp from 'sharp';
import { config } from '../../config/env.js';
import { prisma } from '../../config/database.js';
import { AppError } from '../../middleware/errorHandler.js';
import { datDuongChe, trangDeAnh, type Hop } from './deAnh.js';

const ky = (id: number) => createHmac('sha256', config.jwtSecret).update(`anh-de:${id}`).digest('hex').slice(0, 24);
/** Đường ảnh tuyệt đối vì app iOS và app máy tính dùng thẳng giá trị này. */
export const duongAnhChe = (id: number) => `${config.frontendUrl.replace(/\/$/, '')}/api/v1/exams/anh/${id}-${ky(id)}.webp`;
datDuongChe(duongAnhChe);

type Diem = { d: Buffer; W: number; H: number };
interface Dong { x: number; y: number; w: number; h: number; t: Float32Array } // độ mực 0..1 của một ô chữ
export async function docAnh(anh: Buffer): Promise<Diem> {
  const { data, info } = await sharp(anh).flatten({ background: '#ffffff' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { d: data, W: info.width, H: info.height };
}
const kep = (v: number, tran: number) => Math.max(0, Math.min(tran, Math.round(v)));
const vung = ({ W, H }: Diem, [x, y, w, h]: Hop) => ({ x0: kep(x * W, W), y0: kep(y * H, H), x1: kep((x + w) * W, W), y1: kep((y + h) * H, H) });
const sang = (d: Buffer, i: number) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;

/** Độ mực của chữ trong một ô, tính theo nền và mực của chính ô đó, nên chữ đen, chữ xanh, chữ trên dải xanh đều về cùng một thang. */
export function docDong(a: Diem, x0: number, y0: number, x1: number, y1: number, nguoc = false): Dong | null {
  const { d, W } = a; const w = x1 - x0; const h = y1 - y0; if (w < 4 || h < 4) return null;
  const s = new Float32Array(w * h); const dem = new Uint32Array(256);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = sang(d, ((y0 + y) * W + x0 + x) * 3); s[y * w + x] = nguoc ? 255 - v : v; dem[Math.round(s[y * w + x])] += 1; }
  let nen = 0; for (let k = 0; k < 256; k++) if (dem[k] > dem[nen]) nen = k; // màu gặp nhiều nhất là nền
  let muc = 255; for (let k = 0, n = 0; k < 256; k++) { n += dem[k]; if (n >= Math.max(6, w * h * 0.0006)) { muc = k; break; } }
  if (nen - muc < 40) return null;
  let ax = w, ay = h, bx = -1, by = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; s[i] = Math.max(0, Math.min(1, (nen - s[i]) / (nen - muc))); if (s[i] > 0.5) { ax = Math.min(ax, x); bx = Math.max(bx, x); ay = Math.min(ay, y); by = Math.max(by, y); } }
  if (bx < 0) return null;
  ax = Math.max(0, ax - 4); ay = Math.max(0, ay - 4); bx = Math.min(w, bx + 5); by = Math.min(h, by + 5);
  const t = new Float32Array((bx - ax) * (by - ay)); for (let y = ay; y < by; y++) for (let x = ax; x < bx; x++) t[(y - ay) * (bx - ax) + x - ax] = s[y * w + x];
  return { x: x0 + ax, y: y0 + ay, w: bx - ax, h: by - ay, t };
}

const K = 4;
/** Rút nét về đường giữa một điểm ảnh (Zhang và Suen), trên ảnh đen trắng đã phóng. */
function xuong(m: Uint8Array, w: number, h: number) {
  const xoa: number[] = [];
  for (let lan = 0; lan < 40; lan++) {
    let doi = false;
    for (const buoc of [0, 1]) {
      xoa.length = 0;
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = y * w + x; if (!m[i]) continue;
        const p2 = m[i - w], p3 = m[i - w + 1], p4 = m[i + 1], p5 = m[i + w + 1], p6 = m[i + w], p7 = m[i + w - 1], p8 = m[i - 1], p9 = m[i - w - 1];
        const n = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9; if (n < 2 || n > 6) continue;
        const c = +(!p2 && !!p3) + +(!p3 && !!p4) + +(!p4 && !!p5) + +(!p5 && !!p6) + +(!p6 && !!p7) + +(!p7 && !!p8) + +(!p8 && !!p9) + +(!p9 && !!p2); if (c !== 1) continue;
        if (buoc === 0 ? (p2 && p4 && p6) || (p4 && p6 && p8) : (p2 && p4 && p8) || (p2 && p6 && p8)) continue;
        xoa.push(i);
      }
      if (xoa.length) { doi = true; for (const i of xoa) m[i] = 0; }
    }
    if (!doi) break;
  }
}
/**
 * Vẽ lại một dòng bằng CÙNG một cây bút: phóng 4 lần, rút về đường giữa nét, tô lại với bề rộng `but`. Mọi phương án của trang dùng
 * chung `but` nên độ dày, độ đen và rìa nét không còn nói lên điều gì. (Chỉ bào nét dòng đậm thì mắt khó thấy nhưng máy vẫn đoán
 * trúng tới 99% nhờ rìa và nền, xem scripts/exam-de-anh/do-lo.mts.)
 */
async function veLai(o: Dong, but: number, rongHon = false): Promise<Float32Array> {
  const L = 3; const w = o.w + 2 * L; const h = o.h + 2 * L; const w2 = w * K; const h2 = h * K; // viền trắng để nét sát mép không cụt
  const goc = Buffer.alloc(w * h); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) goc[(y + L) * w + x + L] = Math.round(o.t[y * o.w + x] * 255);
  const to = await sharp(goc, { raw: { width: w, height: h, channels: 1 } }).resize(w2, h2, { kernel: 'cubic' }).toColourspace('b-w').raw().toBuffer();
  const m = new Uint8Array(w2 * h2); for (let i = 0; i < m.length; i++) m[i] = to[i] >= 118 ? 1 : 0;
  xuong(m, w2, h2);
  // Chữ gốc bám lưới điểm ảnh; dời lệch mỗi dòng một chút theo nội dung dòng để không dòng nào còn bám lưới.
  let hat = 7; for (let i = 0; i < o.t.length; i += 3) hat = (hat * 31 + Math.round(o.t[i] * 9)) >>> 0;
  const dx = (hat % 97) / 97 - 0.5; const dy = ((hat >>> 8) % 97) / 97 - 0.5;
  const co = rongHon ? 0.955 : 1; // chữ đậm vốn rộng hơn chữ thường khoảng 4,5%: co ngang lại
  const r = (but * K) / 2; const R = Math.ceil(r + 1); const dia: [number, number][] = []; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (Math.hypot(x, y) <= r) dia.push([x, y]);
  const day = new Uint8Array(w2 * h2);
  for (let y = R; y < h2 - R; y++) for (let x = R; x < w2 - R; x++) if (m[y * w2 + x]) for (const [a, b] of dia) day[(y + b) * w2 + x + a] = 1;
  const t = new Float32Array(o.w * o.h);
  for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) if (day[y * w2 + x]) {
    const X = ((x + 0.5) / K - L) * co + dx - 0.5; const Y = (y + 0.5) / K - L + dy - 0.5; const xi = Math.floor(X); const yi = Math.floor(Y); const fx = X - xi; const fy = Y - yi;
    for (const [px, py, k] of [[xi, yi, (1 - fx) * (1 - fy)], [xi + 1, yi, fx * (1 - fy)], [xi, yi + 1, (1 - fx) * fy], [xi + 1, yi + 1, fx * fy]] as const) if (px >= 0 && py >= 0 && px < o.w && py < o.h) t[py * o.w + px] += k / (K * K);
  }
  return t.map((v) => Math.max(0, Math.min(1, (v - 0.1) / 0.72)));
}
/** Bề rộng bút của trang: nét mảnh nhất trong các phương án, chặn hai đầu. */
const chonBut = (ds: (Dong | null)[]) => Math.max(1.35, Math.min(2.6, Math.min(9, ...ds.flatMap((o) => (o ? [dayNet(o.t, o.w, o.h)] : [])))));
/** Độ dày nét trung bình (điểm ảnh): 2 × diện tích / chu vi. */
export function dayNet(t: Float32Array, w: number, h: number): number {
  let s = 0; let p = 0; const m = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && t[y * w + x] > 0.5;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m(x, y)) { s++; if (!m(x - 1, y)) p++; if (!m(x + 1, y)) p++; if (!m(x, y - 1)) p++; if (!m(x, y + 1)) p++; }
  return p ? (2 * s) / p : 0;
}
type Mau = [number, number, number];
function to(a: Diem, x0: number, y0: number, w: number, h: number, t: Float32Array, nen: Mau, muc: Mau) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y0 + y) * a.W + x0 + x) * 3; const k = t[y * w + x]; for (let c = 0; c < 3; c++) a.d[i + c] = Math.round(nen[c] + (muc[c] - nen[c]) * k); }
}

const NEN_HANG: Mau = [244, 250, 246]; const MUC_HANG: Mau = [31, 61, 48]; const CHAM: Mau = [219, 240, 228];
/** Chỗ chữ và chấm tròn trong một hàng của kiểu thẻ xanh. */
const hinhHang = (a: Diem, h: Hop) => {
  const v = vung(a, h); const { W } = a; const r = 0.0155 * W; const cx = 0.1085 * W; const cy = (v.y0 + v.y1) / 2;
  return { ...v, r, cx, cy, chu: [Math.round(0.1265 * W), v.y0 + Math.round(0.006 * W), Math.round(0.86 * W), v.y1 - Math.round(0.006 * W)] as const, nhan: [Math.round(cx - r * 0.62), Math.round(cy - r * 0.62), Math.round(cx + r * 0.62), Math.round(cy + r * 0.62)] as const };
};
/** Nền chấm tối hơn chữ ⇒ đây là hàng đáp án (chữ trắng trên chấm xanh đậm). */
const chamToi = (a: Diem, cx: number, cy: number, r: number) => sang(a.d, (Math.round(cy) * a.W + Math.round(cx - r * 0.8)) * 3) < 170;

/**
 * Xoá đáp án khỏi một ảnh. `che` tô phủ; `manh` và `dai` là MỌI phương án của trang (không chỉ phương án đúng). Hàm thuần theo dữ liệu vào, test ở anhDe.test.ts.
 */
export async function xoaDapAn(anh: Buffer, che: Hop[], manh: Hop[] = [], dai: Hop[] = []): Promise<Buffer> {
  const a = await docAnh(anh); const { d, W, H } = a;
  for (const o of che) {
    const { x0, y0, x1, y1 } = vung(a, o);
    if (x1 <= x0) continue;
    // Màu nền lấy ngay bên phải ô che, từng dòng một, nên nền chuyển màu vẫn liền.
    const xn = Math.min(W - 1, x1 + 2);
    for (let y = y0; y < y1; y++) {
      const n = (y * W + xn) * 3;
      const nhat = d[n] + d[n + 1] + d[n + 2] > 600 && Math.max(d[n], d[n + 1], d[n + 2]) - Math.min(d[n], d[n + 1], d[n + 2]) < 24;
      const mau = nhat ? [d[n], d[n + 1], d[n + 2]] : [255, 255, 255];
      for (let x = x0; x < x1; x++) { const i = (y * W + x) * 3; d[i] = mau[0]; d[i + 1] = mau[1]; d[i + 2] = mau[2]; }
    }
  }
  if (dai.length) {
    // Đọc hết rồi mới vẽ. Mỗi hàng dựng lại từ đầu: khung bo góc, chấm tròn, nhãn, chữ, cùng màu và cùng cách vẽ.
    const ds = [];
    for (const h of dai) {
      const g = hinhHang(a, h); const chu = docDong(a, ...g.chu); const nhan = docDong(a, ...g.nhan, chamToi(a, g.cx, g.cy, g.r));
      ds.push({ g, chu, nhan, noi: h[4] === 1 });
    }
    const bo = 0.0085 * W; const xa = Math.min(...ds.map((x) => x.g.x0)); const xb = Math.max(...ds.map((x) => x.g.x1));
    const but = chonBut(ds.map((x) => x.chu)); const butNhan = chonBut(ds.map((x) => x.nhan));
    for (const { g, chu, nhan, noi } of ds) {
      const tChu = chu && await veLai(chu, but, noi); const tNhan = nhan && await veLai(nhan, butNhan);
      const y0 = Math.max(0, g.y0 - 3); const y1 = Math.min(H, g.y1 + Math.round(0.0045 * W)); const x0 = Math.max(0, xa - 3); const x1 = Math.min(W, xb + 4);
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const gx = Math.max(x0 + bo - x, x - (x1 - 1 - bo), 0); const gy = Math.max(y0 + bo - y, y - (y1 - 1 - bo), 0);
        const trong = Math.max(0, Math.min(1, bo + 0.5 - Math.hypot(gx, gy))); const c = Math.max(0, Math.min(1, g.r + 0.5 - Math.hypot(x - g.cx, y - g.cy)));
        const i = (y * W + x) * 3; for (let k = 0; k < 3; k++) { const n = 255 + (NEN_HANG[k] - 255) * trong; d[i + k] = Math.round(n + (CHAM[k] - n) * c); }
      }
      if (nhan && tNhan) to(a, nhan.x, nhan.y, nhan.w, nhan.h, tNhan, CHAM, MUC_HANG);
      if (chu && tChu) to(a, chu.x, chu.y, chu.w, chu.h, tChu, NEN_HANG, MUC_HANG);
    }
  } else if (manh.length) {
    const ds = manh.flatMap((h) => { const v = vung(a, h); const o = docDong(a, v.x0, v.y0, v.x1, v.y1); return o ? { o, noi: h[4] === 1 } : []; }); const but = chonBut(ds.map((x) => x.o));
    for (const { o, noi } of ds) to(a, o.x, o.y, o.w, o.h, await veLai(o, but, noi), [255, 255, 255], [24, 26, 30]);
  }
  return sharp(d, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 82 }).toBuffer();
}

const dem = new Map<number, Buffer>();
const dangDung = new Map<number, Promise<Buffer>>();
const TRAN = 150; // ~60 KB một ảnh

export async function anhDangThi(ma: string): Promise<Buffer> {
  const m = /^(\d{1,10})-([0-9a-f]{24})\.webp$/.exec(ma);
  if (!m || !timingSafeEqual(Buffer.from(m[2]), Buffer.from(ky(Number(m[1]))))) throw new AppError('Không tìm thấy ảnh', 404);
  return anhDaXoaDapAn(Number(m[1]));
}
/** Ảnh trang đề đã xoá đáp án in sẵn, theo mã câu. */
export async function anhDaXoaDapAn(id: number): Promise<Buffer> {
  const co = dem.get(id);
  if (co) { dem.delete(id); dem.set(id, co); return co; }
  let p = dangDung.get(id);
  if (!p) { p = dung(id).finally(() => dangDung.delete(id)); dangDung.set(id, p); }
  return p;
}

async function dung(id: number): Promise<Buffer> {
  const q = await prisma.examQuestion.findUnique({ where: { id }, select: { imageUrl: true, examId: true, exam: { select: { code: true, course: { select: { courseCode: true } }, questions: { select: { id: true }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] } } } } });
  if (!q?.imageUrl || !/^https:\/\//.test(q.imageUrl)) throw new AppError('Không tìm thấy ảnh', 404);
  const viTri = q.exam.questions.findIndex((x) => x.id === id);
  const t = trangDeAnh(q.exam.course?.courseCode, q.exam.code);
  const r = await fetch(q.imageUrl, { signal: AbortSignal.timeout(15_000) });
  if (!r.ok) throw new AppError('Chưa tải được ảnh trang đề', 502);
  const b = await xoaDapAn(Buffer.from(await r.arrayBuffer()), t?.che?.[viTri] ?? [], t?.manh?.[viTri] ?? [], t?.dai?.[viTri] ?? []);
  dem.set(id, b);
  if (dem.size > TRAN) dem.delete(dem.keys().next().value as number);
  return b;
}
