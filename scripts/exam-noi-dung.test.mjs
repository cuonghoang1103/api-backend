/** Đề thi: bản Việt đủ dữ kiện, câu có ảnh gốc không bị xáo (WEB-52). Chạy: node --test scripts/exam-noi-dung.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { coAnhDe } from './_exam-hoan-vi.mjs';

const GOC = path.resolve(import.meta.dirname, '../content/exams');
const cau = [];
for (const f of fs.readdirSync(GOC).filter((x) => /^[^_].*\.mjs$/.test(x))) {
  const spec = (await import(pathToFileURL(path.join(GOC, f)).href)).default;
  for (const e of spec.exams) {
    let n = 0; // cùng thứ tự với _lich-su-de.json
    const xep = (e.questions ?? []).map((q, i) => ({ q, i, so: q.sortOrder ?? n++ })).sort((a, b) => a.so - b.so || a.i - b.i);
    xep.forEach(({ q }, i) => cau.push({ q, i, ten: `${f} ${e.code} #${i + 1}`, de: `${spec.course.slug || spec.course.courseCode}|${e.kind}|${e.code || ''}` }));
  }
}

const gon = (s) => s.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/\s+/g, '');
const nhan = (s) => new Set((s.match(/\((?:i{1,3}|iv|v|I{1,3}|IV|M|N)\)/g) ?? []));

test('bản tiếng Việt không trỏ "như trên" vào chỗ trống: đủ mục (i)(ii)…, đủ đoạn mã của bản Anh', () => {
  const thieu = [];
  for (const { q, ten } of cau) {
    const [en, vi] = String(q.prompt ?? '').split('|||');
    if (!vi) continue;
    const nv = nhan(vi);
    if ([...nhan(en)].filter((x) => !nv.has(x)).length > 1) thieu.push(`${ten}: thiếu mục`);
    // Đoạn mã được dịch chú thích/chuỗi ⇒ chỉ đòi có đoạn mã; không có <pre> thì chữ phải nằm trong câu.
    for (const m of en.matchAll(/<pre[^>]*>([\s\S]*?)<\/pre>/g)) if (!/<pre/.test(vi) && !gon(vi).includes(gon(m[1]))) thieu.push(`${ten}: thiếu đoạn mã`);
    const tro = vi.search(/\((?:các lựa chọn )?[^()]*như trên\)|(?:mong đợi[^:<]*|\([ivMN]+\)[^<]{0,20}): như trên|\([ivMNa-d]+\) như trên/);
    if (tro >= 0 && !/<(?:pre|table|ul)/.test(vi.slice(0, tro))) thieu.push(`${ten}: trỏ "như trên" mà phía trên không có gì`);
  }
  assert.deepEqual(thieu, []);
});

test('câu có ảnh đề gốc: thứ tự phương án chỉ đổi khi SỬA cho khớp ảnh', () => {
  assert.ok(coAnhDe({ imageUrl: 'x' }) && coAnhDe({ prompt: '<IMG src=a>' }) && coAnhDe({ options: [{ text: '<img src=a>' }] }) && !coAnhDe({ prompt: 'x', options: [] }));
  // Lần đổi đã đối chiếu bằng mắt với ảnh. Thêm dòng mới ở đây CHỈ sau khi mở ảnh ra so.
  const DA_SOI_ANH = new Set(['MAD101|FE|PT1-D6#1', 'MAE101|FE|D29#50']);
  const lichSu = JSON.parse(fs.readFileSync(path.join(GOC, '_lich-su-de.json'), 'utf8'));
  const TU = Date.parse('2026-12-21T17:00:00Z') / 1000; // trước đó chưa có công cụ xếp lại đáp án
  const xao = [];
  for (const { q, i, de } of cau) {
    if (!coAnhDe(q)) continue;
    for (const [t, , doi] of lichSu[de]?.d ?? []) if (t >= TU && Array.isArray(doi[i]) && !DA_SOI_ANH.has(`${de}#${i + 1}`)) xao.push(`${de}#${i + 1}`);
  }
  assert.deepEqual(xao, []);
});
