/**
 * LỚP LỆNH của trình dựng — cửa DUY NHẤT để đổi một dự án chỉnh sửa.
 *
 * Mọi thao tác (bấm nút, kéo trên khung xem/timeline, phím tắt, và từ đợt 2: khung chat AI ra lệnh qua IPC / MCP
 * cục bộ) đều là một `Lenh` có kiểu ⇒ `apDung(duAn, lenh)` trả dự án MỚI (không sửa tại chỗ) ⇒ lịch sử undo/redo
 * (`ghiLichSu`/`hoanTac`/`lamLai`). Hàm thuần, có test (`lenh.test.ts`).
 *
 * Tham số lệnh là dữ liệu KHÔNG tin (AI hoặc renderer gửi): mọi lớp sau khi đổi đều đi qua `chuanHoaLop`, mọi số
 * bị kẹp — một lệnh sai không bao giờ làm hỏng dự án, chỉ trả `loi`.
 *
 * `MO_TA_LENH` mô tả từng lệnh bằng lời — đợt 2 sinh JSON schema/tool cho AI từ đây.
 */
import { daiDung, dungTai, TEN_DUONG_CONG, type DuongCong } from './toc';
import type { HieuUngNhip, MauToanBai } from './hieuUng';
import { chuanHoaLook, LOOK_KHONG, lookTuPreset, PRESET_LOOK, type Look } from './look';
import { apLenhLopMauDs, MAU_LOP, type LenhLopMau, type LopMau } from './mauLop';
import { noiSuy, type KhoaHinh } from './hoatHinh';
import { BA_CHIEU_MAC_DINH, type BaChieu } from './baChieu';
import { chuanHoaLamSach, LS_MAC_DINH } from './lamSachThu';
import { apPreset, chuanHoaKfAm, KENH, kfHaDoan, suaKenh, type DiemAm, type KenhId } from './mixer';
import { laTepLottie, laTepMoHinh, loiClipMoHinh, type LopLottie, type LopMoHinh } from './lopDong';
import { laMaMotion, MOI_MA_MOTION, taoMotion, type ThamSoMotion } from './motion';
import { timMauThuVien } from './thuVienMotion';
import { danLaiTheoKhung, khungSangNguon, neChong, rGocCuaDuAn } from './danKhung';
import { datClip, suaKhucClip, tachChuoiTai, tongDaiChuoi, xoaKhoang } from './chuoi';
import { doanGocMay } from './dongBo';
import { catTuDung, chenCat, chuanHoaCat, chuanHoaMulticam, datGocKhoang, doiGocDoan, nguonGoc1Tai } from './multicam';
import { catKhoi, diKhoi, doiTenKhoi, gopKhoi, tachKhoi, thanhVien, xoaKhoi } from './khoi';
import { batTatVai, datVai, ganVai } from './vai';
import { catTheoKhuc, sinhTuZoom } from './tuZoom';
import { apVeDan, khoaMoi, loiBieuThuc, thoHinhMoi, type ThuocTinhBt } from './lenhHinh';
import { apLenhAmTuDong, MO_TA_LENH_AM_TU_DONG, type LenhAmTuDong } from './lenhAmTuDong';
import { apLenhMatNa, MO_TA_LENH_MAT_NA, type LenhMatNa } from './lenhMatNa';
import { apLenhHinhAi, MO_TA_LENH_HINH_AI, type LenhHinhAi } from './hinhAi';
import { apChayNguoc, apDongBang, apTocDo, thayTocClip, type LenhChayNguoc, type LenhDongBang, type LenhTocDo } from './lenhToc';
import { apDatNhoe, apHieuUngTai, apVelocity, laChoTachNhip, MO_TA_LENH_CREATOR, type LenhCreator } from './creator';
import {
  chuanHoaAmPhu, chuanHoaChuyen, chuanHoaDuAn, chuanHoaLop, chuanHoaTiengThay, chuanHoaVideoPhu, laNguonClip, NHAN_DAN,
  type AmPhu, type VideoPhu, type DuAn, type KhungXuat, type CachVua, type KieuHinh, type KieuPhuDe, type Lop, type RanhAm, type ChatLuong,
  type ChuyenCanh, type ChuyenDong,
} from './duAn';

type PhanLop = Partial<Omit<Lop, 'loai' | 'id'>> & Record<string, unknown>;

export type Lenh =
  // Lớp phủ
  | { loai: 'themChu'; noiDung?: string; batDau: number; ketThuc?: number; kieu?: PhanLop }
  | { loai: 'themAnh'; tep: string; tiLe: number; batDau: number; ketThuc?: number; kieu?: PhanLop; khoId?: string }
  | { loai: 'themHinh'; kieu: KieuHinh; batDau: number; ketThuc?: number; thuocTinh?: PhanLop; tu?: [number, number]; den?: [number, number]; diemKhung?: Array<[number, number]> }
  | { loai: 'themNhan'; kyTu: string; batDau: number; ketThuc?: number; kieu?: PhanLop }
  | { loai: 'themChu3d'; noiDung?: string; batDau: number; ketThuc?: number; kieu?: PhanLop; baChieu?: Partial<BaChieu> }
  | { loai: 'themLottie'; tep: string; tiLe: number; dai?: number; batDau: number; ketThuc?: number; kieu?: PhanLop; khoId?: string; lottie?: Partial<LopLottie> }
  | { loai: 'themMoHinh3d'; tep: string; batDau: number; ketThuc?: number; kieu?: PhanLop; khoId?: string; moHinh?: Partial<LopMoHinh>; baChieu?: Partial<BaChieu> }
  | ({ loai: 'themMotion'; tiLe?: number; rGoc?: number } & ThamSoMotion)
  | { loai: 'suaLop'; id: string; thayDoi: PhanLop }
  | { loai: 'datKhoa'; id: string; t: number; thayDoi?: Partial<Omit<KhoaHinh, 't'>> }
  | { loai: 'xoaKhoa'; id: string; t?: number }
  | { loai: 'veDanHinh'; id: string; batDau?: number; dai?: number; em?: KhoaHinh['em']; xoaDan?: { batDau?: number; dai?: number } | null; bo?: boolean }
  | { loai: 'datBieuThuc'; id: string; thuocTinh: ThuocTinhBt; bieuThuc: string | null }
  | { loai: 'xoaLop'; id: string }
  | { loai: 'nhanBanLop'; id: string; lech?: number }
  | { loai: 'doiThuTuLop'; id: string; huong: 'len' | 'xuong' | 'tren-cung' | 'duoi-cung' }
  // Thời gian / rãnh video chính (mọi mốc là giây DỰNG trên timeline)
  | { loai: 'catDauCuoi'; dau?: number; cuoi?: number | null }
  | { loai: 'catBoDoan'; a: number; b: number }
  | { loai: 'tachXoa'; t: number; phia: 'truoc' | 'sau' }
  | { loai: 'catTai'; t: number }
  | { loai: 'xoaClip'; id: string }
  | { loai: 'suaClip'; id: string; a?: number; b?: number; amLuong?: number; tat?: boolean; amNguon?: 'goc' | 'giong' | 'nhac'; toc?: number; duongCong?: DuongCong; chuyen?: ChuyenCanh | null; chuyenDong?: ChuyenDong | null; xoaPhong?: 'mo' | 'den' | 'trang' | 'xanh' | null; theo?: Array<[number, number, number]> | null; onDinh?: boolean; noiSuy?: boolean }
  | { loai: 'chuyenCanhTatCa'; kieu: string | null; dai?: number }
  | LenhTocDo
  // K2 — hiệu ứng creator (shared/creator.ts): velocityNhip · hieuUngTai · datNhoe
  | LenhCreator
  | LenhDongBang
  | LenhChayNguoc
  | { loai: 'datMau'; thayDoi: Partial<MauToanBai> }
  | { loai: 'datHieuUngNhip'; thayDoi: Partial<HieuUngNhip> }
  | { loai: 'apLook'; preset: string | null; cuongDo?: number; clip?: string }
  | LenhLopMau
  | { loai: 'datLook'; thayDoi: Partial<Look>; clip?: string }
  | { loai: 'doiThuTuClip'; id: string; viTri: number }
  | { loai: 'chenDoan'; nguon?: string; a: number; b: number; t?: number; cheDo?: 'chen' | 'ghiDe' }
  | { loai: 'chenDoanCon'; id: string; t?: number; cheDo?: 'chen' | 'ghiDe' }
  | { loai: 'datLaiCat' }
  // Mốc đánh dấu (M) — đợt 2: beat/downbeat từ bắt nhịp nhạc cũng là mốc
  | { loai: 'themDanhDau'; t: number; ten?: string; kieu?: 'tay' | 'beat' | 'downbeat' }
  | { loai: 'xoaDanhDau'; t: number; saiSo?: number }
  | { loai: 'datMocNhip'; beat: number[]; downbeat?: number[] }
  | { loai: 'catTheoNhip'; moiN?: number; saoToiThieu?: number; den?: number; tatTieng?: boolean }
  // Đoạn con (màn xem nguồn): chọn khúc hay trong clip dài
  | { loai: 'themDoanCon'; a: number; b: number; ten?: string; sao?: number }
  | { loai: 'suaDoanCon'; id: string; ten?: string; sao?: number }
  | { loai: 'xoaDoanCon'; id: string }
  | { loai: 'dungDoanCon'; id: string }
  | { loai: 'datMocNguon'; t: number; bat?: boolean }
  // Âm thanh phụ từ kho (nhạc nền, hiệu ứng âm thanh)
  | { loai: 'themAmPhu'; khoId: string; tep: string; ten?: string; kieu?: 'nhac' | 'sfx'; batDau: number; ketThuc?: number; thoiLuongTep: number; lufs?: number | null; lapLai?: boolean; amLuong?: number }
  | { loai: 'suaAmPhu'; id: string; thayDoi: Partial<Omit<AmPhu, 'id' | 'khoId' | 'tep'>> }
  | { loai: 'xoaAmPhu'; id: string }
  | { loai: 'themVideoPhu'; nguon: string; a: number; b: number; batDau?: number; vua?: 'phu' | 'khung'; x?: number; y?: number; rong?: number; bo?: number; amLuong?: number; ten?: string; khoaMau?: { mau?: string; nguong?: number; mem?: number } | null; khoId?: string; hinh?: 'tron'; vien?: { mau?: string; day?: number } | null }
  | { loai: 'suaVideoPhu'; id: string; thayDoi: Partial<Omit<VideoPhu, 'id'>> }
  | { loai: 'xoaVideoPhu'; id: string }
  | { loai: 'dongBoTieng'; nguon: string; muc: string | null; lech?: number; toc?: number }
  | { loai: 'themGocMay'; nguon: string; muc: string; lech: number; toc?: number; vua?: 'phu' | 'khung'; thoiLuongMuc?: number }
  // Multicam (J1, shared/multicam.ts)
  | { loai: 'taoMulticam'; goc: Array<{ nguon: string; lech?: number; toc?: number; tinCay?: number; dai?: number }>; tieng?: { muc: string; lech?: number; toc?: number } | null; giuCat?: boolean }
  | { loai: 'chuyenGoc'; t: number; goc: number; den?: number; caDoan?: boolean }
  | { loai: 'datCatMulticam'; cat?: Array<{ t: number; goc: number }>; catDung?: Array<{ t: number; goc: number }>; them?: boolean }
  | { loai: 'xoaMulticam' }
  | { loai: 'datVuaGocMulticam'; vua: 'cat-phu' | 'giong-goc-1' }
  // Khối (compound clip) + vai (roles) — J2, shared/khoi.ts + shared/vai.ts
  | { loai: 'gopKhoi'; ids?: string[]; tu?: number; den?: number; cat?: boolean; ten?: string; trong?: string; vao?: string }
  | { loai: 'tachKhoi'; id: string }
  | { loai: 'suaKhoi'; id: string; batDau?: number; dt?: number; ten?: string }
  | { loai: 'catKhoi'; id: string; t: number }
  | { loai: 'xoaKhoi'; id: string }
  | { loai: 'ganVai'; ids: string[]; vai: string | null }
  | { loai: 'batTatVai'; vai: string; bat?: boolean; thuGon?: boolean }
  | { loai: 'datVai'; them?: { ten: string; mau?: number }; doiTen?: { id: string; ten: string }; xoa?: string; macDinh?: Record<string, string | null> }
  // Tự zoom theo con trỏ (I6b, shared/tuZoom.ts)
  | { loai: 'tuZoomTheoConTro'; mau: Array<[number, number, number]>; mucDo?: number; toiDa?: number; clip?: string }
  | { loai: 'xoaTuZoom'; clip?: string }
  // Âm thanh, phụ đề, khung, xuất
  | { loai: 'datAmThanh'; ranh?: RanhAm; amLuong?: number; khuNhieu?: boolean; giamNhacKhiNoi?: boolean; chuanHoa?: boolean; lamRoGiong?: boolean; lamSach?: Record<string, unknown> | null }
  | { loai: 'datKenhAm'; kenh: KenhId | 'master'; thayDoi?: Record<string, unknown> }
  | { loai: 'apPresetKenh'; kenh: KenhId; preset: string | null }
  | { loai: 'datKeyframeAm'; id?: string; kenh?: KenhId; diem?: Array<[number, number]> | null; ha?: { tu: number; den: number; db: number; mem?: number } }
  // K5 — âm thanh tự động (shared/lenhAmTuDong.ts): sfxTuDong · duckingNhac · datNhacNen
  | LenhAmTuDong
  | { loai: 'catKhoangLang'; khoang: Array<{ nguon: string; a: number; b: number }>; dem?: number }
  | { loai: 'datPhuDe'; thayDoi: Partial<KieuPhuDe> }
  | { loai: 'datKhung'; khung?: KhungXuat; cachVua?: CachVua; reX?: number; reY?: number; danLai?: boolean }
  | { loai: 'datXuat'; chatLuong?: ChatLuong; kemPhuDeMem?: boolean }
  | { loai: 'datLienKet'; bat: boolean }
  | { loai: 'datAnhBia'; bat?: boolean; t?: number }
  // L4b — quay về một phiên bản theo lượt AI (shared/phienBan.ts): THAY cả dự án, một bước ⌘Z; chỉ người dùng bấm.
  | { loai: 'quayVePhienBan'; duAn: unknown; id?: string }
  // Mặt nạ trên clip / video phủ (J3, shared/lenhMatNa.ts)
  | LenhMatNa
  // K3 — AI hình ảnh (shared/hinhAi.ts): datNet (làm nét / khử nhiễu / siêu nét) · datVetBam (vệt bám kèm cỡ + xoay)
  | LenhHinhAi;

export type LoaiLenh = Lenh['loai'];

