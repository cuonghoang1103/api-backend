import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { layCauNen } from './cauNen.js';

describe('câu nền (content/ctlanguage/cau-nen)', () => {
  it('ja: gói không kèm câu; bài lẻ kèm câu, id duy nhất, manh ghép lại = câu bỏ ruby', () => {
    const goi = layCauNen('ja');
    assert.equal(goi.nn, 'ja');
    assert.ok(goi.donVi.length >= 10);
    assert.ok(goi.donVi.every((d) => d.cau === null && d.tu === null));
    const b1 = layCauNen('ja', 1);
    assert.equal(b1.donVi.length, 1);
    const cau = b1.donVi[0]!.cau as { id: string; cau: string; vi: string; manh?: string[] }[];
    assert.ok(cau.length >= 4);
    assert.equal(new Set(cau.map((c) => c.id)).size, cau.length);
    for (const c of cau) if (c.manh) assert.equal(c.manh.join(''), c.cau.replace(/\{([^|}]+)\|[^}]+\}/g, '$1').replace(/\s/g, ''));
  });
  it('ngày/bài lẻ kèm từ của ngày/bài (`tu`) — có nghĩa, tên ảnh hợp lệ, có ảnh AI', () => {
    for (const [nn, so] of [['en', 1], ['en', 2], ['ja', 1], ['ja', 7]] as const) {
      const tu = layCauNen(nn, so).donVi[0]!.tu as { w: string; vi: string; anh?: string }[];
      assert.ok(tu.length >= 10, `${nn} ${so}: ${tu.length} từ`);
      for (const t of tu) { assert.ok(t.w && t.vi); if (t.anh) assert.match(t.anh, /^[a-z0-9-]+$/); }
    }
    const moi = (nn: 'en' | 'ja') => layCauNen(nn).donVi.flatMap((d) => (layCauNen(nn, d.so).donVi[0]!.tu as { anh?: string }[]));
    assert.ok(moi('en').some((t) => t.anh?.startsWith('ai-')));
    assert.ok(moi('ja').some((t) => t.anh?.startsWith('ai-')));
  });
  it('nn lạ ⇒ 400; số bài không có ⇒ 404', () => {
    assert.throws(() => layCauNen('zh'), /nn phải là/);
    assert.throws(() => layCauNen('ja', 99), /Không có/);
  });
});
