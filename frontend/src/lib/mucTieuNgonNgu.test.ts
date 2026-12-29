/** Chọn khoá theo mục tiêu, nhớ khoá, học tiếp, người học cũ. Chạy từ gốc repo: npx tsx --test frontend/src/lib/mucTieuNgonNgu.test.ts */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { BA_KHOA, type MaTieng } from './tienDoBaKhoa';
import { KHOA_CHINH } from './khoaChinh';
import { bienCua, docNho, dongBoQua, duongVao, ghiChon, ghiHoc, hoiCua, hoatDong, KHOA_HOC, khoaCua, khoaTheo, khoaTiep, KHO_NHO, mocCuaTieng, tenDoiKhoa, tongBai, type NhoKhoa } from './mucTieuNgonNgu';

const doc = (f: string) => readFileSync(`frontend/src/${f}`, 'utf8');
const TIENG: MaTieng[] = ['en', 'ja', 'zh'];
const khongMay = () => null;
const hang = (stage: string, updatedAt: string, muc = 'n1') => ({ stage, kind: 'bai', muc, xong: true, updatedAt });
function khoGia() {
  const m = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } };
  return m;
}

test('câu hỏi: mỗi tiếng 3 tới 4 lựa chọn, tiếng Anh đúng bốn mục tiêu', () => {
  for (const t of TIENG) { const n = hoiCua(t).length; assert.ok(n >= 3 && n <= 4, `${t}: ${n}`); }
  assert.deepEqual(hoiCua('en').map((k) => [k.hoi.vi, k.href]), [
    ['Nói chuyện hằng ngày', '/language/en/giao-tiep'], ['Mình chưa biết gì', '/language/en/nen-tang'], ['Thi IELTS', '/language/en/ielts'], ['Đi làm IT', '/courses/tieng-anh-ky-thuat-di-lam']]);
});

test('khoá nào cũng có trang thật, đủ hai thứ tiếng, khoá chính nằm trong câu hỏi', () => {
  assert.equal(new Set(KHOA_HOC.map((k) => k.ma)).size, KHOA_HOC.length); assert.equal(new Set(KHOA_HOC.map((k) => k.href)).size, KHOA_HOC.length);
  for (const k of KHOA_HOC) {
    for (const c of [k.hoi, k.mo, k.ngan]) for (const nn of ['vi', 'en'] as const) { assert.ok(c[nn].trim(), k.ma); assert.doesNotMatch(c[nn], /[·—→]/, c[nn]); }
    if (k.href.startsWith('/language/')) { const d = k.href.replace(/^\/language\/(en|ja|zh)/, 'frontend/src/app/language/[code]'); assert.ok(existsSync(`${d}/page.tsx`), d); }
    for (const t of k.tap) { const f = `app/language/[code]/${k.href.split('/')[3]}/data.ts`; if (k.tap.length === 1 && t.kho) assert.ok(doc(f).includes(`stage: '${t.stage}'`) && doc(f).includes(`storageKey: '${t.kho}'`), k.ma); }
  }
  for (const t of TIENG) assert.ok(hoiCua(t).some((k) => k.href === KHOA_CHINH[t].href), t);
});