export const MO_TA_LENH: Record<LoaiLenh, string> = {
  themChu: 'Chèn chữ (noiDung) hiện từ batDau tới ketThuc (giây DỰNG); MỌI thuộc tính kiểu nằm TRONG kieu: font, co (px khi cạnh ngắn của khung = 1080), mau #rrggbb, dam, nghieng, canh, vien{bat,mau,day}, nen{bat,mau,doMo,bo}, bong, x/y (tâm, 0..1; giữa màn hình = 0.5/0.5), doMo. Vd {loai:"themChu", noiDung:"Docker", batDau:5, ketThuc:8, kieu:{mau:"#ffe14d", x:0.5, y:0.5, co:96}}.',
  themAnh: 'Chèn ảnh/logo đã có trong thư mục tài nguyên (tep = tên do app đặt), tiLe = rộng/cao ảnh; kieu: x, y, rong (0..1 bề rộng khung), doMo, bo.',
  themHinh: 'Chèn LỚP HÌNH: kieu = chu-nhat (khối màu bo góc `bo`) | khung (chỉ viền) | tron (elip) | da-giac | sao | duong (đường thẳng / mũi tên) | tu-do (đường tự do) | gach | mui-ten (mũi tên khối). Đường / mũi tên: tu [x, y] + den [x, y] (toạ độ khung 0..1); tự do: diemKhung [[x, y], …]. thuocTinh: mau (tô) + doMoNen (độ đục tô), mauVien + day (nét, px ở cạnh ngắn 1080), netDut (độ dài gạch, 0 = liền), bo, rong, cao, x, y, xoay, doMo; duong/tu-do: muiDau (mũi tên ở điểm cuối), muiDuoi (ở điểm đầu); tu-do: cong (mượt), kin (khép kín); da-giac/sao: soCanh 3..24, sao: trong 0.1..0.95; veDan {tu, den} 0..1 = chỉ hiện một phần nét. Vd mũi tên: {loai:"themHinh", kieu:"duong", batDau:3, ketThuc:7, tu:[0.6,0.5], den:[0.88,0.15], thuocTinh:{mauVien:"#ffd400", day:10, muiDau:true}}.',
  themNhan: 'Chèn nhãn dán emoji (kyTu), kieu: co, x, y, xoay.',
  themChu3d: 'Chèn CHỮ 3D THẬT (khối đùn three.js, có ánh sáng — xuất ra video được): noiDung, batDau/ketThuc (giây dựng), kieu như themChu (font, co, mau #rrggbb, x, y…), baChieu {day 0.02..1 (độ dày), chatLieu kim-loai | bong | nhua | neon, dong khong | xoay | lac | bay-vao | lat | troi (chuyển động), tocDo 0.1..5, nghiengX/nghiengY −80..80 (độ, nghiêng cố định), mauCanh #rrggbb (màu mặt bên), hdri (ánh sáng môi trường 360°: đường dẫn tep của mục kho loại hdri — doc_kho {loai:"hdri"}; hoặc dùng công cụ dat_hdri), hdriSang 0.1..3, hdriXoay −180..180 (độ)}. Mặc định: kim loại, lắc qua lại. Hợp cho tiêu đề, logo chữ; chữ dài nên để co ≤ 120.',
  themLottie: 'Chèn lớp HOẠT HÌNH LOTTIE từ tệp .json đã có trong thư mục tài nguyên (tep = tên do app đặt, đuôi .json — thường lấy qua công cụ them_tu_kho với mục kho loại lottie, không tự đặt tên): tiLe = rộng/cao khung Lottie, dai = độ dài một vòng (giây), batDau/ketThuc (giây dựng), kieu: x, y (tâm 0..1), rong (0..1 bề rộng khung), doMo, xoay, bo; lottie {tocDo 0.1..5, lap true|false (false = chạy một lần rồi đứng ở khung cuối)}. Xem trước và bản xuất vẽ đúng cùng khung theo giây. Sửa tiếp bằng suaLop {lottie: {tocDo, lap}}.',
  themMoHinh3d: 'Chèn lớp MÔ HÌNH 3D glTF từ tệp .glb đã có trong thư mục tài nguyên (tep đuôi .glb — thường lấy qua them_tu_kho với mục kho loại mo-hinh-3d): batDau/ketThuc (giây dựng), kieu: x, y, rong (0..1 — cạnh ô vuông chứa mô hình so với bề rộng khung), doMo, xoay; baChieu {dong khong | xoay | lac | bay-vao | lat | troi (mặc định xoay), tocDo 0.1..5, nghiengX/nghiengY −80..80 (độ)} = xoay / lắc theo thời gian, ánh sáng như chữ 3D; moHinh {coHoatHinh true = chạy hoạt hoạ glTF của tệp theo giây, clip = TÊN clip (vd "Run") hoặc chỉ số 0.. (bỏ trống = clip đầu có độ dài; danh sách ở moHinh.dsClip của lớp), tocDo 0..5, lap, dai (giây của clip — app tự điền theo clip)}. Sửa tiếp bằng suaLop {baChieu: {…}, moHinh: {…}}.',
  themMotion: 'Chèn một MẪU MOTION dựng sẵn (nhóm lớp chữ + hình có sẵn chuyển động, một lần hoàn tác): mau lower-third (bảng tên góc dưới; chu [tên, chức danh]) | intro (tiêu đề hiện từng từ; chu [tiêu đề, dòng phụ]; baChieu true = tiêu đề 3D bay vào) | outro (chu [lời chào, chữ trên nút, dòng cuối]) | dem-so (số chạy từ tu tới den, truoc/sau = ký hiệu trước/sau số như "+", "%", " ₫"; chu [nhãn dưới số]) | gach-dau-dong (chu = các ý, hiện dần từng dòng, tối đa 8). batDau (giây dựng), ketThuc tuỳ chọn, mau1 = màu nhấn, mau2 = màu nền/tấm lót (#rrggbb). THƯ VIỆN CREATOR (24 mẫu, tự lấy màu + font brand qua brand {font:{tieuDe,noiDung}, mau:{chinh,phu,nhan,chu,nen}, ten}, tự vừa vùng an toàn 16:9 và 9:16): tiêu đề td-dap-tu | td-gach-chan | td-khung-ve | td-3d-kim-loai | td-3d-neon | td-3d-dat-set (chu [tiêu đề, dòng phụ]; td-khung-ve chu [nhãn tập, tiêu đề]); lower third lt-kinh-mo | lt-vach-doc | lt-hai-tang | lt-avatar (chu [tên, chức danh]); kêu gọi kg-dang-ky (chu [chữ nút, chữ sau khi bấm]) | kg-theo-doi | kg-chuong; hashtag ht-chip (chu = các #tag) | ht-chu-de-go (chu [nhãn, chủ đề]) | ht-bang-nghieng; callout co-khoanh | co-mui-ten | co-khung-dut | co-tieu-diem (diem [x, y] = chỗ cần chỉ, toạ độ khung 0..1; chu [nhãn]); dn-3-2-1 (tu = số bắt đầu; chu [chữ cuối]) | dn-tien-do (den = phần trăm đích; chu [nhãn bước]); outro ot-cam-on (chu [lời cảm ơn, ô 1, ô 2]) | ot-hen-gap (chu [lời chào, trang web]). Sau khi chèn, từng lớp sửa tiếp bằng suaLop.',
  suaLop: 'Sửa thuộc tính một lớp theo id (mọi trường của lớp trừ loai/id; batDau/ketThuc để dời thời gian). Thêm: hoatHinh {vao, ra, daiVao, daiRa} (kieu: khong|mo|phong|thu|truot-len|truot-xuong|truot-trai|truot-phai|nhoe|nay|xoay; null = bỏ); sauNguoi true = nằm sau người trong video; matNa {hinh tron|chu-nhat|ngang|doc, mem 0..1 (mềm viền), dao (giữ phần ngoài), co 0.1..2} (null = bỏ); hoaTron screen|add|lighten|color-dodge|overlay|soft-light|multiply|darken|difference (hoà trộn với video; null = thường). Lớp chữ: chuDong {kieu tung-tu|karaoke|go-chu|nay-tu, tu [giây từ đầu lớp của từng từ, rỗng = rải đều], daiTu, mauTu [#màu xoay vòng], nhoe} (null = bỏ), phatSang 0..1, khoi3d 0..1 (chữ khối), phoiCanh −1..1 (nghiêng 3D); font có thể là font kho (Playfair Display, Lora, Anton, Oswald, Montserrat…); baChieu {day, chatLieu kim-loai|bong|nhua|neon, dong khong|xoay|lac|bay-vao|lat|troi, tocDo, nghiengX, nghiengY, mauCanh, hdri (đường dẫn kho .hdr — ánh sáng/phản chiếu môi trường HDRI; null = môi trường mặc định), hdriSang 0.1..3, hdriXoay −180..180} = chữ 3D thật (null = về chữ phẳng); demSo {tu, den, thapPhan 0..3, truoc, sau, dai (giây chạy, 0 = 80 % lớp), nhom} = số chạy từ tu tới den (null = bỏ); neo trai | phai = x là mép chữ thay vì tâm (null = tâm). Lớp ảnh: baChieu như trên = logo 3D đùn khối từ viền PNG / hình SVG; thiSai {kieu zoom|lia-ngang|lia-doc|vong|lac, manh 0..1, tocDo} = parallax 2.5D (cần bản đồ chiều sâu — tạo bằng nút "Tạo chiều sâu" ở bảng thuộc tính ảnh; null = tắt). Lớp Lottie (tep .json): lottie {tocDo 0.1..5, lap}. Lớp mô hình 3D (tep .glb): baChieu {dong, tocDo, nghiengX, nghiengY} = xoay / lắc, moHinh {coHoatHinh, clip (tên hoặc chỉ số clip trong moHinh.dsClip; null = clip mặc định), tocDo 0..5, lap} = hoạt hoạ glTF.',
  datKhoa: 'Đặt / sửa khung hoá (keyframe) của lớp tại giây dựng t: x, y (0..1), tiLe (phóng, 1 = gốc), xoay (độ), doMo, em (tuyen|vao|ra|vao-ra|nay|giu = đường cong tới khoá sau); lớp hình thêm rong, cao, day, doMoNen, veTu, veDen (vẽ dần 0..1). Mỗi trường khung hoá riêng; khoá mới lấy giá trị đang hiện ở t rồi đè trường được truyền.',
  veDanHinh: 'VẼ DẦN (trim path) cho lớp hình — nét hiện dần như đang vẽ (mũi tên chỉ vào nút, khoanh tròn đáp án): id, batDau (giây DỰNG bắt đầu vẽ, mặc định đầu lớp), dai (giây vẽ xong, mặc định 0.6), em (đường cong, mặc định vao-ra); xoaDan {batDau, dai} = rút nét đi lúc cuối; bo true = bỏ vẽ dần. Vd {loai:"veDanHinh", id:"l3", batDau:3, dai:0.6}.',
  datBieuThuc: 'BIỂU THỨC cho một thuộc tính số của lớp (kiểu After Effects, KHÔNG phải JS): thuocTinh x | y | xoay | doMo | tiLe | rong | cao | day | doMoNen | veTu | veDen; bieuThuc dùng + − * / % ^, ngoặc, time (giây dựng), t (giây từ đầu lớp), value (giá trị sau khung hoá), PI, sin cos tan abs min max clamp(v,a,b) floor ceil round sqrt pow linear(x,x0,x1,y0,y1) ease(…), wiggle(tanSo, bienDo) (rung ngẫu nhiên tất định, vd x: "wiggle(2, 0.01)"), loop(chuKy) (lặp chuyển động khung hoá), lop("id").x (thuộc tính lớp khác: x y xoay doMo tiLe rong cao day doMoNen veTu veDen batDau ketThuc). Đơn vị: x/y/rong/cao theo khung 0..1, xoay độ, doMo 0..1. bieuThuc null = bỏ. Vd {loai:"datBieuThuc", id:"l2", thuocTinh:"xoay", bieuThuc:"sin(time*3)*10"}.',
  xoaKhoa: 'Xoá khung hoá của lớp tại giây dựng t (bỏ t = xoá mọi khoá).',
  xoaLop: 'Xoá lớp theo id.',
  nhanBanLop: 'Nhân bản lớp; lech = dời bản sao (giây), mặc định ngay sau bản gốc.',
  doiThuTuLop: 'Đưa lớp lên/xuống một bậc hoặc lên trên cùng/xuống dưới cùng (thứ tự vẽ).',
  catDauCuoi: 'Bỏ phần trước giây dựng dau và/hoặc phần sau giây dựng cuoi (null = giữ tới hết); phần sau dồn lên.',
  catBoDoan: 'Xoá khoảng [a, b] (giây dựng) khỏi bản dựng; mọi thứ phía sau dồn lên (ripple).',
  tachXoa: 'Tách tại t rồi xoá phần trước hoặc phần sau.',
  catTai: 'Tách clip ở giây dựng t thành hai clip (phím S / ⌘B).',
  xoaClip: 'Xoá một clip khỏi rãnh video chính theo id; phần sau dồn lên.',
  suaClip: 'Sửa clip theo id: a/b = khúc dùng trong nguồn (giây nguồn, kéo mép — phần sau dồn theo), amLuong 0..2, tat, amNguon goc | giong | nhac (cần tách giọng/nhạc trước), toc 0,1–8 (tốc độ), duongCong deu | tang | giam | montage | hero | bullet | nhay-vao | nhay-ra (speed ramp), chuyen {kieu, dai} = chuyển cảnh VÀO clip (kieu: whip-trai, whip-phai, whip-len, whip-xuong, zoom, blur, spin, glitch, flash, den, mo hoặc xfade:<tên xfade ffmpeg>; null = cắt thẳng), chuyenDong zoom-vao | zoom-ra | lia-trai | lia-phai | lia-len | lia-xuong (Ken Burns; null = tắt), xoaPhong mo | den | trang | xanh (xoá phông sau người, null = tắt), theo [[giây nguồn, cx, cy]…] vệt reframe (thường do công cụ "Tự reframe theo người" đặt; null = bỏ), onDinh true = chống rung (deshake) khi xuất, noiSuy true = slow-mo mượt (nội suy khung, dùng khi toc < 1). Đổi tốc độ làm clip dài/ngắn lại, phần sau dồn theo.',
  chuyenCanhTatCa: 'Đặt cùng một chuyển cảnh cho MỌI chỗ nối giữa các clip (kieu null = bỏ hết), dai giây (mặc định 0,5). Chỗ tách theo nhịp của velocity (liền nguồn) được bỏ qua.',
  datMau: 'Màu toàn bài: lut (đường dẫn .cube trong kho, null = bỏ), lutTen, lutManh 0..1, sang/tuongPhan/baoHoa/nhietDo −1..1, hat (hạt phim) 0..1, toiVien 0..1, lopPhu {tep, ten, cheDo normal|screen|overlay|softlight|multiply|addition|lighten|darken, doMo} hoặc null; banhXe {toi, trung, sang: [r,g,b] −1..1} (bánh xe màu: vd vùng tối ngả lam [−0.2,0,0.3], vùng sáng ấm [0.2,0.05,−0.2]); duongCong [[vào, ra]…] 0..1 (curves kênh tổng, vd chữ S [[0,0],[0.25,0.18],[0.75,0.84],[1,1]]); hsl {do|vang|xanh-la|lam|xanh-duong|tim: {sac −180..180, bao −1..1, sang −1..1}}; lamMin 0..1 (làm mịn da).',
  datHieuUngNhip: 'Hiệu ứng trên mốc nhịp: theo beat | downbeat; punch (zoom giật), rung, chop (chớp sáng), rgb (tách màu) — mỗi cái 0..1, 0 = tắt; nhoe 0..1 = motion blur (trộn khung), nhoeTatCa true = nhoè cả bài. Cần có mốc nhịp (Bắt nhịp nhạc nền trước).',
  apLook: `LOOK điện ảnh 1 chạm (LUT + hạt phim + halation/bloom + tối viền + quang sai + khung đen): preset ${Object.keys(PRESET_LOOK).join(' | ')} (null hoặc "khong" = bỏ look), cuongDo 0..1 (mặc định 1). clip = id clip ⇒ chỉ clip đó (ghi đè look dự án; preset null ⇒ clip về theo look dự án, "khong" ⇒ clip cố ý không look); thiếu clip ⇒ cả dự án. Sau khi áp vẫn chỉnh từng thông số bằng datLook.`,
  lopMau: `CHỈNH MÀU NHIỀU LỚP (node nối tiếp kiểu DaVinci; lớp của clip áp trước rồi tới lớp của dự án, trước look). hanhDong them | sua | xoa | thuTu | xoaHet; clip = id clip (thiếu = cả dự án); id = id lớp. them: mau ${Object.keys(MAU_LOP).join(' | ')} (sang-mat = elip sáng mặt người, ha-nen = tối nền ngoài elip) và/hoặc lop {...}; sua: thayDoi {...}; thuTu: viTri (0 = đầu). Thông số lớp: ten, bat, manh 0..1, lift/gamma/gain/offset [r,g,b,tổng] mỗi số −1..1 (gamma +0,2 ≈ sáng vùng giữa), phoiSang −3..3 stop, tuongPhan −1..1, cong {tong|r|g|b: [[vào,ra]…] 0..1}, sacBao [[sắc 0..1, hệ số 0..2]…], hsl {do|vang|xanh-la|lam|xanh-duong|tim: {sac −180..180, bao −1..1, sang −1..1}}, baoHoa/nhietDo/tint −1..1, lut {tep: đường dẫn .cube kho, manh}, khop {kL,cL,ka,ca,kb,cb} (Lab, do khop_mau tính), matNa {hinh elip|chu-nhat, cx, cy (0..1 khung ra), rx, ry, xoay độ, mem 0..1 (feather), dao true = ngoài hình} hoặc null.`,
  datLook: 'Chỉnh từng thông số look (của dự án, hoặc của clip nếu có clip = id; clip chưa có look riêng thì bắt đầu từ look dự án): lut (đường dẫn .cube trong kho, null = bỏ), lutTen, lutManh 0..1, hat 0..1 (hạt phim), hatCo 1..4 (cỡ hạt px ở 1080p), quang 0..1 (halation đỏ–cam quanh vùng sáng), bloom 0..1 (quầng sáng trung tính), toiVien 0..1, vienMau 0..1 (quang sai màu ở mép), khungDen "" | "2.39" | "2" | "1.85" (khung đen điện ảnh).',
  doiThuTuClip: 'Chuyển clip tới vị trí viTri (0 = đầu chuỗi) trên rãnh video chính.',
  chenDoan: 'Đặt khúc [a, b] (giây nguồn) của nguồn (\'\' = video chính, hoặc mã mục thư viện khác) vào timeline tại giây dựng t (mặc định cuối): cheDo chen (dồn phần sau) | ghiDe (thay đúng đoạn đó).',
  chenDoanCon: 'Như chenDoan nhưng lấy khúc từ đoạn con đã lưu (id).',
  datLaiCat: 'Rãnh video chính trở lại một clip cả video chính (lớp phủ giữ nguyên).',
  themDanhDau: 'Đặt mốc đánh dấu tại t (giây dựng), có thể kèm tên; kieu beat/downbeat dành cho bắt nhịp nhạc.',
  datMocNhip: 'Thay mọi mốc nhịp (beat/downbeat) bằng danh sách mới (giây dựng) — thường lấy từ bắt nhịp nhạc nền; mốc tay giữ nguyên.',
  catTheoNhip: 'Tự dựng theo nhịp: rải các đoạn con (sao ≥ saoToiThieu, mặc định 1; nhiều sao trước) lên mỗi moiN beat (mặc định 4, bắt đầu từ phách mạnh đầu tiên) tới giây dựng den (mặc định hết nhạc nền); thay rãnh video chính; tatTieng = tắt tiếng video.',
  xoaDanhDau: 'Xoá mốc gần t nhất trong phạm vi saiSo giây (mặc định 0,25).',
  themDoanCon: 'Lưu đoạn con [a, b] (giây nguồn) — khúc hay trong clip dài, có tên và sao 0..5.',
  suaDoanCon: 'Đổi tên / số sao của đoạn con theo id.',
  xoaDoanCon: 'Xoá đoạn con theo id (không đụng tới phần cắt của bản dựng).',
  dungDoanCon: 'Rãnh video chính chỉ còn đúng đoạn con này.',
  datMocNguon: 'Đặt (bat=true, mặc định) hoặc bỏ mốc tại giây nguồn t của video chính — mốc của màn xem nguồn.',
  themAmPhu: 'Thêm nhạc nền (kieu nhac) hoặc hiệu ứng âm thanh (kieu sfx) từ kho CT Studio: khoId + tep (đường dẫn trong kho, lấy từ danh sách kho), thoiLuongTep, lufs (doLonLUFS của mục kho), batDau/ketThuc (giây dựng), lapLai, amLuong 0..2 (sau khi đã chuẩn hoá −16 LUFS; nhạc nền nên ~0,3 để không lấn giọng).',
  suaAmPhu: 'Sửa âm thanh phụ theo id: batDau, ketThuc, a (bắt đầu từ giây này của tệp), amLuong, lapLai, moVao/moRa (giây làm to dần/nhỏ dần).',
  xoaAmPhu: 'Xoá âm thanh phụ theo id.',
  themVideoPhu: 'Chèn VIDEO PHỦ (B-roll / PiP / phông xanh) lên trên rãnh chính: khúc [a, b] (giây nguồn) của nguon (\'\' = video chính, hoặc mã mục thư viện) từ giây dựng batDau. vua phu (phủ kín khung — B-roll, mặc định) | khung (khung nhỏ giữ tỉ lệ — PiP; rong 0..1, x/y tâm 0..1, bo góc px; hinh "tron" = khung TRÒN kiểu camera bản quay, vien {mau, day px} = viền). Tiếng mặc định tắt (amLuong 0..2) nên giọng rãnh chính vẫn nghe. khoaMau {mau #rrggbb, nguong 0..1, mem 0..1} = tách phông xanh. Video STOCK từ kho (thành phố, thiên nhiên…) thì dùng them_tu_kho {id hoặc tim, loai: "video-stock", batDau} — app tự nhập tệp + ghi nguồn.',
  suaVideoPhu: 'Sửa video phủ theo id: a, b, batDau, vua, x, y, rong, bo, amLuong, khoaMau (null = bỏ), an, ten, hinh ("tron" | null = chữ nhật), vien ({mau, day} | null = bỏ viền).',
  xoaVideoPhu: 'Xoá video phủ theo id.',
  dongBoTieng: 'THAY TIẾNG camera bằng tiếng mic rời (sau khi đồng bộ theo sóng âm — công cụ dong_bo_nguon tính lech/toc): mọi clip của nguon (\'\' = video chính, hoặc mã mục) phát tiếng của mục muc (tệp tiếng/video thư viện) tại giây lech + toc·t (t = giây nguồn), tiếng camera tắt; cắt/xoá/đổi tốc độ clip sau đó vẫn khớp. muc null = trả lại tiếng camera.',
  themGocMay: 'Thêm GÓC MÁY thứ hai đã khớp giờ: với mỗi clip (tốc độ 1) của nguon trên rãnh chính, chèn video phủ của mục muc đúng giờ t_muc = lech + toc·t (lech/toc từ dong_bo_nguon); vua phu (đổi hẳn sang góc 2 — sau đó cắt/xoá bớt video phủ để chỉ hiện góc 2 ở đoạn muốn) | khung (PiP). Tiếng góc 2 tắt. thoiLuongMuc = độ dài video góc 2 (để không chèn phần nó chưa ghi).',
  taoMulticam: 'Tạo CLIP MULTICAM 2–4 góc máy (kiểu Final Cut/Premiere): goc[0].nguon = góc 1 = nguồn đang trên rãnh chính (\'\' = video chính), goc[1..3] = mục thư viện video góc khác kèm lech/toc đã khớp sóng âm (t_góc = lech + toc·t_góc1; công cụ multicam_tao tự khớp), tinCay, dai (giây). tieng {muc, lech, toc} = tiếng chính (mic rời hoặc tiếng một góc) cho cả bản — đổi góc không nhảy tiếng; null = tiếng camera góc 1; bỏ trống = giữ nguyên. giuCat true = giữ điểm chuyển góc cũ. Góc ≠ 1 hiện thành video phủ phủ kín khung đúng giờ (xem trước = bản xuất).',
  chuyenGoc: 'Multicam: chuyển sang góc goc (1..4) từ giây DỰNG t (tới điểm chuyển kế). den = giây dựng kết thúc ⇒ chỉ đoạn [t, den) dùng góc đó; caDoan true = đổi góc của CẢ đoạn đang chứa t.',
  datCatMulticam: 'Multicam: đặt danh sách điểm chuyển góc. catDung [{t giây DỰNG, goc 1..4}] (mỗi điểm: từ t dùng góc goc tới điểm kế; thay toàn bộ, them true = chèn thêm) — hoặc cat [{t giây NGUỒN góc 1, goc}] (thay toàn bộ, dạng lưu trong dự án). Danh sách rỗng = cả bài góc 1.',
  datVuaGocMulticam: 'Multicam: cách vừa khung của góc 2–4 khi tỉ lệ khác khung xuất. vua "cat-phu" (mặc định: cắt phủ giữa khung) | "giong-goc-1" (theo cách vừa của góc 1: cắt theo vị trí reframe / nền mờ).',
  xoaMulticam: 'Gỡ multicam (về một góc; gỡ luôn tiếng chính do multicam đặt).',
  gopKhoi: 'Gộp nhiều mục thành MỘT KHỐI (compound clip kiểu Final Cut): ids = mã mục (clip rãnh chính c…, lớp l…, video phủ vp…, âm phụ am…) và/hoặc mã khối k… (lồng khối); HOẶC tu/den (giây dựng) = gom mọi mục nằm trọn trong khoảng, cat (mặc định true) tách trước các mục cắt ngang hai mép. Clip rãnh chính trong khối phải liền nhau. ten = tên khối; trong = khối đang mở (gộp bên trong nó); vao = mã khối có sẵn để THÊM mục vào. Trả idMoi = mã khối. Nội dung không bị chép đi đâu ⇒ xem trước = bản xuất.',
  tachKhoi: 'Tách khối id: gỡ khối, các mục trả về như cũ ĐÚNG thời điểm (khối con lên một bậc).',
  suaKhoi: 'Sửa khối id: batDau (giây dựng mới) hoặc dt (dời thêm, giây) = DỜI cả khối — khối có clip rãnh chính thì cụm clip đổi chỗ trong chuỗi (chèn vào chỗ nối gần nhất), lớp/video phủ/âm thành viên đi theo; ten = đổi tên.',
  catKhoi: 'Cắt khối id tại giây dựng t (lưỡi dao): mọi thành viên cắt ngang t bị tách, phần sau t thành khối mới (idMoi).',
  xoaKhoi: 'Xoá khối id cùng mọi thành viên; clip rãnh chính bị bỏ theo kiểu ripple (phần sau dồn lên).',
  ganVai: 'Gán VAI (role) cho mục: ids = mã mục hoặc mã khối (⇒ mọi thành viên); vai = mã hoặc tên vai: thoai (Thoại) | nhac (Nhạc) | hieu-ung (Hiệu ứng) | chu (Chữ) | video (Video) | broll (B-roll) | vai riêng đã thêm; null = về vai mặc định theo loại (clip rãnh chính ⇒ Thoại — vai TIẾNG của clip, video phủ ⇒ B-roll, lớp chữ ⇒ Chữ, ảnh/hình/nhãn ⇒ Video, nhạc nền ⇒ Nhạc, hiệu ứng âm ⇒ Hiệu ứng).',
  batTatVai: 'Bật/tắt một vai: bat false = mọi mục của vai ẨN (hình) / CÂM (tiếng) ở cả xem trước lẫn bản xuất (clip rãnh chính chỉ câm, hình vẫn hiện); thuGon true/false = gom/mở các mục của vai thành một làn màu trên timeline.',
  datVai: 'Quản lý vai: them {ten, mau 0..7} = thêm vai riêng (idMoi = mã); doiTen {id, ten}; xoa = mã vai riêng (mục đang mang vai đó về mặc định); macDinh {clip|videoPhu|chu|doHoa|nhac|sfx: mã vai | null} = vai mặc định theo loại mục.',
  tuZoomTheoConTro: 'TỰ ZOOM THEO CON TRỎ (kiểu Screen Studio) cho video quay màn hình: mau = rãnh con trỏ [[giây NGUỒN, x, y]…] (x, y 0..1 theo khung video chính — công cụ tu_zoom_con_tro tự đọc từ bản quay). Con trỏ dừng / đi chậm trong một vùng ≥ 1 s ⇒ zoom vào (mucDo 1.2–3, mặc định 2), các chỗ dừng cách nhau < 2 s ⇒ giữ zoom và lia, xa hơn ⇒ zoom ra; toiDa = số lượt zoom tối đa (mặc định 30). Áp cho mọi clip của video chính (hoặc clip = id); bỏ reframe theo người của các clip đó. Chạy lại = thay kết quả cũ.',
  xoaTuZoom: 'Bỏ tự zoom theo con trỏ (của mọi clip, hoặc clip = id).',
  datAmThanh: 'Chọn rãnh âm thanh (vi = chỉ giọng Việt / video gốc, viGoc = Việt + giọng gốc, tat = không tiếng), âm lượng 0..2; khuNhieu = khử ồn tiếng clip, giamNhacKhiNoi = nhạc nền tự lùi khi có tiếng nói, chuanHoa = chuẩn hoá cả bản về −14 LUFS (chuẩn YouTube/TikTok), lamRoGiong = làm rõ tiếng nói (lọc ù, nâng dải giọng, nén, cân độ to câu). lamSach = "Làm sạch tiếng thu" (gộp đè lên cấu hình đang có; null = bỏ): {bat, khuOn, khuVang, tho, nen: "nhe"|"vua"|"manh"|false, eq: "giang-bai"|"nam"|"nu"|"mic-laptop"|false} — bật thì THAY khuNhieu + lamRoGiong ở bản xuất; đo + nghe thử bằng công cụ lam_sach_tieng.',
  datKenhAm: 'MIXER — chỉnh một dải kênh: kenh = giong (tiếng rãnh chính: video / lồng tiếng / mic rời) | nhac (mọi nhạc nền) | sfx (hiệu ứng + tiếng video phủ) | master. thayDoi (gộp đè): amLuong (cần gạt dB −60..12), tat, eq {bat, bang:[4 băng {kieu thap|dinh|cao, f Hz, g dB ±24, q}] — phần tử null = giữ nguyên}, nen {bat, nguong dBFS, tiLe, tanCong ms, nha ms, bu dB}, cong {bat, nguong dBFS, giam dB âm, tanCong, nha}, deEss {bat, manh 0..1}, chan {bat, tran dBFS}, pan (−100 trái hẳn … 0 giữa … +100 phải hẳn), solo (true ⇒ mọi kênh KHÔNG solo im, cả nghe lẫn xuất; nhiều kênh solo cùng lúc được). Thứ tự xử lý: EQ → nén → cổng ồn → de-esser → chặn đỉnh → cần gạt → pan. master: amLuong (cần gạt master dB −60..12, đứng TRƯỚC chuẩn hoá LUFS + chặn đỉnh — khi chuanHoa bật độ to cuối vẫn theo LUFS mục tiêu), chan {bat, tran} + lufs (mục tiêu khi chuanHoa bật, mặc định −14). Vd {loai:"datKenhAm", kenh:"giong", thayDoi:{nen:{bat:true, nguong:-22, tiLe:3}}}.',
  apPresetKenh: 'MIXER — áp preset cho kênh: giong-podcast ("Giọng podcast"), giong-am ("Giọng ấm") cho kenh giong; nhac-nen-diu ("Nhạc nền dịu") cho kenh nhac. preset null = đưa dải về mặc định (không xử lý). Vd {loai:"apPresetKenh", kenh:"giong", preset:"giong-podcast"}.',
  datKeyframeAm: 'Keyframe ÂM LƯỢNG (đường rubber-band) của một khối: id = id clip rãnh chính hoặc id âm thanh phụ; hoặc bỏ id và cho kenh = nhac | sfx | giong để áp cho mọi khối của kênh đó nằm trong khoảng. ha {tu, den, db, mem?} = hạ/nâng db dB từ giây DỰNG tu tới den, vào/ra mềm mem giây (mặc định 0,3) — vd hạ nhạc 12 dB trong 3 giây: {loai:"datKeyframeAm", kenh:"nhac", ha:{tu:10, den:13, db:-12}}. diem = [[giây kể từ ĐẦU khối, dB], …] thay cả đường; diem null = xoá đường. Bản xuất theo đúng đường này.',
  ...MO_TA_LENH_AM_TU_DONG,
  catKhoangLang: 'Cắt bỏ khoảng lặng: khoang = các đoạn im (giây NGUỒN, theo mã nguồn clip; lấy từ dò khoảng lặng), giữ lại dem giây (mặc định 0,15) ở mỗi đầu cho tự nhiên (dem 0 = cắt đúng mép, đoạn ≥ 0,02 s); phần sau dồn lên.',
  datPhuDe: 'Phụ đề đốt cứng vào hình: bat, nguon (vi | goc | ca-hai), font, co, mau, mauGoc, kieu (nen | vien | bong), viTri (duoi | tren), vungAnToan (true = khung dọc giữ trong vùng an toàn TikTok/Reels).',
  datKhung: 'Khung bản xuất: khung (goc | 16:9 | 9:16 | 1:1), cachVua (cat | nen-mo), reX/reY (0..1, vị trí vùng cắt). Đổi khung ⇒ mẫu motion / caption / chữ động TỰ DỰNG LẠI theo vùng an toàn mới (callout giữ đúng điểm chỉ) và tự né nhau; danLai true = chỉ dàn lại + né chồng ở khung hiện tại.',
  datXuat: 'Chất lượng xuất (720p | 1080p, tính theo cạnh ngắn) và có kèm phụ đề mềm không.',
  datLienKet: 'Liên kết rãnh chính với lớp phủ / video phủ / âm thanh phụ / mốc: bat true (mặc định, ripple — cắt/chèn/đổi tốc độ clip thì mọi thứ dồn theo, thứ trong clip đi theo nội dung) | false (tự do — chỉ rãnh chính đổi, lớp đứng yên; lớp vượt cuối bản dựng được giữ và tự hiện lại khi đủ dài).',
  datAnhBia: 'Ảnh bìa: bat, t = giây dựng của khung hình làm bìa.',
  quayVePhienBan: 'CHỈ NGƯỜI DÙNG (nút "Quay về" ở danh sách phiên bản của khung Trợ lý) — AI gọi sẽ bị từ chối. Thay cả dự án bằng một phiên bản đã lưu; một bước ⌘Z.',
  ...MO_TA_LENH_MAT_NA,
  ...MO_TA_LENH_HINH_AI,
  ...MO_TA_LENH_CREATOR,
  tocDo: 'SPEED RAMP (đường cong tốc độ kiểu CapCut/Premiere) cho clip id: preset montage | hero | bullet | jump-cut | flash-vao | flash-ra | tang | giam | nhay-vao | nhay-ra | deu (null = bỏ đường cong); HOẶC diem [[u, tốc độ]…] = đường tự chỉnh (u 0..1 = vị trí trong clip theo thứ tự phát, tốc độ 0,1..8; nội suy mượt kiểu bezier), vd chậm giữa clip [[0,1],[0.4,0.3],[0.6,0.3],[1,1]]; toc = tốc độ gốc nhân với đường cong; giuDai true = tự chỉnh toc để clip GIỮ độ dài cũ; tieng giu (giữ cao độ, mặc định) | tat-nhanh (tắt tiếng đoạn quá nhanh/chậm hoặc đổi gắt) | tat; noiSuy true = slow-mo mượt. Chữ/mốc trong clip dời theo nội dung, phần sau dồn theo.',
  dongBang: 'ĐÓNG BĂNG KHUNG (freeze frame): tách clip tại t (giây DỰNG) và chèn đoạn khung đứng dài dai giây (mặc định 1, tối đa 30); zoom true = zoom chậm vào trong lúc đứng hình; chu = chữ chú thích hiện suốt đoạn đứng; tatNhac true = tắt cả nhạc nền trong đoạn đứng (mặc định nhạc vẫn chạy, tiếng clip im). Phần sau lùi dai giây. Sửa khung đã có: {id, dai?, zoom?}.',
  chayNguoc: 'CHẠY NGƯỢC (reverse): id = cả clip, hoặc tu/den (giây DỰNG) = một đoạn (tự tách clip; nhiều clip thì đảo cả thứ tự). tieng giu (tiếng chạy ngược) | tat; bo true = trả về chạy xuôi. Thời lượng không đổi. App dựng tệp ngược nền (chia đoạn, không tràn RAM).',
};

