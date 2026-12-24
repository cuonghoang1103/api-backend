/**
 * CỜ "máy diễn mới". MẶC ĐỊNH TẮT: web vẽ CuongMini bằng bản cũ y như trước, và tệp của máy mới không được tải.
 *
 * Bật thử trên một máy:      mở trang bất kỳ với ?cm-dien=moi   (nhớ ở localStorage; ?cm-dien=cu để về bản cũ, ?cm-dien=macdinh để thôi ép)
 * Bật cho mọi người:         đổi MAC_DINH thành 'bat' rồi deploy (chờ chủ web đồng ý; nhánh web/cuongmini-bat-co-2512 là đúng một dòng đó)
 * ĐƯỜNG LÙI khi đã bật:      đổi lại 'tat' rồi deploy; 'tatCung' thì thắng cả máy đã tự bật thử. Không dùng biến NEXT_PUBLIC_*: deploy-nha.sh không truyền biến vào lúc dựng ảnh.
 * Máy mới hỏng giữa chừng (không tải được, lỗi khi vẽ): tự về bản cũ cho tới khi tải lại trang.
 */
export type MacDinh = 'tat' | 'bat' | 'tatCung';
export const MAC_DINH = 'tat' as MacDinh;
const KHOA = 'cm.dienMoi'; const nghe = new Set<() => void>(); let hong = false; let nho: boolean | null = null;
/** Luật thuần, để thử: `macDinh` = hằng ở trên, `may` = lựa chọn của máy này. */
export const quyetCo = (macDinh: MacDinh, may: string | null): boolean => (macDinh === 'tatCung' ? false : may === 'moi' ? true : may === 'cu' ? false : macDinh === 'bat');
function docMay(): string | null {
  try { const q = new URLSearchParams(window.location.search).get('cm-dien'); if (q === 'moi' || q === 'cu') localStorage.setItem(KHOA, q); else if (q === 'macdinh') localStorage.removeItem(KHOA); return localStorage.getItem(KHOA); } catch { return null; }
}
/** Trình duyệt quá cũ (Safari trước 16) không vẽ được bo góc trên canvas: ở lại bản cũ. */
const veDuoc = (): boolean => typeof Path2D !== 'undefined' && typeof Path2D.prototype.roundRect === 'function';
export const docCo = (): boolean => { if (typeof window === 'undefined' || hong) return false; return (nho ??= veDuoc() && quyetCo(MAC_DINH, docMay())); };
/** Máy mới vừa hỏng: cả trang về bản cũ ngay. */
export const baoHong = (vi: unknown): void => { if (hong) return; hong = true; console.warn('[cuongmini] máy diễn mới hỏng, về bản cũ', vi); nghe.forEach((f) => f()); };
export const ngheCo = (f: () => void) => { nghe.add(f); return () => { nghe.delete(f); }; };
