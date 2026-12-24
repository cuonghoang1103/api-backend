// Ảnh kết xuất (PNG) → webp của con phố /language. Chạy từ gốc repo sau khi có đủ PNG:
//   B=/Applications/Blender.app/Contents/MacOS/Blender; D=scripts/hinh/pho-ngoai-ngu
//   for t in anh nhat trung; do for l in ngay dem den mo; do $B -b --python $D/pho.py -- $t $l 900 80; done; done
//   $B -b --python $D/do.py -- 420 72            # 13 món trên quầy (thêm "the,dai" ở cuối để chỉ dựng vài món)
//   node scripts/hinh/pho-ngoai-ngu/xuat-anh.mjs
// `den` là lớp CHỈ có ánh đèn trên nền đen; trang web chồng nó lên bằng mix-blend-mode: screen. PNG nằm cạnh tệp này, không commit.
import sharp from 'sharp';
import { statSync } from 'node:fs';

const P = `${import.meta.dirname}/`, R = new URL('../../../frontend/src/app/language/pho/anh/', import.meta.url).pathname;
const trong = { r: 0, g: 0, b: 0, alpha: 0 };
let tong = 0;
for (const d of 'the dai so dien choi thi but cap abc cau coc thu sach'.split(' ')) {
  // Cắt mép trong suốt, đáy sát mép dưới để món đồ đứng đúng trên ván.
  const o = await sharp(`${P}do-${d}.png`).trim({ background: trong, threshold: 40 }).toBuffer({ resolveWithObject: true });
  const W = 360, H = 330, k = Math.min(W / o.info.width, H / o.info.height, 1), w = Math.round(o.info.width * k), h = Math.round(o.info.height * k);
  const ra = `${R}do-${d}.webp`;
  await sharp(await sharp(o.data).resize(w, h).toBuffer()).extend({ top: H - h, bottom: 0, left: Math.floor((W - w) / 2), right: Math.ceil((W - w) / 2), background: trong }).webp({ quality: 80, alphaQuality: 85 }).toFile(ra);
  tong += statSync(ra).size;
}
for (const l of ['ngay', 'dem', 'den']) for (const t of ['anh', 'nhat', 'trung']) {
  const im = sharp(`${P}${t}-${l}.png`), ra = `${R}tiem-${t}-${l}.webp`;
  await (l === 'den' ? im.flatten({ background: '#000' }) : im).resize(840).webp({ quality: l === 'den' ? 70 : 78, alphaQuality: 80 }).toFile(ra);
  tong += statSync(ra).size;
}
// Phần thấy được qua cửa mở (lượt "mo"). Khung tính theo phần trăm của ảnh tiệm, PHẢI khớp CUA trong frontend/src/app/language/pho/vaoCua.ts.
const CUA = { anh: [67.25, 51.8, 93.25, 92.3], trung: [8.4, 59.1, 26.6, 89.4] };
for (const [t, [x0, y0, x1, y1]] of Object.entries(CUA)) {
  const im = sharp(`${P}${t}-mo.png`), { width: W, height: H } = await im.metadata(), left = Math.round((W * x0) / 100), top = Math.round((H * y0) / 100);
  const ra = `${R}trong-${t}.webp`;
  await im.extract({ left, top, width: Math.round((W * x1) / 100) - left, height: Math.round((H * y1) / 100) - top }).flatten({ background: '#1a0f08' }).webp({ quality: 80 }).toFile(ra);
  tong += statSync(ra).size;
}
// Nhà ga lúc cánh chắn đã thu vào: `$B -b --python $D/pho.py -- nhat <ngay|dem|den> 900 80 trong`. Khung khớp <Manh trong> ở CuaMo.tsx.
for (const l of ['ngay', 'dem', 'den']) {
  const im = sharp(`${P}nhat-${l}-trong.png`), { width: W, height: H } = await im.metadata(), k = [36.7, 78.5, 42.4, 88], left = Math.round((W * k[0]) / 100), top = Math.round((H * k[1]) / 100), ra = `${R}ga-trong-${l}.webp`;
  await im.extract({ left, top, width: Math.round((W * k[2]) / 100) - left, height: Math.round((H * k[3]) / 100) - top }).flatten({ background: '#000' }).webp({ quality: 82 }).toFile(ra);
  tong += statSync(ra).size;
}
console.log(`xong, ${Math.round(tong / 1024)} KB`);
