/**
 * Thay đề cương của khung() bằng bài thật (25/12/2026). Mỗi bài ba tệp trong ./bai: <slug>.en.html, <slug>.vi.html (thân bài, không bọc ml-*) và một dòng
 * mô tả trong _mo-ta.json { slug: { en, vi } }. Bài chưa có tệp thì giữ nguyên "Đang soạn". Trang mô phỏng: frontend/public/tai-lieu/uxui/<slug>.html.
 * Kiểm một bài: node content/courses/ux-ui-for-developers/_kiem.mjs
 */
import { existsSync, readFileSync } from 'node:fs';

const doc = (t) => readFileSync(new URL(`./bai/${t}`, import.meta.url), 'utf8').trim();
const MO_TA = JSON.parse(readFileSync(new URL('./_mo-ta.json', import.meta.url), 'utf8'));
const co = (slug) => existsSync(new URL(`./bai/${slug}.vi.html`, import.meta.url)) && existsSync(new URL(`./bai/${slug}.en.html`, import.meta.url));

export const ghepBai = (sections) => sections.map((s) => ({
  ...s, lessons: s.lessons.map((l) => (co(l.slug) ? { ...l, ...(MO_TA[l.slug] && { description: `${MO_TA[l.slug].en}|||${MO_TA[l.slug].vi}` }), content: `\n<div class="ml-en">\n${doc(`${l.slug}.en.html`)}\n</div>\n<div class="ml-vi">\n${doc(`${l.slug}.vi.html`)}\n</div>\n` } : l)),
}));
