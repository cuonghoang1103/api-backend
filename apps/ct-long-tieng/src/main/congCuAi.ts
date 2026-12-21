/**
 * Công cụ AI chạy TRÊN MÁY (không dịch vụ trả phí, không gửi dữ liệu đi đâu): môi trường Python riêng của app ở
 * `<dữ liệu app>/python-ai` (venv), cài LƯỜI khi người dùng bật một công cụ lần đầu, có tiến độ.
 *
 *  - `tach-nhac`: demucs (htdemucs) tách giọng ↔ nhạc nền — kết quả `<tư liệu>/<khoá tệp>.giong.m4a / .nhac.m4a`.
 *  - `phu-de`:    mlx-whisper (Apple Silicon) — phụ đề tự động (xem `phuDeTuDong.ts`).
 *
 * Python: dùng bản 3.10–3.13 có sẵn trên máy (Homebrew / python.org / Xcode). 3.14+ chưa có wheel torch ⇒ bỏ qua.
 * Mọi tiến trình chạy nền, một việc nặng một lúc; renderer nghe `KENH.congCuDoi` để cập nhật.
 */
import { app } from 'electron';
import { execFile, spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import type { GoiAi, TrangThaiCongCu, ViecAi } from '../shared/congCu';
import { GOI_AI } from '../shared/congCu';
import { lenhCaiKhoa, loiPipDeHieu, moiTruongPip, TEP_PIP } from '../shared/khoaPip';
import { chayFfmpeg, khoaTepCua } from './doVideo';
import { coMoHinh, htdemucsCu, pythonDocLap, thuMucMoHinh } from './moHinh';
import { thuMucTuLieu } from './tuLieu';

export const thuMucPy = () => path.join(app.getPath('userData'), 'python-ai');
export const pyVenv = () => path.join(thuMucPy(), process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');

let baoDoi: () => void = () => undefined;
export function ngheDoiCongCu(f: () => void): void { baoDoi = f; }

const viec = new Map<string, ViecAi>();
const trangThaiGoi = new Map<GoiAi, 'dang-cai' | 'loi'>();
const loiGoi = new Map<GoiAi, string>();
let pythonHeThong: Promise<{ p: string | null; loi: string | null }> | null = null;

function chay(f: string, args: string[], hetGio = 20_000): Promise<{ ma: number; ra: string }> {
  return new Promise((resolve) => {
    execFile(f, args, { timeout: hetGio, windowsHide: true }, (err, out, er) => resolve({ ma: err ? 1 : 0, ra: `${out}${er}` }));
  });
}

/**
 * Tìm Python 3.10–3.13 trên máy (ưu tiên bản mới nhất có wheel torch/mlx); không có thì Python độc lập do trình quản lý
 * model tải (`models/python-3.13`, python-build-standalone). Không thấy ⇒ không nhớ kết quả (tải xong là nhận ngay).
 */
export function timPython(): Promise<{ p: string | null; loi: string | null }> {
  const lan = (pythonHeThong ??= (async () => {
    const ung = ['3.13', '3.12', '3.11', '3.10'].flatMap((v) => [
      `/opt/homebrew/bin/python${v}`, `/usr/local/bin/python${v}`, `/Library/Frameworks/Python.framework/Versions/${v}/bin/python${v}`,
    ]);
    ung.push('/usr/bin/python3', '/opt/homebrew/bin/python3', '/usr/local/bin/python3');
    // Thử: CTLT_PY_BO_HE_THONG=1 (chỉ --mock) giả máy không có Python ⇒ đi đường Python độc lập.
    if (process.argv.includes('--mock') && process.env.CTLT_PY_BO_HE_THONG === '1') ung.length = 0;
    ung.push(pythonDocLap());
    for (const p of ung) {
      if (!fs.existsSync(p)) continue;
      const r = await chay(p, ['-c', 'import sys,venv;print("%d.%d"%sys.version_info[:2])']);
      const m = /^3\.(\d+)/.exec(r.ra.trim());
      if (r.ma === 0 && m && Number(m[1]) >= 10 && Number(m[1]) <= 13) return { p, loi: null };
    }
    return { p: null, loi: 'Máy chưa có Python 3.10–3.13 (công cụ AI chạy bằng Python). Bấm tải "Python 3.13 độc lập" (23 MB) ở Cài đặt › Model AI — hoặc tự cài: brew install python@3.13.' };
  })());
  void lan.then((r) => { if (!r.p && pythonHeThong === lan) pythonHeThong = null; });
  return lan;
}

/** Trạng thái cài gói (đồng bộ) — cho trình quản lý model. */
export function trangThaiGoiCua(g: GoiAi): 'chua' | 'dang-cai' | 'xong' | 'loi' {
  if (trangThaiGoi.get(g) === 'dang-cai') return 'dang-cai';
  if (fs.existsSync(path.join(thuMucPy(), `.xong-${g}`)) && fs.existsSync(pyVenv())) return 'xong';
  return trangThaiGoi.get(g) === 'loi' ? 'loi' : 'chua';
}

export async function daCai(goi: GoiAi): Promise<boolean> {
  return fs.existsSync(path.join(thuMucPy(), `.xong-${goi}`)) && fs.existsSync(pyVenv());
}

export async function trangThaiCongCu(): Promise<TrangThaiCongCu> {
  const py = await timPython();
  const goi = {} as TrangThaiCongCu['goi'];
  for (const g of Object.keys(GOI_AI) as GoiAi[]) {
    goi[g] = trangThaiGoi.get(g) === 'dang-cai' ? 'dang-cai' : (await daCai(g)) ? 'xong' : trangThaiGoi.get(g) === 'loi' ? 'loi' : 'chua';
  }
  return { python: py.p, pythonLoi: py.loi, goi, loiGoi: Object.fromEntries(loiGoi), viec: [...viec.values()].slice(-20) };
}

// Tiến trình Python nặng đang sống (pip, demucs, whisper). Thoát app ⇒ SIGTERM hết: tiến trình con của Electron KHÔNG tự
// chết theo — đo 21/12 (bản 0e0aa5fb6): tắt app giữa lúc tách ⇒ demucs mồ côi (PPID 1, ~1,3 GB RSS) chạy tiếp + bỏ lại `.tach-tam`.
const conSong = new Set<ChildProcess>();
export function giuCon<T extends ChildProcess>(p: T): T { conSong.add(p); p.once('exit', () => conSong.delete(p)); return p; }
export function dungConKhiThoat(): void { for (const p of conSong) { try { p.kill('SIGTERM'); } catch { /* đã chết */ } } }

export function datViec(v: ViecAi): void { viec.set(v.id, v); baoDoi(); }

/** Cài một gói (tạo venv nếu chưa có). Chạy nền, tiến độ qua danh sách việc. */
export async function caiGoi(goi: GoiAi): Promise<{ ok: boolean; loi?: string }> {
  if (!GOI_AI[goi]) return { ok: false, loi: 'Gói không hợp lệ.' };
  if (trangThaiGoi.get(goi) === 'dang-cai') return { ok: true };
  if (await daCai(goi)) return { ok: true };
  const py = await timPython();
  if (!py.p) return { ok: false, loi: py.loi ?? 'Không tìm thấy Python.' };
  trangThaiGoi.set(goi, 'dang-cai');
  loiGoi.delete(goi);
  const id = `cai-${goi}`;
  const v: ViecAi = { id, loai: 'cai', ten: `Cài ${GOI_AI[goi].ten}`, phanTram: 0, giai: 'chay' };
  datViec(v);
  void (async () => {
    try {
      await fsp.mkdir(thuMucPy(), { recursive: true });
      if (!fs.existsSync(pyVenv())) {
        datViec({ ...v, chiTiet: 'Tạo môi trường Python riêng của app…', phanTram: 2 });
        const r = await chay(py.p!, ['-m', 'venv', thuMucPy()], 120_000);
        if (r.ma !== 0) throw new Error(`Không tạo được venv: ${r.ra.slice(-300)}`);
      }
      // Gói GHIM phiên bản + sha256 (resources/python-khoa, shared/khoaPip.ts): nâng pip đã ghim → wheel → gói chỉ có
      // mã nguồn (sam2…) dựng không cô lập bằng setuptools / torch vừa cài (không tải torch lần hai vào môi trường dựng tạm).
      const buoc = lenhCaiKhoa(await chepKhoa(goi));
      for (let i = 0; i < buoc.length; i += 1) {
        const tu = 2 + (96 * i) / buoc.length;
        await chayPip(buoc[i], (pt, ct) => datViec({ ...v, phanTram: tu + (pt * 0.96) / buoc.length, chiTiet: ct }));
      }
      await fsp.writeFile(path.join(thuMucPy(), `.xong-${goi}`), new Date().toISOString());
      trangThaiGoi.delete(goi);
      datViec({ ...v, phanTram: 100, giai: 'xong', chiTiet: 'Đã cài xong.' });
    } catch (e) {
      trangThaiGoi.set(goi, 'loi');
      loiGoi.set(goi, (e as Error).message);
      datViec({ ...v, giai: 'loi', loi: (e as Error).message });
    }
  })();
  return { ok: true };
}

/** Thư mục tệp khoá gói. Thử (chỉ `--mock`): `CTLT_KHOA_PIP_THU=<thư mục>` thay bộ khoá đóng gói (vd. bộ có hash sai). */
function thuMucKhoa(): string {
  const thu = (process.argv.includes('--mock') || process.env.CTLT_MOCK === '1') ? process.env.CTLT_KHOA_PIP_THU : '';
  return thu || path.join(app.getAppPath(), 'resources', 'python-khoa');
}

/** Chép tệp khoá của một gói ra venv (pip không đọc được bên trong app.asar). Thiếu khoá ⇒ không cài gói chưa ghim. */
async function chepKhoa(goi: GoiAi): Promise<{ pip: string; banDung: string; nguon: string | null }> {
  const dich = path.join(thuMucPy(), '.khoa');
  await fsp.mkdir(dich, { recursive: true });
  const chep = async (ten: string, batBuoc: boolean): Promise<string | null> => {
    const van = await fsp.readFile(path.join(thuMucKhoa(), ten), 'utf8').catch(() => null);
    if (van === null) {
      if (batBuoc) throw new Error(`Bản app thiếu danh sách gói ghim cho "${GOI_AI[goi].ten}" (${ten}) nên không cài gói chưa ghim. Báo người làm app.`);
      return null;
    }
    await fsp.writeFile(path.join(dich, ten), van);
    return path.join(dich, ten);
  };
  return { pip: (await chep(TEP_PIP, true))!, banDung: (await chep(`${goi}.txt`, true))!, nguon: await chep(`${goi}.nguon.txt`, false) };
}

/** pip với `--progress-bar raw` ⇒ đếm gói đã tải/cài để ra phần trăm thô. */
function chayPip(args: string[], bao: (phanTram: number, chiTiet: string) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const mt = moiTruongPip(app.getPath('userData'), thuMucPy(), process.env);
    const proc = giuCon(spawn(pyVenv(), ['-m', 'pip', ...args, '--progress-bar', 'raw', '--disable-pip-version-check'], { windowsHide: true, cwd: mt.cwd, env: mt.env }));
    let soThu = 0;
    let soTai = 0;
    let duoi = '';
    let pt = 0;
    const doc = (b: Buffer) => {
      duoi = (duoi + b.toString()).slice(-4000);
      for (const dong of b.toString().split(/\r?\n/)) {
        const s = dong.trim();
        if (!s) continue;
        const thu = /^(Collecting|Requirement already satisfied:?)\s+(\S+)/.exec(s);
        const tai = /^Progress (\d+) of (\d+)/.exec(s);
        if (thu) { soThu += 1; pt = Math.max(pt, Math.min(40, soThu * 1.2)); bao(pt, `Kiểm tra ${thu[2]}`); }
        else if (tai) {
          // Mỗi gói tải một thanh riêng ⇒ quy về một thanh chung đi lên dần (không tụt về khi sang gói mới).
          const x = Number(tai[1]) / Math.max(1, Number(tai[2]));
          if (Number(tai[1]) === 0) soTai += 1;
          pt = Math.max(pt, 40 + 45 * (1 - 0.75 ** (Math.max(0, soTai - 1) + x)));
          bao(pt, `Đang tải gói thứ ${Math.max(1, soTai)}… ${Math.round((Number(tai[2]) / 1e6) * x)} / ${Math.round(Number(tai[2]) / 1e6)} MB`);
        }
        else if (/^Building wheels? for|^Getting requirements to build|Preparing metadata/.test(s)) bao(pt, 'Đang dựng gói từ mã nguồn (lần đầu vài phút)…');
        else if (/^Installing collected packages/.test(s)) { pt = 88; bao(pt, 'Đang cài các gói…'); }
        else if (/^Successfully installed/.test(s)) bao(99, 'Xong.');
      }
    };
    proc.stdout.on('data', doc);
    proc.stderr.on('data', doc);
    proc.on('error', reject);
    proc.on('close', (ma) => (ma === 0 ? resolve() : reject(new Error(loiPipDeHieu(duoi) ?? `pip lỗi (mã ${ma}): ${duoi.trim().split('\n').slice(-3).join(' | ')}`))));
  });
}

