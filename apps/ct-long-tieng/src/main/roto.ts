/**
 * J3 — Roto AI bằng SAM 2 chạy TRÊN MÁY (miễn phí, không gửi video đi đâu) + bám mặt nạ theo vật (Apple Vision).
 *
 * SAM 2 (Meta, giấy phép Apache 2.0 — https://github.com/facebookresearch/sam2): gói pip `sam2` cài vào môi trường
 * Python riêng của app như demucs / whisper (`congCuAi.ts › caiGoi('roto')`); trọng số tải MỘT lần từ máy chủ chính thức
 * của Meta (`dl.fbaipublicfiles.com/segment_anything_2/092824/`) vào `<python-ai>/sam2/`, kèm tệp ghi giấy phép.
 * Bản nhỏ (tiny mặc định, small tuỳ chọn) chạy bằng PyTorch MPS trên Apple Silicon (không có thì CPU).
 *
 * Luồng: người dùng bấm 1–3 điểm vào vật ở một khung ⇒ ffmpeg trích khúc clip thành JPEG (cạnh ngắn ≤ 720) ⇒ SAM 2 tạo
 * mặt nạ ở khung đó rồi LAN xuôi + ngược suốt khúc ⇒ chuỗi PNG (L + alpha, cạnh ngắn ≤ 540) lưu cạnh mục:
 * `<mục>/roto/<id>/00000.png…` + `meta.json`. Renderer đọc từng khung qua IPC để vẽ mặt nạ (xem trước lẫn xuất).
 */
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { session } from 'electron';
import { batDauClip, viTriTrongChuoi } from '../shared/chuoi';
import { chuanHoaDuAn, tiLeKhung, type DuAn } from '../shared/duAn';
import { hopVideoCuaClip } from '../shared/lenhMatNa';
import { tenKhungRoto, type RotoMeta } from '../shared/matNaClip';
import type { KetQuaRoto } from '../shared/matNaXuat';
import { daiDung } from '../shared/toc';
import type { ViecAi } from '../shared/congCu';
import { daCai, datViec, hangNangChay, pyVenv, thuMucPy } from './congCuAi';
import { chayFfmpeg, doTep } from './doVideo';
import { theoDoiVung } from './tachNguoi';
import { duongDanMuc, tepVideoCua } from './thuVien';

export const MO_HINH_SAM = {
  tiny: { tep: 'sam2.1_hiera_tiny.pt', cfg: 'configs/sam2.1/sam2.1_hiera_t.yaml', byte: 156_008_466 },
  small: { tep: 'sam2.1_hiera_small.pt', cfg: 'configs/sam2.1/sam2.1_hiera_s.yaml', byte: 184_416_285 },
} as const;
export type MoHinhSam = keyof typeof MO_HINH_SAM;
const GOC_TAI = 'https://dl.fbaipublicfiles.com/segment_anything_2/092824/';
const GIAY_PHEP = `SAM 2 (Segment Anything Model 2) — Meta Platforms, Inc.
Mã nguồn + trọng số: giấy phép Apache License 2.0 — https://github.com/facebookresearch/sam2/blob/main/LICENSE
Trọng số tải từ máy chủ chính thức của Meta: ${GOC_TAI}
CT Studio chạy mô hình ngay trên máy này; video không được gửi đi đâu.
`;

const TOI_DA_KHUNG = 450;
const TOI_DA_GIAY = 60;

