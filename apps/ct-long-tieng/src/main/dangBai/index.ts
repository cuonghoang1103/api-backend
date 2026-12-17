/**
 * LỊCH ĐĂNG BÀI (đợt N) — nối hàng đợi + kho bí mật + cổng nền tảng vào Electron: IPC `window.ctlt.dangBai.*`,
 * bộ hẹn giờ (30 s khi app mở), AI viết nháp (một lượt `claude -p` ngắn, không công cụ), ảnh bìa, launchd đăng bù,
 * chế độ nền `--dang-bai`.
 *
 * DUYỆT = thao tác THẬT của người: kênh duyệt / đăng ngay chỉ nhận khi cửa sổ vừa nhận sự kiện chuột/phím thật
 * (`webContents` 'input-event' — `el.click()` hay lời gọi từ script không sinh sự kiện này) trong 8 giây trước, cộng
 * phiếu duyệt khớp băm nội dung đang hiện. MCP (`mcp`) chỉ có xem / thêm / sửa nháp.
 */
import { app, BrowserWindow, dialog, safeStorage, shell, systemPreferences, type IpcMain, type IpcMainInvokeEvent, type WebContents } from 'electron';
import { dungKeychain, laAppThu } from '../cheDoThu';
import { execFile, spawn } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  canMayBat, chuanHoaNoiDung, docKetQuaAi, laShorts, NEN_TANG, TEN_NEN_TANG, NHAN_LAUNCHD_DANG_BAI, promptVietNhap, taoPlistDangBai, xepLichHangNgay,
  type NenTang, type NoiDung, type ThayDoiBai,
} from '../../shared/dangBai';
import { KENH_DANG_BAI as K, type AnhBiaChon, type BanXuatChon, type NhomKetNoi, type TrangThaiDangBai } from '../../shared/dangBaiIpc';
import { docDacTinh } from '../../shared/lenhXuat';
import { docBrand } from '../brand';
import { layFfmpeg } from '../doVideo';
import { docPhuDe, duongDanMuc, quetThuVien } from '../thuVien';
import { laBanXuat } from '../../shared/thuVien';
import { timClaude } from '../troLy';
import { KhoBiMat, NHOM_BI_MAT } from './biMat';
import { HangDang } from './hangDoi';
import { hoiXacNhan, type MucXacNhan, type PhuThuocXacNhan } from './xacNhan';
import { xuLyMcpDangBai, type BanXuatThuVien } from './mcp';
import { dangLen, datGocGia, ketNoi, type CongCuongThai } from './nenTang';

type XuLy = <A extends unknown[], R>(kenh: string, fn: (...a: A) => Promise<R> | R) => void;
export interface PhuThuocDangBai {
  mock: boolean;
  goc: () => string;
  cuongThai: CongCuongThai & { coMa: () => boolean };
  cuaSo: () => BrowserWindow | null;
  laGocApp: (url: string | undefined) => boolean;
  /** Gốc máy chủ giả của nền tảng (chế độ --mock). */
  gocGia?: string;
}

let pt: PhuThuocDangBai | null = null;
let kho: KhoBiMat;
let hang: HangDang;
const thuMuc = () => path.join(app.getPath('userData'), 'dang-bai');
const thuMucBia = () => path.join(thuMuc(), 'bia');
const tepLog = () => path.join(thuMuc(), 'dang-bai.log');
const ghiLog = (s: string) => { void fsp.appendFile(tepLog(), `[${new Date().toISOString()}] ${s}\n`).catch(() => undefined); };

// ── Thao tác thật của người ──
const lanThaoTac = new Map<number, number>();
const CUA_SO_THAO_TAC_MS = 8000;
function theoDoiThaoTac(wc: WebContents): void {
  wc.on('input-event', (_e, ie) => { if (ie.type === 'mouseDown' || ie.type === 'keyDown' || ie.type === 'rawKeyDown' || ie.type === 'char') lanThaoTac.set(wc.id, Date.now()); });
}
const coThaoTacThat = (e: IpcMainInvokeEvent) => Date.now() - (lanThaoTac.get(e.sender.id) ?? 0) < CUA_SO_THAO_TAC_MS;

function baoDoi(): void { const w = pt?.cuaSo(); if (w && !w.isDestroyed()) w.webContents.send(K.doi); }

