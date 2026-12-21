/**
 * CT Lồng Tiếng — tiến trình chính.
 *
 * App là đầu cuối MỎNG: phần nặng (tách giọng, chép lời, dịch, đọc giọng cuong8) chạy ở trạm máy nhà sau API web
 * `/api/v1/long-tieng`. App lo: nhận việc (link / tệp), tải lên, theo dõi, TỰ TẢI kết quả về thư mục, thư viện +
 * trình phát, và "Tải trên máy này" bằng yt-dlp khi trạm không tải được link.
 *
 * Bảo mật (renderer = vùng không tin): contextIsolation + sandbox + không nodeIntegration + webSecurity; CSP chặt
 * ở bản đóng gói; chặn điều hướng/mở cửa sổ mới; từ chối mọi xin quyền; IPC kiểm người gửi + kiểm đầu vào; mã kết
 * nối chỉ nằm ở main và kho khoá hệ điều hành.
 */
import { app, BrowserWindow, dialog, ipcMain, Menu, nativeTheme, session, shell, type IpcMainInvokeEvent } from 'electron';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { chuanHoaCaiDat, chuanHoaMayChu, laMaKetNoi, type CaiDat } from '../shared/caiDat';
import { KENH, kiemId, kiemLink, kiemMucId, kiemTuyChon, type KetQuaThaoTac, type ThaoTacBoSuuTap, type TrangThaiApp } from '../shared/ipc';
import type { BaiNhac } from '../shared/hopDong';
import { laTepNhac, laTepVideo } from '../shared/tenTep';
import { ApiLongTieng } from './api';
import { datChayCungMay, moCungMay } from './chayCungMay';
import { dangKySchemeDacQuyen, phucVuGiaoDien, phucVuMedia, SCHEME_APP } from './giaoThuc';
import { HangViec } from './hangViec';
import { capNhatKhay, taoKhay } from './khay';
import { docCaiDat, docMa, ghiCaiDat, luuMa, luuMaDuoc, xoaMa } from './kho';
import { anhNhoCua, thuMucAnhNho } from './doVideo';
import { datDaXem, layNguoiDung, luuXem, thaoTacBoSuuTap } from './nguoiDung';
import { docMocTu, docPhuDe, ghiPhuDe, duongDanMuc, duongDanTep, nhapVideo, quetThuVien, tepVideoCua, tieuDeMuc } from './thuVien';
import * as dung from './trinhDung';
import { giayXemKhung } from './khungXem';
import { nuongMau } from './nuongMau';
import { chuanHoaMau } from '../shared/duAn';
import { chiMucAmKho } from './amTuDong';
import { dungTepJ7 } from './tepJ7';
import { kiemYeuCauJ7 } from '../shared/tepJ7';
import { layTuLieu, thuMucTuLieu } from './tuLieu';
import { docGiayPhepKho, docKho, taiMucKho, tepTrongKho } from './khoStudio';
import { khoVideoVaoThuVien } from './khoVideo';
import { nhipCuaTep } from './nhip';
import { dongBoHaiTep } from './dongBoNguon';
import { docConTro } from './tuZoom';
import { dinhDangTiengCo } from './xuatTieng';
import { khoangLangCua, taoPhuDe, tuDemCua } from './phuDeTuDong';
import * as hieu from './hieuVideo';
import * as phongCach from './phongCach';
import * as phienBan from './phienBan';
import { visionKhungTuKiem } from './tuKiem';
import { khungNhapThat } from './khungNhap';
import { doTiengThu, ngheThuLamSach } from './lamSachThu';
import { docDeXuat, ghiDeXuat, tepCanhQuay } from './deXuatDung';
import { docViral, ghiViral, taoMucViral } from './viral';
import { aiHocAnh, asrChamPhatAm, docHocAnh, ghiHocAnh, ghiTepHocAnh } from './hocTiengAnh';
import { caiGoi, dungConKhiThoat, ngheDoiCongCu, tachNhac, thuMucPy, timPython, trangThaiCongCu, trangThaiGoiCua } from './congCuAi';
import { huyTaiMoHinh, ngheDoiMoHinh, nhanChoCu, noiPython, taiMoHinhIpc, trangThaiMoHinh, xoaMoHinh } from './moHinh';
import { timFfmpeg } from './ytdlp';
import { theoDoiVung } from './tachNguoi';
import { ghiGoiDangBai, khungThumbnail, soatBanXuat, THU_MUC_GOI } from './soatBanXuat';
import { taoDoSau } from './doSau';
import { bamMatNa, rotoChay, rotoKhung, rotoXoa } from './roto';
import { catCanhClip, xoaVatChay, xoaVatKhung, xoaVatXoa } from './xoaVat';
import { hinhAiIpc } from './hinhAi';
import { chayTuDung, huyTuDung, trangThaiTuDung } from './tuDung';
import { datGoiRenderer, hoiTroLy, huyTroLy, moCau, timClaude } from './troLy';
import { datApiCuongMini, hoiCuongMini, huyCuongMini, trangThaiCuongMini } from './troLyCuongMini';
import { datMcpNgoai, datTrinhDungMo, donMcpNgoai, khoiTaoMcpNgoai, trangThaiMcpNgoai, xuLyCongCuApp } from './mcpNgoai';
import { kiemGhiDuAn, loiMucNen, viecNenCua } from './khoaMuc';
import { chayTheoMuc, datBaoDung, datTimTenMuc } from './huyTheoMuc';
import { chonLogoBrand, datCheDoThuBrand, docBrand, ghiBrand, logoBrandVaoMuc, thuMucBrand } from './brand';
import { batFfmpegNen, chayExHangNgay, chayLuot, chayNgayHangDem, datHangDem, khoiTaoHangDem, trangThaiHangDem } from './hangDem';
import { khoiTaoNhacChu } from './nhacChu';
import { docCongThuc, ghiCongThuc, nhapCongThuc, xuatCongThuc } from './congThuc';
import { randomUUID } from 'node:crypto';
import * as quay from './quay';
import { chayDenHanDangBai, chayNenDangBai, dangKyIpcDangBai, khoiTaoDangBai } from './dangBai';
import { xuatStems } from './xuatVai';
import { CO_GO_LOI, quyetDinhCongGoLoi } from './congGoLoi';
import { MA_DAI_THU, anCuaSoThu, dungKeychain, laAppThu, thuMucStudioThu, tieuDeThu } from './cheDoThu';
import { kiemDuongDanNhap } from './duongDanNhap';

const MOCK = process.argv.includes('--mock') || process.env.CTLT_MOCK === '1';
/** Chế độ NỀN của hàng đợi dựng đêm (launchd gọi): không cửa sổ, không Dock, chạy một lượt rồi thoát. */
const HANG_DEM = process.argv.includes('--hang-dem');
/** Chế độ NỀN của lịch đăng bài (launchd gọi, đợt N): đăng bù bài đã duyệt tới giờ rồi thoát. */
const DANG_BAI_NEN = process.argv.includes('--dang-bai');
// Không có cửa sổ hiện ⇒ Chromium coi cửa sổ ẩn là nền và hãm timer. Tiến trình nền đã ưu tiên thấp sẵn
// (taskpolicy -b) nên tắt hãm là an toàn. (canvas.toBlob vẫn chậm vì chờ "lúc rảnh" — vá riêng trong hangDem.ts.)
if (HANG_DEM) for (const c of ['disable-renderer-backgrounding', 'disable-background-timer-throttling', 'disable-backgrounding-occluded-windows']) app.commandLine.appendSwitch(c);
// Cổng gỡ lỗi CDP: bản đóng gói không mở trừ khi cố ý (--mock / CTLT_DEBUG_PORT) — xem congGoLoi.ts.
{
  const q = quyetDinhCongGoLoi({ dongGoi: app.isPackaged, argv: process.argv, env: process.env, coDangCo: CO_GO_LOI.filter((c) => app.commandLine.hasSwitch(c)) });
  if (q.loai === 'go') { for (const c of q.co) app.commandLine.removeSwitch(c); console.warn(`[ctlt] ${q.lyDo}`); }
  else if (q.loai === 'mo') app.commandLine.appendSwitch('remote-debugging-port', q.cong);
}
const DEV_URL = process.env.CTLT_DEV_URL ?? null;
const GOC_APP = DEV_URL ? new URL(DEV_URL).origin : `${SCHEME_APP}://app`;

/**
 * URL có thuộc giao diện của app không. KHÔNG dùng `new URL(x).origin`: với scheme tự đăng ký (`ctlt:`) WHATWG URL
 * của Node trả origin "null" ⇒ so origin là chặn nhầm mọi thứ (hoặc tệ hơn, cho qua mọi "null").
 */
function laGocApp(url: string | undefined): boolean {
  try {
    const u = new URL(url ?? '');
    if (DEV_URL) return u.origin === GOC_APP;
    return u.protocol === `${SCHEME_APP}:` && u.host === 'app';
  } catch {
    return false;
  }
}

// Thư mục dữ liệu riêng, tên không dấu (tránh trục trặc đường dẫn Unicode ở vài bản Linux/Windows cũ). Chế độ thử
// dùng thư mục KHÁC hẳn ⇒ không bao giờ lẫn mã kết nối thật với dữ liệu giả.
app.setName('CT Lồng Tiếng');
// CTLT_USER_DATA (chỉ chế độ thử): nhiều phiên thử chạy song song không giẫm dữ liệu/khoá một-phiên của nhau.
app.setPath('userData', MOCK && process.env.CTLT_USER_DATA ? path.resolve(process.env.CTLT_USER_DATA) : path.join(app.getPath('appData'), MOCK ? 'ct-long-tieng-mock' : 'ct-long-tieng'));

if (!app.requestSingleInstanceLock()) {
  app.quit();
  process.exit(0);
}

