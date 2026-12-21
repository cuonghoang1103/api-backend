/**
 * BẢN XUẤT của dự án 0.3.0 mở ở HEAD: đối số ffmpeg mà `xuatMo` + `xuatChay` dựng phải GIỐNG bản 0.3.0 đã dựng
 * (`__fixtures__/du-an-0.3.0/*.xuat-0.3.0.json`, chụp bằng chính trinhDung.ts của 996482a11 — scripts/chuyen-doi-030).
 * ffmpeg / thư viện / kho được giả (không mã hoá thật); mọi đường dẫn tạm đã thay bằng nhãn.
 *
 * - Dự án KHÔNG dùng tính năng mới ("don-gian…", "moi-tao-trong"): giống HỆT từng đối số.
 * - Dự án dùng đủ tính năng 0.3.0 ("ex-day-du", "reel-multicam-doc"): giống sau khi quy về dạng chuẩn ĐÚNG các thay đổi có chủ ý:
 *   1. lut3d `interp=trilinear` → `tetrahedral` (45084ea87 J6 / 0d146ca08 MAU — nội suy tứ diện, cùng tệp .cube, cùng mã băm nội dung).
 *   2. Khâu mặt nạ lớp màu J6 kết thúc theo độ dài clip (45084ea87: `loop=-1` + `blend` ⇒ `loop=<số khung>` + `trim`) — các chuỗi
 *      dựng mặt nạ (`mergeplanes` / `maskedmerge` / split nhánh mặt nạ) được bỏ khỏi phép so; đầu ra `ml*_o*` vẫn so.
 *   3. `afifo` chèn sau nhánh tách kênh trước `amix` (8b51cd08a K5 — đo kênh không treo); bỏ `afifo` rồi so.
 *   4. Bước tốc độ / tay cầm chuyển cảnh: `split` + nhiều `trim` + `concat` ⇒ MỘT `trim` + `setpts` từng khúc + `tpad` giữ khung cuối
 *      (7b3fbb67e J7, 20b6819bc K2) — quy cả hai về (đầu, cuối, danh sách tốc độ) rồi so.
 *   5. Luồng hình mỗi clip cắt theo SỐ KHUNG trên lưới cả bài thay vì `trim=duration` (KHUNG043: `tpad` giữ khung cuối +
 *      `trim=end_frame`) — áp cho CẢ hai nhóm dự án; quy cả hai về `CAT_KHUNG` rồi so.
 *   6. Chống rung `deshake=rx=24:ry=24` ⇒ `rx=32:ry=32` (0.4.3 — ffmpeg bắt bội số của 16, 24 làm hỏng cả bản xuất); quy về `rx=*:ry=*`.
 *   7. KHUNG047 (0.4.7): (a) đoạn tốc độ liền nhau CÙNG tốc độ gộp làm một (tay cầm của clip tốc độ 1 ⇒ không lọc gì, đọc thẳng
 *      `[N:v]`); (b) offset của xfade đặt đúng mép ô lưới cả bài (`offsetXfade` — trước đó lệch lưới làm clip sau chuyển cảnh
 *      vào trễ một khung). Quy (a) về danh sách tốc độ đã gộp + bỏ BUOC toàn tốc độ 1 từ 0; (b) quy offset cũ qua `offsetXfade`.
 *   8. KHUNGVP (21/12/2026): video phủ đặt giờ bằng `setpts` TRƯỚC `fps` (giữ phần lẻ ⇒ khung đầu đúng ô lưới) thay `setpts=PTS+X/TB`
 *      sau cùng; giữ khung cuối bằng `tpad`; cửa hiện `between(t,a,b)` ⇒ nửa mở `gte(t,a−0,0005)*lt(t,b−0,0005)`. Quy cả hai về
 *      `VP_DAU`/`VP_CUOI`/`CUA(a,b)` (giờ bắt đầu vẫn được so qua `CUA`).
 *   Mọi chuỗi còn lại (đầu vào, -ss/-t, màu, look, video phủ, phụ đề, tiếng, mixer, LUFS, mã hoá) phải giống hệt.
 * - Máy có rubberband thì clip đổi tốc độ đi rubberband thay atempo (J7, có chủ ý) — phép so đặt "không rubberband" như 0.3.0.
 */
