/** RSS podcast + dữ liệu Không gian, phần thuần.  npx tsx --test src/services/khongGian/rss.test.ts */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { docRss, docThoiLuong, giaiThucThe, linkTieng } from './rss.js';
import { docMoc, khuonDuLieu, nhanTieng } from './khongGian.service.js';

const RSS = `<?xml version="1.0"?><!DOCTYPE rss [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><rss><channel><title><![CDATA[Học &amp; nghỉ]]></title><image><title>x</title></image>
<item><title>Tập 1 &#233;&xxe;</title><itunes:titleX>sai</itunes:titleX><enclosure length="1" type="audio/mpeg" url="http://a.example/1.mp3?a=1&amp;b=2"/><pubDate>Tue, 01 Dec 2026 07:00:00 GMT</pubDate><itunes:duration>1:02:03</itunes:duration><guid isPermaLink="false">g1</guid><description><![CDATA[<p>Xin <b>chào</b></p>]]></description></item>
<item><title>Video</title><enclosure url="https://a.example/2.mp4" type="video/mp4"/></item>
<item><title>Không tiếng</title></item>
<item><title>Lạ</title><enclosure url="javascript:alert(1)" type="audio/mpeg"/></item></channel></rss>`;

describe('RSS podcast', () => {
  it('lấy đúng tên, tiếng (http ⇒ https), ngày, độ dài; bỏ video, mục không tiếng, link lạ; không khai triển thực thể ngoài', () => {
    const k = docRss(RSS)!;
    assert.equal(k.ten, 'Học & nghỉ');
    assert.deepEqual(k.tap, [{ id: 'g1', ten: 'Tập 1 é&xxe;', url: 'https://a.example/1.mp3?a=1&b=2', ngay: '2026-12-01T07:00:00.000Z', giay: 3723, moTa: 'Xin chào' }]);
  });
  it('trang thường ⇒ null; tệp hỏng giữa chừng không treo; tối đa 100 tập', () => {
    assert.equal(docRss('<html><title>x</title></html>'), null);
    assert.deepEqual(docRss('<channel><item><title>a')?.tap, []);
    const t = Date.now();
    docRss(`<channel>${'<item <title '.repeat(200_000)}`);
    assert.ok(Date.now() - t < 1500);
    assert.equal(docRss(`<channel>${'<item><enclosure url="https://a.example/a.mp3" type="audio/mpeg"/></item>'.repeat(300)}</channel>`)?.tap.length, 100);
  });
  it('độ dài, thực thể, link', () => {
    assert.deepEqual([docThoiLuong('62:03'), docThoiLuong('90'), docThoiLuong('1:2:3:4'), docThoiLuong('abc'), docThoiLuong(null)], [3723, 90, null, null, null]);
    assert.equal(giaiThucThe('&#x1F600;&#55296;&khongco;'), '😀&khongco;');
    assert.deepEqual([linkTieng('https://u:p@a.example/x.mp3'), linkTieng('data:audio/mp3,xx'), linkTieng('')], [null, null, null]);
  });
});

describe('Dữ liệu Không gian', () => {
  it('bỏ khoá lạ, từ chối mức ngoài 0..1 và quá nhiều bộ', () => {
    assert.deepEqual(khuonDuLieu.parse({ canh: 'tau', la: 1, muc: { mua: 0.5 } }), { canh: 'tau', muc: { mua: 0.5 } });
    assert.equal(khuonDuLieu.safeParse({ muc: { mua: 2 } }).success, false);
    assert.equal(khuonDuLieu.safeParse({ bo: Array.from({ length: 31 }, () => ({ ten: 'a', muc: {} })) }).success, false);
  });
  it('nhận tệp tiếng theo byte đầu, không tin tên', () => {
    const b = (s: string) => Buffer.concat([Buffer.from(s, 'latin1'), Buffer.alloc(32)]);
    assert.deepEqual([nhanTieng(b('\x1a\x45\xdf\xa3'))?.duoi, nhanTieng(b('\0\0\0\x20ftypM4A '))?.duoi, nhanTieng(b('RIFF\0\0\0\0WAVE'))?.duoi, nhanTieng(b('ID3'))?.duoi, nhanTieng(b('<html>')), nhanTieng(b('MZ'))], ['.webm', '.m4a', '.wav', '.mp3', null, null]);
  });
  it('mốc câu phải tăng dần và nằm trong độ dài', () => {
    assert.deepEqual(docMoc('[0,1.5,3]', 4), [0, 1.5, 3]);
    assert.deepEqual([docMoc('[0,3,1]', 4), docMoc('[0,9]', 4), docMoc('x', 4), docMoc([0, null], 4)], [null, null, null, null]);
  });
});