/**
 * Trường cần đổi của lệnh sửa: `thayDoi`, hoặc — khi người/AI ghi phẳng (`{loai, id, chuDong: …}`) — mọi trường còn
 * lại trừ loai/id. Trước đây ghi phẳng bị bỏ qua mà lệnh vẫn báo xong (đo 15/12 với Trợ lý AI).
 */
function thayDoiCua(lenh: { thayDoi?: unknown }): Record<string, unknown> {
  if (typeof lenh.thayDoi === 'object' && lenh.thayDoi) return lenh.thayDoi as Record<string, unknown>;
  const { loai: _l, id: _i, thayDoi: _t, ...con } = lenh as Record<string, unknown>;
  return con;
}

export interface KetQuaLenh {
  duAn: DuAn;
  /** Mã lớp vừa tạo (lệnh thêm / nhân bản). */
  idMoi?: string;
  loi?: string;
  /** Lệnh chạy được nhưng có hệ quả người dùng nên biết (vd lớp phủ nằm trọn trong đoạn vừa cắt bị bỏ theo) — hiện toast. */
  canhBao?: string;
}

const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const THOI_LUONG_MAC_DINH = 5;

/** Mã lớp mới không trùng: `l<n>`. */
export function taoIdLop(d: DuAn): string {
  const co = new Set(d.lop.map((l) => l.id));
  let n = d.lop.length + 1;
  while (co.has(`l${n}`)) n += 1;
  return `l${n}`;
}

