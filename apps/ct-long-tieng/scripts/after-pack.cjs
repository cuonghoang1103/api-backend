/**
 * Móc `afterPack` của electron-builder: bảo đảm ffmpeg trong bản cài ĐÚNG kiến trúc đích.
 *
 * `ffmpeg-static` tải nhị phân theo máy chạy `npm install`. Một lượt `electron-builder --mac` dựng CẢ arm64 lẫn x64
 * từ cùng `node_modules` ⇒ một trong hai bản mang ffmpeg sai kiến trúc. Ở đây: kiến trúc đích khác máy dựng ⇒ tải
 * `ffmpeg-<nền>-<kiến trúc>.gz` từ bản phát hành chính thức của ffmpeg-static (cùng thẻ phiên bản trong
 * package.json của nó), giải nén đè vào `app.asar.unpacked`, và kiểm phần đầu tệp đúng định dạng nhị phân.
 */
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const TEN_KIEN_TRUC = { 0: 'ia32', 1: 'x64', 2: 'arm', 3: 'arm64' };

exports.default = async function afterPack(ctx) {
  const nen = ctx.electronPlatformName; // darwin | win32 | linux
  const kt = TEN_KIEN_TRUC[ctx.arch];
  if (kt && !(nen === process.platform && kt === process.arch)) await thayFfmpeg(ctx, nen, kt);
  chepKhoLoi(ctx, nen);
  kiemTachNguoi(ctx, nen);
  if (nen === 'darwin' && process.platform === 'darwin') kyAdHoc(ctx);
};

/**
 * Công cụ tách người Apple Vision (`resources/bin/ctlt-tach-nguoi`, dựng bởi `scripts/dung-native.mjs`, NẰM NGOÀI git).
 * 15/12/2026: bản 0.3.0 dựng bằng `electron-builder --dir` trực tiếp (bỏ qua `npm run dist` ⇒ không chạy dung-native) từ
 * worktree sạch ⇒ thiếu tệp này ⇒ xoá phông / chữ sau người / bám vật / reframe theo người báo "Bản cài thiếu công cụ
 * tách người." Chặn ngay lúc đóng gói macOS; cố ý bỏ: CTLT_CHO_PHEP_THIEU_TACH_NGUOI=1.
 */
function kiemTachNguoi(ctx, nen) {
  if (nen !== 'darwin' || process.env.CTLT_CHO_PHEP_THIEU_TACH_NGUOI === '1') return;
  const p = path.join(thuMucTaiNguyen(ctx, nen), 'app.asar.unpacked', 'resources', 'bin', 'ctlt-tach-nguoi');
  if (!fs.existsSync(p)) {
    throw new Error('[after-pack] ✗ thiếu resources/bin/ctlt-tach-nguoi (Apple Vision) — chạy `node scripts/dung-native.mjs` trước electron-builder (npm run dist tự làm), hoặc CTLT_CHO_PHEP_THIEU_TACH_NGUOI=1 nếu cố ý.');
  }
  console.log('[after-pack] ✓ có ctlt-tach-nguoi');
}

const thuMucTaiNguyen = (ctx, nen) => (nen === 'darwin'
  ? path.join(ctx.appOutDir, `${ctx.packager.appInfo.productFilename}.app`, 'Contents', 'Resources')
  : path.join(ctx.appOutDir, 'resources'));

/**
 * KHO LÕI CT Studio ⇒ `Resources/kho-loi/` (app đọc ở src/main/khoStudio.ts, gộp với kho ngoài trên máy). Nguồn:
 * `CTLT_KHO_LOI_NGUON` hoặc `~/Documents/ct-studio-kho/_loi` — bộ lõi do `_cong-cu/dong_goi_loi.py` của kho dựng (chỉ
 * mục `duocDongGoiVaoApp: true`), NẰM NGOÀI repo (không commit nhị phân). Làm ở đây chứ không bằng `extraResources`:
 * electron-builder 25 ghép `from` có macro `${env.HOME}` vào thư mục dự án (đo 15/12/2026: "file source doesn't exist
 * from=<dự án>//Users/…") nên đường tuyệt đối theo máy không khai được trong yml. Chép TRƯỚC bước ký ad-hoc.
 * Không có bộ lõi (CI) ⇒ bỏ qua, app vẫn chạy với kho ngoài.
 */
