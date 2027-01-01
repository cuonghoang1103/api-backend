// Kiểm trực tiếp mô-đun, kể cả khi bài chưa nối giang/index.mjs và chưa có ảnh trên R2.
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import test from 'node:test';
import { chapters } from './slides-src/_aic-cam/sec.mjs';

const course = new URL('../content/courses/web-security/', import.meta.url);
const files = readdirSync(course).filter(name => /^s\d\d-.*\.mjs$/.test(name)).sort();
const decks = readdirSync(new URL('./slides-src/', import.meta.url))
  .filter(name => /^sec-\d\d-\d+\.mjs$/.test(name));

test('SEC có tên chân trang cho mọi chương của bài chữ', async () => {
  assert.equal(files.length, chapters.length);
  for (const file of files) {
    const { default: chapter } = await import(new URL(file, course));
    assert.equal(chapters[Number(file.slice(1, 3))], chapter.title.split('|||')[0].split(' — ')[1]);
  }
});

for (const file of decks) {
  const key = file.slice(0, -4);
  test(key + ' có HTML, chân trang và lời giảng khớp từng ảnh', async () => {
    const { deck, slides } = await import('./slides-src/' + file);
    const { default: html } = await import(new URL('giang/' + file, course));
    const rows = html.split('class="anh-slide"').slice(1);
    const chapter = chapters[Number(key.slice(4, 6))];
    assert.equal(deck.key, key);
    assert.ok(slides.length >= 18 && slides.length <= 24);
    assert.equal(rows.length, slides.length);
    assert.doesNotMatch(html, /undefined|NaN|\[object/);
    for (const [i, { body, t }] of slides.entries()) {
      const page = String(i + 1).padStart(3, '0');
      const label = key + '/' + page;
      assert.doesNotMatch(body, /undefined|NaN|\[object|Java Core/, label);
      const footer = body.slice(body.lastIndexOf('<rect y="1008"'));
      for (const field of ['Web Security', chapter, i + 1]) {
        assert.ok(footer.includes('>' + field + '</text>'), label);
      }
      assert.ok(rows[i].includes('/SEC/v1/' + label + '.webp"'), label);
      assert.ok(rows[i].includes(t.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')), label);
      for (const lang of ['en', 'vi']) {
        const paragraph = rows[i].split('class="ml-' + lang + ' giang"><p>')[1]?.split('</p>')[0];
        assert.ok(paragraph?.trim(), label + ' ' + lang);
        const words = paragraph.trim().split(/\s+/).length;
        if (lang === 'vi') assert.ok(words >= 60 && words <= 95, label + ' ' + words);
      }
    }
  });
}

// So trước khi SVG tự ngắt dòng, chỉ lấy các khối mã và kết quả của đúng bài.
async function lessonExamples(file) {
  const [, chapter, part] = file.match(/^sec-(\d+)-(\d+)\.mjs$/);
  const source = files.find(name => name.startsWith('s' + chapter + '-'));
  const { default: { lessons } } = await import(new URL(source, course));
  const lesson = lessons.find(row => row.title.startsWith(Number(chapter) + '.' + part + ' '));
  assert.ok(lesson, file);
  const en = lesson.content.split('<div class="ml-vi">')[0];
  return [...en.matchAll(/<pre[^>]*>(.*?)<\/pre>|<div class="out">(.*?)<\/div>/gs)]
    .map(m => (m[1] ?? m[2]).replace(/<[^>]+>/g, '')
      .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
      .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&amp;', '&'))
    .join('\n');
}

test('SEC có ít nhất bốn trang mã hoặc kết quả thật trong mỗi bài', async () => {
  for (const file of decks) {
    const { slides } = await import('./slides-src/' + file);
    const { pages } = await import('./slides-src/_aic-cam/bai/' + file);
    const examples = await lessonExamples(file);
    const code = slides.filter(s => s.body.includes('data-sec-code="1"'));
    assert.ok(code.length >= 4, file + ' có ' + code.length + ' trang mã');
    for (const kind of ['editor', 'patch', 'delta']) {
      assert.ok(code.some(s => s.kind === kind), file + ' thiếu ' + kind);
    }
    for (const slide of code) {
      const { t, body, kind } = slide;
      const page = pages[slides.indexOf(slide)];
      const excerpts = kind === 'delta' ? page.slice(3, 5) : [page[4]];
      for (const excerpt of excerpts) {
        assert.ok(excerpt.trim(), file + ' ' + t);
        for (const line of excerpt.split('\n').filter(s => s.trim())) {
          assert.ok(examples.includes(line.trim()), file + ' ' + t + ' · sai trích dẫn ' + line);
        }
      }
      const lines = [...body.matchAll(/<text [^>]*font-size="(\d+)"[^>]*font-family="Menlo,Consolas,monospace"[^>]*>/g)];
      assert.ok(lines.length > 0 && lines.length <= 9, file + ' ' + t + ' · ' + lines.length);
      assert.ok(lines.every(m => +m[1] >= 30), file + ' ' + t);
    }
  }
});

test('SEC không lặp thứ tự bố cục giữa các bài hoặc dùng một bố cục quá hai lần', async () => {
  const orders = new Map();
  for (const file of decks) {
    const { slides } = await import('./slides-src/' + file);
    const kinds = slides.map(s => s.kind);
    for (const kind of new Set(kinds)) {
      assert.ok(kind && kinds.filter(x => x === kind).length <= 2, file + ' ' + kind);
    }
    const order = kinds.join('/');
    assert.ok(!orders.has(order), file + ' trùng ' + orders.get(order));
    orders.set(order, file);
    for (const { body } of slides) {
      assert.doesNotMatch(body, /\bPending\b/);
      assert.match(body, /CuongThai<\/tspan><tspan [^>]+>\.com/);
      assert.ok(body.includes('cuongthai.com/courses/web-security'));
    }
  }
});
