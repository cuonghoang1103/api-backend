/** npx tsx --test frontend/src/components/cuongmini/cuongMiniRobot.test.ts */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { it } from 'node:test';
import { chonMat, chonViec, huongNhin, nghiGiua, trangEm, viecKhiBam } from './dieuKhienRobot';
import { NGU_SAU, laCamOn, laKhuya } from './giacQuan';
import { cuonGiat, docLuu, mucTheoKhung, mucTheoMay } from './mucMay';

const css = fs.readFileSync(new URL('./cuongMiniRobot.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const hinh = fs.readFileSync(new URL('./hinhRobot.tsx', import.meta.url), 'utf8');
const moi = (c: Parameters<typeof chonViec>[1]) => new Set(Array.from({ length: 100 }, (_, i) => chonViec(null, c, i / 100)));
it('việc lúc rảnh: không lặp việc vừa làm, hứng tuyết chỉ có mùa đông, trang học chỉ có trò êm', () => {
  for (let i = 0; i < 100; i += 1) { assert.notEqual(chonViec('sach', { dong: true }, i / 100), 'sach'); assert.notEqual(chonViec(null, {}, i / 100), 'tuyet'); }
  assert.ok(moi({ dong: true }).has('tuyet')); assert.ok(moi({}).size >= 7); assert.deepEqual([...moi({ em: true, dong: true, nhac: true })].sort(), ['ngap', 'sach', 'viet']); assert.ok(moi({ khuya: true }).has('khuya')); assert.ok(moi({ nhac: true }).has('nhunNhay'));
});
it('nhịp: trò đầu sau 9 tới 13 giây, trang học thưa hơn, 75 giây không ai dùng thì ngủ', () => {
  assert.ok(nghiGiua(true, 0) >= 9000 && nghiGiua(true, 1) <= 15_000); assert.ok(nghiGiua(false, 0) >= 20_000 && nghiGiua(false, 1) <= 34_000); assert.ok(nghiGiua(true, 0, true) >= 20_000); assert.ok(NGU_SAU >= 60_000 && NGU_SAU <= 90_000);
  for (const d of ['/courses/linux-bash/learn', '/exam/SWT301', '/exam']) assert.ok(trangEm(d), d); for (const d of ['/', '/courses', '/roadmap/backend', '/chat']) assert.ok(!trangEm(d), d);
});
it('chọc nhiều thì dỗi rồi chóng mặt', () => assert.deepEqual([1, 2, 3, 4, 6, 7, 20].map(viecKhiBam), ['nhot', 'nhot', 'nhay', 'doi', 'doi', 'chong', 'chong']));
it('nhận ra lời cảm ơn và giờ khuya', () => {
  for (const s of ['cảm ơn bạn', 'Cám ơn nhé', 'cam on nha', 'ok thanks!', 'Thank you', 'tks']) assert.ok(laCamOn(s), s); for (const s of ['camera on hay off', 'Giải thích giúp mình', 'thankful là gì']) assert.ok(!laCamOn(s), s);
  const g = (h: number) => laKhuya(new Date(2026, 11, 24, h, 30)); assert.deepEqual([22, 23, 0, 4, 5, 12].map(g), [false, true, true, true, false, false]);
});
it('máy yếu thì xuống mức nhẹ: theo cấu hình và theo khung hình đo được', () => {
  assert.equal(mucTheoMay({ hardwareConcurrency: 4 }), 'nhe'); assert.equal(mucTheoMay({ hardwareConcurrency: 8, deviceMemory: 4 }), 'nhe'); assert.equal(mucTheoMay({ connection: { saveData: true } }), 'nhe'); assert.equal(mucTheoMay({ hardwareConcurrency: 10, deviceMemory: 8 }), 'du');
  assert.equal(mucTheoKhung(Array(90).fill(16.7)), 'du'); assert.equal(mucTheoKhung(Array(45).fill(33)), 'nhe'); assert.equal(mucTheoKhung([...Array(40).fill(16.7), ...Array(8).fill(80)]), 'nhe'); assert.equal(mucTheoKhung([]), 'du');
});
it('đo lúc cuộn: giật liên tục mới hạ mức; lần đo chỉ nhớ một ngày', () => {
  assert.ok(!cuonGiat(Array(40).fill(8.3))); assert.ok(!cuonGiat([...Array(39).fill(16.7), 40])); assert.ok(cuonGiat([...Array(30).fill(16.7), 33, 33, 33])); assert.ok(!cuonGiat([40, 40]));
  const t = 1_800_000_000_000; assert.equal(docLuu(`nhe|${t}`, t + 3600_000), 'nhe'); assert.equal(docLuu(`nhe|${t}`, t + 25 * 3600_000), null); assert.equal(docLuu('rác', t), null); assert.equal(docLuu(null, t), null);
});
it('mắt nhìn theo chuột trong khoảng nhỏ, xa quá thì nhìn thẳng', () => { assert.deepEqual(huongNhin(2000, 0), [0, 0]); const [x, y] = huongNhin(300, -300); assert.ok(x > 0 && x <= 3 && y < 0 && y >= -2.1); });
it('nhẹ máy: keyframes chỉ có transform và opacity, translate không dùng phần trăm, không chọn phần tử trong svg để chạy hoạt hình', () => {
  for (const k of css.matchAll(/@keyframes (cmr-(?!fab)[\w-]+) \{([\s\S]*?\})\s*\}/g)) for (const t of k[2].matchAll(/([a-z-]+)\s*:/g)) assert.match(t[1], /^(transform|opacity)$/, `${k[1]}: ${t[1]}`);
  assert.ok(!/translate[XY]?\([^)]*[\d.]%/.test(css)); assert.ok(!/cmr-[\w-]+ (?:svg|path|rect|circle|ellipse|g)\b[^{]*\{[^}]*animation:/.test(css));
  assert.ok(!/<(?:g|path|rect|circle|ellipse)[^>]*className/.test(hinh), 'phần cử động phải là <Lop>, không gắn lớp vào phần tử svg');
});
it('mọi hoạt hình vô hạn chỉ thuộc lúc nghĩ hoặc lúc trả lời', () => {
  const vo = [...css.matchAll(/([^{}]+)\{[^{}]*infinite[^{}]*\}/g)].map((m) => m[1].trim());
  assert.deepEqual(vo.filter((x) => !/nghi|noi|cmr-den|cmr-mieng|cmr-viet|cmr-dong|cmr-nhap/.test(x)), []);
  for (const m of css.matchAll(/animation:[^;}]*?\s(\d+)(?:\s+(?:alternate|both))*\s*[;}]/g)) assert.ok(Number(m[1]) <= 44, m[0]); // ngủ lâu nhất chừng ba phút là đứng yên
});
it('mặt lúc nghỉ: mắt nửa vầng phẳng chủ web đã chọn, không miệng; phần lớn thời gian có chớp, liếc, cúi hoặc nhắm mắt', () => {
  assert.match(hinh, /MatNghi = .*h22 a2\.5 2\.5 0 0 1 2\.5 2\.5 v4 a13\.5 13\.5/); assert.match(hinh, /return null; \/\/ lúc nghỉ không có miệng/);
  const n = Array.from({ length: 100 }, (_, i) => chonMat(i / 100)); assert.ok(n.filter((m) => m.liec === 'tho').length >= 20); assert.ok(n.every((m) => m.dai <= 3000)); for (const l of ['trai', 'phai', 'xuong']) assert.ok(n.some((m) => m.liec === l), l);
});
