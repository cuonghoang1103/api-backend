/**
 * Trợ lý AI — bộ não CuongMini (máy chủ cuongthai.com), cho máy KHÔNG cài Claude Code (15/12/2026).
 *
 * Khác đường `claude -p` (troLy.ts) ở chỗ ai giữ vòng lặp: ở đây MAIN giữ hội thoại theo phiên và gọi
 * `POST /api/v1/long-tieng/tro-ly/turn` bằng mã kết nối `ctlt_` đã lưu (kho khoá hệ điều hành — renderer không bao giờ
 * cầm). Máy chủ giữ khoá LLM + prompt + danh sách trắng tool; app KHÔNG BAO GIỜ cầm khoá LLM.
 *
 * Tool chạy y như claude CLI chạy: main là một khách MCP của chính `resources/mcp/tro-ly-mcp.cjs` (cùng bộ tool,
 * cùng thời hạn từng tool, cùng cách đổi ảnh khung hình) ⇒ cầu HTTP 127.0.0.1 ⇒ renderer `xuLyCongCuTroLy` ⇒ lớp lệnh.
 */
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import path from 'node:path';
import { app } from 'electron';
import type { ApiLongTieng } from './api';
import { HUONG_DAN, moCau } from './troLy';
import { layTrinhDungMo } from './mcpNgoai';
import { chayCauHoi, docSse, tuKetQuaMcp, type CongCuMcp, type TinCuongMini } from './vongCuongMini';

let api: ApiLongTieng | null = null;
export function datApiCuongMini(a: ApiLongTieng): void { api = a; }

/** Có dùng được bộ não máy chủ không (đã dán mã kết nối). */
export function coCuongMini(): boolean { return !!api?.coMa; }

/**
 * Bộ não CuongMini dùng được không: có mã kết nối + máy chủ có tuyến + admin chưa tắt. Nhớ 60 s; lỗi mạng ⇒ giữ kết
 * quả cũ (lần đầu: coi như có nếu đã có mã — lỗi thật sẽ hiện ở câu hỏi).
 */
let nhoTrangThai: { luc: number; v: { co: boolean; cau?: string } } | null = null;
export async function trangThaiCuongMini(): Promise<{ co: boolean; cau?: string }> {
  if (!api?.coMa) return { co: false };
  if (nhoTrangThai && Date.now() - nhoTrangThai.luc < 60_000) return nhoTrangThai.v;
  try {
    const t = await api.troLyTrangThai();
    const v = !t.coTuyen ? { co: false, cau: 'Máy chủ chưa có Trợ lý CuongMini (chưa cập nhật).' } : t.bat ? { co: true } : { co: false, ...(t.cau ? { cau: t.cau } : {}) };
    nhoTrangThai = { luc: Date.now(), v };
    return v;
  } catch {
    return nhoTrangThai?.v ?? { co: true };
  }
}

// ── Khách MCP tới tro-ly-mcp.cjs (một tiến trình, sống tới khi app thoát) ──

class KhachMcp {
  private p: ChildProcessWithoutNullStreams | null = null;
  private dem = '';
  private so = 0;
  private cho = new Map<number, { ok: (v: unknown) => void; hong: (e: Error) => void }>();
  private congCu: CongCuMcp[] | null = null;

