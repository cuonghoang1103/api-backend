/**
 * THỬ ENGINE "XOÁ & TÁI TẠO NỀN" TRÊN VIDEO TỔNG HỢP (có nền thật để đo) — không mở app, không Electron, không model.
 *
 * Dựng (esbuild, một tệp) rồi chạy bằng node:
 *   npx esbuild scripts/thu-tai-tao-nen.ts --bundle --platform=node --format=esm --outfile=<RA>/thu.mjs
 *   node <RA>/thu.mjs <ffmpeg> <RA>
 * <ffmpeg> = ffmpeg-static có sẵn trong node_modules. MỌI tệp chỉ ghi trong <RA> (phải là thư mục trống hoặc chưa có).
 *
 * Ba ca, mỗi ca 640×360, 30 khung/s, 3 s, nền là ảnh vân sin dựng bằng ffmpeg (biết chính xác ⇒ có "đáp án"):
 *   1. tinh  — nền đứng yên + logo đứng yên (không khung nào thấy nền dưới logo ⇒ chỉ nội suy được; ca KHÓ, kỳ vọng thấp)
 *   2. lia   — máy quay lia ngang 60 px/s + logo in cố định trên khung (nền lộ ra ở khung khác ⇒ kỳ vọng mượn được)
 *   3. vat   — nền đứng yên + vật đỏ chạy ngang, đi qua sau một cột che xám (mặt nạ bám theo vị trí THẬT của vật)
 * Mỗi ca đo PSNR trong vùng xoá so với nền thật cho: gốc (chưa xoá), Tự động (mượn khung khác + nội suy), Chỉ nội suy,
 * và ffmpeg delogo (ca 1–2; ca 3 vật chạy ⇒ delogo không áp được). Ghi ảnh trước / sau / đáp án tại 3 khung mỗi ca.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { sangRgb } from '../src/shared/mau709';
import { matLapTai, type MatHop } from '../src/shared/taiTaoNen';
import { taoMiengVa } from '../src/main/xoaVatLoi';

const [ff, RA] = process.argv.slice(2);
if (!ff || !RA) { console.error('Dùng: node thu.mjs <ffmpeg> <thư mục ra>'); process.exit(2); }
const W = 640; const H = 360; const F = 30; const N = 90;
const NEN = "geq=r='128+60*sin(X/9)*cos(Y/13)':g='120+50*sin((X+Y)/17)':b='110+45*cos(X/7)*sin(Y/11)'";

function chay(args: string[], vao?: Buffer): Promise<Buffer> {
  return new Promise((res, rej) => {
    const p = spawn(ff, ['-hide_banner', '-nostdin', '-v', 'error', ...args], { stdio: [vao ? 'pipe' : 'ignore', 'pipe', 'pipe'] });
    const ra: Buffer[] = []; let loi = '';
    p.stdout!.on('data', (c: Buffer) => ra.push(c));
    p.stderr!.on('data', (c: Buffer) => { loi += c.toString(); });
    p.on('close', (m) => (m === 0 ? res(Buffer.concat(ra)) : rej(new Error(`ffmpeg ${m}: ${loi.slice(-800)}`))));
    if (vao) { p.stdin!.end(vao); }
  });
}

const giaiKhung = async (tep: string, vf = ''): Promise<Buffer> =>
  chay(['-i', tep, '-vf', `${vf ? `${vf},` : ''}fps=${F},scale=${W}:${H},setsar=1,${sangRgb('rgb24')}`, '-frames:v', String(N), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);

const maHoa = ['-c:v', 'libx264', '-crf', '12', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];

/** Ca và mặt nạ (chữ nhật theo khung, px). */
interface Ca { ten: string; moTa: string; vao: string; dapAn: string; hop: (i: number) => [number, number, number, number]; delogo: boolean; /** Lấy hộp vật từ chính khung (điểm đỏ) thay vì công thức. */ doVat?: boolean }

