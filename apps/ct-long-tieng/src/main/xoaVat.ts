/**
 * XOÁ VẬT & TÁI TẠO NỀN (main) + dò chỗ đổi cảnh của một clip (cảnh báo phạm vi mặt nạ).
 *
 * Chạy hoàn toàn trên máy bằng ffmpeg đi kèm app + mã JS (`shared/taiTaoNen.ts`, `xoaVatLoi.ts`) — KHÔNG tải model, không
 * gửi video đi đâu. Kết quả: `<mục>/xoa/<id>/00000.png…` (miếng vá RGBA cỡ cố định) + `meta.json` (vị trí từng miếng,
 * số đo). Renderer đọc miếng qua IPC (`xoaVatKhung`) để vẽ ở khung xem lẫn chuỗi PNG của bản xuất (cùng một hàm vẽ).
 *
 * Không có OpenCV: không môi trường Python nào app khoá (`resources/python-khoa/*.txt`) kéo opencv; LaMa / ProPainter
 * cần model + PyTorch ⇒ chỉ nằm trong kế hoạch, chờ người dùng cho phép tải.
 */
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { chuanHoaDuAn, type DuAn } from '../shared/duAn';
import { hopVideoCuaClip, vanTayXoa } from '../shared/lenhMatNa';
import { daGiacMatNa, tenKhungRoto, type KetXoa } from '../shared/matNaClip';
import { matLapTai, type HinhVungXoa } from '../shared/taiTaoNen';
import type { ViecAi } from '../shared/congCu';
import { datViec, hangNangChay } from './congCuAi';
import { layFfmpeg } from './doVideo';
import { theoMuc } from './huyTheoMuc';
import { clipTai } from './roto';
import { duongDanMuc } from './thuVien';
import { taoMiengVa } from './xoaVatLoi';

const TOI_DA_GIAY = 60;
const laIdXoa = (v: unknown): v is string => typeof v === 'string' && /^x[a-f0-9]{8}$/.test(v);
const thuMucXoa = (goc: string, mucId: string, id: string): string | null => {
  const m = duongDanMuc(goc, mucId);
  return m && laIdXoa(id) ? path.join(m, 'xoa', id) : null;
};

/** Số khung / giây của tệp (đọc dòng "Video: … 29.97 fps" của ffmpeg -i). */
export async function fpsTep(ff: string, tep: string): Promise<number> {
  const e = await new Promise<string>((res) => {
    const p = spawn(ff, ['-hide_banner', '-nostdin', '-i', tep], { stdio: ['ignore', 'ignore', 'pipe'] });
    let s = '';
    p.stderr.on('data', (c: Buffer) => { s += c.toString(); });
    p.on('close', () => res(s));
    p.on('error', () => res(''));
  });
  const m = /Video:[^\n]*?(\d+(?:\.\d+)?) fps/.exec(e) ?? /Video:[^\n]*?(\d+(?:\.\d+)?) tbr/.exec(e);
  const f = m ? Number(m[1]) : 30;
  return Number.isFinite(f) && f > 1 ? f : 30;
}

export interface KetQuaXoaVat {
  ok: boolean; loi?: string; ket?: KetXoa;
  do?: { soKhung: number; fps: number; giay: number; thoiGian: number; khongGian: number; soCanh: number; dichLonNhat: number; canhBao: string[] };
}

/** Những thứ của clip làm miếng vá (lấy từ video gốc) lệch với hình đang xuất — báo, không chặn. */
function canhBaoClip(c: DuAn['chuoi'][number]): string[] {
  const ra: string[] = [];
  if (c.chuyenDong) ra.push('Clip có Ken Burns (zoom / lia): miếng vá đặt theo khung gốc, có thể lệch khi hình đang zoom.');
  if (c.onDinh) ra.push('Clip bật chống rung: khung bị dời khi xuất ⇒ miếng vá có thể lệch vài px.');
  if (c.mauLop?.length || c.net) ra.push('Clip có chỉnh màu riêng / làm nét: phần tái tạo lấy màu từ video gốc, có thể lệch màu.');
  if (c.xoaPhong) ra.push('Clip bật xoá phông: phần tái tạo nằm dưới lớp xoá phông.');
  return ra;
}

