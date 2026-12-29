/** Phần thuần của bài đọc (DOCNGHE2912). Từ gốc repo: npx tsx --test frontend/src/lib/baiDoc.test.ts */
import assert from 'node:assert/strict';
import test from 'node:test';
import { boDoc, cacCap, capNhapMon, chamBai, gomCap, gopTu, htmlThanhDoan, locCap, moBai, phutDoc, tachCau, tachDoc, thuocCap, tuSoanSan } from './baiDoc';

const goi = (o: unknown) => `<div data-bai-doc="${JSON.stringify(o).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}"></div>`;

test('ngoặc cách đọc: tách mảnh, bỏ ngoặc', () => {
  assert.deepEqual(tachDoc('{私|わたし}は{学生|がくせい}です。'), [{ chu: '私', doc: 'わたし' }, { chu: 'は' }, { chu: '学生', doc: 'がくせい' }, { chu: 'です。' }]);
  assert.equal(boDoc('{今日|きょう}は{晴|は}れ'), '今日は晴れ');
  assert.deepEqual(tuSoanSan('{我|wǒ}{每天|měitiān}。').map((x) => [x.chu, x.laTu]), [['我', true], ['每天', true], ['。', false]]);
});

test('ghép cách đọc với chỗ cắt từ: không cắt đôi cụm có cách đọc, không mất chữ', () => {
  const tach = (ds: string[]) => () => ds.map((chu) => ({ chu, laTu: chu !== '。' }));
  assert.deepEqual(gopTu('{起|お}きます。', tach(['起き', 'ます', '。'])).map((x) => [x.chu, x.manh]), [['起き', [{ chu: '起', doc: 'お' }, { chu: 'き' }]], ['ます', [{ chu: 'ます' }]], ['。', [{ chu: '。' }]]]);
  assert.deepEqual(gopTu('{今日|きょう}は', tach(['今', '日', 'は'])).map((x) => x.chu), ['今日', 'は']);
  assert.deepEqual(gopTu('{今日|きょう}は', tach(['今', '日は'])).map((x) => x.chu), ['今日は']);
  assert.deepEqual(gopTu('Hello there', (c) => c.split(/( )/).map((x) => ({ chu: x, laTu: x !== ' ' }))).map((x) => x.chu), ['Hello', ' ', 'there']);
});

test('tách câu: nháy và ngoặc đóng đi cùng câu, không cắt giữa lời trích', () => {
  assert.deepEqual(tachCau('He smiled. "Is it far?" he asked. "No, it\'s near," she said. Dr. Lan left at 7.30 a.m. today.', 'en'),
    ['He smiled.', '"Is it far?" he asked.', '"No, it\'s near," she said.', 'Dr. Lan left at 7.30 a.m. today.']);
  assert.deepEqual(tachCau('春です。「行きますか」と聞かれました。「はい。」と答えました。もう一度！', 'ja'), ['春です。', '「行きますか」と聞かれました。', '「はい。」と答えました。', 'もう一度！']);
  assert.deepEqual(tachCau('我说："太好了！"他笑了。', 'zh').join(''), '我说："太好了！"他笑了。');
});

test('bài soạn đủ: đọc được từ khối JSON, phần HTML vẫn là đoạn văn thường', () => {
  const o = { v: 1, tuaViet: 'Một "ngày" <thường>', gioiThieu: 'x', doan: [[{ t: '{私|わたし}です。', v: 'Tôi đây.' }, { t: 'A & B。', v: 'A và B.' }], [{ t: 'はい。', v: 'Vâng.' }]], tuVung: [{ chu: '私', doc: 'わたし', nghia: 'tôi' }] };
  const html = `${goi(o)}<p>私です。A &amp; B。</p><p>はい。</p>`;
  assert.deepEqual(htmlThanhDoan(html), ['私です。A & B。', 'はい。']);
  const b = moBai({ content: html, translation: '<p>Tôi đây. A và B.</p><p>Vâng.</p>' }, 'ja');
  assert.equal(b.tuaViet, 'Một "ngày" <thường>');
  assert.equal(b.doan.length, 2);
  assert.equal(b.doan[0]!.cau[0]!.viet, 'Tôi đây.');
  assert.equal(b.doan[0]!.viet, 'Tôi đây. A và B.');
  assert.ok(b.coCachDoc);
});