function themLop(d: DuAn, tho: Record<string, unknown>): KetQuaLenh {
  if (d.lop.length >= 200) return { duAn: d, loi: 'Tối đa 200 lớp trong một dự án.' };
  const id = taoIdLop(d);
  const l = chuanHoaLop({ ...tho, id }, d.lop.length);
  if (!l) return { duAn: d, loi: 'Lớp không hợp lệ.' };
  return { duAn: { ...d, lop: [...d.lop, l] }, idMoi: id };
}

const khung = (batDau: unknown, ketThuc: unknown) => {
  const a = so(batDau) ? Math.max(0, batDau) : 0;
  return { batDau: a, ketThuc: so(ketThuc) && ketThuc > a ? ketThuc : a + THOI_LUONG_MAC_DINH };
};

/** Áp một lệnh. `thoiLuong` = độ dài video CHÍNH (giây nguồn) để kẹp khúc của nó; không biết thì truyền Infinity. */
/** Lệnh mà bỏ lớp / video phủ là CHỦ Ý của người dùng — không cần cảnh báo. */
const LENH_XOA_CHU_Y = new Set<string>(['xoaLop', 'xoaVideoPhu', 'xoaKhoi', 'quayVePhienBan']);

/** Tên ngắn của lớp để báo (chữ ⇒ nội dung, còn lại ⇒ tên lớp). */
const tenLopBao = (l: Lop) => {
  const t = (l.loai === 'chu' ? l.noiDung : '') || l.ten || l.id;
  return `“${t.length > 24 ? `${t.slice(0, 23)}…` : t}”`;
};

/**
 * Áp một lệnh. Bọc `apDungGoc`: lệnh KHÔNG phải lệnh xoá lớp mà làm mất lớp phủ / video phủ (vd xoá clip, cắt đầu/cuối,
 * kéo mép — lớp nằm trọn trong đoạn bị bỏ đi theo) ⇒ trả `canhBao` nêu rõ mất gì + ⌘Z để lấy lại. Không lệnh nào
 * được làm mất lớp mà người dùng không biết (P0 21/12).
 */
export function apDung(d: DuAn, lenh: Lenh, thoiLuong = Infinity): KetQuaLenh {
  const kq = apDungGoc(d, lenh, thoiLuong);
  if (kq.loi || kq.duAn === d || LENH_XOA_CHU_Y.has(lenh.loai)) return kq;
  const conLop = new Set(kq.duAn.lop.map((l) => l.id));
  const matLop = d.lop.filter((l) => !conLop.has(l.id));
  const conVp = new Set(kq.duAn.videoPhu.map((v) => v.id));
  const matVp = d.videoPhu.filter((v) => !conVp.has(v.id));
  if (!matLop.length && !matVp.length) return kq;
  const phan = [
    matLop.length ? `${matLop.length} lớp phủ (${matLop.slice(0, 3).map(tenLopBao).join(', ')}${matLop.length > 3 ? '…' : ''})` : '',
    matVp.length ? `${matVp.length} video phủ` : '',
  ].filter(Boolean).join(' và ');
  const bao = `Đã bỏ ${phan} nằm trọn trong đoạn vừa cắt — ⌘Z để lấy lại, hoặc tắt "Liên kết lớp" để lớp đứng yên khi cắt.`;
  return { ...kq, canhBao: kq.canhBao ? `${kq.canhBao} ${bao}` : bao };
}

