/** Chữ hai thứ tiếng của trang trình diễn Gấu CT. */
import type { BieuCamGau, DangGau, HuyHieuGauMa, MuaGau, PhuKienGau, SkinGau } from '@/components/linh-vat/hinhGau';

const vi = {
  gauCt: 'Gấu CT',
  moDau: (skin: number, phuKien: number) => `Linh vật của CT Language — SVG tách lớp, 8 biểu cảm × 6 dáng × ${skin} skin × ${phuKien} phụ kiện đầu, cảnh xe máy, bốn mùa, 6 huy hiệu; hoạt hình bằng CSS. Bấm nút để đổi; mọi ô bên dưới đều bấm được.`,
  bieuCam: 'Biểu cảm', dang: 'Dáng', phuKien: 'Phụ kiện', khac: 'Khác', dongDay: 'Đang chuyển động', dungYen: 'Đứng yên', co: (n: number) => `Cỡ ${n}px`,
  tamBieuCam: '8 biểu cảm', sauDang: '6 dáng', phuKienDau: 'Phụ kiện đầu', xeMay: 'Cảnh xe máy', dangNap: 'Đang nạp bộ từ…', soTrong: 'Sổ từ còn trống — học bài đầu tiên nhé', chayNgang: '▶ Chạy ngang màn hình (lên cấp)',
  bonMua: 'Bốn mùa', homNay: (m: string) => `— hôm nay tự chọn: ${m}`, khongNen: 'Không nền + skin theo ngôn ngữ (cách gắn ở trang /language/[code])',
  huyHieu: 'Huy hiệu thành tích', khoa: ' · khoá', coNho: 'Cỡ nhỏ — toàn thân và biến thể CHỈ ĐẦU (avatar 24–32 px)', dau: (n: number) => `${n} · đầu`, maTran: 'Ma trận biểu cảm × dáng',
};
const en: typeof vi = {
  gauCt: 'CT Bear',
  moDau: (skin, phuKien) => `The CT Language mascot: layered SVG, 8 expressions × 6 poses × ${skin} outfits × ${phuKien} head accessories, a motorbike scene, four seasons and 6 badges, all animated with CSS. Use the buttons to change it, or click any tile below.`,
  bieuCam: 'Expression', dang: 'Pose', phuKien: 'Accessory', khac: 'More', dongDay: 'Moving', dungYen: 'Still', co: (n) => `Size ${n}px`,
  tamBieuCam: '8 expressions', sauDang: '6 poses', phuKienDau: 'Head accessories', xeMay: 'On a motorbike', dangNap: 'Loading the word set…', soTrong: 'Your notebook is empty. Take your first lesson!', chayNgang: '▶ Ride across the screen (level up)',
  bonMua: 'Four seasons', homNay: (m) => `— picked for today: ${m}`, khongNen: 'No background, one outfit per language (as used on /language/[code])',
  huyHieu: 'Achievement badges', khoa: ' · locked', coNho: 'Small sizes: full body and HEAD ONLY (24–32 px avatars)', dau: (n) => `${n} · head`, maTran: 'Expression × pose grid',
};
export const CHU = { vi, en };

/** Tên biểu cảm, dáng, trang phục… bằng tiếng Anh; bản tiếng Việt ở components/linh-vat/hinhGau.ts. */
export const TEN_EN: {
  bieuCam: Record<BieuCamGau, string>; dang: Record<DangGau, string>; skin: Record<SkinGau, string>; phuKien: Record<PhuKienGau, string>; mua: Record<MuaGau, string>; huyHieu: Record<HuyHieuGauMa, string>;
} = {
  bieuCam: { vui: 'Happy', cuoi: 'Laughing', doi: 'Sulking', buon: 'Sad', ngacNhien: 'Surprised', buonNgu: 'Sleepy', suyNghi: 'Thinking', anMung: 'Celebrating' },
  dang: { dung: 'Standing', vayChao: 'Waving', coVu: 'Cheering', nhay: 'Jumping', docSach: 'Reading', chiTay: 'Pointing' },
  skin: { khong: 'Default', yukata: 'Yukata (Japanese)', leHoi: 'Red festival jacket (Chinese)', hocSinh: 'School uniform (IELTS)', totNghiep: 'Graduation', aoLen: 'Jumper (autumn)', phiHanhGia: 'Astronaut', phuThuy: 'Wizard', sieuAnhHung: 'Superhero' },
  phuKien: { khong: 'None', nonLa: 'Conical hat', taiNghe: 'Headphones', kinhRam: 'Sunglasses', muLen: 'Woolly hat', hoaTai: 'Cherry blossom', laPhong: 'Maple leaf', muBaoHiem: 'Helmet', vuongMien: 'Crown', muPhuThuy: 'Wizard hat', matNa: 'Mask', muPhiHanh: 'Space helmet' },
  mua: { xuan: 'Spring', he: 'Summer', thu: 'Autumn', dong: 'Winter' },
  huyHieu: { chuoi7: '7-day streak', giaiTuan: 'Weekly champion', bai100: '100 lessons', totNghiep: 'Course complete', tu1000: '1,000 words', diemTuyetDoi: 'Perfect score' },
};
