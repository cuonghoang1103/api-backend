/**
 * NGÔN NGỮ DIỄN XUẤT CỦA CUONGMINI, bản 2 (24/12/2026). Mỗi động tác là MỘT tệp JSON trong dongTac/, không viết cứng trong component:
 * web, app điện thoại, app máy tính, video cùng đọc tệp đó. Tệp này chỉ có kiểu dữ liệu; máy chạy ở mayDien.ts, bản vẽ ở hinhDien.ts.
 *
 * Hệ toạ độ 168×165 như dang.ts. Chữ T = bên trái người xem, P = bên phải. Bàn tay khai theo người lúc ĐỨNG THẲNG, tự đi theo thân khi thân nghiêng, nhún.
 */
export type TenMat = 'nghi' | 'to' | 'lim' | 'cui' | 'nham' | 'cuoi' | 'vui' | 'ngac' | 'thuong' | 'quyet' | 'nheo' | 'ngo' | 'ngu' | 'tapTrung' | 'lo' | 'nho' | 'doi';
export type TenMieng = 'khong' | 'cuoi' | 'to' | 'o' | 'a' | 'e' | 'm' | 'lech' | 'buon' | 'mimLech';
export type TenNguc = 'dau' | 'hoi' | 'than' | 'dung' | 'tim' | 'song' | 'cham' | 'loi' | 'tat' | 'trang' | 'pin' | 'sao' | 'mua' | 'lan';
export type TenVat = 'bang' | 'but' | 'coLe' | 'denPin' | 'coc' | 'ngon' | 'bongDen' | 'sach' | 'vo' | 'taiNghe' | 'baLo' | 'quai' | 'quaiDuoi';
export type TenHat = 'pixel' | 'sao' | 'tia' | 'hoi' | /** đốm bụi dưới chân: ở lại trên đất khi người chạy tới, `xa` = quãng lùi lại */ 'bui';

/** Những gì một mốc được đổi. Không nhắc tới kênh nào thì kênh đó giữ nguyên. */
export interface DoiKenh {
  /** thân: dời, nghiêng quanh chân (độ), nhún (1 = đứng thường, 0,9 = lùn xuống) */ x?: number; y?: number; r?: number; s?: number;
  /** đầu so với thân: dời, nghiêng, giãn, quay mặt (-1 trái, 1 phải) */ hx?: number; hy?: number; hr?: number; hs?: number; q?: number;
  /** mắt: hình, hướng nhìn, long lanh */ mat?: TenMat | [TenMat, TenMat]; lx?: number; ly?: number; lap?: number;
  mieng?: TenMieng; /** má hồng 0..1 */ ma?: number; /** lông mày: hiện 0..1, nhích lên xuống (px), xoay (độ, dương = đầu trong nhướng lên). Mặt nghỉ không có lông mày */ may?: number; mayY?: number; mayR?: number;
  /** bàn tay [x, y], khuỷu cong (âm = gập vào trong), xoay cổ tay (độ) */ tT?: [number, number]; tP?: [number, number]; eT?: number; eP?: number; wT?: number; wP?: number; /** xoè bàn tay 0..1 */ moT?: number; moP?: number;
  /** bàn chân [x, y, xoay] */ cT?: [number, number, number]; cP?: [number, number, number];
  /** nét viết trên bảng, vở 0..1, luồng sáng đèn pin 0..1, trang sách đang lật 0..1 */ viet?: number; den?: number; lat?: number; /** ngồi bệt 0..1: hai bàn chân duỗi ra trước */ ngoi?: number;
  /** đi từ chỗ A tới chỗ B 0..1, cung bay (px ở cỡ gốc) */ di?: number; cung?: number;
}
/** Một mốc. `dai` là thời gian tới nơi (giây), `nay` độ nảy 0..0,6 (0 = êm, không vượt quá). `deu` = đi êm hai đầu, `thang` = tốc độ không đổi (bàn chân đang chạm đất). */
export interface Moc { t: number; dai?: number; nay?: number; kieu?: 'loXo' | 'deu' | 'thang'; den: DoiKenh }
export interface VatDien { ten: TenVat; tay: 'T' | 'P' | 'giua' | /** đi theo đầu; x, y theo khung hình */ 'dau' | /** nằm yên dưới đất, trước người */ 'san' | /** đeo sau lưng, trước ngực: đi theo thân; x, y theo khung hình */ 'lung' | 'nguc' | /** áp sát thân: trên thân, dưới đầu và tay; x, y theo khung hình */ 'vai'; vao: number; /** bỏ trống = giữ tới hết */ ra?: number; x?: number; y?: number; r?: number; /** vẽ đè lên bàn tay */ truoc?: boolean; /** đồ hai tay giữ nhưng một tay sắp rời: đồ đi theo tay còn lại, x là quãng từ tay đó */ theo?: 'T' | 'P'; /** bộ màu của đồ (ba lô: 0 xanh ngọc, 1 vàng mơ) */ mau?: number; /** đồ đeo nảy trễ sau thân theo nhịp bước: chu kỳ (giây), lúc lên cao nhất, biên độ dọc (px), xoay (độ), móc treo đung đưa (độ); `tu` = giây bắt đầu nảy */ lac?: { ck: number; pha: number; y?: number; r?: number; moc?: number; tu?: number } }
export interface HatDien { t: number; ten: TenHat; so: number; x: number; y: number; /** bay xa bao nhiêu px */ xa?: number; dai?: number }
/** Biểu cảm mặt, ghép đè lên động tác bất kỳ: mắt, miệng, má thay hẳn; đầu và hướng nhìn cộng thêm. Màn hình ngực chỉ đổi khi động tác không dùng tới. */
export interface NetMat { nhan: string; den: DoiKenh; nguc?: TenNguc; /** tiếng cảm thán hợp với nét này */ tieng?: string }
export interface DongTac {
  ten: string; phien: 1; moTa: string; /** tổng thời gian (giây) */ dai: number;
  moc: Moc[]; /** bật khỏi đất: cao (px), dài (giây) */ nhay?: Array<{ t: number; cao: number; dai: number }>;
  /** màn hình ngực: [giây, hình] */ nguc?: Array<[number, TenNguc]>; vat?: VatDien[]; hat?: HatDien[]; /** chớp mắt ở giây nào */ chop?: number[];
  /** lặp đoạn này cho tới khi có lệnh khác */ lap?: [number, number];
  /** `nghi` = diễn xong về mặt nghỉ kiểu A; `giu` = đứng ở dáng cuối, chờ động tác khác */ ket: 'nghi' | 'giu';
  /** dáng tĩnh cho người bật giảm chuyển động */ tinh: DoiKenh; nhep?: boolean;
  /** đi, chạy nghiêng người: tay phía xa luôn khuất sau thân, hai vai dồn vào giữa như nhìn ngang */ tayXa?: 'T' | 'P'; /** đi tới bao nhiêu đơn vị hình mỗi giây thì chân không trượt; nơi gọi dời cả người theo số này */ toc?: number; /** tiếng cảm thán: [giây tiếng bật ra, tên trong kho tiếng]. Chỉ kêu ở lần diễn đầu, các vòng lặp sau im; nơi gọi có bật tiếng thì mới kêu */ tieng?: Array<[number, string]>; /** nhóm để tìm trong kho */ nhom?: string; /** nhịp nhạc (giây): màn hình ngực nảy theo khi không có tiếng thật */ nhip?: number;
}
