/** Khi nào được hiện hộp "Cài CuongThai lên màn hình chính" (PWAInstallPrompt). Hàm thuần, có test. */

/** Trang đang gõ, làm bài hoặc đang HỌC: hộp nổi che đúng chỗ thao tác. Trang giới thiệu (/language, /academy, /courses…) vẫn hiện. */
const TRANG_LAM_VIEC = /^\/(cv|notes|exam|code-lab|work|interview\/session|login|register|verify-otp|forgot-password)(\/|$)|\/learn(\/|$)|^\/(language|academy|hoc-tap)\/[^/]+/;
export const choHienHopCai = (path: string | null | undefined): boolean => !TRANG_LAM_VIEC.test(path ?? '');

/** Đang có hộp thoại hoặc màn chào phủ trang. */
export const coHopThoai = (d: Pick<Document, 'querySelector'>): boolean => !!d.querySelector('[aria-modal="true"], dialog[open]');
