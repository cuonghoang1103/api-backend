/**
 * TRANG NÀO, CHUYỆN GÌ, DIỄN GÌ. Rút từ BANG-TINH-HUONG.md (số dòng ghi ở `so`), chỉ những tình huống đã có động tác. Nơi khác báo chuyện bằng `baoTinhHuong('codelab.xanh')`;
 * con robot chính của trang (nút trợ lý, chỗ đứng trang chủ) nghe và diễn. Cờ tắt thì báo cũng như không: không hẹn giờ, không vẽ lại gì.
 */
import { useSyncExternalStore } from 'react';
import type { TenDongTac, TenNet } from '../dien/kho';
import type { Chuyen } from '../phanUng/bang';
import { lenDuoc } from './chuoiHoc';
import { chonDong, DAI_DONG, KHO_DIEN, SUY_NGHI } from './khoDien';
import { layMucVui, type MucVui } from './mucVui';

export interface TinhHuong {
  /** dòng trong bảng tình huống */ so: number; /** động tác riêng của chuyện này; chuyện có `lon` thì xoay vòng cùng kho khoDien.ts */ dongTac: TenDongTac; net?: TenNet;
  /** diễn tối đa bao lâu (ms); bỏ trống = tới khi có chuyện khác báo tới */ toiDa?: number;
  /** nghỉ bao lâu mới diễn lại chuyện này (ms) */ nghi?: number;
  /** cao hơn thì được ngắt cái đang diễn; bằng nhau thì cái mới thắng */ hang: 1 | 2 | 3;
  /** người dùng vừa làm một việc có kết quả: được kêu tiếng cảm thán */ tieng?: boolean;
  /** đáng để nhảy ra to: diễn theo phanUng/bang.ts */ lon?: Chuyen; /** mốc lớn: mức "Vừa" cũng nhảy ra */ moc?: boolean;
}
export const TINH_HUONG = {
  // Code Lab. Đang gõ thì chỉ diễn một đoạn ngắn, thưa: luật chung số 1 là không làm phiền người đang gõ.
  'codelab.go': { so: 89, dongTac: 'goCode', toiDa: 9000, nghi: 180_000, hang: 1 },
  'codelab.vaoGuong': { so: 90, dongTac: 'goNhanh', toiDa: 5000, nghi: 300_000, hang: 2 },
  'codelab.cham': { so: 91, dongTac: 'choBuild', hang: 2 },
  'codelab.xanh': { so: 92, dongTac: 'testXanh', toiDa: 4000, hang: 3, tieng: true, lon: 'dung' },
  'codelab.loi': { so: 93, dongTac: 'loiDo', toiDa: 6600, nghi: 20_000, hang: 3, tieng: true, lon: 'sai' },
  'codelab.do': { so: 35, dongTac: 'batBo', toiDa: 5800, nghi: 20_000, hang: 3, tieng: true, lon: 'sai' },
  'codelab.keLoi': { so: 96, dongTac: 'vitCaoSu', toiDa: 13_000, nghi: 120_000, hang: 3, tieng: true, lon: 'sai3' },
  // Học cùng ở Code Lab (30/12/2026): chào theo dạng bài, hồi hộp lúc nộp, đón tệp và ảnh, so kết quả dán vào. Dòng chỉ chỗ là `keo` (components/code-lab/kiemBai/banHoc.ts).
  'codelab.mo': { so: 14, dongTac: 'chao', toiDa: 3000, nghi: 3 * 60_000, hang: 2, tieng: true, lon: 'moBai' },
  'codelab.hoiHop': { so: 91, dongTac: 'lo', hang: 2 },
  'codelab.nhanTep': { so: 89, dongTac: 'toMo', toiDa: 4200, hang: 3, tieng: true },
  'codelab.nhanAnh': { so: 89, dongTac: 'chupAnh', toiDa: 5400, hang: 3, tieng: true },
  'codelab.khopMau': { so: 92, dongTac: 'dung', toiDa: 1900, hang: 3, tieng: true, lon: 'dung' },
  'codelab.lechMau': { so: 35, dongTac: 'toMo', toiDa: 4200, nghi: 12_000, hang: 3, tieng: true, lon: 'sai' },
  // Bài học
  'bai.dung': { so: 17, dongTac: 'dung', toiDa: 1900, hang: 3, tieng: true, lon: 'dung' },
  'bai.dung3': { so: 18, dongTac: 'coVu', toiDa: 3800, hang: 3, tieng: true, lon: 'dung3' },
  'bai.dung5': { so: 18, dongTac: 'phanKhich', toiDa: 3400, hang: 3, tieng: true, lon: 'dung5', moc: true },
  'bai.dung10': { so: 18, dongTac: 'xongBai', toiDa: 3800, hang: 3, tieng: true, lon: 'dung10', moc: true },
  'bai.sai': { so: 19, dongTac: 'saiXemLai', toiDa: 5000, hang: 3, tieng: true, lon: 'sai' },
  'bai.saiDung': { so: 20, dongTac: 'phanKhich', toiDa: 3400, hang: 3, tieng: true, lon: 'saiDung' },
  'bai.sai3': { so: 21, dongTac: 'hoi', toiDa: 5200, hang: 3, tieng: true, lon: 'sai3', moc: true },
  'bai.xong': { so: 22, dongTac: 'xongBai', toiDa: 3800, hang: 3, tieng: true, lon: 'xongBai', moc: true },
  'bai.xongChuong': { so: 23, dongTac: 'xongBai', toiDa: 3800, hang: 3, tieng: true, lon: 'xongChuong', moc: true },
  'the.xong': { so: 24, dongTac: 'xongBai', toiDa: 3800, hang: 3, tieng: true, lon: 'xongThe', moc: true },
  // Quanh việc học: chỉ chen vào khi không có chuyện đúng, sai, xong
  'bai.mo': { so: 14, dongTac: 'chao', toiDa: 3000, nghi: 10 * 60_000, hang: 2, tieng: true, lon: 'moBai' },
  'video.het': { so: 16, dongTac: 'coVu', toiDa: 3800, nghi: 60_000, hang: 2, tieng: true, lon: 'videoHet' },
  'khoa.quayLai': { so: 13, dongTac: 'chao', toiDa: 3000, nghi: 12 * 3_600_000, hang: 2, tieng: true, lon: 'quayLai', moc: true },
  'hoc.nghi': { so: 25, dongTac: 'caCao', toiDa: 6300, nghi: 25 * 60_000, hang: 2, tieng: true, lon: 'nghi', moc: true },
  // Bài DevOps, Git
  'devops.deploy': { so: 97, dongTac: 'deploy', toiDa: 5400, hang: 3, tieng: true },
  'git.commit': { so: 98, dongTac: 'gitCommit', toiDa: 4800, hang: 3, tieng: true },
  // Chờ và lỗi
  'mang.mat': { so: 53, dongTac: 'matMang', hang: 3 },
  'may.loi': { so: 52, dongTac: 'loiMayChu', toiDa: 8000, hang: 3 },
} as const satisfies Record<string, TinhHuong>;
export type MaTinhHuong = keyof typeof TINH_HUONG;