function apDungGoc(d: DuAn, lenh: Lenh, thoiLuong = Infinity): KetQuaLenh {
  const L = lenh as Lenh & Record<string, unknown>;
  const kep = (t: number) => Math.max(0, Math.min(t, thoiLuong));
  switch (lenh.loai) {
    case 'themChu': {
      const k = (lenh.kieu ?? {}) as Record<string, unknown>;
      const noiDung = typeof lenh.noiDung === 'string' && lenh.noiDung.trim() ? lenh.noiDung : 'Nhập chữ';
      return themLop(d, { x: 0.5, y: 0.82, ...k, loai: 'chu', noiDung, ten: noiDung.slice(0, 40), ...khung(lenh.batDau, lenh.ketThuc) });
    }
    case 'themAnh':
      return themLop(d, { x: 0.86, y: 0.14, rong: 0.16, ...(lenh.kieu ?? {}), loai: 'anh', tep: lenh.tep, tiLe: lenh.tiLe, ten: typeof lenh.kieu?.ten === 'string' && lenh.kieu.ten ? lenh.kieu.ten : 'Logo', ...(typeof lenh.khoId === 'string' ? { khoId: lenh.khoId } : {}), ...khung(lenh.batDau, lenh.ketThuc) });
    case 'themHinh':
      return themLop(d, { ...thoHinhMoi(lenh), ...khung(lenh.batDau, lenh.ketThuc) });
    case 'themChu3d': {
      const k = (lenh.kieu ?? {}) as Record<string, unknown>;
      const noiDung = typeof lenh.noiDung === 'string' && lenh.noiDung.trim() ? lenh.noiDung : 'CHỮ 3D';
      const bc = { ...BA_CHIEU_MAC_DINH, ...(typeof lenh.baChieu === 'object' && lenh.baChieu ? lenh.baChieu : {}) };
      return themLop(d, { x: 0.5, y: 0.45, co: 150, mau: '#f3c26b', bong: false, ...k, loai: 'chu', noiDung, ten: `3D · ${noiDung.slice(0, 34)}`, baChieu: bc, ...khung(lenh.batDau, lenh.ketThuc) });
    }
    case 'themLottie': {
      if (!laTepLottie(lenh.tep)) return { duAn: d, loi: 'themLottie cần tep đuôi .json trong thư mục tài nguyên (dùng them_tu_kho để lấy từ kho).' };
      const k = (lenh.kieu ?? {}) as Record<string, unknown>;
      const lt = { ...(typeof lenh.lottie === 'object' && lenh.lottie ? lenh.lottie : {}), ...(so(lenh.dai) ? { dai: lenh.dai } : {}) };
      return themLop(d, { x: 0.5, y: 0.45, rong: 0.3, ...k, loai: 'anh', tep: lenh.tep, tiLe: so(lenh.tiLe) ? lenh.tiLe : 1, lottie: lt, ten: typeof k.ten === 'string' && k.ten ? k.ten : 'Lottie', ...(typeof lenh.khoId === 'string' ? { khoId: lenh.khoId } : {}), ...khung(lenh.batDau, lenh.ketThuc) });
    }
    case 'themMoHinh3d': {
      if (!laTepMoHinh(lenh.tep)) return { duAn: d, loi: 'themMoHinh3d cần tep đuôi .glb trong thư mục tài nguyên (dùng them_tu_kho để lấy từ kho).' };
      const k = (lenh.kieu ?? {}) as Record<string, unknown>;
      const bc = { ...BA_CHIEU_MAC_DINH, dong: 'xoay', ...(typeof lenh.baChieu === 'object' && lenh.baChieu ? lenh.baChieu : {}) };
      const loiClip = typeof lenh.moHinh === 'object' && lenh.moHinh ? loiClipMoHinh(lenh.moHinh) : null;
      if (loiClip) return { duAn: d, loi: loiClip };
      return themLop(d, { x: 0.5, y: 0.5, rong: 0.3, ...k, loai: 'anh', tep: lenh.tep, tiLe: 1, bo: 0, moHinh: typeof lenh.moHinh === 'object' && lenh.moHinh ? lenh.moHinh : {}, baChieu: bc, ten: typeof k.ten === 'string' && k.ten ? k.ten : 'Mô hình 3D', ...(typeof lenh.khoId === 'string' ? { khoId: lenh.khoId } : {}), ...khung(lenh.batDau, lenh.ketThuc) });
    }
    case 'themMotion': {
      if (!laMaMotion(lenh.mau)) return { duAn: d, loi: `Không có mẫu motion "${String(lenh.mau)}" (có: ${MOI_MA_MOTION.join(', ')}).` };
      const R = so(lenh.tiLe) && lenh.tiLe > 0 ? lenh.tiLe : d.xuat.khung === '9:16' ? 9 / 16 : d.xuat.khung === '1:1' ? 1 : 16 / 9;
      // K4b — mẫu thư viện: mọi lớp mang neo dàn lại (mã mẫu + tham số + tỉ lệ) ⇒ đổi khung dựng lại, không kéo giãn.
      const tv = timMauThuVien(lenh.mau);
      const rGoc = so(lenh.rGoc) && lenh.rGoc > 0.2 && lenh.rGoc < 5 ? lenh.rGoc : rGocCuaDuAn(d);
      const diem: [number, number] | undefined = Array.isArray(lenh.diem) && so(lenh.diem[0]) && so(lenh.diem[1]) ? [lenh.diem[0], lenh.diem[1]] : undefined;
      const nhom = `m${1 + Math.max(0, ...d.lop.map((l) => Number(/^m(\d+)$/.exec(l.danLai?.nhom ?? '')?.[1] ?? 0)))}`;
      const ts = tv ? {
        ...pick(L, ['batDau', 'ketThuc', 'chu', 'mau1', 'mau2', 'tu', 'den', 'brand']),
        ...(diem ? { diem, ...(rGoc ? { diemNguon: khungSangNguon(diem, d.xuat, R, rGoc) } : {}) } : {}),
      } : undefined;
      let x = d;
      let dau: string | undefined;
      for (const [i, tho] of taoMotion(lenh, R).entries()) {
        const kq = themLop(x, tv ? { ...tho, danLai: { nhom, loai: 'mau', ma: lenh.mau, i, r: R, ...(rGoc ? { rGoc } : {}), ts } } : tho);
        if (kq.loi) return { duAn: d, loi: kq.loi };
        x = kq.duAn;
        const moi = x.lop[x.lop.length - 1];
        if (moi.danLai && moi.loai === 'chu') x = { ...x, lop: [...x.lop.slice(0, -1), { ...moi, danLai: { ...moi.danLai, nd: moi.noiDung } }] };
        dau ??= kq.idMoi;
      }
      if (!dau) return { duAn: d, loi: 'Mẫu motion không sinh ra lớp nào.' };
      // Né caption / mẫu khác đang hiện cùng lúc (mẫu mới ưu tiên thấp hơn caption + lớp tự đặt).
      return { duAn: tv ? neChong(x, R).duAn : x, idMoi: dau };
    }
    case 'themNhan': {
      const ky = typeof lenh.kyTu === 'string' && lenh.kyTu ? lenh.kyTu : NHAN_DAN[0];
      return themLop(d, { x: 0.5, y: 0.4, co: 140, ...(lenh.kieu ?? {}), loai: 'nhan', kyTu: ky, ten: `Nhãn ${ky}`, ...khung(lenh.batDau, lenh.ketThuc) });
    }
    case 'suaLop': {
      const i = d.lop.findIndex((l) => l.id === lenh.id);
      if (i < 0) return { duAn: d, loi: `Không có lớp "${String(lenh.id)}".` };
      const cu = d.lop[i];
      const thayDoi = { ...thayDoiCua(lenh) };
      delete thayDoi.loai;
      delete thayDoi.id;
      // Gộp sâu cho vien/nen (sửa một trường không xoá các trường kia).
      for (const k of ['vien', 'nen', 'hoatHinh', 'chuDong', 'matNa', 'baChieu', 'thiSai', 'demSo', 'lottie', 'moHinh', 'veDan', 'bieuThuc'] as const) {
        if (k in cu && typeof thayDoi[k] === 'object' && thayDoi[k]) thayDoi[k] = { ...(cu as unknown as Record<string, object>)[k], ...(thayDoi[k] as object) };
      }
      // Chọn clip hoạt hoạ glTF không có trong tệp ⇒ báo kèm danh sách clip (AI chọn lại), không lặng lẽ về clip đầu.
      const mhMoi = thayDoi.moHinh as { clip?: unknown } | undefined;
      if (mhMoi && typeof mhMoi === 'object' && mhMoi.clip !== undefined && mhMoi.clip !== null) {
        const loiClip = loiClipMoHinh(mhMoi);
        if (loiClip) return { duAn: d, loi: loiClip };
      }
      const l = chuanHoaLop({ ...cu, ...thayDoi, id: cu.id, loai: cu.loai }, i);
      if (!l) return { duAn: d, loi: 'Thay đổi làm lớp không hợp lệ.' };
      const lop = d.lop.slice();
      lop[i] = l;
      return { duAn: { ...d, lop } };
    }
    case 'datKhoa': {
      const i = d.lop.findIndex((l) => l.id === lenh.id);
      if (i < 0) return { duAn: d, loi: `Không có lớp "${String(lenh.id)}".` };
      if (!so(lenh.t)) return { duAn: d, loi: 'Thiếu giây t.' };
      const cu = d.lop[i];
      const r = Math.max(0, Math.min(cu.ketThuc - cu.batDau, lenh.t - cu.batDau));
      const ds = cu.khoa ? cu.khoa.slice() : [];
      const j = ds.findIndex((k) => Math.abs(k.t - r) < 1 / 60);
      const td = typeof lenh.thayDoi === 'object' && lenh.thayDoi ? (lenh.thayDoi as Record<string, unknown>) : {};
      const goc: KhoaHinh = j >= 0 ? ds[j] : khoaMoi(cu, r, td);
      const moi = { ...goc, ...td, t: goc.t };
      if (j >= 0) ds[j] = moi; else ds.push(moi);
      const l = chuanHoaLop({ ...cu, khoa: ds }, i);
      if (!l) return { duAn: d, loi: 'Khoá không hợp lệ.' };
      const lop = d.lop.slice();
      lop[i] = l;
      return { duAn: { ...d, lop } };
    }
    case 'xoaKhoa': {
      const i = d.lop.findIndex((l) => l.id === lenh.id);
      if (i < 0) return { duAn: d, loi: `Không có lớp "${String(lenh.id)}".` };
      const cu = d.lop[i];
      const ds = so(lenh.t) ? (cu.khoa ?? []).filter((k) => Math.abs(k.t - (lenh.t! - cu.batDau)) >= 1 / 60) : [];
      const l = chuanHoaLop({ ...cu, khoa: ds }, i)!;
      // Bỏ hết khoá ⇒ lớp đứng ở giá trị khoá cuối cùng đang thấy (không nhảy về chỗ cũ).
      if (!ds.length && cu.khoa?.length) { const g = noiSuy(cu, (so(lenh.t) ? lenh.t : cu.batDau) - cu.batDau); l.x = g.x; l.y = g.y; l.xoay = g.xoay; l.doMo = g.doMo; }
      const lop = d.lop.slice();
      lop[i] = l;
      return { duAn: { ...d, lop } };
    }
    case 'veDanHinh':
    case 'datBieuThuc': {
      const i = d.lop.findIndex((l) => l.id === lenh.id);
      if (i < 0) return { duAn: d, loi: `Không có lớp "${String(lenh.id)}".` };
      const cu = d.lop[i];
      let tho: Record<string, unknown>;
      if (lenh.loai === 'veDanHinh') {
        const r = apVeDan(cu, lenh);
        if (typeof r === 'string') return { duAn: d, loi: r };
        tho = { ...cu, khoa: r.khoa, veDan: r.veDan };
      } else {
        const loi = loiBieuThuc(lenh.thuocTinh, lenh.bieuThuc, d.lop);
        if (loi) return { duAn: d, loi };
        tho = { ...cu, bieuThuc: { ...(cu.bieuThuc ?? {}), [lenh.thuocTinh]: lenh.bieuThuc || undefined } };
      }
      const l = chuanHoaLop(tho, i);
      if (!l) return { duAn: d, loi: 'Lớp không hợp lệ.' };
      const lop = d.lop.slice();
      lop[i] = l;
      return { duAn: { ...d, lop } };
    }
    case 'themAmPhu': {
      if (d.amPhu.length >= 200) return { duAn: d, loi: 'Tối đa 200 âm thanh phụ.' };
      const co = new Set(d.amPhu.map((x) => x.id));
      let n = d.amPhu.length + 1;
      while (co.has(`am${n}`)) n += 1;
      const batDau = so(lenh.batDau) ? Math.max(0, lenh.batDau) : 0;
      const tl = so(lenh.thoiLuongTep) ? lenh.thoiLuongTep : 0;
      const sfx = lenh.kieu === 'sfx';
      const x = chuanHoaAmPhu({
        id: `am${n}`, khoId: lenh.khoId, tep: lenh.tep, ten: lenh.ten ?? '', kieu: sfx ? 'sfx' : 'nhac', batDau,
        ketThuc: so(lenh.ketThuc) && lenh.ketThuc > batDau ? lenh.ketThuc : batDau + (tl || THOI_LUONG_MAC_DINH),
        a: 0, thoiLuongTep: tl, lapLai: lenh.lapLai ?? false, amLuong: so(lenh.amLuong) ? lenh.amLuong : sfx ? 1 : 0.3,
        lufs: lenh.lufs ?? null, moVao: 0, moRa: sfx ? 0 : Math.min(2, tl / 4),
      }, d.amPhu.length);
      if (!x) return { duAn: d, loi: 'Âm thanh không hợp lệ (cần khoId + tep là đường dẫn trong kho).' };
      return { duAn: { ...d, amPhu: [...d.amPhu, x] }, idMoi: x.id };
    }
    case 'suaAmPhu': {
      const i = d.amPhu.findIndex((x) => x.id === lenh.id);
      if (i < 0) return { duAn: d, loi: `Không có âm thanh "${String(lenh.id)}".` };
      const td = { ...thayDoiCua(lenh) };
      delete td.id; delete td.khoId; delete td.tep;
      const x = chuanHoaAmPhu({ ...d.amPhu[i], ...td }, i);
      if (!x) return { duAn: d, loi: 'Thay đổi không hợp lệ.' };
      const amPhu = [...d.amPhu];
      amPhu[i] = x;
      return { duAn: { ...d, amPhu } };
    }
    case 'themVideoPhu': {
      if (d.videoPhu.length >= 100) return { duAn: d, loi: 'Tối đa 100 video phủ.' };
      if (!laNguonClip(lenh.nguon ?? '')) return { duAn: d, loi: 'Nguồn video không hợp lệ.' };
      const co = new Set(d.videoPhu.map((x) => x.id));
      let n = d.videoPhu.length + 1;
      while (co.has(`vp${n}`)) n += 1;
      const x = chuanHoaVideoPhu({
        id: `vp${n}`, ten: lenh.ten ?? '', nguon: lenh.nguon, a: lenh.a, b: lenh.b, batDau: so(lenh.batDau) ? lenh.batDau : 0,
        vua: lenh.vua ?? 'phu', x: lenh.x ?? (lenh.vua === 'khung' ? 0.75 : 0.5), y: lenh.y ?? (lenh.vua === 'khung' ? 0.25 : 0.5),
        rong: lenh.rong ?? 0.4, bo: lenh.bo ?? (lenh.vua === 'khung' ? 24 : 0), amLuong: lenh.amLuong ?? 0, khoaMau: lenh.khoaMau ?? null, ...(typeof lenh.khoId === 'string' ? { khoId: lenh.khoId } : {}), hinh: lenh.hinh, vien: lenh.vien,
      }, d.videoPhu.length);
      if (!x) return { duAn: d, loi: 'Khúc video không hợp lệ (cần a < b).' };
      return { duAn: { ...d, videoPhu: [...d.videoPhu, x] }, idMoi: x.id };
    }
    case 'suaVideoPhu': {
      const i = d.videoPhu.findIndex((x) => x.id === lenh.id);
      if (i < 0) return { duAn: d, loi: `Không có video phủ "${String(lenh.id)}".` };
      const td = { ...thayDoiCua(lenh) } as Record<string, unknown>;
      delete td.id;
      if (td.nguon !== undefined && !laNguonClip(td.nguon)) return { duAn: d, loi: 'Nguồn video không hợp lệ.' };
      const cu = d.videoPhu[i];
      const km = td.khoaMau === null ? null : typeof td.khoaMau === 'object' ? { ...(cu.khoaMau ?? { mau: '#00ff00', nguong: 0.3, mem: 0.1 }), ...(td.khoaMau as object) } : cu.khoaMau;
      const x = chuanHoaVideoPhu({ ...cu, ...td, khoaMau: km }, i);
      if (!x) return { duAn: d, loi: 'Thay đổi không hợp lệ.' };
      const videoPhu = [...d.videoPhu];
      videoPhu[i] = x;
      return { duAn: { ...d, videoPhu } };
    }
    case 'xoaVideoPhu':
      if (!d.videoPhu.some((x) => x.id === lenh.id)) return { duAn: d, loi: `Không có video phủ "${String(lenh.id)}".` };
      return { duAn: { ...d, videoPhu: d.videoPhu.filter((x) => x.id !== lenh.id) } };
    case 'xoaAmPhu':
      if (!d.amPhu.some((x) => x.id === lenh.id)) return { duAn: d, loi: `Không có âm thanh "${String(lenh.id)}".` };
      return { duAn: { ...d, amPhu: d.amPhu.filter((x) => x.id !== lenh.id) } };
    case 'xoaLop':
      if (!d.lop.some((l) => l.id === lenh.id)) return { duAn: d, loi: `Không có lớp "${String(lenh.id)}".` };
      return { duAn: { ...d, lop: d.lop.filter((l) => l.id !== lenh.id) } };
    case 'nhanBanLop': {
      const cu = d.lop.find((l) => l.id === lenh.id);
      if (!cu) return { duAn: d, loi: `Không có lớp "${String(lenh.id)}".` };
      const dai = cu.ketThuc - cu.batDau;
      const lech = so(lenh.lech) ? lenh.lech : dai;
      return themLop(d, { ...cu, batDau: cu.batDau + lech, ketThuc: cu.ketThuc + lech, ten: `${cu.ten} (bản sao)`.slice(0, 80) });
    }
    case 'doiThuTuLop': {
      const i = d.lop.findIndex((l) => l.id === lenh.id);
      if (i < 0) return { duAn: d, loi: `Không có lớp "${String(lenh.id)}".` };
      const lop = d.lop.slice();
      const [l] = lop.splice(i, 1);
      const j = lenh.huong === 'len' ? Math.min(lop.length, i + 1) : lenh.huong === 'xuong' ? Math.max(0, i - 1) : lenh.huong === 'tren-cung' ? lop.length : 0;
      lop.splice(j, 0, l);
      return { duAn: { ...d, lop } };
    }
    case 'catDauCuoi': {
      const tong = tongDaiChuoi(d.chuoi);
      let x = d;
      if (so(lenh.cuoi) && lenh.cuoi < tong) {
        if (lenh.cuoi < (so(lenh.dau) ? lenh.dau : 0) + 0.1) return { duAn: d, loi: 'Điểm kết thúc phải sau điểm bắt đầu.' };
        x = xoaKhoang(x, Math.max(0, lenh.cuoi), tong);
      }
      if (so(lenh.dau) && lenh.dau > 0) {
        if (lenh.dau >= tongDaiChuoi(x.chuoi) - 0.05) return { duAn: d, loi: 'Điểm bắt đầu phải trước cuối bản dựng.' };
        x = xoaKhoang(x, 0, lenh.dau);
      }
      return { duAn: x };
    }
    case 'catBoDoan': {
      if (!so(lenh.a) || !so(lenh.b)) return { duAn: d, loi: 'Thiếu mốc a/b.' };
      if (Math.abs(lenh.b - lenh.a) < 0.05) return { duAn: d, loi: 'Đoạn cắt quá ngắn.' };
      const x = xoaKhoang(d, lenh.a, lenh.b);
      if (!x.chuoi.length) return { duAn: d, loi: 'Không xoá được cả bản dựng — phải còn ít nhất một khúc.' };
      return { duAn: x };
    }
    case 'tachXoa':
      if (!so(lenh.t)) return { duAn: d, loi: 'Thiếu mốc t.' };
      return apDung(d, lenh.phia === 'truoc' ? { loai: 'catDauCuoi', dau: lenh.t } : { loai: 'catDauCuoi', cuoi: lenh.t }, thoiLuong);
    case 'catTai': {
      if (!so(lenh.t)) return { duAn: d, loi: 'Thiếu mốc t.' };
      const r = tachChuoiTai(d.chuoi, lenh.t);
      if (!r.tach) return { duAn: d, loi: 'Đầu phát đang ở sát mép clip — không có gì để tách.' };
      return { duAn: { ...d, chuoi: r.chuoi } };
    }
    case 'xoaClip': {
      const i = d.chuoi.findIndex((c) => c.id === lenh.id);
      if (i < 0) return { duAn: d, loi: `Không có clip "${String(lenh.id)}".` };
      if (d.chuoi.length === 1) return { duAn: d, loi: 'Đây là clip cuối cùng của bản dựng — không xoá được.' };
      const dau = d.chuoi.slice(0, i).reduce((s, c) => s + daiDung(c), 0);
      return { duAn: xoaKhoang(d, dau, dau + daiDung(d.chuoi[i])) };
    }
    case 'suaClip': {
      const c = d.chuoi.find((x) => x.id === lenh.id);
      if (!c) return { duAn: d, loi: `Không có clip "${String(lenh.id)}".` };
      let x = d;
      if (so(lenh.a) || so(lenh.b)) {
        const tran = c.nguon === '' ? thoiLuong : Infinity;
        x = suaKhucClip(x, c.id, so(lenh.a) ? Math.max(0, lenh.a) : c.a, so(lenh.b) ? Math.min(tran, lenh.b) : c.b);
      }
      if (lenh.toc !== undefined || lenh.duongCong !== undefined) {
        const c2 = x.chuoi.find((y) => y.id === c.id)!;
        const moi = { ...c2 } as Record<string, unknown>;
        if (so(lenh.toc)) { if (Math.abs(lenh.toc - 1) < 1e-3) delete moi.toc; else moi.toc = Math.max(0.1, Math.min(8, lenh.toc)); }
        if (lenh.duongCong !== undefined) { delete moi.diemToc; delete moi.cuaSo; if (lenh.duongCong === 'deu' || !(lenh.duongCong in TEN_DUONG_CONG)) delete moi.duongCong; else moi.duongCong = lenh.duongCong; }
        // P0 21/12: trước đây dời bằng `dieuChinhDai` = XOÁ khoảng [cuối mới, cuối cũ] khi clip ngắn lại ⇒ lớp phủ nằm trọn
        // ở đuôi clip bị BỎ (1× → 1,8× → 1×: 17 lớp còn 12). Nay dùng chung ánh xạ theo NỘI DUNG với speed ramp:
        // lớp trong clip co/giãn theo đúng khúc nguồn nó đang phủ, phía sau dồn theo, không bỏ lớp nào.
        const i = x.chuoi.findIndex((y) => y.id === c.id);
        x = thayTocClip(x, i, moi as unknown as typeof c2);
      }
      if (lenh.chuyen !== undefined || lenh.chuyenDong !== undefined || lenh.xoaPhong !== undefined || lenh.theo !== undefined || lenh.onDinh !== undefined || lenh.noiSuy !== undefined) {
        x = {
          ...x,
          chuoi: x.chuoi.map((y) => {
            if (y.id !== c.id) return y;
            const z = { ...y } as Record<string, unknown>;
            if (lenh.chuyen !== undefined) { const ch = lenh.chuyen ? chuanHoaChuyen(lenh.chuyen) : null; if (ch) z.chuyen = ch; else delete z.chuyen; }
            if (lenh.chuyenDong !== undefined) { if (lenh.chuyenDong) z.chuyenDong = lenh.chuyenDong; else delete z.chuyenDong; }
            if (lenh.xoaPhong !== undefined) { if (lenh.xoaPhong) z.xoaPhong = lenh.xoaPhong; else delete z.xoaPhong; }
            if (lenh.theo !== undefined) { if (lenh.theo) z.theo = lenh.theo; else delete z.theo; }
            if (lenh.onDinh !== undefined) { if (lenh.onDinh) z.onDinh = true; else delete z.onDinh; }
            if (lenh.noiSuy !== undefined) { if (lenh.noiSuy) z.noiSuy = true; else delete z.noiSuy; }
            return z as unknown as typeof y;
          }),
        };
        x = chuanHoaDuAn(x);
      }
      if (lenh.amLuong !== undefined || lenh.tat !== undefined || lenh.amNguon !== undefined) {
        x = chuanHoaDuAn({
          ...x,
          chuoi: x.chuoi.map((y) => {
            if (y.id !== c.id) return y;
            const z: Record<string, unknown> = { ...y, ...pick(L, ['amLuong', 'tat']) };
            if (lenh.amNguon !== undefined) { if (lenh.amNguon === 'giong' || lenh.amNguon === 'nhac') z.amNguon = lenh.amNguon; else delete z.amNguon; }
            return z as unknown as typeof y;
          }),
        });
      }
      return { duAn: x };
    }
    case 'doiThuTuClip': {
      const i = d.chuoi.findIndex((c) => c.id === lenh.id);
      if (i < 0) return { duAn: d, loi: `Không có clip "${String(lenh.id)}".` };
      if (!so(lenh.viTri)) return { duAn: d, loi: 'Thiếu viTri.' };
      const chuoi = d.chuoi.slice();
      const [c] = chuoi.splice(i, 1);
      chuoi.splice(Math.max(0, Math.min(chuoi.length, Math.round(lenh.viTri))), 0, c);
      return { duAn: { ...d, chuoi } };
    }
    case 'chenDoan':
    case 'chenDoanCon': {
      let nguon = '';
      let a: number;
      let b: number;
      if (lenh.loai === 'chenDoanCon') {
        const x = d.doanCon.find((y) => y.id === lenh.id);
        if (!x) return { duAn: d, loi: `Không có đoạn con "${String(lenh.id)}".` };
        a = x.a;
        b = x.b;
      } else {
        if (!laNguonClip(lenh.nguon ?? '')) return { duAn: d, loi: 'Nguồn không hợp lệ.' };
        if (!so(lenh.a) || !so(lenh.b)) return { duAn: d, loi: 'Thiếu mốc a/b.' };
        nguon = lenh.nguon ?? '';
        a = Math.max(0, Math.min(lenh.a, lenh.b));
        b = Math.max(lenh.a, lenh.b);
        if (nguon === '') b = Math.min(b, thoiLuong);
      }
      if (b - a < 0.1) return { duAn: d, loi: 'Khúc chèn quá ngắn.' };
      if (d.chuoi.length >= 1000) return { duAn: d, loi: 'Tối đa 1000 clip.' };
      const t = so(lenh.t) ? lenh.t : tongDaiChuoi(d.chuoi);
      const r = datClip(d, { nguon, a, b, amLuong: 1, tat: false }, t, lenh.cheDo === 'ghiDe' ? 'ghiDe' : 'chen');
      return { duAn: r.duAn, idMoi: r.id };
    }
    case 'themDanhDau': {
      if (!so(lenh.t)) return { duAn: d, loi: 'Thiếu mốc t.' };
      if (d.danhDau.length >= 5000) return { duAn: d, loi: 'Quá nhiều mốc.' };
      const t = Math.max(0, lenh.t); // giây DỰNG — không kẹp theo độ dài video chính
      if (d.danhDau.some((x) => Math.abs(x.t - t) < 0.01)) return { duAn: d, loi: 'Đã có mốc ở đây.' };
      return { duAn: chuanHoaDuAn({ ...d, danhDau: [...d.danhDau, { t, loai: lenh.kieu ?? 'tay', ten: lenh.ten ?? '' }] }) };
    }
    case 'datMocNhip': {
      const bt = (Array.isArray(lenh.beat) ? lenh.beat : []).filter(so).slice(0, 4000);
      const db = new Set((Array.isArray(lenh.downbeat) ? lenh.downbeat : []).filter(so).map((x) => Math.round(x * 1000)));
      const tay = d.danhDau.filter((x) => x.loai === 'tay');
      const moi = bt.filter((t) => !tay.some((x) => Math.abs(x.t - t) < 0.01)).map((t) => ({ t: Math.max(0, t), loai: db.has(Math.round(t * 1000)) ? 'downbeat' as const : 'beat' as const, ten: '' }));
      return { duAn: chuanHoaDuAn({ ...d, danhDau: [...tay, ...moi] }) };
    }
    case 'catTheoNhip': {
      const moc = d.danhDau.filter((x) => x.loai !== 'tay').sort((a, b) => a.t - b.t);
      if (moc.length < 2) return { duAn: d, loi: 'Chưa có nhịp — chọn nhạc nền rồi bấm “Bắt nhịp” trước.' };
      let nguon = d.doanCon.filter((x) => x.sao >= (so(lenh.saoToiThieu) ? lenh.saoToiThieu : 1));
      if (!nguon.length) nguon = d.doanCon;
      if (!nguon.length) return { duAn: d, loi: 'Chưa có đoạn con — chọn khúc hay ở màn xem nguồn (I, O rồi ↵) và gắn sao.' };
      nguon = [...nguon].sort((a, b) => b.sao - a.sao || a.a - b.a);
      const N = so(lenh.moiN) ? Math.max(1, Math.min(32, Math.round(lenh.moiN))) : 4;
      const nhac = d.amPhu.filter((x) => x.kieu === 'nhac');
      const den = so(lenh.den) ? lenh.den : nhac.length ? Math.max(...nhac.map((x) => x.ketThuc)) : tongDaiChuoi(d.chuoi);
      const i0 = Math.max(0, moc.findIndex((x) => x.loai === 'downbeat'));
      const cat = [0];
      for (let i = i0; i < moc.length; i += N) if (moc[i].t > cat[cat.length - 1] + 0.2 && moc[i].t <= den + 0.01) cat.push(moc[i].t);
      if (cat.length < 2) return { duAn: d, loi: 'Không đủ nhịp trong khoảng cần dựng.' };
      const lech = new Map<string, number>();
      const chuoi = [];
      for (let k = 1; k < cat.length && chuoi.length < 1000; k += 1) {
        const L = cat[k] - cat[k - 1];
        const s = nguon[(k - 1) % nguon.length];
        let off = lech.get(s.id) ?? 0;
        if (s.a + off + L > s.b + 0.01) off = 0; // hết khúc ⇒ quay lại đầu khúc
        const a = s.a + off;
        const b = Math.min(a + L, thoiLuong);
        if (b - a < 0.05) continue;
        lech.set(s.id, off + L);
        chuoi.push({ id: `c${chuoi.length + 1}`, nguon: '', a, b, amLuong: 1, tat: lenh.tatTieng === true });
      }
      return { duAn: { ...d, chuoi } };
    }
    case 'xoaDanhDau': {
      if (!so(lenh.t)) return { duAn: d, loi: 'Thiếu mốc t.' };
      const ss = so(lenh.saiSo) ? lenh.saiSo : 0.25;
      let gan = -1;
      d.danhDau.forEach((x, i) => { if (Math.abs(x.t - lenh.t) <= ss && (gan < 0 || Math.abs(x.t - lenh.t) < Math.abs(d.danhDau[gan].t - lenh.t))) gan = i; });
      if (gan < 0) return { duAn: d, loi: 'Không có mốc nào ở gần.' };
      return { duAn: { ...d, danhDau: d.danhDau.filter((_, i) => i !== gan) } };
    }
    case 'themDoanCon': {
      if (!so(lenh.a) || !so(lenh.b)) return { duAn: d, loi: 'Thiếu mốc a/b.' };
      const a = kep(Math.min(lenh.a, lenh.b));
      const b = kep(Math.max(lenh.a, lenh.b));
      if (b - a < 0.1) return { duAn: d, loi: 'Đoạn con quá ngắn.' };
      if (d.doanCon.length >= 500) return { duAn: d, loi: 'Tối đa 500 đoạn con.' };
      const co = new Set(d.doanCon.map((x) => x.id));
      let n = d.doanCon.length + 1;
      while (co.has(`d${n}`)) n += 1;
      const id = `d${n}`;
      const moi = chuanHoaDuAn({ ...d, doanCon: [...d.doanCon, { id, a, b, ten: lenh.ten ?? `Đoạn ${n}`, sao: lenh.sao ?? 0 }] });
      return { duAn: moi, idMoi: id };
    }
    case 'suaDoanCon': {
      const i = d.doanCon.findIndex((x) => x.id === lenh.id);
      if (i < 0) return { duAn: d, loi: `Không có đoạn con "${String(lenh.id)}".` };
      const doanCon = d.doanCon.slice();
      doanCon[i] = { ...doanCon[i], ...pick(L, ['ten', 'sao']) } as typeof doanCon[number];
      return { duAn: chuanHoaDuAn({ ...d, doanCon }) };
    }
    case 'xoaDoanCon':
      if (!d.doanCon.some((x) => x.id === lenh.id)) return { duAn: d, loi: `Không có đoạn con "${String(lenh.id)}".` };
      return { duAn: { ...d, doanCon: d.doanCon.filter((x) => x.id !== lenh.id) } };
    case 'dungDoanCon': {
      const x = d.doanCon.find((y) => y.id === lenh.id);
      if (!x) return { duAn: d, loi: `Không có đoạn con "${String(lenh.id)}".` };
      return { duAn: { ...d, chuoi: [{ id: 'c1', nguon: '', a: x.a, b: Math.min(x.b, thoiLuong), amLuong: 1, tat: false }] } };
    }
    case 'datMocNguon': {
      if (!so(lenh.t)) return { duAn: d, loi: 'Thiếu mốc t.' };
      const t = kep(lenh.t);
      const khac = d.mocNguon.filter((x) => Math.abs(x - t) > 0.25);
      if (lenh.bat === false) return khac.length === d.mocNguon.length ? { duAn: d, loi: 'Không có mốc nào ở gần.' } : { duAn: { ...d, mocNguon: khac } };
      return { duAn: chuanHoaDuAn({ ...d, mocNguon: [...khac, t] }) };
    }
    case 'datLaiCat':
      if (!Number.isFinite(thoiLuong)) return { duAn: d, loi: 'Chưa biết độ dài video chính.' };
      return { duAn: { ...d, chuoi: [{ id: 'c1', nguon: '', a: 0, b: thoiLuong, amLuong: 1, tat: false }] } };
    case 'dongBoTieng': {
      if (!laNguonClip(lenh.nguon ?? '')) return { duAn: d, loi: 'Nguồn video không hợp lệ.' };
      const cu = d.tiengThay ?? [];
      const con = cu.filter((x) => x.nguon !== lenh.nguon);
      if (lenh.muc === null || lenh.muc === undefined) {
        if (con.length === cu.length) return { duAn: d, loi: 'Nguồn này đang dùng tiếng của chính nó.' };
        const { tiengThay: _bo, ...r } = d;
        return { duAn: con.length ? { ...r, tiengThay: con } : r };
      }
      if (!d.chuoi.some((c) => c.nguon === lenh.nguon)) return { duAn: d, loi: 'Rãnh chính không có clip nào của nguồn này.' };
      const tt = chuanHoaTiengThay([{ nguon: lenh.nguon, muc: lenh.muc, lech: so(lenh.lech) ? lenh.lech : 0, toc: so(lenh.toc) ? lenh.toc : 1 }]);
      if (!tt.length) return { duAn: d, loi: 'Mục tiếng không hợp lệ (phải là mục thư viện khác nguồn video).' };
      return { duAn: { ...d, tiengThay: [...con, tt[0]] } };
    }
    case 'themGocMay': {
      if (!laNguonClip(lenh.nguon ?? '') || !laNguonClip(lenh.muc) || lenh.muc === lenh.nguon) return { duAn: d, loi: 'Nguồn không hợp lệ.' };
      if (!so(lenh.lech)) return { duAn: d, loi: 'Thiếu lech (giây) — chạy dong_bo_nguon trước.' };
      const toc = so(lenh.toc) ? Math.max(0.98, Math.min(1.02, lenh.toc)) : 1;
      const { doan, boQua } = doanGocMay(d.chuoi, lenh.nguon, { lech: lenh.lech, toc }, so(lenh.thoiLuongMuc) && lenh.thoiLuongMuc > 0 ? lenh.thoiLuongMuc : Infinity);
      if (!doan.length) return { duAn: d, loi: `Không có đoạn nào để chèn góc máy${boQua.length ? ` (${boQua.join('; ')})` : ''}.` };
      if (d.videoPhu.length + doan.length > 100) return { duAn: d, loi: `Cần ${doan.length} video phủ — vượt tối đa 100.` };
      let r = d;
      let idMoi: string | undefined;
      for (const x of doan) {
        const k = apDung(r, { loai: 'themVideoPhu', nguon: lenh.muc, a: x.a, b: x.b, batDau: x.batDau, vua: lenh.vua ?? 'phu', amLuong: 0, ten: 'Góc 2' });
        if (k.loi) return { duAn: d, loi: k.loi };
        r = k.duAn;
        idMoi ??= k.idMoi;
      }
      return { duAn: r, ...(idMoi ? { idMoi } : {}) };
    }
    case 'taoMulticam': {
      const vao = Array.isArray(lenh.goc) ? lenh.goc : [];
      if (vao.length < 2 || vao.length > 4) return { duAn: d, loi: 'Multicam cần 2–4 góc máy.' };
      if (!vao.every((g) => g && laNguonClip(g.nguon))) return { duAn: d, loi: 'Nguồn góc máy không hợp lệ.' };
      if (new Set(vao.map((g) => g.nguon)).size !== vao.length) return { duAn: d, loi: 'Hai góc máy trùng nguồn.' };
      const ref = vao[0].nguon;
      if (!d.chuoi.some((c) => c.nguon === ref)) return { duAn: d, loi: `Góc 1 phải là nguồn đang có clip trên rãnh chính${ref ? '' : ' (video chính)'} — chèn nó vào rãnh chính trước.` };
      if (vao.slice(1).some((g) => !so(g.lech))) return { duAn: d, loi: 'Góc 2..4 cần lech (giây) — khớp sóng âm trước (multicam_tao / dong_bo_nguon).' };
      const cu = d.multicam;
      const giu = lenh.giuCat === true && cu && cu.goc.length === vao.length && cu.goc[0].nguon === ref;
      const mc = chuanHoaMulticam({ goc: vao, cat: giu ? cu.cat : [], tieng: lenh.tieng === undefined ? cu?.tieng ?? null : lenh.tieng?.muc ?? null, vuaGoc: cu?.vuaGoc });
      if (!mc) return { duAn: d, loi: 'Không tạo được multicam.' };
      let r: DuAn = { ...d, multicam: mc };
      if (lenh.tieng === null) r = { ...r, tiengThay: (r.tiengThay ?? []).filter((x) => x.nguon !== ref) };
      else if (lenh.tieng) {
        if (lenh.tieng.muc === ref) r = { ...r, tiengThay: (r.tiengThay ?? []).filter((x) => x.nguon !== ref), multicam: { ...mc, tieng: null } };
        else {
          const k = apDung(r, { loai: 'dongBoTieng', nguon: ref, muc: lenh.tieng.muc, lech: lenh.tieng.lech ?? 0, toc: lenh.tieng.toc ?? 1 });
          if (k.loi) return { duAn: d, loi: k.loi };
          r = k.duAn;
        }
      }
      if (r.tiengThay && !r.tiengThay.length) { const { tiengThay: _b, ...x } = r; r = x; }
      return { duAn: r };
    }
    case 'chuyenGoc': {
      const mc = d.multicam;
      if (!mc) return { duAn: d, loi: 'Dự án chưa có multicam — tạo bằng taoMulticam / multicam_tao.' };
      const g = Math.round(Number(lenh.goc));
      if (!(g >= 1 && g <= mc.goc.length)) return { duAn: d, loi: `Góc phải từ 1 tới ${mc.goc.length}.` };
      const s = so(lenh.t) ? nguonGoc1Tai(d, lenh.t) : null;
      if (s === null) return { duAn: d, loi: 'Đầu phát không nằm trên clip của góc 1 (hoặc clip đã đổi tốc độ).' };
      let cat;
      if (so(lenh.den)) {
        const s1 = nguonGoc1Tai(d, lenh.den - 1e-4);
        if (s1 === null || s1 <= s) return { duAn: d, loi: 'Khoảng [t, den) phải nằm trong cùng một clip của góc 1.' };
        cat = datGocKhoang(mc, s, s1 + 1e-4, g);
      } else cat = lenh.caDoan ? doiGocDoan(mc, s, g) : chenCat(mc, s, g);
      if (JSON.stringify(cat) === JSON.stringify(mc.cat)) return { duAn: d };
      return { duAn: { ...d, multicam: { ...mc, cat } } };
    }
    case 'datCatMulticam': {
      const mc = d.multicam;
      if (!mc) return { duAn: d, loi: 'Dự án chưa có multicam.' };
      if (Array.isArray(lenh.catDung)) {
        const ds = lenh.catDung.flatMap((x) => (x && so(x.t) ? [{ t: x.t, goc: Math.round(Number(x.goc)) }] : []));
        if (ds.some((x) => !(x.goc >= 1 && x.goc <= mc.goc.length))) return { duAn: d, loi: `Góc phải từ 1 tới ${mc.goc.length}.` };
        const { cat, boQua } = catTuDung(d, ds, lenh.them !== true);
        if (ds.length && boQua.length === ds.length) return { duAn: d, loi: 'Không mốc nào nằm trên clip của góc 1.' };
        return { duAn: { ...d, multicam: { ...mc, cat } } };
      }
      return { duAn: { ...d, multicam: { ...mc, cat: chuanHoaCat(lenh.cat ?? [], mc.goc.length) } } };
    }
    case 'tuZoomTheoConTro': {
      const diem = sinhTuZoom(Array.isArray(lenh.mau) ? lenh.mau : [], { mucDo: lenh.mucDo, toiDa: lenh.toiDa });
      if (!diem.length) return { duAn: d, loi: 'Không thấy chỗ nào con trỏ dừng ≥ 1 giây trong khung — không có gì để zoom.' };
      const nhan = d.chuoi.filter((c) => (lenh.clip ? c.id === lenh.clip : c.nguon === ''));
      if (!nhan.length) return { duAn: d, loi: lenh.clip ? `Không có clip "${lenh.clip}".` : 'Rãnh chính không có clip nào của video chính (bản quay).' };
      const ids = new Set(nhan.map((c) => c.id));
      return {
        duAn: chuanHoaDuAn({
          ...d,
          chuoi: d.chuoi.map((c) => {
            if (!ids.has(c.id)) return c;
            const { theo: _t, tuZoom: _z, ...r } = c;
            const k = catTheoKhuc(diem, c.a, c.b);
            return k.length ? { ...r, tuZoom: k } : r;
          }),
        }),
      };
    }
    case 'xoaTuZoom': {
      if (!d.chuoi.some((c) => c.tuZoom && (!lenh.clip || c.id === lenh.clip))) return { duAn: d, loi: 'Không clip nào đang tự zoom.' };
      return { duAn: { ...d, chuoi: d.chuoi.map((c) => { if (!c.tuZoom || (lenh.clip && c.id !== lenh.clip)) return c; const { tuZoom: _z, ...r } = c; return r; }) } };
    }
    case 'gopKhoi': return gopKhoi(d, lenh);
    case 'tachKhoi': return tachKhoi(d, lenh.id);
    case 'suaKhoi': {
      if (lenh.batDau === undefined && lenh.dt === undefined && lenh.ten === undefined) return { duAn: d, loi: 'Cần batDau, dt hoặc ten.' };
      let r: KetQuaLenh = { duAn: d };
      if (typeof lenh.ten === 'string') { r = doiTenKhoi(d, lenh.id, lenh.ten); if (r.loi) return r; }
      if (lenh.batDau !== undefined || lenh.dt !== undefined) { const k = diKhoi(r.duAn, lenh.id, { batDau: lenh.batDau, dt: lenh.dt }); if (k.loi) return k; r = { duAn: k.duAn }; }
      return r;
    }
    case 'catKhoi': return so(lenh.t) ? catKhoi(d, lenh.id, lenh.t) : { duAn: d, loi: 'Thiếu giây t.' };
    case 'xoaKhoi': return xoaKhoi(d, lenh.id);
    case 'ganVai': return ganVai(d, lenh.ids, lenh.vai, (id) => (d.khoi?.some((k) => k.id === id) ? Object.values(thanhVien(d, id)).flat() : null));
    case 'batTatVai': return batTatVai(d, lenh.vai, lenh.bat, lenh.thuGon);
    case 'datVai': return datVai(d, lenh);
    case 'datVuaGocMulticam': {
      const mc = d.multicam;
      if (!mc) return { duAn: d, loi: 'Dự án chưa có multicam.' };
      if (lenh.vua !== 'cat-phu' && lenh.vua !== 'giong-goc-1') return { duAn: d, loi: 'vua phải là cat-phu | giong-goc-1.' };
      if ((mc.vuaGoc ?? 'cat-phu') === lenh.vua) return { duAn: d };
      return { duAn: { ...d, multicam: { ...mc, vuaGoc: lenh.vua } } };
    }
    case 'xoaMulticam': {
      const mc = d.multicam;
      if (!mc) return { duAn: d, loi: 'Dự án chưa có multicam.' };
      const { multicam: _b, ...r } = d;
      const tt = (r.tiengThay ?? []).filter((x) => !(mc.tieng !== null && x.nguon === mc.goc[0].nguon && x.muc === mc.tieng));
      const { tiengThay: _t, ...r2 } = r;
      return { duAn: tt.length ? { ...r2, tiengThay: tt } : r2 };
    }
    case 'datAmThanh':
      return { duAn: chuanHoaDuAn({ ...d, amThanh: {
        ...d.amThanh, ...pick(L, ['ranh', 'amLuong', 'khuNhieu', 'giamNhacKhiNoi', 'chuanHoa', 'lamRoGiong']),
        ...(lenh.lamSach === null ? { lamSach: undefined } : lenh.lamSach !== undefined ? { lamSach: chuanHoaLamSach(lenh.lamSach, d.amThanh.lamSach ?? LS_MAC_DINH) } : {}),
      } }) };
    case 'datKenhAm': {
      const kenh = L.kenh;
      if (kenh !== 'master' && !KENH.includes(kenh as KenhId)) return { duAn: d, loi: 'kenh phải là giong | nhac | sfx | master.' };
      const td = thayDoiCua(lenh as { thayDoi?: unknown });
      delete td.kenh;
      if (!Object.keys(td).length) return { duAn: d, loi: 'Thiếu thayDoi.' };
      return { duAn: chuanHoaDuAn({ ...d, amThanh: { ...d.amThanh, mixer: suaKenh(d.amThanh.mixer, kenh as KenhId | 'master', td) } }) };
    }
    case 'apPresetKenh': {
      if (!KENH.includes(L.kenh as KenhId)) return { duAn: d, loi: 'kenh phải là giong | nhac | sfx.' };
      const r = apPreset(d.amThanh.mixer, L.kenh as KenhId, L.preset === null || L.preset === undefined ? null : String(L.preset));
      if (r.loi) return { duAn: d, loi: r.loi };
      return { duAn: chuanHoaDuAn({ ...d, amThanh: { ...d.amThanh, mixer: r.mixer } }) };
    }
    case 'datKeyframeAm': {
      const dau: number[] = [];
      { let s = 0; for (const c of d.chuoi) { dau.push(s); s += daiDung(c); } }
      const laClip = typeof L.id === 'string' && d.chuoi.some((c) => c.id === L.id);
      const laAm = typeof L.id === 'string' && d.amPhu.some((m) => m.id === L.id);
      if (typeof L.id === 'string' && !laClip && !laAm) return { duAn: d, loi: `Không có clip hay âm thanh "${L.id}".` };
      if (typeof L.id !== 'string' && !KENH.includes(L.kenh as KenhId)) return { duAn: d, loi: 'Cần id (clip / âm thanh phụ) hoặc kenh = giong | nhac | sfx.' };
      const ha = typeof L.ha === 'object' && L.ha ? L.ha as { tu?: unknown; den?: unknown; db?: unknown; mem?: unknown } : null;
      if (ha && !(so(ha.tu) && so(ha.den) && so(ha.db) && ha.den > ha.tu)) return { duAn: d, loi: 'ha cần {tu, den, db} với den > tu (giây DỰNG).' };
      if (!ha && L.diem === undefined) return { duAn: d, loi: 'Cần diem (đường mới, null = xoá) hoặc ha {tu, den, db}.' };
      if (!ha && typeof L.id !== 'string') return { duAn: d, loi: 'diem cần id của một khối.' };
      let dem = 0;
      // Đường mới của khối bắt đầu ở giây dựng `bd`, dài `dai`: `ha` chỉ áp khi khoảng chạm khối.
      const moi = (kf: DiemAm[] | undefined, bd: number, dai: number): DiemAm[] | undefined | null => {
        if (!ha) { dem += 1; return chuanHoaKfAm(L.diem); }
        const a = Math.max(0, (ha.tu as number) - bd); const b = Math.min(dai, (ha.den as number) - bd);
        if (b - a < 0.05) return null;
        dem += 1;
        return kfHaDoan(kf, a, b, ha.db as number, so(ha.mem) ? ha.mem : 0.3);
      };
      const chuoi = d.chuoi.map((c, i) => {
        if (!(laClip ? c.id === L.id : typeof L.id !== 'string' && L.kenh === 'giong')) return c;
        const k = moi(c.kfAm, dau[i], daiDung(c));
        if (k === null) return c;
        const { kfAm: _bo, ...con } = c;
        return k ? { ...con, kfAm: k } : con;
      });
      const amPhu = d.amPhu.map((m) => {
        if (!(laAm ? m.id === L.id : typeof L.id !== 'string' && (L.kenh === 'sfx' ? m.kieu === 'sfx' : L.kenh === 'nhac' && m.kieu !== 'sfx'))) return m;
        const k = moi(m.kfAm, m.batDau, m.ketThuc - m.batDau);
        if (k === null) return m;
        const { kfAm: _bo, ...con } = m;
        return k ? { ...con, kfAm: k } : con;
      });
      if (!dem) return { duAn: d, loi: 'Không có khối nào của kênh này nằm trong khoảng đã cho.' };
      return { duAn: chuanHoaDuAn({ ...d, chuoi, amPhu }) };
    }
    case 'catKhoangLang': {
      const dem = so(lenh.dem) ? Math.max(0, Math.min(1, lenh.dem)) : 0.15;
      // dem 0 = cắt ĐÚNG mép (khung đen của Soát): đoạn ngắn / mẩu vắt qua chỗ nối vẫn phải cắt, không thì còn sót khung đen.
      const toiThieu = dem > 0 ? 0.1 : 0.02;
      const ds = (Array.isArray(lenh.khoang) ? lenh.khoang : []).filter((k) => k && typeof k.nguon === 'string' && so(k.a) && so(k.b) && k.b - k.a > 2 * dem + toiThieu);
      const cat: Array<[number, number]> = [];
      let T = 0;
      for (const c of d.chuoi) {
        for (const k of ds) {
          if (k.nguon !== c.nguon) continue;
          const a = Math.max(c.a, k.a + dem);
          const b = Math.min(c.b, k.b - dem);
          if (b - a >= toiThieu) cat.push([T + dungTai(c, a), T + dungTai(c, b)]);
        }
        T += daiDung(c);
      }
      if (!cat.length) return { duAn: d, loi: 'Không có khoảng lặng nào đủ dài để cắt.' };
      // Mẩu liền nhau qua chỗ nối clip ⇒ gộp theo giây dựng (xoaKhoang bỏ qua mẩu < 0,05 s ⇒ sót khung đen ở mép clip).
      cat.sort((p, q) => p[0] - q[0]);
      for (let i = cat.length - 1; i > 0; i -= 1) if (cat[i][0] <= cat[i - 1][1] + 1e-6) { cat[i - 1][1] = Math.max(cat[i - 1][1], cat[i][1]); cat.splice(i, 1); }
      const bo = cat.reduce((s2, [a, b]) => s2 + b - a, 0);
      if (bo >= T - 0.2) return { duAn: d, loi: 'Cả bản dựng đều im lặng — không cắt.' };
      let x = d;
      for (const [a, b] of cat.sort((p, q) => q[0] - p[0])) x = xoaKhoang(x, a, b);
      return { duAn: x };
    }
    case 'datPhuDe':
      return { duAn: chuanHoaDuAn({ ...d, phuDe: { ...d.phuDe, ...thayDoiCua(lenh) } }) }; // ghi phẳng {loai, bat:false} cũng áp dụng (M1)
    case 'datKhung': {
      const d2 = chuanHoaDuAn({ ...d, xuat: { ...d.xuat, ...pick(L, ['khung', 'cachVua', 'reX', 'reY']) } });
      // K4b — đổi khung ⇒ mẫu motion / caption / chữ động dựng lại theo vùng an toàn mới + né chồng; đổi vùng cắt ⇒
      // callout chỉ lại đúng điểm trên video. danLai true (khung không đổi) = chỉ dàn lại + né chồng ngay.
      const doiKhung = d2.xuat.khung !== d.xuat.khung;
      const doiCat = d2.xuat.cachVua !== d.xuat.cachVua || d2.xuat.reX !== d.xuat.reX || d2.xuat.reY !== d.xuat.reY;
      if (!doiKhung && !doiCat && lenh.danLai !== true) return { duAn: d2 };
      return { duAn: danLaiTheoKhung(d2, { dungLai: doiCat }).duAn };
    }
    case 'chuyenCanhTatCa': {
      if (d.chuoi.length < 2) return { duAn: d, loi: 'Cần ít nhất hai clip mới có chỗ nối.' };
      const ch = lenh.kieu ? chuanHoaChuyen({ kieu: lenh.kieu, dai: so(lenh.dai) ? lenh.dai : 0.5 }) : null;
      if (lenh.kieu && !ch) return { duAn: d, loi: 'Kiểu chuyển cảnh không hợp lệ.' };
      // K2 — chỗ tách theo nhịp của velocity (liền nguồn) không phải chỗ cắt nhìn thấy được ⇒ không đặt chuyển cảnh lên đó.
      return { duAn: { ...d, chuoi: d.chuoi.map((c, i) => { if (i === 0) return c; const z = { ...c }; if (ch && !laChoTachNhip(d.chuoi[i - 1], c)) z.chuyen = ch; else delete z.chuyen; return z; }) } };
    }
    case 'datMau':
      return { duAn: chuanHoaDuAn({ ...d, mau: { ...d.mau, ...thayDoiCua(lenh) } }) };
    case 'datHieuUngNhip':
      return { duAn: chuanHoaDuAn({ ...d, hieuUngNhip: { ...d.hieuUngNhip, ...thayDoiCua(lenh) } }) };
    case 'lopMau': {
      if (lenh.clip !== undefined && !d.chuoi.some((c) => c.id === lenh.clip)) return { duAn: d, loi: `Không có clip "${lenh.clip}".` };
      const r = apLenhLopMauDs(lenh.clip !== undefined ? d.chuoi.find((c) => c.id === lenh.clip)!.mauLop : d.mauLop, lenh);
      if (r.loi) return { duAn: d, loi: r.loi };
      const gan = <T extends { mauLop?: LopMau[] }>(x: T): T => { const z = { ...x }; if (r.ds.length) z.mauLop = r.ds; else delete z.mauLop; return z; };
      return { duAn: chuanHoaDuAn(lenh.clip !== undefined ? { ...d, chuoi: d.chuoi.map((c) => (c.id === lenh.clip ? gan(c) : c)) } : gan(d)), ...(r.id ? { idMoi: r.id } : {}) };
    }
    case 'apLook':
    case 'datLook': {
      const ma = lenh.loai === 'apLook' ? lenh.preset : undefined;
      let moi: Look | null | undefined;
      const goc = (id?: string) => (id ? d.chuoi.find((c) => c.id === id)?.look : undefined) ?? d.look ?? LOOK_KHONG;
      if (lenh.loai === 'apLook') {
        if (ma === null || ma === undefined || ma === '') moi = null;
        else if (ma === 'khong') moi = { ...LOOK_KHONG, preset: 'khong' };
        else {
          moi = lookTuPreset(ma, so(lenh.cuongDo) ? lenh.cuongDo : 1);
          if (!moi) return { duAn: d, loi: `Không có look "${ma}" — có: ${Object.keys(PRESET_LOOK).join(', ')}.` };
        }
      } else moi = chuanHoaLook({ ...goc(lenh.clip), ...thayDoiCua(lenh), preset: '' });
      if (lenh.clip !== undefined) {
        if (!d.chuoi.some((c) => c.id === lenh.clip)) return { duAn: d, loi: `Không có clip "${lenh.clip}".` };
        // Clip: null ⇒ bỏ look riêng (theo dự án); "khong" ⇒ giữ look tắt để GHI ĐÈ look dự án.
        return { duAn: chuanHoaDuAn({ ...d, chuoi: d.chuoi.map((c) => { if (c.id !== lenh.clip) return c; const z = { ...c }; if (moi) z.look = moi; else delete z.look; return z; }) }) };
      }
      const z = { ...d };
      if (moi && moi.preset !== 'khong') z.look = moi; else delete z.look;
      return { duAn: chuanHoaDuAn(z) };
    }
    case 'sfxTuDong':
    case 'duckingNhac':
    case 'datNhacNen':
      return apLenhAmTuDong(d, lenh);
    case 'datXuat':
      return { duAn: chuanHoaDuAn({ ...d, xuat: { ...d.xuat, ...pick(L, ['chatLuong', 'kemPhuDeMem']) } }) };
    case 'datLienKet': {
      if (typeof lenh.bat !== 'boolean') return { duAn: d, loi: 'Thiếu bat (true | false).' };
      const { lienKet: _cu, ...r } = d;
      return { duAn: lenh.bat ? (r as DuAn) : { ...r, lienKet: false } };
    }
    case 'tocDo': return apTocDo(d, lenh);
    case 'velocityNhip': return apVelocity(d, lenh, apDung as never);
    case 'hieuUngTai': return apHieuUngTai(d, lenh);
    case 'datNhoe': return apDatNhoe(d, lenh, apDung as never);
    case 'dongBang': return apDongBang(d, lenh, apDung as never);
    case 'chayNguoc': return apChayNguoc(d, lenh);
    case 'datAnhBia':
      return { duAn: chuanHoaDuAn({ ...d, anhBia: { ...d.anhBia, ...pick(L, ['bat', 't']) } }) };
    case 'quayVePhienBan': {
      if (typeof lenh.duAn !== 'object' || lenh.duAn === null || !Array.isArray((lenh.duAn as { chuoi?: unknown }).chuoi)) return { duAn: d, loi: 'Thiếu dự án của phiên bản.' };
      return { duAn: chuanHoaDuAn(lenh.duAn, Number.isFinite(thoiLuong) ? thoiLuong : 0) };
    }
    case 'themMatNa':
    case 'suaMatNa':
    case 'datKhoaMatNa':
    case 'xoaMatNa':
      return apLenhMatNa(d, lenh);
    case 'datNet':
    case 'datVetBam':
      return apLenhHinhAi(d, lenh);
    default:
      return { duAn: d, loi: `Lệnh lạ: ${String((lenh as { loai?: unknown }).loai)}` };
  }
}

