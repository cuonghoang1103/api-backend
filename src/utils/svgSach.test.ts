import assert from 'node:assert/strict';
import test from 'node:test';
import { sanitizeSvg } from '../services/work/diagramRender.js';
import { sanitizeSvg as locPlantUml } from '../services/work/plantuml.js';
import { nhanh, ngauNhien } from './doNhanh.testkit.js';
import { docThe } from './svgSach.js';

const XAU = /<\/?(?:[\w.-]+:)?(?:script|iframe|object|embed|foreignobject)(?![\w:.-])|javascript:/i;
/** Thuộc tính của mọi thẻ trong kết quả, đọc bằng cách khác với bộ lọc: bỏ giá trị trong ngoặc rồi tìm tên. */
const tenThuoc = (s: string) => [...s.replace(/"[^"]*"|'[^']*'/g, '""').matchAll(/<[a-z][^<>]*>/gi)].flatMap((m) => [...m[0].matchAll(/[\s/"']([\w:-]+)\s*=/g)].map((a) => a[1]));
const sach = (s: string | null) => { if (s == null) return; assert.doesNotMatch(s, XAU, s); assert.ok(!tenThuoc(s).some((t) => /^(?:.*:)?on/i.test(t)), s); };

test('script viết méo, thuộc tính sự kiện, địa chỉ chạy được: bị bỏ hoặc cả ảnh bị từ chối', () => {
  for (const x of [
    '<script x="<" src="https://e/x.js"/>', '<script x=">" src="//e/x.js"></script>', "<script a='</script>' src='//e/x.js'></script>", '<script/src="//e/x.js"></script>', '<script>1</script ><script>2',
    '<SCRIPT>1</SCRIPT>', '<svg:script>1</svg:script>', '<x:script xmlns:x="http://www.w3.org/2000/svg" href="//e/x.js"/>', '<script><script>1</script>2</script>', '<scr<script>ipt>1</scr</script>ipt>', '<script', '</script>', '<script\n>1</script\n>',
    '<rect/onload="1"/>', '<rect\tonload=1 />', '<rect x="1"onload="1"/>', "<rect a='\"' onload='1'/>", '<rect a="<" onload="1"/>', '<rect xml:onload="1"/>', '<rect ONLOAD = "1"/>',
    '<a href="javascript:1">a</a>', '<a xlink:href=" java&#115;cript:1">a</a>', '<a q:href="java&#x0A;script:1">a</a>', '<a href="java&Tab;script&colon;1">a</a>', '<a href=javascript:1>a</a>', '<a href="data:text/html,x">a</a>', '<image href="data:image/svg+xml;base64,AA"/>',
    '<a id="x"><set attributeName="href" to="javascript:1"/></a>', '<a><animate attributeName="xlink:href" values="javajavascript:script:1"/></a>', '<text>javajavascript:script:1</text>', '<set attributeName="onmouseover" to="1"/>',
    '<foreignObject><iframe src="//e"></iframe></foreignObject>', '<foreignObject>', '<switch><foreignObject><img src=x onerror=1></foreignObject><text>a</text></switch>', '<handler type="text/ecmascript">1</handler>',
    '<iframe srcdoc="x"/>', '<object data="x"></object>', '<embed src="x"/>', '<!-- <script>1</script> --><g/>', '<!--><script>1</script>-->', '<![CDATA[<script>1</script>]]>', '<style><![CDATA[</style><script>1</script>]]></style>', '<!ENTITY a "<script>1</script>">', '<?xml-stylesheet href="javascript:1"?>',
  ]) for (const f of [sanitizeSvg, locPlantUml]) for (const s of [`<svg xmlns="http://www.w3.org/2000/svg">${x}<text>ok</text></svg>`, `<svg ${x}><text>ok</text></svg>`]) sach(f(s));
  assert.equal(sanitizeSvg('<svg><script x="<" src="https://e/x.js"/><text>ok</text></svg>'), '<svg><text>ok</text></svg>');
  assert.equal(sanitizeSvg('<svg><foreignObject><p>a</p></foreignObject></svg>'), null, 'chữ chỉ có trong foreignObject: từ chối, không lưu ảnh mất chữ');
  assert.equal(sanitizeSvg('<svg><switch><foreignObject x="1"><p>a</p></foreignObject><text>a</text></switch></svg>'), '<svg><switch><text>a</text></switch></svg>', 'sơ đồ journey có chữ thay thế');
});

test('ghép ngẫu nhiên: không lần nào để lọt', () => {
  let con = 0; const manh = ['<svg>', '</svg>', '<script', '</script', '<g ', '>', '/>', ' a="', '"', "'", ' onload=', 'x', '<', '/', ' href=', 'javascript:', '<!--', '-->', '<![CDATA[', ']]>', '<foreignObject>', '</foreignObject>', '<switch>', '</switch>', '<!DOCTYPE', '[', ']', '<?', '?>', ' '];
  for (const x of ngauNhien(manh, 60_000)) for (const f of [sanitizeSvg, locPlantUml]) { const r = f(`<svg>${x}</svg>`); if (r) con++; sach(r); }
  assert.ok(con > 500, `phải có ảnh qua được: ${con}`);
});

test('ảnh đúng chuẩn giữ nguyên từng ký tự', () => {
  const s = '<svg id="m1" width="100%" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" style="max-width: 10px;"><style>#m1 .a > b{fill:#333;}</style><g><path d="M0,0L1,1" marker-end="url(#x)"></path><text x=\'1\'><tspan>a &lt; b &amp; c</tspan></text><use href="#n"/><image xlink:href="data:image/png;base64,AA=="/><br /></g></svg>';
  assert.equal(sanitizeSvg(s), s); assert.equal(sanitizeSvg(`<?xml version="1.0"?>\n<!DOCTYPE svg PUBLIC "a" "b">\n${s}\n`), s);
  assert.match(sanitizeSvg('<svg><g aria-label="a<b" data-x=\'c>d\'/></svg>')!, /aria-label="a&lt;b" data-x='c>d'/);
  assert.deepEqual(docThe('<meta a="1>2" b=c d>x', 0)!.thuoc.map((t) => [t.ten, t.giaTri]), [['a', '1>2'], ['b', 'c'], ['d', null]]);
});

test('2 MB chuỗi xấu: xong nhanh', () => {
  for (const m of ['<script', '<script>', '<iframe', '<!ENTITY', '<!DOCTYPE[', '<?xml', ' on a="', ' href="', '<g ', '<g a="', '<!--', '<![CDATA[', '<', '</g>', '<foreignObject>', '<switch>', '<set attributeName="href">', '&#x', 'javascript:']) {
    const x = m.repeat(Math.floor(1_900_000 / m.length)); for (const s of [`<svg>${x}</svg>`, `<svg ${x}></svg>`]) { nhanh(`sanitizeSvg ${m}`, () => sanitizeSvg(s), 600); nhanh(`plantuml ${m}`, () => locPlantUml(s), 600); }
  }
});
