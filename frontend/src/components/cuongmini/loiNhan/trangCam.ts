/** Trang nào CuongMini phải giữ im: không hiện lời nhắn, không kêu. Tách riêng, không import gì, để kho cài đặt dùng được mà không kéo theo robot. */

/** Đang thi, gọi thoại, phỏng vấn, xem video, chơi, trả tiền, đăng nhập: không bao giờ hiện. Sảnh ngoại ngữ có lời nói riêng của nó. */
const TRANG_CAM = /^\/(?:exam\/(?:phong|phong-chu|mo-phong|attempt|\d+)|voice|interview|vo|phong-video|nhung-video|feed\/video|playground|games\/[^/]+|checkout|cart|payment|messages|login|register|verify-otp|verify-email|forgot-password|reset-password|oauth-callback|dang-nhap-app|offline|xem-thu|creator|admin|(?:maker|net|cpu|os|dev)-lab)(?:\/|$)|^\/language$|^\/language\/[^/]+\/(?:roleplay|conversation|listening|tro-choi|viet-chu|de-thi|ielts\/thi-may)(?:\/|$)|^\/code-lab\/phong-van\/[^/]+/;
export const trangCam = (duong: string): boolean => TRANG_CAM.test(duong);

/** Trang có hai địa chỉ (/courses và /vi/courses) là một trang: đổi ngôn ngữ không được coi là sang trang khác. */
export const boNgon = (duong: string): string => duong.replace(/^\/vi(?=\/|$)/, '') || '/';
