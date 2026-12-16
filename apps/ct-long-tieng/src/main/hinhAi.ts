/**
 * K3 — AI hình ảnh chạy TRÊN MÁY, miễn phí (phần main; phần thuần ở `shared/hinhAi.ts` + `shared/netClip.ts`).
 *
 *  - BÁM THEO mặt / vật kèm co giãn + xoay (`bamTheo`): Apple Vision (`theoDoiVung`) ⇒ `vetThanhKhoa` ⇒ khoá của lớp.
 *    Mặt: `VNDetectFaceLandmarksRequest`, góc đo từ đường nối hai mắt, cỡ = khoảng cách hai mắt. Vật: `VNTrackObjectRequest`.
 *  - SIÊU NÉT ×2 + khử nhiễu bằng mô hình (`dungSieuNet`): Real-ESRGAN general x4v3 (BSD-3-Clause) chạy bằng PyTorch MPS
 *    trong môi trường Python của app; trọng số do trình quản lý model tải (`moHinh.ts`, id `real-esrgan-general-x4v3`).
 *    Kết quả là MỘT tệp dựng sẵn cạnh tư liệu (`<dữ liệu app>/tu-lieu/<sha1>.sieu-net.mov`, KHÔNG ghi vào thư viện): cùng trục
 *    thời gian với nguồn, hình ×2, tiếng chép nguyên; chỉ khung trong khúc clip dùng mới chạy qua mô hình (khung ngoài khúc
 *    phóng thường cho nhanh). Khung màu thật của xem trước và bản xuất đọc CHUNG tệp này ⇒ khớp nhau; chưa dựng thì cả hai
 *    đọc nguồn. Việc chạy nền, có tiến độ, huỷ được; dựng xong không bao giờ phải chạy lại (chỉ số `<khoá tệp>.sieu-net.json`).
 *  - Một khung mẫu trước / sau (`khungSieuNet`) để xem thử trước khi chạy cả clip.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { batDauClip, viTriTrongChuoi } from '../shared/chuoi';
import type { ViecAi } from '../shared/congCu';
import { chuanHoaDuAn, tiLeKhung, type Clip, type DuAn } from '../shared/duAn';
import { mucKhuCuaSieuNet, vetThanhKhoa, type KetQuaBamTheo, type KetQuaKhungSieuNet, type KetQuaSieuNet, type MauBam, type TinhTrangSieuNet } from '../shared/hinhAi';
import { hopVideoCuaClip } from '../shared/lenhMatNa';
import { locVaoNguon, sangRgb, sangYuv, THE_MAU_709 } from '../shared/mau709';
import { ID_SIEU_NET } from '../shared/moHinhK3';
import { daiDung, dungTai } from '../shared/toc';
import { daCai, datViec, hangNangChay, pyVenv } from './congCuAi';
import { chayFfmpeg, doTep, khoaTepCua, layFfmpeg } from './doVideo';
import { canMoHinh, LoiThieuMoHinh, tepMoHinh } from './moHinh';
import { theoDoiVung } from './tachNguoi';
import { tepVideoCua } from './thuVien';
import { thuMucTuLieu } from './tuLieu';

// ── Clip đang xét ──────────────────────────────────────────────────────────────

interface ClipXet { c: Clip; i: number; tn: number; dau: number; tep: string; rN: number; cN: number; R: number; hdr: 'hlg' | 'pq' | null; maTran?: '601' | '709'; thoiLuong: number; coAm: boolean }

async function clipTai(goc: string, mucId: string, d: DuAn, clipId: unknown, T: unknown): Promise<string | ClipXet> {
  let i = typeof clipId === 'string' && clipId ? d.chuoi.findIndex((c) => c.id === clipId) : -1;
  const dauDs = batDauClip(d.chuoi);
  let tn: number;
  if (i >= 0) {
    const Tc = typeof T === 'number' && Number.isFinite(T) ? Math.min(dauDs[i] + daiDung(d.chuoi[i]) - 1e-3, Math.max(dauDs[i], T)) : dauDs[i];
    tn = viTriTrongChuoi(d.chuoi, Tc)?.tn ?? d.chuoi[i].a;
  } else {
    if (typeof clipId === 'string' && clipId) return `Không có clip "${clipId}".`;
    const vt = viTriTrongChuoi(d.chuoi, typeof T === 'number' && Number.isFinite(T) ? T : 0);
    if (!vt) return 'Bản dựng trống.';
    i = vt.i; tn = vt.tn;
  }
  const c = d.chuoi[i];
  if (c.nguoc || c.dongBang) return 'Clip chạy ngược / đóng băng khung chưa dùng được với công cụ này.';
  const ban = c.nguon === '' && d.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi';
  const tep = await tepVideoCua(goc, c.nguon || mucId, ban) ?? await tepVideoCua(goc, c.nguon || mucId, ban === 'vi' ? 'viGoc' : 'vi');
  if (!tep) return 'Không tìm thấy video của clip.';
  const dt = await doTep(tep);
  const chinhTep = await tepVideoCua(goc, mucId, ban) ?? tep;
  const chinh = chinhTep === tep ? dt : await doTep(chinhTep);
  return {
    c, i, tn, dau: dauDs[i], tep, rN: dt.rong ?? 1920, cN: dt.cao ?? 1080, hdr: dt.hdr ?? null, maTran: dt.maTran, thoiLuong: dt.thoiLuong ?? c.b, coAm: dt.coAm !== false,
    R: tiLeKhung(d.xuat.khung, chinh.rong ?? 1920, chinh.cao ?? 1080),
  };
}

// ── Bám theo mặt / vật ─────────────────────────────────────────────────────────

/**
 * Bám một lớp theo MẶT hoặc VẬT trong video, kèm co giãn + xoay. Lớp GIỮ độ lệch ban đầu so với vật (mũi tên đặt cạnh mặt
 * vẫn ở cạnh mặt, to nhỏ / nghiêng theo mặt). `theo: 'mat'` chọn khuôn mặt gần lớp nhất ở giây bắt đầu của lớp.
 */
