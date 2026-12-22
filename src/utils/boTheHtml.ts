/**
 * Thẻ HTML thật, để bóc chữ gửi AI. `/<[^>]+>/` coi cả `x<y)]$ … $z>` là một thẻ rồi xoá luôn đoạn giữa (WEB-48):
 * thẻ phải có tên theo sau bởi khoảng trắng, "/" hoặc ">", và không chứa "<" khác bên trong.
 */
export const RE_THE_HTML = /<(?:!--[\s\S]*?--|\/?[a-z][a-z0-9-]*(?:[\s/][^<>]*)?)>/gi;
