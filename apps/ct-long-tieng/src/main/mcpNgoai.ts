/**
 * "Kết nối Claude Code" (H3): cho Claude Code CHẠY NGOÀI app (terminal của người dùng) điều khiển trình dựng qua
 * chính MCP của Trợ lý (`resources/mcp/tro-ly-mcp.cjs`).
 *
 * - Bật một lần trong Cài đặt ⇒ ghi cờ `userData/mcp-ngoai/bat`. Từ đó mỗi lần app chạy: mở cầu HTTP 127.0.0.1 (cổng
 *   ngẫu nhiên) + khoá ngẫu nhiên MỚI, ghi `{url, khoa}` vào `userData/mcp-ngoai/cau.json` (quyền 600). MCP đọc tệp
 *   này ở MỖI lời gọi (biến `CTLT_CAU_TEP`) ⇒ khoá không bao giờ nằm trong cấu hình của claude, app khởi động lại đổi
 *   cổng/khoá vẫn chạy. App thoát ⇒ xoá tệp ⇒ công cụ báo "mở app CT Studio".
 * - Công cụ CẤP APP (không cần trình dựng đang mở): danh_sach_muc, mo_du_an, trang_thai_app — xử lý ngay ở main.
 *   Công cụ còn lại đi tới renderer; chưa mở dự án nào ⇒ báo lỗi NGAY (trước đây đợi hết hạn công cụ, tới 30 phút).
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { app } from 'electron';
import { kiemMucId, type MucThuVien } from '../shared/ipc';
import { xuLyCongCuNhacChu } from './nhacChu';
import { xuLyCongCuCongThuc } from './congThuc';
import { xuLyCongCuDangBaiApp } from './dangBai';
import { doiMucCuaSoChinh } from './huyTheoMuc';

export interface TrangThaiMcpNgoai {
  bat: boolean;
  /** Lệnh dán vào terminal: `claude mcp add …` (không chứa khoá). */
  lenh: string;
  /** Cấu hình JSON cho `.mcp.json` / `claude --mcp-config`. */
  cauHinh: string;
  tepCau: string;
  mcpJs: string;
  /** Dùng `node` của máy (true) hay chính app chạy chế độ node (false — máy không có node). */
  dungNode: boolean;
  /** Cầu đang mở và tệp cầu đã ghi. */
  dangNghe: boolean;
  /** App đang chạy từ chỗ tạm (DMG / App Translocation) ⇒ đường dẫn trong lệnh sẽ hỏng sau này. */
  canhBao?: string;
}

type KetQua = { ketQua?: unknown; loi?: string };

export interface PhuThuocMcpNgoai {
  moCau: () => Promise<{ url: string; khoa: string }>;
  quetThuVien: () => Promise<MucThuVien[]>;
  /** Mở trình dựng của mục trong cửa sổ chính (hiện cửa sổ nếu đang ẩn, không cướp tiêu điểm). */
  moDung: (mucId: string) => boolean;
  /** Gọi công cụ trong renderer của cửa sổ chính. */
  goiRenderer: (ten: string, thamSo: unknown, hetGio?: number) => Promise<KetQua>;
}

const TEN_MCP = 'ctstudio';
const thuMuc = (): string => path.join(app.getPath('userData'), 'mcp-ngoai');
const tepCo = (): string => path.join(thuMuc(), 'bat');
export const tepCauMcp = (): string => path.join(thuMuc(), 'cau.json');

let pt: PhuThuocMcpNgoai | null = null;
/** Mục đang mở trong trình dựng của cửa sổ chính (null = không ở trang dựng). */
let trinhDungMo: string | null = null;
let doiMo: Array<(id: string | null) => void> = [];

/** Mục cửa sổ chính đang mở trong trình dựng (khoá mục của hàng đợi đêm đọc). */
export const layTrinhDungMo = (): string | null => trinhDungMo;

export function datTrinhDungMo(mucId: string | null): void {
  trinhDungMo = mucId;
  doiMucCuaSoChinh(mucId); // rời mục ⇒ huỷ việc nặng ở main của mục cũ (CHEO)
  const ds = doiMo;
  doiMo = [];
  for (const f of ds) f(mucId);
}

export function mcpNgoaiDangBat(): boolean { return fs.existsSync(tepCo()); }

function duongDanMcpJs(): string {
  return path.join(app.getAppPath(), 'resources', 'mcp', 'tro-ly-mcp.cjs').replace(`app.asar${path.sep}`, `app.asar.unpacked${path.sep}`);
}

