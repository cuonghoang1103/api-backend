/** Ảnh tủ chữ. Next trả đối tượng { src }, Vite (app desktop) trả chuỗi ⇒ gom về chuỗi. Nguồn: am/NGUON.md. */
import am from './anh/am.webp';
import diaCan from './anh/dia_can.webp';
import don from './anh/don.webp';
import goi from './anh/goi.webp';
import ngan from './anh/ngan.webp';
import nganDt from './anh/ngan_dt.webp';
import qua from './anh/qua.webp';
import tu from './anh/tu.webp';
import tuDt from './anh/tu_dt.webp';

const duong = (x: unknown): string => (typeof x === 'string' ? x : (x as { src: string }).src);
export const ANH = { am: duong(am), diaCan: duong(diaCan), don: duong(don), goi: duong(goi), ngan: duong(ngan), nganDt: duong(nganDt), qua: duong(qua), tu: duong(tu), tuDt: duong(tuDt) };