  private async moi(): Promise<void> {
    if (this.p && this.p.exitCode === null && !this.p.killed) return;
    const { url, khoa } = await moCau();
    const js = path.join(app.getAppPath(), 'resources', 'mcp', 'tro-ly-mcp.cjs').replace(`app.asar${path.sep}`, `app.asar.unpacked${path.sep}`);
    const p = spawn(process.execPath, [js], { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1', CTLT_CAU: url, CTLT_KHOA: khoa }, stdio: ['pipe', 'pipe', 'pipe'] });
    this.p = p;
    this.dem = '';
    this.congCu = null;
    p.stdout.setEncoding('utf8');
    p.stdout.on('data', (c: string) => {
      this.dem += c;
      let i: number;
      while ((i = this.dem.indexOf('\n')) >= 0) {
        const d = this.dem.slice(0, i).trim();
        this.dem = this.dem.slice(i + 1);
        if (!d) continue;
        try {
          const m = JSON.parse(d) as { id?: number; result?: unknown; error?: { message?: string } };
          const w = typeof m.id === 'number' ? this.cho.get(m.id) : undefined;
          if (!w) continue;
          this.cho.delete(m.id!);
          if (m.error) w.hong(new Error(m.error.message ?? 'Lỗi MCP.')); else w.ok(m.result);
        } catch { /* dòng không phải JSON */ }
      }
    });
    p.stderr.on('data', () => { /* nhật ký của MCP — bỏ */ });
    p.on('exit', () => {
      if (this.p === p) this.p = null;
      for (const w of this.cho.values()) w.hong(new Error('Công cụ trình dựng đã dừng.'));
      this.cho.clear();
    });
    await this.goi('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'ctlt-cuongmini', version: '1' } }, 15_000);
  }

  private goi(method: string, params: unknown, hetGio: number): Promise<unknown> {
    const p = this.p;
    if (!p) return Promise.reject(new Error('Công cụ trình dựng chưa chạy.'));
    const id = ++this.so;
    return new Promise((ok, hong) => {
      const h = setTimeout(() => { this.cho.delete(id); hong(new Error('Công cụ không trả lời kịp.')); }, hetGio);
      this.cho.set(id, { ok: (v) => { clearTimeout(h); ok(v); }, hong: (e) => { clearTimeout(h); hong(e); } });
      p.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
    });
  }

  async dsCongCu(): Promise<CongCuMcp[]> {
    await this.moi();
    if (!this.congCu) {
      const r = await this.goi('tools/list', {}, 15_000) as { tools?: CongCuMcp[] };
      this.congCu = Array.isArray(r?.tools) ? r.tools : [];
    }
    return this.congCu;
  }

  /** Thời hạn từng tool do tro-ly-mcp.cjs lo (≤ 30 phút với tu_dung); đây chỉ là lưới ngoài cùng. */
  async goiCongCu(ten: string, thamSo: Record<string, unknown>) {
    await this.moi();
    return tuKetQuaMcp(await this.goi('tools/call', { name: ten, arguments: thamSo }, 35 * 60_000));
  }
}

const mcp = new KhachMcp();

// ── Phiên ──

const hoiThoai = new Map<string, TinCuongMini[]>();
const dangChay = new Map<string, AbortController>();

export function huyCuongMini(phien: string): void { dangChay.get(phien)?.abort(); }

function ngayGio() {
  const d = new Date();
  const ngay = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return { ngay, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Ho_Chi_Minh', lechPhut: -d.getTimezoneOffset() };
}

/** Một câu hỏi. Cùng chữ ký trả về với `hoiTroLy` để renderer dùng chung. */
export async function hoiCuongMini(cau: string, phien: string, tiep: boolean, bao: (su: unknown) => void): Promise<{ ok: boolean; loi?: string; phien?: string }> {
  const a = api;
  if (!a?.coMa) return { ok: false, loi: 'Chưa kết nối máy chủ — dán mã kết nối ở Cài đặt để dùng CuongMini.', phien };
  if (dangChay.has(phien)) return { ok: false, loi: 'Câu trước vẫn đang chạy.', phien };
  if (!tiep || !hoiThoai.has(phien)) hoiThoai.set(phien, []);
  if (hoiThoai.size > 30) hoiThoai.delete(hoiThoai.keys().next().value!);
  const dk = new AbortController();
  dangChay.set(phien, dk);
  try {
    const congCu = await mcp.dsCongCu();
    // Lượt gắn với mục đang mở lúc hỏi (CHEO): mọi lời gọi mang mucId ⇒ đổi dự án giữa lượt thì app từ chối.
    const muc = layTrinhDungMo();
    if (!congCu.length) return { ok: false, loi: 'Không nạp được công cụ của trình dựng.', phien };
    const kq = await chayCauHoi({
      hoiThoai: hoiThoai.get(phien)!, cau: cau.slice(0, 8000), congCu, huongDan: HUONG_DAN, phien, signal: dk.signal, ngayGio: ngayGio(),
      pt: {
        goiLuot: async (than, nhan, signal) => docSse(await a.troLyTurn(than, signal), nhan),
        goiCongCu: (ten, thamSo) => mcp.goiCongCu(ten, muc && thamSo.mucId === undefined ? { ...thamSo, mucId: muc } : thamSo),
        bao,
      },
    });
    return { ...kq, phien };
  } catch (e) {
    return { ok: false, loi: dk.signal.aborted ? 'Đã dừng.' : (e as Error).message, phien };
  } finally {
    dangChay.delete(phien);
  }
}
