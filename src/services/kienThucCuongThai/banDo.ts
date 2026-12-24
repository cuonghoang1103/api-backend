/**
 * BẢN ĐỒ WEB gọn, kèm MỌI lượt chat (24/12/2026): bốn năm, 15 kỳ, từng khoá (địa chỉ, tên, số bài, số chương, đang soạn hay đã đủ), khung kỳ của Academy,
 * bộ bài Code Lab, lộ trình, và trang nào làm được việc gì.
 *
 * Vì sao kèm mọi lượt: đo kín 24/12 thấy 19 trên 22 câu trượt là do lời dặn không có dữ kiện, vì bảng mẫu câu không nhận ra cách hỏi. Có bản đồ thì model
 * tự nối câu hỏi với đúng thứ, không phụ thuộc mẫu câu. Bản đồ đứng ĐẦU lời dặn và chỉ đổi khi dữ liệu đổi, nên cổng nào có đệm lời dặn thì dùng lại được.
 * Danh sách khoá ở đây thay cho danh sách trong `kienThucDayDu`, không gửi hai lần.
 */
import { KY_HOC, NAM_HOC } from '../../config/chuongTrinhKhoaHoc.js';
import { KHOI_NGANH } from '../../config/duongWeb.gen.js';
import { TRANG_WEB } from '../../config/trangWeb.gen.js';
import { logger } from '../../utils/logger.js';
import { pickLang } from '../../utils/songNgu.js';
import { laySoDem, type SoDem } from '../search/cauTrucWeb.js';
import { laySoLieu, tongSoLieu, xepTheoKy, type SoLieuKhoa } from '../search/soLieuKhoa.js';
import { MANG_XA_HOI } from './index.js';
import { TRANG_HOI } from './trangHoi.js';

const GOC = 'https://cuongthai.com';
/** Trang không có trong menu mà người hỏi hay cần. */
const THEM: ReadonlyArray<readonly [string, string]> = [
  ['/register', 'tạo tài khoản'], ['/login', 'đăng nhập'], ['/forgot-password', 'quên mật khẩu'], ['/settings/appearance', 'nền sáng tối, ngôn ngữ, ẩn robot, hiệu ứng'], ['/settings/security', 'đổi mật khẩu'], ['/settings/account', 'xoá tài khoản, tải dữ liệu của mình'],
  ['/settings/notifications', 'bật tắt thông báo'], ['/settings/privacy', 'chặn người lạ'], ['/exam/<mã môn>', 'đề của một môn, vd /exam/FER202'], ['/code-lab/phong-van', 'luyện đề phỏng vấn'], ['/code-lab/su-co', 'gỡ sự cố giả lập'], ['/academy/tu-van-nganh', 'tư vấn chọn ngành hẹp FPT'], ['/kiem-tra', 'kiểm tra mã chứng nhận'],
];
/** Trang con ít hỏi: có mục trả lời soạn sẵn riêng, không chiếm chỗ ở đây. */
const BOT = /^\/(language\/app\/.+|games\/leaderboard|tech-trends\/.+|about\/bao-mat|cpu-lab\/3d|my-orders|my-codes)$/;

/** Hai cách hỏi đầu, chỉ một nếu ghép lại dài: giữ bản đồ quanh 6.000 token. */
const viec = (ds: readonly string[]): string => { const hai = ds.slice(0, 2).join(', '); return hai.length <= 52 ? hai : ds[0]!; };

