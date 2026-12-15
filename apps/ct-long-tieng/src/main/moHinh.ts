/**
 * Trình quản lý model AI (main): tải lần đầu khi người dùng ĐỒNG Ý, tải tiếp phần dở, huỷ, kiểm sha256, xoá, đo dung lượng.
 * Danh sách model + giấy phép: `shared/moHinh.ts`. Cất ở `<dữ liệu app>/models/<id>/`.
 *
 * API cho tính năng (roto / chiều sâu / phụ đề / tách nhạc / K3…):
 *  - `canMoHinh(id)`     → thư mục model nếu đã có; thiếu ⇒ ném `LoiThieuMoHinh` (KHÔNG tải). Tính năng bắt lỗi này và trả
 *                          `{ ok: false, thieuMoHinh: [id], loi }` cho renderer ⇒ renderer mở hộp hỏi tải (kèm dung lượng).
 *  - `damBaoMoHinh(id, bao)` → có thì trả thư mục, thiếu thì TẢI rồi trả. Chỉ gọi sau khi người dùng đã bấm đồng ý.
 *  - `tepMoHinh(id, ten?)` → đường dẫn một tệp của model (mặc định tệp đầu).
 *
 * Phiên mạng riêng (`ctlt-tai-mo-hinh`) chỉ mở các host nguồn chính thức (`HOST_TAI_DUOC`); phiên mặc định của app chặn mọi http(s).
 * Thử không mạng: `CTLT_MO_HINH_URL_THU=<gốc>` (chỉ nhận khi chạy `--mock`) ⇒ tải `<gốc>/<id>/<tên tệp>` thay URL thật.
 */
import { app, session } from 'electron';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { GoiAi } from '../shared/congCu';
import {
  coDe, DANH_SACH_MO_HINH, hostTaiDuoc, loiThieu, moHinhTheoId, tongByte,
  type MoHinhAi, type TrangThaiMoHinh, type TrangThaiMotMoHinh,
} from '../shared/moHinh';
import { LoiTai, sha256Tep, taiTep } from './taiTep';

export const thuMucMoHinhGoc = () => path.join(app.getPath('userData'), 'models');
export const thuMucMoHinh = (id: string) => path.join(thuMucMoHinhGoc(), id);
const tepDaKiem = (id: string) => path.join(thuMucMoHinh(id), '.da-kiem.json');
/** Python độc lập (python-build-standalone) sau khi giải nén. */
export const pythonDocLap = () => path.join(thuMucMoHinh('python-3.13'), 'python', 'bin', 'python3');

export class LoiThieuMoHinh extends Error {
  constructor(readonly ids: string[]) { super(loiThieu(ids)); }
}

const MOCK = process.argv.includes('--mock') || process.env.CTLT_MOCK === '1';
const URL_THU = MOCK ? (process.env.CTLT_MO_HINH_URL_THU ?? '').replace(/\/+$/, '') : '';

let baoDoi: () => void = () => undefined;
export function ngheDoiMoHinh(f: () => void): void { baoDoi = f; }

interface DangTai { ac: AbortController; daTai: number; tong: number; chiTiet: string; xong: Promise<string> }
const dangTai = new Map<string, DangTai>();
const loiTai = new Map<string, string>();
let henBao: NodeJS.Timeout | null = null;
const baoSau = () => { if (!henBao) henBao = setTimeout(() => { henBao = null; baoDoi(); }, 200); };

// ── Kiểm có / không ───────────────────────────────────────────────────────────

interface DaKiem { tep: Record<string, string>; luc: string }
async function docDaKiem(id: string): Promise<DaKiem | null> {
  try { return JSON.parse(await fsp.readFile(tepDaKiem(id), 'utf8')) as DaKiem; } catch { return null; }
}

/** Đã có đủ: mọi tệp đúng số byte + đã kiểm sha256 (ghi ở `.da-kiem.json`). Python độc lập: đã giải nén. */
export async function coMoHinh(id: string): Promise<boolean> {
  const m = moHinhTheoId(id);
  if (!m) return false;
  const dk = await docDaKiem(id);
  if (!dk) return false;
  for (const t of m.tep) {
    if (dk.tep[t.ten] !== t.sha256) return false;
    if (t.giaiNen) continue;
    const st = await fsp.stat(path.join(thuMucMoHinh(id), t.ten)).catch(() => null);
    if (!st || st.size !== t.byte) return false;
  }
  return m.loai === 'python' ? fs.existsSync(pythonDocLap()) : true;
}

