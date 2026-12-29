import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { CAC_CHU_DE_HOI_DAP, chuDeHoiDap, moHoiDap } from '../../frontend/src/lib/hoiDap';
// @ts-expect-error tệp .mjs thuần, không có khai báo kiểu
import { sinhChuDe } from './sinh-chu-de-hoi-dap.mjs';
// @ts-expect-error tệp .mjs thuần, không có khai báo kiểu
import { THU_MUC_HOI_DAP, bamHoiDap, docBanGocHoiDap, docKhoHoiDap, goiHoiDap, quyetDinhHoiDap } from './hoiDapGoi.mjs';

interface Cau { cap: 'A2' | 'B1' | 'B2'; hoi: string; nghiaHoi: string; ngan: string; nghiaNgan: string; day: string; nghiaDay: string; meo: string }
const KHO = docKhoHoiDap('en') as Cau[];
const VIET = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
const soTu = (s: string) => s.split(/\s+/).length;
const tron = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

test('hỏi đáp: đủ phần, đúng tiếng ở từng cột, độ dài hợp cấp', () => {
  const TRAN = { A2: 36, B1: 50, B2: 70 };
  for (const c of KHO) {
    for (const s of [c.hoi, c.ngan, c.day]) { assert.doesNotMatch(s, VIET, s); assert.match(s, /[.?!]"?$/, s); }
    for (const s of [c.nghiaHoi, c.nghiaNgan, c.nghiaDay, c.meo]) assert.match(s, VIET, `${c.hoi}: ${s}`);
    for (const s of Object.values(c)) { assert.equal(s, s.trim()); assert.equal(s, s.normalize('NFC')); assert.doesNotMatch(s, /[\n\uFFFD“”’–—]| {2,}/, s); }
    assert.ok(soTu(c.ngan) <= 20, `${c.hoi}: câu ngắn ${soTu(c.ngan)} từ`);
    assert.ok(soTu(c.day) > soTu(c.ngan) && soTu(c.day) <= TRAN[c.cap], `${c.hoi}: câu đầy đủ ${soTu(c.day)} từ`);
  }
});

test('hỏi đáp tiếng Anh: đủ 160 câu, chia A2, B1, B2', () => {
  const dem = KHO.reduce<Record<string, number>>((o, c) => ({ ...o, [c.cap]: (o[c.cap] ?? 0) + 1 }), {});
  assert.deepEqual(dem, { A2: 54, B1: 62, B2: 44 });
});

test('không trùng câu hỏi, kể cả với câu Anh mà seed nạp ở mỗi lần đưa lên', () => {
  const nguon = readFileSync(path.join(THU_MUC_HOI_DAP, '../../../prisma/seed.my-language.ts'), 'utf8');
  const doan = nguon.slice(nguon.indexOf('const EN_QNA'), nguon.indexOf('const JA_ALPHABET'));
  const cu = [...doan.matchAll(/"question": "((?:[^"\\]|\\.)*)"/g)].map((m) => tron(JSON.parse(`"${m[1]}"`)));
  assert.ok(cu.length >= 23);
  const tat = [...cu, ...KHO.map((c) => tron(c.hoi))];
  assert.deepEqual(tat.filter((x, i) => tat.indexOf(x) !== i), []);
});

test('đóng gói rồi trang mở ra đúng bản soạn; câu cũ hay đã sửa tay thì hiện như trước', () => {
  for (const c of KHO) {
    const { cap, hoi, ...con } = c as Cau & { tua: string };
    const d = goiHoiDap(c);
    assert.deepEqual([d.level, d.question], [cap, hoi]);
    assert.deepEqual({ ...moHoiDap(d), tua: hoi }, con);
    assert.doesNotMatch(d.answer, VIET, 'loa đọc cả cột này, app iOS chỉ hiện cột này');
  }
  const d = goiHoiDap(KHO[0]);
  for (const x of [{ answer: 'One.\n\nTwo.', meaningVi: null }, { ...d, answer: 'One.' }, { ...d, meaningVi: 'Một.' }, { ...d, answer: `${d.answer}\n\nThree.` }]) assert.equal(moHoiDap(x), null);
});

test('mọi câu đang soạn đã có băm trong _goc.json (chưa có thì chạy node scripts/ctlanguage/bam-hoi-dap.mjs)', () => {
  const goc = docBanGocHoiDap().en as Record<string, string[]>;
  assert.deepEqual(KHO.filter((c) => goc[c.hoi]?.at(-1) !== bamHoiDap(goiHoiDap(c))[0]).map((c) => c.hoi), []);
});

test('nạp lại không ghi gì; bản cũ do script ghi thì cập nhật; câu có sẵn hay đã sửa tay không bị đè', () => {
  const moi = goiHoiDap(KHO[0]), bamCu = bamHoiDap(moi);
  assert.equal(quyetDinhHoiDap(undefined, moi, bamCu).viec, 'them');
  assert.deepEqual(quyetDinhHoiDap({ id: 1, ...moi }, moi, bamCu), { viec: 'giong', data: {} });
  const moi2 = { ...moi, meaningVi: `${moi.meaningVi} Thêm.` };
  const q = quyetDinhHoiDap({ id: 1, ...moi }, moi2, [...bamCu, ...bamHoiDap(moi2)]);
  assert.deepEqual([q.viec, Object.keys(q.data)], ['sua', ['meaningVi']]);
  const tay = { id: 1, level: null, answer: 'x', meaningVi: null };
  assert.deepEqual([quyetDinhHoiDap(tay, moi, bamCu).viec, quyetDinhHoiDap(tay, moi, undefined, true).viec], ['boQua', 'sua']);
  assert.deepEqual(docKhoHoiDap('xx'), []);
});

test('hỏi đáp: câu nào cũng thuộc một chủ đề để lọc, tệp sinh khớp với tệp soạn', () => {
  assert.equal(readFileSync(path.join(THU_MUC_HOI_DAP, '../../../frontend/src/lib/hoiDapChuDe.gen.ts'), 'utf8'), sinhChuDe());
  assert.deepEqual(CAC_CHU_DE_HOI_DAP, ['gioi-thieu', 'cong-viec-it', 'phong-van', 'quay-vlog', 'day-hoc', 'doi-song']);
  for (const c of KHO) assert.ok(chuDeHoiDap(c.hoi), c.hoi);
  assert.equal(chuDeHoiDap('How old are you?'), null);
});
