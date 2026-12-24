/**
 * Chữ hai thứ tiếng viết ngay tại chỗ dùng: `dich('Nộp', 'Submit')` (WEB-65, 24/12/2026). Cùng nguồn ngôn ngữ với lib/dichKhu.ts
 * (từ điển theo khu): cookie `locale` trên web, `__CT_NGON_NGU_APP__` trong app desktop, tiếng Anh ở máy chủ và lượt gắn HTML.
 *
 * Trong component: `const tr = useDich()` (lib/useDich.ts) rồi `tr('Nộp', 'Submit')`, để đổi ngôn ngữ là vẽ lại. `dich` ở đây chỉ
 * cho hàm phụ và bảng dữ liệu ngoài component, khi trên màn hình đã có component gọi `useDich()`. Bảng ở đầu module thì khai bằng
 * getter: `get ten() { return dich('Dễ', 'Easy'); }`, không thì kẹt ngôn ngữ lúc nạp tệp.
 */
export type NgonDich = 'vi' | 'en';
let hien: NgonDich = 'en';
/** lib/dichKhu.ts ghi mỗi khi đọc hay đổi ngôn ngữ. Để riêng ở tệp KHÔNG import React: component máy chủ cũng nạp các bảng dữ liệu dùng `dich`. */
export const ghiNgonHien = (n: NgonDich): NgonDich => { hien = n; return n; };
/** Cho test. */
export const datNgonDich = (n: NgonDich): void => { hien = n; };
export const ngonDich = (): NgonDich => hien;
export const dich = <T>(vi: T, en: T): T => (ngonDich() === 'vi' ? vi : en);

const CO_DAU = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
/**
 * Câu báo lỗi máy chủ trả về phần lớn chỉ có tiếng Việt. Đang dùng tiếng Anh mà câu đó là tiếng Việt ⇒ undefined, để chỗ gọi hiện
 * câu của mình: `chuMayChu(e.response?.data?.message) || tr('Không lưu được.', 'Could not save.')`. Câu ghi cả hai tiếng
 * ("tiếng Việt / English") thì lấy đúng nửa.
 */
export function chuMayChu(m: string | null | undefined): string | undefined {
  if (!m) return undefined;
  const nua = m.split(' / ');
  if (nua.length === 2 && CO_DAU.test(nua[0]!) && !CO_DAU.test(nua[1]!)) return dich(nua[0]!, nua[1]!);
  return ngonDich() === 'en' && CO_DAU.test(m) ? undefined : m;
}
/** Vùng cho toLocaleString / toLocaleDateString. */
export const vung = (): 'vi-VN' | 'en-GB' => (ngonDich() === 'vi' ? 'vi-VN' : 'en-GB');