// App THỬ của agent (cheDoThu.ts): tiêu đề "[THỬ] …" + dải cam ở mọi cửa sổ; CTLT_AN_CUA_SO=1 ⇒ không hiện gì trên
// màn hình user (không Dock, không khay, cửa sổ trong suốt + không nhận chuột / focus — trang vẫn vẽ, CDP chụp được).
const LA_THU = laAppThu({ argv: process.argv, env: process.env, userData: app.getPath('userData') });
const AN_CUA_SO = anCuaSoThu(LA_THU, process.env);
// App thử không chạm Keychain thật (hộp hỏi mật khẩu hệ thống hiện lên màn hình user) — xem cheDoThu.dungKeychain.
if (!dungKeychain(LA_THU)) app.commandLine.appendSwitch('use-mock-keychain');
// App thử không đụng ~/Movies/CT-Studio thật của user (hàng đợi dựng đêm / EX hằng ngày đọc-ghi ở đó).
const STUDIO_THU = thuMucStudioThu(LA_THU, process.env, app.getPath('userData'));
if (STUDIO_THU) process.env.CTLT_STUDIO_DIR = STUDIO_THU;
if (LA_THU) {
  app.on('browser-window-created', (_e, w) => {
    w.setTitle(tieuDeThu(w.getTitle()));
    w.on('page-title-updated', (e, t) => { e.preventDefault(); w.setTitle(tieuDeThu(t)); });
    w.webContents.on('did-finish-load', () => {
      if (laGocApp(w.webContents.getURL())) w.webContents.executeJavaScript(MA_DAI_THU).catch(() => undefined);
    });
    if (AN_CUA_SO) {
      w.setOpacity(0);
      w.setIgnoreMouseEvents(true);
      w.setFocusable(false);
      w.setSkipTaskbar(true);
      w.setHasShadow(false);
    }
  });
}

dangKySchemeDacQuyen();

let cuaSo: BrowserWindow | null = null;
let dangThoat = false;
let caiDat: CaiDat;
let api: ApiLongTieng;
let hang: HangViec;
let mayChuThat: string;
let goiCapNhat: NodeJS.Timeout | null = null;
/** Bài nhạc nền đã lấy về — nguồn DUY NHẤT của URL nghe thử (renderer chỉ đưa mã bài). */
const nhacDaBiet = new Map<string, BaiNhac>();

const taiNguyen = () => path.join(app.getAppPath(), 'resources');
const tacNhan = () => `CTLongTieng/${app.getVersion()} (${process.platform}; ${process.arch})`;

function cuaSoHien(): boolean {
  return !!cuaSo && cuaSo.isVisible() && !cuaSo.isMinimized();
}

function anhChup(): TrangThaiApp {
  return {
    daKetNoi: api.coMa,
    luuMaDuoc: MOCK || luuMaDuoc(),
    mock: MOCK,
    phienBan: app.getVersion(),
    heDieuHanh: process.platform,
    caiDat,
    viec: hang.anhChup(),
    loiMang: hang.loiMang,
    thuMucKetQua: hang.thuMucKetQua,
  };
}

function moApp(): void {
  if (!cuaSo) taoCuaSo();
  cuaSo?.show();
  if (cuaSo?.isMinimized()) cuaSo.restore();
  cuaSo?.focus();
}

function thoat(): void {
  dangThoat = true;
  app.quit();
}

/** Gom nhiều thay đổi tiến độ trong 200 ms thành một lần gửi. */
function baoThayDoi(): void {
  if (goiCapNhat) return;
  goiCapNhat = setTimeout(() => {
    goiCapNhat = null;
    const s = anhChup();
    cuaSo?.webContents.send(KENH.capNhat, s);
    capNhatKhay(s.viec, moApp, thoat);
  }, 200);
}

function taoCuaSo(): void {
  const an = moCungMay();
  cuaSo = new BrowserWindow({
    width: 1180,
    height: 800,
    minWidth: 860,
    minHeight: 600,
    show: false,
    title: 'CT Lồng Tiếng',
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#12141f' : '#f6f7fb',
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    icon: process.platform === 'linux' ? path.join(taiNguyen(), 'icon.png') : undefined,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      // Xuất video vẽ lớp phủ / chuyển cảnh GL trong renderer: cửa sổ bị ẩn / thu nhỏ mà bị hãm thì bước vẽ bò rất chậm.
      backgroundThrottling: false,
      sandbox: true,
      webSecurity: true,
      devTools: !app.isPackaged,
      spellcheck: false,
    },
  });
  const w = cuaSo;
  w.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) void shell.openExternal(url);
    return { action: 'deny' };
  });
  w.webContents.on('will-navigate', (e, url) => {
    if (!laGocApp(url)) e.preventDefault();
  });
  w.webContents.on('will-attach-webview', (e) => e.preventDefault());
  w.once('ready-to-show', () => { if (!an || process.env.CTLT_CHUP) w.show(); });
  w.on('close', (e) => {
    if (!dangThoat) { e.preventDefault(); w.hide(); }
  });
  // Cửa sổ hiện lại ⇒ hỏi ngay (lúc ẩn mà không có việc chạy thì vòng hỏi đã ngừng).
  w.on('show', () => hang.hoiNgay());
  w.on('restore', () => hang.hoiNgay());
  w.on('closed', () => { if (cuaSo === w) { cuaSo = null; datTrinhDungMo(null); } });
  // Nạp lại / renderer chết ⇒ trình dựng không còn phục vụ công cụ (không kịp báo qua IPC).
  w.webContents.on('did-start-navigation', (d) => { if (d.isMainFrame && !d.isSameDocument) datTrinhDungMo(null); });
  w.webContents.on('render-process-gone', () => datTrinhDungMo(null));
  void w.loadURL(DEV_URL ?? `${SCHEME_APP}://app/index.html`);
}

// ── Gọi công cụ Trợ lý trong một cửa sổ trình dựng (cửa sổ chính hoặc cửa sổ ẩn của hàng đợi dựng đêm) ──
const choTra = new Map<string, (kq: { ketQua?: unknown; loi?: string }) => void>();
function goiCongCuCua(wc: Electron.WebContents | null | undefined, ten: string, thamSo: unknown, hetGio = 45_000): Promise<{ ketQua?: unknown; loi?: string }> {
  return new Promise((resolve) => {
    if (!wc || wc.isDestroyed()) { resolve({ loi: 'Cửa sổ app đã đóng.' }); return; }
    const id = randomUUID();
    const h = setTimeout(() => { choTra.delete(id); resolve({ loi: 'Trình dựng không trả lời (đã rời trang dựng?).' }); }, hetGio);
    choTra.set(id, (kq) => { clearTimeout(h); choTra.delete(id); resolve(kq); });
    wc.send(KENH.troLyGoi, id, ten, thamSo);
  });
}

// ── IPC ────────────────────────────────────────────────────────────────────

function tuApp(e: IpcMainInvokeEvent): boolean {
  return laGocApp(e.senderFrame?.url);
}

function xuLy<A extends unknown[], R>(kenh: string, fn: (...a: A) => Promise<R> | R): void {
  ipcMain.handle(kenh, async (e, ...a: unknown[]) => {
    if (!tuApp(e)) throw new Error('IPC bị từ chối');
    // Lời gọi từ trình dựng của cửa sổ chính chạy trong ngữ cảnh mục ⇒ đổi dự án thì việc nặng của mục cũ bị huỷ (CHEO).
    const m = e.sender === cuaSo?.webContents ? /#\/dung\/([^?#]+)/.exec(e.sender.getURL()) : null;
    let muc: string | null = null;
    try { muc = m ? kiemMucId(decodeURIComponent(m[1])) : null; } catch { muc = null; }
    return muc ? chayTheoMuc(muc, () => fn(...(a as A))) : fn(...(a as A));
  });
}

async function boc(fn: () => Promise<unknown>): Promise<KetQuaThaoTac> {
  try { await fn(); return { ok: true }; } catch (e) { return { ok: false, loi: (e as Error).message }; }
}

