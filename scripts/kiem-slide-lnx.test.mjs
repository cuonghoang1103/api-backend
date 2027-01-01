import assert from 'node:assert/strict';
import test from 'node:test';
import { beRong } from './slides-src/_aic-cam/khuon.mjs';
import course from '../content/courses/linux-bash.mjs';

const lessons = course.sections.flatMap(section => section.lessons);
const keys = ['15-6', '15-7', '19-1', '19-2', '19-3', '19-4', '19-5', '19-6', '19-7', '19-9'];
const screens = ['terminal', 'question', 'result', 'delta'];
const decode = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n))
  .replaceAll('&gt;', '>').replaceAll('&lt;', '<').replaceAll('&quot;', '"').replaceAll('&amp;', '&');
const clean = s => s.trim().replace(/\s+/g, ' ');

function examples(content) {
  const en = content.split('<div class="ml-vi">')[0];
  return [...en.matchAll(/<pre[^>]*>(.*?)<\/pre>|<div class="out">(.*?)<\/div>|<code[^>]*>(.*?)<\/code>|<span class="lz-k">(.*?)<\/span>/gs)]
    .flatMap(m => decode((m[1] ?? m[2] ?? m[3] ?? m[4]).replace(/<[^>]+>/g, '')).split('\n'))
    .map(clean);
}

// A result may omit a field with …, but the two sides must occur in order on one line.
function cited(line, samples) {
  const parts = clean(line).split('…').map(clean);
  return samples.some(sample => {
    let pos = 0;
    for (const part of parts) {
      const at = sample.indexOf(part, pos);
      if (at < 0) return false;
      pos = at + part.length;
    }
    return true;
  });
}

const quizPositions = new Set();
const endings = new Set();
for (const id of keys) {
  const key = 'lx-' + id;
  test(key + ' · ảnh, lời giảng, trích dẫn và kích thước', async () => {
    const lesson = lessons.find(item => item.slug.startsWith('lnx-' + id + '-'));
    assert.ok(lesson, key);
    const { default: html } = await import('../content/courses/linux-bash/giang/' + key + '.mjs');
    // Bài đã nối có phần slide đứng trước: bỏ ra để chỉ đối chiếu với bài đọc.
    assert.ok(lesson.content.startsWith(html), key + ' chưa nối vào bài');
    const samples = examples(lesson.content.slice(html.length));
    const { pages, title } = await import('./slides-src/_aic-cam/bai/' + key + '.mjs');
    const { deck, slides } = await import('./slides-src/' + key + '.mjs');
    const rows = html.split('class="anh-slide"').slice(1);
    assert.equal(deck.key, key);
    assert.equal(title, lesson.title.split('|||')[0].split(' — ')[1]);
    assert.ok(slides.length >= 16 && slides.length <= 24);
    assert.equal(slides.length, pages.length);
    assert.equal(rows.length, slides.length);
    assert.doesNotMatch(html, /undefined|NaN|\[object|\\n|<script/);
    assert.ok(slides.filter(s => screens.includes(s.kind) || s.kind === 'tree').length >= slides.length / 2);
    const quiz = slides.findIndex(s => s.kind === 'question');
    assert.ok(quiz > 0);
    assert.equal(slides[quiz + 1].kind, 'result');
    assert.ok(!quizPositions.has(quiz), key + ' trùng vị trí câu đố');
    quizPositions.add(quiz);
    const ending = slides.slice(-4).map(s => s.kind).join('/');
    assert.ok(!endings.has(ending), key + ' trùng bốn trang cuối');
    endings.add(ending);
    for (const [i, slide] of slides.entries()) {
      const { kind, body, t } = slide;
      const label = key + '/' + String(i + 1).padStart(3, '0');
      assert.doesNotMatch(body, /undefined|NaN|\[object|Java Core|Web Security|[À-ÖØ-öø-ỹ]/u, label);
      assert.ok(rows[i].includes('/LX/v1/' + label + '.webp"'), label);
      assert.ok(rows[i].includes(t.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')), label);
      assert.ok(body.includes('cuongthai.com/courses/linux-bash'), label);
      for (const lang of ['en', 'vi']) {
        const paragraph = rows[i].split('class="ml-' + lang + ' giang"><p>')[1]?.split('</p>')[0];
        assert.ok(paragraph?.trim(), label);
        const words = paragraph.trim().split(/\s+/).length;
        if (lang === 'vi') assert.ok(words >= 60 && words <= 110, label + ' ' + words);
      }
      for (const [, attr, value] of body.matchAll(/<text ([^>]+)>([^<]+)<\/text>/g)) {
        const field = key => attr.match(new RegExp(key + '="([^"]+)"'))?.[1];
        const c = Number(field('font-size'));
        const x = Number(field('x'));
        const y = Number(field('y'));
        const mono = attr.includes('Menlo');
        const width = beRong(decode(value), c, { mono, dam: field('font-weight') === '700' });
        const left = x - width * ({ middle: .5, start: 0, end: 1 }[field('text-anchor')] ?? 0);
        assert.ok(left >= 0 && left + width <= 1920 && y >= c && y < 1080, label + ' ' + value);
        if (mono) assert.ok(c >= 30 && left >= 100 && left + width <= 1820, label + ' ' + value);
      }
      if (!screens.includes(kind)) continue;
      const excerpts = kind === 'delta' ? pages[i].slice(3, 5) : [pages[i][4]];
      const groups = [...body.matchAll(/<g data-(?:sec|lx)-code="1">(.*?)<\/g>/gs)];
      assert.equal(groups.length, excerpts.length, label);
      for (const [j, excerpt] of excerpts.entries()) {
        const lines = [...groups[j][1].matchAll(/<text [^>]*font-family="Menlo[^>]*>(.*?)<\/text>/gs)]
          .map(m => decode(m[1]));
        assert.deepEqual(lines, excerpt.split('\n'), label + ' ngắt dòng');
        const raw = excerpt.replace(/\\\n\s*/g, ' ').replace(/^(SELECT .*)\n\s+WHERE /gm, '$1 WHERE ');
        for (const line of raw.split('\n').filter(s => s.trim())) {
          assert.ok(cited(line, samples), label + ' · ' + line);
        }
      }
    }
  });
}