function hoTro(m: MoHinhAi): string | null {
  if (m.nenTang === 'darwin-arm64' && (process.platform !== 'darwin' || process.arch !== 'arm64')) return 'Chỉ chạy trên máy Mac chip Apple.';
  return null;
}

/** Thư mục model nếu đã có; thiếu ⇒ ném `LoiThieuMoHinh` (không tải). */
export async function canMoHinh(id: string): Promise<string> {
  if (await coMoHinh(id)) return thuMucMoHinh(id);
  throw new LoiThieuMoHinh([id]);
}

export function tepMoHinh(id: string, ten?: string): string {
  const m = moHinhTheoId(id);
  return path.join(thuMucMoHinh(id), ten ?? m?.tep[0]?.ten ?? '');
}

// ── Tải ───────────────────────────────────────────────────────────────────────

let _phien: Electron.Session | null = null;
function phienTai(): Electron.Session {
  if (_phien) return _phien;
  const p = session.fromPartition('ctlt-tai-mo-hinh');
  p.webRequest.onBeforeRequest((d, cb) => cb({ cancel: !(hostTaiDuoc(d.url) || (URL_THU && d.url.startsWith(`${URL_THU}/`))) }));
  return (_phien = p);
}

const urlCua = (m: MoHinhAi, i: number) => (URL_THU ? `${URL_THU}/${m.id}/${m.tep[i].ten}` : m.tep[i].url);

function giaiNenTar(tep: string, vao: string): Promise<void> {
  return new Promise((res, rej) => {
    execFile('/usr/bin/tar', ['-xzf', tep, '-C', vao], { timeout: 300_000 }, (e, _o, se) => (e ? rej(new Error(`Giải nén lỗi: ${(se || e.message).slice(-200)}`)) : res()));
  });
}

/**
 * Tải model `id` (người dùng đã đồng ý). Trùng lượt ⇒ dùng chung lượt đang chạy. Trả thư mục model.
 * `bao(phanTram, chiTiet)` tuỳ chọn — trạng thái chung (`trangThaiMoHinh`) cũng cập nhật + đẩy sự kiện.
 */