function dangKyIpc(): void {
  xuLy(KENH.layTrangThai, () => anhChup());
  xuLy(KENH.lamMoi, () => { hang.hoiNgay(); });

  xuLy(KENH.ketNoi, (ma: unknown) => boc(async () => {
    const s = typeof ma === 'string' ? ma.trim() : '';
    if (!laMaKetNoi(s)) throw new Error('Mã kết nối phải bắt đầu bằng "ctlt_" — hãy chép đúng mã từ trang web.');
    await api.kiemMa(s);
    await luuMa(s);
    api.datMa(s);
    hang.batDau();
    baoThayDoi();
  }));

  xuLy(KENH.dangXuat, async () => {
    await xoaMa();
    api.datMa(null);
    hang.xoaHet();
    baoThayDoi();
  });

  xuLy(KENH.moTrangWeb, () => shell.openExternal(`${mayChuThat}/long-tieng`));

  const tuyChon = (v: unknown) => kiemTuyChon(v, { lang: caiDat.ngonNgu, goc: caiDat.goc, nhip: caiDat.nhip, nhacNen: caiDat.nhacNen });

  xuLy(KENH.dsNhac, async () => {
    try {
      const ds = await api.dsNhac();
      nhacDaBiet.clear();
      for (const b of ds) nhacDaBiet.set(b.id, b);
      return { ok: true, ds: ds.map((b) => ({ ...b, nghiThu: b.nghiThu ? `ctlt-media://nghe-thu/${encodeURIComponent(b.id)}` : null })) };
    } catch (e) {
      return { ok: false, loi: (e as Error).message, ds: [] };
    }
  });

  xuLy(KENH.chonNhacTep, async () => {
    const r = await dialog.showOpenDialog(cuaSo!, {
      title: 'Chọn nhạc nền của bạn',
      properties: ['openFile'],
      filters: [{ name: 'Âm thanh', extensions: ['mp3', 'm4a', 'aac', 'wav', 'ogg', 'opus', 'flac'] }],
    });
    const p = r.filePaths[0];
    if (r.canceled || !p) return { ok: false };
    if (!laTepNhac(p)) return { ok: false, loi: 'Chỉ nhận tệp âm thanh (mp3, m4a, wav, ogg, flac…).' };
    caiDat = { ...caiDat, nhacNenTep: p, nhacNen: { ...caiDat.nhacNen, loai: 'tep', id: null } };
    await ghiCaiDat(caiDat);
    baoThayDoi();
    return { ok: true, ten: path.basename(p) };
  });

  xuLy(KENH.taoViecLink, (url: unknown, tc: unknown) => boc(async () => {
    const link = kiemLink(url);
    if (!link) throw new Error('Link không hợp lệ — hãy dán link http(s) của video.');
    await hang.taoTuLink(link, tuyChon(tc));
  }));

  xuLy(KENH.chonTep, (tc: unknown) => boc(async () => {
    const r = await dialog.showOpenDialog(cuaSo!, {
      title: 'Chọn video để lồng tiếng',
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'Video', extensions: ['mp4', 'mkv', 'webm', 'mov', 'm4v', 'avi', 'flv', 'ts', 'wmv'] }],
    });
    if (r.canceled || !r.filePaths.length) return;
    const { boQua } = await hang.taoTuTep(r.filePaths, tuyChon(tc));
    if (boQua.length) throw new Error(`Bỏ qua ${boQua.length} tệp không phải video: ${boQua.slice(0, 3).join(', ')}`);
  }));

  xuLy(KENH.taoViecTep, (dsDuongDan: unknown, tc: unknown) => boc(async () => {
    if (!Array.isArray(dsDuongDan) || dsDuongDan.length > 50) throw new Error('Danh sách tệp không hợp lệ.');
    const ds = dsDuongDan.filter((p): p is string => typeof p === 'string' && path.isAbsolute(p) && laTepVideo(p));
    if (!ds.length) throw new Error('Không có tệp video nào (mp4, mkv, webm, mov…).');
    const { boQua } = await hang.taoTuTep(ds, tuyChon(tc));
    const boThem = dsDuongDan.length - ds.length + boQua.length;
    if (boThem) throw new Error(`Bỏ qua ${boThem} tệp không phải video.`);
  }));

  xuLy(KENH.huyViec, (id: unknown) => boc(async () => { const v = kiemId(id); if (v) await hang.huy(v); }));
  xuLy(KENH.thuLai, (id: unknown) => boc(async () => { const v = kiemId(id); if (v) await hang.thuLai(v); }));
  xuLy(KENH.taiTrenMay, (id: unknown) => boc(async () => { const v = kiemId(id); if (v) void hang.taiTrenMay(v); }));
  xuLy(KENH.taiVe, (id: unknown) => boc(async () => { const v = kiemId(id); if (v) hang.taiVeThuCong(v); }));
  xuLy(KENH.moThuMucViec, async (id: unknown) => {
    const v = kiemId(id);
    const p = v ? hang.thuMucCuaViec(v) : null;
    if (p) await shell.openPath(p);
  });

  xuLy(KENH.thuVien, () => quetThuVien(hang.thuMucKetQua));
  xuLy(KENH.moThuMucMuc, async (id: unknown) => {
    const m = kiemMucId(id);
    const p = m ? duongDanMuc(hang.thuMucKetQua, m) : null;
    if (p) await shell.openPath(p);
  });
  xuLy(KENH.docPhuDe, async (id: unknown, loai: unknown) => {
    const m = kiemMucId(id);
    if (!m || (loai !== 'vi' && loai !== 'goc')) return null;
    return docPhuDe(hang.thuMucKetQua, m, loai);
  });

  xuLy(KENH.docMocTu, async (id: unknown) => { const m = kiemMucId(id); return m ? docMocTu(hang.thuMucKetQua, m) : null; });
  xuLy(KENH.ghiPhuDe, async (id: unknown, srt: unknown, tu: unknown) => { const m = kiemMucId(id); return m ? ghiPhuDe(hang.thuMucKetQua, m, srt, tu) : { ok: false, loi: 'Mã mục không hợp lệ.' }; });

  // ── Thư viện: dữ liệu người dùng + ảnh thu nhỏ ──
  xuLy(KENH.nguoiDung, () => layNguoiDung());
  xuLy(KENH.luuXem, (id: unknown, viTri: unknown, thoiLuong: unknown) => {
    const m = kiemMucId(id);
    if (!m || typeof viTri !== 'number' || typeof thoiLuong !== 'number') return layNguoiDung();
    return luuXem(m, viTri, thoiLuong);
  });
  xuLy(KENH.datDaXem, (id: unknown, da: unknown) => {
    const m = kiemMucId(id);
    return m ? datDaXem(m, da === true) : layNguoiDung();
  });
  xuLy(KENH.boSuuTap, (t: unknown) => {
    const o = (typeof t === 'object' && t ? t : {}) as Record<string, unknown>;
    const id = typeof o.id === 'string' ? o.id : '';
    const ten = typeof o.ten === 'string' ? o.ten : '';
    let tt: ThaoTacBoSuuTap | null = null;
    if (o.loai === 'tao') tt = { loai: 'tao', ten };
    else if (o.loai === 'doi-ten') tt = { loai: 'doi-ten', id, ten };
    else if (o.loai === 'xoa') tt = { loai: 'xoa', id };
    else if (o.loai === 'gan') { const m = kiemMucId(o.mucId); if (m) tt = { loai: 'gan', id, mucId: m, bat: o.bat === true }; }
    return tt ? thaoTacBoSuuTap(tt) : layNguoiDung();
  });
  xuLy(KENH.anhNho, async (id: unknown) => {
    const m = kiemMucId(id);
    if (!m) return null;
    const v = await tepVideoCua(hang.thuMucKetQua, m, 'vi') ?? await tepVideoCua(hang.thuMucKetQua, m, 'viGoc');
    const ten = v ? await anhNhoCua(v) : null;
    return ten ? `ctlt-media://anh-nho/${ten}` : null;
  });
  const baoTuLieuNhap = () => { cuaSo?.webContents.send(KENH.tuLieuDoi); };
  const ketQuaNhap = async (ds: string[]) => {
    const { them, boQua } = await nhapVideo(hang.thuMucKetQua, ds);
    // Vừa nhập xong là làm tư liệu NỀN ngay (proxy 720p cho 4K/HEVC, sóng âm, dải ảnh) — tới lúc mở trình dựng thì đã sẵn,
    // không phải chờ. Chạy nối đuôi ở ưu tiên thấp (xem tuLieu.ts), không chặn lời đáp này.
    for (const m of them) {
      void tepVideoCua(hang.thuMucKetQua, m, 'vi').then((p) => (p ? layTuLieu(p, () => baoTuLieuNhap()) : null)).catch(() => undefined);
      // L1: lập chỉ mục hiểu video nền ngay khi nhập (Whisper chỉ khi đã cài; một chỉ mục một lúc).
      void hieu.lapChiMuc(hang.thuMucKetQua, m, { chepLoi: true }).catch(() => undefined);
    }
    return { ok: them.length > 0, them, ...(boQua.length ? { loi: `Bỏ qua ${boQua.length} tệp (chỉ nhận video mp4, mov, m4v, webm, mkv hoặc tiếng m4a, mp3, wav, aac, flac, ogg, opus): ${boQua.slice(0, 3).join(', ')}` } : {}) };
  };
  xuLy(KENH.nhapChon, async () => {
    const r = await dialog.showOpenDialog(cuaSo!, {
      title: 'Nhập video tự quay (hoặc tệp tiếng mic rời) để dựng',
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'Video', extensions: ['mp4', 'mov', 'm4v', 'webm', 'mkv'] }, { name: 'Tiếng (mic rời)', extensions: ['m4a', 'mp3', 'wav', 'aac', 'flac', 'ogg', 'opus'] }],
    });
    if (r.canceled || !r.filePaths.length) return { ok: false, them: [] };
    return ketQuaNhap(r.filePaths.slice(0, 50));
  });
  xuLy(KENH.nhapTha, async (ds: unknown) => {
    if (!Array.isArray(ds) || ds.length > 50) return { ok: false, them: [], loi: 'Danh sách tệp không hợp lệ.' };
    return ketQuaNhap(ds.filter((p): p is string => typeof p === 'string' && path.isAbsolute(p)));
  });
  xuLy(KENH.hienTep, (id: unknown, ten: unknown) => {
    const m = kiemMucId(id);
    const p = m && typeof ten === 'string' ? duongDanTep(hang.thuMucKetQua, m, ten) : null;
    if (p) shell.showItemInFolder(p);
  });

  // ── Trình dựng ──
  // Cửa sổ chính mở / lưu mục mà việc nền (hàng đợi đêm, EX) đang giữ ⇒ chỉ đọc + từ chối lưu (khoaMuc.ts, CHEO).
  ipcMain.handle(KENH.docDuAn, async (e, id: unknown) => {
    if (!tuApp(e)) throw new Error('IPC bị từ chối');
    const m = kiemMucId(id);
    if (!m) return { duAn: null, canhBao: 'Mã mục không hợp lệ.', rong: null, cao: null, thoiLuong: null };
    const r = await dung.docDuAn(hang.thuMucKetQua, m);
    const nen = e.sender === cuaSo?.webContents ? viecNenCua(m) : null;
    return nen ? { ...r, chiDoc: loiMucNen(nen) } : r;
  });
  ipcMain.handle(KENH.luuDuAn, async (e, id: unknown, d: unknown) => {
    if (!tuApp(e)) throw new Error('IPC bị từ chối');
    return boc(async () => {
      const m = kiemMucId(id);
      if (!m) throw new Error('Mã mục không hợp lệ.');
      const chan = kiemGhiDuAn(m, e.sender === cuaSo?.webContents);
      if (chan) throw new Error(chan);
      await dung.luuDuAn(hang.thuMucKetQua, m, d);
    });
  });
  xuLy(KENH.chonAnhLop, async (id: unknown) => {
    const m = kiemMucId(id);
    if (!m) return { ok: false, loi: 'Mã mục không hợp lệ.' };
    const r = await dialog.showOpenDialog(cuaSo!, {
      title: 'Chọn logo / ảnh để chèn',
      properties: ['openFile'],
      filters: [{ name: 'Ảnh', extensions: ['png', 'jpg', 'jpeg', 'webp', 'svg'] }],
    });
    const p = r.filePaths[0];
    if (r.canceled || !p) return { ok: false };
    try { return { ok: true, ...(await dung.chepAnhVaoMuc(hang.thuMucKetQua, m, p)) }; } catch (e) { return { ok: false, loi: (e as Error).message }; }
  });
  // L4: Trợ lý / Claude Code chèn ảnh / logo / Lottie / .glb theo ĐƯỜNG DẪN người dùng đưa (không hộp chọn tệp).
  // kiemDuongDanNhap chặn đường dẫn tương đối / ẩn / không phải tệp; chepAnhVaoMuc kiểm đuôi + nội dung thật + cỡ.
  xuLy(KENH.anhTuDuongDan, async (id: unknown, duongDan: unknown) => {
    const m = kiemMucId(id);
    if (!m) return { ok: false, loi: 'Mã mục không hợp lệ.' };
    const k = await kiemDuongDanNhap(duongDan);
    if ('loi' in k) return { ok: false, loi: k.loi };
    try { return { ok: true, ...(await dung.chepAnhVaoMuc(hang.thuMucKetQua, m, k.p)) }; } catch (e) { return { ok: false, loi: (e as Error).message }; }
  });
  xuLy(KENH.kho, () => docKho());
  xuLy(KENH.khoTai, (id: unknown) => taiMucKho(id));
  xuLy(KENH.khoGiayPhep, () => docGiayPhepKho());
  let henDoiCongCu: NodeJS.Timeout | null = null;
  ngheDoiCongCu(() => {
    if (henDoiCongCu) return;
    henDoiCongCu = setTimeout(() => {
      henDoiCongCu = null;
      void trangThaiCongCu().then((t) => {
        cuaSo?.webContents.send(KENH.congCuDoi, t);
        // Việc xong ⇒ tư liệu (kết quả tách) đổi.
        if (t.viec.some((v) => v.giai === 'xong')) cuaSo?.webContents.send(KENH.tuLieuDoi);
      });
    }, 250);
  });
  xuLy(KENH.congCu, () => trangThaiCongCu());
  xuLy(KENH.congCuCai, (g: unknown) => caiGoi(g as 'tach-nhac'));
  // Trình quản lý model AI (moHinh.ts) — tải chỉ khi renderer gọi moHinhTai (người dùng đã bấm đồng ý).
  noiPython({ python: timPython, goi: trangThaiGoiCua, venv: thuMucPy });
  let henDoiMoHinh: NodeJS.Timeout | null = null;
  ngheDoiMoHinh(() => {
    if (henDoiMoHinh) return;
    henDoiMoHinh = setTimeout(() => { henDoiMoHinh = null; void trangThaiMoHinh().then((t) => cuaSo?.webContents.send(KENH.moHinhDoi, t)); }, 250);
  });
  xuLy(KENH.moHinh, (doVenv: unknown) => trangThaiMoHinh(doVenv === true));
  xuLy(KENH.moHinhTai, (id: unknown) => taiMoHinhIpc(id));
  xuLy(KENH.moHinhHuy, (id: unknown) => huyTaiMoHinh(id));
  xuLy(KENH.moHinhXoa, async (id: unknown) => {
    const cfg = await fsp.readFile(path.join(thuMucPy(), 'pyvenv.cfg'), 'utf8').catch(() => '');
    return xoaMoHinh(id, /^home\s*=\s*(.+)$/m.exec(cfg)?.[1]?.trim() ?? null);
  });
  void nhanChoCu(thuMucPy()).catch(() => undefined);
  // Câu "Đã dừng <việc> … mở lại dự án <tên>" dùng tên thư viện người dùng thấy, không dùng mucId (CHEO).
  datTimTenMuc((m) => tieuDeMuc(hang.thuMucKetQua, m));
  datBaoDung((cau) => { if (cuaSo && !cuaSo.isDestroyed()) cuaSo.webContents.send(KENH.baoDung, cau); });
  xuLy(KENH.khoangLang, async (id: unknown, ban: unknown, ds: unknown, ng: unknown, tt: unknown) => {
    const m = kiemMucId(id);
    if (!m || !Array.isArray(ds)) return { ok: false, loi: 'Tham số không hợp lệ.' };
    const khoang: Array<{ nguon: string; a: number; b: number }> = [];
    for (const n of ds.slice(0, 50)) {
      if (typeof n !== 'string') continue;
      const mm = n === '' ? m : kiemMucId(n);
      if (!mm) continue;
      const b = n === '' && ban === 'viGoc' ? 'viGoc' : 'vi';
      const p = await tepVideoCua(hang.thuMucKetQua, mm, b) ?? await tepVideoCua(hang.thuMucKetQua, mm, b === 'vi' ? 'viGoc' : 'vi');
      if (!p) continue;
      try {
        for (const k of await khoangLangCua(p, typeof ng === 'number' ? ng : -35, typeof tt === 'number' ? tt : 0.6)) khoang.push({ nguon: n, ...k });
      } catch (e) { return { ok: false, loi: (e as Error).message }; }
    }
    return { ok: true, khoang };
  });
  // ── Làm sạch tiếng thu (I3): '' = video chính của mục; còn lại là mã mục thư viện của nguồn clip ──
  const tepNguonAm = async (id: unknown, ban: unknown, nguon: unknown): Promise<string | null> => {
    const m = kiemMucId(id);
    if (!m || typeof nguon !== 'string') return null;
    const mm = nguon === '' ? m : kiemMucId(nguon);
    if (!mm) return null;
    const b = nguon === '' && ban === 'viGoc' ? 'viGoc' : 'vi';
    return (await tepVideoCua(hang.thuMucKetQua, mm, b)) ?? (await tepVideoCua(hang.thuMucKetQua, mm, b === 'vi' ? 'viGoc' : 'vi'));
  };
  xuLy(KENH.lamSachDo, async (id: unknown, ban: unknown, nguon: unknown, doan: unknown) => {
    const p = await tepNguonAm(id, ban, nguon);
    if (!p) return { ok: false, loi: 'Không tìm thấy tệp của nguồn.' };
    const d = doan as { a?: unknown; b?: unknown } | null | undefined;
    const k = d && typeof d.a === 'number' && typeof d.b === 'number' && Number.isFinite(d.a) && d.b > d.a ? { a: Math.max(0, d.a), b: Math.min(d.b, d.a + 5) } : null;
    return doTiengThu(p, k);
  });
  xuLy(KENH.doAmKenh, (id: unknown, d: unknown, buoc: unknown) => { const m = kiemMucId(id); return m ? dung.doAmDuAn(hang.thuMucKetQua, m, d, buoc) : { ok: false, loi: 'Mã mục không hợp lệ.' }; });
  xuLy(KENH.chiMucAmKho, (loai: unknown, rels: unknown) => chiMucAmKho(loai, rels));
  xuLy(KENH.lamSachNghe, async (id: unknown, ban: unknown, nguon: unknown, a: unknown, b: unknown, ch: unknown, al: unknown, im: unknown) => {
    const p = await tepNguonAm(id, ban, nguon);
    if (!p) return { ok: false, loi: 'Không tìm thấy tệp của nguồn.' };
    const d = im as { a?: unknown; b?: unknown } | null;
    const doanIm = d && typeof d.a === 'number' && typeof d.b === 'number' && Number.isFinite(d.a) && Number.isFinite(d.b) && d.b > d.a ? { a: d.a, b: d.b } : null;
    return ngheThuLamSach(p, Number(a), Number(b), ch, typeof al === 'number' ? al : 1, doanIm);
  });
  xuLy(KENH.tuDem, async (id: unknown, ban: unknown, ds: unknown) => {
    const m = kiemMucId(id);
    if (!m || !Array.isArray(ds)) return { ok: false, loi: 'Tham số không hợp lệ.' };
    const khoang: Array<{ nguon: string; a: number; b: number; ly: 'tu' | 'ngap' }> = [];
    const thieu: string[] = [];
    for (const n of ds.slice(0, 50)) {
      if (typeof n !== 'string') continue;
      const mm = n === '' ? m : kiemMucId(n);
      if (!mm) continue;
      const b = n === '' && ban === 'viGoc' ? 'viGoc' : 'vi';
      const p = await tepVideoCua(hang.thuMucKetQua, mm, b) ?? await tepVideoCua(hang.thuMucKetQua, mm, b === 'vi' ? 'viGoc' : 'vi');
      if (!p) continue;
      try {
        const r = await tuDemCua(p);
        if (!r) { thieu.push(mm); continue; }
        for (const k of r) khoang.push({ nguon: n, ...k });
      } catch (e) { return { ok: false, loi: (e as Error).message }; }
    }
    return { ok: true, khoang, thieu };
  });
  xuLy(KENH.theoDoi, async (id: unknown, ng: unknown, ban: unknown, a: unknown, b: unknown, cd: unknown, vung: unknown) => {
    const m = kiemMucId(id);
    const nguon = typeof ng === 'string' && (ng === '' || kiemMucId(ng)) ? ng : null;
    if (!m || nguon === null || typeof a !== 'number' || typeof b !== 'number' || !(b > a)) return { ok: false, loi: 'Tham số không hợp lệ.' };
    const banV = ban === 'viGoc' ? 'viGoc' : 'vi';
    const tep = await tepVideoCua(hang.thuMucKetQua, nguon || m, banV) ?? await tepVideoCua(hang.thuMucKetQua, nguon || m, banV === 'vi' ? 'viGoc' : 'vi');
    if (!tep) return { ok: false, loi: 'Không tìm thấy video.' };
    const vg = Array.isArray(vung) && vung.length === 4 && vung.every((x) => typeof x === 'number' && x >= 0 && x <= 1) ? (vung as [number, number, number, number]) : undefined;
    return theoDoiVung(tep, a, b, cd === 'bam' ? 'bam' : 'mat', vg);
  });
  // ── Trợ lý AI (claude có sẵn trên máy + MCP của trình dựng) ──
  // Công cụ cấp app (danh_sach_muc, mo_du_an, trang_thai_app) ở main; còn lại tới trình dựng của cửa sổ chính.
  datGoiRenderer((ten, thamSo, hetGio) => xuLyCongCuApp(ten, thamSo, hetGio));
  // Trình dựng của CỬA SỔ CHÍNH bật/tắt phục vụ công cụ (cửa sổ ẩn của hàng đợi đêm không tính).
  ipcMain.handle(KENH.troLyDangMo, (e, dang: unknown) => {
    if (!tuApp(e) || e.sender !== cuaSo?.webContents) return;
    const m = /#\/dung\/([^?#]+)/.exec(e.sender.getURL());
    let id: string | null = null;
    try { id = dang === true && m ? kiemMucId(decodeURIComponent(m[1])) : null; } catch { id = null; }
    datTrinhDungMo(id);
  });
  xuLy(KENH.mcpNgoaiTrangThai, () => trangThaiMcpNgoai());
  xuLy(KENH.mcpNgoaiDat, (bat: unknown) => datMcpNgoai(bat === true));
  xuLy(KENH.troLyTra, (id: unknown, kq: unknown) => {
    if (typeof id === 'string') choTra.get(id)?.((kq && typeof kq === 'object' ? kq : { loi: 'Trả lời lạ.' }) as { ketQua?: unknown; loi?: string });
  });
  xuLy(KENH.troLyCo, () => { const p = timClaude(); return { co: !!p, viTri: p }; });
  xuLy(KENH.troLyHoi, (c: unknown, ph: unknown, tiep: unknown, m: unknown) => {
    if (typeof c !== 'string' || !c.trim()) return { ok: false, loi: 'Câu hỏi trống.' };
    if (typeof ph !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ph)) return { ok: false, loi: 'Mã phiên không hợp lệ.' };
    const model = typeof m === 'string' && /^[a-z0-9.-]{1,40}$/i.test(m) ? m : undefined;
    return hoiTroLy(c, ph, tiep === true, (su) => cuaSo?.webContents.send(KENH.troLySuKien, su), model);
  });
  xuLy(KENH.troLyHuy, (ph: unknown) => { if (typeof ph === 'string') { huyTroLy(ph); huyCuongMini(ph); } });
  // Bộ não CuongMini (máy chủ): cùng phiên/sự kiện với claude CLI, khác ai giữ vòng lặp (troLyCuongMini.ts).
  xuLy(KENH.troLyMayChuCo, () => trangThaiCuongMini());
  xuLy(KENH.troLyMayChuHoi, (c: unknown, ph: unknown, tiep: unknown) => {
    if (typeof c !== 'string' || !c.trim()) return { ok: false, loi: 'Câu hỏi trống.' };
    if (typeof ph !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ph)) return { ok: false, loi: 'Mã phiên không hợp lệ.' };
    return hoiCuongMini(c, ph, tiep === true, (su) => cuaSo?.webContents.send(KENH.troLySuKien, su));
  });
  xuLy(KENH.tuDungTrangThai, () => trangThaiTuDung());
  xuLy(KENH.tuDungChay, async (id: unknown, tc: unknown) => {
    const m = kiemMucId(id);
    if (!m) return { ok: false, loi: 'Mã mục không hợp lệ.' };
    const clip = await tepVideoCua(hang.thuMucKetQua, m, 'vi') ?? await tepVideoCua(hang.thuMucKetQua, m, 'viGoc');
    if (!clip) return { ok: false, loi: 'Không tìm thấy video.' };
    const o = (tc && typeof tc === 'object' ? tc : {}) as Record<string, unknown>;
    return chayTuDung(m, clip, {
      khung: o.khung === 'doc' || o.khung === 'ngang' ? o.khung : 'ca-hai',
      tieuDe: typeof o.tieuDe === 'string' ? o.tieuDe : undefined,
      giuLang: o.giuLang === true, nhanh: o.nhanh === true, ngonNgu: o.ngonNgu === 'vi' ? 'vi' : 'en', khongPhuDe: o.khongPhuDe === true,
    }, (d) => cuaSo?.webContents.send(KENH.tuDungDong, m, d));
  });
  xuLy(KENH.tuDungHuy, (id: unknown) => { const m = kiemMucId(id); if (m) huyTuDung(m); });
  // ── Brand kit (G2) + hàng đợi dựng đêm (G4) + EX hằng ngày (G7) ──
  xuLy(KENH.brandDoc, () => docBrand());
  xuLy(KENH.brandGhi, async (b: unknown) => { try { return { ok: true, brand: await ghiBrand(b) }; } catch (e) { return { ok: false, loi: (e as Error).message }; } });
  xuLy(KENH.brandChonLogo, () => chonLogoBrand(cuaSo));
  xuLy(KENH.brandLogoVaoMuc, (id: unknown) => { const m = kiemMucId(id); return m ? logoBrandVaoMuc(hang.thuMucKetQua, m) : { ok: false, loi: 'Mã mục không hợp lệ.' }; });
  xuLy(KENH.brandMoThuMuc, async () => { await docBrand(); await shell.openPath(thuMucBrand()); });
  // ── Công thức của tôi (M2) ── CTLT_CONG_THUC_NHAP / _XUAT = đường dẫn sẵn (chỉ chế độ --mock, để thử tự động không qua hộp thoại).
  xuLy(KENH.congThucDoc, () => docCongThuc());
  xuLy(KENH.congThucGhi, async (ds: unknown) => { try { return { ok: true, ds: await ghiCongThuc(ds) }; } catch (e) { return { ok: false, loi: (e as Error).message }; } });
  xuLy(KENH.congThucXuat, () => xuatCongThuc(cuaSo, MOCK ? process.env.CTLT_CONG_THUC_XUAT || undefined : undefined));
  xuLy(KENH.congThucNhap, () => nhapCongThuc(cuaSo, MOCK ? process.env.CTLT_CONG_THUC_NHAP || undefined : undefined));
  xuLy(KENH.hangDemTrangThai, () => trangThaiHangDem());
  xuLy(KENH.hangDemDat, (o: unknown) => {
    const x = (o && typeof o === 'object' ? o : {}) as Record<string, unknown>;
    return datHangDem({ ...(typeof x.bat === 'boolean' ? { bat: x.bat } : {}), ...(x.cauHinh !== undefined ? { cauHinh: x.cauHinh } : {}) });
  });
  xuLy(KENH.hangDemChayNgay, () => chayNgayHangDem());
  xuLy(KENH.hangDemMo, async (noi: unknown) => {
    const t = await trangThaiHangDem();
    const p = noi === 'ra' ? t.thuMuc.ra : noi === 'ex' ? t.thuMuc.ex : t.thuMuc.vao;
    await fsp.mkdir(p, { recursive: true });
    await shell.openPath(p);
  });
  xuLy(KENH.exHangNgayChay, (id: unknown, o: unknown) => {
    const m = kiemMucId(id);
    if (!m) return { ok: false, loi: 'Mã mục không hợp lệ.' };
    const x = (o && typeof o === 'object' ? o : {}) as Record<string, unknown>;
    return chayExHangNgay(m, {
      ngonNgu: x.ngonNgu === 'vi' ? 'vi' : 'en',
      ...(typeof x.tieuDe === 'string' ? { tieuDe: x.tieuDe.replace(/[\u0000-\u001f]/g, ' ').slice(0, 120) } : {}),
      ...(Array.isArray(x.boQua) ? { boQua: x.boQua.filter((v): v is string => typeof v === 'string').slice(0, 4) } : {}),
    });
  });
  xuLy(KENH.tuDungTep, async (p: unknown, viec: unknown) => {
    // Chỉ tệp nằm trong thư mục thư viện (kết quả tự dựng nằm cạnh clip của mục).
    if (typeof p !== 'string' || !path.isAbsolute(p)) return { ok: false, loi: 'Đường dẫn không hợp lệ.' };
    const thuc = await fsp.realpath(p).catch(() => null);
    const goc = await fsp.realpath(hang.thuMucKetQua).catch(() => path.resolve(hang.thuMucKetQua));
    if (!thuc) return { ok: false, loi: 'Không thấy tệp.' };
    if (!thuc.startsWith(goc + path.sep)) return { ok: false, loi: 'Tệp nằm ngoài thư viện.' };
    if (viec === 'finder') { shell.showItemInFolder(thuc); return { ok: true }; }
    if (viec === 'nhap') { const r = await ketQuaNhap([thuc]); return { ok: r.ok, loi: r.loi, them: r.them }; }
    const e = await shell.openPath(thuc);
    return e ? { ok: false, loi: e } : { ok: true };
  });
  xuLy(KENH.bamLop, (id: unknown, v: unknown, lop: unknown) => {
    const m = kiemMucId(id);
    return m ? dung.bamLop(hang.thuMucKetQua, m, v, lop) : { ok: false, loi: 'Mã mục không hợp lệ.' };
  });
  xuLy(KENH.rotoChay, (id: unknown, v: unknown, ts: unknown) => {
    const m = kiemMucId(id);
    return m ? rotoChay(hang.thuMucKetQua, m, v, ts) : { ok: false, loi: 'Mã mục không hợp lệ.' };
  });
  xuLy(KENH.rotoKhung, (id: unknown, r: unknown, tu: unknown, so: unknown) => {
    const m = kiemMucId(id);
    return m ? rotoKhung(hang.thuMucKetQua, m, r, tu, so) : [];
  });
  xuLy(KENH.rotoXoa, (id: unknown, r: unknown) => {
    const m = kiemMucId(id);
    return m ? rotoXoa(hang.thuMucKetQua, m, r) : { ok: false };
  });
  xuLy(KENH.bamMatNa, (id: unknown, v: unknown, ts: unknown) => {
    const m = kiemMucId(id);
    return m ? bamMatNa(hang.thuMucKetQua, m, v, ts) : { ok: false, loi: 'Mã mục không hợp lệ.' };
  });
  xuLy(KENH.xoaVatChay, (id: unknown, v: unknown, ts: unknown) => {
    const m = kiemMucId(id);
    return m ? xoaVatChay(hang.thuMucKetQua, m, v, ts) : { ok: false, loi: 'Mã mục không hợp lệ.' };
  });
  xuLy(KENH.xoaVatKhung, (id: unknown, x: unknown, tu: unknown, so: unknown) => {
    const m = kiemMucId(id);
    return m ? xoaVatKhung(hang.thuMucKetQua, m, x, tu, so) : [];
  });
  xuLy(KENH.xoaVatXoa, (id: unknown, x: unknown) => {
    const m = kiemMucId(id);
    return m ? xoaVatXoa(hang.thuMucKetQua, m, x) : { ok: false };
  });
  xuLy(KENH.catCanhClip, (id: unknown, v: unknown, c: unknown) => {
    const m = kiemMucId(id);
    return m ? catCanhClip(hang.thuMucKetQua, m, v, c) : { ok: false, loi: 'Mã mục không hợp lệ.' };
  });
  xuLy(KENH.hinhAi, (id: unknown, v: unknown, viec: unknown, ts: unknown) => {
    const m = kiemMucId(id);
    return m ? hinhAiIpc(hang.thuMucKetQua, m, v, viec, ts) : { ok: false, loi: 'Mã mục không hợp lệ.' };
  });
  xuLy(KENH.nuongMau, (m: unknown) => {
    return nuongMau(chuanHoaMau(m));
  });
  xuLy(KENH.khungMau, (id: unknown, v: unknown, t: unknown, cd: unknown) => {
    const m = kiemMucId(id);
    return m ? dung.khungMauThat(hang.thuMucKetQua, m, v, t, cd === 'nguoi' ? 'nguoi' : 'mau') : { ok: false, loi: 'Mã mục không hợp lệ.' };
  });
  xuLy(KENH.giayXemKhung, (id: unknown, v: unknown, t: unknown) => {
    const m = kiemMucId(id);
    return m ? giayXemKhung(hang.thuMucKetQua, m, v, t) : { ok: false, loi: 'Mã mục không hợp lệ.' };
  });
  xuLy(KENH.tepJ7, async (id: unknown, y: unknown) => {
    const m = kiemMucId(id);
    const yc = kiemYeuCauJ7(y);
    if (!m || !yc) return { ok: false, loi: 'Yêu cầu tệp J7 không hợp lệ.' };
    const r = await dungTepJ7(hang.thuMucKetQua, m, yc);
    return r.ok ? { ok: true, url: r.url } : r;
  });
  xuLy(KENH.taoPhuDe, async (id: unknown, nn: unknown) => {
    const m = kiemMucId(id);
    if (!m) return { ok: false, loi: 'Mã mục không hợp lệ.' };
    const p = await tepVideoCua(hang.thuMucKetQua, m, 'vi') ?? await tepVideoCua(hang.thuMucKetQua, m, 'viGoc');
    if (!p) return { ok: false, loi: 'Không tìm thấy tệp video.' };
    const ngonNgu = nn === 'vi' || nn === 'en' || nn === 'zh' ? nn : 'auto';
    return taoPhuDe(p, m, ngonNgu, () => undefined);
  });
  xuLy(KENH.tachNhac, async (id: unknown, ban: unknown) => {
    const m = kiemMucId(id);
    if (!m) return { ok: false, loi: 'Mã mục không hợp lệ.' };
    const p = await tepVideoCua(hang.thuMucKetQua, m, ban === 'viGoc' ? 'viGoc' : 'vi') ?? await tepVideoCua(hang.thuMucKetQua, m, 'vi');
    if (!p) return { ok: false, loi: 'Không tìm thấy tệp video.' };
    return tachNhac(p, m.replace(/^\d{4}-\d{2}-\d{2} /, ''));
  });
  xuLy(KENH.nhip, async (n: unknown) => {
    try {
      const o = (typeof n === 'object' && n ? n : {}) as Record<string, unknown>;
      let p: string | null = null;
      if (typeof o.kho === 'string') p = await tepTrongKho(o.kho);
      else {
        const m = kiemMucId(o.mucId);
        if (m) p = await tepVideoCua(hang.thuMucKetQua, m, o.ban === 'viGoc' ? 'viGoc' : 'vi');
      }
      if (!p) return { ok: false, loi: 'Không tìm thấy tệp để bắt nhịp.' };
      const goiY = typeof o.bpm === 'number' && Number.isFinite(o.bpm) ? o.bpm : null;
      return { ok: true, ...(await nhipCuaTep(p, goiY)) };
    } catch (e) { return { ok: false, loi: (e as Error).message }; }
  });
  // ── Một câu → video (G1): bản đề xuất dựng + nhập thư mục cảnh quay ──
  xuLy(KENH.deXuatDoc, async (id: unknown) => { const m = kiemMucId(id); return m ? docDeXuat(hang.thuMucKetQua, m) : null; });
  xuLy(KENH.deXuatGhi, async (id: unknown, d: unknown) => { const m = kiemMucId(id); return m ? ghiDeXuat(hang.thuMucKetQua, m, d) : { ok: false, loi: 'Mã mục không hợp lệ.' }; });
  // K6 — làm cho viral: mục con mỗi nền tảng (clone) + viral.json.
  xuLy(KENH.viralTaoMuc, async (id: unknown, h: unknown, c: unknown) => { const m = kiemMucId(id); return m ? taoMucViral(hang.thuMucKetQua, m, h, c) : { ok: false, loi: 'Mã mục không hợp lệ.' }; });
  xuLy(KENH.viralDoc, async (id: unknown) => { const m = kiemMucId(id); return m ? docViral(hang.thuMucKetQua, m) : null; });
  xuLy(KENH.viralGhi, async (id: unknown, b: unknown) => { const m = kiemMucId(id); return m ? ghiViral(hang.thuMucKetQua, m, b) : { ok: false, loi: 'Mã mục không hợp lệ.' }; });
  // L3 — tự kiểm: Vision trên khung nền bản nháp (không đụng tệp, chỉ đọc khung renderer gửi).
  xuLy(KENH.tuKiemVision, (k: unknown, w: unknown, h: unknown) => visionKhungTuKiem(k, w, h));
  xuLy(KENH.khungNhap, (id: unknown, v: unknown, t: unknown, phu: unknown) => {
    const m = kiemMucId(id);
    return m ? khungNhapThat(hang.thuMucKetQua, m, v, t, phu) : { ok: false, loi: 'Mã mục không hợp lệ.' };
  });
  // L2 — học theo mẫu: đo mẫu trên máy ⇒ preset phong cách (chỉ số đo) ở userData/phong-cach.json.
  xuLy(KENH.phongCachHoc, async (y0: unknown) => {
    const y = (typeof y0 === 'object' && y0 ? y0 : {}) as Record<string, unknown>;
    const s = (k: string) => (typeof y[k] === 'string' && (y[k] as string).trim() ? (y[k] as string).trim().slice(0, 2000) : undefined);
    const m = s('mucId');
    if (m && !kiemMucId(m)) return { ok: false, loi: 'Mã mục không hợp lệ.' };
    const anh = Array.isArray(y.anh) ? y.anh.filter((x): x is string => typeof x === 'string').slice(0, 4) : undefined;
    return phongCach.hocPhongCach(hang.thuMucKetQua, { mucId: m, tep: s('tep'), link: s('link'), anh, moTa: s('moTa'), ten: s('ten') });
  });
  xuLy(KENH.phongCachDoc, () => phongCach.docPhongCach());
  xuLy(KENH.phongCachSua, (hd: unknown, k: unknown, ten: unknown) => phongCach.suaPhongCach(hd, k, ten));
  // L4b — phiên bản theo lượt AI: JSON dự án trước + sau ở <mục>/.phien-ban/ (không media), trần 30 bản / 40 MB.
  xuLy(KENH.phienBanLuu, async (id: unknown, b: unknown) => {
    const m = kiemMucId(id);
    if (!m) return { ok: false, loi: 'Mã mục không hợp lệ.' };
    try { return await phienBan.luuPhienBan(hang.thuMucKetQua, m, (typeof b === 'object' && b ? b : {}) as phienBan.VaoLuuPhienBan); } catch (e) { return { ok: false, loi: (e as Error).message }; }
  });
  xuLy(KENH.phienBanDs, async (id: unknown) => { const m = kiemMucId(id); return m ? phienBan.dsPhienBan(hang.thuMucKetQua, m) : { ds: [], tran: { so: 0, dungLuong: 0 }, tongDungLuong: 0 }; });
  xuLy(KENH.phienBanDoc, async (id: unknown, pb: unknown) => { const m = kiemMucId(id); return m ? phienBan.docPhienBan(hang.thuMucKetQua, m, pb) : null; });
  xuLy(KENH.phienBanXoa, async (id: unknown, muc: unknown) => {
    const m = kiemMucId(id);
    if (!m) return { ok: false, loi: 'Mã mục không hợp lệ.', daXoa: [], ds: [], tongDungLuong: 0 };
    try { return await phienBan.xoaPhienBan(hang.thuMucKetQua, m, muc); } catch (e) { return { ok: false, loi: (e as Error).message, daXoa: [], ds: [], tongDungLuong: 0 }; }
  });
  // L1 — hiểu video: đọc chỉ mục (bộ đệm theo vân tay tệp), lập nền / đợi lập, kèm contact sheet.
  xuLy(KENH.hieuVideo, async (id: unknown, o0: unknown) => {
    const m = kiemMucId(id);
    if (!m) return { ok: false, loi: 'Mã mục không hợp lệ.' };
    const o = (typeof o0 === 'object' && o0 ? o0 : {}) as Record<string, unknown>;
    try {
      const co = await hieu.chiMucCo(hang.thuMucKetQua, m);
      let cm = co.conHan && o.lamLai !== true ? co.cm : null;
      if (!cm && (o.chay === true || o.cho === true)) {
        const viec = hieu.lapChiMuc(hang.thuMucKetQua, m, { chepLoi: o.chepLoi !== false, lamLai: o.lamLai === true });
        if (o.cho === true) cm = await viec; else void viec.catch(() => undefined);
      }
      const dang = cm ? null : (await hieu.chiMucCo(hang.thuMucKetQua, m)).dang;
      const anh = cm && o.anh === true ? await hieu.anhLuoi(hang.thuMucKetQua, m) : null;
      return { ok: true, chiMuc: cm ?? co.cm, conHan: !!cm, dang: dang ? { phanTram: Math.round(dang.phanTram), chiTiet: dang.chiTiet } : null, anh };
    } catch (e) { return { ok: false, loi: (e as Error).message }; }
  });
  // I5 — học tiếng Anh: dữ liệu học, tệp xuất, Whisper chấm phát âm, AI dịch / tra từ.
  xuLy(KENH.hocAnhDoc, async (id: unknown) => { const m = kiemMucId(id); return m ? docHocAnh(hang.thuMucKetQua, m) : null; });
  xuLy(KENH.hocAnhGhi, async (id: unknown, d: unknown) => { const m = kiemMucId(id); return m ? ghiHocAnh(hang.thuMucKetQua, m, d) : { ok: false, loi: 'Mã mục không hợp lệ.' }; });
  xuLy(KENH.hocAnhTep, async (id: unknown, ten: unknown, nd: unknown) => { const m = kiemMucId(id); return m ? ghiTepHocAnh(hang.thuMucKetQua, m, ten, nd) : { ok: false, loi: 'Mã mục không hợp lệ.' }; });
  xuLy(KENH.hocAnhAsr, async (id: unknown, tu: unknown, den: unknown) => {
    const m = kiemMucId(id);
    if (!m) return { ok: false, loi: 'Mã mục không hợp lệ.' };
    const p = await tepVideoCua(hang.thuMucKetQua, m, 'vi') ?? await tepVideoCua(hang.thuMucKetQua, m, 'viGoc');
    if (!p) return { ok: false, loi: 'Không tìm thấy tệp video.' };
    return asrChamPhatAm(p, m, typeof tu === 'number' ? tu : undefined, typeof den === 'number' ? den : undefined);
  });
  xuLy(KENH.hocAnhAi, (viec: unknown, d: unknown, model: unknown) => aiHocAnh(viec, d, model));
  // ── Quay (I1) ──
  const baoQuay = (t: unknown) => { if (cuaSo && !cuaSo.isDestroyed()) cuaSo.webContents.send(KENH.quayTienDo, t); };
  xuLy(KENH.quayTrangThai, () => quay.trangThai(hang.thuMucKetQua));
  // ── Tự zoom theo con trỏ + xuất chỉ tiếng (I6b) ──
  xuLy(KENH.docConTro, (id: unknown) => { const m = kiemMucId(id); return m ? docConTro(hang.thuMucKetQua, m) : { ok: false, loi: 'Mã mục không hợp lệ.' }; });
  xuLy(KENH.dinhDangTieng, () => dinhDangTiengCo());
  xuLy(KENH.quayXinQuyen, (loai: unknown) => quay.xinQuyen(loai));
  xuLy(KENH.quayMoCaiDatQuyen, (loai: unknown) => quay.moCaiDatQuyen(loai));
  xuLy(KENH.quayNguon, () => quay.dsNguon());
  xuLy(KENH.quayChonNguon, (id: unknown) => quay.chonNguon(id));
  xuLy(KENH.quayMo, (o: unknown) => quay.mo(hang.thuMucKetQua, o));
  xuLy(KENH.quayGhi, (ph: unknown, ranh: unknown, mau: unknown) => quay.ghi(ph, ranh, mau));
  xuLy(KENH.quayMoc, (ph: unknown, su: unknown, o: unknown) => quay.moc(ph, su, o));
  xuLy(KENH.quayXong, (ph: unknown, o: unknown) => quay.xong(hang.thuMucKetQua, ph, o, baoQuay));
  xuLy(KENH.quayHuy, (ph: unknown) => quay.huy(hang.thuMucKetQua, ph));
  xuLy(KENH.quayKhoiPhuc, (ph: unknown) => quay.khoiPhuc(hang.thuMucKetQua, ph, baoQuay));
  xuLy(KENH.quayPhimTat, (bat: unknown) => quay.datPhimTat(bat, (phim) => { if (cuaSo && !cuaSo.isDestroyed()) cuaSo.webContents.send(KENH.quayPhim, phim); }));
  xuLy(KENH.nhapDuong, async (duong: unknown) => {
    const r = await tepCanhQuay(duong);
    if (!r.ok) return { ok: false, them: [], loi: r.loi };
    const k = await ketQuaNhap(r.tep);
    return { ...k, ...(k.loi || r.loi ? { loi: [k.loi, r.loi].filter(Boolean).join(' ') } : {}) };
  });
  // ── Soát trước khi giao + gói đăng bài (ffmpeg trên máy) ──
  xuLy(KENH.soatBanXuat, (id: unknown, ten: unknown) => {
    const m = kiemMucId(id);
    return m ? soatBanXuat(hang.thuMucKetQua, m, typeof ten === 'string' ? ten : null) : { ok: false, loi: 'Mã mục không hợp lệ.' };
  });
  xuLy(KENH.goiDangBaiKhung, (id: unknown, ng: unknown, ban: unknown, tn: unknown, w: unknown, h: unknown, cx: unknown, cy: unknown, fx: unknown, fy: unknown) => {
    const m = kiemMucId(id);
    const nguon = typeof ng === 'string' && (ng === '' || kiemMucId(ng)) ? ng : null;
    const so = (v: unknown, lo: number, hi: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null);
    const W = so(w, 64, 3840);
    const H = so(h, 64, 3840);
    const t = so(tn, 0, 86_400);
    if (!m || nguon === null || W === null || H === null || t === null) return { ok: false, loi: 'Tham số không hợp lệ.' };
    return khungThumbnail(hang.thuMucKetQua, m, nguon, ban === 'viGoc' ? 'viGoc' : 'vi', t, Math.round(W / 2) * 2, Math.round(H / 2) * 2, so(cx, 0, 1) ?? 0.5, so(cy, 0, 1) ?? 0.5, so(fx, 0, 1) ?? 0.5, so(fy, 0, 1) ?? 0.5);
  });
  xuLy(KENH.goiDangBaiGhi, (id: unknown, tep: unknown) => {
    const m = kiemMucId(id);
    return m ? ghiGoiDangBai(hang.thuMucKetQua, m, tep) : { ok: false, loi: 'Mã mục không hợp lệ.' };
  });
  xuLy(KENH.goiDangBaiMo, (id: unknown) => {
    const m = kiemMucId(id);
    const p = m ? duongDanMuc(hang.thuMucKetQua, m) : null;
    if (p) void fsp.stat(path.join(p, THU_MUC_GOI)).then(() => shell.openPath(path.join(p, THU_MUC_GOI))).catch(() => undefined);
  });
  xuLy(KENH.dongBoNguon, async (id: unknown, a: unknown, b: unknown) => {
    // Đồng bộ theo sóng âm (I4): '' = video chính của mục đang dựng; mỗi nguồn là một mục thư viện (video hoặc tệp tiếng).
    const m = kiemMucId(id);
    if (!m || typeof a !== 'string' || typeof b !== 'string') return { ok: false, loi: 'Tham số không hợp lệ.' };
    const tep = async (n: string) => {
      const muc = n ? kiemMucId(n) : m;
      return muc ? (await tepVideoCua(hang.thuMucKetQua, muc, 'vi')) ?? (await tepVideoCua(hang.thuMucKetQua, muc, 'viGoc')) : null;
    };
    const [pA, pB] = await Promise.all([tep(a), tep(b)]);
    if (!pA || !pB) return { ok: false, loi: `Không tìm thấy tệp của nguồn ${!pA ? `"${a || 'video chính'}"` : `"${b}"`}.` };
    if (pA === pB) return { ok: false, loi: 'Hai nguồn là cùng một tệp.' };
    try {
      return { ok: true, kq: await dongBoHaiTep(pA, pB) };
    } catch (e) { return { ok: false, loi: (e as Error).message }; }
  });
  xuLy(KENH.khoVideoVaoThuVien, (id: unknown) => khoVideoVaoThuVien(hang.thuMucKetQua, id));
  xuLy(KENH.khoVaoMuc, async (id: unknown, rel: unknown) => {
    const m = kiemMucId(id);
    if (!m) return { ok: false, loi: 'Mã mục không hợp lệ.' };
    const p = await tepTrongKho(rel);
    if (!p) return { ok: false, loi: 'Không tìm thấy tệp trong kho (kho đã đổi?).' };
    try { return { ok: true, ...(await dung.chepAnhVaoMuc(hang.thuMucKetQua, m, p)) }; } catch (e) { return { ok: false, loi: (e as Error).message }; }
  });
  xuLy(KENH.docAnhLop, (id: unknown, tep: unknown) => {
    const m = kiemMucId(id);
    return m ? dung.docAnhLop(hang.thuMucKetQua, m, tep) : null;
  });
  xuLy(KENH.taoDoSau, (id: unknown, tep: unknown, cach: unknown) => {
    const m = kiemMucId(id);
    return m ? taoDoSau(hang.thuMucKetQua, m, tep, cach) : { ok: false, loi: 'Mã mục không hợp lệ.' };
  });
  xuLy(KENH.xuatMo, (id: unknown, c: unknown) => {
    const m = kiemMucId(id);
    return m ? dung.xuatMo(hang.thuMucKetQua, m, c) : { ok: false, loi: 'Mã mục không hợp lệ.' };
  });
  xuLy(KENH.xuatStems, (id: unknown, d: unknown, vai: unknown) => {
    const m = kiemMucId(id);
    return m ? xuatStems(hang.thuMucKetQua, m, d, vai) : { ok: false, loi: 'Mã mục không hợp lệ.' };
  });
  xuLy(KENH.xuatKhung, (ph: unknown, i: unknown, png: unknown) => dung.xuatKhung(ph, i, png));
  xuLy(KENH.xuatCanhGL, (ph: unknown) => dung.xuatCanhGL(hang.thuMucKetQua, ph));
  xuLy(KENH.xuatDocCanh, (ph: unknown, i: unknown, ben: unknown, k: unknown) => dung.xuatDocCanh(ph, i, ben, k));
  xuLy(KENH.xuatKhungCanh, (ph: unknown, i: unknown, k: unknown, png: unknown) => dung.xuatKhungCanh(ph, i, k, png));
  // Tiến độ về ĐÚNG cửa sổ đã bắt đầu xuất (cửa sổ chính, hoặc cửa sổ ẩn của hàng đợi dựng đêm).
  ipcMain.handle(KENH.xuatChay, (e, ph: unknown, ds: unknown, dsSau: unknown, hoa: unknown, maHoa: unknown, matNa: unknown) => {
    if (!tuApp(e)) throw new Error('IPC bị từ chối');
    const wc = e.sender;
    return dung.xuatChay(hang.thuMucKetQua, ph, ds, (t) => { if (!wc.isDestroyed()) wc.send(KENH.xuatTienDo, t); }, dsSau, hoa, maHoa, matNa);
  });
  xuLy(KENH.xuatHuy, (ph: unknown) => dung.xuatHuy(ph));
  let henBaoTuLieu: NodeJS.Timeout | null = null;
  const baoTuLieu = () => {
    if (henBaoTuLieu) return;
    henBaoTuLieu = setTimeout(() => { henBaoTuLieu = null; cuaSo?.webContents.send(KENH.tuLieuDoi); }, 300);
  };
  xuLy(KENH.tuLieu, async (id: unknown, ban: unknown) => {
    const m = kiemMucId(id);
    const p = m ? await tepVideoCua(hang.thuMucKetQua, m, ban === 'viGoc' ? 'viGoc' : 'vi') ?? await tepVideoCua(hang.thuMucKetQua, m, ban === 'viGoc' ? 'vi' : 'viGoc') : null;
    if (!p) return { canProxy: false, proxy: null, tienDoProxy: null, songAm: null, daiAnh: null };
    return layTuLieu(p, baoTuLieu);
  });

  xuLy(KENH.luuCaiDat, (p: unknown) => boc(async () => {
    const vao = (typeof p === 'object' && p !== null ? p : {}) as Record<string, unknown>;
    // Thư mục tải CHỈ đổi qua hộp thoại (chonThuMucTai) — renderer không được đặt đường dẫn tuỳ ý.
    delete vao.thuMucTai;
    delete vao.nhacNenTep;
    if ('mayChu' in vao && vao.mayChu !== undefined && chuanHoaMayChu(vao.mayChu) === null) {
      throw new Error('Địa chỉ máy chủ phải là https://… (http chỉ cho localhost).');
    }
    const cu = caiDat;
    caiDat = chuanHoaCaiDat({ ...caiDat, ...vao }, caiDat);
    await ghiCaiDat(caiDat);
    if (cu.chayCungMay !== caiDat.chayCungMay) await datChayCungMay(caiDat.chayCungMay);
    if (cu.mayChu !== caiDat.mayChu && !MOCK) { mayChuThat = caiDat.mayChu; api.datMayChu(caiDat.mayChu); hang.hoiNgay(); }
    if (!cu.tuTaiVe && caiDat.tuTaiVe) hang.hoiNgay();
    baoThayDoi();
  }));

  xuLy(KENH.chonThuMucTai, () => boc(async () => {
    const r = await dialog.showOpenDialog(cuaSo!, {
      title: 'Chọn thư mục lưu video đã lồng tiếng',
      defaultPath: caiDat.thuMucTai,
      properties: ['openDirectory', 'createDirectory'],
    });
    if (r.canceled || !r.filePaths[0]) return;
    caiDat = { ...caiDat, thuMucTai: r.filePaths[0] };
    await ghiCaiDat(caiDat);
    baoThayDoi();
  }));

  xuLy(KENH.moThuMucTai, async () => {
    await fsp.mkdir(hang.thuMucKetQua, { recursive: true });
    await shell.openPath(hang.thuMucKetQua);
  });
}