/** Kịch bản Python: đọc tham số JSON ở argv[1], in tiến độ `KHUNG i n` và dòng cuối `XONG {json}`. */
const KICH_BAN = String.raw`
import sys, os, json, time
os.environ.setdefault('PYTORCH_ENABLE_MPS_FALLBACK', '1')
import numpy as np
import torch
from PIL import Image
from sam2.build_sam import build_sam2_video_predictor

a = json.loads(sys.argv[1])
dev = a.get('thietBi') or ('mps' if torch.backends.mps.is_available() else ('cuda' if torch.cuda.is_available() else 'cpu'))
t0 = time.time()
pred = build_sam2_video_predictor(a['cfg'], a['ckpt'], device=dev)
state = pred.init_state(video_path=a['khung'], offload_video_to_cpu=True)
t_nap = time.time() - t0
n = state['num_frames']
W, H = state['video_width'], state['video_height']
pts = np.array([[p[0] * W, p[1] * H] for p in a['diem']], dtype=np.float32)
lab = np.array([int(p[2]) if len(p) > 2 else 1 for p in a['diem']], dtype=np.int32)
pred.add_new_points_or_box(inference_state=state, frame_idx=a['i0'], obj_id=1, points=pts, labels=lab)
s = min(1.0, a['canhNgan'] / min(W, H))
ow, oh = max(2, round(W * s)), max(2, round(H * s))
os.makedirs(a['ra'], exist_ok=True)
da = 0
dien = []
t1 = time.time()
def ghi(i, logits):
    global da
    # Dốc hơn sigmoid thường (×4): ruột vật đặc hẳn, mép vẫn mềm ~1–2 px — sigmoid trơn để lại vùng xám trong áo / tóc.
    m = torch.sigmoid(logits[0, 0].float() * 4.0).cpu().numpy()
    dien.append(float((m > 0.5).mean()))
    al = Image.fromarray((m * 255).astype(np.uint8)).resize((ow, oh), Image.BILINEAR)
    la = Image.merge('LA', (Image.new('L', (ow, oh), 255), al))
    la.save(os.path.join(a['ra'], '%05d.png' % i), optimize=False, compress_level=3)
    da += 1
    print('KHUNG %d %d' % (da, n), flush=True)
with torch.inference_mode():
    for i, ids, logits in pred.propagate_in_video(state, start_frame_idx=a['i0']):
        ghi(i, logits)
    if a['i0'] > 0:
        for i, ids, logits in pred.propagate_in_video(state, start_frame_idx=a['i0'], reverse=True):
            if i != a['i0']:
                ghi(i, logits)
t_lan = time.time() - t1
print('XONG ' + json.dumps({'n': n, 'w': ow, 'h': oh, 'thietBi': dev, 'giayNap': round(t_nap, 2), 'giayLan': round(t_lan, 2), 'giayMoiKhung': round(t_lan / max(1, da), 4), 'dienTich': round(sum(dien) / max(1, len(dien)), 4), 'khungVao': [W, H]}), flush=True)
`;

const laIdRoto = (v: unknown): v is string => typeof v === 'string' && /^r[a-f0-9]{8}$/.test(v);
const thuMucRoto = (goc: string, mucId: string, id: string): string | null => {
  const m = duongDanMuc(goc, mucId);
  return m && laIdRoto(id) ? path.join(m, 'roto', id) : null;
};

let _phienTai: Electron.Session | null = null;
/** Phiên mạng riêng chỉ cho tải trọng số từ máy chủ của Meta (phiên mặc định chặn mọi http(s) ⇒ ERR_BLOCKED_BY_CLIENT). */
function phienTai(): Electron.Session {
  if (_phienTai) return _phienTai;
  const p = session.fromPartition('ctlt-tai-sam2');
  p.webRequest.onBeforeRequest((d, cb) => cb({ cancel: !d.url.startsWith(GOC_TAI) }));
  return (_phienTai = p);
}