function pick(o: Record<string, unknown>, k: string[]): Record<string, unknown> {
  const r: Record<string, unknown> = {};
  for (const x of k) if (o[x] !== undefined) r[x] = o[x];
  return r;
}

// ── Lịch sử (undo/redo) ─────────────────────────────────────────────────────

export interface LichSu {
  hienTai: DuAn;
  truoc: DuAn[];
  sau: DuAn[];
  /** Khoá gộp + mốc của bước gần nhất: kéo thanh trượt / kéo lớp liên tục chỉ thành MỘT bước hoàn tác. */
  gop: { khoa: string; luc: number } | null;
}

export const TRAN_LICH_SU = 200;

export function lichSuMoi(d: DuAn): LichSu {
  return { hienTai: d, truoc: [], sau: [], gop: null };
}

/** Ghi trạng thái mới. Cùng `khoaGop` trong vòng `cuaSoGop` ms ⇒ thay bước cuối thay vì thêm bước. */
/** Khoá gộp của cả một LƯỢT (Trợ lý AI, áp mẫu): gộp mọi lệnh cùng khoá thành MỘT bước ⌘Z, không giới hạn thời gian
 *  giữa hai lệnh (một lượt AI có thể dài vài phút, các lệnh cách nhau hàng chục giây). */
export const TIEN_TO_LUOT = 'luot:';

