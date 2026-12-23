import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_HTML_LANG, LOCALE_BOOT_SCRIPT } from './localeBoot';

/** Chạy CHÍNH chuỗi được nhúng vào trang trên DOM giả. */
function chay(cookie: string, pathname = '/courses/docker'): string {
  const document = { cookie, documentElement: { lang: DEFAULT_HTML_LANG } };
  new Function('document', 'location', LOCALE_BOOT_SCRIPT)(document, { pathname });
  return document.documentElement.lang;
}

test('khách chưa có cookie ⇒ en, khớp nội dung mặc định', () => {
  assert.equal(chay(''), 'en');
  assert.equal(chay('theme=dark; other=1'), 'en');
});

test('cookie locale quyết định, ở vị trí nào cũng đọc được', () => {
  assert.equal(chay('locale=vi'), 'vi');
  assert.equal(chay('a=1; locale=vi; b=2'), 'vi');
  assert.equal(chay('a=1; locale=en'), 'en');
});

test('giá trị lạ hoặc cookie tên gần giống ⇒ giữ en', () => {
  assert.equal(chay('locale=fr'), 'en');
  assert.equal(chay('locale=vietnam'), 'en');
  assert.equal(chay('my_locale=vi'), 'en');
});

test('địa chỉ /vi/… luôn là vi, kể cả khi đã chọn EN; đường khác bắt đầu bằng "vi" thì không', () => {
  for (const c of ['', 'locale=en', 'locale=vi']) assert.equal(chay(c, '/vi/courses/docker/giao-trinh/dk-1'), 'vi');
  assert.equal(chay('locale=en', '/video/abc'), 'en');
});