/** Tải trọng số (nếu chưa có) — kiểm đúng số byte, ghi tệp tạm rồi đổi tên; kèm tệp giấy phép. */
async function layTrongSo(mh: MoHinhSam, bao: (pt: number, ct: string) => void): Promise<string> {
  const thuMuc = path.join(thuMucPy(), 'sam2');
  const p = path.join(thuMuc, MO_HINH_SAM[mh].tep);
  const st = await fsp.stat(p).catch(() => null);
  if (st && st.size === MO_HINH_SAM[mh].byte) return p;
  await fsp.mkdir(thuMuc, { recursive: true });
  await fsp.writeFile(path.join(thuMuc, 'GIAY-PHEP-SAM2.txt'), GIAY_PHEP, 'utf8');
  const tam = `${p}.part`;
  const r = await phienTai().fetch(`${GOC_TAI}${MO_HINH_SAM[mh].tep}`, { headers: { 'User-Agent': 'CT-Studio-app' } });
  if (!r.ok || !r.body) throw new Error(`Không tải được trọng số SAM 2 (HTTP ${r.status}) — kiểm tra mạng rồi thử lại.`);
  const ra = fs.createWriteStream(tam);
  let da = 0;
  const doc = r.body.getReader();
  for (;;) {
    const { done, value } = await doc.read();
    if (done) break;
    da += value.length;
    if (!ra.write(value)) await new Promise<void>((res) => ra.once('drain', () => res()));
    bao((da / MO_HINH_SAM[mh].byte) * 100, `Tải mô hình SAM 2 ${mh} (lần đầu)… ${Math.round(da / 1e6)} / ${Math.round(MO_HINH_SAM[mh].byte / 1e6)} MB`);
  }
  await new Promise<void>((res, rej) => { ra.end(() => res()); ra.on('error', rej); });
  if (da !== MO_HINH_SAM[mh].byte) { await fsp.rm(tam, { force: true }); throw new Error('Tệp trọng số SAM 2 tải về không đủ byte — thử lại.'); }
  await fsp.rename(tam, p);
  return p;
}

export type { KetQuaRoto } from '../shared/matNaXuat';

/** Thông tin dựng của clip chứa giây dựng T (tệp, cỡ nguồn, tỉ lệ khung ra). */
async function clipTai(goc: string, mucId: string, d: DuAn, clipId: unknown, T: unknown) {
  const i = d.chuoi.findIndex((c) => c.id === clipId);
  if (i < 0) return 'Không có clip này trên rãnh video chính (roto / bám mặt nạ chỉ áp cho clip rãnh chính).';
  const c = d.chuoi[i];
  const dau = batDauClip(d.chuoi)[i];
  const Tk = typeof T === 'number' && Number.isFinite(T) ? Math.min(dau + daiDung(c) - 1e-3, Math.max(dau, T)) : dau;
  const vt = viTriTrongChuoi(d.chuoi, Tk);
  const tn = vt && vt.i === i ? vt.tn : c.a;
  const ban = c.nguon === '' && d.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi';
  const tep = await tepVideoCua(goc, c.nguon || mucId, ban) ?? await tepVideoCua(goc, c.nguon || mucId, ban === 'vi' ? 'viGoc' : 'vi');
  if (!tep) return 'Không tìm thấy video của clip.';
  const dt = await doTep(tep);
  const chinhTep = await tepVideoCua(goc, mucId, ban) ?? tep;
  const chinh = chinhTep === tep ? dt : await doTep(chinhTep);
  const R = tiLeKhung(d.xuat.khung, chinh.rong ?? 1920, chinh.cao ?? 1080);
  return { c, tn, tep, rN: dt.rong ?? 1920, cN: dt.cao ?? 1080, R };
}

/**
 * Roto một vật trên clip: `diem` = [[x, y, nhãn?]…] toạ độ KHUNG RA chuẩn 0..1 ở giây dựng `T` (nhãn 1 = thuộc vật,
 * 0 = không thuộc). Trả `roto` để renderer gắn vào hình mặt nạ kiểu 'roto'.
 */
