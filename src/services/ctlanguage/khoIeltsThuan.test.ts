/**
 * Kho đề IELTS Nói + Viết — luật thuần + kiểm toàn bộ kho đã ghép.
 *   npx tsx --test src/services/ctlanguage/khoIeltsThuan.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  capTrung, deNoiTuThe, demTu, idDeNoiKho, kiemDeViet, kiemTheNoi, soLechTask1, trungTrongKho,
  type DeVietKho, type TheNoiKho,
} from './khoIeltsThuan.js';
import { kiemDeNoi } from './thiNoiThuan.js';
import { napKhoIelts, THU_MUC_KHO_IELTS } from './khoIelts.js';

const chu = (n: number, cau = 'I really enjoyed the experience because it taught me something new about myself') =>
  Array.from({ length: Math.ceil(n / demTu(cau)) }, () => cau).join('. ').split(' ').slice(0, n).join(' ');
const pt = (tc: string[]) => tc.map((t) => `**${t}** nhận xét cụ thể về bài`);
const ss = (tc: string[]) => tc.map((t) => ({ tieuChi: t, band7: 'Bài 7 lặp từ nối "and then" nhiều lần.', band8: 'Bài 8 nối ý bằng tham chiếu "that moment".' }));
const lv = [1, 2, 3, 4].map((i) => ({ sai: `He go there ${i}`, dung: `He goes there ${i}`, viSao: 'Chủ ngữ số ít ⇒ động từ thêm -s.' }));

function theMau(): TheNoiKho {
  const dau = 'Describe a teacher who changed the way you study.';
  const p1 = ['Do you enjoy studying?', 'What subject do you find easiest?', 'Do you prefer studying alone?', 'Has the way you study changed?'];
  const p3 = ['Why do some students lose motivation?', 'To what extent should teachers be strict?', 'What would happen if exams were abolished?', 'Will teachers be replaced by software?'];
  return {
    id: 'noi-999', nhom: 'nguoi', ten: 'A teacher who changed how you study', tenVi: 'Một thầy cô thay đổi cách bạn học',
    moTa: 'Part 1: studying · Part 2: a teacher · Part 3: education and motivation',
    part1: [{ chuDe: 'Studying', cau: p1 }],
    part2: { cueCard: `${dau}\n\nYou should say:\n• who the teacher was\n• what they taught\n• what they did differently\n\nand explain how it changed the way you study.`, goiY: ['a', 'b', 'c'], cauChot: ['Do you still keep in touch with this teacher?'] },
    part3: [{ chuDe: 'Motivation', cau: p3.slice(0, 2) }, { chuDe: 'The future of teaching', cau: p3.slice(2) }],
    mau: [
      { part: 2, cau: dau, band: 'Band 7.0', s: chu(270), phanTich: pt(['FC', 'LR', 'GRA', 'P']) },
      { part: 2, cau: dau, band: 'Band 8.0', s: chu(280), phanTich: pt(['FC', 'LR', 'GRA', 'P']) },
      { part: 1, cau: p1[0]!, band: 'Band 8.0', s: chu(50), phanTich: pt(['FC', 'LR', 'GRA', 'P']) },
      { part: 3, cau: p3[0]!, band: 'Band 8.0', s: chu(120), phanTich: pt(['FC', 'LR', 'GRA', 'P']) },
      { part: 3, cau: p3[1]!, band: 'Band 8.0', s: chu(120), phanTich: pt(['FC', 'LR', 'GRA', 'P']) },
    ],
    soSanh78: ss(['FC', 'LR', 'GRA', 'P']),
    tuNangBand: Array.from({ length: 8 }, (_, i) => ({ en: `cụm ${i}`, vi: `nghĩa ${i}`, viDu: 'She has a knack for explaining things.' })),
    loiNguoiViet: lv,
  };
}

function t1Mau(bai8: string): DeVietKho {
  return {
    id: 'viet1-999', task: 1, dang: 'line', chuDe: 'transport', ten: 'Cars and bikes in one city, 2000–2020',
    de: 'The graph below shows the number of cars and bicycles in one city between 2000 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.',
    deVi: 'Biểu đồ cho thấy số ô tô và xe đạp ở một thành phố từ 2000 đến 2020.',
    figure: { kind: 'line', title: 'Cars and bicycles in one city', unit: 'thousands', note: 'Số liệu tự đặt cho bài luyện.', categories: ['2000', '2010', '2020'],
      series: [{ name: 'Cars', values: [40, 55, 70] }, { name: 'Bicycles', values: [90, 60, 35] }] },
    moTaSo: 'Cars 40 (2000), 55 (2010), 70 (2020); bicycles 90, 60, 35 (thousands).',
    danY: [{ phan: 'Intro', y: 'a' }, { phan: 'Overview', y: 'b' }, { phan: 'Body', y: 'c' }],
    tuVung: Array.from({ length: 8 }, (_, i) => ({ en: `rise ${i}`, vi: `tăng ${i}` })),
    mau: [
      { band: 'Band 7.0', s: bai8, nhanXet: pt(['TA', 'CC', 'LR', 'GRA']) },
      { band: 'Band 8.0', s: bai8, nhanXet: pt(['TA', 'CC', 'LR', 'GRA']) },
    ],
    soSanh78: ss(['TA', 'CC', 'LR', 'GRA']), loiNguoiViet: lv,
  };
}
const BAI_T1 = `The line graph compares the number of cars and bicycles in one city between 2000 and 2020.\n\nOverall, cars became steadily more common while bicycles declined sharply, so that by 2020 the two had swapped places.\n\n`
  + `In 2000 there were 40 thousand cars, a figure that rose to 55 thousand in 2010 and 70 thousand in 2020, an increase of 30 thousand. `
  + `Bicycles, by contrast, fell from 90 thousand to 60 thousand and then to just 35 thousand.\n\n${chu(110, 'The gap between the two types of vehicle narrowed and then reversed over the period shown')}`;

test('demTu: gộp từ có dấu nháy, gạch nối, số có dấu phẩy', () => {
  assert.equal(demTu("I'd say it's well-known: 2,500 people (38%)."), 7);
});

test('soLechTask1: chấp nhận số trong hình, hiệu hai số, xấp xỉ có "about"; bắt số bịa', () => {
  const d = t1Mau(BAI_T1);
  assert.deepEqual(soLechTask1(d, 'rose from 40 to 70, an increase of 30, then about 36 bicycles in 2020'), []);
  assert.deepEqual(soLechTask1(d, 'cars reached 75 thousand in 2020'), [75]);
  assert.deepEqual(soLechTask1(d, 'bicycles fell by 48%'), [48]);
  assert.deepEqual(soLechTask1(d, 'bicycles fell by 61%'), []); // (35-90)/90 = -61%
});

test('kiemDeViet: đề Task 1 hợp lệ; pie cộng ≠ 100 và số bịa bị chặn', () => {
  const d = t1Mau(BAI_T1);
  assert.deepEqual(kiemDeViet(d).loi, []);
  const sai = t1Mau(BAI_T1.replace('70 thousand in 2020', '72 thousand in 2020'));
  assert.ok(kiemDeViet(sai).loi.some((l) => l.includes('KHÔNG khớp') && l.includes('72')));
  const pie: DeVietKho = { ...d, dang: 'pie', figure: { kind: 'pie', title: 'Share of trips', note: 'Số liệu tự đặt cho bài luyện.', slices: [{ label: 'a', value: 50 }, { label: 'b', value: 30 }, { label: 'c', value: 15 }] } };
  assert.ok(kiemDeViet(pie).loi.some((l) => l.includes('cộng ra 95')));
});

test('kiemDeViet: Task 2 cần câu lệnh chuẩn, TR thay TA, bài ≥ 250 từ', () => {
  const bai = Array.from({ length: 4 }, () => chu(70)).join('\n\n');
  const d: DeVietKho = {
    id: 'viet2-999', task: 2, dang: 'opinion', chuDe: 'transport', ten: 'Free public transport for everyone',
    de: 'Some people think public transport should be free for everyone.\n\nTo what extent do you agree or disagree?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words.',
    deVi: 'Có người cho rằng giao thông công cộng nên miễn phí cho mọi người.',
    danY: [{ phan: 'Intro', y: 'a' }, { phan: 'Body 1', y: 'b' }, { phan: 'Body 2', y: 'c' }, { phan: 'Conclusion', y: 'd' }],
    tuVung: Array.from({ length: 8 }, (_, i) => ({ en: `fare ${i}`, vi: `vé ${i}` })),
    mau: [{ band: 'Band 7.0', s: bai, nhanXet: pt(['TR', 'CC', 'LR', 'GRA']) }, { band: 'Band 8.0', s: bai, nhanXet: pt(['TR', 'CC', 'LR', 'GRA']) }],
    soSanh78: ss(['TR', 'CC', 'LR', 'GRA']), loiNguoiViet: lv,
  };
  assert.deepEqual(kiemDeViet(d).loi, []);
  const ngan = { ...d, mau: [{ ...d.mau[0]!, s: chu(200) }, d.mau[1]!] };
  assert.ok(kiemDeViet(ngan).loi.some((l) => /dài 200 từ/.test(l)));
});

test('kiemTheNoi: thẻ hợp lệ; thiếu bài band 7 / Part 2 quá ngắn bị chặn', () => {
  const t = theMau();
  assert.deepEqual(kiemTheNoi(t).loi, []);
  assert.ok(kiemTheNoi({ ...t, mau: t.mau.filter((m) => m.band !== 'Band 7.0') }).loi.some((l) => l.includes('band 7')));
  const ngan = { ...t, mau: t.mau.map((m) => (m.part === 2 && m.band === 'Band 8.0' ? { ...m, s: chu(180) } : m)) };
  assert.ok(kiemTheNoi(ngan).loi.some((l) => /dài 180 từ/.test(l)));
});

test('chống trùng: hai thẻ cùng ý bị bắt, khác ý thì không', () => {
  const c = capTrung([
    { id: 'a', text: 'Describe a teacher who changed the way you study.' },
    { id: 'b', text: 'Describe a teacher who changed the way you studied.' },
    { id: 'c', text: 'Describe a river or lake you have visited.' },
  ], 0.6);
  assert.deepEqual(c.map((x) => `${x.a}-${x.b}`), ['a-b']);
});

test('deNoiTuThe: thẻ kho ⇒ kịch bản giám khảo hợp lệ của phòng thi nói', () => {
  const de = deNoiTuThe(theMau());
  assert.equal(de.id, idDeNoiKho('noi-999'));
  assert.equal(de.cap, 'IELTS-NOI-KHO');
  assert.equal(de.nguon, 'noi-999');
  assert.deepEqual(kiemDeNoi(de), []);
  assert.equal(de.buoc.filter((b) => b.kieu === 'the').length, 1);
});

test('kho đã ghép: mọi tệp hợp lệ, id = tên tệp, không trùng đề, kịch bản giám khảo dựng được', () => {
  const tep = (d: string) => { try { return fs.readdirSync(path.join(THU_MUC_KHO_IELTS, d)).filter((f) => f.endsWith('.json')); } catch { return []; } };
  const kho = napKhoIelts();
  assert.equal(kho.noi.size, tep('noi').length, 'có thẻ Nói không hợp lệ bị bỏ khi nạp — chạy scripts/ctlanguage-kiem-kho-ielts.mts');
  assert.equal(kho.viet.size, tep('viet').length, 'có đề Viết không hợp lệ bị bỏ khi nạp — chạy scripts/ctlanguage-kiem-kho-ielts.mts');
  assert.deepEqual(trungTrongKho([...kho.noi.values()], [...kho.viet.values()]), []);
  for (const t of kho.noi.values()) assert.deepEqual(kiemDeNoi(deNoiTuThe(t)), [], t.id);
});