import { offsetXfade } from '../shared/khungXuat';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import { describe, expect, it, vi } from 'vitest';
import { chuanDuongDan, chupLenhXuat, dacTinhGia, taoThuVienGia, type ModTrinhDung } from '../../scripts/chuyen-doi-030/chupXuat';

const UD = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-chuyen-ud-'));
const daChup: string[][] = [];

vi.mock('electron', () => ({
  app: { getPath: () => UD, getVersion: () => '0.3.1', isPackaged: false, getAppPath: () => UD },
  safeStorage: { isEncryptionAvailable: () => false }, Notification: class {}, BrowserWindow: class {}, dialog: {}, screen: {}, shell: {}, ipcMain: { handle() {}, on() {} },
}));
vi.mock('node:child_process', async (goc) => {
  const that = await goc<typeof import('node:child_process')>();
  return {
    ...that,
    spawn: (_ff: string, args: string[]) => {
      daChup.push([...args]);
      const p = new EventEmitter() as EventEmitter & { stdout: EventEmitter; stderr: EventEmitter; kill: () => void };
      p.stdout = new EventEmitter(); p.stderr = new EventEmitter(); p.kill = () => undefined;
      setTimeout(() => { for (const ra of args) if (/^\/.*\.(part|mp4|mkv)$/.test(ra) && fs.existsSync(path.dirname(ra))) { try { fs.writeFileSync(ra, ''); } catch { /* bỏ qua */ } } p.emit('close', 0); }, 1);
      return p;
    },
    execFile: (_f: string, _a: string[], o: unknown, cb?: (e: Error | null, so: string, se: string) => void) => { (typeof o === 'function' ? o as typeof cb : cb)?.(new Error('mock'), '', ''); return new EventEmitter(); },
  };
});
vi.mock('./doVideo', async (goc) => ({
  ...(await goc<Record<string, unknown>>()),
  layFfmpeg: async () => '/ffmpeg', datFfmpeg: () => undefined,
  doTep: async (p: string) => dacTinhGia(p),
  dsMaHoaXuat: async () => ['libx264', 'h264_videotoolbox'],
  chayFfmpeg: async () => ({ ma: 1, loi: 'mock' }), // ⇒ coRubberband() = false, như máy 0.3.0
}));
vi.mock('./khoStudio', async (goc) => ({ ...(await goc<Record<string, unknown>>()), docKho: async () => ({ muc: [], thuMuc: '/KHO' }), tepTrongKho: async (rel: unknown) => (typeof rel === 'string' ? `/KHO/${rel}` : null) }));
vi.mock('./congCuAi', async (goc) => ({ ...(await goc<Record<string, unknown>>()), ketQuaTach: async () => ({ giong: '/TACH/giong.wav', nhac: '/TACH/nhac.wav' }) }));
vi.mock('./tachNguoi', async (goc) => ({ ...(await goc<Record<string, unknown>>()), matNguoiVideo: async () => ({ ok: true }) }));

const TM = path.join(__dirname, '../shared/__fixtures__/du-an-0.3.0');
const doc = <T>(f: string): T => JSON.parse(fs.readFileSync(path.join(TM, f), 'utf8'));

const laFc = (s: string) => s.includes(';') && s.includes('[');
/** (5) KHUNG043 — cắt luồng clip theo độ dài ⇒ theo số khung trên lưới cả bài. */
const chuanKhung = (a: string[]) => a.map((x) => (laFc(x) ? x.replace(/,(?:trim=duration=[\d.]+|tpad=stop_mode=clone:stop=2,trim=end_frame=\d+),setpts=PTS-STARTPTS,settb=AVTB/g, ',CAT_KHUNG,setpts=PTS-STARTPTS,settb=AVTB') : x));