function timNode(): string | null {
  const ds = [...(process.env.PATH ?? '').split(path.delimiter), '/opt/homebrew/bin', '/usr/local/bin', path.join(os.homedir(), '.volta', 'bin')];
  for (const d of ds) { const p = path.join(d, process.platform === 'win32' ? 'node.exe' : 'node'); if (d && fs.existsSync(p)) return p; }
  return null;
}

const ngoac = (s: string): string => (/^[\w./:@=-]+$/.test(s) ? s : `"${s.replace(/(["\\$`])/g, '\\$1')}"`);

export function trangThaiMcpNgoai(): TrangThaiMcpNgoai {
  const mcpJs = duongDanMcpJs();
  const tepCau = tepCauMcp();
  const dungNode = !!timNode();
  const lenhChay = dungNode ? 'node' : process.execPath;
  const env: Record<string, string> = { CTLT_CAU_TEP: tepCau, ...(dungNode ? {} : { ELECTRON_RUN_AS_NODE: '1' }) };
  const lenh = ['claude mcp add', TEN_MCP, '--scope user', ...Object.entries(env).map(([k, v]) => `-e ${k}=${ngoac(v)}`), '--', ngoac(lenhChay), ngoac(mcpJs)].join(' ');
  const cauHinh = JSON.stringify({ mcpServers: { [TEN_MCP]: { type: 'stdio', command: lenhChay, args: [mcpJs], env } } }, null, 2);
  const canhBao = /\/AppTranslocation\/|^\/Volumes\//.test(mcpJs) ? 'App đang chạy từ ổ DMG / chỗ tạm của macOS — kéo app vào Applications, mở lại rồi mới chép lệnh (không thì đường dẫn trong lệnh sẽ mất).' : undefined;
  return { bat: mcpNgoaiDangBat(), lenh, cauHinh, tepCau, mcpJs, dungNode, dangNghe: mcpNgoaiDangBat() && fs.existsSync(tepCau), ...(canhBao ? { canhBao } : {}) };
}

async function ghiTepCau(): Promise<void> {
  if (!pt) return;
  const { url, khoa } = await pt.moCau();
  await fsp.mkdir(thuMuc(), { recursive: true, mode: 0o700 });
  const tam = `${tepCauMcp()}.${process.pid}.tam`;
  await fsp.writeFile(tam, JSON.stringify({ url, khoa, pid: process.pid }), { mode: 0o600 });
  await fsp.rename(tam, tepCauMcp());
}

/** Gọi lúc app sẵn sàng: nhớ phụ thuộc, và nếu người dùng đã bật thì mở cầu + ghi tệp cầu. */
export async function khoiTaoMcpNgoai(p: PhuThuocMcpNgoai): Promise<void> {
  pt = p;
  if (mcpNgoaiDangBat()) await ghiTepCau().catch((e: Error) => console.warn('[mcp-ngoai] không mở được cầu:', e.message));
}

export async function datMcpNgoai(bat: boolean): Promise<TrangThaiMcpNgoai> {
  await fsp.mkdir(thuMuc(), { recursive: true, mode: 0o700 });
  if (bat) {
    await fsp.writeFile(tepCo(), '1', { mode: 0o600 });
    await ghiTepCau();
  } else {
    await fsp.rm(tepCo(), { force: true });
    await fsp.rm(tepCauMcp(), { force: true });
  }
  return trangThaiMcpNgoai();
}

/** App thoát ⇒ xoá tệp cầu (chỉ khi tệp là của chính tiến trình này). Đồng bộ vì gọi trong will-quit. */
export function donMcpNgoai(): void {
  try {
    const o = JSON.parse(fs.readFileSync(tepCauMcp(), 'utf8')) as { pid?: number };
    if (o.pid === process.pid) fs.rmSync(tepCauMcp(), { force: true });
  } catch { /* không có tệp */ }
}

const CHUA_MO = 'Chưa mở dự án nào trong app CT Studio. Gọi danh_sach_muc để lấy id rồi mo_du_an { id } (hoặc mở một dự án trong app), sau đó gọi lại.';

function choMo(mucId: string, ms: number): Promise<boolean> {
  if (trinhDungMo === mucId) return Promise.resolve(true);
  return new Promise((r) => {
    const h = setTimeout(() => { doiMo = doiMo.filter((f) => f !== nghe); r(false); }, ms);
    const nghe = (id: string | null) => { if (id === mucId) { clearTimeout(h); r(true); } else doiMo.push(nghe); };
    doiMo.push(nghe);
  });
}

