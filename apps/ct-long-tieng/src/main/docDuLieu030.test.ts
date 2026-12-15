/**
 * ĐƯỜNG ĐỌC ở main với tệp do bản 0.3.0 ghi (fixture `shared/__fixtures__/du-an-0.3.0/` — sinh bằng main 996482a11, xem
 * scripts/chuyen-doi-030): cài đặt, thư viện người dùng, hàng đợi đêm, tệp dự án `du-an-chinh-sua.json`, khoá mục CHEO và
 * ghi nguyên tử `ghiDuAn`. Yêu cầu: không ném, đọc ra đủ giá trị, và MỞ không ghi đè / xoá / thêm tệp nào.
 * (hangViec.ts, kho.ts, nguoiDung.ts, thuVien.ts, shared/caiDat.ts, thuVienLoc.ts, hopDong.ts không đổi một byte từ 0.3.0.)
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

const NHA = vi.hoisted(() => `${process.env.TMPDIR ?? '/tmp'}/ctlt-chuyen-nha-doc-${process.pid}`);
const UD = vi.hoisted(() => `${process.env.TMPDIR ?? '/tmp'}/ctlt-chuyen-ud-doc-${process.pid}`);
vi.mock('node:os', async (goc) => {
  const that = await goc<typeof import('node:os')>();
  const homedir = () => NHA; // hangDem đọc ~/Library/LaunchAgents — không bao giờ nhìn nhà thật
  return { ...that, homedir, default: { ...that, homedir } };
});
vi.mock('electron', () => ({
  app: { getPath: () => UD, getVersion: () => '0.3.1', isPackaged: false, getAppPath: () => UD },
  safeStorage: { isEncryptionAvailable: () => false }, Notification: class {}, BrowserWindow: class {}, dialog: {}, screen: {}, shell: {}, ipcMain: { handle() {}, on() {} },
}));
vi.mock('./doVideo', async (goc) => ({ ...(await goc<Record<string, unknown>>()), doTep: async () => ({ thoiLuong: 60, rong: 1920, cao: 1080, coAm: true }) }));
vi.mock('node:child_process', async (goc) => {
  const that = await goc<typeof import('node:child_process')>();
  return { ...that, execFile: (_f: string, _a: string[], o: unknown, cb?: (e: Error | null, so: string, se: string) => void) => { (typeof o === 'function' ? o as typeof cb : cb)?.(new Error('mock'), '', ''); return { on() {} }; } };
});

const TM = path.join(__dirname, '../shared/__fixtures__/du-an-0.3.0');
const DU_AN = fs.readdirSync(TM).filter((f) => f.endsWith('.du-an.json')).sort();

/** Ảnh chụp thư mục: tên tệp ⇒ nội dung (để chứng minh mở không ghi gì). */
const chup = (d: string) => Object.fromEntries(fs.readdirSync(d).sort().map((f) => [f, fs.statSync(path.join(d, f)).isFile() ? fs.readFileSync(path.join(d, f), 'utf8') : '<thư mục>']));

fs.mkdirSync(UD, { recursive: true });
for (const f of fs.readdirSync(path.join(TM, 'user-data'))) fs.copyFileSync(path.join(TM, 'user-data', f), path.join(UD, f));