export async function rotoChay(goc: string, mucId: string, v: unknown, thamSo: unknown): Promise<KetQuaRoto> {
  const o = (typeof thamSo === 'object' && thamSo ? thamSo : {}) as Record<string, unknown>;
  if (!(await daCai('roto'))) return { ok: false, chuaCai: true, loi: 'Chưa cài công cụ Roto AI (SAM 2) — cài ở mục Công cụ AI (≈ 0,4 GB + mô hình 156 MB), hoặc dùng mặt nạ vẽ tay.' };
  const d = chuanHoaDuAn(v);
  const k = await clipTai(goc, mucId, d, o.clip, o.t);
  if (typeof k === 'string') return { ok: false, loi: k };
  const mh: MoHinhSam = o.moHinh === 'small' ? 'small' : 'tiny';
  const hop = hopVideoCuaClip(d, k.c, k.tn, k.R, k.rN, k.cN);
  const diem = (Array.isArray(o.diem) ? o.diem : []).slice(0, 8).filter((p): p is number[] => Array.isArray(p) && p.length >= 2 && p.every((x) => typeof x === 'number' && Number.isFinite(x)))
    .map((p) => [(p[0] - hop.x) / hop.w, (p[1] - hop.y) / hop.h, p[2] === 0 ? 0 : 1]);
  if (!diem.length || !diem.some((p) => p[2] === 1)) return { ok: false, loi: 'Cần ít nhất một điểm bấm VÀO vật: diem = [[x, y]] (toạ độ khung ra 0..1).' };
  if (diem.some((p) => p[0] < 0 || p[0] > 1 || p[1] < 0 || p[1] > 1)) return { ok: false, loi: 'Có điểm nằm ngoài hình video.' };
  // Khúc roto: cả clip; quá dài thì lấy quanh giây đang đứng. Số khung có trần (SAM 2 giữ mọi khung trong RAM).
  let a = k.c.a;
  let b = k.c.b;
  if (b - a > TOI_DA_GIAY) { a = Math.max(k.c.a, k.tn - TOI_DA_GIAY / 2); b = Math.min(k.c.b, a + TOI_DA_GIAY); }
  const fps = Math.max(6, Math.min(30, Math.floor(TOI_DA_KHUNG / (b - a))));
  const id = `r${crypto.randomBytes(4).toString('hex')}`;
  const ra = thuMucRoto(goc, mucId, id);
  if (!ra) return { ok: false, loi: 'Không tìm thấy mục thư viện.' };
  const viec: ViecAi = { id: `roto-${id}`, loai: 'roto', ten: 'Roto AI (SAM 2)', phanTram: 0, giai: 'cho', mucId };
  datViec(viec);
  const tam = await fsp.mkdtemp(path.join(os.tmpdir(), 'ctlt-roto-'));
  const t0 = Date.now();
  try {
    return await hangNangChay(async (): Promise<KetQuaRoto> => {
      const ckpt = await layTrongSo(mh, (pt, ct) => datViec({ ...viec, giai: 'chay', phanTram: pt * 0.2, chiTiet: ct }));
      datViec({ ...viec, giai: 'chay', phanTram: 20, chiTiet: 'Trích khung hình…' });
      const khung = path.join(tam, 'khung');
      await fsp.mkdir(khung);
      const r0 = await chayFfmpeg(['-hide_banner', '-nostdin', '-y', '-v', 'error', '-ss', String(a), '-t', String(b - a), '-i', k.tep, '-vf', `fps=${fps},scale='if(gt(iw,ih),-2,720)':'if(gt(iw,ih),720,-2)'`, '-q:v', '3', '-start_number', '0', path.join(khung, '%05d.jpg')], 600_000);
      const soKhung = r0.ma === 0 ? (await fsp.readdir(khung)).filter((x) => x.endsWith('.jpg')).length : 0;
      if (!soKhung) throw new Error(`Không trích được khung hình: ${r0.loi.trim().split('\n').slice(-1)[0] ?? ''}`);
      const i0 = Math.max(0, Math.min(soKhung - 1, Math.round((k.tn - a) * fps)));
      const raTam = path.join(tam, 'ra');
      const kq = await new Promise<Record<string, unknown>>((resolve, reject) => {
        const kb = path.join(tam, 'roto_sam2.py');
        fs.writeFileSync(kb, KICH_BAN);
        const proc = spawn(pyVenv(), [kb, JSON.stringify({ cfg: MO_HINH_SAM[mh].cfg, ckpt, khung, ra: raTam, diem, i0, canhNgan: 540, ...(process.env.CTLT_ROTO_THIET_BI ? { thietBi: process.env.CTLT_ROTO_THIET_BI } : {}) })], { windowsHide: true, env: { ...process.env, PYTORCH_ENABLE_MPS_FALLBACK: '1' } });
        let duoi = '';
        let xong: Record<string, unknown> | null = null;
        let du = '';
        proc.stdout.on('data', (bf: Buffer) => {
          du += bf.toString();
          const dong = du.split('\n');
          du = dong.pop() ?? '';
          for (const x of dong) {
            const m = /^KHUNG (\d+) (\d+)/.exec(x);
            if (m) datViec({ ...viec, giai: 'chay', phanTram: 25 + (Number(m[1]) / Math.max(1, Number(m[2]))) * 73, chiTiet: `Lan mặt nạ… khung ${m[1]} / ${m[2]}` });
            else if (x.startsWith('XONG ')) { try { xong = JSON.parse(x.slice(5)) as Record<string, unknown>; } catch { /* dòng hỏng */ } }
            else if (x.trim()) datViec({ ...viec, giai: 'chay', phanTram: 22, chiTiet: 'Nạp mô hình SAM 2…' });
          }
        });
        proc.stderr.on('data', (bf: Buffer) => { duoi = (duoi + bf.toString()).slice(-3000); });
        proc.on('error', reject);
        proc.on('close', (ma) => (ma === 0 && xong ? resolve(xong) : reject(new Error(`SAM 2 lỗi (mã ${ma}): ${duoi.trim().split('\n').filter((x) => !/Warning|warn\(/.test(x)).slice(-2).join(' | ').slice(-400)}`))));
      });
      const co = (await fsp.readdir(raTam)).filter((x) => x.endsWith('.png')).length;
      if (co !== soKhung) throw new Error(`SAM 2 chỉ ra ${co}/${soKhung} khung mặt nạ.`);
      const meta: RotoMeta = { id, a: Math.round(a * 1000) / 1000, fps, n: soKhung, rN: k.rN, cN: k.cN };
      await fsp.mkdir(path.dirname(ra), { recursive: true });
      await fsp.rename(raTam, ra).catch(async () => { await fsp.cp(raTam, ra, { recursive: true }); });
      const doDuoc = {
        thietBi: String(kq.thietBi), moHinh: mh, soKhung, giayMoiKhung: Number(kq.giayMoiKhung), giayLan: Number(kq.giayLan), giayNap: Number(kq.giayNap), giayTong: Math.round((Date.now() - t0) / 100) / 10,
        khungVao: kq.khungVao as [number, number], khungRa: [Number(kq.w), Number(kq.h)] as [number, number], dienTich: Number(kq.dienTich),
      };
      await fsp.writeFile(path.join(ra, 'meta.json'), JSON.stringify({ ...meta, diem, moHinh: mh, giayPhep: 'SAM 2 — Meta, Apache-2.0', do: doDuoc, taoLuc: new Date().toISOString() }, null, 1), 'utf8');
      datViec({ ...viec, giai: 'xong', phanTram: 100, chiTiet: `Xong ${soKhung} khung · ${doDuoc.giayMoiKhung.toFixed(2)} s/khung (${doDuoc.thietBi}).` });
      return { ok: true, roto: meta, do: doDuoc };
    });
  } catch (e) {
    datViec({ ...viec, giai: 'loi', loi: (e as Error).message });
    return { ok: false, loi: (e as Error).message };
  } finally {
    await fsp.rm(tam, { recursive: true, force: true }).catch(() => undefined);
  }
}