export function damBaoMoHinh(id: string, bao?: (phanTram: number, chiTiet: string) => void): Promise<string> {
  const m = moHinhTheoId(id);
  if (!m) return Promise.reject(new Error(`Không có model "${String(id)}".`));
  const khong = hoTro(m);
  if (khong) return Promise.reject(new Error(`${m.ten}: ${khong}`));
  const cu = dangTai.get(id);
  if (cu) {
    if (bao) {
      const t = setInterval(() => { const d = dangTai.get(id); if (d) bao((d.daTai / d.tong) * 100, d.chiTiet); }, 500);
      void cu.xong.finally(() => clearInterval(t)).catch(() => undefined);
    }
    return cu.xong;
  }
  const ac = new AbortController();
  const tong = tongByte(m);
  const d: DangTai = { ac, daTai: 0, tong, chiTiet: 'Chuẩn bị tải…', xong: Promise.resolve('') };
  d.xong = (async () => {
    if (await coMoHinh(id)) return thuMucMoHinh(id);
    const thuMuc = thuMucMoHinh(id);
    await fsp.mkdir(thuMuc, { recursive: true });
    await fsp.writeFile(path.join(thuMuc, 'GIAY-PHEP.txt'), `${m.ten} — ${m.tacGia}\nNguồn: ${m.trangNguon}\nGiấy phép: ${m.giayPhep.ten} — ${m.giayPhep.url}\n\n${m.giayPhep.vanBan}\n`, 'utf8');
    const dk: DaKiem = (await docDaKiem(id)) ?? { tep: {}, luc: '' };
    let truoc = 0;
    for (let i = 0; i < m.tep.length; i += 1) {
      const t = m.tep[i];
      const dich = path.join(thuMuc, t.ten);
      const st = await fsp.stat(dich).catch(() => null);
      if (dk.tep[t.ten] === t.sha256 && (t.giaiNen || st?.size === t.byte)) { truoc += t.byte; continue; }
      if (st?.size === t.byte && (await sha256Tep(dich)) === t.sha256) { dk.tep[t.ten] = t.sha256; truoc += t.byte; continue; }
      const nhan = m.tep.length > 1 ? ` (${i + 1}/${m.tep.length})` : '';
      await taiTep({
        url: urlCua(m, i), dich, byte: t.byte, sha256: t.sha256, signal: ac.signal,
        fetch: (u, init) => phienTai().fetch(u, init),
        bao: (n) => {
          d.daTai = truoc + n;
          d.chiTiet = `Đang tải ${m.ten}${nhan}… ${coDe(d.daTai)} / ${coDe(tong)}`;
          bao?.((d.daTai / tong) * 100, d.chiTiet);
          baoSau();
        },
      });
      d.chiTiet = `Đã kiểm sha256 ${t.ten}.`;
      if (t.giaiNen === 'tar.gz') {
        d.chiTiet = `Giải nén ${m.ten}…`;
        baoSau();
        await fsp.rm(path.join(thuMuc, 'python'), { recursive: true, force: true });
        await giaiNenTar(dich, thuMuc);
        await fsp.rm(dich, { force: true });
      }
      dk.tep[t.ten] = t.sha256;
      truoc += t.byte;
      await fsp.writeFile(tepDaKiem(id), JSON.stringify({ ...dk, luc: new Date().toISOString() }), 'utf8');
    }
    await fsp.writeFile(tepDaKiem(id), JSON.stringify({ ...dk, luc: new Date().toISOString() }), 'utf8');
    if (!(await coMoHinh(id))) throw new Error(`${m.ten}: tải xong nhưng kiểm lại không khớp — bấm Tải lại.`);
    return thuMuc;
  })();
  dangTai.set(id, d);
  loiTai.delete(id);
  baoSau();
  d.xong.then(
    () => { dangTai.delete(id); baoSau(); },
    (e: unknown) => {
      dangTai.delete(id);
      if (!(e instanceof LoiTai && e.kieu === 'huy')) loiTai.set(id, (e as Error).message);
      baoSau();
    },
  );
  return d.xong;
}

/** IPC: tải (chờ xong) ⇒ kết quả gọn cho renderer. */
export async function taiMoHinhIpc(id: unknown): Promise<{ ok: boolean; loi?: string; huy?: boolean }> {
  if (!moHinhTheoId(id)) return { ok: false, loi: 'Model không hợp lệ.' };
  try { await damBaoMoHinh(id as string); return { ok: true }; } catch (e) {
    return e instanceof LoiTai && e.kieu === 'huy' ? { ok: false, huy: true, loi: 'Đã huỷ tải.' } : { ok: false, loi: (e as Error).message };
  }
}

export function huyTaiMoHinh(id: unknown): { ok: boolean } {
  const d = typeof id === 'string' ? dangTai.get(id) : undefined;
  d?.ac.abort();
  return { ok: !!d };
}

/** Xoá model (cả phần tải dở). Python độc lập đang được môi trường AI dùng ⇒ từ chối. */
export async function xoaMoHinh(id: unknown, venvHome?: string | null): Promise<{ ok: boolean; loi?: string }> {
  const m = moHinhTheoId(id);
  if (!m) return { ok: false, loi: 'Model không hợp lệ.' };
  if (dangTai.has(m.id)) return { ok: false, loi: 'Đang tải — bấm Huỷ trước.' };
  if (m.loai === 'python' && venvHome && venvHome.startsWith(thuMucMoHinh(m.id))) {
    return { ok: false, loi: 'Môi trường Python của app đang chạy bằng bản này — không xoá được (xoá sẽ làm hỏng mọi công cụ AI đã cài).' };
  }
  await fsp.rm(thuMucMoHinh(m.id), { recursive: true, force: true });
  loiTai.delete(m.id);
  baoSau();
  return { ok: true };
}

// ── Trạng thái ────────────────────────────────────────────────────────────────

