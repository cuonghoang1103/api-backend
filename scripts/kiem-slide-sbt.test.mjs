import assert from 'node:assert/strict';
import test from 'node:test';
import { checkNarration } from './kiem-loi-giang.mjs';
import spring from '../content/courses/spring-boot.mjs';
import testing from '../content/courses/testing.mjs';

// deck ⇒ bài phải mang đúng deck đó ở ĐẦU bài (ganGiang chỉ nhận chương hai chữ số nên 10B ghép tay trong từng tệp).
const SB = { 'sb-03-0': 'sb-3-0', 'sb-05-7': 'sb-5-7', 'sb-08-7': 'sb-8-7', 'sb-09-9': 'sb-9-9', 'sb-12-4': 'sb-12-4', 'sb-14-8': 'sb-14-8', 'sb-21-1': 'sb-21-1', 'sb-21-2': 'sb-21-2', 'sb-21-3': 'sb-21-3', 'sb-21-4': 'sb-21-4' };
const TST = Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`tst-10b-${n}`, `tst-10b-${n}`]));

for (const [ten, khoa, r2, bang] of [['Spring Boot', spring, 'SB', SB], ['Testing 10B', testing, 'TST', TST]]) {
  test(`${ten} · mỗi bài có đủ ảnh của deck mình, đúng thứ tự, đứng đầu bài`, async () => {
    const bai = khoa.sections.flatMap((s) => s.lessons);
    for (const [deck, dau] of Object.entries(bang)) {
      const trung = bai.filter((l) => l.slug.startsWith(`${dau}-`));
      assert.equal(trung.length, 1, deck);
      const anh = [...trung[0].content.matchAll(new RegExp(`/${r2}/v1/(${deck})/(\\d{3})\\.webp`, 'g'))].map((m) => Number(m[2]));
      const { slides } = await import(`./slides-src/${deck}.mjs`);
      assert.deepEqual(anh, slides.map((_, i) => i + 1), deck);
      assert.ok(trung[0].content.indexOf('class="anh-slide"') < 2500, `${deck}: slide phải ở đầu bài`);
    }
  });
}

test('Spring Boot và Testing 10B · lời giảng riêng cho từng trang', async () => {
  await checkNarration(Object.keys(SB).map((d) => `${d}.mjs`), new URL('../content/courses/spring-boot/', import.meta.url));
  await checkNarration(Object.keys(TST).map((d) => `${d}.mjs`), new URL('../content/courses/testing/', import.meta.url));
});