/** Hai nơi nó phải im hẳn: đang làm bài thi và đang trả tiền (bảng tình huống, dòng 69 và 83). Trang chọn đề `/exam` thì không tính. */
const laThi = (d: string): boolean => /^\/exam\/.+/.test(d) || /^\/language\/[^/]+\/ielts\/thi-may(?:\/|$)/.test(d); const laTien = (d: string): boolean => /^\/(?:checkout|payment|cart|wallet)(?:\/|$)/.test(d);
export const imLang = (duong: string): boolean => laThi(duong) || laTien(duong);
/** Mức người dùng chọn có cho nhảy ra to không. */
export const lonDuoc = (ma: MaTinhHuong, muc: MucVui): boolean => { const t: TinhHuong = TINH_HUONG[ma]; return !!t.lon && (muc === 'vui' || (muc === 'vua' && !!t.moc)); };
export interface ThemChuyen { /** đã nộp bài, đang xem kết quả: trang thi cũng được diễn */ sauNop?: boolean; /** chỗ này có tiếng đúng, sai riêng: không kêu chồng */ im?: boolean; /** điểm 0..1 của bài vừa xong, để chọn câu vừa sức */ diem?: number; /** dòng chỉ dẫn dưới câu nói, [Việt, Anh]: học gì tiếp */ keo?: readonly [vi: string, en: string]; /** trang đã in lời nhận xét ngay trong khung, có robot nhỏ đứng cạnh (kiemBai/LoiCuongMini.tsx): không nhảy ra to, không mở bong bóng, con ở góc chỉ ra cử chỉ */ trongKhung?: boolean }
/** Đếm đúng, sai liền nhau trong Code Lab để chọn chuyện: ba bài đúng ngay lần đầu là "vào guồng", sai ba lần cùng một bài là "kể cho vịt nghe". */
export function chuyenChamXong({ dat, tong, loi, saiLien }: { dat: number; tong: number; loi: boolean; /** kể cả lần này */ saiLien: number }): MaTinhHuong { if (tong > 0 && dat === tong) return 'codelab.xanh'; if (saiLien >= 3 && saiLien % 3 === 0) return 'codelab.keLoi'; return loi || dat === 0 ? 'codelab.loi' : 'codelab.do'; }