/** Quy filter_complex về dạng chuẩn theo đúng 4 thay đổi có chủ ý ở đầu tệp. */
function chuanFc(fc: string): string[] {
  let ds = fc.split(';').map((x) => x.replace(/interp=(trilinear|tetrahedral)/g, 'interp=*').replace(/deshake=rx=(?:24|32):ry=(?:24|32)/g, 'deshake=rx=*:ry=*'));
  // (8) KHUNGVP — giờ + cửa của video phủ
  const so4 = (n: number) => String(Math.round(n * 1000) / 1000);
  ds = ds.map((x) => x
    .replace(/setpts='PTS-STARTPTS\+clip\(STARTPTS,0,0\.1\/TB\)\+[\d.]+\/TB',fps=/g, 'VP_DAU,fps=')
    .replace(/setpts=PTS-STARTPTS,fps=(?=\d+,)/g, 'VP_DAU,fps=')
    .replace(/(^\[vpb\d+\]|,)tpad=stop_mode=clone:stop=2(\[vp\d+\])$/, '$1VP_CUOI$2')
    .replace(/(^\[vpb\d+\]|,)setpts=PTS\+[\d.]+\/TB(\[vp\d+\])$/, '$1VP_CUOI$2')
    .replace(/enable='between\(t,([\d.]+),([\d.]+)\)'(\[vpo\d+\])$/, (_, a: string, b: string, n: string) => `enable=CUA(${so4(Number(a))},${so4(Number(b))})${n}`)
    .replace(/enable='gte\(t,([\d.]+)\)\*lt\(t,([\d.]+)\)'(\[vpo\d+\])$/, (_, a: string, b: string, n: string) => `enable=CUA(${so4(Number(a) + 0.0005)},${so4(Number(b) + 0.0005)})${n}`));
  // (3) afifo: [x]afifo[y] ⇒ bỏ, đổi [y] thành [x]
  for (;;) {
    const i = ds.findIndex((x) => /^\[[^\]]+\]afifo\[[^\]]+\]$/.test(x));
    if (i < 0) break;
    const [, vao, ra] = /^\[([^\]]+)\]afifo\[([^\]]+)\]$/.exec(ds[i])!;
    ds.splice(i, 1);
    ds = ds.map((x) => x.split(`[${ra}]`).join(`[${vao}]`));
  }
  // (2) khâu dựng mặt nạ lớp màu J6
  ds = ds.filter((x) => !/mergeplanes|maskedmerge|\[ml\d+_[aef]\d+\]/.test(x) || /^\[vq\d+\]/.test(x));
  // (4) bước tốc độ ⇒ (đầu, cuối, tốc độ)
  const buoc = new Map<string, string>();
  for (const x of ds) {
    const m1 = /^\[(\d+):v\]trim=start=([\d.]+):end=([\d.]+),setpts='\((.*)\)\/TB'(,tpad=[^[]*)?\[vt(\d+)\]$/.exec(x);
    if (m1) buoc.set(`vt${m1[6]}`, `[${m1[1]}:v] ${m1[2]}→${m1[3]} v=${[...m1[4].matchAll(/\)\/([\d.]+)/g)].map((y) => y[1]).join(',')}`);
  }
  for (const [nhan] of buoc) ds = ds.filter((x) => !new RegExp(`^\\[\\d+:v\\]trim=.*\\[${nhan}\\]$`).test(x));
  const cu = ds.filter((x) => /^\[\d+:v\]split=\d+/.test(x));
  for (const s of cu) {
    const nguon = /^\[(\d+):v\]/.exec(s)![1];
    const nhanh = [...s.matchAll(/\[(v\d+s\d+)\]/g)].map((y) => y[1]);
    const trim = nhanh.map((n) => ds.find((x) => x.startsWith(`[${n}]trim=`))!).filter(Boolean);
    const concat = ds.find((x) => new RegExp(`concat=n=${nhanh.length}:v=1:a=0\\[vt${nguon}\\]$`).test(x));
    if (!concat || trim.length !== nhanh.length) continue;
    const tg = trim.map((x) => /trim=start=([\d.]+):end=([\d.]+),setpts=\(PTS-STARTPTS\)\/([\d.]+)/.exec(x)!);
    buoc.set(`vt${nguon}`, `[${nguon}:v] ${tg[0][1]}→${tg[tg.length - 1][2]} v=${tg.map((y) => y[3]).join(',')}`);
    ds = ds.filter((x) => x !== s && x !== concat && !trim.includes(x));
  }
  // (7a) gộp tốc độ liền nhau bằng nhau; BUOC toàn tốc độ 1 từ 0 ⇒ đọc thẳng đầu vào ([vtN] ⇒ [N:v])
  for (const [k, v] of [...buoc.entries()]) {
    const m = /^\[(\d+):v\] ([\d.]+)→([\d.]+) v=(.*)$/.exec(v)!;
    const ds2 = m[4].split(',').filter((x, i, a) => i === 0 || x !== a[i - 1]);
    if (m[2] === '0' && ds2.length === 1 && ds2[0] === '1') { buoc.delete(k); ds = ds.map((x) => x.split(`[${k}]`).join(`[${m[1]}:v]`)); }
    else buoc.set(k, `[${m[1]}:v] ${m[2]}→${m[3]} v=${ds2.join(',')}`);
  }
  // (7b) offset xfade ⇒ mép ô lưới
  ds = ds.map((x) => x.replace(/(xfade=transition=[a-z]+:duration=[\d.]+:offset=)([\d.]+)/, (_, a: string, o: string) => `${a}${offsetXfade(Number(o))}`));
  return [...ds, ...[...buoc.entries()].sort().map(([k, v]) => `BUOC ${k}: ${v}`)];
}