/** THUẦN. */
export function dungBanDo(khoa: readonly SoLieuKhoa[], d: SoDem | null, o: { boGia?: boolean } = {}): string {
  const phan: string[] = []; const c = khoa.filter((x) => !x.hocKy);
  if (c.length) {
    const t = tongSoLieu(khoa); const so = (n: number) => n.toLocaleString('vi-VN');
    const dong = (x: SoLieuKhoa) => { const en = pickLang(x.ten, 'en').trim(); const vi = pickLang(x.ten, 'vi').trim(); const giong = en.toLowerCase().replace(/[^a-z0-9]+/g, '') === x.slug.replace(/-/g, ''); return `${x.slug}${giong ? '' : ` (${en.replace(/[()]/g, '')}${vi !== en ? ` / ${vi.replace(/[()]/g, '')}` : ''})`} ${x.soBai}/${x.soChuong}${x.dangSoan ? ' ĐANG SOẠN' : ''}${x.kieu === 'FREE' || o.boGia ? '' : x.kieu === 'PRO' ? ' cần Pro' : ' trả phí'}`; };
    phan.push(`KHOÁ TỰ HỌC (Courses, ${GOC}/courses): ${t.khoa} khoá, ${NAM_HOC.length} năm, ${KY_HOC.length} kỳ, ${so(t.bai)} bài, ${so(t.gio)} giờ video. Mỗi khoá ghi: địa chỉ (tên) số bài/số chương. Không ghi ĐANG SOẠN nghĩa là đã đủ bài để học. Link: ${GOC}/courses/<địa chỉ>.`);
    const ky = xepTheoKy(khoa);
    for (const n of NAM_HOC) { phan.push(`Năm ${n.so} ${n.ten} (${n.tenEn}):`); for (const k of ky) if (k.ky?.nam === n.so) phan.push(` Kỳ ${k.ky.so} ${k.ky.ten}: ${k.mon.map(dong).join('; ')}`); }
    const le = ky.find((k) => !k.ky); if (le) phan.push(`Chưa xếp kỳ: ${le.mon.map(dong).join('; ')}`);
  }
  const se = KHOI_NGANH[0]?.nganh[0];
  phan.push(`ACADEMY (${GOC}/academy): môn Đại học FPT, 9 kỳ, kỳ 6 là thực tập, khác 15 kỳ ở trên. ${khoa.length ? `${khoa.length - c.length} môn. ` : ''}Khối ngành: ${KHOI_NGANH.map((k) => `${k.vi}${k.nganh.length > 1 ? ` (${k.nganh.length} ngành: ${k.nganh.map((n) => n.vi).join(', ')})` : ''}`).join('; ')}.${se?.ky ? ` Khung ngành ${se.vi}: ${Object.entries(se.ky).filter(([k]) => k !== '0').map(([k, v]) => `K${k} ${v}`).join('; ')}.` : ''} Link môn: viết [[mon:MÃ]]; chỉ biết chủ đề thì viết [[mon: tên môn tiếng Anh | tên khác]], máy tìm môn khớp.`);
  if (d) {
    phan.push(`CODE LAB (${GOC}/code-lab): ${d.codeLab.bai.toLocaleString('vi-VN')} bài, địa chỉ bộ bài và số bài, link ${GOC}/code-lab/<địa chỉ>: ${d.codeLab.bo.map((b) => `${b.slug} ${b.bai}`).join(', ')}.`);
    const rm = (ds: SoDem['loTrinh']['nghe']) => ds.map((x) => x.slug).join(', '); if (d.loTrinh.nghe.length) phan.push(`LỘ TRÌNH (${GOC}/roadmap/<địa chỉ>): theo nghề: ${rm(d.loTrinh.nghe)}; theo kỹ năng: ${rm(d.loTrinh.kyNang)}.`);
    if (d.de.tong) phan.push(`PHÒNG THI (${GOC}/exam): ${d.de.tong.toLocaleString('vi-VN')} đề của ${Object.keys(d.de.mon).length} môn.`);
  }
  phan.push(`TRANG làm được việc gì (link = ${GOC} + đường dẫn): ${[...TRANG_WEB.filter((t) => !(o.boGia && t.ban) && !BOT.test(t.href)).map((t) => [t.href, viec(TRANG_HOI[t.href] ?? [t.ten.vi])] as const), ...THEM].map(([h, v]) => `${h} ${v}`).join(' · ')}.`);
  phan.push(`KÊNH CỦA CHỦ WEB: ${MANG_XA_HOI.map((k) => `${k.ten} ${k.link}`).join(' · ')}.`);
  phan.push(`APP TRÊN APP STORE: chỉ có CT Work và CT Language là chắc chắn đã có. CT Courses thì chỉ sang ${GOC}/ct-courses, đừng nói đã có hay chưa có. App nào khác thì nói mình chưa có thông tin chắc chắn. Chưa có app Android.`);
  phan.push(`QUYỀN: miễn phí khi có tài khoản: khoá học, Academy, Code Lab, phòng thi, mô phỏng, ghi chú, CT Work, khai hồ sơ CV, soát lỗi CV bằng luật và xuất tệp.${o.boGia ? '' : ' CẦN PRO, tài khoản thường không dùng được: MỌI phần AI của CV (viết lại, soi sâu, dịch, thư xin việc), AI chấm phỏng vấn, AI Code trên máy tính, CuongMini không giới hạn câu.'}`);
  return `\n## BẢN ĐỒ WEB cuongthai.com (máy chủ vừa đọc; nguồn chính để biết web có gì, ở đâu)\n${phan.join('\n')}\n`
    + 'Cách dùng: hỏi về học, về web thì tìm ở đây trước, theo Ý của câu hỏi chứ không cần trùng chữ. Muốn chỉ đúng BÀI HỌC về một khái niệm hay một lỗi, viết [[tim: thuật ngữ | cách gọi khác | English term]] (2 tới 5 cụm, có cả tiếng Anh) đúng chỗ cần đặt link, máy chủ thay bằng tên và link bài thật; biết khoá nào thì viết [[tim@địa chỉ khoá: …]]. Mỗi câu trả lời tối đa 3 ký hiệu như vậy, không giải thích ký hiệu, không tự viết link bài. '
    + 'Người hỏi tả một sự cố thì gọi tên khái niệm đứng sau nó, giải thích ngắn, rồi đặt ký hiệu tìm bài. Chủ đề không có trong khoá tự học thì thử bên Academy bằng [[mon: …]] trước khi kết luận. Không thấy trong bản đồ và các khối dưới: nói "mình chưa tìm ra", KHÔNG bao giờ nói web không có.\n';
}

const HAN_MS = 10 * 60_000; const nho = new Map<string, { luc: number; chu: string }>();
/** Bản đang dùng, giữ 10 phút. Thiếu số liệu thì vẫn ra phần tĩnh và không giữ lại. Không ném. */
export async function layBanDo(o: { boGia?: boolean; soLieu?: () => Promise<SoLieuKhoa[]>; soDem?: () => Promise<SoDem | null> } = {}): Promise<string> {
  const khoa = o.boGia ? 'ios' : 'web'; const co = nho.get(khoa); if (!o.soLieu && !o.soDem && co && Date.now() - co.luc < HAN_MS) return co.chu;
  try {
    const [sl, d] = await Promise.all([(o.soLieu ?? laySoLieu)(), (o.soDem ?? laySoDem)()]); const chu = dungBanDo(sl, d, o);
    if (sl.length && d && !o.soLieu && !o.soDem) nho.set(khoa, { luc: Date.now(), chu }); return chu;
  } catch (e) { logger.warn('bản đồ web: không dựng được', { error: e instanceof Error ? e.message : String(e) }); return co?.chu ?? ''; }
}
/** Chỉ cho test. */
export const xoaBanDo = (): void => nho.clear();
