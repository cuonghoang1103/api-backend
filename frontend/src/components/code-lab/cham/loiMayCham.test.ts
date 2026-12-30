/** Từ gốc repo: npx tsx --test frontend/src/components/code-lab/cham/loiMayCham.test.ts */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { datNgonDich } from '../../../lib/dich';
import { loiMayCham } from './loiMayCham';

test('mọi mã lỗi của máy chấm có câu riêng cho người học, hai thứ tiếng, không câu nào nói bài sai', () => {
  const src = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../../../src/services/codeLab.mayChu.ts'), 'utf8');
  const ma = [...new Set([...src.matchAll(/'(CODELAB_MAY_CHAM_[A-Z_]+)'/g)].map((m) => m[1]!))]; assert.ok(ma.length >= 8, ma.join());
  for (const n of ['vi', 'en'] as const) { datNgonDich(n); for (const m of ma) for (const inRa of [true, false]) { const c = loiMayCham(m, inRa)!; assert.match(c, n === 'vi' ? /^(Chưa chấm được|Hôm nay)/ : /^(Not graded|This one cannot|You have used)/, m); assert.doesNotMatch(c, /Internal|Wrong Answer|bài sai/); } }
  datNgonDich('vi'); assert.match(loiMayCham('CODELAB_MAY_CHAM_CU', true)!, /bản cũ.*không phải lỗi bài.*dán kết quả/); assert.doesNotMatch(loiMayCham('CODELAB_MAY_CHAM_TAT', true)!, /JavaScript/);
  assert.equal(loiMayCham('RATE_LIMITED'), null); assert.equal(loiMayCham(undefined), null);
});
