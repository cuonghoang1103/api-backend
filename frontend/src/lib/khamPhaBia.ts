/**
 * Bìa vẽ sẵn cho trang Khám phá (27/12/2026): `public/images/kham-pha/<slug>-640.webp` và `-1280.webp`, đi theo bản dựng web nên không cần tải lên kho.
 * `-chia-se.jpg` (1280 px) là ảnh hiện khi dán link lên Facebook, Zalo: nhiều nơi chưa đọc được webp.
 * Chỉ khai slug ĐÃ có đủ hai tệp (khamPhaBia.test.ts đối chiếu với ổ đĩa). Video có `anhBia` riêng trên kho thì `anhBia` thắng.
 */
export const RONG_BIA_VE = [640, 1280] as const;
const CO: ReadonlySet<string> = new Set([
  'may-tinh-hoat-dong-nhu-the-nao',
  'chip-duoc-lam-tu-cat-the-nao',
  'o-ssd-nho-du-lieu-the-nao',
  'internet-di-qua-day-dai-duong',
  'go-url-roi-enter-chuyen-gi-xay-ra',
  'wifi-truyen-du-lieu-bang-song-vo-hinh',
  'code-bien-thanh-dien-the-nao',
  'git-nho-moi-phien-ban-the-nao',
  'ung-dung-chiu-mot-trieu-nguoi',
  'chatbot-ai-nghi-the-nao',
  'may-hoc-nhan-ra-con-meo',
  'ai-ve-tranh-tu-chu',
  'vi-sao-may-tinh-dem-bang-0-va-1',
  'toan-hoc-giu-bi-mat-rsa',
  'ban-do-tim-duong-nhanh-nhat',
  'pin-lithium-ion-va-vi-sao-pin-chai',
  'man-hinh-hien-trieu-mau-tu-ba-diem-sang',
  'gps-va-thuyet-tuong-doi',
  'nhin-sao-la-nhin-qua-khu',
  'voyager-van-noi-chuyen-voi-trai-dat',
  'internet-ve-tinh-quy-dao-thap',
  'nhin-duoi-nuoc-bang-am-thanh',
  'day-dai-duong-sau-11-km',
  'bang-chuyen-hai-luu-dieu-hoa-khi-hau',
  'tu-eniac-toi-dien-thoai-trong-tui',
  'con-bug-dau-tien-va-nhung-loi-dat-gia',
  'ai-phat-minh-ra-web',
  'ma-qr-chua-thong-tin-the-nao',
  'cham-the-thanh-toan-nfc',
  'thuat-toan-goi-y-biet-ban-thich-gi',
  'mat-khau-duoc-cat-the-nao',
  'tin-nhan-lua-dao-hoat-dong-the-nao',
  'phim-1-ai-can-dut-internet',
]);
export const SLUG_CO_BIA: readonly string[] = [...CO];
export const biaVe = (slug: string): string | undefined => (CO.has(slug) ? `/images/kham-pha/${slug}-1280.webp` : undefined);
const MAU = /^(.*\/images\/kham-pha\/[a-z0-9-]+)-1280\.webp$/;
/** `null` = không phải bìa vẽ sẵn. */
export function srcSetBiaVe(url: string | null | undefined): string | null { const m = MAU.exec(url ?? ''); return m ? RONG_BIA_VE.map((r) => `${m[1]}-${r}.webp ${r}w`).join(', ') : null; }