test('bài cũ, bài bị sửa tay, khối hỏng: vẫn hiện, dịch theo đoạn khi khớp số đoạn', () => {
  const cu = moBai({ content: '<p>One. Two.</p><p>Three.</p>', translation: '<p>Một. Hai.</p><p>Ba.</p>' }, 'en');
  assert.deepEqual(cu.doan.map((d) => [d.cau.map((c) => c.chu), d.viet]), [[['One.', 'Two.'], 'Một. Hai.'], [['Three.'], 'Ba.']]);
  assert.equal(cu.dichRoi, undefined);
  const lech = moBai({ content: '<p>One.</p>', translation: '<p>Một.</p><p>Hai.</p>' }, 'en');
  assert.deepEqual(lech.dichRoi, ['Một.', 'Hai.']);
  assert.equal(lech.doan[0]!.viet, undefined);
  const g = { v: 1, tuaViet: 'Tựa', doan: [[{ t: 'One.', v: 'Một.' }]] };
  const sua = moBai({ content: `${goi(g)}<p>One more.</p>`, translation: '<p>Thêm một.</p>' }, 'en');
  assert.deepEqual([sua.tuaViet, sua.doan[0]!.cau[0]!.chu, sua.doan[0]!.viet], ['Tựa', 'One more.', 'Thêm một.']);
  for (const h of ['<div data-bai-doc="{hỏng"></div><p>One.</p>', `${goi({ v: 2, doan: [] })}<p>One.</p>`, `${goi({ v: 1, doan: [[{ t: 1 }]] })}<p>One.</p>`]) assert.equal(moBai({ content: h }, 'en').doan[0]!.cau[0]!.chu, 'One.');
  for (const c of [null, undefined, '', { type: 'doc' } as unknown as string]) assert.deepEqual(moBai({ content: c }, 'zh').doan, []);
});

test('cấp: lọc, gom dễ → khó, khoảng cấp thuộc cả hai, bài chưa ghi cấp đứng cuối, giữ thứ tự gốc', () => {
  const ds = [{ id: 1, level: null }, { id: 2, level: 'B1-B2' }, { id: 3, level: 'A1' }, { id: 4, level: 'C1' }, { id: 5, level: 'A1' }, { id: 6, level: 'B2' }];
  assert.deepEqual(thuocCap('B1-B2'), ['B1', 'B2']);
  assert.deepEqual(thuocCap('HSK 3'), ['HSK3']);
  assert.deepEqual(cacCap(ds), ['A1', 'B1', 'B2', 'C1']);
  assert.deepEqual(locCap(ds, 'B2').map((x) => x.id), [2, 6]);
  assert.equal(locCap(ds, null).length, 6);
  assert.deepEqual(gomCap(ds).map((g) => [g.cap, g.bai.map((x) => x.id)]), [['A1', [3, 5]], ['B1', [2]], ['B2', [6]], ['C1', [4]], [null, [1]]]);
  assert.deepEqual(['A1', 'N4', 'HSK2', 'HSK 1', 'B1', 'N3', 'HSK3', null].map(capNhapMon), [true, true, true, true, false, false, false, false]);
});

test('chấm: chỉ tính câu trắc nghiệm, biết còn thiếu câu nào', () => {
  const cau = [{ id: 'a', kind: 'mc', correctIndex: 1 }, { id: 'b', kind: 'mc', correctIndex: 0 }, { id: 'c', kind: 'open' }];
  assert.deepEqual(chamBai(cau, {}), { tong: 2, dung: 0, conThieu: 2, phanTram: 0 });
  assert.deepEqual(chamBai(cau, { a: 1, b: 2 }), { tong: 2, dung: 1, conThieu: 0, phanTram: 50 });
  assert.equal(chamBai([cau[2]!], {}).tong, 0);
});

test('ước phút đọc: ít nhất 1 phút, tăng theo độ dài', () => {
  const b = (t: string) => moBai({ content: `<p>${t}</p>` }, 'zh');
  assert.equal(phutDoc(b('你好。'), 'zh'), 1);
  assert.equal(phutDoc(b('你'.repeat(640)), 'zh'), 4);
});
