#!/usr/bin/env node
/**
 * Seed / update Exam Room content (Phòng thi) from a spec file.
 *
 * Spec (default export):
 *   { course: { courseCode? , slug? }, exams: [ {
 *       kind:'FE'|'PE', peType?:'CODE'|'WRITE'|'SPEAK', code, title, description?,
 *       durationMinutes?, totalPoints?, passMark?, source?, shuffleQuestions?,
 *       shuffleOptions?, instructions?, isPublished?,
 *       questions: [ {
 *         kind:'MCQ'|'CODE'|'WRITE'|'SPEAK', points?, prompt, imageUrl?,
 *         options?:[{text}], correctIndexes?:number[], explanation?,
 *         language?, starterCode?, sampleSolution?, expectedOutput?,
 *         rubric?, speakingPrompts?:[{text}], an?:true
 *       } ]
 *   } ] }
 *
 * Idempotent: an exam is keyed by (courseId, kind, code). Re-running updates the
 * exam's metadata and rewrites its questions IN PLACE, matching old and new questions by
 * content first and by position last (ghepCau in _exam-lich-su.mjs), so user bookmarks / comments / answers that point at question ids survive.
 * Câu chỉ ĐỔI THỨ TỰ phương án: lượt thi cũ lưu chỉ số ⇒ chỉ số được đổi theo trong cùng giao dịch
 * (scripts/_exam-hoan-vi.mjs). Đang có người làm dở đề đó ⇒ HOÃN các câu này, cùng các câu bị thay nội dung, tới lần seed sau.
 *
 * Muốn ẨN một câu: giữ câu trong tệp, thêm `an: true` (scripts/_exam-cau-an.mjs). BỎ câu khỏi tệp là XOÁ câu khỏi CSDL.
 *
 * Usage:
 *   node scripts/academy-seed-exam.mjs --file ./content/exams/CEA201.mjs --apply
 *   (omit --apply for a dry run)
 */
import { PrismaClient, Prisma } from '@prisma/client';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ghepCau, hoanViCuaSeed, soSanhCau } from './_exam-lich-su.mjs';
import { diemDat, laFeLuuNhamPe } from './_exam-loai.mjs';
import { canhBaoXoa, chuyenCau, layKho, timKho } from './_exam-cau-an.mjs';
import { coNguoiDangThi, ghiDoiThuTu, timHoanVi } from './_exam-hoan-vi.mjs';

const prisma = new PrismaClient();

function arg(name) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
const APPLY = process.argv.includes('--apply');
const FILE = arg('--file');