// ── Tệp / ảnh ──
async function tepCua(mucId: string, tep: string): Promise<{ p: string; co: number } | null> {
  const d = pt ? duongDanMuc(pt.goc(), mucId) : null;
  if (!d || !/\.mp4$/i.test(tep) || /[\\/]/.test(tep)) return null;
  const p = path.join(d, tep);
  const st = await fsp.stat(p).catch(() => null);
  return st?.isFile() ? { p, co: st.size } : null;
}
function anhCua(mucId: string, anh: string | null): string | null {
  if (!anh || !pt) return null;
  if (anh.startsWith('app:')) { const p = path.join(thuMucBia(), anh.slice(4)); return fs.existsSync(p) ? p : null; }
  const d = duongDanMuc(pt.goc(), mucId);
  if (!d) return null;
  const p = path.resolve(d, anh.slice(4));
  return p.startsWith(d + path.sep) && fs.existsSync(p) ? p : null;
}
const dataUrl = async (p: string) => `data:image/jpeg;base64,${(await fsp.readFile(p)).toString('base64')}`;

async function doTep(p: string): Promise<{ rong: number | null; cao: number | null; thoiLuong: number | null }> {
  const ff = await layFfmpeg();
  if (!ff) return { rong: null, cao: null, thoiLuong: null };
  const log = await new Promise<string>((r) => execFile(ff, ['-hide_banner', '-nostdin', '-i', p], { timeout: 20_000 }, (_e, _o, err) => r(String(err))));
  const d = docDacTinh(log);
  let { rong, cao } = d;
  const rot = /rotation of (-?\d+)/.exec(log) ?? /rotate\s*:\s*(-?\d+)/.exec(log);
  if (rot && Math.abs(Number(rot[1])) % 180 === 90) [rong, cao] = [cao, rong];
  return { rong, cao, thoiLuong: d.thoiLuong };
}

/** Khung ảnh bìa app tự trích (25 / 50 / 75 %) — khi chưa có gói đăng bài. */
async function trichKhung(baiId: string, tep: string, t: number, k: number): Promise<string | null> {
  const ff = await layFfmpeg();
  if (!ff) return null;
  await fsp.mkdir(thuMucBia(), { recursive: true });
  const ten = `${baiId}-khung-${k}.jpg`;
  const ra = path.join(thuMucBia(), ten);
  if (fs.existsSync(ra)) return ten;
  const ok = await new Promise<boolean>((r) => execFile(ff, ['-hide_banner', '-nostdin', '-v', 'error', '-ss', String(Math.max(0, t)), '-i', tep, '-frames:v', '1', '-vf', 'scale=1280:-2', '-q:v', '3', '-y', ra], { timeout: 30_000 }, (e) => r(!e)));
  return ok && fs.existsSync(ra) ? ten : null;
}

async function dsAnh(id: string): Promise<AnhBiaChon[]> {
  const b = hang.lay(id);
  if (!b || !pt) return [];
  const d = duongDanMuc(pt.goc(), b.mucId);
  const ra: AnhBiaChon[] = [];
  if (d) {
    const goi = path.join(d, 'goi-dang-bai');
    for (let i = 1; i <= 3; i += 1) for (const duoi of ['', '-doc']) {
      const p = path.join(goi, `thumbnail-${i}${duoi}.jpg`);
      if (fs.existsSync(p)) ra.push({ ma: `muc:goi-dang-bai/thumbnail-${i}${duoi}.jpg`, nhan: `Gói đăng bài ${i}${duoi ? ' (dọc)' : ''}`, url: await dataUrl(p), doc: !!duoi });
    }
    const bia = b.tep.replace(/\.mp4$/i, '.jpg');
    if (fs.existsSync(path.join(d, bia))) ra.push({ ma: `muc:${bia}`, nhan: 'Ảnh bìa bản xuất', url: await dataUrl(path.join(d, bia)), doc: !!(b.cao && b.rong && b.cao > b.rong) });
  }
  const t = await tepCua(b.mucId, b.tep);
  if (t && b.thoiLuong) {
    for (const [k, f] of [[1, 0.25], [2, 0.5], [3, 0.75]] as const) {
      const ten = await trichKhung(b.id, t.p, b.thoiLuong * f, k);
      if (ten) ra.push({ ma: `app:${ten}`, nhan: `Khung ${Math.round(f * 100)} %`, url: await dataUrl(path.join(thuMucBia(), ten)), doc: !!(b.cao && b.rong && b.cao > b.rong) });
    }
  }
  return ra;
}

