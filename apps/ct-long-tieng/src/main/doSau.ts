/**
 * Bản đồ CHIỀU SÂU của một ảnh tĩnh (cho parallax 2.5D) — chạy TRÊN MÁY, không dịch vụ nào.
 *
 *  - `ai`:    Depth Anything V2 Small (Apache-2.0) dạng ONNX qua onnxruntime trong môi trường Python riêng của app
 *             (gói `do-sau`, cài lười). Mô hình ~99 MB do trình quản lý model lo (`moHinh.ts`, mục
 *             `depth-anything-v2-small`: tải khi người dùng đồng ý, kiểm sha256, `<dữ liệu app>/models/<id>/`).
 *  - `nhanh`: đường lùi không cần cài gì — nền là dốc dọc (dưới gần, trên xa), người (tách bằng Apple Vision,
 *             `ctlt-tach-nguoi`) nổi lên trước. Không có Vision / không thấy người ⇒ chỉ còn dốc dọc.
 *
 * Kết quả: PNG xám (trắng = gần) trong `<mục>/tai-nguyen/<sha>.png` — tên do main đặt, renderer đọc qua `docAnhLop`.
 */
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { laTenTaiNguyen, THU_MUC_TAI_NGUYEN } from '../shared/duAn';
import { daCai, datViec, hangNangChay, pyVenv } from './congCuAi';
import { chayFfmpeg } from './doVideo';
import { cauDung, kiemHuy, theoMuc } from './huyTheoMuc';
import { TEN_VIEC_HUY } from '../shared/huyMuc';
import { canMoHinh, LoiThieuMoHinh, tepMoHinh } from './moHinh';
import { matNguoiAnh } from './tachNguoi';
import { duongDanMuc } from './thuVien';

const ID_MO_HINH = 'depth-anything-v2-small';

const KICH_BAN = `
import sys
import numpy as np
from PIL import Image, ImageFilter
import onnxruntime as ort
src, out, model = sys.argv[1:4]
print('CHAY', flush=True)
im = Image.open(src).convert('RGB')
W, H = im.size
s = min(518 / min(W, H), 1036 / max(W, H))
w = max(14, int(round(W * s / 14)) * 14)
h = max(14, int(round(H * s / 14)) * 14)
x = np.asarray(im.resize((w, h), Image.BICUBIC), dtype=np.float32) / 255.0
x = (x - np.array([0.485, 0.456, 0.406], dtype=np.float32)) / np.array([0.229, 0.224, 0.225], dtype=np.float32)
x = x.transpose(2, 0, 1)[None].astype(np.float32)
sess = ort.InferenceSession(model, providers=['CPUExecutionProvider'])
d = np.squeeze(sess.run(None, {sess.get_inputs()[0].name: x})[0]).astype(np.float32)
d = (d - d.min()) / max(1e-6, float(d.max() - d.min()))
k = min(1.0, 1024 / max(W, H))
ra = Image.fromarray((d * 255).astype(np.uint8), 'L').resize((max(2, int(W * k)), max(2, int(H * k))), Image.BICUBIC)
ra.filter(ImageFilter.GaussianBlur(1.5)).save(out)
print('XONG', flush=True)
`;

function chayPy(args: string[], bao: (dong: string) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const p = theoMuc(spawn(pyVenv(), ['-c', KICH_BAN, ...args], { windowsHide: true }));
    let duoi = '';
    p.stdout.on('data', (b: Buffer) => { for (const d of b.toString().split(/\r?\n/)) if (d.trim()) bao(d.trim()); });
    p.stderr.on('data', (b: Buffer) => { duoi = (duoi + b.toString()).slice(-2000); });
    p.on('error', reject);
    p.on('close', (ma) => (ma === 0 ? resolve() : reject(new Error(`Ước lượng chiều sâu lỗi (mã ${ma}): ${duoi.trim().split('\n').slice(-2).join(' | ').slice(-300)}`))));
  });
}

/** Làm mờ hộp tách trục (xám 8 bit), bán kính r. */
function moHop(a: Uint8Array, W: number, H: number, r: number): Uint8Array {
  const tam = new Uint8Array(a.length);
  const ra = new Uint8Array(a.length);
  const mot = (vao: Uint8Array, den: Uint8Array, n: number, buoc: number, dong: number, buocDong: number) => {
    for (let j = 0; j < dong; j += 1) {
      const goc = j * buocDong;
      let tong = 0;
      for (let i = -r; i <= r; i += 1) tong += vao[goc + Math.min(n - 1, Math.max(0, i)) * buoc];
      for (let i = 0; i < n; i += 1) {
        den[goc + i * buoc] = Math.round(tong / (2 * r + 1));
        tong += vao[goc + Math.min(n - 1, i + r + 1) * buoc] - vao[goc + Math.max(0, i - r) * buoc];
      }
    }
  };
  mot(a, tam, W, 1, H, W);
  mot(tam, ra, H, W, W, 1);
  return ra;
}

/** Chiều sâu "nhanh": dốc dọc + người nổi lên (thuần số, tách khỏi I/O để dễ kiểm). */
export function doSauTuMat(mat: Uint8Array | null, W: number, H: number): Uint8Array {
  const d = new Uint8Array(W * H);
  for (let y = 0; y < H; y += 1) {
    const nen = 30 + 95 * (y / Math.max(1, H - 1)) ** 1.3;
    for (let x = 0; x < W; x += 1) {
      const m = mat ? mat[y * W + x] / 255 : 0;
      d[y * W + x] = Math.round(nen + (235 - nen) * m);
    }
  }
  return moHop(d, W, H, Math.max(2, Math.round(Math.min(W, H) / 90)));
}

