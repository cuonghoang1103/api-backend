/** Bảng "Ngôn ngữ khác" của ba khoá. Chạy từ gốc repo: npx tsx --test frontend/src/lib/tienDoBaKhoa.test.ts */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { BA_KHOA, tiengCua } from './tienDoBaKhoa';
import { hoatDong, tongBai } from './mucTieuNgonNgu';
import { KHOA_CHINH } from './khoaChinh';

const doc = (f: string) => readFileSync(`frontend/src/${f}`, 'utf8');

test('đường, mã tiến độ của ba khoá khớp dữ liệu khoá', () => {
  const tep: Record<string, string[]> = { en: ['ielts/data.ts', 'ielts/tap-2/data.ts', 'ielts/tap-3/data.ts', 'ielts/tap-4/data.ts', 'ielts/tap-5/data.ts'], ja: ['dekiru/data.ts'], zh: ['ch/data.ts'] };
  for (const k of BA_KHOA) {
    assert.equal(k.href, KHOA_CHINH[k.code].href);
    assert.equal(k.tap.length, tep[k.code].length);
    k.tap.forEach((t, i) => {
      const chu = doc(`app/language/[code]/${tep[k.code][i]}`);
      assert.ok(chu.includes(`\n  stage: '${t.stage}'`), t.stage);
      assert.ok(chu.includes(`\n  storageKey: '${t.kho}'`), t.kho);
    });
  }
});

test('số bài đã học: gộp máy và máy chủ, không đếm trùng, không lẫn tập', () => {
  const may: Record<string, string[]> = { 'ielts-v2': ['a', 'b'], 'dekiru-v1': ['x'] };
  const hang = [
    { stage: 'sach1', kind: 'bai', muc: 'b', xong: true }, { stage: 'sach1', kind: 'bai', muc: 'c', xong: true }, { stage: 'sach2', kind: 'bai', muc: 'a', xong: true },
    { stage: 'sach1', kind: 'baitap', muc: 'q', xong: true }, { stage: 'ch1', kind: 'bai', muc: 'z', xong: false }, { stage: 'nentang1', kind: 'bai', muc: 'k', xong: true },
  ];
  const td = hoatDong((k) => JSON.stringify({ done: may[k.replace(':state', '')] ?? [] }), hang);
  assert.equal(td.ielts?.bai, 4); assert.deepEqual(tongBai(td), { en: 5, ja: 1, zh: 0 }); // tính cả khoá Từ số 0
});

test('bản trên máy hỏng ⇒ coi như chưa học', () => {
  for (const x of ['{hỏng', '"a"', '{"done":3}', null]) assert.deepEqual(hoatDong(() => x, []), {});
  assert.equal(hoatDong((k) => (k === 'ielts-v2:state' ? '{"done":["a",3]}' : null), []).ielts?.bai, 1);
});

test('tiếng của trang đang mở', () => {
  assert.deepEqual(['/language/ja/dekiru', '/language/en', '/language', '/language/english/x', '/language/ko'].map(tiengCua), ['ja', 'en', null, null, null]);
});

test('lối ra là nút ĐẦU TIÊN ở mọi khung của ba khoá', () => {
  const dau = (f: string, tu: string) => { const t = doc(f), i = t.indexOf(tu); assert.ok(i >= 0, `${f}: ${tu}`); assert.match(t.slice(i + tu.length).replace(/^[^\n]*>\s*/, ''), /^(<div>\s*)?<NutDoiNgonNgu lop=/, f); };
  dau('components/sach-hoc/CoursePage.tsx', '<div className={s.barInner}');
  dau('components/sach-hoc/vo/VoBaiHoc.tsx', '<header className={s.dau}');
  dau('app/language/[code]/ielts/dia/BanDia.tsx', '<div className={s.nutTren}');
  dau('app/language/[code]/ch/tu/TuChu.tsx', '<div className={s.xa}');
  dau('app/language/[code]/ielts/chung/MenuTren.tsx', '<nav className={s.menu}');
  dau('app/language/[code]/ielts/phong-thi/PhongThi.tsx', '<div className={s.top}');
  dau('components/sach-goc/SachGoc.tsx', '<div className={st.thanhTrong}');
  for (const f of ['app/language/[code]/ielts/kho-de/KhoDe.tsx', 'app/language/[code]/ielts/luyen-them/LuyenThem.tsx', 'components/sach-goc/TaiLieuRieng.tsx', 'components/sach-goc/NgheRieng.tsx', 'components/sach-goc/TaiLieuIeltsTong.tsx']) assert.match(doc(f), /<NutDoiNgonNgu lop=/, f);
});

test('khối có chữ không mang filter (Chromium vẽ sót chữ khi đổi đĩa, đổi ngăn)', () => {
  for (const f of ['tu', 'luyen']) assert.doesNotMatch(/\n\.giay \{([^}]*)\}/.exec(doc(`app/language/[code]/ch/tu/${f}.module.css`))![1], /filter/);
  const css = doc('app/language/[code]/ielts/dia/ban.module.css');
  for (const l of ['ghi', 'lich']) assert.doesNotMatch(new RegExp(`\\n\\.${l} \\{([^}]*)\\}`).exec(css)![1], /filter/);
});