export async function bamTheo(goc: string, mucId: string, v: unknown, thamSo: unknown): Promise<KetQuaBamTheo> {
  const o = (typeof thamSo === 'object' && thamSo ? thamSo : {}) as Record<string, unknown>;
  const d = chuanHoaDuAn(v);
  const l = d.lop.find((x) => x.id === o.lop);
  if (!l) return { ok: false, loi: 'Không thấy lớp (cần lop = id lớp).' };
  const theo = o.theo === 'vat' ? 'vat' : 'mat';
  const k = await clipTai(goc, mucId, d, undefined, l.batDau);
  if (typeof k === 'string') return { ok: false, loi: k };
  const hopTai = (tn: number) => hopVideoCuaClip(d, k.c, tn, k.R, k.rN, k.cN);
  const h0 = hopTai(k.tn);
  // Vị trí lớp trong hình nguồn (0..1) ở giây bắt đầu.
  const sx = (l.x - h0.x) / h0.w;
  const sy = (l.y - h0.y) / h0.h;
  const cuoiDung = Math.min(l.ketThuc, k.dau + daiDung(k.c));
  const tnCuoi = Math.min(k.c.b, viTriTrongChuoi(d.chuoi, cuoiDung - 1e-3)?.tn ?? k.c.b);
  if (tnCuoi - k.tn < 0.2) return { ok: false, loi: 'Lớp quá ngắn để bám (hoặc nằm ở cuối clip).' };
  let vung: [number, number, number, number] | undefined;
  if (theo === 'vat') {
    if (sx < 0 || sx > 1 || sy < 0 || sy > 1) return { ok: false, loi: 'Điểm neo của lớp nằm ngoài hình video — đặt lớp LÊN vật cần bám.' };
    const canh = Math.min(k.rN, k.cN) * 0.14;
    vung = [Math.max(0, sx - canh / k.rN / 2), Math.max(0, sy - canh / k.cN / 2), Math.min(1, canh / k.rN), Math.min(1, canh / k.cN)];
  } else if (o.ganLop === true) {
    vung = [Math.min(1, Math.max(0, sx)) - 0.05, Math.min(1, Math.max(0, sy)) - 0.05, 0.1, 0.1];
  }
  const t0 = Date.now();
  const r = await theoDoiVung(k.tep, k.tn, tnCuoi, theo === 'mat' ? 'mat-ky' : 'bam', vung);
  if (!r.ok || !r.mau) return { ok: false, loi: r.loi ?? 'Không bám được.' };
  // Mẫu ⇒ khung ra (qua vùng cắt / reframe / zoom ở đúng giây nguồn), giây nguồn ⇒ giây dựng.
  const mau: MauBam[] = [];
  let mat = 0;
  let matLienTiep = 0;
  for (const m of r.mau) {
    if (!m.r || (m.c ?? 1) < 0.3) { mat += 1; matLienTiep += 1; if (theo === 'vat' && matLienTiep >= 8) break; continue; }
    matLienTiep = 0;
    const h = hopTai(m.t);
    const cx = h.x + (m.r[0] + m.r[2] / 2) * h.w;
    const cy = h.y + (m.r[1] + m.r[3] / 2) * h.h;
    // Cỡ: mặt = khoảng cách hai mắt (ổn định hơn khung mặt ~4 lần), vật = căn diện tích khung bám; đều nhân theo độ phóng của khung ra.
    const s = (theo === 'mat' ? (m.d ?? Math.sqrt(m.r[2] * m.r[3])) : Math.sqrt(m.r[2] * m.r[3])) * h.w;
    mau.push({ t: k.dau + dungTai(k.c, m.t), x: cx, y: cy, s, ...(theo === 'mat' ? { g: ((m.g ?? 0) * 180) / Math.PI } : {}) });
  }
  if (mau.length < 2) return { ok: false, loi: theo === 'mat' ? 'Không thấy khuôn mặt nào trong khúc này — dùng theo: "vat" và đặt lớp lên vật.' : 'Vật mất dấu ngay từ đầu — đặt lớp lên vật rõ nét, tương phản hơn.' };
  const so = (x: unknown, md: number) => (typeof x === 'number' && Number.isFinite(x) ? x : md);
  const kq = vetThanhKhoa(mau, {
    // Bám vật: lớp vốn nằm trên vật ⇒ neo đúng tâm vùng bám; bám mặt: giữ độ lệch lớp ↔ mặt.
    x0: l.x, y0: l.y, tiLeKhung: k.R, coGian: o.coGian !== false, xoay: theo === 'mat' && o.xoay !== false, xoayLop: l.xoay, muot: so(o.muot, 0.5),
  });
  if (kq.khoa.length < 2) return { ok: false, loi: 'Không dựng được vệt bám.' };
  const fps = 15;
  return { ok: true, khoa: kq.khoa, do: { theo, soMau: r.mau.length, mat, rungTruoc: Math.round(kq.rungTruoc * 100) / 100, rungSau: Math.round(kq.rungSau * 100) / 100, fps, giay: Math.round((Date.now() - t0) / 100) / 10 } };
}