export async function xoaVatChay(goc: string, mucId: string, v: unknown, thamSo: unknown): Promise<KetQuaXoaVat> {
  const o = (typeof thamSo === 'object' && thamSo ? thamSo : {}) as Record<string, unknown>;
  const d = chuanHoaDuAn(v);
  const k = await clipTai(goc, mucId, d, o.clip, undefined);
  if (typeof k === 'string') return { ok: false, loi: k };
  const c = k.c;
  const vung = (c.vungMatNa ?? []).find((x) => x.id === o.vung);
  if (!vung) return { ok: false, loi: `Clip không có vùng "${String(o.vung)}".` };
  if (vung.hieuUng.kieu !== 'xoa') return { ok: false, loi: 'Vùng này thuộc nhóm Che / làm mờ — đổi sang "Xoá & tái tạo nền" trước.' };
  if (c.nguoc || c.dongBang) return { ok: false, loi: 'Clip chạy ngược / đóng băng: chưa hỗ trợ xoá vật (miếng vá đi theo giây nguồn xuôi).' };
  if (vung.matNa.some((m) => m.kieu === 'roto')) return { ok: false, loi: 'Hình Roto AI chưa dùng được cho xoá vật — vẽ chữ nhật / elip / đường rồi bấm "Bám theo vật".' };
  if (vung.matNa.some((m) => m.dao)) return { ok: false, loi: 'Không xoá được vùng "đảo" (phần NGOÀI hình) — tắt Đảo.' };
  const a0 = Math.max(c.a, vung.vao ?? c.a);
  const b0 = Math.min(c.b, vung.ra ?? c.b);
  if (b0 - a0 < 0.05) return { ok: false, loi: 'Khoảng vào / ra của vùng quá ngắn hoặc nằm ngoài clip.' };
  if (b0 - a0 > TOI_DA_GIAY) return { ok: false, loi: `Khoảng xoá dài ${Math.round(b0 - a0)} s — tối đa ${TOI_DA_GIAY} s một lượt: đặt điểm vào / ra của vùng gọn lại.` };
  const ff = await layFfmpeg();
  if (!ff) return { ok: false, loi: 'Không có ffmpeg.' };
  const F = Math.min(60, Math.round((await fpsTep(ff, k.tep)) * 1000) / 1000);
  const N = Math.max(1, Math.round((b0 - a0) * F));
  const s = Math.min(k.rN, k.cN) / 1080;
  const noAnToan = Math.round(2 + 2 * s);
  const vien = Math.max(2, Math.round(Math.max(...vung.matNa.map((m) => m.mem)) * s));
  const Wr = k.R * 1000;
  const matTai = (i: number) => {
    const tn = a0 + i / F;
    const hop = hopVideoCuaClip(d, c, tn, k.R, k.rN, k.cN);
    const hinh: HinhVungXoa[] = vung.matNa.map((m) => {
      const dg = daGiacMatNa(m, tn, Wr, 1000);
      return { phep: m.phep, no: m.no * s, daGiac: dg ? dg.map(([x, y]) => [x / Wr, y / 1000] as [number, number]) : null };
    });
    return matLapTai(hinh, hop, k.rN, k.cN, noAnToan);
  };
  const id = `x${crypto.randomBytes(4).toString('hex')}`;
  const ra = thuMucXoa(goc, mucId, id);
  if (!ra) return { ok: false, loi: 'Không tìm thấy mục thư viện.' };
  const viec: ViecAi = { id: `xoa-${id}`, loai: 'xoa-vat', ten: 'Xoá & tái tạo nền', phanTram: 0, giai: 'cho', mucId };
  datViec(viec);
  const tam = await fsp.mkdtemp(path.join(os.tmpdir(), 'ctlt-xoa-'));
  try {
    return await hangNangChay(async (): Promise<KetQuaXoaVat> => {
      datViec({ ...viec, giai: 'chay', phanTram: 2, chiTiet: 'Dựng vùng xoá…' });
      const raTam = path.join(tam, 'ra');
      await fsp.mkdir(raTam);
      const kq = await taoMiengVa({
        ff, tep: k.tep, a: a0, F, N, rN: k.rN, cN: k.cN, matTai, vien, chiKhongGian: vung.hieuUng.kieu === 'xoa' && vung.hieuUng.cach === 'khong-gian', ra: raTam,
        bao: (chiTiet, phanTram) => datViec({ ...viec, giai: 'chay', phanTram, chiTiet }),
        boc: (p) => theoMuc(p),
      });
      const tg = kq.thoiGian + kq.khongGian > 0 ? kq.thoiGian / (kq.thoiGian + kq.khongGian) : 0;
      const ket: KetXoa = { id, a: Math.round(a0 * 1000) / 1000, fps: F, n: kq.n, rN: k.rN, cN: k.cN, pw: kq.pw, ph: kq.ph, van: vanTayXoa(d, c, vung), thoiGian: Math.round(tg * 1000) / 1000 };
      const canhBao = canhBaoClip(c);
      await fsp.mkdir(path.dirname(ra), { recursive: true });
      await fsp.rename(raTam, ra).catch(async () => { await fsp.cp(raTam, ra, { recursive: true }); });
      const doDuoc = { soKhung: kq.n, fps: F, giay: kq.giay, thoiGian: kq.thoiGian, khongGian: kq.khongGian, soCanh: kq.soCanh, dichLonNhat: kq.dichLonNhat, canhBao };
      await fsp.writeFile(path.join(ra, 'meta.json'), JSON.stringify({ ...ket, viTri: kq.viTri, cach: vung.hieuUng.kieu === 'xoa' ? vung.hieuUng.cach : 'tu-dong', K: kq.K, do: doDuoc, clip: c.id, vung: vung.id, taoLuc: new Date().toISOString() }), 'utf8');
      datViec({ ...viec, giai: 'xong', phanTram: 100, chiTiet: `Xong ${kq.n} khung · ${Math.round(tg * 100)}% lấy từ khung khác · ${kq.giay}s.` });
      return { ok: true, ket, do: doDuoc };
    });
  } catch (e) {
    datViec({ ...viec, giai: 'loi', loi: (e as Error).message });
    return { ok: false, loi: (e as Error).message };
  } finally {
    await fsp.rm(tam, { recursive: true, force: true }).catch(() => undefined);
  }
}

