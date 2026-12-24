/**
 * Chọn lời nhắn (24/12/2026): hôm nay, giờ này, trang này thì nói nhóm nào, câu nào. Thuần, có test (loiNhan.test.ts). Lúc nào được hiện: nhip.ts.
 */
import { ngayTet, ngayTrungThu } from '../../../lib/chuDeMua/leHoi';
import type { Cap, Nhom } from './kieu';
import { CUA_MIENG, KHO_CHUNG, KHO_TRANG } from './khoChung';
import { KHO_GIO } from './khoGio';
import { KHO_LE } from './khoLe';
import { NHO_CAU } from './nhip';

export const KHO = { ...KHO_CHUNG, ...KHO_TRANG, ...KHO_GIO, ...KHO_LE } satisfies Record<string, Nhom>;
export type TenNhom = keyof typeof KHO;

// ── Hôm nay, giờ này, trang này thuộc nhóm nào ──
const lech = (a: Date, b: Date) => Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 86_400_000);
/** Lễ của đúng ngày đó theo giờ máy người dùng, null nếu là ngày thường. Tết và Trung thu tính theo âm lịch Việt Nam. */
export function leHomNay(d: Date): keyof typeof KHO_LE | null {
  const v = (d.getMonth() + 1) * 100 + d.getDate(); const nam = d.getFullYear(); const t = lech(d, ngayTet(nam));
  if (t === -1) return 'baMuoiTet'; if (t >= 0 && t <= 4) return 'tet'; if (lech(d, ngayTrungThu(nam)) === 0) return 'trungThu';
  switch (v) { case 1224: case 1225: return 'giangSinh'; case 1231: return 'giaoThua'; case 101: return 'namMoi'; case 214: return 'valentine'; case 308: return 'quocTePhuNu'; case 430: case 501: return 'nghiLe'; case 601: return 'thieuNhi'; case 905: return 'khaiGiang'; case 1031: return 'halloween'; case 1020: return 'phuNuVietNam'; case 1120: return 'nhaGiao'; default: return null; }
}
/** Mùa thi cuối kỳ ở Việt Nam, ước chừng: giữa tháng 12 tới 10/1, và 10/5 tới hết tháng 6. */
export const muaThi = (d: Date): boolean => { const v = (d.getMonth() + 1) * 100 + d.getDate(); return v >= 1210 || v <= 110 || (v >= 510 && v <= 630); };
export function gioHomNay(d: Date): 'khuya' | 'rangSang' | 'sangSom' | 'trua' | 'chieu' | 'toi' | null { const h = d.getHours(); if (h >= 23 || h < 2) return 'khuya'; if (h < 5) return 'rangSang'; if (h < 9) return 'sangSom'; if (h >= 11 && h < 13) return 'trua'; if (h >= 13 && h < 17) return 'chieu'; if (h >= 18) return 'toi'; return null; }
export const thuHomNay = (d: Date): 'thuHai' | 'thuSau' | 'cuoiTuan' | null => { const t = d.getDay(); return t === 1 ? 'thuHai' : t === 5 ? 'thuSau' : t === 0 || t === 6 ? 'cuoiTuan' : null; };
export function nhomTrang(duong: string): keyof typeof KHO_TRANG | null {
  if (/^\/(?:courses|academy\/courses)\/[^/]+\/(?:learn|giao-trinh)(?:\/|$)/.test(duong)) return 'baiHoc';
  const g = duong.split('/')[1]; const T: Record<string, keyof typeof KHO_TRANG> = { courses: 'khoaHoc', academy: 'khoaHoc', 'my-courses': 'khoaHoc', roadmap: 'khoaHoc', 'code-lab': 'codeLab', exam: 'phongThi', music: 'nhac', 'ct-work': 'ctWork', work: 'ctWork', language: 'ngoaiNgu' }; return T[g] ?? null;
}

