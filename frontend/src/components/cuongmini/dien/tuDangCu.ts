/**
 * DÁNG CŨ (dang.ts) VẼ BẰNG MÁY MỚI. Cảnh tuyết, Tết, xuân, phố, quà Noel tự giữ nhịp bằng từng khung dáng; chỗ đứng, đồ vật của cảnh đã ăn khớp với các khung đó.
 * Giữ nguyên mọi khung, chỉ đổi hình vẽ, để trên một trang không bao giờ có hai kiểu tay. Hàm thuần, có phép thử (gan.test.ts).
 * Khác nhau duy nhất về hệ toạ độ: dáng cũ khai bàn tay theo KHUNG HÌNH, máy mới khai theo THÂN lúc đứng thẳng.
 */
import type { Dang, KieuMat, KieuMieng, KieuNguc, The } from '../dang';
import type { DoiKenh, TenMat, TenMieng, TenNguc } from './kieu';

const rad = Math.PI / 180;
/** Chỗ trên khung hình đổi sang chỗ theo thân (bỏ phần dời, nghiêng, nhún của thân). */
export function veThan({ x, y, r, s }: Pick<The, 'x' | 'y' | 'r' | 's'>, [X, Y]: readonly [number, number]): [number, number] { const dx = X - x - 84; const dy = Y - y - 150; const c = Math.cos(r * rad); const n = Math.sin(r * rad); return [84 + (dx * c + dy * n) / (1 + (1 - s) * 0.62), 150 + (-dx * n + dy * c) / s]; }
interface Mat { mat: TenMat | [TenMat, TenMat]; ma?: number; may?: number; mayY?: number; mayR?: number }
export const MAT_CU: Record<KieuMat, Mat> = {
  nghi: { mat: 'nghi' }, mo: { mat: 'to' }, lim: { mat: 'lim' }, cui: { mat: 'cui' }, nham: { mat: 'nham' }, cuoi: { mat: 'cuoi', ma: 0.2 }, nheo: { mat: 'nheo' }, nhay: { mat: ['nham', 'lim'], ma: 0.2 },
  /* mắt xoáy là hình riêng, vẽ thêm vào chỗ mắt */ chong: { mat: 'an' }, gian: { mat: 'doi', may: 1, mayY: 3, mayR: -12 }, buon: { mat: 'lo', may: 1, mayY: 1, mayR: 14 }, lech: { mat: ['to', 'cui'], may: 1 }, ngac: { mat: 'ngac', may: 1, mayY: -2 }, dui: { mat: ['nham', 'cui'] }, ngai: { mat: 'cui', ma: 1 }, ngap: { mat: 'nham' }, che: { mat: 'nham' },
};
export const MIENG_CU: Record<KieuMieng, { mieng: TenMieng; ma?: number }> = { cuoi: { mieng: 'cuoi' }, to: { mieng: 'to' }, o: { mieng: 'o' }, nho: { mieng: 'm' }, mim: { mieng: 'm' }, buon: { mieng: 'buon' }, song: { mieng: 'mimLech' }, ngap: { mieng: 'ngap' }, noi: { mieng: 'e' }, phung: { mieng: 'o', ma: 1 }, ngai: { mieng: 'cuoi', ma: 1 }, tho: { mieng: 'm' }, le: { mieng: 'to' } };
const NGUC_CU: Record<KieuNguc, TenNguc> = { dau: 'dau', tim: 'tim', den: 'cham', hoi: 'hoi', pin: 'pin', mang: 'lan', song: 'song', trang: 'trang' };
export interface Truc { /** tay không bao giờ lùi ra sau thân (dáng cũ khai rõ tay nào ở sau) */ truoc?: 'T' | 'P' | 'TP'; den: DoiKenh; nguc: TenNguc; /** thời gian chuyển sang dáng này */ ms: number }
/** `net` là nét mặt đang hiện (chớp mắt, nhép miệng), khác dáng thì lấy theo nó. */
export function tuDangCu(d: Dang, net: Pick<Dang, 'mat' | 'mieng'> = d, ms = 0): Truc {
  const m = MAT_CU[net.mat]; const g = net.mieng ? MIENG_CU[net.mieng] : { mieng: 'khong' as TenMieng, ma: 0 }; const { x, y, r, s, hx, hy, hr, q, lx, ly, eT, eP, cT, cP } = d;
  /* đầu lùn theo thân thì bù một phần, kẻo mặt bẹt */ return { ms, truoc: (['T', 'P'] as const).filter((b) => !d.sau?.includes(b)).join('') as Truc['truoc'] || undefined, nguc: NGUC_CU[d.nguc ?? 'dau'], den: { x, y, r, s, hx, hy, hr, hs: 1, q, lx, ly, eT, eP, tT: veThan(d, d.tT), tP: veThan(d, d.tP), /* bàn tay, đồ cầm của dáng cũ luôn thẳng theo khung hình */ wT: -r, wP: -r, cT: [cT[0], cT[1], cT[2]], cP: [cP[0], cP[1], cP[2]], ngoi: d.ngoi ? 1 : 0, lung: d.lung ? 1 : 0, mat: m.mat, mieng: g.mieng, ma: Math.max(m.ma ?? 0, g.ma ?? 0), may: m.may ?? 0, mayY: m.mayY ?? 0, mayR: m.mayR ?? 0, lap: 0, moT: 0, moP: 0 } };
}
