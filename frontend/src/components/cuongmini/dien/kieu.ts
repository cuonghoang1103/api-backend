/**
 * NGÔN NGỮ DIỄN XUẤT CỦA CUONGMINI, bản 2 (24/12/2026). Mỗi động tác là MỘT tệp JSON trong dongTac/, không viết cứng trong component:
 * web, app điện thoại, app máy tính, video cùng đọc tệp đó. Tệp này chỉ có kiểu dữ liệu; máy chạy ở mayDien.ts, bản vẽ ở hinhDien.ts.
 *
 * Hệ toạ độ 168×165 như dang.ts. Chữ T = bên trái người xem, P = bên phải. Bàn tay khai theo người lúc ĐỨNG THẲNG, tự đi theo thân khi thân nghiêng, nhún.
 */
export type TenMat = 'nghi' | 'to' | 'lim' | 'cui' | 'nham' | 'cuoi' | 'vui' | 'ngac' | 'thuong' | 'quyet' | 'nheo' | 'ngo';
export type TenMieng = 'khong' | 'cuoi' | 'to' | 'o' | 'a' | 'e' | 'm' | 'lech';
export type TenNguc = 'dau' | 'hoi' | 'than' | 'dung' | 'tim' | 'song' | 'cham' | 'loi' | 'tat';
export type TenVat = 'bang' | 'but' | 'coLe' | 'denPin' | 'coc' | 'ngon';
export type TenHat = 'pixel' | 'sao' | 'tia' | 'hoi';

/** Những gì một mốc được đổi. Không nhắc tới kênh nào thì kênh đó giữ nguyên. */
export interface DoiKenh {
  /** thân: dời, nghiêng quanh chân (độ), nhún (1 = đứng thường, 0,9 = lùn xuống) */ x?: number; y?: number; r?: number; s?: number;
  /** đầu so với thân: dời, nghiêng, giãn, quay mặt (-1 trái, 1 phải) */ hx?: number; hy?: number; hr?: number; hs?: number; q?: number;
  /** mắt: hình, hướng nhìn, long lanh */ mat?: TenMat | [TenMat, TenMat]; lx?: number; ly?: number; lap?: number;
  mieng?: TenMieng; /** má hồng 0..1 */ ma?: number;
  /** bàn tay [x, y], khuỷu cong (âm = gập vào trong), xoay cổ tay (độ) */ tT?: [number, number]; tP?: [number, number]; eT?: number; eP?: number; wT?: number; wP?: number; /** xoè bàn tay 0..1 */ moT?: number; moP?: number;
  /** bàn chân [x, y, xoay] */ cT?: [number, number, number]; cP?: [number, number, number];
  /** nét viết trên bảng 0..1, luồng sáng đèn pin 0..1 */ viet?: number; den?: number;
  /** đi từ chỗ A tới chỗ B 0..1, cung bay (px ở cỡ gốc) */ di?: number; cung?: number;
}
/** Một mốc. `dai` là thời gian tới nơi (giây), `nay` độ nảy 0..0,6 (0 = êm, không vượt quá). `kieu: "deu"` = đi đều, cho việc cần tốc độ không đổi. */
export interface Moc { t: number; dai?: number; nay?: number; kieu?: 'loXo' | 'deu'; den: DoiKenh }
export interface VatDien { ten: TenVat; tay: 'T' | 'P' | 'giua'; vao: number; /** bỏ trống = giữ tới hết */ ra?: number; x?: number; y?: number; r?: number; /** vẽ đè lên bàn tay */ truoc?: boolean }
export interface HatDien { t: number; ten: TenHat; so: number; x: number; y: number; /** bay xa bao nhiêu px */ xa?: number; dai?: number }
export interface DongTac {
  ten: string; phien: 1; moTa: string; /** tổng thời gian (giây) */ dai: number;
  moc: Moc[]; /** bật khỏi đất: cao (px), dài (giây) */ nhay?: Array<{ t: number; cao: number; dai: number }>;
  /** màn hình ngực: [giây, hình] */ nguc?: Array<[number, TenNguc]>; vat?: VatDien[]; hat?: HatDien[]; /** chớp mắt ở giây nào */ chop?: number[];
  /** lặp đoạn này cho tới khi có lệnh khác */ lap?: [number, number];
  /** `nghi` = diễn xong về mặt nghỉ kiểu A; `giu` = đứng ở dáng cuối, chờ động tác khác */ ket: 'nghi' | 'giu';
  /** dáng tĩnh cho người bật giảm chuyển động */ tinh: DoiKenh; nhep?: boolean;
}