/** cứ mấy lời nhắn thì có một câu cửa miệng dẫn trước */
export const NHIP_CUA_MIENG = 3;
export interface TinhHinh { ngay: Date; duong: string; /** số ngày vắng trước lần ghé này, null = lần đầu */ vangNgay: number | null; /** đã hiện mấy lời trong phiên */ lan: number }
/** Các nhóm được phép nói lúc này và trọng số. Khuya thì không rủ học; đang ở bài học thì chỉ nói chuyện bài. Vắng ba ngày trở lên hoặc đúng ngày lễ thì lời đầu tiên dành cho chuyện đó. */
export function nhomDuoc({ ngay, duong, vangNgay, lan }: TinhHinh): Array<[TenNhom, number]> {
  const le = leHomNay(ngay); const gio = gioHomNay(ngay); const trang = nhomTrang(duong); const thu = thuHomNay(ngay);
  if (gio === 'rangSang') return [['rangSang', 1]];
  if (lan === 0 && vangNgay !== null && vangNgay >= 3) return [['quayLai', 1]]; if (lan === 0 && le) return [[le, 1]];
  if (gio === 'khuya') return [['khuya', 6], ...(le ? [[le, 3] as [TenNhom, number]] : []), ['dua', 1]];
  if (trang === 'baiHoc') return [['baiHoc', 5], ['dongVien', 2]];
  const ds: Array<[TenNhom | null, number]> = [[le, 4], [trang, 3], [gio, 2], [thu, 1.5], [muaThi(ngay) ? 'muaThi' : null, 1], ['meo', 2], ['hoiTham', 2.5], ['dongVien', 1.5], ['dua', 1.5]]; return ds.filter((x): x is [TenNhom, number] => x[0] !== null);
}

export interface LoiNhan { id: string; nhom: TenNhom; cau: Cap; dan: readonly [string, string] | null }
export const maCau = (nhom: TenNhom, i: number) => `${nhom}-${i}`;
/** Chọn một câu: theo trọng số nhóm, bỏ câu đã nói trong 30 câu gần nhất, tránh nói liền hai lần cùng một nhóm. Mọi câu của các nhóm được phép đều vừa nói thì lấy câu cũ nhất. */
export function chonLoi(t: TinhHinh, gan: readonly string[], ngau: () => number = Math.random): LoiNhan {
  const cam = new Set(gan.slice(-NHO_CAU)); const truoc = gan[gan.length - 1]?.replace(/-\d+$/, ''); const nhom = nhomDuoc(t);
  const con = nhom.map(([n, w]) => ({ n, w, ds: KHO[n].cau.map((_, i) => i).filter((i) => !cam.has(maCau(n, i))) })).filter((x) => x.ds.length); const khac = con.filter((x) => x.n !== truoc); const chon = khac.length ? khac : con;
  const lay = (n: TenNhom, i: number): LoiNhan => { const k = Math.floor(t.lan / NHIP_CUA_MIENG) % CUA_MIENG.vi.length; return { id: maCau(n, i), nhom: n, cau: KHO[n].cau[i], dan: t.lan % NHIP_CUA_MIENG === 1 ? [CUA_MIENG.vi[k], CUA_MIENG.en[k]] : null }; };
  if (!chon.length) { const cu = gan.find((id) => nhom.some(([n]) => id.startsWith(`${n}-`) && Number(id.slice(n.length + 1)) < KHO[n].cau.length)); const n = (cu?.replace(/-\d+$/, '') ?? nhom[0][0]) as TenNhom; return lay(n, cu ? Number(cu.slice(n.length + 1)) : 0); }
  let r = ngau() * chon.reduce((a, x) => a + x.w, 0); const x = chon.find((y) => (r -= y.w) < 0) ?? chon[chon.length - 1]; return lay(x.n, x.ds[Math.min(x.ds.length - 1, Math.floor(ngau() * x.ds.length))]);
}
/** Câu điền sẵn vào ô chat. Mẹo thì kèm luôn mẹo đang nói; câu hỏi han thì nhắc lại CuongMini vừa nói gì để trả lời đúng ý. */
export function cauHoi(l: LoiNhan, en: boolean): string { const k = en ? 1 : 0; const goc = KHO[l.nhom].hoi[k]; return goc.endsWith(': ') && l.nhom === 'meo' ? goc + l.cau[k] : goc; }
