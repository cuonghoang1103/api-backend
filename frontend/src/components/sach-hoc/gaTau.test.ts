/**
 * Tuyến tàu của khoá Dekiru: chia chặng, ga đang học, dấu mới, vé tháng, chữ trong phông cắt.
 *   npx tsx --test frontend/src/components/sach-hoc/gaTau.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { OUTLINE } from '../../app/language/[code]/dekiru/tenBai';
import { MANIFEST } from '../../app/language/[code]/dekiru/bai/manifest';
import { isReady } from './manifest';
import { buildIcs, schedule } from './lichHoc';
import { chamMcq } from './tracNghiem';
import { CACH_DOC } from '../../app/language/[code]/dekiru/ga/tenGa';
import { CAU_LED, CAU_LED_HET, CHU, CHU_NHAT, ngayNgan } from '../../app/language/[code]/dekiru/ga/chu';
import { khoiLuong, lichGoiY, tinhVe } from './lichHoc';
import { boRuby, changCua, chiaChang, dauMoi, dungGa, gaDangHoc, tachTen, phimDapAn, tienDoGa } from '../../app/language/[code]/dekiru/ga/tuyen';

// Cùng cách dựng với data.ts › DAYS (data.ts kéo theo React nên không nạp ở đây).
const DAYS = OUTLINE.map(({ n, title }) => ({ n: n + 1, title, lessons: MANIFEST[n]?.lessons ?? [] }));
const GA = dungGa(DAYS);
const doneTru = (n: number) => DAYS.filter((d) => d.n < n).flatMap((d) => d.lessons.filter(isReady).map((l) => l.id));

test('bảng cách đọc khớp tên bài trong tenBai.ts (đổi tên bài thì phải đổi bảng)', () => {
  assert.equal(CACH_DOC.length, DAYS.length);
  DAYS.forEach((d, i) => {
    const { jp } = tachTen(d.title ?? '');
    if (jp) assert.equal(boRuby(CACH_DOC[i][0]), jp, `Bài ${i}`);
    assert.ok(GA[i].vi && GA[i].en && GA[i].romaji, `Bài ${i} thiếu nghĩa hoặc romaji`);
    // Mọi chữ Hán đều có cách đọc.
    assert.doesNotMatch(CACH_DOC[i][0].replace(/\{[^}]+\}/g, ''), /[\u4e00-\u9fff]/, `Bài ${i} còn chữ Hán chưa có furigana`);
  });
});

test('tên ga: bỏ phần ngữ pháp, phần giải thích dài', () => {
  assert.deepEqual(tachTen('旅行の計画 — Kế hoạch du lịch · N4: 〜ば, 〜なら'), { jp: '旅行の計画', vi: 'Kế hoạch du lịch' });
  assert.equal(GA[0].vi, 'Bảng chữ cái');
  assert.equal(GA[0].jp, 'ひらがな・カタカナ');
  assert.equal(GA[38].vi, 'Đọc hiểu');
  assert.equal(GA[56].vi, 'Kho từ vựng N3 bổ sung theo chủ đề');
});

test('chia chặng theo dữ liệu khoá: liền mạch, không sót ga', () => {
  const c = chiaChang(GA);
  assert.deepEqual(c.map((x) => [x.ma, x.ga[0].so, x.ga[x.ga.length - 1].so]), [['N5', 0, 15], ['N4', 16, 25], ['N3', 26, 40], ['N2', 41, 55], ['kho', 56, 57]]);
  assert.deepEqual(c.flatMap((x) => x.ga), GA);
  assert.equal(changCua('語彙 N3 — Kho từ'), 'kho');
});

test('ga đang học: người mới, học dở, nhảy cóc, học hết', () => {
  const dang = (done: string[]) => gaDangHoc(GA, tienDoGa(DAYS, done, isReady))?.so ?? null;
  assert.equal(dang([]), 0);
  assert.equal(dang(doneTru(13)), 12);
  assert.equal(dang([...doneTru(3), ...DAYS[9].lessons.map((l) => l.id)]), 2, 'học trước Bài 9 thì vẫn đứng ở Bài 2');
  assert.equal(dang(doneTru(999)), null);
  const motMuc = tienDoGa(DAYS, [DAYS[0].lessons[0].id], isReady).get(1)!;
  assert.equal(motMuc.xong, 1);
  assert.equal(motMuc.daQua, false);
});

test('bài chưa soạn mục nào thì không bao giờ tính là đã qua', () => {
  assert.equal(tienDoGa([{ n: 1, lessons: [] }], [], isReady).get(1)!.daQua, false);
});

test('dấu mới: lần đầu mở trang không coi dấu cũ là mới', () => {
  assert.deepEqual(dauMoi([1, 2, 3], null), []);
  assert.deepEqual(dauMoi([1, 2, 3], [1, 2]), [3]);
  assert.deepEqual(dauMoi([1], [1, 2]), []);
});

test('vé tháng: đếm đúng ngày của bài cuối', () => {
  // 22/12/2026 là thứ Ba.
  assert.deepEqual(tinhVe([2], '2026-12-22', '2026-12-22', 1), { moiTuan: 1, tuan: 1, den: '2026-12-22' });
  assert.deepEqual(tinhVe([2, 4], '2026-12-22', '2026-12-22', 3), { moiTuan: 2, tuan: 2, den: '2026-12-29' });
  // Ngày bắt đầu đã qua ⇒ đếm từ hôm nay; còn ở phía trước ⇒ đếm từ ngày đó.
  assert.equal(tinhVe([1], '2026-01-01', '2026-12-22', 1)!.den, '2026-12-28');
  assert.equal(tinhVe([1], '2027-02-01', '2026-12-22', 1)!.den, '2027-02-01');
  // Trùng với cách xếp lịch của khung (schedule) với mọi nhịp học.
  for (const thu of [[0], [1, 3, 5], [1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6]]) {
    for (const con of [1, 7, 23, 56]) {
      const lich = schedule({ start: '2026-12-22', days: thu, time: '20:00' }, con);
      assert.equal(tinhVe(thu, '2026-12-22', '2026-12-22', con)!.den, lich[con - 1], `${thu} × ${con}`);
    }
  }
});

test('vé tháng: thiếu dữ kiện hoặc hết bài thì không đoán', () => {
  assert.equal(tinhVe([], '2026-12-22', '2026-12-22', 5), null);
  assert.equal(tinhVe([1], '', '2026-12-22', 5), null);
  assert.equal(tinhVe([1], '2026-12-22', '', 5), null);
  assert.equal(tinhVe([1], '2026-12-22', '2026-12-22', 0), null);
});

test('lịch 1 ngày mỗi tuần đủ 58 buổi, tệp lịch dựng được (trước đây buổi cuối không có ngày)', () => {
  const plan = { start: '2026-12-22', days: [1], time: '20:00' };
  assert.equal(schedule(plan, 58).length, 58);
  assert.equal(buildIcs(plan, DAYS.map((d) => ({ n: d.n, title: d.title ?? '' })), 'https://x', 't', 's').match(/BEGIN:VEVENT/g)!.length, 58);
});

test('phông cắt có đủ chữ Nhật của trang (thiếu thì chạy scripts/phong-ga-nhat.sh)', () => {
  const co = new Set(readFileSync(new URL('../../app/language/[code]/dekiru/ga/phong/chu-nhat.txt', import.meta.url), 'utf8'));
  const can = [...GA.flatMap((g) => [g.jp, g.ruby, CAU_LED(g.jp)]), CAU_LED_HET, ...Object.values(CHU_NHAT), CHU.vi.tuyen, CHU.en.tuyen].join('');
  assert.deepEqual([...new Set(can)].filter((x) => /[\u3000-\u30ff\u4e00-\u9fff\uff01-\uff5e]/.test(x) && !co.has(x)), []);
});

test('hai ngôn ngữ đủ khoá, ngày viết theo từng thứ tiếng', () => {
  assert.deepEqual(Object.keys(CHU.en), Object.keys(CHU.vi));
  assert.equal(ngayNgan('2026-12-22', 'vi'), 'T3, 22/12/2026');
  assert.equal(ngayNgan('2026-12-22', 'en'), 'Tue, 22 Dec 2026');
});

test('lịch gợi ý và khối lượng: một cách tính cho mọi phong cách học (WEB-55)', () => {
  const mot = (n: number, phut: number, title = 'x') => ({ n, title, lessons: [{ id: `b${n}`, kind: 'vocab', title: '', goal: '', minutes: phut, ready: true }] }) as never;
  const dai = { days: [mot(1, 1140), mot(2, 1140), mot(3, 60, '語彙 kho')], buoiPhu: (d: { title?: string }) => (d.title ?? '').startsWith('語彙') };
  assert.deepEqual(lichGoiY(dai, '2026-12-22'), { start: '2026-12-22', days: [2], time: '20:00' });
  assert.deepEqual(khoiLuong(dai, []), { conLai: 2, gioMoiBai: 19, gioChinh: 19 });
  assert.deepEqual(khoiLuong(dai, ['b1']), { conLai: 1, gioMoiBai: 19, gioChinh: 19 });
  const ngan = { days: [mot(1, 255), mot(2, 255)] };
  assert.deepEqual(lichGoiY(ngan, '2026-12-22').days, [1, 2, 3, 4, 5]);
  assert.equal(khoiLuong(ngan, []).gioMoiBai, 4.5);
  const l = (id: string, kind: string, minutes: number) => ({ id, kind, title: '', goal: '', minutes, ready: true });
  const du = { days: [{ n: 1, title: 'x', lessons: [l('b1-tu', 'vocab', 240), l('b1-on', 'review', 60), l('lt-b1', 'homework', 60), l('slot-1', 'kana', 60)] }] as never };
  assert.deepEqual(khoiLuong(du, []), { conLai: 1, gioMoiBai: 7, gioChinh: 4 }, 'ôn tập, luyện thêm và bản theo buổi ở lớp không tính vào phần chính');
  assert.deepEqual(lichGoiY(dai, null).days, [], 'máy chủ chưa biết hôm nay ⇒ không đoán');
  // Hai phong cách không được tự tính riêng, không ghi cứng số tuần hay số phút.
  for (const f of ['components/sach-hoc/KeHoach.tsx', 'app/language/[code]/dekiru/ga/GaTongQuan.tsx']) {
    const t = readFileSync(`frontend/src/${f}`, 'utf8');
    assert.match(t, /khoiLuong\(course, done\)/, f); assert.match(t, /lichGoiY\(course/, f); assert.match(t, /tinhVe\(/, f);
    assert.doesNotMatch(t, /60–90|days: \[1, 2, 3, 4, 5\]/, f);
  }
});

test('cổng soát vé: phím chọn đáp án', () => {
  assert.deepEqual(['1', '4', '5', 'a', 'D', 'e', 'Tab', ' ', 'あ', '0'].map((p) => phimDapAn(p, 4)), [0, 3, null, 0, 3, null, null, null, null, null]);
});

test('chấm trắc nghiệm: chỉ có điểm khi làm hết, làm tròn phần trăm', () => {
  const de = [{ correct: 0 }, { correct: 2 }, { correct: 1 }];
  assert.deepEqual(chamMcq(de, {}), { dung: 0, diem: null });
  assert.deepEqual(chamMcq(de, { 0: 0, 2: 3 }), { dung: 1, diem: null });
  assert.deepEqual(chamMcq(de, { 0: 0, 1: 2, 2: 3 }), { dung: 2, diem: 67 });
});
