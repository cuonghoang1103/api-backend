/** Đường không cần đăng nhập: chữ dài bằng đúng trần thân request vẫn phải xong ngay. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { htmlToText, parseAddress, proposalFromEmail, stripQuoted } from '../services/work/intakeRules.js';
import { laEmail } from './chuTuyenTinh.js';
import { ngauNhien, nhanh } from './doNhanh.testkit.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function cuDiaChi(s: string) {
  const m = /^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/.exec(s); const e = (m ? m[2] : s).trim().toLowerCase();
  return { name: m && m[1].trim() ? m[1].trim().slice(0, 160) : null, email: EMAIL.test(e) ? e.slice(0, 200) : null };
}
const cuHtml = (h: string) => h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d|tr)>/gi, '\n').replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();

test('parseAddress: như bản cũ', () => {
  for (const s of ['Lan Pham <lan@contoso.com>', '"Pham, Lan" <LAN@contoso.com>', 'lan@contoso.com', ' <a@b.co> ', 'Lan "x" <a@b.co>', '"Lan <a@b.co>', 'Lan" <a@b.co>', 'a <b <c@d.e>', 'x>y <a@b.c>', 'Trần Thị B <b@c.vn', '']) assert.deepEqual(parseAddress(s), cuDiaChi(s), s);
  for (const s of ngauNhien(['"', '<', '>', ' ', 'a@b.co', 'Lan', '@', '.'], 40_000)) assert.deepEqual(parseAddress(s), cuDiaChi(s), JSON.stringify(s));
});

test('htmlToText: thư thật như bản cũ', () => {
  for (const h of ['<html><head><style>p{color:red}</style></head><body><p>Chào &amp; hẹn</p><div>Dòng<br>hai</div><script>x</script><table><tr><td>a</td></tr></table></body></html>', '<STYLE type="a">x</STYLE><h1>T</h1>', 'chữ trơn', '<style>hở']) assert.equal(htmlToText(h), cuHtml(h), h);
});

test('thư tới kênh nhận (5 MB) và email trong form công khai (10 MB): dưới 200 ms mỗi phép', () => {
  const N = 5_000_000;
  for (const c of [' ', '<', '"', 'a', '@', '.', 'a@', '<a', '" ']) {
    const x = c.repeat(N / c.length);
    nhanh(`parseAddress ${JSON.stringify(c)}`, () => parseAddress(x)); nhanh(`parseAddress a<${JSON.stringify(c)}`, () => parseAddress(`a <${x}`)); nhanh(`laEmail ${JSON.stringify(c)}`, () => laEmail(x + x));
  }
  for (const c of ['<', '<script', '<style>', '</p', '<br', '<br ', '\n', '&', '<!--']) nhanh(`htmlToText ${JSON.stringify(c)}`, () => htmlToText(c.repeat(N / c.length)));
  for (const c of [' ', '>', 'On ', 'wrote: ', '-', '- ', '\n']) nhanh(`stripQuoted ${JSON.stringify(c)}`, () => stripQuoted(`On ${c.repeat(1_000_000 / c.length)}x`));
  nhanh('proposalFromEmail', () => proposalFromEmail({ type: 'email.received', data: { from: ' '.repeat(N), to: Array(50).fill('<'.repeat(90_000)), subject: 'Re:'.repeat(N / 10), html: '<'.repeat(N), email_id: 'x' } }, ''));
});