export function ghiLichSu(ls: LichSu, moi: DuAn, khoaGop: string | null, luc: number, cuaSoGop = 800): LichSu {
  if (moi === ls.hienTai) return ls;
  const cuaSo = khoaGop?.startsWith(TIEN_TO_LUOT) ? Infinity : cuaSoGop;
  const gop = !!khoaGop && !!ls.gop && ls.gop.khoa === khoaGop && luc - ls.gop.luc <= cuaSo && ls.truoc.length > 0;
  const truoc = gop ? ls.truoc : [...ls.truoc, ls.hienTai].slice(-TRAN_LICH_SU);
  return { hienTai: moi, truoc, sau: [], gop: khoaGop ? { khoa: khoaGop, luc } : null };
}

export function hoanTac(ls: LichSu): LichSu {
  if (!ls.truoc.length) return ls;
  return { hienTai: ls.truoc[ls.truoc.length - 1], truoc: ls.truoc.slice(0, -1), sau: [ls.hienTai, ...ls.sau], gop: null };
}

export function lamLai(ls: LichSu): LichSu {
  if (!ls.sau.length) return ls;
  return { hienTai: ls.sau[0], truoc: [...ls.truoc, ls.hienTai], sau: ls.sau.slice(1), gop: null };
}

/** Một lệnh trọn vẹn trên lịch sử: áp + ghi. Lệnh lỗi ⇒ lịch sử giữ nguyên. */
export function thucHienLenh(ls: LichSu, lenh: Lenh, thoiLuong: number, khoaGop: string | null, luc: number): { ls: LichSu; kq: KetQuaLenh } {
  const kq = apDung(ls.hienTai, lenh, thoiLuong);
  if (kq.loi) return { ls, kq };
  return { ls: ghiLichSu(ls, kq.duAn, khoaGop, luc), kq };
}
