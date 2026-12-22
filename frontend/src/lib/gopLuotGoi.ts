import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

/**
 * Gộp lượt GET trùng (WEB-41): mỗi lần mở trang, nhiều nơi cùng hỏi một thứ (theme, âm thanh, học viện… cùng đọc
 * /users/me/preferences; init + lúc socket nối + hàng "đang hoạt động" cùng đọc /messages/online).
 * Lượt đang bay thì dùng chung; vừa về xong thì dùng lại thêm một nhịp ngắn theo bảng. Mọi lượt GHI vào cùng nhóm
 * xoá bản nhớ, nên đọc sau khi ghi luôn là dữ liệu mới.
 */
const BANG: { duong: string | RegExp; nhom: string; giuMs: number }[] = [
  { duong: '/users/me/preferences', nhom: '/users/me', giuMs: 60_000 }, // chỉ đọc lúc mở trang; mọi lượt ghi đều xoá bản nhớ
  { duong: '/messages/online', nhom: '/messages', giuMs: 3_000 },
  // Số chưa đọc và danh sách thay đổi theo sự kiện realtime ⇒ chỉ gộp lượt đang bay / vừa về.
  // Huy hiệu ở thanh trên hỏi ngay lúc mở trang, rồi init hỏi lại khi socket nối xong (0,3–3 giây sau).
  { duong: '/messages/unread-count', nhom: '/messages', giuMs: 5_000 },
  { duong: '/messages/threads', nhom: '/messages', giuMs: 800 },
  // Chuông của site + hộp thông báo CT Work cùng gắn trên một trang.
  { duong: '/social/notifications', nhom: '/social/notifications', giuMs: 3_000 },
  { duong: '/social/notifications/unread-count', nhom: '/social/notifications', giuMs: 3_000 },
  // Cấu hình dự án và nút khoá trên header cùng hỏi trạng thái khoá chỉnh sửa.
  { duong: /^\/work\/projects\/\d+\/edit-lock$/, nhom: '/work', giuMs: 3_000 },
];
const khopDuong = (duong: string | RegExp, url: string) => (typeof duong === 'string' ? duong === url : duong.test(url));

let quenNhom: (duong: string) => void = () => {};
/** Sự kiện realtime báo dữ liệu vừa đổi ⇒ gọi trước khi đọc lại, để không nhận bản vừa nhớ. */
export const quenLuotGoi = (duong: string): void => quenNhom(duong);
/** Đổi tài khoản / đăng xuất: bỏ hết, người sau không được thấy dữ liệu của người trước (đăng nhập đi qua fetch, không qua axios). */
export const quenHetLuotGoi = (): void => quenNhom('/auth');

export function gopLuotGoi(api: AxiosInstance, bayGio: () => number = Date.now): void {
  const nho = new Map<string, { hua: Promise<AxiosResponse>; hetLuc: number }>();
  const goc = api.get.bind(api);

  api.get = ((url: string, cfg?: AxiosRequestConfig) => {
    const muc = BANG.find((m) => khopDuong(m.duong, url));
    // Có tín hiệu huỷ / cấu hình lạ ⇒ lượt gọi riêng, không gộp.
    if (!muc || typeof window === 'undefined' || (cfg && Object.keys(cfg).some((k) => k !== 'params'))) return goc(url, cfg);
    const khoa = `${url}|${JSON.stringify(cfg?.params ?? null)}`;
    const co = nho.get(khoa);
    if (co && bayGio() < co.hetLuc) return co.hua;
    const hua = goc(url, cfg) as Promise<AxiosResponse>;
    const o = { hua, hetLuc: Infinity };
    nho.set(khoa, o);
    hua.then(() => { o.hetLuc = bayGio() + muc.giuMs; }, () => { if (nho.get(khoa) === o) nho.delete(khoa); });
    return hua;
  }) as AxiosInstance['get'];

  const quen = (url: string | undefined) => {
    for (const k of [...nho.keys()]) {
      const muc = BANG.find((m) => khopDuong(m.duong, k.slice(0, k.indexOf('|'))))!;
      if (url?.startsWith(muc.nhom) || url?.startsWith('/auth')) nho.delete(k);
    }
  };
  quenNhom = quen;
  // Xoá cả TRƯỚC lẫn SAU khi ghi: lượt đọc bắt đầu giữa chừng có thể mang dữ liệu cũ.
  api.interceptors.request.use((c) => { if (c.method && c.method.toLowerCase() !== 'get') quen(c.url); return c; });
  api.interceptors.response.use((r) => { if (r.config.method && r.config.method.toLowerCase() !== 'get') quen(r.config.url); return r; });
}
