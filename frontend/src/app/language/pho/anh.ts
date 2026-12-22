/** Đồ vật trên quầy. Next trả đối tượng { src }, Vite (app desktop) trả chuỗi ⇒ gom về chuỗi. */
import type { Hinh } from '../doNghe';
import abc from './anh/do-abc.webp';
import but from './anh/do-but.webp';
import cap from './anh/do-cap.webp';
import cau from './anh/do-cau.webp';
import choi from './anh/do-choi.webp';
import coc from './anh/do-coc.webp';
import dai from './anh/do-dai.webp';
import dien from './anh/do-dien.webp';
import sach from './anh/do-sach.webp';
import so from './anh/do-so.webp';
import the from './anh/do-the.webp';
import thi from './anh/do-thi.webp';
import thu from './anh/do-thu.webp';

const duong = (x: unknown): string => (typeof x === 'string' ? x : (x as { src: string }).src);
export const ANH_DO: Record<Hinh, string> = Object.fromEntries(Object.entries({ abc, but, cap, cau, choi, coc, dai, dien, sach, so, the, thi, thu }).map(([k, v]) => [k, duong(v)])) as Record<Hinh, string>;
