/**
 * npx tsx --test src/services/techTrends/hocFeed/mauAnh.test.ts
 *
 * Chặn lại lỗi 21/12/2026: chữ tiêu đề ảnh "Học mỗi ngày" tràn/cắt mép phải
 * (quiz "…có length bằng", thẻ code "…1.000.000") vì ngắt dòng theo số ký tự.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { doRong, ngatDong } from './mauAnh.js';
import { THU_VIEN } from './thuVien.js';
import { dungSvg } from './veAnh.js';

test('tiêu đề quiz emoji (ảnh prod 03/12) xuống dòng TRƯỚC chữ "bằng"', () => {
  const dong = ngatDong('Emoji ngón cái (U+1F44D) có length bằng mấy?', 44, 1080 - 160, 3);
  assert.ok(dong.length >= 2, JSON.stringify(dong));
  assert.ok(!dong[0].endsWith('bằng'), `dòng đầu vẫn ôm "bằng": ${dong[0]}`);
  for (const d of dong) assert.ok(doRong(d, 44) <= 920, `${d} rộng ${doRong(d, 44)}px`);
});

test('tiêu đề thẻ code call stack không chạm mép (≤ 1040 px)', () => {
  const dong = ngatDong('Call stack có giới hạn: 1.000 tầng ổn, 1.000.000 tầng sập', 40, 1200 - 160, 3);
  assert.ok(dong.length >= 2, JSON.stringify(dong));
  for (const d of dong) assert.ok(doRong(d, 40) <= 1040, `${d} rộng ${doRong(d, 40)}px`);
});

test('từ đơn dài hơn cả dòng bị cắt kèm …, không tràn', () => {
  const dong = ngatDong('Siêuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuudài', 44, 300, 2);
  assert.equal(dong.length, 1);
  assert.ok(dong[0].endsWith('…'));
  assert.ok(doRong(dong[0], 44) <= 300);
});

test('quá số dòng ⇒ dòng cuối kết thúc bằng …', () => {
  const dong = ngatDong('một hai ba bốn năm sáu bảy tám chín mười mười một mười hai', 40, 200, 2);
  assert.equal(dong.length, 2);
  assert.ok(dong[1].endsWith('…'));
});

test('chữ đậm rộng hơn chữ thường; có dấu ≈ không dấu', () => {
  assert.ok(doRong('Xin chao', 40, 'dam') > doRong('Xin chao', 40, 'thuong'));
  assert.equal(Math.round(doRong('Xin chào', 40)), Math.round(doRong('Xin chao', 40)));
});

test('mọi bài trong thư viện dựng được SVG (không ném lỗi)', () => {
  for (const bai of THU_VIEN) {
    if (bai.anh.mau === 'anh') continue; // ảnh thật: lớp phủ dựng ở tầng tải ảnh, không qua dungSvg
    const r = dungSvg(bai.anh);
    assert.ok(r.length > 0, bai.id);
    for (const x of r) assert.ok(x.svg.startsWith('<svg'), bai.id);
  }
});