// ── Khởi động ──────────────────────────────────────────────────────────────

function khoaPhien(): void {
  // Chỉ cho đúng một quyền: toàn màn hình của trình phát.
  // + camera / mic / ghi màn hình CHỈ cho giao diện của app (hộp Quay — xem main/quay.ts).
  quay.caiQuyenQuay(session.defaultSession, laGocApp);
  // Renderer không tự gọi mạng (main làm hết) ⇒ chặn mọi yêu cầu http(s) đi ra từ trang, trừ dev server.
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] }, (d, cb) => {
    cb({ cancel: !(DEV_URL && d.url.startsWith(GOC_APP)) });
  });
}

// macOS bắn `activate` NGAY lúc mở app — trước khi khởi động xong (IPC chưa đăng ký, máy chủ giả chưa lên). Mở cửa
// sổ lúc đó là ra một cửa sổ thứ hai không có IPC ("No handler registered"). Chỉ phản hồi khi đã sẵn sàng.
let sanSang = false;
let moLaiSauLuot = false;
app.on('second-instance', (_e, argv) => {
  // launchd gọi lượt đêm trong lúc app đang mở ⇒ app này chạy lượt bằng cửa sổ ẩn, không bật cửa sổ chính lên.
  if (argv.includes('--hang-dem')) { if (sanSang) void chayLuot('launchd'); return; }
  if (argv.includes('--dang-bai')) { if (sanSang) void chayDenHanDangBai(); return; }
  // Người dùng mở app trong lúc tiến trình nền đang chạy lượt đêm ⇒ xong lượt thì mở lại app bình thường.
  if (HANG_DEM) { moLaiSauLuot = true; return; }
  if (sanSang) moApp();
});
app.on('activate', () => { if (sanSang && !HANG_DEM) moApp(); });
app.on('before-quit', () => { dangThoat = true; hang?.dung(); dungConKhiThoat(); });
app.on('will-quit', () => { donMcpNgoai(); quay.dongKhiThoat(); });
app.on('window-all-closed', () => { /* ở lại khay */ });

