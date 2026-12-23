import test from 'node:test';
import assert from 'node:assert/strict';
import { altAnhSlide } from './altAnhSlide';
import { sanitizeHtml } from './utils';
import { docSlide } from '../components/academy/docSlide';
import { slide } from '../../../content/courses/docker/_slides.mjs';

const CAP = slide('dk-00', 3, ['A "box" & more', 'Một "thùng" & hơn nữa']) as string;

test('chú thích là chuỗi: HTML y như trước giờ, từng byte', () => {
  assert.equal(slide('dk-00', 3, 'Một "thùng"'), '<div class="anh-slide"><img src="https://media.cuongthai.com/images/academy/DK/v1/dk-00/003.webp" alt="DK-00 slide 3: Một &quot;thùng&quot;" loading="lazy" width="1280" height="720" /><p class="chu-thich">📑 DK-00 · slide 3 — Một "thùng"</p></div>');
  assert.equal(altAnhSlide(slide('dk-00', 3, 'Một'), 'en'), slide('dk-00', 3, 'Một'));
});

test('cặp EN/VI: một thẻ ảnh, alt theo ngôn ngữ đang đọc, trước và sau khi lọc XSS', () => {
  assert.equal(CAP.match(/<img/g)?.length, 1);
  for (const h of [CAP, sanitizeHtml(CAP)]) {
    assert.equal(altAnhSlide(h, 'vi'), h);
    assert.deepEqual(docSlide(h).map((s) => s.ten), ['Một "thùng" & hơn nữa']);
    assert.deepEqual(docSlide(altAnhSlide(h, 'en')).map((s) => [s.bo, s.so, s.ten]), [['DK-00', 3, 'A "box" & more']]);
  }
});

test('cặp thiếu một vế thì báo lỗi lúc dựng bài', () => {
  assert.throws(() => slide('dk-00', 3, ['A', '']));
  assert.throws(() => slide('dk-00', 3, ['A']));
});