// ── Siêu nét (Real-ESRGAN) ─────────────────────────────────────────────────────

/** Mô hình SRVGGNetCompact (kiến trúc của realesr-general-x4v3) viết gọn tại chỗ ⇒ chỉ cần torch + numpy, không cần basicsr. */
const KICH_BAN = String.raw`
import sys, os, json, time
os.environ.setdefault('PYTORCH_ENABLE_MPS_FALLBACK', '1')
import numpy as np
import torch, torch.nn as nn, torch.nn.functional as F

class SRVGG(nn.Module):
    def __init__(s, nf=64, nc=32, up=4):
        super().__init__(); s.up = up
        b = [nn.Conv2d(3, nf, 3, 1, 1), nn.PReLU(nf)]
        for _ in range(nc): b += [nn.Conv2d(nf, nf, 3, 1, 1), nn.PReLU(nf)]
        b.append(nn.Conv2d(nf, 3 * up * up, 3, 1, 1)); s.body = nn.ModuleList(b); s.ps = nn.PixelShuffle(up)
    def forward(s, x):
        o = x
        for m in s.body: o = m(o)
        return s.ps(o) + F.interpolate(x, scale_factor=s.up, mode='nearest')

a = json.loads(sys.argv[1])
dev = a.get('thietBi') or ('mps' if torch.backends.mps.is_available() else ('cuda' if torch.cuda.is_available() else 'cpu'))
W, H, n, i0, i1, dn = a['w'], a['h'], a['n'], a['i0'], a['i1'], float(a['dn'])
# Trộn trọng số bản khử nhiễu mạnh (general) với bản giữ hạt (wdn) theo dn — đúng cách tham số -dn của Real-ESRGAN.
p1 = torch.load(a['ckpt'], map_location='cpu', weights_only=True)['params']
p2 = torch.load(a['ckptWdn'], map_location='cpu', weights_only=True)['params']
m = SRVGG(); m.load_state_dict({k: dn * p1[k] + (1 - dn) * p2[k] for k in p1}, strict=True); m.eval().to(dev)
vao, ra = sys.stdin.buffer, sys.stdout.buffer
co = W * H * 3
da = 0; t_mh = 0.0; so_mh = 0
def doc():
    b = bytearray()
    while len(b) < co:
        c = vao.read(co - len(b))
        if not c: return None
        b += c
    return b
print('SAN ' + dev, file=sys.stderr, flush=True)
with torch.inference_mode():
    while True:
        b = doc()
        if b is None: break
        x = torch.frombuffer(b, dtype=torch.uint8).reshape(H, W, 3).to(dev).permute(2, 0, 1)[None].float().div(255)
        if i0 <= da < i1:
            t = time.time()
            y = F.avg_pool2d(m(x), 2).clamp(0, 1)
            o = (y[0].permute(1, 2, 0) * 255).round().to(torch.uint8).cpu().numpy()
            t_mh += time.time() - t; so_mh += 1
        else:
            y = F.interpolate(x, scale_factor=2, mode='bicubic', align_corners=False).clamp(0, 1)
            o = (y[0].permute(1, 2, 0) * 255).round().to(torch.uint8).cpu().numpy()
        ra.write(o.tobytes())
        da += 1
        if so_mh and (i0 <= da - 1 < i1): print('KHUNG %d %d %d' % (so_mh, i1 - i0, da), file=sys.stderr, flush=True)
        elif da % 60 == 0: print('QUA %d %d' % (da, n), file=sys.stderr, flush=True)
ra.flush()
print('XONG ' + json.dumps({'khung': da, 'khungMoHinh': so_mh, 'giayMoiKhung': round(t_mh / max(1, so_mh), 4), 'thietBi': dev}), file=sys.stderr, flush=True)
`;