/** Con ở góc diễn được những gì cho chuyện này: động tác riêng trước, rồi kho chung. */
export const khoCua = (ma: MaTinhHuong): TenDongTac[] => { const { dongTac, lon } = TINH_HUONG[ma] as TinhHuong; return [...new Set([dongTac, ...(lon ? KHO_DIEN[lon as keyof typeof KHO_DIEN] : [])])]; };
/** Cử chỉ của con ở góc khi lời đã nằm trong khung. */
export const khoTrongKhung = (ma: MaTinhHuong): readonly TenDongTac[] => { const { lon } = TINH_HUONG[ma] as TinhHuong; return lon === 'sai' || lon === 'sai3' ? SUY_NGHI : khoCua(ma); };
export interface DangCo { ma: MaTinhHuong; lan: number; dongTac: TenDongTac; im?: boolean }
let dang: DangCo | null = null; let het = 0; let lan = 0; let bat = 0; const cuoi = new Map<MaTinhHuong, number>(); const nghe = new Set<() => void>(); const bao = () => nghe.forEach((f) => f());
/** Luật thuần: chuyện mới có được diễn không. */
export function duocDien(moi: MaTinhHuong, dangCo: MaTinhHuong | null, lanCuoi: number | undefined, nay: number, duong: string, sauNop = false): boolean { if (laTien(duong) || (!sauNop && laThi(duong))) return false; const t: TinhHuong = TINH_HUONG[moi]; if (t.nghi && lanCuoi !== undefined && nay - lanCuoi < t.nghi) return false; return !dangCo || dangCo === moi ? dangCo !== moi || t.hang === 3 : t.hang >= TINH_HUONG[dangCo].hang; }
/** Sân cho con lớn nhảy ra (phanUng/SanPhanUng.tsx). Trả false = lúc này không nhận, để con nhỏ diễn. */
export type NhanChuyen = (ma: MaTinhHuong, chuyen: Chuyen, them: ThemChuyen) => boolean; let san: NhanChuyen | null = null;
export const datSan = (f: NhanChuyen | null): void => { san = f; };
export const coTheDien = (ma: MaTinhHuong, sauNop = false): boolean => typeof window !== 'undefined' && duocDien(ma, dang?.ma ?? null, cuoi.get(ma), Date.now(), window.location.pathname, sauNop);
/** Trả true khi robot sẽ diễn VÀ tự kêu đúng nhịp động tác; false thì nơi gọi tự kêu như cũ: `if (!baoTinhHuong('bai.dung')) phatTieng('dung')`. */
export function baoTinhHuong(ma: MaTinhHuong, them: ThemChuyen = {}): boolean {
  if ((!bat && !san) || typeof window === 'undefined') return false; const nay = Date.now(); if (!coTheDien(ma, them.sauNop)) { /* chuyện cũ thuộc cùng nhóm đã hết thời thì thôi, đừng để thanh chờ chạy mãi */ if (dang && TINH_HUONG[dang.ma].hang === 2 && (TINH_HUONG[ma] as TinhHuong).hang === 3) thoiTinhHuong(); return false; }
  const { dongTac: rieng, toiDa, tieng, lon } = TINH_HUONG[ma] as TinhHuong; const ai = lenDuoc({ lon: !!lon && !them.trongKhung && lonDuoc(ma, layMucVui()) && !!san?.(ma, lon, them), nho: bat > 0 }); if (!ai) return false; cuoi.set(ma, nay); if (ai === 'lon') { thoiTinhHuong(); return true; }
  const dongTac = chonDong(ma, them.trongKhung ? khoTrongKhung(ma) : khoCua(ma)); const dai = dongTac === rieng ? toiDa : DAI_DONG[dongTac] ?? toiDa; lan += 1; dang = { ma, lan, dongTac, im: them.im }; window.clearTimeout(het); if (dai) het = window.setTimeout(() => thoiTinhHuong(ma), dai); bao(); return !!tieng || !!them.im;
}
/** Chuyện đã qua. Bỏ trống `ma` là dừng bất cứ chuyện gì đang diễn. */
export function thoiTinhHuong(ma?: MaTinhHuong): void { if (!dang || (ma && dang.ma !== ma)) return; window.clearTimeout(het); dang = null; bao(); }
const mat = () => baoTinhHuong('mang.mat'); const co = () => thoiTinhHuong('mang.mat');
const dangKy = (f: () => void) => { nghe.add(f); bat += 1; if (bat === 1) { window.addEventListener('offline', mat); window.addEventListener('online', co); } return () => { nghe.delete(f); bat -= 1; if (!bat) { window.removeEventListener('offline', mat); window.removeEventListener('online', co); window.clearTimeout(het); dang = null; } }; }; const khong = () => () => {};
/** Chỉ con robot chính gọi với `chinh` = true. */
export const useTinhHuong = (chinh: boolean): DangCo | null => useSyncExternalStore(chinh ? dangKy : khong, () => (chinh ? dang : null), () => null);
