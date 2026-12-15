/**
 * SINH FIXTURE dự án 0.3.0 bằng CHÍNH mã 0.3.0 (996482a11): `duAnMoi` + `apDung` của lenh.ts 0.3.0, lưu bằng `luuDuAn` 0.3.0
 * (đúng dạng JSON trên đĩa), chụp đối số ffmpeg mà `xuatChay` 0.3.0 dựng, và các tệp userData (cài đặt, thư viện người dùng,
 * hàng đợi đêm) do main 0.3.0 ghi. Chạy: xem README.md. KHÔNG chạy trong `npm test` (vitest.config riêng).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import { describe, expect, it, vi } from 'vitest';
import { chuanDuongDan, chupLenhXuat, dacTinhGia, taoThuVienGia } from './chupXuat';

const UD = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-chuyen-ud-'));
// Nhà GIẢ: hangDem ghi plist vào ~/Library/LaunchAgents và tạo ~/Movies/CT-Studio — không bao giờ đụng nhà thật.
const NHA = vi.hoisted(() => `${process.env.TMPDIR ?? '/tmp'}/ctlt-chuyen-nha-${process.pid}`);
process.env.CTLT_STUDIO_DIR = path.join(NHA, 'CT-Studio');
const daChup: string[][] = [];

vi.mock('node:os', async (goc) => {
  const that = await goc<typeof import('node:os')>();
  const homedir = () => NHA;
  return { ...that, homedir, default: { ...that, homedir } };
});

vi.mock('electron', () => ({
  app: { getPath: () => UD, getVersion: () => '0.3.0', isPackaged: false, getAppPath: () => UD },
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
      // Tạo giả mọi tệp ra tuyệt đối (bản .part, hình nền lượt 1…) để main đổi tên / đọc tiếp được.
      setTimeout(() => { for (const ra of args) if (/^\/.*\.(part|mp4|mkv)$/.test(ra) && fs.existsSync(path.dirname(ra))) { try { fs.writeFileSync(ra, ''); } catch { /* bỏ qua */ } } p.emit('close', 0); }, 1);
      return p;
    },
    execFile: (_f: string, _a: string[], _o: unknown, cb?: (e: Error | null, so: string, se: string) => void) => { (typeof _o === 'function' ? _o as typeof cb : cb)?.(new Error('mock'), '', ''); return new EventEmitter(); },
  };
});
vi.mock('@ban/main/doVideo', async (goc) => ({
  ...(await goc<Record<string, unknown>>()),
  layFfmpeg: async () => '/ffmpeg', datFfmpeg: () => undefined,
  doTep: async (p: string) => dacTinhGia(p),
  dsMaHoaXuat: async () => ['libx264', 'h264_videotoolbox'],
  chayFfmpeg: async () => ({ ma: 1, loi: 'mock' }),
}));
vi.mock('@ban/main/khoStudio', async (goc) => ({ ...(await goc<Record<string, unknown>>()), docKho: async () => ({ muc: [], thuMuc: '/KHO' }), tepTrongKho: async (rel: unknown) => (typeof rel === 'string' ? `/KHO/${rel}` : null) }));
vi.mock('@ban/main/congCuAi', async (goc) => ({ ...(await goc<Record<string, unknown>>()), ketQuaTach: async () => ({ giong: '/TACH/giong.wav', nhac: '/TACH/nhac.wav' }) }));
vi.mock('@ban/main/tachNguoi', async (goc) => ({ ...(await goc<Record<string, unknown>>()), matNguoiVideo: async () => ({ ok: true }) }));

/* eslint-disable @typescript-eslint/no-explicit-any */
const RA = path.resolve(__dirname, '../../src/shared/__fixtures__/du-an-0.3.0');

type Lenh = Record<string, unknown> & { loai: string };
interface KichBan { ten: string; moTa: string; thoiLuong: number; lenh: (ap: (l: Lenh) => string | undefined, d: () => any) => void; xuat?: boolean }