async function main() {
  if (!FILE) throw new Error('Missing --file <spec.mjs>');
  const abs = path.resolve(process.cwd(), FILE);
  const spec = (await import(pathToFileURL(abs).href)).default;
  if (!spec?.course || !Array.isArray(spec.exams)) throw new Error('Spec must export { course, exams[] }');

  // Resolve course
  const where = spec.course.slug
    ? { slug: spec.course.slug }
    : { courseCode: spec.course.courseCode };
  const course = spec.course.slug
    ? await prisma.course.findUnique({ where: { slug: spec.course.slug } })
    : await prisma.course.findFirst({ where: { courseCode: spec.course.courseCode, academyType: 'FPT' } });
  if (!course) throw new Error(`Course not found: ${JSON.stringify(where)}`);
  console.log(`Course #${course.id} ${course.courseCode || ''} — ${course.title}`);

  for (const e of spec.exams) {
    const code = e.code || null;
    let existing = await prisma.exam.findFirst({ where: { courseId: course.id, kind: e.kind, code } });
    // Đề cuối kỳ từng nhập nhầm thành PE viết (EX-01): bản trong CSDL có thể đã được sửa sang FE
    // (scripts/exam-sua-loai-diem-dat.mjs), hoặc ngược lại tệp đã ghi FE mà CSDL còn PE. Vẫn là MỘT đề: tìm cả hai kiểu và
    // giữ kiểu đang có, không tạo đề trùng, không lật lại việc đã sửa. Đề mới thì tạo đúng loại ngay.
    const nham = laFeLuuNhamPe({ kind: 'PE', peType: 'WRITE', code }) && (e.questions ?? []).length > 0 && e.questions.every((q) => q.kind === 'WRITE' && q.imageUrl);
    if (!existing && nham) {
      existing = await prisma.exam.findFirst({ where: { courseId: course.id, code, kind: e.kind === 'PE' ? 'FE' : 'PE', questions: { every: { kind: 'WRITE' } } } });
    }
    const loai = !nham ? { kind: e.kind, peType: e.peType ?? null }
      : existing ? { kind: existing.kind, peType: existing.peType } : { kind: 'FE', peType: null };
    const chuanDat = diemDat(e.totalPoints ?? 10);
    const data = {
      courseId: course.id,
      ...loai,
      title: e.title,
      description: e.description ?? null,
      code,
      durationMinutes: e.durationMinutes ?? 60,
      totalPoints: e.totalPoints ?? 10,
      // Mức đạt đã sửa theo EX-07 trong CSDL thì giữ; đề mới lấy đúng mức chuẩn.
      passMark: !existing || Number(existing.passMark) === chuanDat ? chuanDat : (e.passMark ?? chuanDat),
      shuffleQuestions: e.shuffleQuestions ?? false,
      shuffleOptions: e.shuffleOptions ?? false,
      source: e.source ?? 'SAMPLE',
      instructions: e.instructions ?? null,
      attachmentUrl: e.attachmentUrl ?? null,
      attachmentName: e.attachmentName ?? null,
      isPublished: e.isPublished ?? true,
      sortOrder: e.sortOrder ?? 0,
    };
    const qs = Array.isArray(e.questions) ? e.questions : [];
    const soAn = qs.filter((q) => q.an).length;
    if (soAn && nham) throw new Error(`${code}: đề ảnh không ẩn từng câu được (đáp án và ảnh tra theo thứ tự trang)`);
    console.log(`  ${existing ? 'UPDATE' : 'CREATE'} exam [${e.kind}${e.peType ? '/' + e.peType : ''}] ${code || ''} — ${qs.length} question(s)${soAn ? `, ẩn ${soAn}` : ''}`);
    // Câu đã ẩn nằm ở đề kho nhưng vẫn mang sortOrder gốc ⇒ gộp hai nơi lại là đúng thứ tự của tệp.
    const kho = existing ? await timKho(prisma, existing) : null;
    const cuGoc = existing
      ? await prisma.examQuestion.findMany({ where: { examId: { in: [existing.id, ...(kho ? [kho.id] : [])] } }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }], select: { id: true, examId: true, kind: true, prompt: true, options: true, correctIndexes: true } })
      : [];
    const ghep = ghepCau(cuGoc, qs);
    const cu = ghep.map((j) => (j < 0 ? undefined : cuGoc[j])); // cu[i] = câu cũ của câu mới thứ i
    const doiCho = ghep.filter((j, i) => j >= 0 && j !== i).length;
    if (doiCho) console.log(`    ⇄ ${doiCho} câu đổi chỗ trong đề — giữ nguyên mã câu`);
    // Đổi thứ tự phương án: đề bài y nguyên, hoặc phép so của lịch sử đề nói vẫn là câu đó và đáp án đi theo.
    const rut = (q) => ({ kind: q.kind ?? 'MCQ', prompt: q.prompt ?? '', options: (q.options ?? []).map((o) => String(o?.text ?? '')), key: q.correctIndexes ?? [] });
    const hoanVi = qs.map((q, i) => (!cu[i] ? null : (cu[i].prompt === (q.prompt ?? '') ? timHoanVi(cu[i].options, q.options) : null) ?? hoanViCuaSeed(rut(cu[i]), rut(q))));
    // Câu bị thay hoặc viết lại phương án: ai đang làm dở mà ghi đè thì đáp án họ đã chọn thành của câu khác.
    const doiNghia = qs.map((q, i) => !!cu[i] && !hoanVi[i] && cu[i].kind === 'MCQ' && [0, 'p'].includes(soSanhCau(rut(cu[i]), rut(q))));
    const soDoi = hoanVi.filter(Boolean).length; const soThay = doiNghia.filter(Boolean).length;
    const chuyen = qs.map((q, i) => !!cu[i] && (cu[i].examId !== existing.id) !== !!q.an); const soChuyen = chuyen.filter(Boolean).length;
    const dangThi = soDoi || soThay || soChuyen ? await coNguoiDangThi(prisma, existing.id) : [];
    if (soThay && dangThi.length) console.log(`    ✎ ${soThay} câu thay nội dung — HOÃN: lượt ${dangThi.join(', ')} đang làm dở, chạy lại seed sau`);
    if (soDoi) console.log(`    ↻ ${soDoi} câu đổi thứ tự phương án${dangThi.length ? ` — HOÃN: lượt ${dangThi.join(', ')} đang làm dở, chạy lại seed sau` : ''}`);
    if (soChuyen) console.log(`    ⇢ ${qs.filter((q, i) => chuyen[i] && q.an).length} câu ẩn đi, ${qs.filter((q, i) => chuyen[i] && !q.an).length} câu hiện lại${dangThi.length ? ` — HOÃN: lượt ${dangThi.join(', ')} đang làm dở, chạy lại seed sau` : ''}`);
    const conDung = new Set(ghep);
    const thua = cuGoc.filter((_, j) => !conDung.has(j)).map((x) => x.id);
    if (thua.length) console.warn(await canhBaoXoa(prisma, `${course.courseCode || course.slug} ${code || e.title}`, thua));
    if (!APPLY) continue;

    let exam;
    // Cập nhật TẠI CHỖ theo thứ tự câu (09/11/2026) — trước đây deleteMany rồi tạo lại ⇒ id câu đổi mỗi deploy ⇒
    // ExamQuestionBookmark (onDelete: Cascade) của người dùng bị xoá sạch sau MỌI deploy, bài làm/bình luận trỏ id cũ.
    // Nay câu thứ i giữ nguyên id: chỉ ghi đè nội dung; thừa thì xoá đúng phần thừa, thiếu thì tạo thêm.
    if (existing) exam = await prisma.exam.update({ where: { id: existing.id }, data });
    else exam = await prisma.exam.create({ data });
    const J = (v) => (v === undefined || v === null ? Prisma.DbNull : v);
    const khoId = soAn ? (await layKho(prisma, exam)).id : null;
    let order = 0;
    const doiThuTu = [];
    for (let i = 0; i < qs.length; i++) {
      const q = qs[i];
      const qd = {
        kind: q.kind ?? 'MCQ',
        sortOrder: q.sortOrder ?? order++,
        points: q.points ?? 1,
        prompt: q.prompt ?? '',
        imageUrl: q.imageUrl ?? null,
        options: J(q.options),
        correctIndexes: Array.isArray(q.correctIndexes) ? q.correctIndexes : [],
        explanation: q.explanation ?? null,
        language: q.language ?? null,
        starterCode: q.starterCode ?? null,
        sampleSolution: q.sampleSolution ?? null,
        expectedOutput: q.expectedOutput ?? null,
        rubric: J(q.rubric),
        speakingPrompts: J(q.speakingPrompts),
      };
      if (hoanVi[i]) { if (!dangThi.length) doiThuTu.push({ id: cu[i].id, anhXa: hoanVi[i], data: qd }); continue; }
      if (doiNghia[i] && dangThi.length) continue;
      if (cu[i]) await prisma.examQuestion.update({ where: { id: cu[i].id }, data: qd });
      else await prisma.examQuestion.create({ data: { examId: q.an ? khoId : exam.id, ...qd } });
    }
    if (doiThuTu.length) {
      const kq = await ghiDoiThuTu(prisma, exam.id, doiThuTu);
      console.log(`    ↻ đã đổi thứ tự ${doiThuTu.length} câu · ánh xạ lại ${kq.soLuot} lượt thi cũ · ghi chú ${kq.soBinhLuan} câu trả lời AI`
        + (kq.canXem.length ? ` · người dùng có nhắc chữ cái, không tự sửa: ${kq.canXem.join(', ')}` : ''));
    }
    if (soChuyen && !dangThi.length) for (const an of [true, false]) {
      const ids = qs.flatMap((q, i) => (chuyen[i] && !!q.an === an ? [cu[i].id] : []));
      if (ids.length) await chuyenCau(prisma, ids, an ? khoId : exam.id);
    }
    if (thua.length) await prisma.examQuestion.deleteMany({ where: { id: { in: thua } } });
    console.log(`    ✓ exam #${exam.id} seeded with ${qs.length} question(s)`);
  }

  console.log(APPLY ? 'DONE (applied)' : 'DRY RUN (no changes). Add --apply to write.');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