// ── Thư viện ──
async function dsBanXuat(): Promise<BanXuatThuVien[]> {
  if (!pt) return [];
  const ra: BanXuatThuVien[] = [];
  for (const m of await quetThuVien(pt.goc())) {
    if (m.khoId) continue;
    const d = duongDanMuc(pt.goc(), m.id);
    for (const b of m.banXuat) {
      const st = d ? await fsp.stat(path.join(d, b.ten)).catch(() => null) : null;
      ra.push({ mucId: m.id, tieuDe: m.tieuDe, tep: b.ten, luc: st?.mtimeMs ?? m.taoLuc });
    }
  }
  return ra;
}

async function themDo(ds: Array<{ mucId: string; tep: string; ten?: string }>): ReturnType<HangDang['them']> {
  const vao: Parameters<HangDang['them']>[0] = [];
  for (const x of ds.slice(0, 100)) {
    const t = await tepCua(x.mucId, x.tep);
    if (!t) continue;
    vao.push({ mucId: x.mucId, tep: x.tep, ten: x.ten ?? `${x.mucId.replace(/^\d{4}-\d{2}-\d{2}\s+/, '')} · ${x.tep.replace(/\.mp4$/i, '')}`, ...(await doTep(t.p)) });
  }
  return hang.them(vao);
}

async function themVao(ds: Array<{ mucId: string; tep: string; ten?: string }>): Promise<{ ok: boolean; loi?: string; them?: number; trung?: number }> {
  const r = await themDo(ds);
  if (!r.them.length && !r.trung) return { ok: false, loi: 'Không có bản xuất .mp4 hợp lệ trong thư viện.' };
  return { ok: true, them: r.them.length, trung: r.trung };
}

async function themTep(dsP: unknown): Promise<{ ok: boolean; loi?: string; them?: number; trung?: number }> {
  if (!pt || !Array.isArray(dsP)) return { ok: false, loi: 'Danh sách tệp không hợp lệ.' };
  const goc = await fsp.realpath(pt.goc()).catch(() => path.resolve(pt!.goc()));
  const ra: Array<{ mucId: string; tep: string }> = [];
  let ngoai = 0;
  const xet = async (p: string) => {
    const thuc = await fsp.realpath(p).catch(() => null);
    if (!thuc || !/\.mp4$/i.test(thuc)) return;
    const rel = path.relative(goc, thuc).split(path.sep);
    if (rel.length !== 2 || rel[0].startsWith('..')) { ngoai += 1; return; }
    ra.push({ mucId: rel[0], tep: rel[1] });
  };
  for (const p of dsP.filter((x): x is string => typeof x === 'string' && path.isAbsolute(x)).slice(0, 100)) {
    const st = await fsp.stat(p).catch(() => null);
    if (st?.isDirectory()) {
      // Kéo cả thư mục: một mục thư viện (các bản xuất trong đó) hoặc thư mục gốc chứa nhiều mục (một cấp).
      for (const e of await fsp.readdir(p, { withFileTypes: true })) {
        if (e.isFile()) await xet(path.join(p, e.name));
        else if (e.isDirectory() && !e.name.startsWith('.')) for (const f of await fsp.readdir(path.join(p, e.name)).catch(() => [] as string[])) if (laBanXuat(f)) await xet(path.join(p, e.name, f));
      }
    } else await xet(p);
  }
  if (!ra.length) return { ok: false, loi: ngoai ? 'Chỉ nhận video ĐÃ XUẤT nằm trong thư viện CT Studio (kéo từ thư mục mục thư viện).' : 'Không thấy tệp .mp4 nào.' };
  return themVao(ra);
}

// ── AI viết nháp ──
const srtThanhChu = (srt: string) => srt.replace(/\r/g, '').split('\n').filter((d) => d.trim() && !/^\d+$/.test(d.trim()) && !/-->/.test(d)).join(' ').replace(/\s+/g, ' ');