const KICH_BAN: KichBan[] = [
  {
    ten: 'ex-day-du',
    moTa: 'Bài EX 16:9 dùng gần như MỌI tính năng 0.3.0: cắt/tách/tốc độ/ramp/chuyển cảnh/Ken Burns/xoá phông/reframe/ổn định, chèn đoạn nguồn khác, '
      + 'chữ (chữ động, 3D, đếm số, neo, mặt nạ, hoà trộn, sau người, keyframe, biểu thức), ảnh (parallax, logo 3D), hình (vẽ dần, tự do, sao), '
      + 'nhãn, Lottie, glTF, motion (lower-third, tiêu đề 3D, callout), nhạc + SFX + kfAm + ducking keyframe 0.3.0, video phủ PiP tròn + phông xanh, '
      + 'tiếng thay mic rời, làm sạch tiếng, mixer + preset, look + lớp màu (dự án + clip), màu toàn bài (LUT, bánh xe, curves, HSL), nhịp + mốc, '
      + 'phụ đề, khung 16:9 nền mờ, ảnh bìa, đoạn con, mốc nguồn, khối + vai.',
    thoiLuong: 60,
    lenh: (ap, d) => {
      ap({ loai: 'catTai', t: 10 });
      ap({ loai: 'catTai', t: 25 });
      ap({ loai: 'catTai', t: 40 });
      ap({ loai: 'catBoDoan', a: 50, b: 53 });
      const c = () => d().chuoi as Array<{ id: string }>;
      ap({ loai: 'suaClip', id: c()[1].id, toc: 1.5, duongCong: 'hero', chuyen: { kieu: 'whip-trai', dai: 0.4 }, chuyenDong: 'zoom-vao' });
      ap({ loai: 'suaClip', id: c()[2].id, xoaPhong: 'mo', theo: [[0, 0.4, 0.5], [3, 0.6, 0.5], [6, 0.5, 0.45]], onDinh: true, noiSuy: true, chuyen: { kieu: 'xfade:fade', dai: 0.5 } });
      ap({ loai: 'suaClip', id: c()[3].id, amLuong: 0.8, toc: 2 });
      ap({ loai: 'suaClip', id: c()[4].id, amNguon: 'giong' });
      ap({ loai: 'suaClip', id: c()[1].id, tat: true });
      ap({ loai: 'chenDoan', nguon: 'muc-khac', a: 2, b: 6, t: 10, cheDo: 'chen' });
      ap({ loai: 'datKeyframeAm', id: c()[0].id, diem: [[0, 0], [2, -6], [4, 0]] });
      ap({ loai: 'themDoanCon', a: 12, b: 18, ten: 'Khúc hay', sao: 4 });
      ap({ loai: 'datMocNguon', t: 15 });
      ap({ loai: 'themDanhDau', t: 3, ten: 'Mở bài' });
      ap({ loai: 'datMocNhip', beat: [1, 1.5, 2, 2.5, 3, 3.5, 4], downbeat: [1, 3, 5, 7] });
      ap({ loai: 'datHieuUngNhip', thayDoi: { theo: 'downbeat', punch: 0.5, rung: 0.2, chop: 0.1, rgb: 0.3 } });
      // Lớp chữ đủ thứ
      const l1 = ap({ loai: 'themChu', noiDung: 'Docker là gì?', batDau: 1, ketThuc: 6, kieu: { mau: '#ffe14d', x: 0.5, y: 0.3, co: 96, vien: { bat: true, mau: '#000000', day: 4 }, nen: { bat: true, mau: '#111111', doMo: 0.6, bo: 12 }, bong: true } })!;
      ap({ loai: 'suaLop', id: l1, thayDoi: { chuDong: { kieu: 'karaoke', tu: [0, 0.4, 0.8], daiTu: 0.3, mauTu: ['#ff0000', '#00ff00'] }, phatSang: 0.4, khoi3d: 0.3, phoiCanh: 0.2, hoatHinh: { vao: 'truot-len', ra: 'mo', daiVao: 0.5, daiRa: 0.4 }, matNa: { hinh: 'tron', mem: 0.3, dao: false, co: 1.2 }, hoaTron: 'screen' } });
      ap({ loai: 'datKhoa', id: l1, t: 1, thayDoi: { x: 0.3, em: 'vao-ra' } });
      ap({ loai: 'datKhoa', id: l1, t: 4, thayDoi: { x: 0.7, tiLe: 1.3 } });
      ap({ loai: 'datBieuThuc', id: l1, thuocTinh: 'xoay', bieuThuc: 'sin(time*3)*10' });
      const l2 = ap({ loai: 'themChu', noiDung: '0', batDau: 6, ketThuc: 10, kieu: { x: 0.1, y: 0.8 } })!;
      ap({ loai: 'suaLop', id: l2, thayDoi: { demSo: { tu: 0, den: 1500, thapPhan: 0, truoc: '+', sau: ' người', dai: 2, nhom: true }, neo: 'trai', sauNguoi: true } });
      ap({ loai: 'themChu3d', noiDung: 'CT', batDau: 2, ketThuc: 5, kieu: { co: 120 }, baChieu: { chatLieu: 'neon', dong: 'xoay', tocDo: 1.5, mauCanh: '#3366ff' } });
      const a1 = ap({ loai: 'themAnh', tep: 'a1b2c3d4e5f60718.png', tiLe: 1.5, batDau: 0, ketThuc: 8, kieu: { x: 0.85, y: 0.15, rong: 0.15, bo: 8 }, khoId: 'logo-ct' })!;
      ap({ loai: 'suaLop', id: a1, thayDoi: { thiSai: { kieu: 'zoom', manh: 0.5, tocDo: 1 } } });
      ap({ loai: 'themAnh', tep: 'b1b2c3d4e5f60718.svg', tiLe: 1, batDau: 8, ketThuc: 12, kieu: { rong: 0.3 } });
      const anh3d = (d().lop as Array<{ id: string }>).at(-1)!.id;
      ap({ loai: 'suaLop', id: anh3d, thayDoi: { baChieu: { day: 0.3, chatLieu: 'kim-loai', dong: 'lac' } } });
      const h1 = ap({ loai: 'themHinh', kieu: 'duong', batDau: 3, ketThuc: 7, tu: [0.6, 0.5], den: [0.88, 0.15], thuocTinh: { mauVien: '#ffd400', day: 10, muiDau: true } })!;
      ap({ loai: 'veDanHinh', id: h1, batDau: 3, dai: 0.6, xoaDan: { batDau: 6, dai: 0.5 } });
      ap({ loai: 'themHinh', kieu: 'tu-do', batDau: 4, ketThuc: 9, diemKhung: [[0.1, 0.1], [0.2, 0.3], [0.35, 0.2], [0.3, 0.05]], thuocTinh: { cong: true, kin: true, mau: '#ff0055', doMoNen: 0.4 } });
      ap({ loai: 'themHinh', kieu: 'sao', batDau: 5, ketThuc: 9, thuocTinh: { soCanh: 7, trong: 0.45, netDut: 6, xoay: 15 } });
      ap({ loai: 'themNhan', kyTu: '🔥', batDau: 2, ketThuc: 4, kieu: { co: 120, x: 0.2, y: 0.2, xoay: -10 } });
      ap({ loai: 'themLottie', tep: '0123456789abcdef.json', tiLe: 1, dai: 2, batDau: 9, ketThuc: 12, kieu: { x: 0.8, y: 0.8, rong: 0.2 }, lottie: { tocDo: 1.5, lap: false } });
      ap({ loai: 'themMoHinh3d', tep: '0123456789abcdef.glb', batDau: 12, ketThuc: 16, kieu: { rong: 0.35 }, moHinh: { coHoatHinh: true, clip: 'Run', tocDo: 1, lap: true }, baChieu: { dong: 'xoay', tocDo: 0.8 } });
      ap({ loai: 'themMotion', mau: 'lower-third', batDau: 14, chu: ['Cường Hoàng', 'Dev'], mau1: '#22d3e6' });
      ap({ loai: 'themMotion', mau: 'td-3d-neon', batDau: 20, chu: ['Docker', 'trong 60 giây'] });
      ap({ loai: 'themMotion', mau: 'co-tieu-diem', batDau: 24, diem: [0.4, 0.6], chu: ['Nút này'] });
      // Âm thanh phụ + ducking kiểu 0.3.0 (ghi kfAm) + SFX + keyframe tay trên SFX
      ap({ loai: 'themAmPhu', khoId: 'nhac-lofi', tep: 'nhac/lofi-chill.mp3', ten: 'Lofi chill', kieu: 'nhac', batDau: 0, ketThuc: 45, thoiLuongTep: 120, lufs: -18, lapLai: true, amLuong: 0.3 });
      ap({ loai: 'themAmPhu', khoId: 'sfx-whoosh', tep: 'sfx/whoosh.wav', ten: 'Whoosh', kieu: 'sfx', batDau: 9.8, thoiLuongTep: 0.8, lufs: -14, amLuong: 0.6 });
      const am = d().amPhu as Array<{ id: string }>;
      ap({ loai: 'suaAmPhu', id: am[0].id, thayDoi: { moVao: 1, moRa: 2, a: 4 } });
      ap({ loai: 'datKeyframeAm', id: am[1].id, diem: [[0, 0], [0.4, -3]] });
      ap({ loai: 'duckingNhac', loi: [[2, 8], [12, 20], [26, 33]], muc: -10 });
      // Video phủ
      ap({ loai: 'themVideoPhu', nguon: 'goc-2', a: 5, b: 15, batDau: 4, vua: 'khung', x: 0.8, y: 0.75, rong: 0.25, bo: 0, hinh: 'tron', vien: { mau: '#ffffff', day: 6 }, ten: 'Camera' });
      ap({ loai: 'themVideoPhu', nguon: 'muc-khac', a: 0, b: 6, batDau: 30, vua: 'phu', khoaMau: { mau: '#00ff00', nguong: 0.3, mem: 0.1 }, amLuong: 0.5 });
      ap({ loai: 'dongBoTieng', nguon: '', muc: 'mic-roi', lech: 1.25, toc: 1.0002 });
      // Âm thanh / mixer
      ap({ loai: 'datAmThanh', chuanHoa: true, lamSach: { bat: true, khuOn: 0.5, nen: 'vua', eq: 'giang-bai' } });
      ap({ loai: 'datKenhAm', kenh: 'giong', thayDoi: { amLuong: 2, eq: { bat: true }, nen: { bat: true, nguong: -20, tiLe: 3 } } });
      ap({ loai: 'apPresetKenh', kenh: 'nhac', preset: 'nhac-nen-diu' });
      ap({ loai: 'datKenhAm', kenh: 'master', thayDoi: { lufs: -16, chan: { bat: true, tran: -1.5 } } });
      // Màu
      ap({ loai: 'apLook', preset: 'cinematic', cuongDo: 0.8 });
      ap({ loai: 'apLook', preset: 'vlog-am', clip: c()[0].id });
      ap({ loai: 'lopMau', hanhDong: 'them', mau: 'tuong-phan' });
      ap({ loai: 'lopMau', hanhDong: 'them', mau: 'sang-mat', clip: c()[2].id });
      ap({ loai: 'datMau', thayDoi: { lut: 'lut/teal-orange.cube', lutTen: 'Teal Orange', lutManh: 0.7, sang: 0.1, tuongPhan: 0.15, baoHoa: -0.1, nhietDo: 0.05, hat: 0.1, toiVien: 0.2, banhXe: { toi: [-0.2, 0, 0.3], trung: [0, 0, 0], sang: [0.2, 0.05, -0.2] }, duongCong: [[0, 0], [0.25, 0.18], [0.75, 0.84], [1, 1]], hsl: { lam: { sac: 10, bao: 0.2, sang: 0 } }, lamMin: 0.3 } });
      // Phụ đề / khung / xuất / bìa
      ap({ loai: 'datPhuDe', thayDoi: { bat: true, nguon: 'ca-hai', co: 52, kieu: 'vien', viTri: 'duoi' } });
      ap({ loai: 'datKhung', khung: '16:9', cachVua: 'nen-mo' });
      ap({ loai: 'datXuat', chatLuong: '720p', kemPhuDeMem: false });
      ap({ loai: 'datAnhBia', bat: true, t: 5 });
      // Khối + vai
      const vaiMoi = ap({ loai: 'datVai', them: { ten: 'Đồ hoạ riêng', mau: 3 } })!;
      ap({ loai: 'ganVai', ids: [h1], vai: vaiMoi });
      ap({ loai: 'gopKhoi', ids: [l1, l2], ten: 'Tiêu đề mở bài' });
    },
  },
  {
    ten: 'reel-multicam-doc',
    moTa: 'Reel 9:16: multicam 2 góc + tiếng chính mic rời, chuyển góc, tự zoom theo con trỏ, chuyển cảnh mọi chỗ nối, nhạc nền đặt bằng datNhacNen, SFX tự động, keyframe kênh nhạc, catTheoNhip không dùng.',
    thoiLuong: 60,
    lenh: (ap, d) => {
      ap({ loai: 'catTai', t: 20 });
      ap({ loai: 'taoMulticam', goc: [{ nguon: '' }, { nguon: 'goc-2', lech: 0.8, toc: 1, tinCay: 0.9, dai: 58 }], tieng: { muc: 'mic-roi', lech: 1.25, toc: 1 } });
      ap({ loai: 'chuyenGoc', t: 5, goc: 2, den: 12 });
      ap({ loai: 'chuyenGoc', t: 30, goc: 2 });
      ap({ loai: 'tuZoomTheoConTro', mau: [[1, 0.2, 0.2], [2, 0.21, 0.2], [3, 0.2, 0.21], [4, 0.2, 0.2], [8, 0.8, 0.7], [9, 0.8, 0.71], [10, 0.81, 0.7], [11, 0.8, 0.7]], mucDo: 2, clip: (d().chuoi as Array<{ id: string }>)[0].id });
      ap({ loai: 'chuyenCanhTatCa', kieu: 'zoom', dai: 0.3 });
      ap({ loai: 'datNhacNen', khoId: 'nhac-edm', tep: 'nhac/edm.mp3', thoiLuongTep: 90, lufs: -12, a: 4.2, moVao: 0.5, moRa: 2, amLuong: 0.35 });
      ap({ loai: 'sfxTuDong', dat: [{ khoId: 'sfx-pop', tep: 'sfx/pop.wav', batDau: 5, thoiLuongTep: 0.3, lufs: -15, amLuong: 0.5 }, { khoId: 'sfx-whoosh', tep: 'sfx/whoosh.wav', batDau: 19.6, thoiLuongTep: 0.8, amLuong: 0.55 }] });
      ap({ loai: 'datKeyframeAm', kenh: 'nhac', ha: { tu: 10, den: 13, db: -12 } });
      ap({ loai: 'themChu', noiDung: 'Theo dõi để xem tiếp', batDau: 50, ketThuc: 55, kieu: { y: 0.8, co: 64 } });
      ap({ loai: 'datKhung', khung: '9:16', cachVua: 'cat', reX: 0.4, reY: 0.5 });
      ap({ loai: 'datAmThanh', giamNhacKhiNoi: true, lamRoGiong: true, khuNhieu: true });
    },
  },
  {
    ten: 'don-gian-khong-tinh-nang-moi',
    moTa: 'Dự án "thường" (cắt, chữ, nhạc, phụ đề) — không dùng tính năng nào của 0.3.1 — để so lệnh ffmpeg 0.3.0 với HEAD.',
    thoiLuong: 60,
    lenh: (ap) => {
      ap({ loai: 'catDauCuoi', dau: 2, cuoi: 50 });
      ap({ loai: 'catTai', t: 15 });
      ap({ loai: 'catBoDoan', a: 20, b: 24 });
      ap({ loai: 'themChu', noiDung: 'Xin chào', batDau: 0.5, ketThuc: 4 });
      ap({ loai: 'themAmPhu', khoId: 'nhac-lofi', tep: 'nhac/lofi-chill.mp3', kieu: 'nhac', batDau: 0, thoiLuongTep: 120, lufs: -18, amLuong: 0.25 });
      ap({ loai: 'datPhuDe', thayDoi: { bat: true } });
    },
  },
  {
    ten: 'moi-tao-trong',
    moTa: 'Dự án vừa mở lần đầu ở 0.3.0 rồi lưu, chưa sửa gì (duAnMoi + 1 clip cả video).',
    thoiLuong: 33,
    lenh: () => undefined,
  },
];

