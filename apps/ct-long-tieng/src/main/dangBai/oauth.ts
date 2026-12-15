/**
 * OAuth 2 cho ứng dụng máy tính: PKCE + chuyển hướng về loopback `http://127.0.0.1:<cổng>/callback` (cổng ngẫu nhiên
 * nếu nền tảng cho phép — Google; Meta / TikTok bắt khai redirect URI chính xác ⇒ cổng cố định người dùng chọn).
 * Người dùng TỰ đăng nhập trên trang chính thức của nền tảng trong TRÌNH DUYỆT HỆ THỐNG — app không thấy, không nhập
 * mật khẩu hay mã. App chỉ nhận `code` qua loopback (kiểm `state`), rồi đổi lấy token.
 */
import { createHash, randomBytes } from 'node:crypto';
import http from 'node:http';

const b64url = (b: Buffer) => b.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** `kieu` 'hex' cho TikTok (tài liệu Login Kit desktop dùng SHA256 dạng hex), còn lại base64url chuẩn RFC 7636. */
export function taoPkce(kieu: 'b64' | 'hex' = 'b64'): { verifier: string; challenge: string } {
  const verifier = b64url(randomBytes(48));
  const h = createHash('sha256').update(verifier).digest();
  return { verifier, challenge: kieu === 'hex' ? h.toString('hex') : b64url(h) };
}

const TRANG = (tieuDe: string, chu: string) => `<!doctype html><meta charset="utf-8"><title>${tieuDe}</title><body style="font:16px -apple-system,sans-serif;padding:48px;text-align:center"><h2>${tieuDe}</h2><p>${chu}</p></body>`;

export interface LoopBack { redirectUri: string; cho: Promise<string>; dong: () => void }

/** Mở máy nghe loopback, trả redirectUri + lời hứa `code` (kiểm state; hết giờ 5 phút). */
export async function moLoopback(state: string, cong = 0, hetGioMs = 5 * 60_000): Promise<LoopBack> {
  let xong: (c: string) => void = () => undefined;
  let hong: (e: Error) => void = () => undefined;
  const cho = new Promise<string>((a, b) => { xong = a; hong = b; });
  const server = http.createServer((req, res) => {
    const u = new URL(req.url ?? '/', 'http://127.0.0.1');
    if (u.pathname !== '/callback') { res.writeHead(404); res.end(); return; }
    const loi = u.searchParams.get('error');
    const code = u.searchParams.get('code');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    if (u.searchParams.get('state') !== state) { res.end(TRANG('Sai phiên đăng nhập', 'Hãy thử kết nối lại từ app CT Studio.')); hong(new Error('state không khớp — đã huỷ.')); return; }
    if (loi || !code) { res.end(TRANG('Chưa kết nối', 'Bạn đã huỷ hoặc nền tảng từ chối. Có thể đóng tab này.')); hong(new Error(loi ? `Nền tảng báo: ${loi}` : 'Không nhận được mã.')); return; }
    res.end(TRANG('Đã kết nối', 'Quay lại app CT Studio — có thể đóng tab này.'));
    xong(code);
  });
  await new Promise<void>((r, j) => { server.once('error', j); server.listen(cong, '127.0.0.1', () => r()); });
  const ad = server.address();
  const port = typeof ad === 'object' && ad ? ad.port : cong;
  const h = setTimeout(() => hong(new Error('Hết 5 phút chưa đăng nhập xong — thử lại.')), hetGioMs);
  const dong = () => { clearTimeout(h); server.close(); };
  void cho.then(dong, dong);
  return { redirectUri: `http://127.0.0.1:${port}/callback`, cho, dong };
}

export const taoState = (): string => b64url(randomBytes(24));