interface MucChiSo { a: number; b: number; dn: number; tep: string; rong: number; cao: number; taoLuc: string; do?: KetQuaSieuNet['do'] }
const tepChiSo = (khoa: string) => path.join(thuMucTuLieu(), `${khoa}.sieu-net.json`);
async function docChiSo(khoa: string): Promise<MucChiSo[]> {
  try { const v = JSON.parse(await fsp.readFile(tepChiSo(khoa), 'utf8')) as unknown; return Array.isArray(v) ? (v as MucChiSo[]) : []; } catch { return []; }
}

/**
 * Tệp siêu nét ĐÃ dựng phủ được khúc [a, b] của clip với đúng mức khử nhiễu (null = chưa có ⇒ bản xuất + xem trước đọc nguồn).
 */
export async function tepSieuNetCua(tepNguon: string, c: Pick<Clip, 'a' | 'b' | 'net'>): Promise<{ tep: string; rong: number; cao: number } | null> {
  if (!c.net?.sieuNet) return null;
  const st = await fsp.stat(tepNguon).catch(() => null);
  if (!st) return null;
  const dn = mucKhuCuaSieuNet(c.net);
  for (const m of await docChiSo(khoaTepCua(tepNguon, st))) {
    if (m.dn !== dn || m.a > c.a + 0.05 || m.b < c.b - 0.05) continue;
    const p = path.join(thuMucTuLieu(), m.tep);
    if (fs.existsSync(p)) return { tep: p, rong: m.rong, cao: m.cao };
  }
  return null;
}