const boDemViTri = new Map<string, Array<[number, number]>>();

/** Đọc `so` miếng vá từ khung `tu` kèm vị trí (px nguồn). Khung thiếu ⇒ png rỗng. */
export async function xoaVatKhung(goc: string, mucId: string, id: unknown, tu: unknown, so: unknown): Promise<Array<{ png: Uint8Array; x: number; y: number }>> {
  const thuMuc = typeof id === 'string' ? thuMucXoa(goc, mucId, id) : null;
  if (!thuMuc || typeof tu !== 'number' || !Number.isInteger(tu) || tu < 0) return [];
  let vt = boDemViTri.get(thuMuc);
  if (!vt) {
    try { vt = (JSON.parse(await fsp.readFile(path.join(thuMuc, 'meta.json'), 'utf8')) as { viTri?: Array<[number, number]> }).viTri ?? []; } catch { vt = []; }
    boDemViTri.set(thuMuc, vt);
  }
  const n = Math.max(1, Math.min(32, typeof so === 'number' && Number.isInteger(so) ? so : 1));
  return Promise.all(Array.from({ length: n }, async (_, i) => {
    const png = await fsp.readFile(path.join(thuMuc, tenKhungRoto(tu + i))).then((b) => new Uint8Array(b)).catch(() => new Uint8Array(0));
    const p = vt![tu + i] ?? [0, 0];
    return { png, x: p[0], y: p[1] };
  }));
}

export async function xoaVatXoa(goc: string, mucId: string, id: unknown): Promise<{ ok: boolean }> {
  const thuMuc = typeof id === 'string' ? thuMucXoa(goc, mucId, id) : null;
  if (thuMuc) { boDemViTri.delete(thuMuc); await fsp.rm(thuMuc, { recursive: true, force: true }).catch(() => undefined); }
  return { ok: !!thuMuc };
}

/**
 * Chỗ đổi cảnh trong khúc nguồn của một clip (giây NGUỒN): scene score ffmpeg 10 khung/s cạnh 160 px, ngưỡng 0,3 và phải
 * vượt hẳn các điểm quanh nó. Dùng để cảnh báo mặt nạ kéo qua cắt cảnh (không tự sửa gì).
 */
export async function catCanhClip(goc: string, mucId: string, v: unknown, clipId: unknown): Promise<{ ok: boolean; loi?: string; tai?: number[] }> {
  const d = chuanHoaDuAn(v);
  const k = await clipTai(goc, mucId, d, clipId, undefined);
  if (typeof k === 'string') return { ok: false, loi: k };
  const ff = await layFfmpeg();
  if (!ff) return { ok: false, loi: 'Không có ffmpeg.' };
  const van = await new Promise<string>((res) => {
    const p = theoMuc(spawn(ff, ['-hide_banner', '-nostdin', '-v', 'error', '-ss', String(k.c.a), '-t', String(Math.min(1800, k.c.b - k.c.a)), '-i', k.tep,
      '-vf', "fps=10,scale=160:-2,select='gte(scene,0)',metadata=mode=print:file=-", '-an', '-f', 'null', '-'], { stdio: ['ignore', 'pipe', 'ignore'] }));
    let s = '';
    p.stdout.on('data', (c: Buffer) => { s += c.toString(); });
    p.on('close', () => res(s));
    p.on('error', () => res(''));
  });
  return { ok: true, tai: chonCatCanh(van).map((t) => Math.round((k.c.a + t) * 1000) / 1000) };
}

/** Lọc điểm đổi cảnh từ bản in `metadata=print` (giây tính từ đầu khúc). */
export function chonCatCanh(van: string, nguong = 0.3): number[] {
  const diem: Array<{ t: number; s: number }> = [];
  let t: number | null = null;
  for (const dong of van.split('\n')) {
    const m = /pts_time:([\d.]+)/.exec(dong);
    if (m) { t = Number(m[1]); continue; }
    const s = /lavfi\.scene_score=([\d.]+)/.exec(dong);
    if (s && t !== null) { diem.push({ t, s: Number(s[1]) }); t = null; }
  }
  const ra: number[] = [];
  for (let i = 0; i < diem.length; i += 1) {
    const { t: ti, s } = diem[i];
    if (s < nguong || ti < 0.15) continue;
    const quanh = diem.filter((x, j) => j !== i && Math.abs(x.t - ti) <= 1).map((x) => x.s).sort((p, q) => p - q);
    const tv = quanh.length ? quanh[quanh.length >> 1] : 0;
    if (s < Math.max(nguong, tv * 3)) continue;
    if (ra.length && ti - ra[ra.length - 1] < 0.5) continue;
    ra.push(ti);
  }
  return ra;
}