async function dungCa(thuMuc: string): Promise<Ca[]> {
  const nenRong = path.join(thuMuc, 'nen-rong.png');
  await chay(['-f', 'lavfi', '-i', `color=c=black:s=900x${H},format=rgb24,${NEN}`, '-frames:v', '1', '-y', nenRong]);
  const ca: Ca[] = [];
  // 1. tĩnh
  {
    const dapAn = path.join(thuMuc, 'tinh-dap-an.mp4'); const vao = path.join(thuMuc, 'tinh.mp4');
    await chay(['-loop', '1', '-i', nenRong, '-vf', `crop=${W}:${H}:0:0,fps=${F}`, '-t', '3', ...maHoa, '-y', dapAn]);
    await chay(['-loop', '1', '-i', nenRong, '-vf', `crop=${W}:${H}:0:0,fps=${F},drawbox=x=480:y=30:w=120:h=50:color=white@1:t=fill,drawbox=x=492:y=42:w=96:h=26:color=0xE0A020@1:t=fill`, '-t', '3', ...maHoa, '-y', vao]);
    ca.push({ ten: 'tinh', moTa: 'nền tĩnh + logo tĩnh 120×50', vao, dapAn, hop: () => [480, 30, 120, 50], delogo: true });
  }
  // 2. lia
  {
    const dapAn = path.join(thuMuc, 'lia-dap-an.mp4'); const vao = path.join(thuMuc, 'lia.mp4');
    const lia = `crop=${W}:${H}:'min(t*60,260)':0`;
    await chay(['-loop', '1', '-i', nenRong, '-vf', `fps=${F},${lia}`, '-t', '3', ...maHoa, '-y', dapAn]);
    await chay(['-loop', '1', '-i', nenRong, '-vf', `fps=${F},${lia},drawbox=x=480:y=30:w=120:h=50:color=white@1:t=fill,drawbox=x=492:y=42:w=96:h=26:color=0xE0A020@1:t=fill`, '-t', '3', ...maHoa, '-y', vao]);
    ca.push({ ten: 'lia', moTa: 'máy lia ngang 60 px/s + logo cố định trên khung', vao, dapAn, hop: () => [480, 30, 120, 50], delogo: true });
  }
  // 3. vật chạy qua sau cột che
  {
    const dapAn = path.join(thuMuc, 'vat-dap-an.mp4'); const vao = path.join(thuMuc, 'vat.mp4');
    const cot = 'drawbox=x=300:y=0:w=40:h=360:color=0x808080@1:t=fill';
    const x = (i: number) => Math.round(40 + i * 5); // 5 px/khung, 40 → 485
    await chay(['-loop', '1', '-i', nenRong, '-vf', `crop=${W}:${H}:0:0,fps=${F},${cot}`, '-t', '3', ...maHoa, '-y', dapAn]);
    // drawbox KHÔNG tính lại x theo khung (lượt chạy 21/12: vật không hề được vẽ) ⇒ overlay một ô màu, x theo số khung n.
    await chay(['-loop', '1', '-i', nenRong, '-f', 'lavfi', '-i', `color=c=0xD02020:s=60x60:r=${F}`, '-filter_complex', `[0]crop=${W}:${H}:0:0,fps=${F}[b];[b][1]overlay=x='40+5*n':y=170:shortest=1,${cot}`, '-t', '3', ...maHoa, '-y', vao]);
    // "vat": hộp vật dò từ khung (= bám vật đúng); "vat-lech": hộp theo công thức 40+5i — lượt 21/12 đo được lệch ~4–5 px
    // so với chỗ overlay thật sự vẽ ⇒ mô phỏng bám vật lệch vài px.
    ca.push({ ten: 'vat', moTa: 'vật 60×60 chạy 5 px/khung, qua sau cột che 40 px — mặt nạ đúng vị trí (dò từ khung)', vao, dapAn, hop: (i) => [x(i), 170, 60, 60], delogo: false, doVat: true });
    ca.push({ ten: 'vat-lech', moTa: 'như trên, mặt nạ theo công thức (lệch ~4–5 px so với vật thật)', vao, dapAn, hop: (i) => [x(i), 170, 60, 60], delogo: false });
  }
  return ca;
}