/** Cỡ khung THẬT ffmpeg đưa ra (sau khi tự xoay theo siêu dữ liệu) + fps của luồng hình. */
async function docCoKhung(tep: string): Promise<{ w: number; h: number; fps: string } | null> {
  const r = await chayFfmpeg(['-hide_banner', '-nostdin', '-i', tep, '-map', '0:v:0', '-frames:v', '1', '-f', 'null', '-'], 30_000);
  const vao = r.loi.split('\n').find((x) => /Stream #0.*Video:/.test(x)) ?? '';
  const ra = r.loi.slice(r.loi.indexOf('Output #0')).split('\n').find((x) => /Stream #0.*Video:/.test(x)) ?? '';
  const k = /\b(\d{2,5})x(\d{2,5})\b/.exec(ra);
  const fps = /(\d+(?:\.\d+)?) fps/.exec(vao)?.[1] ?? /(\d+(?:\.\d+)?) tbr/.exec(vao)?.[1] ?? '30';
  if (!k) return null;
  const f = Number(fps);
  return { w: Number(k[1]), h: Number(k[2]), fps: f > 0 && f <= 120 ? fps : '30' };
}

async function sanSang(): Promise<KetQuaSieuNet | { ckpt: string; ckptWdn: string }> {
  if (!(await daCai('sieu-net')) && !(await daCai('roto'))) return { ok: false, loi: 'Chưa cài thư viện chạy mô hình siêu nét (PyTorch, ~0,4 GB) — bấm Cài ở bảng Hình ảnh AI.', thieuGoi: 'sieu-net' };
  try { await canMoHinh(ID_SIEU_NET); } catch (e) {
    if (e instanceof LoiThieuMoHinh) return { ok: false, loi: e.message, thieuMoHinh: e.ids };
    return { ok: false, loi: (e as Error).message };
  }
  return { ckpt: tepMoHinh(ID_SIEU_NET, 'realesr-general-x4v3.pth'), ckptWdn: tepMoHinh(ID_SIEU_NET, 'realesr-general-wdn-x4v3.pth') };
}

const TOI_DA_NGUON = 20 * 60;
const TOI_DA_KHUC = 5 * 60;
const dangChay = new Map<string, { huy: boolean; proc: ChildProcess[] }>();
const dangDung = new Map<string, Promise<KetQuaSieuNet>>();

/** Huỷ việc siêu nét đang chạy (id việc = `sieu-net-<khoá>`; bỏ trống = mọi việc). */
export function huySieuNet(id: unknown): { ok: boolean } {
  let co = false;
  for (const [k, v] of dangChay) {
    if (typeof id === 'string' && id && id !== `sieu-net-${k}`) continue;
    v.huy = true;
    for (const p of v.proc) { try { p.kill('SIGKILL'); } catch { /* đã thoát */ } }
    co = true;
  }
  return { ok: co };
}

/**
 * Dựng (nếu chưa có) tệp siêu nét ×2 cho clip (id, hoặc clip ở giây dựng t). Chạy nền qua hàng việc nặng chung; tiến độ ở
 * danh sách việc AI (`loai: 'sieu-net'`). Đã có tệp phủ khúc của clip ⇒ trả ngay `daCo`.
 */
export async function dungSieuNet(goc: string, mucId: string, v: unknown, thamSo: unknown): Promise<KetQuaSieuNet> {
  const o = (typeof thamSo === 'object' && thamSo ? thamSo : {}) as Record<string, unknown>;
  const d = chuanHoaDuAn(v);
  const k = await clipTai(goc, mucId, d, o.clip, o.t);
  if (typeof k === 'string') return { ok: false, loi: k };
  const c = { ...k.c, net: { ...(k.c.net ?? {}), sieuNet: true as const } };
  const co = await tepSieuNetCua(k.tep, c);
  if (co) return { ok: true, daCo: true };
  if (Math.min(k.rN, k.cN) > 1080) return { ok: false, loi: `Nguồn đã ${k.rN}×${k.cN} — lớn hơn khung xuất 1080p, siêu nét không thêm được gì. Dùng lamNet / khuNhieu.` };
  if (k.thoiLuong > TOI_DA_NGUON) return { ok: false, loi: 'Tệp nguồn dài hơn 20 phút — cắt bớt nguồn (hoặc dùng lamNet) rồi thử lại.' };
  if (c.b - c.a > TOI_DA_KHUC) return { ok: false, loi: 'Clip dài hơn 5 phút — tách clip rồi siêu nét từng khúc.' };
  const ss = await sanSang();
  if ('ok' in ss) return ss;
  const st = await fsp.stat(k.tep);
  const khoaNguon = khoaTepCua(k.tep, st);
  const dn = mucKhuCuaSieuNet(c.net);
  const a = Math.round(c.a * 1000) / 1000;
  const b = Math.round(c.b * 1000) / 1000;
  const kh = crypto.createHash('sha1').update(`${khoaNguon}\u0000${a}\u0000${b}\u0000${dn}\u0000snv1`).digest('hex');
  const cu = dangDung.get(kh);
  if (cu) return cu;
  const viec = (async (): Promise<KetQuaSieuNet> => {
    const vz: ViecAi = { id: `sieu-net-${kh}`, loai: 'sieu-net', ten: 'Siêu nét video (Real-ESRGAN)', phanTram: 0, giai: 'cho', mucId, khoa: khoaNguon };
    datViec(vz);
    const dk = { huy: false, proc: [] as ChildProcess[] };
    dangChay.set(kh, dk);
    const tam = await fsp.mkdtemp(path.join(os.tmpdir(), 'ctlt-sieu-net-'));
    const ten = `${kh}.sieu-net.mov`;
    const dich = path.join(thuMucTuLieu(), ten);
    const raTam = `${dich}.tam.mov`;
    const t0 = Date.now();
    try {
      return await hangNangChay(async (): Promise<KetQuaSieuNet> => {
        if (dk.huy) throw new Error('Đã huỷ.');
        const ff = await layFfmpeg();
        if (!ff) throw new Error('Không có ffmpeg.');
        const kc = await docCoKhung(k.tep);
        if (!kc) throw new Error('Không đọc được cỡ khung của video.');
        const fps = Number(kc.fps);
        const n = Math.max(1, Math.round(k.thoiLuong * fps));
        const i0 = Math.max(0, Math.floor((a - 0.1) * fps));
        const i1 = Math.min(n + 2, Math.ceil((b + 0.1) * fps));
        await fsp.mkdir(thuMucTuLieu(), { recursive: true });
        const kb = path.join(tam, 'sieu_net.py');
        await fsp.writeFile(kb, KICH_BAN);
        datViec({ ...vz, giai: 'chay', phanTram: 1, chiTiet: 'Nạp mô hình…' });
        const coso = ['-hide_banner', '-nostdin', '-v', 'error'];
        const giaiMa = spawn(ff, [...coso, '-i', k.tep, '-map', '0:v:0', '-vf', `${locVaoNguon(k) ? `${locVaoNguon(k)},` : ''}fps=${kc.fps},${sangRgb('rgb24')}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { stdio: ['ignore', 'pipe', 'pipe'] });
        const py = spawn(pyVenv(), [kb, JSON.stringify({ ...ss, w: kc.w, h: kc.h, n, i0, i1, dn, ...(process.env.CTLT_SIEU_NET_THIET_BI ? { thietBi: process.env.CTLT_SIEU_NET_THIET_BI } : {}) })], { stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, PYTORCH_ENABLE_MPS_FALLBACK: '1' } });
        // Tiếng chép nguyên từ nguồn (mov nhận cả AAC lẫn PCM) ⇒ clip đổi sang tệp này không mất / lệch tiếng.
        const maHoa = spawn(ff, [...coso, '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${kc.w * 2}x${kc.h * 2}`, '-r', kc.fps, '-i', '-', '-i', k.tep,
          '-map', '0:v:0', ...(k.coAm ? ['-map', '1:a:0', '-c:a', 'copy'] : []), '-vf', sangYuv(), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', ...THE_MAU_709,
          '-movflags', '+faststart', raTam], { stdio: ['pipe', 'ignore', 'pipe'] });
        dk.proc.push(giaiMa, py, maHoa);
        giaiMa.stdout.pipe(py.stdin);
        py.stdout.pipe(maHoa.stdin);
        py.stdin.on('error', () => undefined);
        maHoa.stdin.on('error', () => undefined);
        let loi = '';
        for (const p of [giaiMa, maHoa]) p.stderr?.on('data', (x: Buffer) => { loi = (loi + x.toString()).slice(-2000); });
        let xong: Record<string, unknown> | null = null;
        let du = '';
        let loiPy = '';
        py.stderr.on('data', (bf: Buffer) => {
          du += bf.toString();
          const dong = du.split('\n');
          du = dong.pop() ?? '';
          for (const x of dong) {
            const m = /^KHUNG (\d+) (\d+) (\d+)/.exec(x);
            const q = /^QUA (\d+) (\d+)/.exec(x);
            if (m) {
              const lam = Number(m[1]);
              const giay = (Date.now() - t0) / 1000;
              datViec({ ...vz, giai: 'chay', phanTram: Math.min(99, 2 + (Number(m[3]) / n) * 97), chiTiet: `Siêu nét khung ${lam} / ${m[2]} · còn ~${Math.max(1, Math.round(((Number(m[2]) - lam) * giay) / Math.max(1, lam) / 6) / 10)} phút` });
            } else if (q) datViec({ ...vz, giai: 'chay', phanTram: Math.min(99, 2 + (Number(q[1]) / n) * 97), chiTiet: 'Chép phần ngoài khúc clip…' });
            else if (x.startsWith('XONG ')) { try { xong = JSON.parse(x.slice(5)) as Record<string, unknown>; } catch { /* dòng hỏng */ } }
            else if (x.trim() && !x.startsWith('SAN ')) loiPy = (loiPy + x + '\n').slice(-2000);
          }
        });
        const cho = (p: ChildProcess) => new Promise<number | null>((res) => { p.on('close', (m) => res(m)); p.on('error', () => res(-1)); });
        const [m1, m2, m3] = await Promise.all([cho(giaiMa), cho(py), cho(maHoa)]);
        if (dk.huy) throw new Error('Đã huỷ.');
        if (m2 !== 0 || !xong) throw new Error(`Mô hình siêu nét lỗi (mã ${m2}): ${loiPy.trim().split('\n').filter((x) => !/Warning|warn\(/.test(x)).slice(-2).join(' | ').slice(-400)}`);
        if (m1 !== 0 || m3 !== 0 || !fs.existsSync(raTam)) throw new Error(`ffmpeg lỗi khi dựng tệp siêu nét: ${loi.trim().split('\n').slice(-2).join(' | ') || `mã ${m1}/${m3}`}`);
        await fsp.rename(raTam, dich);
        const kq = xong as Record<string, unknown>;
        const doDuoc = {
          khung: Number(kq.khung), khungMoHinh: Number(kq.khungMoHinh), giayMoiKhung: Number(kq.giayMoiKhung), giayTong: Math.round((Date.now() - t0) / 100) / 10,
          thietBi: String(kq.thietBi), vao: [kc.w, kc.h] as [number, number], ra: [kc.w * 2, kc.h * 2] as [number, number], byte: (await fsp.stat(dich)).size,
        };
        const cs = (await docChiSo(khoaNguon)).filter((m) => m.tep !== ten);
        cs.push({ a, b, dn, tep: ten, rong: kc.w * 2, cao: kc.h * 2, taoLuc: new Date().toISOString(), do: doDuoc });
        await fsp.writeFile(tepChiSo(khoaNguon), JSON.stringify(cs, null, 1), 'utf8');
        datViec({ ...vz, giai: 'xong', phanTram: 100, chiTiet: `Xong ${doDuoc.khungMoHinh} khung · ${doDuoc.giayMoiKhung.toFixed(2)} s/khung (${doDuoc.thietBi}) · ${kc.w}×${kc.h} ⇒ ${kc.w * 2}×${kc.h * 2}.` });
        return { ok: true, do: doDuoc };
      });
    } catch (e) {
      const loi = (e as Error).message;
      datViec({ ...vz, giai: 'loi', loi });
      return { ok: false, loi };
    } finally {
      dangChay.delete(kh);
      await fsp.rm(raTam, { force: true }).catch(() => undefined);
      await fsp.rm(tam, { recursive: true, force: true }).catch(() => undefined);
    }
  })().finally(() => dangDung.delete(kh));
  dangDung.set(kh, viec);
  return viec;
}

/** Xoá các tệp siêu nét của nguồn clip (giải phóng đĩa). */
export async function xoaSieuNet(goc: string, mucId: string, v: unknown, thamSo: unknown): Promise<{ ok: boolean; soTep: number; byte: number }> {
  const o = (typeof thamSo === 'object' && thamSo ? thamSo : {}) as Record<string, unknown>;
  const k = await clipTai(goc, mucId, chuanHoaDuAn(v), o.clip, o.t);
  if (typeof k === 'string') return { ok: false, soTep: 0, byte: 0 };
  const khoa = khoaTepCua(k.tep, await fsp.stat(k.tep));
  let byte = 0;
  const ds = await docChiSo(khoa);
  for (const m of ds) {
    const p = path.join(thuMucTuLieu(), path.basename(m.tep));
    byte += (await fsp.stat(p).catch(() => null))?.size ?? 0;
    await fsp.rm(p, { force: true });
  }
  await fsp.rm(tepChiSo(khoa), { force: true });
  return { ok: true, soTep: ds.length, byte };
}

/**
 * MỘT khung mẫu trước / sau của siêu nét ở giây dựng t (ảnh JPEG cắt giữa ~960 px) — để xem thử trước khi chạy cả clip.
 */
export async function khungSieuNet(goc: string, mucId: string, v: unknown, thamSo: unknown): Promise<KetQuaKhungSieuNet> {
  const o = (typeof thamSo === 'object' && thamSo ? thamSo : {}) as Record<string, unknown>;
  const d = chuanHoaDuAn(v);
  const k = await clipTai(goc, mucId, d, o.clip, o.t);
  if (typeof k === 'string') return { ok: false, loi: k };
  const ss = await sanSang();
  if ('ok' in ss) return ss;
  const kc = await docCoKhung(k.tep);
  if (!kc) return { ok: false, loi: 'Không đọc được cỡ khung của video.' };
  const ff = await layFfmpeg();
  if (!ff) return { ok: false, loi: 'Không có ffmpeg.' };
  const tam = await fsp.mkdtemp(path.join(os.tmpdir(), 'ctlt-sieu-net-'));
  try {
    const tho = path.join(tam, 'vao.rgb');
    const r1 = await chayFfmpeg(['-hide_banner', '-nostdin', '-y', '-v', 'error', '-ss', String(Math.max(0, k.tn)), '-i', k.tep, '-map', '0:v:0', '-frames:v', '1', '-vf', `${locVaoNguon(k) ? `${locVaoNguon(k)},` : ''}${sangRgb('rgb24')}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', tho], 30_000);
    if (r1.ma !== 0 || !fs.existsSync(tho)) return { ok: false, loi: 'Không trích được khung.' };
    const kb = path.join(tam, 'sieu_net.py');
    await fsp.writeFile(kb, KICH_BAN);
    const t0 = Date.now();
    const ra = path.join(tam, 'ra.rgb');
    const dn = mucKhuCuaSieuNet({ ...(k.c.net ?? {}), ...(typeof o.khuNhieu === 'number' ? { khuNhieu: o.khuNhieu } : {}) });
    const ma = await hangNangChay(() => new Promise<number | null>((res) => {
      const py = spawn(pyVenv(), [kb, JSON.stringify({ ...ss, w: kc.w, h: kc.h, n: 1, i0: 0, i1: 1, dn })], { stdio: ['pipe', 'pipe', 'ignore'], env: { ...process.env, PYTORCH_ENABLE_MPS_FALLBACK: '1' } });
      py.stdout.pipe(fs.createWriteStream(ra));
      py.stdin.on('error', () => undefined);
      fs.createReadStream(tho).pipe(py.stdin);
      py.on('close', (m) => res(m));
      py.on('error', () => res(-1));
    }));
    if (ma !== 0) return { ok: false, loi: 'Mô hình siêu nét không chạy được.' };
    const giay = Math.round((Date.now() - t0) / 100) / 10;
    // Cắt giữa một nửa khung, cả hai ảnh cùng cỡ (bản "trước" phóng bicubic ×2 — đúng thứ bản xuất làm khi không siêu nét).
    const W2 = kc.w * 2;
    const H2 = kc.h * 2;
    const cw = Math.floor(W2 / 4) * 2;
    const ch = Math.floor(H2 / 4) * 2;
    const cat = `crop=${cw}:${ch}:${Math.floor((W2 - cw) / 2)}:${Math.floor((H2 - ch) / 2)}`;
    const anh = async (args: string[], ten: string) => {
      const p = path.join(tam, ten);
      const r = await chayFfmpeg(['-hide_banner', '-nostdin', '-y', '-v', 'error', ...args, '-frames:v', '1', '-q:v', '2', p], 30_000);
      return r.ma === 0 ? `data:image/jpeg;base64,${(await fsp.readFile(p)).toString('base64')}` : null;
    };
    const truoc = await anh(['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${kc.w}x${kc.h}`, '-i', tho, '-vf', `scale=${W2}:${H2}:flags=bicubic,${cat}`], 'truoc.jpg');
    const sau = await anh(['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W2}x${H2}`, '-i', ra, '-vf', cat], 'sau.jpg');
    if (!truoc || !sau) return { ok: false, loi: 'Không ghi được ảnh mẫu.' };
    return { ok: true, truoc, sau, giay, co: [W2, H2] };
  } finally {
    await fsp.rm(tam, { recursive: true, force: true }).catch(() => undefined);
  }
}

/** Tình trạng siêu nét của từng clip có `net.sieuNet` (để bảng + Trợ lý biết bản xuất sẽ đọc tệp nào). */
export async function trangThaiSieuNet(goc: string, mucId: string, v: unknown): Promise<TinhTrangSieuNet[]> {
  const d = chuanHoaDuAn(v);
  const ra: TinhTrangSieuNet[] = [];
  for (const c of d.chuoi) {
    if (!c.net?.sieuNet) continue;
    const k = await clipTai(goc, mucId, d, c.id, undefined);
    const co = typeof k === 'string' ? null : await tepSieuNetCua(k.tep, c);
    ra.push({ clip: c.id, daCo: !!co, ...(co ? { rong: co.rong, cao: co.cao } : {}) });
  }
  return ra;
}

/** Một cửa cho cầu `window.ctlt.hinhAi` (xem `ViecHinhAi` ở shared/hinhAi.ts). */
export async function hinhAiIpc(goc: string, mucId: string, v: unknown, viec: unknown, thamSo: unknown): Promise<unknown> {
  switch (viec) {
    case 'bam-theo': return bamTheo(goc, mucId, v, thamSo);
    case 'sieu-net': return dungSieuNet(goc, mucId, v, thamSo);
    case 'khung-sieu-net': return khungSieuNet(goc, mucId, v, thamSo);
    case 'huy-sieu-net': return huySieuNet((thamSo as { id?: unknown } | null)?.id);
    case 'xoa-sieu-net': return xoaSieuNet(goc, mucId, v, thamSo);
    case 'trang-thai': return trangThaiSieuNet(goc, mucId, v);
    default: return { ok: false, loi: 'Việc không hợp lệ.' };
  }
}
