/** Trang dự án chỉ dùng dữ liệu từ API: `npx tsx --test frontend/src/lib/duAnLienQuan.test.ts`. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { lienQuan } from './duAnLienQuan';
import { cauHoiCho } from './trangTonTai';

const p = (id: number, category: string | null, difficulty: string | null) => ({ id, slug: `d${id}`, title: `D${id}`, category, difficulty });
const DS = [p(1, 'WEB', 'BEGINNER'), p(2, 'AI', 'ADVANCED'), p(3, 'WEB', 'ADVANCED'), p(4, 'WEB', 'EXPERT'), p(5, null, null)];

test('liên quan: cùng nhóm trước, rồi cùng độ khó, không lặp, không có chính nó', () => {
  assert.deepEqual(lienQuan(DS, 'd3', DS[2]!).lienQuan.map((x) => x.id), [1, 4, 2]); assert.deepEqual(lienQuan(DS, 'd5', DS[4]!).lienQuan, []);
});
test('trước, sau theo đúng thứ tự danh sách; dự án không nằm trong danh sách hay danh sách rỗng thì không có gì', () => {
  const k = lienQuan(DS, 'd2', DS[1]!); assert.deepEqual([k.truoc?.id, k.sau?.id], [1, 3]); assert.equal(lienQuan(DS, 'd1', DS[0]!).truoc, null); assert.equal(lienQuan(DS, 'd5', DS[4]!).sau, null);
  assert.deepEqual(lienQuan(DS, 'la', { category: 'X' }), { lienQuan: [], truoc: null, sau: null }); assert.deepEqual(lienQuan([], 'd1', DS[0]!), { lienQuan: [], truoc: null, sau: null });
});
test('không còn dự án mẫu trong mã; địa chỉ dự án lạ phải hỏi API trước khi vẽ', () => {
  const goc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); assert.equal(fs.existsSync(path.join(goc, 'store/projectStore.ts')), false);
  const trang = ['ProjectPageClient.tsx', 'page.tsx'].map((f) => fs.readFileSync(path.join(goc, 'app/projects/[slug]', f), 'utf8')).join('\n'); assert.doesNotMatch(trang, /projectStore|SEED_PROJECTS/); assert.match(trang, /notFound\(\)/);
  assert.deepEqual(cauHoiCho('/projects/e-commerce-dashboard'), { api: 'projects/e-commerce-dashboard' });
});
