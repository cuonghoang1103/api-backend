import { chuanChuDe } from './chuDe';

/** Lời giải có thẻ `&lt;code&gt;` bị thoát hoặc dấu huyền ngược kiểu Markdown (EX-13) — phép sửa nằm ở `chuDe.ts`. */
export const maTrongLoiGiai = (html: string): string => chuanChuDe(html, true);
