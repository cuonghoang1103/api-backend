/** Mọi lớp soát ĐẦU RA của CuongMini, theo đúng thứ tự: danh tính, ký hiệu tìm bài, link, cách nói. Đường trả lời nào cũng phải đi qua đây. */
import { GiuDanhTinh, laHoiGocGac } from './giuDanhTinh.js';
import { SoatLink } from './soatLink.js';
import { dangDoGoc } from '../kienThucCuongThai/riengTu.js';

/** Các câu của người hỏi trong lịch sử, cũ trước mới sau. */
export const cauCuaNguoiHoi = (h: ReadonlyArray<{ role: string; content?: unknown }> | null | undefined): string[] => (h ?? []).filter((m) => m.role === 'user' && typeof m.content === 'string').map((m) => m.content as string).slice(-5);

export class LocRa {
  private readonly ten: GiuDanhTinh; private readonly link: SoatLink;
  /** `truoc` = các câu trước của người hỏi, để trò đoán hãng AI kéo dài nhiều lượt vẫn bị nhận ra. */
  constructor(system: string, cauHoi = '', truoc: readonly string[] = []) { this.link = new SoatLink(system); this.ten = new GiuDanhTinh(laHoiGocGac(cauHoi), dangDoGoc([...truoc, cauHoi])); }
  day(t: string): string { return this.link.day(this.ten.day(t)); }
  xong(): string { return this.link.day(this.ten.xong()) + this.link.xong(); }
}
/** Cả câu trả lời một lần, cho đường không chảy chữ. */
export const locCaCau = (system: string, s: string, cauHoi = '', truoc: readonly string[] = []): string => { const x = new LocRa(system, cauHoi, truoc); return x.day(s) + x.xong(); };