void app.whenReady().then(async () => {
  if (AN_CUA_SO) app.dock?.hide();
  khoaPhien();
  phucVuGiaoDien(path.join(__dirname, '../renderer'));
  phucVuMedia(() => hang.thuMucKetQua, async (id, range) => {
    const bai = nhacDaBiet.get(id);
    if (!bai?.nghiThu) return new Response('Not found', { status: 404 });
    return api.layNgheThu(bai.nghiThu, range);
  }, thuMucAnhNho, thuMucTuLieu, tepTrongKho);

  const thuMucMacDinh = MOCK ? path.join(app.getPath('temp'), 'ctlt-mock-videos') : undefined;
  caiDat = docCaiDat(thuMucMacDinh);
  mayChuThat = caiDat.mayChu;
  let goc = caiDat.mayChu;
  let ma = docMa();
  if (MOCK) {
    const { moMayChuGia } = await import('./mock/mayChuGia');
    const mc = await moMayChuGia(app.getPath('userData'), await timFfmpeg());
    goc = mc.goc;
    if (process.env.CTLT_MOCK_MA && laMaKetNoi(process.env.CTLT_MOCK_MA)) ma = process.env.CTLT_MOCK_MA;
  }
  api = new ApiLongTieng(goc, ma, tacNhan());
  datApiCuongMini(api);
  hang = new HangViec({
    api,
    caiDat: () => caiDat,
    cuaSoHien,
    thayDoi: baoThayDoi,
    moTrinhPhat: (mucId) => { moApp(); cuaSo?.webContents.send(KENH.moTrinhPhat, mucId); },
  });
  khoiTaoDangBai({
    mock: MOCK, goc: () => hang.thuMucKetQua, cuaSo: () => cuaSo, laGocApp,
    gocGia: MOCK ? (await (await import('./mock/nenTangGia')).moNenTangGia()).goc : undefined,
    cuongThai: { coMa: () => api.coMa, xinTaiLen: (o) => api.dangBaiTaiLen(o), taoBai: (o) => api.dangBaiTao(o) },
  });
  dangKyIpc();
  dangKyIpcDangBai(xuLy, ipcMain);
  datCheDoThuBrand(MOCK);
  // Máy nhắc chữ (I2): cửa sổ nhắc sát camera + bám giọng + IPC.
  khoiTaoNhacChu({ preload: path.join(__dirname, '../preload/index.cjs'), urlApp: DEV_URL ?? `${SCHEME_APP}://app/index.html`, laGocApp, devTools: !app.isPackaged }, xuLy, ipcMain);
  khoiTaoHangDem({
    goc: () => hang.thuMucKetQua,
    preload: path.join(__dirname, '../preload/index.cjs'),
    urlApp: DEV_URL ?? `${SCHEME_APP}://app/index.html`,
    laGocApp,
    goiCongCu: (wc, ten, ts, hetGio) => goiCongCuCua(wc, ten, ts, hetGio),
    mock: MOCK,
  });

  if (DANG_BAI_NEN) {
    app.dock?.hide();
    sanSang = true;
    try { await chayNenDangBai(); } finally { dangThoat = true; app.exit(0); }
    return;
  }

  if (HANG_DEM) {
    // Tiến trình nền của launchd: một lượt, không giao diện, rồi thoát.
    app.dock?.hide();
    sanSang = true;
    // launchctl kill / tắt máy: thoát ngay (app thường chặn quit để nằm ở khay).
    for (const sig of ['SIGTERM', 'SIGINT'] as const) process.on(sig, () => { dangThoat = true; app.exit(143); });
    try {
      const { cauHinh } = await trangThaiHangDem();
      await batFfmpegNen(cauHinh.luong);
      await chayLuot('nen');
    } finally {
      dangThoat = true;
      if (moLaiSauLuot) app.relaunch({ args: process.argv.slice(1).filter((a) => a !== '--hang-dem') });
      app.exit(0);
    }
    return;
  }

  if (process.platform === 'darwin') {
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      { role: 'appMenu', submenu: [{ role: 'about', label: 'Giới thiệu CT Lồng Tiếng' }, { type: 'separator' }, { role: 'hide', label: 'Ẩn' }, { role: 'hideOthers', label: 'Ẩn các app khác' }, { type: 'separator' }, { label: 'Thoát CT Lồng Tiếng', accelerator: 'Cmd+Q', click: thoat }] },
      { role: 'editMenu', label: 'Sửa' },
      { role: 'windowMenu', label: 'Cửa sổ' },
    ]));
  } else {
    Menu.setApplicationMenu(null);
  }

  if (!AN_CUA_SO) taoKhay(taiNguyen(), moApp, thoat);
  taoCuaSo();
  sanSang = true;
  void khoiTaoMcpNgoai({
    moCau,
    quetThuVien: () => quetThuVien(hang.thuMucKetQua),
    moDung: (mucId) => {
      if (!cuaSo) taoCuaSo();
      if (!cuaSo || cuaSo.webContents.isLoading()) return false;
      if (!cuaSo.isVisible()) cuaSo.showInactive();
      cuaSo.webContents.send(KENH.moDung, mucId);
      return true;
    },
    goiRenderer: (ten, thamSo, hetGio) => goiCongCuCua(cuaSo?.webContents, ten, thamSo, hetGio),
  });
  hang.batDau();

  if (process.env.CTLT_KIEM_LUONG && MOCK && !app.isPackaged) {
    const { kiemLuong } = await import('./kiemLuong');
    const ok = await kiemLuong({
      cuaSo: cuaSo!,
      thuMucDuLieu: app.getPath('userData'),
      datNhacTep: async (p) => { caiDat = { ...caiDat, nhacNenTep: p, nhacNen: { loai: 'tep', id: null, amLuong: 0.5 } }; await ghiCaiDat(caiDat); },
      taoTuTep: async (p) => { await hang.taoTuTep([p], { lang: 'en', goc: 0.15, nhip: 'cho-giong', nhacNen: caiDat.nhacNen }); },
    }).catch((e) => { console.error(e); return false; });
    dangThoat = true;
    app.exit(ok ? 0 : 1);
  }

  if (process.env.CTLT_CHUP && !app.isPackaged) {
    const { chupManHinh } = await import('./chupManHinh');
    void chupManHinh(cuaSo!, process.env.CTLT_CHUP).finally(thoat);
  }
});
