import assert from 'node:assert/strict';
import { it } from 'node:test';
import sharp from 'sharp';
import { cachNghe, type DongQuyen } from './cachNghe.js';
import { catBiaVuong } from './catBia.js';
import { goiYDao, sachChu } from './chuBai.js';
import { docEbur128 } from './amLuong.js';
import { diemKhop } from './goiYYouTube.js';
import { giayPhepTuLink, laMienTieng, tuCcMixter, tuOpenverse, tuWikimedia } from './nguonMo.js';

const bai = (o: Partial<DongQuyen> = {}): DongQuyen => ({ id: 1, localPath: 'nhac-rieng/u9/a.mp3', audioUrl: null, publicId: null, coQuyenPhat: false, hocBai: false, nguoiThemId: null, ...o });
const nguoi = (userId: number | null, laChu = false) => ({ userId, duoc: true, laChu });
const YT = 'https://www.youtube.com/watch?v=aaaaaaaaaaa';

it('đường nghe: quản trị nghe tệp, người khác nghe YouTube, trừ bài có quyền phát hoặc do chính họ tải lên', () => {
  assert.equal(cachNghe(bai({ publicId: YT }), nguoi(1, true)), 'tep');
  assert.equal(cachNghe(bai({ publicId: YT }), nguoi(2)), 'youtube');
  assert.equal(cachNghe(bai(), nguoi(2)), 'can-tim');
  assert.equal(cachNghe(bai({ coQuyenPhat: true }), nguoi(null)), 'tep');
  assert.equal(cachNghe(bai({ nguoiThemId: 2 }), nguoi(2)), 'tep');
  assert.equal(cachNghe(bai(), nguoi(9)), 'tep', 'bài cũ chưa ghi người thêm: nhận theo đoạn u9 trong khoá');
  assert.equal(cachNghe(bai({ publicId: YT }), nguoi(9)), 'youtube', 'bài rút từ YouTube: người bấm rút trước đây cũng không nghe tệp');
  assert.equal(cachNghe(bai({ localPath: null, audioUrl: YT }), nguoi(1, true)), 'youtube');
});
it('MUS-05: giải mã HTML, kể cả mã hai lớp', () => {
  assert.equal(sachChu('DJ TILO &amp; Mc QuanK'), 'DJ TILO & Mc QuanK');
  assert.equal(sachChu("&#39;tớ thích&amp;#39; "), "'tớ thích'");
  assert.equal(sachChu('A & B'), 'A & B');
});
it('MUS-11: chỉ gợi ý đảo khi ô tên mang nhãn', () => {
  assert.deepEqual(goiYDao('SƠN TÙNG M-TP | AUDIO', 'Âm Thầm Bên Em'), { title: 'Âm Thầm Bên Em', artist: 'SƠN TÙNG M-TP' });
  assert.deepEqual(goiYDao('Official Music Video | Sơn Tùng M-TP', 'Chúng Ta Không Thuộc Về Nhau'), { title: 'Chúng Ta Không Thuộc Về Nhau', artist: 'Sơn Tùng M-TP' });
  assert.deepEqual(goiYDao('LOU HOÀNG | OFFICIAL MV', 'CẢM GIÁC LÚC ẤY SẼ RA SAO'), { title: 'CẢM GIÁC LÚC ẤY SẼ RA SAO', artist: 'LOU HOÀNG' });
  assert.equal(goiYDao('Lạc Trôi', 'Sơn Tùng M-TP'), null);
  assert.equal(goiYDao('Mưa | Nắng', 'X'), null);
});
it('đọc kết quả ebur128 của ffmpeg', () => {
  const log = '[Parsed_ebur128_0 @ 0x] Summary:\n\n  Integrated loudness:\n    I:          -9.3 LUFS\n    Threshold: -19.8 LUFS\n\n  True peak:\n    Peak:        0.4 dBFS\n';
  assert.deepEqual(docEbur128(log), { lufs: -9.3, dinhDb: 0.4 });
  assert.equal(docEbur128(log.replace('-9.3', '-70.0')), null, 'tệp im lặng');
  assert.equal(docEbur128('hỏng'), null);
});
it('giấy phép: chỉ nhận loại được dùng thương mại và được sửa', () => {
  assert.equal(giayPhepTuLink('http://creativecommons.org/licenses/by/2.5/'), 'CC BY 2.5');
  assert.equal(giayPhepTuLink('https://creativecommons.org/publicdomain/zero/1.0/'), 'CC0 1.0');
  for (const x of ['by-nc/3.0', 'by-nd/3.0', 'by-nc-sa/4.0']) assert.equal(giayPhepTuLink(`https://creativecommons.org/licenses/${x}/`), null);
  assert.equal(giayPhepTuLink('http://creativecommons.org/licenses/sampling+/1.0/'), null);
  const ov = { id: 'x', title: 'Rain.wav', creator: 'A', license: 'by', license_version: '4.0', url: 'https://cdn.freesound.org/previews/1.mp3', duration: 61000, license_url: 'L', foreign_landing_url: 'F' };
  const b = tuOpenverse(ov)!;
  assert.equal(b.title, 'Rain'); assert.equal(b.durationSeconds, 61); assert.equal(b.ghiCong, '“Rain” của A, CC BY 4.0');
  assert.equal(tuOpenverse({ ...ov, license: 'by-nc' }), null);
  assert.equal(tuOpenverse({ ...ov, url: 'https://evil.example/1.mp3' }), null);
  assert.equal(tuCcMixter({ upload_id: 1, license_url: 'http://creativecommons.org/licenses/by-nc/3.0/', files: [] }), null);
});
it('Wikimedia: lấy bản MP3 chuyển sẵn, bỏ bài đọc và giấy phép lạ', () => {
  const x = (o: any = {}, t = 'File:Loyalty_Freak - Ghost.ogg') => ({ pageid: 5, title: t, videoinfo: [{ mime: 'application/ogg', url: 'https://upload.wikimedia.org/a.ogg', duration: 247.2,
    derivatives: [{ src: 'https://upload.wikimedia.org/a.ogg', type: 'audio/ogg' }, { src: 'https://upload.wikimedia.org/t/a.ogg.mp3', type: 'audio/mpeg' }],
    extmetadata: { LicenseShortName: { value: 'CC BY 4.0' }, LicenseUrl: { value: 'https://creativecommons.org/licenses/by/4.0' }, Artist: { value: '<a href="x">Loyalty &amp; Freak</a>' } }, ...o }] });
  const b = tuWikimedia(x())!;
  assert.equal(b.url, 'https://upload.wikimedia.org/t/a.ogg.mp3'); assert.equal(b.artist, 'Loyalty & Freak'); assert.equal(b.title, 'Loyalty Freak - Ghost'); assert.equal(b.giayPhep, 'CC BY 4.0'); assert.equal(b.durationSeconds, 247);
  assert.equal(tuWikimedia(x({ derivatives: [] })), null, 'không có MP3 thì bỏ');
  assert.equal(tuWikimedia(x({ extmetadata: { LicenseShortName: { value: 'GFDL' } } })), null);
  assert.equal(tuWikimedia(x({}, 'File:Spoken Wikipedia.ogg')), null);
});
it('chỉ tải tiếng từ miền trong danh sách', () => {
  assert.equal(laMienTieng('https://prod-1.storage.jamendo.com/?trackid=1'), true);
  for (const x of ['http://cdn.freesound.org/a', 'https://freesound.org.evil.com/a', 'https://evilfreesound.org/a', 'https://a@freesound.org/', 'https://127.0.0.1/', 'x']) assert.equal(laMienTieng(x), false, x);
});
it('điểm khớp YouTube: bản đúng hơn bản cover và hơn bài khác', () => {
  const b = { title: 'Lạc Trôi', artist: 'Sơn Tùng M-TP', giay: 233 };
  const dung = diemKhop(b, { tieuDe: 'LẠC TRÔI | OFFICIAL MUSIC VIDEO | SƠN TÙNG M-TP', kenh: 'Sơn Tùng M-TP Official', giay: 234 });
  assert.ok(dung >= 95, String(dung));
  assert.ok(diemKhop(b, { tieuDe: 'Lạc Trôi - Sơn Tùng (Cover)', kenh: 'Ai đó', giay: 240 }) < dung - 30);
  assert.ok(diemKhop(b, { tieuDe: 'Nơi Này Có Anh', kenh: 'Sơn Tùng M-TP', giay: 260 }) < 40);
});
it('MUS-10: bìa 4:3 có viền đen ⇒ vuông, hết viền', async () => {
  const giua = await sharp({ create: { width: 480, height: 270, channels: 3, background: '#ff0000' } }).png().toBuffer();
  const yt = await sharp({ create: { width: 480, height: 360, channels: 3, background: '#000' } }).composite([{ input: giua, top: 45, left: 0 }]).jpeg().toBuffer();
  const ra = (await catBiaVuong(yt))!;
  const m = await sharp(ra).metadata(); assert.equal(m.width, 270); assert.equal(m.height, 270);
  const { channels } = await sharp(ra).stats(); assert.ok(channels[0]!.min > 200, 'không còn điểm đen');
  assert.equal(await catBiaVuong(await sharp({ create: { width: 300, height: 300, channels: 3, background: '#0f0' } }).png().toBuffer()), null);
  assert.equal(await catBiaVuong(Buffer.from('x')), null);
});
