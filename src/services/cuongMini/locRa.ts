/** Mọi lớp soát ĐẦU RA của CuongMini, theo đúng thứ tự: danh tính, ký hiệu tìm bài, link, cách nói. Đường trả lời nào cũng phải đi qua đây. */
import { GiuDanhTinh, laHoiGocGac } from './giuDanhTinh.js';
import { SoatLink } from './soatLink.js';

export class LocRa {
  private readonly ten: GiuDanhTinh; private readonly link: SoatLink;
  constructor(system: string, cauHoi = '') { this.link = new SoatLink(system); this.ten = new GiuDanhTinh(laHoiGocGac(cauHoi)); }
  day(t: string): string { return this.link.day(this.ten.day(t)); }
  xong(): string { return this.link.day(this.ten.xong()) + this.link.xong(); }
}
/** Cả câu trả lời một lần, cho đường không chảy chữ. */
export const locCaCau = (system: string, s: string, cauHoi = ''): string => { const x = new LocRa(system, cauHoi); return x.day(s) + x.xong(); };