function chuanLuot(a: string[]): string[] { return chuanKhung(a).flatMap((x) => (laFc(x) ? chuanFc(x) : [x])); }

describe('lệnh ffmpeg bản xuất: dự án 0.3.0 dựng ở HEAD = 0.3.0 dựng', async () => {
  const td = await import('./trinhDung') as unknown as ModTrinhDung;
  const goc = taoThuVienGia();
  const xuat = async (ten: string) => {
    const r = await chupLenhXuat(td, goc, 'muc-chinh', doc(`${ten}.du-an.json`), daChup);
    for (const f of fs.readdirSync(path.join(goc, 'muc-chinh'))) if (/\[chỉnh sửa/.test(f) || f.endsWith('ghi nguồn.txt')) fs.rmSync(path.join(goc, 'muc-chinh', f));
    expect(r.ketThuc, r.loi).toBe('xong');
    return { moi: r.luot.map((a) => chuanDuongDan(a, goc, [UD])), cu: doc<{ luot: string[][] }>(`${ten}.xuat-0.3.0.json`).luot };
  };

  it.each(['don-gian-khong-tinh-nang-moi', 'moi-tao-trong'])('%s — giống HỆT từng đối số', async (ten) => {
    const { moi, cu } = await xuat(ten);
    expect(moi.map(chuanKhung)).toEqual(cu.map(chuanKhung));
    expect(moi.flat().some((x) => /trim=end_frame=\d+,setpts=PTS-STARTPTS,settb=AVTB/.test(x))).toBe(true);
  });

  it.each(['ex-day-du', 'reel-multicam-doc'])('%s — giống sau khi quy về dạng chuẩn các thay đổi có chủ ý', async (ten) => {
    const { moi, cu } = await xuat(ten);
    expect(moi.length).toBe(cu.length);
    for (let i = 0; i < cu.length; i += 1) expect(chuanLuot(moi[i])).toEqual(chuanLuot(cu[i]));
    // và đúng là CÓ khác thô (để phép quy chuẩn không âm thầm thành vô dụng khi fixture đổi)
    expect(JSON.stringify(moi)).not.toBe(JSON.stringify(cu));
  });

  it('quy chuẩn không nuốt khác biệt thật: đổi một tham số màu ⇒ phép so đỏ', async () => {
    const { cu } = await xuat('ex-day-du');
    const sai = cu[0].map((x) => (laFc(x) ? x.replace('lut3d=file=\'/KHO/lut/teal-orange.cube\'', 'lut3d=file=\'/KHO/lut/khac.cube\'') : x));
    expect(chuanLuot(sai)).not.toEqual(chuanLuot(cu[0]));
  });
});
