import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_HTML_LANG, LOCALE_BOOT_SCRIPT } from './localeBoot';

/** Chạy CHÍNH chuỗi được nhúng vào trang trên DOM giả. */
function chay(cookie: string): string {
  const document = { cookie, documentElement: { lang: DEFAULT_HTML_LANG } };
  new Function('document', LOCALE_BOOT_SCRIPT)(document);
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