/** Đọc `so` khung PNG của chuỗi roto từ khung `tu` (khung thiếu = mảng rỗng). */
export async function rotoKhung(goc: string, mucId: string, id: unknown, tu: unknown, so: unknown): Promise<Uint8Array[]> {
  const thuMuc = typeof id === 'string' ? thuMucRoto(goc, mucId, id) : null;
  if (!thuMuc || typeof tu !== 'number' || !Number.isInteger(tu) || tu < 0) return [];
  const n = Math.max(1, Math.min(32, typeof so === 'number' && Number.isInteger(so) ? so : 1));
  return Promise.all(Array.from({ length: n }, (_, i) => fsp.readFile(path.join(thuMuc, tenKhungRoto(tu + i))).then((b) => new Uint8Array(b)).catch(() => new Uint8Array(0))));
}

/** Xoá chuỗi roto không còn dùng. */
export async function rotoXoa(goc: string, mucId: string, id: unknown): Promise<{ ok: boolean }> {
  const thuMuc = typeof id === 'string' ? thuMucRoto(goc, mucId, id) : null;
  if (thuMuc) await fsp.rm(thuMuc, { recursive: true, force: true }).catch(() => undefined);
  return { ok: !!thuMuc };
}

/**
 * Bám mặt nạ theo vật: bám vùng quanh điểm (x, y) của khung ra ở giây dựng T suốt phần còn lại của clip (Apple Vision,
 * dùng lại `theoDoiVung` của bám lớp) ⇒ độ dời (dx, dy) theo giây NGUỒN, chuẩn khung ra — renderer cộng vào khoá mặt nạ.
 */