function tomTatMuc(m: MucThuVien): Record<string, unknown> {
  return {
    id: m.id, ten: m.tieuDe, ngay: m.ngay, loai: m.loai, thoiLuong: m.thoiLuong != null ? Math.round(m.thoiLuong * 10) / 10 : null,
    coLoi: m.coPhuDeVi || m.coPhuDeGoc, daChinhSua: m.daChinhSua,
  };
}

const bo = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

/**
 * Công cụ cấp app. Trả `null` ⇒ không phải công cụ cấp app, chuyển cho renderer (kèm kiểm "đã mở dự án chưa").
 */
export async function xuLyCongCuApp(ten: string, thamSo: unknown, hetGio?: number): Promise<KetQua> {
  if (!pt) return { loi: 'App đang khởi động — thử lại sau vài giây.' };
  const o = (thamSo && typeof thamSo === 'object' ? thamSo : {}) as Record<string, unknown>;
  if (ten === 'trang_thai_app') {
    return { ketQua: { dangMo: trinhDungMo, goiY: trinhDungMo ? 'Trình dựng đang mở mục trên — gọi các công cụ dựng được ngay.' : CHUA_MO } };
  }
  if (ten === 'danh_sach_muc') {
    const tim = typeof o.tim === 'string' ? bo(o.tim.trim()) : '';
    const ds = (await pt.quetThuVien()).filter((m) => !tim || bo(`${m.tieuDe} ${m.id}`).includes(tim));
    const gioiHan = typeof o.gioiHan === 'number' && o.gioiHan > 0 ? Math.min(200, Math.floor(o.gioiHan)) : 50;
    return { ketQua: { dangMo: trinhDungMo, tong: ds.length, muc: ds.slice(0, gioiHan).map(tomTatMuc) } };
  }
  if (ten === 'mo_du_an') {
    const id = kiemMucId(o.id);
    if (!id) return { loi: 'Thiếu hoặc sai id — lấy id (tên thư mục) bằng danh_sach_muc.' };
    const ds = await pt.quetThuVien();
    const m = ds.find((x) => x.id === id);
    if (!m) {
      const gan = ds.filter((x) => bo(x.tieuDe).includes(bo(id)) || bo(x.id).includes(bo(id))).slice(0, 5).map((x) => x.id);
      return { loi: `Không có mục "${id}" trong thư viện.${gan.length ? ` Có phải: ${gan.join(' | ')}?` : ' Gọi danh_sach_muc { tim } để tìm.'}` };
    }
    if (trinhDungMo !== id) {
      if (!pt.moDung(id)) return { loi: 'Cửa sổ app chưa sẵn sàng — thử lại sau vài giây.' };
      if (!(await choMo(id, 20_000))) return { loi: 'App không mở được trình dựng cho mục này (quá 20 giây).' };
    }
    // Trình dựng đăng ký trước khi dự án nạp xong ⇒ đợi doc_du_an trả lời thật.
    const den = Date.now() + 30_000;
    for (;;) {
      const r = await pt.goiRenderer('doc_du_an', {}, 10_000);
      if (!r.loi) {
        const d = (r.ketQua ?? {}) as Record<string, unknown>;
        return { ketQua: { daMo: id, ten: m.tieuDe, thoiLuong: m.thoiLuong, tongDai: d.tongDai, xuat: d.xuat, soClip: Array.isArray(d.chuoi) ? d.chuoi.length : undefined, soLop: Array.isArray(d.lop) ? d.lop.length : undefined, goiY: 'Đã mở. Gọi doc_du_an để xem chi tiết.' } };
      }
      if (Date.now() > den || !/chưa nạp/i.test(r.loi)) return { loi: `Đã mở trình dựng nhưng dự án chưa sẵn sàng: ${r.loi}` };
      await new Promise((x) => setTimeout(x, 400));
    }
  }
  const nhacChu = await xuLyCongCuNhacChu(ten, o); // máy nhắc chữ: cấp app, không cần trình dựng
  if (nhacChu) return nhacChu;
  const dangBai = await xuLyCongCuDangBaiApp(ten, o); // hàng đợi đăng bài: cấp app (xem / thêm / sửa nháp — không duyệt)
  if (dangBai) return dangBai;
  const congThuc = await xuLyCongCuCongThuc(ten, !!trinhDungMo); // danh_sach_cong_thuc khi chưa mở dự án
  if (congThuc) return congThuc;
  if (!trinhDungMo) return { loi: CHUA_MO };
  return pt.goiRenderer(ten, thamSo, hetGio);
}