// Chỉ chạy khi được gọi đúng cách (README): `npm test` cũng quét tệp này, mà nó GHI ĐÈ fixture ⇒ không có mã 0.3.0 thì bỏ qua.
if (!process.env.CTLT_SRC_030) it.skip('bộ sinh fixture 0.3.0 — cần CTLT_SRC_030 + --config scripts/chuyen-doi-030/vitest.config.mts', () => {});
else describe('sinh fixture 0.3.0', async () => {
  const duAnMod = await import('@ban/shared/duAn') as any;
  const lenhMod = await import('@ban/shared/lenh') as any;
  const td = await import('@ban/main/trinhDung') as any;
  const goc = taoThuVienGia();
  fs.mkdirSync(RA, { recursive: true });

  for (const kb of KICH_BAN) {
    it(kb.ten, async () => {
      let d = duAnMod.duAnMoi(kb.thoiLuong);
      const nhatKy: Lenh[] = [];
      const ap = (l: Lenh): string | undefined => {
        const kq = lenhMod.apDung(d, l, kb.thoiLuong);
        if (kq.loi) throw new Error(`${kb.ten} · ${l.loai}: ${kq.loi}`);
        d = kq.duAn;
        nhatKy.push(l);
        return kq.idMoi;
      };
      kb.lenh(ap, () => d);
      // Lưu bằng luuDuAn của 0.3.0 ⇒ đúng byte trên đĩa; capNhat đặt cố định cho fixture ổn định.
      const muc = 'muc-chinh';
      await td.luuDuAn(goc, muc, d);
      const tren = JSON.parse(fs.readFileSync(path.join(goc, muc, duAnMod.TEP_DU_AN), 'utf8'));
      tren.capNhat = '2026-12-15T09:00:00.000Z';
      fs.writeFileSync(path.join(RA, `${kb.ten}.du-an.json`), JSON.stringify(tren, null, 1));
      // Lệnh ffmpeg của bản xuất 0.3.0 (đường dẫn tạm thay bằng nhãn).
      const xuat = await chupLenhXuat(td, goc, muc, tren, daChup);
      expect(xuat.ketThuc, xuat.loi).toBe('xong');
      for (const f of fs.readdirSync(path.join(goc, muc))) if (/\[chỉnh sửa/.test(f) || f.endsWith('ghi nguồn.txt')) fs.rmSync(path.join(goc, muc, f));
      fs.writeFileSync(path.join(RA, `${kb.ten}.xuat-0.3.0.json`), JSON.stringify({ luot: xuat.luot.map((a) => chuanDuongDan(a, goc, [UD])) }, null, 1));
      fs.writeFileSync(path.join(RA, `${kb.ten}.lenh.json`), JSON.stringify({ moTa: kb.moTa, thoiLuong: kb.thoiLuong, lenh: nhatKy }, null, 1));
    });
  }

  it('tệp userData do main 0.3.0 ghi', async () => {
    const kho = await import('@ban/main/kho') as any;
    const caiDat = await import('@ban/shared/caiDat') as any;
    const nd = await import('@ban/main/nguoiDung') as any;
    const hd = await import('@ban/main/hangDem') as any;
    await kho.ghiCaiDat(caiDat.chuanHoaCaiDat({ ...caiDat.caiDatMacDinh('/Users/thu/Movies/CT Lồng Tiếng'), thuMucVideo: '/Users/thu/Movies/CT Lồng Tiếng' }, caiDat.caiDatMacDinh('/x')));
    nd.luuXem('muc-chinh', 12.5, 60);
    nd.datDaXem('muc-khac', true);
    nd.thaoTacBoSuuTap({ loai: 'tao', ten: 'Bài EX' });
    await new Promise((r) => setTimeout(r, 200));
    expect(os.homedir()).toBe(NHA);
    hd.khoiTaoHangDem({ mock: true });
    const r = await hd.datHangDem({ bat: false, cauHinh: { gio: 2, phut: 30 } }).catch((e: Error) => ({ ok: false, loi: e.message }));
    expect(r.ok, r.loi).toBe(true);
    const ra = path.join(RA, 'user-data');
    fs.mkdirSync(ra, { recursive: true });
    for (const f of fs.readdirSync(UD)) if (f.endsWith('.json')) fs.copyFileSync(path.join(UD, f), path.join(ra, f));
    expect(fs.readdirSync(ra).length).toBeGreaterThan(0);
  });
});