/** Hộp bao các điểm đỏ rực (vật thử) của khung i — null nếu vật khuất hẳn. */
function hopDo(b: Buffer, i: number): [number, number, number, number] | null {
  let x0 = W; let y0 = H; let x1 = -1; let y1 = -1;
  const g = i * W * H * 3;
  // Vật D02020 nằm ở dải y 170..230; nền vân có g ≥ 70, b ≥ 65 ⇒ ngưỡng g, b < 55 không bắt nhầm nền (lượt B3 21/12
  // ngưỡng 90 bắt cả mảng đỏ của nền ⇒ mặt nạ gần cả khung).
  for (let y = 160; y < 240; y += 1) for (let x = 0; x < W; x += 1) {
    const p = g + (y * W + x) * 3;
    if (b[p] > 160 && b[p + 1] < 55 && b[p + 2] < 55) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  return x1 < 0 ? null : [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
}

function matChuNhat(h: [number, number, number, number], no: number): MatHop | null {
  const [x, y, w, hh] = h;
  return matLapTai([{ phep: 'cong', no: 0, daGiac: [[x / W, y / H], [(x + w) / W, y / H], [(x + w) / W, (y + hh) / H], [x / W, (y + hh) / H]] }], { x: 0, y: 0, w: 1, h: 1 }, W, H, no);
}

/** PSNR trong mặt nạ (px rgb) giữa hai chuỗi khung. */
function psnr(a: Buffer, b: Buffer, mat: Array<MatHop | null>): number {
  let se = 0; let n = 0;
  for (let i = 0; i < N; i += 1) {
    const m = mat[i]; if (!m) continue;
    const goc = i * W * H * 3;
    for (let yy = 0; yy < m.h; yy += 1) for (let xx = 0; xx < m.w; xx += 1) {
      if (!m.m[yy * m.w + xx]) continue;
      const p = goc + ((m.y + yy) * W + m.x + xx) * 3;
      for (let k = 0; k < 3; k += 1) { const d = a[p + k] - b[p + k]; se += d * d; n += 1; }
    }
  }
  return n ? Math.round(10 * Math.log10((255 * 255) / (se / n)) * 100) / 100 : NaN;
}

async function dan(vao: Buffer, thuMucPng: string, kq: { pw: number; ph: number; viTri: Array<[number, number]> }): Promise<Buffer> {
  const ra = Buffer.from(vao);
  const raw = await chay(['-start_number', '0', '-i', path.join(thuMucPng, '%05d.png'), '-f', 'rawvideo', '-pix_fmt', 'rgba', '-']);
  const co = kq.pw * kq.ph * 4;
  for (let i = 0; i < N && (i + 1) * co <= raw.length; i += 1) {
    const [px, py] = kq.viTri[i] ?? [0, 0];
    for (let yy = 0; yy < kq.ph; yy += 1) for (let xx = 0; xx < kq.pw; xx += 1) {
      const s = i * co + (yy * kq.pw + xx) * 4; const al = raw[s + 3] / 255; if (!al) continue;
      const X = px + xx; const Y = py + yy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const d = i * W * H * 3 + (Y * W + X) * 3;
      for (let k = 0; k < 3; k += 1) ra[d + k] = Math.round(raw[s + k] * al + ra[d + k] * (1 - al));
    }
  }
  return ra;
}

async function ghiAnh(ten: string, khung: Buffer[], i: number): Promise<void> {
  // Ghép ngang: gốc | Tự động | Chỉ nội suy | delogo/(trống) | đáp án
  const ghep = Buffer.alloc(W * khung.length * H * 3);
  khung.forEach((b, j) => { for (let y = 0; y < H; y += 1) b.copy(ghep, (y * W * khung.length + j * W) * 3, i * W * H * 3 + y * W * 3, i * W * H * 3 + (y + 1) * W * 3); });
  await chay(['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W * khung.length}x${H}`, '-i', '-', '-frames:v', '1', '-y', ten], ghep);
}

async function main(): Promise<void> {
  if (fs.existsSync(RA) && (await fsp.readdir(RA)).some((x) => x !== 'thu.mjs')) throw new Error(`${RA} không trống — chọn thư mục mới.`);
  await fsp.mkdir(RA, { recursive: true });
  const nguon = path.join(RA, 'nguon'); await fsp.mkdir(nguon);
  const ds = await dungCa(nguon);
  const bang: Array<Record<string, unknown>> = [];
  for (const ca of ds) {
    const vao = await giaiKhung(ca.vao); const dapAn = await giaiKhung(ca.dapAn);
    const mat = Array.from({ length: N }, (_, i) => matChuNhat(ca.doVat ? hopDo(vao, i) ?? ca.hop(i) : ca.hop(i), 3));
    const dong: Record<string, unknown> = { ca: ca.ten, moTa: ca.moTa, psnrGoc: psnr(vao, dapAn, mat) };
    // Chốt dữ liệu thử: vùng xoá phải KHÁC nền thật (có vật thật) — không thì cả ca vô nghĩa.
    if (!Number.isFinite(dong.psnrGoc as number) || (dong.psnrGoc as number) > 30) throw new Error(`Ca ${ca.ten}: vùng xoá gần như trùng nền thật (PSNR gốc ${String(dong.psnrGoc)}) — vật không được vẽ?`);
    const anh: Buffer[] = [vao];
    for (const chiKhongGian of [false, true]) {
      const ten = chiKhongGian ? 'khong-gian' : 'tu-dong';
      const ra = path.join(RA, `${ca.ten}-${ten}`); await fsp.mkdir(ra);
      const kq = await taoMiengVa({ ff, tep: ca.vao, a: 0, F, N, rN: W, cN: H, matTai: (i) => mat[i], vien: 2, chiKhongGian, ra });
      const sau = await dan(vao, ra, kq);
      anh.push(sau);
      const tg = kq.thoiGian + kq.khongGian;
      dong[ten] = { psnr: psnr(sau, dapAn, mat), tiLeMuonKhung: tg ? Math.round((kq.thoiGian / tg) * 1000) / 1000 : 0, giay: kq.giay, soCanh: kq.soCanh, dichLonNhat: kq.dichLonNhat, K: kq.K, soPng: kq.n };
    }
    if (ca.delogo) {
      const [x, y, w, h] = ca.hop(0);
      const dl = await giaiKhung(ca.vao, `delogo=x=${x - 3}:y=${y - 3}:w=${w + 6}:h=${h + 6}`);
      anh.push(dl);
      dong.delogo = { psnr: psnr(dl, dapAn, mat) };
    } else { anh.push(Buffer.alloc(vao.length, 0)); dong.delogo = 'không áp (vật chạy)'; }
    anh.push(dapAn);
    for (const i of [0, 45, 89]) await ghiAnh(path.join(RA, `${ca.ten}-khung${String(i).padStart(2, '0')}.png`), anh, i);
    bang.push(dong);
    console.log(JSON.stringify(dong));
  }
  await fsp.writeFile(path.join(RA, 'ket-qua.json'), JSON.stringify({ luc: new Date().toISOString(), W, H, F, N, cotAnh: 'gốc | Tự động | Chỉ nội suy | delogo (đen = không áp) | đáp án', bang }, null, 2));
  console.log(`Xong — ${path.join(RA, 'ket-qua.json')}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
