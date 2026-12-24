/** Mọi lớp soát ĐẦU RA của CuongMini, theo đúng thứ tự: danh tính, ký hiệu tìm bài, link, cách nói. Đường trả lời nào cũng phải đi qua đây. */
import { GiuDanhTinh } from './giuDanhTinh.js';
import { SoatLink } from './soatLink.js';

export class LocRa {
  private readonly ten = new GiuDanhTinh(); private readonly link: SoatLink;
  constructor(system: string) { this.link = new SoatLink(system); }
  day(t: string): string { return this.link.day(this.ten.day(t)); }
  xong(): string { return this.link.day(this.ten.xong()) + this.link.xong(); }
}
/** Cả câu trả lời một lần, cho đường không chảy chữ. */
export const locCaCau = (system: string, s: string): string => { const x = new LocRa(system); return x.day(s) + x.xong(); };
