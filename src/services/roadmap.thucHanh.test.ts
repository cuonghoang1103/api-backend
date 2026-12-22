import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ROADMAP_SEED } from './roadmap.seed.js';
import { suyLoai } from './roadmap.soDo.js';

type Muc = { body?: string; lessons?: { href: string }[]; soDo?: { loai?: string; canTruoc?: string[] } };
const noiDung = (slug: string): Record<string, Muc> => JSON.parse(readFileSync(new URL(`../../content/roadmap/${slug}.json`, import.meta.url), 'utf8'));

test('mỗi chặng của mọi lộ trình có ít nhất một bước thực hành (hoặc dự án) và một bước kiểm tra', () => {
  const thieu: string[] = [];
  for (const r of ROADMAP_SEED) {
    const nd = noiDung(r.slug);
    for (const s of r.stages) {
      const loai = new Set(s.nodes.map((n) => nd[`${s.label} › ${n.title}`]?.soDo?.loai ?? suyLoai(n.title)));
      if (!loai.has('thuc-hanh') && !loai.has('du-an')) thieu.push(`${r.slug} › ${s.label}: thực hành`);
      if (!loai.has('kiem-tra')) thieu.push(`${r.slug} › ${s.label}: kiểm tra`);
    }
  }
  assert.deepEqual(thieu, []);
});

test('mỗi lộ trình có dự án, mọi canTruoc trỏ tới bước có thật, không trùng tiêu đề trong chặng', () => {
  for (const r of ROADMAP_SEED) {
    const nd = noiDung(r.slug);
    const khoa = r.stages.flatMap((s) => s.nodes.map((n) => `${s.label} › ${n.title}`));
    assert.equal(new Set(khoa).size, khoa.length, r.slug);
    assert.ok(khoa.some((k) => (nd[k]?.soDo?.loai ?? '') === 'du-an'), `${r.slug} thiếu dự án`);
    for (const [k, v] of Object.entries(nd)) {
      if (k === '_chang') continue;
      for (const c of v.soDo?.canTruoc ?? []) assert.ok(khoa.includes(c), `${r.slug}: ${k} cần ${c}`);
      if (/ › (Thực hành|Kiểm tra) chặng: |^Dự án tổng hợp › /.test(k)) {
        assert.ok(khoa.includes(k), `${r.slug}: bài mồ côi ${k}`);
        assert.ok(v.body && v.body.includes('**Đạt khi:**'), k);
      }
    }
  }
});