async function coThuMuc(p: string): Promise<number> {
  let tong = 0;
  const ds = await fsp.readdir(p, { withFileTypes: true }).catch(() => []);
  for (const e of ds) {
    const q = path.join(p, e.name);
    if (e.isDirectory()) tong += await coThuMuc(q);
    else if (e.isFile()) tong += (await fsp.stat(q).catch(() => ({ size: 0 }))).size;
  }
  return tong;
}

/** Python + gói: do congCuAi cung cấp (tiêm từ index.ts để tránh vòng import). */
export interface NguonPython {
  python: () => Promise<{ p: string | null; loi: string | null }>;
  goi: (g: GoiAi) => 'chua' | 'dang-cai' | 'xong' | 'loi';
  venv: () => string;
}
let nguonPy: NguonPython | null = null;
export function noiPython(n: NguonPython): void { nguonPy = n; }

let venvDo: { luc: number; byte: number | null } | null = null;

export async function trangThaiMoHinh(doVenv = false): Promise<TrangThaiMoHinh> {
  const ds: TrangThaiMotMoHinh[] = [];
  let tongTrenDia = 0;
  for (const m of DANH_SACH_MO_HINH) {
    const d = dangTai.get(m.id);
    const trenDia = await coThuMuc(thuMucMoHinh(m.id));
    tongTrenDia += trenDia;
    const coMoi = !d && (await coMoHinh(m.id));
    // HT Demucs do demucs tự tải trước đây (bộ đệm HuggingFace chung) ⇒ dùng được, không bắt tải lại.
    const choCu = !d && !coMoi && m.id === 'htdemucs' && htdemucsCu() ? 'bộ đệm HuggingFace của máy (~/.cache/huggingface)' : undefined;
    const co = coMoi || !!choCu;
    let daTai = d?.daTai ?? 0;
    let coPhanDo = false;
    if (!d && !co) {
      for (const t of m.tep) {
        const p = (await fsp.stat(path.join(thuMucMoHinh(m.id), `${t.ten}.part`)).catch(() => null))?.size ?? 0;
        const xong = (await fsp.stat(path.join(thuMucMoHinh(m.id), t.ten)).catch(() => null))?.size === t.byte ? t.byte : 0;
        daTai += p + xong;
        if (p > 0) coPhanDo = true;
      }
    }
    const khong = hoTro(m);
    ds.push({
      id: m.id,
      tinhTrang: khong ? 'khong-ho-tro' : d ? 'dang-tai' : co ? 'co' : loiTai.has(m.id) ? 'loi' : 'thieu',
      daTai: co ? tongByte(m) : daTai, tong: tongByte(m), trenDia,
      ...(d ? { chiTiet: d.chiTiet } : khong ? { chiTiet: khong } : {}),
      ...(loiTai.has(m.id) && !d ? { loi: loiTai.get(m.id) } : {}),
      ...(coPhanDo ? { coPhanDo } : {}),
      goi: m.goi && nguonPy ? { id: m.goi, trangThai: nguonPy.goi(m.goi) } : null,
      ...(choCu ? { choCu } : {}),
    });
  }
  if (doVenv || !venvDo || Date.now() - venvDo.luc > 120_000) {
    const v = nguonPy?.venv();
    venvDo = { luc: Date.now(), byte: v && fs.existsSync(v) ? await coThuMuc(v) : null };
  }
  const py = nguonPy ? await nguonPy.python() : { p: null, loi: null };
  return {
    thuMuc: thuMucMoHinhGoc(), ds, tongTrenDia, venvByte: venvDo.byte,
    python: { duongDan: py.p, nguon: py.p ? (py.p.startsWith(thuMucMoHinhGoc()) ? 'doc-lap' : 'he-thong') : null, loi: py.loi },
  };
}

// ── Chỗ cũ (trước trình quản lý) ─────────────────────────────────────────────

