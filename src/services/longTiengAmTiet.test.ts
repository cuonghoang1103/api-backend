import { test } from 'node:test';
import assert from 'node:assert/strict';
import { amTietSoNguyen, cauVuotDich, chonBan, demAmTiet, docTruongGon, luatAmTiet, rutGonMotLan, type CauDichGon } from './longTiengAmTiet.js';
import { promptDich } from './longTieng.service.js';

test('đếm âm tiết: từ tách theo khoảng trắng, bỏ dấu câu', () => {
  assert.equal(demAmTiet(''), 0);
  assert.equal(demAmTiet('Xin chào các bạn.'), 4);
  assert.equal(demAmTiet('  Hôm nay, ta học… Docker!  '), 6);
  assert.equal(demAmTiet('“Nhanh” — gọn — (đủ ý)?'), 4);
});

test('đếm âm tiết: số đọc thành chữ', () => {
  assert.equal(amTietSoNguyen('0'), 1);
  assert.equal(amTietSoNguyen('5'), 1);
  assert.equal(amTietSoNguyen('10'), 1); // mười
  assert.equal(amTietSoNguyen('15'), 2); // mười lăm
  assert.equal(amTietSoNguyen('21'), 3); // hai mươi mốt
  assert.equal(amTietSoNguyen('100'), 2); // một trăm
  assert.equal(amTietSoNguyen('105'), 4); // một trăm lẻ năm
  assert.equal(amTietSoNguyen('2026'), 7); // hai nghìn không trăm hai mươi sáu
  assert.equal(amTietSoNguyen('1000000'), 2); // một triệu
  assert.equal(amTietSoNguyen('1005'), 6); // một nghìn không trăm lẻ năm
  assert.equal(amTietSoNguyen('0123456789012345'), 16, 'dãy dài ⇒ đọc từng số');
  assert.equal(demAmTiet('Chạy 100 container.'), 1 + 2 + 3);
  assert.equal(demAmTiet('Tăng 50%.'), 1 + 2 + 2);
  assert.equal(demAmTiet('Bản 5.5'), 1 + 3); // năm chấm năm
  assert.equal(demAmTiet('Giá 3,5 triệu'), 1 + 3 + 1);
  assert.equal(demAmTiet('1.000.000 người'), 2 + 1);
});

test('đếm âm tiết: viết tắt + từ tiếng Anh', () => {
  assert.equal(demAmTiet('CPU và RAM'), 3 + 1 + 1);
  assert.equal(demAmTiet('gọi API'), 1 + 3);
  assert.equal(demAmTiet('container'), 3);
  assert.equal(demAmTiet('code Node.js'), 1 + 1 + 2);
  assert.equal(demAmTiet('xe nghe khoai'), 3, 'tiếng Việt không dấu = 1');
  assert.equal(demAmTiet('chip x86'), 1 + 1 + 3);
  assert.equal(demAmTiet('Docker là một công cụ, chạy 100 container.'), 2 + 1 + 1 + 1 + 1 + 1 + 2 + 3);
});

test('đọc amTiet/gon: thiếu hoặc hỏng ⇒ không có trường (trạm cũ y như trước)', () => {
  assert.deepEqual(docTruongGon({}), {});
  assert.deepEqual(docTruongGon({ amTiet: 'x', gon: true }), {});
  assert.deepEqual(docTruongGon({ amTiet: 0, gon: true }), {});
  assert.deepEqual(docTruongGon({ amTiet: 12.4 }), { amTiet: 12 });
  assert.deepEqual(docTruongGon({ amTiet: 12, gon: 'true' }), { amTiet: 12 }, 'gon chỉ nhận true thật');
  assert.deepEqual(docTruongGon({ amTiet: 12, gon: true }), { amTiet: 12, gon: true });
});

test('prompt: không amTiet ⇒ y như bản cũ; có amTiet ⇒ gợi ý mềm; gon ⇒ luật bắt buộc; lượt rút gọn kèm bản trước', () => {
  const cu: CauDichGon[] = [{ i: 0, giay: 3, toiDa: 40, src: 'Hello' }];
  const p0 = promptDich('en', cu, '');
  assert.ok(!p0.includes('ÂM TIẾT'));
  assert.equal(luatAmTiet(cu), '');
  assert.ok(p0.includes('[{"i":0,"giay":3,"toiDa":40,"src":"Hello"}]'), 'JSON câu không thêm khoá lạ');

  const mem = promptDich('en', [{ ...cu[0]!, amTiet: 9 }], '');
  assert.ok(mem.includes('GỢI Ý') && !mem.includes('BẮT BUỘC dịch GỌN'));
  assert.ok(mem.includes('"amTiet":9'));

  const gon = promptDich('en', [{ ...cu[0]!, amTiet: 9, gon: true }], '');
  assert.ok(gon.includes('BẮT BUỘC dịch GỌN') && !gon.includes('GỢI Ý') && !gon.includes('LƯỢT RÚT GỌN'));
  assert.ok(gon.includes('"gon":true'));

  const lai = promptDich('en', [{ ...cu[0]!, amTiet: 9, gon: true, banTruoc: 'một hai', hienTai: 14 }], '');
  assert.ok(lai.includes('LƯỢT RÚT GỌN') && lai.includes('"hienTai":14') && lai.includes('"banTruoc":"một hai"'));
});

