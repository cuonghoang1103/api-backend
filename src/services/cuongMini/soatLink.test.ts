/** Link nội bộ trong câu trả lời phải có thật: link lạ bị gỡ hoặc đưa về đúng khoá, link thật giữ nguyên, kể cả khi chữ chảy từng mẩu. THUẦN. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { after, test } from 'node:test';

process.env.STORAGE_SANDBOX ??= '1';
const { datKhoChuDe, dungKho } = await import('../search/khoaTheoChuDe.js'); const { SoatLink, soatCaCau, suaGanLoi, tachLink } = await import('./soatLink.js'); const { datSoDem } = await import('../search/cauTrucWeb.js');
const hang = (slug: string, ma: string | null, id: number) => ({ slug, ma, khoa: slug, chuong: 'Chương 1', baiId: id, bai: `bài ${id}`, soan: true });
datKhoChuDe(dungKho([hang('docker', null, 11), hang('basis-net', 'PRN212', 12), hang('web-design', 'WED201c', 13)], [{ loai: 'code-lab', ten: 'x', link: '/code-lab/react/bai-1' }, { loai: 'de-thi', ten: 'y', link: '/exam/77' }, { loai: 'mo-phong', ten: 'z', link: '/os-lab?sim=vm' }]));
after(() => { datKhoChuDe(null); datSoDem(null); });
const SYS = 'Xem https://cuongthai.com/books/clean-code và /tech-trends/bai-that nhé.';

test('bản đồ đường dẫn khớp mã frontend (lệch ⇒ chạy npx tsx scripts/sinh-duong-web.ts)', async () => {
  const TEP = '../../../scripts/sinh-duong-web.ts'; const { dungTepDuong, TEP_DUONG } = (await import(TEP)) as { dungTepDuong: () => string; TEP_DUONG: string }; const s = dungTepDuong();
  assert.ok(s === fs.readFileSync(TEP_DUONG, 'utf8'), 'bản đồ đường dẫn đã cũ'); assert.doesNotMatch(s, /"\/(admin|api|xem-thu)[/"]/);
});
test('link thật giữ nguyên', () => {
  for (const u of ['https://cuongthai.com', 'https://cuongthai.com/courses/docker', 'https://cuongthai.com/courses/docker/learn?lessonId=11', 'https://www.cuongthai.com/courses/docker/', 'https://cuongthai.com/code-lab/react', 'https://cuongthai.com/exam/77', 'https://cuongthai.com/exam/PRN212', 'https://cuongthai.com/settings/appearance', 'https://cuongthai.com/os-lab?sim=vm',
    'https://cuongthai.com/books/clean-code', 'https://cuongthai.com/tech-trends/bai-that', 'https://cuongthai.com/cli/install.sh', 'https://cuongthai.com/api/v1/work/mcp', 'https://cuongthai.com/language/ja/vocab', 'https://docs.docker.com/courses/xyz', 'https://github.com/cuonghoang1103']) for (const c of [`Xem ${u}. Nhé`, `Xem [khoá này](${u}) nhé`]) assert.equal(soatCaCau(SYS, c), c);
});
test('link tự ghép: sửa theo mã môn, không sửa được thì gỡ', () => {
  assert.equal(soatCaCau(SYS, 'Vào [PRN212](https://cuongthai.com/courses/prn212) nhé'), 'Vào [PRN212](https://cuongthai.com/courses/basis-net) nhé'); assert.equal(soatCaCau(SYS, 'Link: https://cuongthai.com/academy/wed201.'), 'Link: https://cuongthai.com/courses/web-design.');
  assert.equal(soatCaCau(SYS, 'Vào [khoá Laravel](https://cuongthai.com/courses/laravel) nhé'), 'Vào khoá Laravel nhé'); assert.equal(soatCaCau(SYS, 'Link: https://cuongthai.com/courses/laravel.'), 'Link: https://cuongthai.com/courses.');
  assert.equal(soatCaCau(SYS, 'https://cuongthai.com/courses/docker/learn?lessonId=999 đó'), 'https://cuongthai.com/courses/docker đó'); assert.equal(soatCaCau(SYS, '[https://cuongthai.com/khong-co](https://cuongthai.com/khong-co)'), 'https://cuongthai.com'); assert.equal(soatCaCau(SYS, '[x](/courses/ma-lung) y'), 'x y');
});
test('khối mã và ví dụ REST để nguyên', () => { const c = 'Gọi `GET /courses/5`:\n```bash\ncurl https://cuongthai.com/courses/ma-lung\n```\nxong https://cuongthai.com/courses/ma-lung nhé'; assert.equal(soatCaCau(SYS, c), c.replace(/ma-lung nhé$/, 'X').replace('/courses/X', '/courses nhé')); });
test('chảy từng mẩu cho đúng kết quả như cả câu', () => {
  const c = 'Có nhé: [khoá Docker cơ bản](https://cuongthai.com/courses/docker), [môn PRN212 của kỳ 5](https://cuongthai.com/courses/prn212)! Mảng a[0] và - [ ] việc.\nTrang web này đề xuất bạn học https://cuongthai.com/courses/laravel, rồi ```js\nx[1]\n``` xong.'; const dung = soatCaCau(SYS, c); assert.match(dung, /courses\/basis-net\)!/); assert.match(dung, /Mình gợi ý bạn học https:\/\/cuongthai\.com\/courses, rồi/);
  for (const n of [1, 2, 3, 7, 19, 64]) { const x = new SoatLink(SYS); let ra = ''; for (let i = 0; i < c.length; i += n) ra += x.day(c.slice(i, i + n)); assert.equal(ra + x.xong(), dung, `mẩu ${n}`); }
});
test('không giữ chữ lại lâu, không chậm với chuỗi dài', () => { const x = new SoatLink(''); assert.equal(x.day('Xin chào bạn nhé '), 'Xin chào bạn nhé '); const t = Date.now(); const y = new SoatLink(''); for (let i = 0; i < 400; i++) y.day('['.repeat(50) + 'a'.repeat(50)); y.xong(); assert.ok(Date.now() - t < 1500); });
test('lời khuyên không gán cho web', () => {
  assert.equal(suaGanLoi('Trang đề xuất bạn học Docker trước.'), 'Mình gợi ý bạn học Docker trước.'); assert.equal(suaGanLoi('Yes. The site recommends learning Docker.'), 'Yes. I suggest learning Docker.');
  for (const c of ['Trang tài liệu Docker khuyên dùng volume.', 'Bạn vào trang Góp ý để đề xuất tính năng.', 'Microsoft recommends this.']) assert.equal(suaGanLoi(c), c);
});
test('tách link', () => { assert.deepEqual(tachLink('https://cuongthai.com/vi/courses/x?a=1#b'), { p: '/courses/x', q: '?a=1#b' }); assert.equal(tachLink('https://cuongthai.com.evil.example/x'), null); assert.equal(tachLink('//evil.example/x'), null); });