function chayClaude(prompt: string, model: string): Promise<string> {
  const claude = timClaude();
  if (!claude) return Promise.reject(new Error('Chưa có Claude Code trên máy (cần để AI viết nháp).'));
  const env: NodeJS.ProcessEnv = { ...process.env, PATH: [path.dirname(claude), process.env.PATH ?? ''].join(path.delimiter) };
  for (const k of ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'ELECTRON_RUN_AS_NODE']) delete env[k];
  return new Promise((resolve, reject) => {
    const cwd = path.join(thuMuc(), 'ai');
    fs.mkdirSync(cwd, { recursive: true });
    const p = spawn(claude, ['-p', prompt, '--output-format', 'json', '--tools', '', '--model', model, '--setting-sources', 'local', '--disable-slash-commands', '--strict-mcp-config'], { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let ra = '';
    let loi = '';
    const h = setTimeout(() => p.kill('SIGTERM'), 180_000);
    p.stdout.on('data', (c: Buffer) => { ra += c.toString(); });
    p.stderr.on('data', (c: Buffer) => { loi = `${loi}${c.toString()}`.slice(-1000); });
    p.on('close', (ma) => {
      clearTimeout(h);
      try { const o = JSON.parse(ra) as { result?: string; is_error?: boolean }; if (o.is_error || typeof o.result !== 'string') throw new Error(o.result ?? 'lỗi'); resolve(o.result); } catch { reject(new Error(`claude thoát mã ${ma}: ${(loi || ra).trim().slice(-300)}`)); }
    });
    p.on('error', (e) => { clearTimeout(h); reject(e); });
  });
}

async function vietAiMot(id: string, model: string): Promise<string | null> {
  const b = hang.lay(id);
  if (!b || !pt) return 'Không có bài.';
  const nenTang = NEN_TANG.filter((nt) => b.nenTang[nt].bat);
  const d = duongDanMuc(pt.goc(), b.mucId);
  const srt = (await docPhuDe(pt.goc(), b.mucId, 'vi')) ?? (await docPhuDe(pt.goc(), b.mucId, 'goc')) ?? '';
  let goi: { tieuDe: string[]; moTa: string; hashtag: string[] } | null = null;
  try { const o = JSON.parse(await fsp.readFile(path.join(d ?? '', 'goi-dang-bai', 'goi-dang-bai.json'), 'utf8')) as Record<string, unknown>; goi = { tieuDe: (o.tieuDe as string[]) ?? [], moTa: String(o.moTa ?? ''), hashtag: (o.hashtag as string[]) ?? [] }; } catch { /* chưa có gói */ }
  const { brand } = await docBrand();
  const doc = !!(b.cao && b.rong && b.cao > b.rong);
  const prompt = promptVietNhap({ kenh: brand.ten, nguoi: brand.lowerThird.ten, tenVideo: b.tenHienThi, thoiLuong: b.thoiLuong, doc, shorts: laShorts(b.rong, b.cao, b.thoiLuong), transcript: srtThanhChu(srt), goi, nenTang });
  const chu = process.env.CTLT_DANG_BAI_AI_GIA === '1' && pt.mock
    ? JSON.stringify(Object.fromEntries(nenTang.map((nt) => [nt, { tieuDe: `${b.tenHienThi} (nháp thử)`, moTa: 'Mình chia sẻ nhanh nội dung video này.', hashtag: ['ctstudio', 'hoclaptrinh'] }])))
    : await chayClaude(prompt, model);
  const kq = docKetQuaAi(chu, nenTang);
  if (!kq) return 'AI trả về không đọc được — thử lại.';
  // Ảnh bìa mặc định: ngang cho YouTube / Facebook / cuongthai, dọc cho Reels / TikTok (nếu có).
  const anh = await dsAnh(id);
  const ngang = anh.find((a) => !a.doc)?.ma ?? anh[0]?.ma ?? null;
  const docA = anh.find((a) => a.doc)?.ma ?? ngang;
  const td: ThayDoiBai = { nenTang: {} };
  for (const nt of nenTang) {
    const x = kq[nt];
    if (!x) continue;
    const cu = b.nenTang[nt].noiDung;
    td.nenTang![nt] = { noiDung: { ...x, anhBia: cu.anhBia ?? (nt === 'instagram' || nt === 'tiktok' ? docA : ngang) } as NoiDung };
  }
  const r = await hang.sua(id, td, 'ai');
  return r.ok ? null : r.loi ?? 'Không lưu được.';
}

// ── Hộp thoại xác nhận native + Touch ID (tuỳ chọn, mặc định TẮT) ──
const tepCaiDat = () => path.join(thuMuc(), 'cai-dat.json');
function docCaiDat(): { touchId: boolean } {
  try { const o = JSON.parse(fs.readFileSync(tepCaiDat(), 'utf8')) as { touchId?: unknown }; return { touchId: o.touchId === true }; } catch { return { touchId: false }; }
}
async function ghiCaiDat(o: { touchId: boolean }): Promise<void> { await fsp.mkdir(thuMuc(), { recursive: true }); await fsp.writeFile(tepCaiDat(), JSON.stringify(o)); }
const coTouchId = () => { try { return process.platform === 'darwin' && systemPreferences.canPromptTouchID(); } catch { return false; } };

function mucXacNhan(ids: string[], ngay: boolean): MucXacNhan[] {
  return ids.map((id) => hang.lay(id)).filter((b): b is NonNullable<typeof b> => !!b).map((b) => ({
    ten: b.tenHienThi,
    gio: ngay ? 'NGAY BÂY GIỜ' : b.gioDang === null ? 'chưa có giờ' : new Date(b.gioDang).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', hour12: false }),
    nenTang: NEN_TANG.filter((nt) => b.nenTang[nt].bat).map((nt) => TEN_NEN_TANG[nt]),
  }));
}
function ptXacNhan(e: IpcMainInvokeEvent): PhuThuocXacNhan {
  const w = BrowserWindow.fromWebContents(e.sender);
  return {
    mock: !!pt?.mock,
    env: process.env,
    ghiLog,
    hoi: async (h) => {
      const o = { type: 'question' as const, title: h.tieuDe, message: h.message, detail: h.detail, buttons: h.buttons, defaultId: h.defaultId, cancelId: h.cancelId, noLink: true };
      return (w ? await dialog.showMessageBox(w, o) : await dialog.showMessageBox(o)).response;
    },
    touchId: { bat: docCaiDat().touchId, coDuoc: coTouchId, hoi: (ly) => systemPreferences.promptTouchID(ly) },
  };
}

// ── launchd ──
const nhanLaunchd = () => (pt?.mock ? `${NHAN_LAUNCHD_DANG_BAI}.thu` : NHAN_LAUNCHD_DANG_BAI);
const tepPlist = () => path.join(os.homedir(), 'Library', 'LaunchAgents', `${nhanLaunchd()}.plist`);
const miEn = () => `gui/${process.getuid?.() ?? 501}`;
const chayLenh = (lenh: string, args: string[]) => new Promise<{ ma: number; ra: string }>((r) => execFile(lenh, args, { timeout: 20_000 }, (e, o, er) => r({ ma: e ? 1 : 0, ra: `${o}${er}` })));
async function daNap(): Promise<boolean> { return process.platform === 'darwin' && (await chayLenh('/bin/launchctl', ['print', `${miEn()}/${nhanLaunchd()}`])).ma === 0; }

async function datLaunchd(bat: boolean): Promise<{ ok: boolean; loi?: string }> {
  if (process.platform !== 'darwin') return { ok: false, loi: 'Đăng bù khi Mac mở lại dùng launchd — chỉ có trên macOS.' };
  if (await daNap()) await chayLenh('/bin/launchctl', ['bootout', `${miEn()}/${nhanLaunchd()}`]);
  if (!bat) { await fsp.rm(tepPlist(), { force: true }); ghiLog('Đã gỡ launchd đăng bù.'); baoDoi(); return { ok: true }; }
  const moiTruong: Record<string, string> = { PATH: '/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin' };
  for (const k of ['CTLT_USER_DATA', 'CTLT_STUDIO_DIR']) if (process.env[k]) moiTruong[k] = process.env[k]!;
  if (pt?.mock && process.env.CTLT_MOCK_MA) moiTruong.CTLT_MOCK_MA = process.env.CTLT_MOCK_MA;
  const lenh = [...(app.isPackaged ? [process.execPath] : [process.execPath, app.getAppPath()]), '--dang-bai', ...(pt?.mock ? ['--mock', '--use-mock-keychain'] : [])];
  await fsp.mkdir(path.dirname(tepPlist()), { recursive: true });
  await fsp.writeFile(tepPlist(), taoPlistDangBai({ nhan: nhanLaunchd(), lenh, moiTruong, nhatKy: tepLog() }));
  const r = await chayLenh('/bin/launchctl', ['bootstrap', miEn(), tepPlist()]);
  if (r.ma !== 0 && !(await daNap())) return { ok: false, loi: `launchctl bootstrap lỗi: ${r.ra.trim().slice(0, 200)}` };
  ghiLog(`Đã cài launchd đăng bù (${tepPlist()}).`);
  baoDoi();
  return { ok: true };
}

// ── Trạng thái ──
async function trangThai(): Promise<TrangThaiDangBai> {
  const ds = hang.danhSach();
  const url: Record<string, string> = {};
  for (const b of ds) url[b.id] = `ctlt-media://thu-vien/${encodeURIComponent(b.mucId)}/${encodeURIComponent(b.tep)}`;
  return {
    bai: ds,
    ketNoi: Object.fromEntries(NHOM_BI_MAT.map((n) => [n, kho.tomTat(n)])) as TrangThaiDangBai['ketNoi'],
    cuongThai: { ketNoi: !!pt?.cuongThai.coMa() },
    launchd: { bat: fs.existsSync(tepPlist()) && await daNap(), plist: tepPlist(), hoTro: process.platform === 'darwin' },
    canMayBat: canMayBat(ds, Date.now()),
    url,
    mock: !!pt?.mock,
    touchId: { bat: docCaiDat().touchId, coDuoc: coTouchId() },
  };
}

const laNhom = (v: unknown): v is NhomKetNoi => v === 'google' || v === 'meta' || v === 'tiktok';
const laNt = (v: unknown): v is NenTang => (NEN_TANG as unknown[]).includes(v);
const chuoi = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : undefined);