test('chọn bản: ưu tiên bản không vượt mà gần đích nhất; không bản nào ≤ đích ⇒ bản ngắn nhất', () => {
  const s = (n: number) => Array.from({ length: n }, () => 'a').join(' ');
  assert.equal(chonBan(10, [s(14), s(9)]), s(9));
  assert.equal(chonBan(10, [s(8), s(10)]), s(10), 'gần đích hơn mà không vượt');
  assert.equal(chonBan(10, [s(14), s(12)]), s(12));
  assert.equal(chonBan(10, [s(12), s(14)]), s(12));
  assert.equal(chonBan(10, [s(14), '']), s(14), 'lượt sau trả rỗng ⇒ giữ bản cũ');
});

test('cauVuotDich: chỉ câu gon vượt > 8 %', () => {
  const s = (n: number) => Array.from({ length: n }, () => 'a').join(' ');
  const cau: CauDichGon[] = [
    { i: 0, giay: 2, toiDa: 30, src: 'x', amTiet: 10, gon: true },
    { i: 1, giay: 2, toiDa: 30, src: 'x', amTiet: 10, gon: true },
    { i: 2, giay: 2, toiDa: 30, src: 'x', amTiet: 10 },
    { i: 3, giay: 2, toiDa: 30, src: 'x' },
  ];
  const ra = new Map([[0, s(10)], [1, s(10)], [2, s(20)], [3, s(20)]]);
  assert.deepEqual(cauVuotDich(cau, ra).map((c) => c.i), [], 'đúng đích / câu không gon ⇒ không hỏi lại');
  ra.set(1, s(11)); // 11 > 10 × 1,08
  assert.deepEqual(cauVuotDich(cau, ra).map((c) => c.i), [1]);
  assert.deepEqual(cauVuotDich(cau, ra, 1.15).map((c) => c.i), [], 'trong ngưỡng 15 %');
});

const s = (n: number) => Array.from({ length: n }, (_, k) => `t${k % 10 === 0 ? 'o' : 'a'}`).join(' ');
const CAU: CauDichGon[] = [
  { i: 0, giay: 3, toiDa: 44, src: 'one', amTiet: 10, gon: true },
  { i: 1, giay: 3, toiDa: 44, src: 'two', amTiet: 10, gon: true },
  { i: 2, giay: 3, toiDa: 44, src: 'three' },
];

test('rút gọn: lần 1 vượt, lần 2 vừa ⇒ nhận bản lần 2, chỉ gọi lại câu vượt, đúng một lần', async () => {
  const ra = new Map([[0, s(15)], [1, s(10)], [2, s(30)]]);
  const goi: CauDichGon[][] = [];
  const kq = await rutGonMotLan(CAU, ra, async (c) => { goi.push(c); return new Map(c.map((x) => [x.i, s(9)])); });
  assert.equal(goi.length, 1);
  assert.deepEqual(goi[0]!.map((x) => x.i), [0]);
  assert.equal(goi[0]![0]!.hienTai, 15);
  assert.equal(goi[0]![0]!.banTruoc, s(15));
  assert.equal(ra.get(0), s(9));
  assert.equal(ra.get(1), s(10), 'câu không vượt giữ nguyên');
  assert.equal(ra.get(2), s(30), 'câu không gon không đụng');
  assert.deepEqual(kq, { soVuot: 1, soLanGoiLai: 1, chiTiet: [{ i: 0, amTiet: 10, truoc: 15, sau: 9 }] });
});

test('rút gọn: lần 2 vẫn vượt ⇒ lấy bản ngắn hơn, KHÔNG gọi lần 3', async () => {
  const ra = new Map([[0, s(16)], [1, s(14)], [2, 'x']]);
  let n = 0;
  const kq = await rutGonMotLan(CAU, ra, async (c) => { n++; return new Map([[0, s(13)], [1, s(18)]].filter(([i]) => c.some((x) => x.i === i)) as Array<[number, string]>); });
  assert.equal(n, 1);
  assert.equal(ra.get(0), s(13), 'bản mới ngắn hơn');
  assert.equal(ra.get(1), s(14), 'bản mới dài hơn ⇒ giữ bản cũ');
  assert.equal(kq.soLanGoiLai, 1);
});

test('rút gọn: không câu nào vượt ⇒ không gọi; lượt gọi lại lỗi ⇒ giữ bản cũ', async () => {
  let n = 0;
  const ra = new Map([[0, s(10)], [1, s(9)], [2, s(40)]]);
  assert.equal((await rutGonMotLan(CAU, ra, async () => { n++; return new Map(); })).soLanGoiLai, 0);
  assert.equal(n, 0);
  const ra2 = new Map([[0, s(20)], [1, s(9)]]);
  await rutGonMotLan(CAU, ra2, async () => { throw new Error('cổng sập'); });
  assert.equal(ra2.get(0), s(20));
});
