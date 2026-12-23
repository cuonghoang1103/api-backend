// Nhãn "Beyond <môn>: …|||Nâng cao, ngoài đề <môn>: …" đưa câu quiz ra khỏi mốc 80% của chứng nhận (src/services/course/cauNangCao.ts).
// Gõ nhầm nhãn thì câu lặng lẽ rời mẫu số, gắn quá tay thì khoá không còn chương nào để xét ⇒ chặn ở đây. Chạy riêng: npx tsx --test scripts/cau-nang-cao.test.mts
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { laCauNangCao } from '../src/services/course/cauNangCao.js';

type Cau = { question?: unknown }; type Bai = { slug?: string; quiz?: { questions?: Cau[] }; quizData?: { questions?: Cau[] } };
type Khoa = { ma: string | null; chuong: { ten: string; cau: string[] }[] };

/** Trông như nhãn, kể cả khi gõ sai: rộng hơn `laCauNangCao` để bắt được nhãn hỏng. */
const GIONG = /^\s*(?:Beyond\s+[A-Z]{2,4}\d|Nâng cao\s*,?\s*ngoài đề)/iu;
export function soatKhoa({ ma, chuong }: Khoa): string[] {
  const loi: string[] = [];
  const dem = chuong.map((c) => ({ ...c, nc: c.cau.filter(laCauNangCao).length })).filter((c) => c.cau.length);
  for (const c of dem) for (const q of c.cau) {
    if (!q.split('|||').some((v) => GIONG.test(v))) continue;
    const [en = '', vi = '', thua] = q.split('|||');
    if (!ma) loi.push(`khoá không có mã môn mà có nhãn: ${q.slice(0, 90)}`);
    else if (thua !== undefined || !en.startsWith(`Beyond ${ma}: `) || !vi.startsWith(`Nâng cao, ngoài đề ${ma}: `)) loi.push(`nhãn phải là "Beyond ${ma}: …|||Nâng cao, ngoài đề ${ma}: …": ${q.slice(0, 110)}`);
  }
  if (dem.length && dem.every((c) => c.nc === c.cau.length)) loi.push('không còn chương nào được tính cho chứng nhận');
  // Chương học thường mà mất quá nửa số câu thì điểm chương không còn nói lên điều gì; phần "Nâng cao" thì được.
  for (const c of dem) if (c.nc * 2 > c.cau.length && !/Advanced|Nâng cao/i.test(c.ten)) loi.push(`chương "${c.ten.slice(0, 60)}" có ${c.nc}/${c.cau.length} câu nâng cao`);
  return loi;
}

const nhan = (s: string, ma = 'FER202') => `Beyond ${ma}: ${s}|||Nâng cao, ngoài đề ${ma}: ${s}`;
test('bộ soát bắt đúng lỗi, không bắt nhầm', () => {
  const k = (cau: string[], ten = 'Chapter 1|||Chương 1', ma: string | null = 'FER202') => soatKhoa({ ma, chuong: [{ ten, cau }, { ten: 'Chapter 9', cau: ['a', 'b'] }] });
  assert.deepEqual(k(['x', 'y', nhan('z')]), []);
  assert.deepEqual(k([nhan('x'), nhan('y')], 'Advanced A2|||Nâng cao A2'), []);
  assert.deepEqual(k(['What does "Beyond FER202:" mean?|||Nghĩa là gì?', 'Beyond compare: x|||Hơn hẳn: x']), []);
  assert.equal(k(['x', 'y', 'Beyond FER202: z|||z']).length, 1, 'thiếu vế tiếng Việt');
  assert.equal(k(['x', 'y', 'z|||Nâng cao, ngoài đề FER202: z']).length, 1, 'thiếu vế tiếng Anh');
  assert.equal(k(['x', 'y', nhan('z', 'PRN212')]).length, 1, 'sai mã môn');
  assert.equal(k(['x', 'y', 'Beyond FER202 z|||Nâng cao ngoài đề FER202 z']).length, 1, 'thiếu dấu câu nên máy chấm không nhận ra');
  assert.equal(k(['x', 'y', nhan('z')], 'Chapter 1', null).length, 1, 'khoá không có mã môn');
  assert.equal(k([nhan('x'), nhan('y'), 'z']).length, 1, 'chương thường mất quá nửa');
  assert.match(soatKhoa({ ma: 'FER202', chuong: [{ ten: 'Nâng cao A2', cau: [nhan('x')] }] }).join(), /không còn chương nào/);
  assert.deepEqual(soatKhoa({ ma: null, chuong: [{ ten: 'Chương 1', cau: [] }] }), [], 'khoá không có quiz');
});

test('mọi khoá trong kho: nhãn đúng mã môn ở cả hai vế, còn ít nhất một chương được tính', async () => {
  const GOC = path.resolve(import.meta.dirname, '..', 'content'); const loi: string[] = []; let soQuiz = 0; let soNhan = 0;
  for (const a of ['academy', 'courses']) for (const f of readdirSync(path.join(GOC, a)).filter((x) => x.endsWith('.mjs'))) {
    const m = await import(pathToFileURL(path.join(GOC, a, f)).href); const spec = m.default ?? m; const kh = spec.course ?? {};
    const chuong = ((spec.sections ?? kh.sections ?? []) as { title?: string; lessons?: Bai[] }[]).map((s) => ({
      ten: String(s.title ?? ''), cau: (s.lessons ?? []).flatMap((l) => (l.quiz ?? l.quizData)?.questions ?? []).map((q) => String(q.question ?? '')),
    }));
    soQuiz += chuong.reduce((n, c) => n + c.cau.length, 0); soNhan += chuong.reduce((n, c) => n + c.cau.filter(laCauNangCao).length, 0);
    loi.push(...soatKhoa({ ma: kh.courseCode ?? null, chuong }).map((x) => `${a}/${f}: ${x}`));
  }
  assert.ok(soQuiz > 20000, `mới đọc ${soQuiz} câu quiz`); assert.ok(soNhan >= 34, `mới thấy ${soNhan} nhãn, FER202 phải có 34`);
  assert.deepEqual(loi.slice(0, 20), [], `${loi.length} lỗi`);
});
