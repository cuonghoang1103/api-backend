/**
 * Khoá công khai thì tên mục, chữ dẫn không được là ghi chú riêng của một người học (WEB-56: "Slot 1–30 thật của cô
 * (đối chiếu slide nhận 10/12/2026)" hiện cho mọi người). Chạy từ gốc repo: npx tsx --test frontend/src/components/sach-hoc/tenChung.test.ts
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';

const G = 'frontend/src/app/language/[code]';
const RIENG = /(?:[Ss]lot [\d–, ]+|[Ss]lide|[Đđ]ề|[Pp]hiếu|[Dd]anh sách|[Kk]huôn|câu mẫu|trang|từng buổi|kiểm tra) (?:thật )?của cô(?! (?:ấy|bé|giáo|Mary|Yamada|Sato|佐藤))(?!\p{L})|slide nhận|đối chiếu \d+\/\d+\/20\d\d|MyNihongo của cô|cô Huyền|hanLop\.ts|do mình soạn/u;
/** Bỏ chú thích: chỉ soát chữ người học đọc. */
const chu = (f: string) => readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/([,;{}]\s*)\/\/ .*$/gm, '$1');

test('mục lục và nội dung ba khoá không có ghi chú riêng', () => {
  // kanjiIndex, onTheData sinh lại từ các tệp bài trước mỗi lần dựng (prebuild).
  const SINH = new Set(['kanjiIndex.ts', 'onTheData.ts']);
  const tep = ['dekiru/bai', 'ch/bai', 'ielts/ngay', 'ielts/tap-2/ngay', 'ielts/tap-3/ngay', 'ielts/tap-4/ngay', 'ielts/tap-5/ngay'].flatMap((d) => readdirSync(`${G}/${d}`).filter((f) => f.endsWith('.ts') && !SINH.has(f)).map((f) => `${d}/${f}`))
    .concat(['dekiru/data.ts', 'dekiru/videos.ts', 'dekiru/videoLoTrinh.ts', 'dekiru/nhom.ts', 'ch/data.ts', 'ielts/data.ts']);
  const loi: string[] = [];
  for (const f of tep) {
    const t = chu(`${G}/${f}`);
    const m = RIENG.exec(t);
    if (m) loi.push(`${f}: …${t.slice(Math.max(0, m.index - 40), m.index + 60).replace(/\s+/g, ' ')}…`);
  }
  assert.deepEqual(loi, []);
});