function chepKhoLoi(ctx, nen) {
  const nguon = process.env.CTLT_KHO_LOI_NGUON || path.join(require('node:os').homedir(), 'Documents', 'ct-studio-kho', '_loi');
  if (!fs.existsSync(path.join(nguon, 'kho.json'))) {
    const thongBao = `không có kho lõi (${nguon}/kho.json) — bản này KHÔNG kèm kho lõi (Meme & hài, nhạc, SFX… chỉ còn tải theo yêu cầu)`;
    // Bản thử `--dir` (hoặc cố ý bỏ: CTLT_KHO_LOI_NGUON=/khong-co) ⇒ chỉ nhắc. Bản PHÁT HÀNH (dmg/zip/nsis…) thiếu kho lõi
    // ⇒ trên CI: cảnh báo nổi trong GitHub Actions (CI không có _loi); trên máy: DỪNG, trừ khi CTLT_CHO_PHEP_THIEU_KHO_LOI=1.
    const banPhatHanh = (ctx.targets ?? []).some((t) => t && t.name && t.name !== 'dir');
    const coYBo = process.env.CTLT_KHO_LOI_NGUON === '/khong-co' || process.env.CTLT_CHO_PHEP_THIEU_KHO_LOI === '1';
    if (!banPhatHanh || coYBo) { console.log(`[after-pack] ⚠ ${thongBao}`); return; }
    if (process.env.CI) { console.log(`::warning title=CT Studio thiếu kho lõi::${thongBao}`); return; }
    throw new Error(`[after-pack] ✗ ${thongBao}. Dựng kho lõi (_cong-cu/dong_goi_loi.py) hoặc đặt CTLT_CHO_PHEP_THIEU_KHO_LOI=1 nếu cố ý.`);
  }
  const dich = path.join(thuMucTaiNguyen(ctx, nen), 'kho-loi');
  fs.rmSync(dich, { recursive: true, force: true });
  let n = 0;
  let byte = 0;
  fs.cpSync(nguon, dich, {
    recursive: true,
    dereference: true,
    filter: (p) => {
      const ten = path.basename(p);
      if (ten === '.DS_Store' || ten.endsWith('.part') || ten.endsWith('.tmp')) return false;
      const st = fs.statSync(p);
      if (st.isFile()) { n += 1; byte += st.size; }
      return true;
    },
  });
  console.log(`[after-pack] ✓ kho lõi: ${n} tệp, ${(byte / 1048576).toFixed(1)} MB từ ${nguon}`);
}

/**
 * Chưa có Developer ID ⇒ electron-builder BỎ ký, để lại bundle mang chữ ký "linker-signed" của Electron đã lệch
 * (đổi Info.plist, thêm tài nguyên) — tải về máy Apple Silicon là "app bị hỏng". Ký ad-hoc cả bundle (kèm ffmpeg)
 * để chữ ký nhất quán; người dùng chỉ còn bước chuột phải → Mở lần đầu. Có chứng chỉ thật thì electron-builder ký
 * SAU móc này và đè lên.
 */
function kyAdHoc(ctx) {
  const app = path.join(ctx.appOutDir, `${ctx.packager.appInfo.productFilename}.app`);
  require('node:child_process').execFileSync('codesign', ['--force', '--deep', '--sign', '-', app], { stdio: 'inherit' });
  console.log('[after-pack] ✓ ký ad-hoc', path.basename(app));
}

async function thayFfmpeg(ctx, nen, kt) {
  const goiFfmpeg = require(path.join(ctx.packager.projectDir, 'node_modules/ffmpeg-static/package.json'));
  const the = goiFfmpeg['ffmpeg-static']['binary-release-tag'];
  const exe = nen === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';
  const tai = thuMucTaiNguyen(ctx, nen);
  const dich = path.join(tai, 'app.asar.unpacked', 'node_modules', 'ffmpeg-static', exe);
  if (!fs.existsSync(path.dirname(dich))) throw new Error(`[after-pack] không thấy ${path.dirname(dich)}`);

  const url = `https://github.com/eugeneware/ffmpeg-static/releases/download/${the}/ffmpeg-${nen}-${kt}.gz`;
  console.log(`[after-pack] ffmpeg cho ${nen}-${kt}: ${url}`);
  const r = await fetch(url, { redirect: 'follow' });
  if (!r.ok) throw new Error(`[after-pack] tải ffmpeg lỗi HTTP ${r.status}`);
  const nhiPhan = zlib.gunzipSync(Buffer.from(await r.arrayBuffer()));

  const dau = nhiPhan.readUInt32BE(0);
  const hopLe = nen === 'darwin' ? [0xcffaedfe, 0xcafebabe].includes(dau) : nen === 'win32' ? nhiPhan.subarray(0, 2).toString() === 'MZ' : dau === 0x7f454c46;
  if (!hopLe) throw new Error('[after-pack] tệp ffmpeg tải về không phải nhị phân hợp lệ');
  if (nen === 'darwin') {
    // Mach-O 64-bit: cputype ở byte 4..7 (little-endian) — 0x0100000c = arm64, 0x01000007 = x86_64.
    const cpu = nhiPhan.readUInt32LE(4);
    const mong = kt === 'arm64' ? 0x0100000c : 0x01000007;
    if (dau === 0xcffaedfe && cpu !== mong) throw new Error(`[after-pack] ffmpeg tải về sai kiến trúc (cpu 0x${cpu.toString(16)})`);
  }
  fs.writeFileSync(dich, nhiPhan, { mode: 0o755 });
  console.log(`[after-pack] ✓ đã thay ffmpeg (${(nhiPhan.length / 1e6).toFixed(1)} MB)`);
}