test('biển tiệm tiếng Anh nói cả giao tiếp, không chỉ IELTS', () => {
  assert.match(bienCua('en').vi, /Giao tiếp.*IELTS/); assert.match(bienCua('en').en, /Conversation.*IELTS/);
  assert.match(doc('app/language/pho/ConPho.tsx'), /bienCua\(/);
});

test('người mới: chưa học gì, chưa chọn gì thì được hỏi; chỉ ghé xem một khoá cũng vẫn hỏi', () => {
  const td = hoatDong(khongMay, []);
  assert.equal(khoaTiep('en', {}, td), null); assert.equal(khoaTiep('en', { en: { hoc: { ielts: 5 } } }, td), null);
  assert.equal(duongVao('en', {}, td, false), '/language/en');
});

test('chọn xong thì nhớ, lần sau vào thẳng khoá đó', () => {
  khoGia(); ghiChon('giao-tiep', 1000);
  assert.equal(khoaTiep('en', docNho(), hoatDong(khongMay, []))?.ma, 'giao-tiep'); assert.equal(khoaTiep('ja', docNho(), hoatDong(khongMay, [])), null);
  assert.equal(duongVao('en', docNho(), hoatDong(khongMay, []), false), '/language/en/giao-tiep');
  ghiChon('di-lam-it', 2000); assert.equal(duongVao('en', docNho(), hoatDong(khongMay, []), false), '/courses/tieng-anh-ky-thuat-di-lam');
});

test('người cũ đang học IELTS: vào thẳng IELTS, không bị hỏi, kể cả khi chưa đăng nhập hay chỉ ghé xem khoá khác', () => {
  const may = hoatDong((k) => (k === 'ielts-t3:state' ? '{"done":["a"],"scores":{},"plan":null}' : null), []);
  assert.equal(khoaTiep('en', {}, may)?.ma, 'ielts'); assert.equal(khoaTiep('en', { en: { hoc: { 'giao-tiep': 9e12 } } }, may)?.ma, 'ielts');
  const chu = hoatDong(khongMay, [hang('sach1', '2026-12-01T00:00:00Z')]); assert.equal(khoaTiep('en', {}, chu)?.ma, 'ielts');
  // Không có bài khoá nào nhưng đã học từ, có thẻ đến hạn: vẫn vào khoá chính như trước.
  assert.equal(duongVao('en', {}, hoatDong(khongMay, []), true), KHOA_CHINH.en.href);
});

test('học tiếp = khoá học gần nhất, gộp bản trên máy và máy chủ', () => {
  const td = hoatDong((k) => (k === 'en-giao-tiep:state' ? '{"done":["n1"]}' : null), [hang('sach2', '2026-12-10T00:00:00Z')]);
  assert.equal(khoaTiep('en', {}, td)?.ma, 'ielts');
  assert.equal(khoaTiep('en', { en: { hoc: { 'giao-tiep': Date.parse('2026-12-11T00:00:00Z') } } }, td)?.ma, 'giao-tiep');
  // Chọn Giao tiếp ở máy này, sau đó học IELTS ở máy khác.
  const chon: NhoKhoa = { en: { chon: { ma: 'giao-tiep', luc: Date.parse('2026-12-01T00:00:00Z') } } }; assert.equal(khoaTiep('en', chon, td)?.ma, 'ielts');
  assert.ok(mocCuaTieng('en', chon, td) > mocCuaTieng('ja', chon, td));
});

test('1000 câu nền: tiến độ riêng cũng tính là đang học, bước trong ngày không đếm thành bài', () => {
  const td = hoatDong((k) => (k === 'en-cau-nen:v1' ? '{"the":{},"ngay":{"1":{"xong":true},"2":{"xong":false}},"ngayHoc":[]}' : null), [{ ...hang('caunen1', '2026-12-10T00:00:00Z'), muc: 'cn1' }, { ...hang('caunen1', '2026-12-10T00:00:00Z'), muc: 'cn2-nghe' }]);
  assert.equal(td['cau-nen']?.bai, 1); assert.equal(khoaTiep('en', {}, td)?.ma, 'cau-nen');
});

test('số bài của một tiếng tính mọi khoá', () => {
  const h = [hang('sach1', '2026-12-10T00:00:00Z'), hang('giaotiep1', '2026-12-10T00:00:00Z'), hang('nentang1', '2026-12-10T00:00:00Z')];
  assert.deepEqual(tongBai(hoatDong(khongMay, h)), { en: 3, ja: 0, zh: 0 });
});

test('bản nhớ hỏng hoặc trình duyệt chặn: coi như chưa nhớ, không ném lỗi, không đụng khoá lưu cũ', () => {
  const m = khoGia(); m.set('ielts-v2:state', '{"done":["a"]}'); m.set(KHO_NHO, '{hỏng'); assert.deepEqual(docNho(), {});
  m.set(KHO_NHO, '{"en":{"chon":{"ma":"khoa-ma","luc":1},"hoc":{"ielts":"x"}},"fr":{}}'); assert.equal(khoaTiep('en', docNho(), hoatDong(khongMay, [])), null);
  ghiHoc('sach1', 5); ghiHoc('sach1', 9); dongBoQua('en', 7); assert.deepEqual(docNho().en, { hoc: { ielts: 9 }, boQua: 7 });
  ghiChon('ielts', 10); assert.equal(docNho().en?.hoc?.ielts, 9); assert.equal(m.get('ielts-v2:state'), '{"done":["a"]}'); assert.equal(m.size, 2);
  (globalThis as { localStorage?: unknown }).localStorage = { getItem: () => { throw new Error('chặn'); }, setItem: () => { throw new Error('chặn'); } };
  assert.deepEqual(docNho(), {}); assert.doesNotThrow(() => ghiChon('ielts', 1));
});

test('đường dẫn ra khoá; nút đổi khoá có chữ, kể tên các khoá khác', () => {
  assert.deepEqual(['/language/en/ielts/tap-3', '/language/en/giao-tiep', '/language/ja/jp', '/language/en/vocab', '/language/ja/ielts', '/language'].map((d) => khoaCua(d)?.ma ?? null), ['ielts', 'giao-tiep', 'jp', null, null, null]);
  assert.equal(khoaTheo('ielts').tieng, 'en');
  assert.equal(tenDoiKhoa('en', 'ielts', 'vi'), 'Giao tiếp, Từ số 0'); assert.equal(tenDoiKhoa('en', 'giao-tiep', 'vi'), 'Từ số 0, IELTS'); assert.equal(tenDoiKhoa('en', null, 'en'), 'Conversation, From zero');
});

test('mọi khung của khoá đều có nút đổi khoá, ngay sau lối ra', () => {
  for (const f of ['components/sach-hoc/CoursePage.tsx', 'components/sach-hoc/vo/VoBaiHoc.tsx', 'app/language/[code]/ielts/dia/BanDia.tsx', 'app/language/[code]/ch/tu/TuChu.tsx', 'app/language/[code]/ielts/chung/MenuTren.tsx', 'app/language/[code]/ielts/luyen-them/LuyenThem.tsx', 'app/language/[code]/ielts/kho-de/KhoDe.tsx', 'components/language/ao/AoTieng.tsx'])
    assert.match(doc(f), /<NutDoiNgonNgu lop=[^\n]*\/>\s*<NutDoiKhoa lop=/, f);
});

test('học Nhật gần nhất, chọn Giao tiếp ở tiếng Anh: "Học tiếp" sang ngay tiếng Anh, tiến độ Nhật và IELTS còn nguyên', () => {
  khoGia(); const td = hoatDong(khongMay, [hang('sach1', '2026-12-20T00:00:00Z'), hang('dekiru1', '2026-12-28T00:00:00Z')]);
  assert.ok(mocCuaTieng('ja', docNho(), td) > mocCuaTieng('en', docNho(), td));
  ghiChon('giao-tiep', Date.parse('2026-12-29T00:00:00Z'));
  assert.ok(mocCuaTieng('en', docNho(), td) > mocCuaTieng('ja', docNho(), td));
  assert.equal(duongVao('en', docNho(), td, true), '/language/en/giao-tiep'); assert.equal(khoaTiep('ja', docNho(), td)?.ma, 'dekiru'); assert.equal(td.ielts?.bai, 1);
});

test('sảnh: hộp mở từ "Đổi mục tiêu" chọn được thứ tiếng; tiệm nào đã học cũng có nút "Đổi khoá" nằm ngoài thẻ link, cả kiểu Danh sách và Cổ điển', () => {
  const hop = doc('app/language/muc-tieu/CauHoi.tsx'); assert.match(hop, /BA_KHOA\.map\(\(k\) => <button[^\n]*aria-pressed/);
  const pho = doc('app/language/pho/ConPho.tsx'); assert.match(pho, /<\/Link>\s*\{t\.doi && <button/); assert.match(pho, /<DanhSach [^\n]*onDoi=/);
  assert.match(doc('app/language/DanhSach.tsx'), /t\.doi && <button/);
  const cd = doc('app/language/CoDienNgoaiNgu.tsx'); assert.match(cd, /<DanhSach [^\n]*onDoi=/); assert.match(cd, /<HoiMucTieu [^\n]*doiTieng/);
});

test('dữ liệu ba khoá chính không đổi', () => { for (const k of BA_KHOA) for (const t of k.tap) assert.ok(KHOA_HOC.some((x) => x.href === k.href && x.tap.some((y) => y.stage === t.stage && y.kho === t.kho)), t.stage); });

test('mở khoá khác ra xem thử không đổi khoá đang học; học thật trong khoá đó mới đổi (XEMTHU2912)', () => {
  const td = hoatDong(khongMay, [hang('sach1', '2026-12-20T00:00:00Z'), hang('caunen1', '2026-12-10T00:00:00Z')]);
  // Bản cũ ghi "mo" mỗi lần mở trang; máy người dùng còn giữ số đó, nay phải bị bỏ qua.
  const m = khoGia(); m.set(KHO_NHO, JSON.stringify({ en: { mo: { 'cau-nen': Date.parse('2026-12-29T00:00:00Z') } } }));
  assert.equal(khoaTiep('en', docNho(), td)?.ma, 'ielts');
  ghiHoc('caunen1', Date.parse('2026-12-29T00:00:00Z'));
  assert.equal(khoaTiep('en', docNho(), td)?.ma, 'cau-nen');
  assert.doesNotMatch(doc('components/language/loi-ra/NutDoiKhoa.tsx'), /useEffect|ghiHoc/, 'nút đổi khoá có ở mọi trang: nó không được tự ghi');
});
