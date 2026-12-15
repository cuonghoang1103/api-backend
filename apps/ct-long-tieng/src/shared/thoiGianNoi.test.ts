import { describe, expect, it } from 'vitest';
import { docGiay, giaiKhoang, giaiMoc, mmss, tachKhoang, type NguCanhTg } from './thoiGianNoi';

describe('docGiay — mốc người dùng gõ', () => {
  const dung: Array<[string | number, number]> = [
    ['23', 23], ['23s', 23], ['23 s', 23], ['23 giây', 23], ['23 giay', 23], ['23,5s', 23.5], ['23.5 giây', 23.5],
    ['0:23', 23], ['1:05', 65], ['01:05', 65], ['1:02:03', 3723], ['1:05,5', 65.5],
    ['1p05', 65], ['1p5', 65], ['1p', 60], ['2 phút', 120], ['1 phút 5 giây', 65], ['1 phut 5 giay', 65], ['1 phút rưỡi', 90],
    ['phút 1 giây 5', 65], ['phut 1 giay 20', 80], ['1m5s', 65], ['1m', 60], ['2m30', 150], ['1h2m3s', 3723], ['90s', 90],
    ['giây thứ 23', 23], ['giay 23', 23], ['lúc 1:05', 65], ['ở giây 12', 12], [45, 45],
  ];
  for (const [vao, ra] of dung) it(`${JSON.stringify(vao)} ⇒ ${ra}`, () => expect(docGiay(vao)).toBeCloseTo(ra, 5));
  it('không hiểu ⇒ null', () => {
    for (const x of ['', 'abc', 'chỗ đó', -3, NaN, null]) expect(docGiay(x)).toBeNull();
  });
});

describe('tachKhoang', () => {
  it('các kiểu nối', () => {
    expect(tachKhoang('từ 23 tới 32')).toEqual(['23', '32']);
    expect(tachKhoang('23s-32s')).toEqual(['23s', '32s']);
    expect(tachKhoang('0:23–0:32')).toEqual(['0:23', '0:32']);
    expect(tachKhoang('xoá đoạn 1p05 đến 1p10')).toEqual(['1p05', '1p10']);
    expect(tachKhoang('1 phút 40 giây tới 1 phút 45 giây')).toEqual(['1 phut 40 giay', '1 phut 45 giay']);
    expect(tachKhoang("từ chỗ mình nói 'tới' tới hết câu")).toEqual(['cho minh noi "tới"', 'het cau']);
  });
});

describe('giaiMoc / giaiKhoang có ngữ cảnh timeline', () => {
  const tu = [
    { a: 0, b: 0.4, w: ' Docker,' }, { a: 0.5, b: 0.9, w: ' công' }, { a: 0.9, b: 1.2, w: ' cụ' }, { a: 1.2, b: 1.8, w: ' tuyệt.' },
    { a: 2.0, b: 2.4, w: ' Một' }, { a: 2.4, b: 2.8, w: ' cách' }, { a: 2.8, b: 3.2, w: ' là' }, { a: 3.2, b: 3.5, w: ' máy' }, { a: 3.5, b: 3.8, w: ' ảo,' },
    { a: 3.9, b: 4.2, w: ' phần' }, { a: 4.2, b: 4.6, w: ' cứng.' }, { a: 5.0, b: 5.4, w: ' Docker' }, { a: 5.4, b: 5.9, w: ' nhẹ.' },
  ];
  const n: NguCanhTg = { tong: 123.36, dauClip: [0, 30, 65], dauPhat: 64.2, tu };
  it('cảnh thứ N / chỗ cắt thứ N / đầu phát / đầu cuối', () => {
    expect(giaiKhoang({ doan: 'cảnh thứ 2' }, n)).toMatchObject({ a: 30, b: 65 });
    expect(giaiKhoang({ doan: 'canh thu ba' }, n)).toMatchObject({ a: 65, b: 123.36 });
    expect(giaiMoc('chỗ cắt thứ 2', n)).toMatchObject({ t: 65 });
    expect(giaiMoc('chỗ đang đứng', n)).toMatchObject({ t: 64.2 });
    expect(giaiKhoang({ tu: '1:40', den: 'hết' }, n)).toMatchObject({ a: 100, b: 123.36 });
    expect(giaiKhoang({ doan: '5 giây đầu' }, n)).toMatchObject({ a: 0, b: 5 });
    expect(giaiKhoang({ doan: '3s cuối' }, n)).toMatchObject({ a: 120.36, b: 123.36 });
    expect('loi' in giaiKhoang({ doan: 'cảnh thứ 7' }, n)).toBe(true);
  });
  it('khoảng thời gian', () => {
    expect(giaiKhoang({ doan: 'từ 23 tới 32' }, n)).toMatchObject({ a: 23, b: 32 });
    expect(giaiKhoang({ tu: '1p05', den: '1 phút 10 giây' }, n)).toMatchObject({ a: 65, b: 70 });
    expect(giaiKhoang({ tu: 23, den: '0:32' }, n)).toMatchObject({ a: 23, b: 32 });
  });
  it('chỗ nói "…" tới hết câu', () => {
    expect(giaiKhoang({ doan: "từ chỗ mình nói 'máy ảo' tới hết câu" }, n)).toMatchObject({ a: 3.2, b: 4.6 });
    expect(giaiKhoang({ tu: "chỗ nói 'Docker' lần 2", den: 'hết câu' }, n)).toMatchObject({ a: 5.0, b: 5.9 });
    expect(giaiKhoang({ doan: "câu có chữ 'máy ảo'" }, n)).toMatchObject({ a: 2.0, b: 4.6 });
    expect(giaiMoc("chỗ nói 'kubernetes'", n)).toHaveProperty('loi');
  });
  it('lỗi rõ ràng', () => {
    const r = giaiMoc('chỗ đó', n);
    expect('loi' in r && r.loi).toMatch(/Không hiểu mốc/);
    const v = giaiMoc('3:00', n);
    expect('loi' in v && v.loi).toMatch(/vượt quá/);
    expect('loi' in giaiKhoang({ tu: 30, den: 20 }, n)).toBe(true);
  });
  it('mmss', () => {
    expect(mmss(65)).toBe('01:05');
    expect(mmss(23.5)).toBe('00:23.5');
  });
});