/** Tệp tải ở chỗ cũ đúng sha256 ⇒ CHUYỂN vào `models/<id>/` (cùng ổ ⇒ đổi tên, tức thì), không bắt tải lại. */
async function nhanTepCu(id: string, cu: Array<{ ten: string; p: string }>): Promise<boolean> {
  const m = moHinhTheoId(id);
  if (!m || (await coMoHinh(id))) return false;
  const thay: Array<{ ten: string; p: string }> = [];
  for (const t of m.tep) {
    const c = cu.find((x) => x.ten === t.ten);
    if (!c) return false;
    const st = await fsp.stat(c.p).catch(() => null);
    if (!st || st.size !== t.byte) return false;
    if ((await sha256Tep(c.p)) !== t.sha256) return false;
    thay.push({ ten: t.ten, p: c.p });
  }
  const thuMuc = thuMucMoHinh(id);
  await fsp.mkdir(thuMuc, { recursive: true });
  const dk: DaKiem = { tep: {}, luc: new Date().toISOString() };
  for (const x of thay) {
    const dich = path.join(thuMuc, x.ten);
    await fsp.rename(x.p, dich).catch(async () => { await fsp.copyFile(x.p, dich); await fsp.rm(x.p, { force: true }); });
    dk.tep[x.ten] = m.tep.find((t) => t.ten === x.ten)!.sha256;
  }
  await fsp.writeFile(path.join(thuMuc, 'GIAY-PHEP.txt'), `${m.ten} — ${m.tacGia}\nNguồn: ${m.trangNguon}\nGiấy phép: ${m.giayPhep.ten} — ${m.giayPhep.url}\n\n${m.giayPhep.vanBan}\n`, 'utf8');
  await fsp.writeFile(tepDaKiem(id), JSON.stringify(dk), 'utf8');
  console.log(`[mo-hinh] đã chuyển ${id} từ chỗ cũ vào ${thuMuc}`);
  return true;
}

/**
 * Chạy nền một lần lúc mở app: nhận model đã tải ở chỗ cũ (J3 `<python-ai>/sam2/`, chiều sâu `<python-ai>/mo-hinh/`, Whisper
 * bộ đệm HuggingFace `<python-ai>/hf/`). Chỉ đụng thư mục của chính app.
 */
export async function nhanChoCu(thuMucPy: string): Promise<string[]> {
  const da: string[] = [];
  const thu = async (id: string, cu: Array<{ ten: string; p: string }>) => { try { if (await nhanTepCu(id, cu)) da.push(id); } catch (e) { console.warn(`[mo-hinh] không chuyển được ${id}:`, (e as Error).message); } };
  await thu('sam2.1-tiny', [{ ten: 'sam2.1_hiera_tiny.pt', p: path.join(thuMucPy, 'sam2', 'sam2.1_hiera_tiny.pt') }]);
  await thu('sam2.1-small', [{ ten: 'sam2.1_hiera_small.pt', p: path.join(thuMucPy, 'sam2', 'sam2.1_hiera_small.pt') }]);
  await thu('depth-anything-v2-small', [{ ten: 'model.onnx', p: path.join(thuMucPy, 'mo-hinh', 'depth-anything-v2-small.onnx') }]);
  const hf = path.join(thuMucPy, 'hf', 'hub', 'models--mlx-community--whisper-large-v3-turbo');
  const snap = path.join(hf, 'snapshots', 'a4aaeec0636e6fef84abdcbe3544cb2bf7e9f6fb');
  if (fs.existsSync(snap)) {
    // Ảnh chụp HF là liên kết tới blobs ⇒ lấy tệp thật.
    const that = async (ten: string) => fsp.realpath(path.join(snap, ten)).catch(() => path.join(snap, ten));
    const truoc = da.length;
    await thu('whisper-large-v3-turbo-mlx', [{ ten: 'config.json', p: await that('config.json') }, { ten: 'weights.safetensors', p: await that('weights.safetensors') }]);
    if (da.length > truoc) await fsp.rm(hf, { recursive: true, force: true }).catch(() => undefined);
  }
  if (da.length) baoSau();
  return da;
}

/** Bộ đệm HuggingFace chung của máy có HT Demucs do demucs tự tải trước đây (định dạng khác, dùng nguyên chỗ cũ). */
export function htdemucsCu(): boolean {
  return fs.existsSync(path.join(process.env.HF_HOME ?? path.join(os.homedir(), '.cache', 'huggingface'), 'hub', 'models--adefossez--HTDemucs', 'snapshots'));
}