// ── Tách giọng / nhạc (demucs) ─────────────────────────────────────────────────

const dangTach = new Map<string, Promise<void>>();
let hangNang: Promise<void> = Promise.resolve();

/** Tên tệp kết quả tách của một tệp nguồn (null nếu chưa có). */
export async function ketQuaTach(p: string): Promise<{ giong: string; nhac: string } | null> {
  const st = await fsp.stat(p).catch(() => null);
  if (!st) return null;
  const k = khoaTepCua(p, st);
  const g = path.join(thuMucTuLieu(), `${k}.giong.m4a`);
  const n = path.join(thuMucTuLieu(), `${k}.nhac.m4a`);
  return fs.existsSync(g) && fs.existsSync(n) ? { giong: g, nhac: n } : null;
}

/** Xếp hàng tách giọng/nhạc cho tệp `p` (cần gói `tach-nhac`). */
export async function tachNhac(p: string, ten: string): Promise<{ ok: boolean; loi?: string; thieuMoHinh?: string[] }> {
  if (!(await daCai('tach-nhac'))) return { ok: false, loi: 'Chưa cài tách giọng / nhạc: cần thư viện demucs (~1 GB) + model HT Demucs (84 MB) — bấm Tải ở hộp hỏi hoặc Cài đặt › Model AI.', thieuMoHinh: ['htdemucs'] };
  // Model HT Demucs: trình quản lý model (`models/htdemucs`, chạy `--repo` cục bộ). Máy đã có bản demucs tự tải trước đây
  // (bộ đệm HuggingFace chung) ⇒ chạy như cũ, không bắt tải lại.
  const coMoi = await coMoHinh('htdemucs');
  if (!coMoi && !htdemucsCu()) return { ok: false, loi: 'Cần tải model HT Demucs (84 MB) — bấm Tải ở hộp hỏi hoặc Cài đặt › Model AI.', thieuMoHinh: ['htdemucs'] };
  if (await ketQuaTach(p)) return { ok: true };
  const st = await fsp.stat(p);
  const k = khoaTepCua(p, st);
  if (dangTach.has(k)) return { ok: true };
  const id = `tach-${k}`;
  const v: ViecAi = { id, loai: 'tach', ten: `Tách giọng / nhạc — ${ten}`, phanTram: 0, giai: 'cho', khoa: k };
  datViec(v);
  const cho = hangNang;
  let mo!: () => void;
  hangNang = new Promise<void>((r) => { mo = r; });
  const job = (async () => {
    const tam = path.join(thuMucTuLieu(), `${k}.tach-tam`);
    try {
      await cho;
      datViec({ ...v, giai: 'chay', chiTiet: 'Lấy tiếng…', phanTram: 1 });
      await fsp.rm(tam, { recursive: true, force: true });
      await fsp.mkdir(tam, { recursive: true });
      const wav = path.join(tam, 'vao.wav');
      const r0 = await chayFfmpeg(['-hide_banner', '-nostdin', '-y', '-v', 'error', '-i', p, '-vn', '-ac', '2', '-ar', '44100', '-t', '10800', wav], 600_000);
      if (r0.ma !== 0) throw new Error('Không lấy được tiếng từ video (video không có tiếng?).');
      await new Promise<void>((resolve, reject) => {
        const nguonMh = coMoi ? ['-n', '955717e8', '--repo', thuMucMoHinh('htdemucs')] : ['-n', 'htdemucs'];
        const proc = giuCon(spawn(pyVenv(), ['-m', 'demucs.separate', '--two-stems', 'vocals', ...nguonMh, '-d', 'cpu', '-o', tam, '--filename', '{stem}.{ext}', wav], { windowsHide: true, ...(coMoi ? { env: { ...process.env, HF_HUB_OFFLINE: '1' } } : {}) }));
        let duoi = '';
        proc.stderr.on('data', (b: Buffer) => {
          duoi = (duoi + b.toString()).slice(-3000);
          const ds = [...b.toString().matchAll(/(\d{1,3})%\|/g)];
          if (ds.length) datViec({ ...v, giai: 'chay', phanTram: Math.min(97, 2 + Number(ds[ds.length - 1][1]) * 0.95), chiTiet: /Downloading/.test(duoi) && Number(ds[ds.length - 1][1]) < 100 && !/seconds\/s/.test(duoi) ? 'Tải mô hình htdemucs (lần đầu, ~80 MB)…' : 'Đang tách…' });
        });
        proc.on('error', reject);
        proc.on('close', (ma) => (ma === 0 ? resolve() : reject(new Error(`demucs lỗi (mã ${ma}): ${duoi.trim().split('\n').slice(-2).join(' | ').slice(-400)}`))));
      });
      const ra = path.join(tam, coMoi ? '955717e8' : 'htdemucs');
      for (const [stem, duoiTep] of [['vocals', 'giong'], ['no_vocals', 'nhac']] as const) {
        const r = await chayFfmpeg(['-hide_banner', '-nostdin', '-y', '-v', 'error', '-i', path.join(ra, `${stem}.wav`), '-c:a', 'aac', '-b:a', '192k', path.join(tam, `${duoiTep}.m4a`)], 600_000);
        if (r.ma !== 0) throw new Error('Không nén được kết quả tách.');
      }
      await fsp.rename(path.join(tam, 'giong.m4a'), path.join(thuMucTuLieu(), `${k}.giong.m4a`));
      await fsp.rename(path.join(tam, 'nhac.m4a'), path.join(thuMucTuLieu(), `${k}.nhac.m4a`));
      datViec({ ...v, giai: 'xong', phanTram: 100, chiTiet: 'Đã tách xong.' });
    } catch (e) {
      datViec({ ...v, giai: 'loi', loi: (e as Error).message });
    } finally {
      await fsp.rm(tam, { recursive: true, force: true }).catch(() => undefined);
      mo();
      dangTach.delete(k);
    }
  })();
  dangTach.set(k, job);
  return { ok: true };
}

/** Cho phép mô-đun khác (phụ đề) dùng chung hàng việc nặng. */
export function hangNangChay<T>(fn: () => Promise<T>): Promise<T> {
  const cho = hangNang;
  let mo!: () => void;
  hangNang = new Promise<void>((r) => { mo = r; });
  return cho.then(fn).finally(() => mo());
}