export async function bamMatNa(goc: string, mucId: string, v: unknown, thamSo: unknown): Promise<{ ok: boolean; loi?: string; khoa?: Array<{ t: number; dx: number; dy: number }> }> {
  const o = (typeof thamSo === 'object' && thamSo ? thamSo : {}) as Record<string, unknown>;
  const d = chuanHoaDuAn(v);
  const k = await clipTai(goc, mucId, d, o.clip, o.t);
  if (typeof k === 'string') return { ok: false, loi: k };
  const so = (x: unknown, md: number) => (typeof x === 'number' && Number.isFinite(x) ? x : md);
  const x = so(o.x, 0.5);
  const y = so(o.y, 0.5);
  const hopTai = (tn: number) => hopVideoCuaClip(d, k.c, tn, k.R, k.rN, k.cN);
  const h0 = hopTai(k.tn);
  const sx = (x - h0.x) / h0.w;
  const sy = (y - h0.y) / h0.h;
  if (sx < 0 || sx > 1 || sy < 0 || sy > 1) return { ok: false, loi: 'Tâm mặt nạ nằm ngoài hình video.' };
  // Vùng bám: theo cỡ mặt nạ (kẹp 8–40 % cạnh) quy về khung nguồn.
  const rw = Math.max(0.08, Math.min(0.4, so(o.rong, 0.14) / h0.w));
  const rh = Math.max(0.08, Math.min(0.4, so(o.cao, 0.14) / h0.h));
  const vung: [number, number, number, number] = [Math.max(0, sx - rw / 2), Math.max(0, sy - rh / 2), Math.min(1, rw), Math.min(1, rh)];
  if (k.c.b - k.tn < 0.2) return { ok: false, loi: 'Còn quá ít clip sau giây này để bám — đứng ở đầu khúc cần bám.' };
  const r = await theoDoiVung(k.tep, k.tn, k.c.b, 'bam', vung);
  if (!r.ok || !r.mau) return { ok: false, loi: r.loi ?? 'Không bám được.' };
  const khoa: Array<{ t: number; dx: number; dy: number }> = [];
  let mat = 0;
  for (let i = 0; i < r.mau.length; i += 1) {
    const m = r.mau[i];
    if (!m.r || (m.c ?? 1) < 0.3) { mat += 1; if (mat >= 8) break; continue; }
    mat = 0;
    if (i % 3 !== 0 && i !== r.mau.length - 1) continue;
    const h = hopTai(m.t);
    khoa.push({ t: Math.round(m.t * 1000) / 1000, dx: Math.round((h.x + (m.r[0] + m.r[2] / 2) * h.w - x) * 1e4) / 1e4, dy: Math.round((h.y + (m.r[1] + m.r[3] / 2) * h.h - y) * 1e4) / 1e4 });
  }
  if (khoa.length < 2) return { ok: false, loi: 'Vật mất dấu ngay từ đầu — đặt mặt nạ lên vùng rõ nét, tương phản hơn.' };
  // Khoá đầu = đúng vị trí người đặt (trừ độ lệch tâm vùng bám ban đầu).
  const g = khoa[0];
  return { ok: true, khoa: khoa.map((q) => ({ t: q.t, dx: Math.round((q.dx - g.dx) * 1e4) / 1e4, dy: Math.round((q.dy - g.dy) * 1e4) / 1e4 })) };
}