/** Gọi TRƯỚC khi tạo cửa sổ (để theo dõi thao tác thật từ đầu). */
export function khoiTaoDangBai(p: PhuThuocDangBai): void {
  pt = p;
  kho = new KhoBiMat(thuMuc(), {
    // App thử không đụng Keychain thật của user (cheDoThu.dungKeychain) ⇒ coi như không mã hoá được.
    coDuoc: () => { if (!dungKeychain(laAppThu({ argv: process.argv, env: process.env, userData: app.getPath('userData') }))) return false; try { return safeStorage.isEncryptionAvailable(); } catch { return false; } },
    ma: (s) => safeStorage.encryptString(s),
    giai: (b) => safeStorage.decryptString(b),
  });
  if (p.mock && p.gocGia) datGocGia(p.gocGia);
  hang = new HangDang({
    thuMuc: thuMuc(), tepCua, anhCua, baoDoi, ghiLog,
    dang: (v) => dangLen(v, kho, p.cuongThai),
  });
  app.on('web-contents-created', (_e, wc) => theoDoiThaoTac(wc));
}

export function dangKyIpcDangBai(xuLy: XuLy, ipcMain: IpcMain): void {
  const moTrinhDuyet = async (url: string) => {
    if (pt?.mock) { await fetch(url, { redirect: 'follow' }).catch(() => undefined); return; } // máy chủ giả tự "đồng ý" rồi chuyển về loopback
    await shell.openExternal(url);
  };
  xuLy(K.ds, () => trangThai());
  xuLy(K.dsThuVien, async (): Promise<BanXuatChon[]> => {
    const trong = new Set(hang.danhSach().map((b) => `${b.mucId}/${b.tep}`));
    return (await dsBanXuat()).sort((a, b) => b.luc - a.luc).map((x) => ({ ...x, url: `ctlt-media://thu-vien/${encodeURIComponent(x.mucId)}/${encodeURIComponent(x.tep)}`, daTrongHang: trong.has(`${x.mucId}/${x.tep}`) }));
  });
  xuLy(K.themBanXuat, (ds: unknown) => themVao((Array.isArray(ds) ? ds : []).filter((x): x is { mucId: string; tep: string } => !!x && typeof x.mucId === 'string' && typeof x.tep === 'string')));
  xuLy(K.themTep, (ds: unknown) => themTep(ds));
  xuLy(K.sua, async (id: unknown, td: unknown) => {
    if (typeof id !== 'string' || !td || typeof td !== 'object') return { ok: false, loi: 'Dữ liệu sửa không hợp lệ.' };
    const o = td as Record<string, unknown>;
    const ra: ThayDoiBai = {};
    if (o.gioDang === null || (typeof o.gioDang === 'number' && Number.isFinite(o.gioDang))) ra.gioDang = o.gioDang as number | null;
    if (o.cheDo === 'lich' || o.cheDo === 'ngay') ra.cheDo = o.cheDo;
    if (typeof o.tenHienThi === 'string') ra.tenHienThi = o.tenHienThi;
    if (o.nenTang && typeof o.nenTang === 'object') {
      ra.nenTang = {};
      for (const [k, v] of Object.entries(o.nenTang as Record<string, unknown>)) {
        if (!laNt(k) || !v || typeof v !== 'object') continue;
        const x = v as Record<string, unknown>;
        ra.nenTang[k] = { ...(typeof x.bat === 'boolean' ? { bat: x.bat } : {}), ...(x.noiDung && typeof x.noiDung === 'object' ? { noiDung: chuanHoaNoiDung({ ...hang.lay(id)?.nenTang[k].noiDung, ...(x.noiDung as object) }) } : {}) };
      }
    }
    return hang.sua(id, ra, 'tay');
  });
  xuLy(K.xoa, (id: unknown) => (typeof id === 'string' ? hang.xoa(id) : { ok: false }));
  xuLy(K.vietAi, async (ids: unknown, model: unknown) => {
    const ds = (Array.isArray(ids) ? ids : []).filter((x): x is string => typeof x === 'string').slice(0, 20);
    const m = typeof model === 'string' && /^[a-z0-9.-]{2,40}$/.test(model) ? model : 'haiku';
    let xong = 0;
    const loi: string[] = [];
    for (const id of ds) { try { const l = await vietAiMot(id, m); if (l) loi.push(l); else xong += 1; } catch (e) { loi.push((e as Error).message); } }
    return { ok: !loi.length, xong, ...(loi.length ? { loi: loi[0] } : {}) };
  });
  xuLy(K.dsAnh, (id: unknown) => (typeof id === 'string' ? dsAnh(id) : []));
  xuLy(K.moPhieu, (ids: unknown) => { const p = hang.moPhieu((Array.isArray(ids) ? ids : []).filter((x): x is string => typeof x === 'string')); return { ma: p.ma, het: p.het }; });
  // Duyệt / đăng ngay: cần event.sender ⇒ đăng ký trực tiếp, cùng luật kiểm nguồn như xuLy.
  // Duyệt / đăng ngay: cú bấm thật trong trang CHƯA đủ (CDP giả lập được) ⇒ bước cuối là hộp thoại NATIVE do main mở;
  // giấy duyệt chỉ cấp khi người bấm nút duyệt trong hộp thoại đó (xacNhan.ts).
  ipcMain.handle(K.duyet, async (e, ma: unknown, ids: unknown) => {
    if (!pt?.laGocApp(e.senderFrame?.url)) throw new Error('IPC bị từ chối');
    if (!coThaoTacThat(e)) return { ok: false, loi: 'Duyệt phải là cú bấm / phím thật của người trong cửa sổ app.' };
    const ds = (Array.isArray(ids) ? ids : []).filter((x): x is string => typeof x === 'string');
    try {
      const xn = await hoiXacNhan('duyet', mucXacNhan(ds, false), ptXacNhan(e));
      if (!xn) return { ok: false, loi: 'Đã huỷ — chưa duyệt bài nào.' };
      return { ok: true, ...(await hang.duyet(String(ma), ds, xn)) };
    } catch (er) { return { ok: false, loi: (er as Error).message }; }
  });
  ipcMain.handle(K.dangNgay, async (e, ma: unknown, id: unknown) => {
    if (!pt?.laGocApp(e.senderFrame?.url)) throw new Error('IPC bị từ chối');
    if (!coThaoTacThat(e)) return { ok: false, loi: 'Đăng ngay phải là cú bấm / phím thật của người trong cửa sổ app.' };
    try {
      const xn = await hoiXacNhan('dang-ngay', mucXacNhan([String(id)], true), ptXacNhan(e));
      if (!xn) return { ok: false, loi: 'Đã huỷ — chưa đăng.' };
      return await hang.dangNgay(String(ma), String(id), xn);
    } catch (er) { return { ok: false, loi: (er as Error).message }; }
  });
  xuLy(K.touchId, async (bat: unknown) => { await ghiCaiDat({ touchId: bat === true }); baoDoi(); return { ok: true }; });
  xuLy(K.xepLich, async (ids: unknown, o: unknown) => {
    const ds = (Array.isArray(ids) ? ids : []).filter((x): x is string => typeof x === 'string');
    const x = (o && typeof o === 'object' ? o : {}) as Record<string, unknown>;
    const gio = Number(x.gio); const phut = Number(x.phut);
    if (!Number.isInteger(gio) || gio < 0 || gio > 23 || !Number.isInteger(phut) || phut < 0 || phut > 59) return { ok: false, loi: 'Giờ không hợp lệ.' };
    const khac = hang.danhSach().filter((b) => !ds.includes(b.id) && b.gioDang !== null).map((b) => b.gioDang!);
    const lich = xepLichHangNgay(ds, { gio, phut, cachNgay: typeof x.cachNgay === 'number' ? x.cachNgay : 1, ngayDaCo: khac }, Date.now());
    const loi: string[] = [];
    for (const id of ds) { const r = await hang.sua(id, { gioDang: lich[id], cheDo: 'lich' }); if (!r.ok && r.loi) loi.push(r.loi); }
    return loi.length ? { ok: false, loi: loi[0] } : { ok: true };
  });
  xuLy(K.thuLai, (id: unknown, nt: unknown) => (typeof id === 'string' && laNt(nt) ? hang.thuLai(id, nt) : { ok: false }));
  xuLy(K.datUngDung, async (nhom: unknown, o: unknown) => {
    if (!laNhom(nhom) || !o || typeof o !== 'object') return { ok: false, loi: 'Dữ liệu không hợp lệ.' };
    const x = o as Record<string, unknown>;
    const cong = Number(x.cong);
    await kho.ghi(nhom, {
      ...(chuoi(x.clientId, 300) ? { clientId: chuoi(x.clientId, 300) } : {}),
      ...(chuoi(x.clientSecret, 300) ? { clientSecret: chuoi(x.clientSecret, 300) } : {}),
      ...(Number.isInteger(cong) && cong >= 1024 && cong <= 65535 ? { cong } : {}),
    });
    baoDoi();
    return { ok: true };
  });
  xuLy(K.ketNoi, async (nhom: unknown) => {
    if (!laNhom(nhom)) return { ok: false, loi: 'Nền tảng không hợp lệ.' };
    try { const ten = await ketNoi(nhom, { kho, moTrinhDuyet }); ghiLog(`Đã kết nối ${nhom}: ${ten}`); baoDoi(); return { ok: true, ten }; } catch (e) { return { ok: false, loi: (e as Error).message }; }
  });
  xuLy(K.ngat, async (nhom: unknown) => { if (laNhom(nhom)) await kho.ngat(nhom); baoDoi(); return { ok: true }; });
  xuLy(K.launchd, (bat: unknown) => datLaunchd(bat === true));
  xuLy(K.mcp, (o: unknown) => xuLyMcpDangBai(o, { hang, dsBanXuat, them: themDo }));
  // Hẹn giờ: mỗi 30 s khi app mở.
  const luot = () => { hang.chay().catch((e: Error) => ghiLog(`Lượt hẹn giờ lỗi: ${e.message.slice(0, 300)}`)); };
  setInterval(luot, 30_000);
  setTimeout(luot, 5000);
}

/** Công cụ cấp app cho Claude Code ngoài app (không cần trình dựng). */
export async function xuLyCongCuDangBaiApp(ten: string, o: unknown): Promise<{ ketQua?: unknown; loi?: string } | null> {
  if (ten !== 'hang_dang_bai' || !pt) return null;
  return xuLyMcpDangBai(o, { hang, dsBanXuat, them: themDo });
}

/** launchd gọi khi app đang mở (second-instance) ⇒ chạy một lượt ngay. */
export function chayDenHanDangBai(): Promise<void> { return hang ? hang.chay() : Promise.resolve(); }

/** Chế độ nền `--dang-bai` (launchd): một lượt đăng bù các bài đã duyệt tới giờ, rồi thoát. */
export async function chayNenDangBai(): Promise<void> {
  ghiLog('Lượt nền (launchd) bắt đầu.');
  await hang.chay();
  ghiLog('Lượt nền xong.');
}
