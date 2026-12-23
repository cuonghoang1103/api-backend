import test from 'node:test';
import assert from 'node:assert/strict';
import { altAnhSlide } from './altAnhSlide';
import { sanitizeHtml } from './utils';
import { docSlide } from '../components/academy/docSlide';
import { slide } from '../../../content/courses/docker/_slides.mjs';
import { veHaiThu } from '../../../content/courses/_chung/hai-thu-tieng.mjs';
import { slide as slideCsd } from '../../../content/academy/csd201/_slides.mjs';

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

test('slide Academy (chú thích có <strong>mã bộ</strong>): hai khối div, tên slide và alt theo ngôn ngữ đang đọc', () => {
  const cap = slideCsd('csd2', 3, ['The "standard" version', 'Bản "chuẩn"'], '<p>E</p>', '<p>V</p>') as string;
  assert.equal(cap.match(/<img/g)?.length, 1);
  for (const h of [cap, sanitizeHtml(cap)]) {
    assert.equal(altAnhSlide(h, 'vi'), h);
    const vi = docSlide(h); const en = docSlide(altAnhSlide(h, 'en'));
    assert.deepEqual([vi.length, vi[0].so, vi[0].ten], [1, 3, 'Bản "chuẩn"']);
    assert.deepEqual([en.length, en[0].so, en[0].bo, en[0].tong, en[0].ten], [1, 3, vi[0].bo, vi[0].tong, 'The "standard" version']);
  }
  const mot = slideCsd('csd2', 3, 'Một', '<p>E</p>', '<p>V</p>') as string;
  assert.ok(mot.includes('— Một</p></div>\n<div class="ml-en giang">'));
  assert.equal(altAnhSlide(mot, 'en'), mot);
});

test('veHaiThu: chữ dùng chung "EN|||VI" giữ đúng một vế ở mỗi khối, không đụng dấu ||||||| của Git và bài không có cặp', () => {
  const bang = '<table><tr><td>a <b>x</b> yes|||có</td></tr></table>';
  assert.equal(veHaiThu(`<div class="ml-en">${bang}</div><div class="ml-vi">${bang}</div>`), '<div class="ml-en"><table><tr><td>a <b>x</b> yes</td></tr></table></div><div class="ml-vi"><table><tr><td>a <b>x</b> có</td></tr></table></div>');
  assert.equal(veHaiThu('<p>yes|||có</p>'), '<p><span class="ml-en">yes</span><span class="ml-vi">có</span></p>');
  const git = '<div class="ml-en"><pre>x\n||||||| base\ny</pre></div>';
  assert.equal(veHaiThu(git), git);
});
