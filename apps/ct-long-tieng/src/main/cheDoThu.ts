/**
 * App THỬ của agent (15/12/2026): một app thử hiện cửa sổ trên màn hình làm user tưởng là app thật của mình
 * (ảnh 17:53: hộp lỗi "pillow lệch sha256" là phép thử cố ý trong app thử, user tưởng app đang dùng hỏng).
 *
 * - Chế độ thử = `--mock` / `CTLT_MOCK=1`, hoặc userData nằm trong thư mục tạm. Bản phát hành chạy thường không bao giờ
 *   vào đây ⇒ không có dải cam, không có tiền tố tiêu đề.
 * - Ở chế độ thử: mọi cửa sổ có tiêu đề "[THỬ] …" + dải cam trên cùng "APP THỬ CỦA AGENT — không phải app của bạn".
 * - `CTLT_AN_CUA_SO=1` (chỉ nhận ở chế độ thử): không Dock, không biểu tượng khay, cửa sổ trong suốt hoàn toàn, không
 *   nhận chuột, không lấy focus. Trang vẫn vẽ bình thường (cửa sổ vẫn "hiện" với Chromium) ⇒ CDP / capturePage chụp
 *   được, xuất video không bị hãm. Agent cần nhìn thì CHỤP, không hiện cửa sổ.
 */
import os from 'node:os';
import path from 'node:path';

export const TIEN_TO_THU = '[THỬ] ';
export const CHU_DAI_THU = 'APP THỬ CỦA AGENT — không phải app của bạn';

function trongThuMuc(con: string, cha: string): boolean {
  const r = path.relative(path.resolve(cha), path.resolve(con));
  return r === '' || (!!r && !r.startsWith('..') && !path.isAbsolute(r));
}

/** userData nằm dưới /tmp, /private/tmp hoặc os.tmpdir() (/var/folders/…). */
export function laThuMucTam(p: string, tmp = os.tmpdir()): boolean {
  return ['/tmp', '/private/tmp', tmp, tmp.startsWith('/var/') ? `/private${tmp}` : tmp].some((g) => trongThuMuc(p, g));
}

export function laAppThu(b: { argv: readonly string[]; env: NodeJS.ProcessEnv; userData: string; tmp?: string }): boolean {
  return b.argv.includes('--mock') || b.env.CTLT_MOCK === '1' || laThuMucTam(b.userData, b.tmp);
}

/** Ẩn cửa sổ chỉ có hiệu lực ở chế độ thử — một biến môi trường lạc không thể làm app thật của user tàng hình. */
export function anCuaSoThu(laThu: boolean, env: NodeJS.ProcessEnv): boolean {
  return laThu && env.CTLT_AN_CUA_SO === '1';
}

/**
 * Thư mục "CT-Studio" (hàng đợi dựng đêm vao/ra, EX hằng ngày) của app THỬ: mặc định của app là ~/Movies/CT-Studio — app
 * thử mà dùng nó là tạo/đọc thư mục THẬT của user. Ở chế độ thử (và chưa ai đặt CTLT_STUDIO_DIR) ⇒ đặt vào userData tạm.
 * Trả null = giữ nguyên (app thật, hoặc đã đặt sẵn biến).
 */
export function thuMucStudioThu(laThu: boolean, env: NodeJS.ProcessEnv, userData: string): string | null {
  if (!laThu || env.CTLT_STUDIO_DIR) return null;
  return path.join(userData, 'ct-studio');
}

export function tieuDeThu(t: string): string {
  return t.startsWith(TIEN_TO_THU) ? t : `${TIEN_TO_THU}${t}`;
}

/** Mã chèn vào trang: dải cam cố định trên cùng, không chặn chuột (chỉ là nhãn), app lùi xuống 20px. Màu = token `--vang` có sẵn. */
export const MA_DAI_THU = `(() => {
  if (document.getElementById('ctlt-dai-thu')) return;
  const d = document.createElement('div');
  d.id = 'ctlt-dai-thu';
  d.textContent = ${JSON.stringify(CHU_DAI_THU)};
  d.setAttribute('style', 'position:fixed;top:0;left:0;right:0;height:20px;line-height:20px;z-index:2147483647;'
    + 'background:var(--vang,orange);color:black;font:600 12px system-ui,sans-serif;text-align:center;'
    + 'pointer-events:none;letter-spacing:.02em;opacity:.95');
  document.documentElement.appendChild(d);
  // Đẩy cả app xuống dưới dải (vỏ app cao 100% theo body) ⇒ dải không che thanh trên trong ảnh chụp của agent.
  const st = document.createElement('style');
  st.id = 'ctlt-dai-thu-css';
  st.textContent = 'body{box-sizing:border-box;padding-top:20px}';
  document.head.appendChild(st);
})();`;

/**
 * App thử KHÔNG được đụng Keychain (17/12/2026): khoá mã hoá "CT Long Tieng Safe Storage" đặt theo TÊN app, không theo
 * userData ⇒ bản thử (ký ad-hoc, chữ ký khác bản user đang cài) đọc đúng mục Keychain của app THẬT ⇒ macOS bật hộp hỏi
 * mật khẩu Keychain (SecurityAgent) lên màn hình user — CTLT_AN_CUA_SO không che được hộp hệ thống — và luồng chính của app
 * thử đứng im chờ trả lời (đo: `sample` thấy SecKeychainFindGenericPassword từ `safeStorage`). Ở chế độ thử: mã kết nối chỉ
 * giữ trong RAM (kho.ts) + Chromium dùng Keychain giả (`--use-mock-keychain`).
 */
export function dungKeychain(laThu: boolean): boolean {
  return !laThu;
}
