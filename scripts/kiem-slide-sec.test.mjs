// Kiểm trực tiếp mô-đun, kể cả khi bài chưa nối giang/index.mjs và chưa có ảnh trên R2.
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import test from 'node:test';
import { checkNarration } from './kiem-loi-giang.mjs';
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
        if (lang === 'vi' && /^sec-(08|09|10|11)-/.test(key)) assert.ok(words <= 75, label + ' ' + words);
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

const batch = decks.filter(file => /^sec-0[4-7]-/.test(file));

test('SEC 4–7 đủ bài lý thuyết, có lời giải liền câu hỏi và thẻ duyệt thay đổi', async () => {
  const expected = [4, 5, 6, 7].flatMap(ch => [1, 2, 3, 4].map(part => 'sec-0' + ch + '-' + part + '.mjs'));
  assert.deepEqual([...batch].sort(), expected);
  let direct = 0, reviews = 0;
  for (const file of batch) {
    const { slides } = await import('./slides-src/' + file);
    const kinds = slides.map(s => s.kind);
    const quiz = kinds.indexOf('quiz');
    assert.ok(quiz > 0 && quiz < kinds.length - 1, file);
    const answer = kinds[quiz + 1];
    assert.ok(['patch', 'response', 'verdict', 'answer'].includes(answer), file);
    if (answer === 'patch' || answer === 'response') direct++;
    if (kinds.includes('review')) reviews++;
    const { default: html } = await import(new URL('giang/' + file, course));
    assert.doesNotMatch(html, /cuong@labflow\.local/i, file);
    for (const { body } of slides) assert.doesNotMatch(body, /cuong@labflow\.local/i, file);
  }
  assert.ok(direct >= batch.length / 2, 'Ít nhất nửa số bài trả lời ngay trên mã hoặc phản hồi');
  assert.ok(reviews >= batch.length / 2, 'Ít nhất nửa số bài có thẻ PR');
});

const finalBatch = decks.filter(file => /^sec-(08|09|10|11)-/.test(file));

test('SEC 8–11 đủ 16 bài, có lời giải ngay sau câu hỏi và đa dạng cách kết bài', async () => {
  const expected = ['08', '09', '10', '11'].flatMap(ch => [1, 2, 3, 4].map(part => 'sec-' + ch + '-' + part + '.mjs'));
  assert.deepEqual([...finalBatch].sort(), expected);
  let differentEndings = 0;
  for (const file of finalBatch) {
    const { slides } = await import('./slides-src/' + file);
    const quiz = slides.findIndex(s => s.kind === 'quiz');
    assert.ok(quiz > 0 && ['patch', 'response', 'verdict'].includes(slides[quiz + 1]?.kind), file);
    if (slides.at(-1).kind !== 'interview') differentEndings++;
    const { default: html } = await import(new URL('giang/' + file, course));
    for (const source of [html, ...slides.map(s => s.body)]) {
      assert.doesNotMatch(source, /cuong(?:@|\.nguyen)/i, file);
      if (file.startsWith('sec-11-')) {
        assert.doesNotMatch(source, /\bF(?:0[1-9]|10)\b|\[ROOT-FIXED\]|\[VULN\]/, file);
      }
    }
  }
  assert.ok(differentEndings >= finalBatch.length / 2);
});

test('SEC 4–11 giữ nguyên chữ trong SVG và không ngắt giữa tên trong mã', async () => {
  for (const file of [...batch, ...finalBatch]) {
    const { slides } = await import('./slides-src/' + file);
    const { pages } = await import('./slides-src/_aic-cam/bai/' + file);
    for (const [i, { kind, body }] of slides.entries()) {
      if (!['editor', 'terminal', 'patch', 'response', 'delta'].includes(kind)) continue;
      const expected = kind === 'delta' ? pages[i].slice(3, 5) : [pages[i][4]];
      const groups = [...body.matchAll(/<g data-sec-code="1">(.*?)<\/g>/gs)];
      const label = file + ' trang ' + (i + 1);
      assert.equal(groups.length, expected.length, label);
      for (const [j, raw] of expected.entries()) {
        const lines = [...groups[j][1].matchAll(/<text [^>]*font-family="Menlo[^>]*>(.*?)<\/text>/gs)]
          .map(m => m[1].replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&'));
        const flat = raw.replaceAll('\n', '');
        assert.equal(lines.join(''), flat, label);
        // Chỉ xét chỗ xuống dòng do khuôn tự thêm, bỏ qua ngắt dòng có sẵn của bài.
        let pos = 0;
        const breaks = new Set(raw.split('\n').map(line => pos += line.length));
        pos = 0;
        for (const line of lines) {
          pos += line.length;
          if (!breaks.has(pos)) assert.doesNotMatch(flat.slice(pos - 1, pos + 1), /[\w$]{2}/, label);
        }
      }
    }
  }
});

test('SEC · lời giảng riêng cho từng trang',()=>checkNarration(finalBatch,course));