describe('userData của 0.3.0', () => {
  it('cai-dat.json — docCaiDat giữ mọi giá trị, không ghi lại tệp', async () => {
    const truoc = chup(UD);
    const { docCaiDat } = await import('./kho');
    const goc = JSON.parse(fs.readFileSync(path.join(UD, 'cai-dat.json'), 'utf8'));
    expect(docCaiDat('/khong-dung')).toEqual(expect.objectContaining(goc));
    expect(chup(UD)).toEqual(truoc);
  });

  it('thu-vien-nguoi-dung.json — vị trí xem, đã xem, bộ sưu tập còn đủ; không ghi lại tệp', async () => {
    const truoc = chup(UD);
    const { layNguoiDung } = await import('./nguoiDung');
    const goc = JSON.parse(fs.readFileSync(path.join(UD, 'thu-vien-nguoi-dung.json'), 'utf8'));
    expect(JSON.parse(JSON.stringify(layNguoiDung()))).toEqual(goc);
    expect(chup(UD)).toEqual(truoc);
  });

  it('hang-viec.json (ghi bởi BẢN ĐÓNG GÓI 0.3.0 lúc thử đầu-cuối) — dựng HangViec không ném, không ghi lại tệp', async () => {
    const truoc = chup(UD);
    const { HangViec } = await import('./hangViec');
    const hv = new HangViec({ caiDat: () => ({ thuMucTai: '/tmp/khong-co' }) } as unknown as ConstructorParameters<typeof HangViec>[0]);
    expect(hv.thuMucKetQua).toContain('khong-co');
    expect(Object.keys(JSON.parse(truoc['hang-viec.json'])).length).toBeGreaterThan(0);
    expect(chup(UD)).toEqual(truoc);
  });

  it('hang-dem.json — trangThaiHangDem đọc đúng cấu hình 0.3.0; không ghi lại tệp', async () => {
    const truoc = chup(UD);
    process.env.CTLT_STUDIO_DIR = path.join(NHA, 'CT-Studio');
    const hd = await import('./hangDem');
    expect(os.homedir()).toBe(NHA);
    const goc = JSON.parse(fs.readFileSync(path.join(UD, 'hang-dem.json'), 'utf8'));
    const tt = await hd.trangThaiHangDem();
    expect(tt.cauHinh).toEqual(expect.objectContaining(goc.cauHinh));
    expect(tt.bat).toBe(false);
    expect(chup(UD)).toEqual(truoc);
  });
});

describe('tệp dự án 0.3.0 trên đĩa', async () => {
  const td = await import('./trinhDung');
  const khoa = await import('./khoaMuc');
  const { chuanHoaDuAn } = await import('../shared/duAn');

  it.each(DU_AN)('%s — docDuAn mở được, ra đúng dự án, KHÔNG ghi / xoá / thêm tệp nào trong mục', async (f) => {
    const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-chuyen-mo-'));
    const muc = path.join(goc, 'muc-chinh');
    fs.mkdirSync(muc);
    fs.copyFileSync(path.join(TM, f), path.join(muc, 'du-an-chinh-sua.json'));
    fs.writeFileSync(path.join(muc, 'muc-chinh [VI].mp4'), '');
    const truoc = chup(muc);
    const mo = await td.docDuAn(goc, 'muc-chinh');
    expect(mo.canhBao).toBeNull();
    expect(mo.duAn).toBeTruthy();
    const tho = JSON.parse(truoc['du-an-chinh-sua.json']);
    expect(JSON.parse(JSON.stringify(mo.duAn))).toEqual(JSON.parse(JSON.stringify(chuanHoaDuAn(tho, 60))));
    expect(chup(muc)).toEqual(truoc);
    // Không có việc nền nào giữ mục ⇒ cửa sổ chính được ghi (khoá mục CHEO không chặn nhầm dự án cũ).
    expect(khoa.viecNenCua('muc-chinh')).toBeNull();
    expect(khoa.kiemGhiDuAn('muc-chinh', true)).toBeNull();
    // Lưu lại ngay (ghiDuAn nguyên tử) ⇒ nội dung như cũ, chỉ capNhat đổi; không sót tệp .tam.
    await td.luuDuAn(goc, 'muc-chinh', mo.duAn);
    const sau = JSON.parse(fs.readFileSync(path.join(muc, 'du-an-chinh-sua.json'), 'utf8'));
    expect({ ...sau, capNhat: 'x' }).toEqual({ ...tho, capNhat: 'x' });
    expect(fs.readdirSync(muc).sort()).toEqual(Object.keys(truoc));
    fs.rmSync(goc, { recursive: true, force: true });
  });

  it('khoá mục: việc nền giữ mục 0.3.0 ⇒ cửa sổ chính bị chặn ghi, nhả ra thì ghi lại được', () => {
    const tha = khoa.giuMucNen('muc-chinh', 'dựng nháp');
    expect(khoa.kiemGhiDuAn('muc-chinh', true)).toMatch(/CHỈ ĐỌC/);
    expect(khoa.kiemGhiDuAn('muc-chinh', false)).toBeNull();
    tha();
    expect(khoa.kiemGhiDuAn('muc-chinh', true)).toBeNull();
  });
});