async function nhanh(src: string, out: string): Promise<'tach-nguoi' | 'doc'> {
  const tam = path.join(os.tmpdir(), `ctlt-ds-${process.pid}-${Date.now()}`);
  try {
    // Đo cỡ bằng chính ffmpeg: xuất thô ở cạnh dài 512 rồi suy cỡ từ dung lượng + tỉ lệ đọc ở stderr.
    const r0 = await chayFfmpeg(['-hide_banner', '-nostdin', '-y', '-i', src, '-vf', "scale='if(gt(iw,ih),512,-2)':'if(gt(iw,ih),-2,512)',showinfo", '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'bgra', `${tam}.bgra`], 30_000);
    const m = /\bs:(\d+)x(\d+)/.exec(r0.loi);
    if (r0.ma !== 0 || !m) throw new Error('Không đọc được ảnh.');
    const W = Number(m[1]);
    const H = Number(m[2]);
    const bgra = await fsp.readFile(`${tam}.bgra`);
    if (bgra.length !== W * H * 4) throw new Error('Ảnh giải mã sai cỡ.');
    const mat = await matNguoiAnh(bgra, W, H, false).catch(() => null); // chiều sâu: MỌI người là tiền cảnh
    const coNguoi = !!mat && mat.some((v) => v > 128);
    await fsp.writeFile(`${tam}.gray`, doSauTuMat(coNguoi ? mat : null, W, H));
    const r1 = await chayFfmpeg(['-hide_banner', '-nostdin', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', `${W}x${H}`, '-i', `${tam}.gray`, '-frames:v', '1', '-f', 'image2', '-c:v', 'png', out], 30_000);
    if (r1.ma !== 0) throw new Error('Không ghi được bản đồ chiều sâu.');
    return coNguoi ? 'tach-nguoi' : 'doc';
  } finally {
    await Promise.all([`${tam}.bgra`, `${tam}.gray`].map((p) => fsp.rm(p, { force: true })));
  }
}

export interface KetQuaDoSau { ok: boolean; loi?: string; tep?: string; cach?: 'ai' | 'tach-nguoi' | 'doc'; thieuMoHinh?: string[] }

/** Tạo (hoặc lấy lại) bản đồ chiều sâu của ảnh lớp `tep` trong mục. `cach`: ai (cần gói do-sau) | nhanh. */
export async function taoDoSau(goc: string, mucId: string, tep: unknown, cach: unknown): Promise<KetQuaDoSau> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc || !laTenTaiNguyen(tep)) return { ok: false, loi: 'Ảnh không hợp lệ.' };
  if (/\.svg$/i.test(tep)) return { ok: false, loi: 'Parallax cần ảnh chụp (PNG / JPG / WebP), không dùng cho SVG.' };
  const src = path.join(thuMuc, THU_MUC_TAI_NGUYEN, tep);
  if (!fs.existsSync(src)) return { ok: false, loi: 'Không tìm thấy ảnh của lớp.' };
  const ai = cach === 'ai';
  if (ai && !(await daCai('do-sau'))) return { ok: false, loi: 'Chưa cài công cụ chiều sâu (thư viện ~60 MB + model Depth Anything V2 Small 99 MB).', thieuMoHinh: [ID_MO_HINH] };
  if (ai) {
    try { await canMoHinh(ID_MO_HINH); } catch (e) {
      if (e instanceof LoiThieuMoHinh) return { ok: false, loi: e.message, thieuMoHinh: e.ids };
      throw e;
    }
  }
  const ten = `${crypto.createHash('sha256').update(`${tep}|do-sau|${ai ? 'ai' : 'nhanh'}`).digest('hex').slice(0, 24)}.png`;
  const out = path.join(thuMuc, THU_MUC_TAI_NGUYEN, ten);
  if (fs.existsSync(out)) return { ok: true, tep: ten, cach: ai ? 'ai' : 'tach-nguoi' };
  const tam = `${out}.tam.png`;
  try {
    if (!ai) {
      const c = await nhanh(src, tam);
      await fsp.rename(tam, out);
      return { ok: true, tep: ten, cach: c };
    }
    const id = `do-sau-${ten}`;
    const v = { id, loai: 'do-sau' as const, ten: 'Ước lượng chiều sâu ảnh', phanTram: 1, giai: 'chay' as const };
    datViec(v);
    await hangNangChay(() => chayPy([src, tam, tepMoHinh(ID_MO_HINH)], (dong) => {
      if (dong === 'CHAY') datViec({ ...v, phanTram: 40, chiTiet: 'Đang ước lượng xa – gần…' });
    }));
    kiemHuy(TEN_VIEC_HUY.doSau);
    await fsp.rename(tam, out);
    datViec({ ...v, phanTram: 100, giai: 'xong', chiTiet: 'Đã có bản đồ chiều sâu.' });
    return { ok: true, tep: ten, cach: 'ai' };
  } catch (e) {
    await fsp.rm(tam, { force: true }).catch(() => undefined);
    const dung = cauDung(TEN_VIEC_HUY.doSau);
    if (ai) datViec({ id: `do-sau-${ten}`, loai: 'do-sau', ten: 'Ước lượng chiều sâu ảnh', phanTram: 0, ...(dung ? { giai: 'dung' as const, chiTiet: dung } : { giai: 'loi' as const, loi: (e as Error).message }) });
    return { ok: false, loi: dung ?? (e as Error).message };
  }
}
