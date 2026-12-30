/**
 * Đề Java "nhiều tệp, đọc bàn phím, so chữ in ra" (30/12/2026): JSON của các bộ có `_thu-cong.json` phải nói đúng việc nó làm được.
 *   node --test scripts/codelab-java-vao-ra.test.mjs
 * Chỉ đọc JSON. Chạy lời giải mẫu và code khởi đầu bằng Java thật: node scripts/kiem-java-vao-ra.mjs --bo <tên bộ>.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { NGON, TRAN, kiemYeuCau } from '../may-cham/vaoRa.mjs';
import { docDe, docThuCong, laDeCham } from './lib/java-vao-ra.mjs';

const GOC = path.join(import.meta.dirname, '..', 'content', 'codelab');
const BO = fs.readdirSync(GOC).filter((b) => fs.existsSync(path.join(GOC, b, '_thu-cong.json')));
const deCua = (bo) => fs.readdirSync(path.join(GOC, bo)).filter((f) => f.endsWith('.json') && !f.startsWith('_')).flatMap((f) => JSON.parse(fs.readFileSync(path.join(GOC, bo, f), 'utf8')).exercises ?? []);
// Hai bộ cũ từng ghi "website không chấm", nên câu hướng dẫn nộp phải có trong từng đề. Bộ soạn mới đã có nút Nộp ngay cạnh ô mã.
const BO_CHUYEN = ['pro192-practice', 'csd201-practice'];
const NOI_KHONG_CHAM = /Website KHÔNG chấm|website does NOT grade/i;

describe('đề Java so chữ in ra', () => {
  it('có đủ hai bộ PRO192 và CSD201', () => { for (const b of ['pro192-practice', 'csd201-practice']) assert.ok(BO.includes(b), b); });

  for (const bo of BO) it(`${bo}: đề chấm được thì máy chấm nhận, đề tự chạy thì nằm đúng danh sách kèm lý do`, () => {
    const thuCong = docThuCong(path.join(GOC, bo)); const ds = deCua(bo); const may = ds.filter((e) => e.testsJson?.javaVao); const conLai = ds.filter((e) => laDeCham(e) && !e.testsJson?.javaVao);
    assert.deepEqual(conLai.map((e) => docDe(e).id).sort(), Object.keys(thuCong).sort()); assert.ok(Object.values(thuCong).every((l) => String(l).length > 15), 'mỗi đề giữ tự chạy phải có lý do');
    for (const e of may) {
      const t = e.testsJson; const ten = docDe(e).id; assert.equal(t.loai, 'java', ten); assert.equal(e.gradeKind, 'java', ten);
      const ca = t.kiem.filter((k) => !k.luat); assert.ok(ca.some((k) => !k.an), `${ten}: phải có ca mẫu để bấm Chạy thử`); assert.ok(ca.every((k) => typeof k.nhap === 'string' && typeof k.mongDoi === 'string' && k.mongDoi.trim()), `${ten}: ca thiếu chữ`);
      const tep = (ds2, re) => Object.fromEntries(ds2.filter((f) => re.test(f.name)).map((f) => [f.name, f.code]));
      for (const nguon of [e.solutionCodeJson, e.starterCodeJson]) assert.equal(kiemYeuCau({ ngon: NGON, ...t.javaVao, tep: tep(nguon, /^src\/.+\.java$/), cham: tep(e.starterCodeJson, /^cham\/.+\.java$/), tranMs: 8000, kiem: t.kiem.map((k, i) => (k.luat ? { i, luat: k.luat } : { i, an: !!k.an, vao: k.nhap, ra: k.mongDoi, ...(k.tep ? { tep: k.tep } : {}) })) }), null, ten);
      assert.ok(t.kiem.length <= TRAN.soKiem, ten); assert.doesNotMatch(JSON.stringify(e), NOI_KHONG_CHAM, ten); if (BO_CHUYEN.includes(bo)) assert.match(`${e.problemHtml}${e.problemHtmlVi}`, /Bấm <b>Nộp<\/b> để máy chấm, hoặc tải về làm trên máy/, ten);
    }
  });

  it('số đề trong mô tả bộ đúng với số đề thật', () => {
    const dem = (bo) => { const ds = deCua(bo).filter(laDeCham); return { may: ds.filter((e) => e.testsJson.javaVao).length, tong: ds.length }; }; const mt = (bo) => { const t = JSON.parse(fs.readFileSync(path.join(GOC, bo, '_track.json'), 'utf8')); return (t.track ?? t).description; };
    const p = dem('pro192-practice'), c = dem('csd201-practice'); assert.deepEqual([p, c], [{ may: 138, tong: 155 }, { may: 236, tong: 236 }]);
    assert.match(mt('pro192-practice'), /138/); assert.match(mt('pro192-practice'), /155/); assert.match(mt('pro192-practice'), /17/); assert.match(mt('csd201-practice'), /236/);
    for (const b of ['pro192-practice', 'csd201-practice']) { assert.doesNotMatch(mt(b), NOI_KHONG_CHAM); const t = JSON.parse(fs.readFileSync(path.join(GOC, b, '_track.json'), 'utf8')); assert.equal(t.capNhatMoTa, true, 'thiếu cờ này thì mô tả mới không lên web'); assert.doesNotMatch(t.name, /tự chấm trên máy/); }
  });
});
