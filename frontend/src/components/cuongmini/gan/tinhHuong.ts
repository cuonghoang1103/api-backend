/**
 * TRANG NÀO, CHUYỆN GÌ, DIỄN GÌ. Rút từ BANG-TINH-HUONG.md (số dòng ghi ở `so`), chỉ những tình huống đã có động tác. Nơi khác báo chuyện bằng `baoTinhHuong('codelab.xanh')`;
 * con robot chính của trang (nút trợ lý, chỗ đứng trang chủ) nghe và diễn. Cờ tắt thì báo cũng như không: không hẹn giờ, không vẽ lại gì.
 */
import { useSyncExternalStore } from 'react';
import type { TenDongTac, TenNet } from '../dien/kho';

export interface TinhHuong {
  /** dòng trong bảng tình huống */ so: number; dongTac: TenDongTac; net?: TenNet;
  /** diễn tối đa bao lâu (ms); bỏ trống = tới khi có chuyện khác báo tới */ toiDa?: number;
  /** nghỉ bao lâu mới diễn lại chuyện này (ms) */ nghi?: number;
  /** cao hơn thì được ngắt cái đang diễn; bằng nhau thì cái mới thắng */ hang: 1 | 2 | 3;
  /** người dùng vừa làm một việc có kết quả: được kêu tiếng cảm thán */ tieng?: boolean;
}
export const TINH_HUONG = {
  // Code Lab. Đang gõ thì chỉ diễn một đoạn ngắn, thưa: luật chung số 1 là không làm phiền người đang gõ.
  'codelab.go': { so: 89, dongTac: 'goCode', toiDa: 9000, nghi: 180_000, hang: 1 },
  'codelab.vaoGuong': { so: 90, dongTac: 'goNhanh', toiDa: 5000, nghi: 300_000, hang: 2 },
  'codelab.cham': { so: 91, dongTac: 'choBuild', hang: 2 },
  'codelab.xanh': { so: 92, dongTac: 'testXanh', toiDa: 4000, hang: 3, tieng: true },
  'codelab.loi': { so: 93, dongTac: 'loiDo', toiDa: 6600, nghi: 20_000, hang: 3, tieng: true },
  'codelab.do': { so: 35, dongTac: 'batBo', toiDa: 5800, nghi: 20_000, hang: 3, tieng: true },
  'codelab.keLoi': { so: 96, dongTac: 'vitCaoSu', toiDa: 13_000, nghi: 120_000, hang: 3, tieng: true },
  // Bài học
  'bai.dung': { so: 17, dongTac: 'dung', toiDa: 1900, hang: 3, tieng: true },
  'bai.sai': { so: 19, dongTac: 'saiXemLai', toiDa: 5000, hang: 3, tieng: true },
  'bai.xong': { so: 22, dongTac: 'xongBai', toiDa: 3800, hang: 3, tieng: true },
  // Bài DevOps, Git
  'devops.deploy': { so: 97, dongTac: 'deploy', toiDa: 5400, hang: 3, tieng: true },
  'git.commit': { so: 98, dongTac: 'gitCommit', toiDa: 4800, hang: 3, tieng: true },
  // Chờ và lỗi
  'mang.mat': { so: 53, dongTac: 'matMang', hang: 3 },
  'may.loi': { so: 52, dongTac: 'loiMayChu', toiDa: 8000, hang: 3 },
} as const satisfies Record<string, TinhHuong>;
export type MaTinhHuong = keyof typeof TINH_HUONG;

/** Hai nơi nó phải im hẳn: đang làm bài thi và đang trả tiền (bảng tình huống, dòng 69 và 83). Trang chọn đề `/exam` thì không tính. */
export const imLang = (duong: string): boolean => /^\/exam\/.+/.test(duong) || /^\/(?:checkout|payment|cart|wallet)(?:\/|$)/.test(duong);
/** Đếm đúng, sai liền nhau trong Code Lab để chọn chuyện: ba bài đúng ngay lần đầu là "vào guồng", sai ba lần cùng một bài là "kể cho vịt nghe". */
export function chuyenChamXong({ dat, tong, loi, saiLien }: { dat: number; tong: number; loi: boolean; /** kể cả lần này */ saiLien: number }): MaTinhHuong { if (tong > 0 && dat === tong) return 'codelab.xanh'; if (saiLien >= 3 && saiLien % 3 === 0) return 'codelab.keLoi'; return loi || dat === 0 ? 'codelab.loi' : 'codelab.do'; }

export interface DangCo { ma: MaTinhHuong; lan: number }
let dang: DangCo | null = null; let het = 0; let lan = 0; let bat = 0; const cuoi = new Map<MaTinhHuong, number>(); const nghe = new Set<() => void>(); const bao = () => nghe.forEach((f) => f());
/** Luật thuần: chuyện mới có được diễn không. */
export function duocDien(moi: MaTinhHuong, dangCo: MaTinhHuong | null, lanCuoi: number | undefined, nay: number, duong: string): boolean { if (imLang(duong)) return false; const t: TinhHuong = TINH_HUONG[moi]; if (t.nghi && lanCuoi !== undefined && nay - lanCuoi < t.nghi) return false; return !dangCo || dangCo === moi ? dangCo !== moi || t.hang === 3 : t.hang >= TINH_HUONG[dangCo].hang; }
/** Trả true khi robot sẽ diễn VÀ tự kêu đúng nhịp động tác; false thì nơi gọi tự kêu như cũ: `if (!baoTinhHuong('bai.dung')) phatTieng('dung')`. */
export function baoTinhHuong(ma: MaTinhHuong): boolean {
  if (!bat || typeof window === 'undefined') return false; const nay = Date.now(); if (!duocDien(ma, dang?.ma ?? null, cuoi.get(ma), nay, window.location.pathname)) { /* chuyện cũ thuộc cùng nhóm đã hết thời thì thôi, đừng để thanh chờ chạy mãi */ if (dang && TINH_HUONG[dang.ma].hang === 2 && (TINH_HUONG[ma] as TinhHuong).hang === 3) thoiTinhHuong(); return false; }
  cuoi.set(ma, nay); lan += 1; dang = { ma, lan }; window.clearTimeout(het); const { toiDa, tieng } = TINH_HUONG[ma] as TinhHuong; if (toiDa) het = window.setTimeout(() => thoiTinhHuong(ma), toiDa); bao(); return !!tieng;
}
/** Chuyện đã qua. Bỏ trống `ma` là dừng bất cứ chuyện gì đang diễn. */
export function thoiTinhHuong(ma?: MaTinhHuong): void { if (!dang || (ma && dang.ma !== ma)) return; window.clearTimeout(het); dang = null; bao(); }
const mat = () => baoTinhHuong('mang.mat'); const co = () => thoiTinhHuong('mang.mat');
const dangKy = (f: () => void) => { nghe.add(f); bat += 1; if (bat === 1) { window.addEventListener('offline', mat); window.addEventListener('online', co); } return () => { nghe.delete(f); bat -= 1; if (!bat) { window.removeEventListener('offline', mat); window.removeEventListener('online', co); window.clearTimeout(het); dang = null; } }; }; const khong = () => () => {};
/** Chỉ con robot chính gọi với `chinh` = true. */
export const useTinhHuong = (chinh: boolean): DangCo | null => useSyncExternalStore(chinh ? dangKy : khong, () => (chinh ? dang : null), () => null);
