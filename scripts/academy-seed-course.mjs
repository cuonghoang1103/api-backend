/**
 * academy-seed-course.mjs — create/patch ONE FPTU Academy course from a JSON
 * spec: Semester ▸ Course ▸ CourseSection ▸ Lesson (+ LessonDetail / quizData).
 * ─────────────────────────────────────────────────────────────────────────────
 * PURE DATA — no LLM. Idempotent:
 *   • Semester keyed by `code` (created if missing).
 *   • Course keyed by `courseCode` + academyType FPT (created, else patched).
 *   • Section keyed by (courseId, title). New sections append after existing.
 *   • Lesson keyed by (course, slug). Existing lessons are UPDATED in place
 *     (content re-authored) unless --no-update; new ones are appended.
 * So re-running re-authors content safely and never duplicates or wipes
 * per-user progress (LessonProgress is keyed by lessonId, which is preserved).
 *
 *   node scripts/academy-seed-course.mjs --file ./content/academy/PRF192.mjs --dry
 *   node scripts/academy-seed-course.mjs --file ./content/academy/PRF192.mjs --apply
 *
 * SPEC SHAPE (default-exported object):
 *   {
 *     semester: { code:'KY1', name:'Kỳ 1', ordinal:1 },
 *     course: {
 *       courseCode:'PRF192', title:'PRF192 — Cơ sở lập trình',
 *       level:'BEGINNER', language:'Vietnamese', status:'PUBLISHED',
 *       shortDescription, description, whatYouLearn, requirements, documentsNote
 *     },
 *     sections: [
 *       { title:'Mục 0 — Giới thiệu & Hướng dẫn học', description, lessons:[
 *           { title, slug, type:'VIDEO'|'QUIZ'|'EXERCISE'|'SOLUTION',
 *             description, content:'<html>', isFreePreview:true,
 *             simulation:{ scenario, options?, url?, poster?, caption },
 *             simulations:[ … ],   // nhiều kịch bản cho một bài
 *             // → khối mô phỏng trong thân bài, xem scripts/lib/simulation-block.mjs
 *             quiz:{ timeLimitSeconds, questions:[{question,options,correctIndex,points}] } },
 *       ] },
 *     ],
 *   }
 */
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import { withSimulation } from './lib/simulation-block.mjs';
import { inKetQuaKiem, kiemDuAn, layDuAn, moiBai, vanTayDuAn } from './lib/du-an.mjs';
import { ganMuc0Flm } from './lib/academy-muc0-flm.mjs';
import { chenBoCongCu, ganVideoBoCongCu, LOAI_BO_CONG_CU, xepBoCongCu } from './lib/bo-cong-cu.mjs';
import { readFileSync } from 'node:fs';

const prisma = new PrismaClient();

// Bản đồ ảnh bìa dùng chung: mã môn → URL. Chứa ảnh bìa GỐC làm tay của ~50 môn
// đầu (đường dẫn images/<mã>-<ts>… trên R2), thứ KHÔNG khai trong từng spec .mjs.
// Spec nào tự khai thumbnailUrl thì thắng bản đồ; bản đồ thắng null. Nhờ đó re-seed
// KHÔNG còn xoá bìa cũ về null (bug 13/09: courseData set thẳng `?? null`).
let COVER_MAP = {};
try {
  COVER_MAP = JSON.parse(readFileSync(new URL('../content/academy/covers.json', import.meta.url), 'utf8'));
} catch { /* không có map cũng chạy được, chỉ mất fallback */ }
const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const val = (f, d) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : d; };
const APPLY = has('--apply');
const NO_UPDATE = has('--no-update');
const FILE = val('--file');
if (!FILE) { console.error('cần --file <spec.mjs>'); process.exit(1); }

function slugify(text) {
  return String(text).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd')
    .toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
}
const TYPES = new Set(['VIDEO', 'QUIZ', 'EXERCISE', 'SOLUTION', 'DOCUMENT', LOAI_BO_CONG_CU]);
const normType = (t) => (TYPES.has(String(t || '').toUpperCase()) ? String(t).toUpperCase() : 'VIDEO');

// Mục 0 FLM (_muc0-flm/) + chương slide của trường (_slide-flm/) được ghép vào môn — xem lib.
// 🧰 Bài "Bộ công cụ" chen SAU CÙNG, khi chương đã đủ — xem lib/bo-cong-cu.mjs.
const spec = chenBoCongCu(await ganMuc0Flm((await import(pathToFileURL(path.resolve(FILE)).href)).default, FILE));
console.log(`── academy-seed ${spec.course.courseCode} : ${APPLY ? 'APPLY' : 'DRY'} ──`);

/* Dự án xuyên suốt khoá (21/11/2026, docs/du-an-hop-dong.md): kiểm `duAn` + cờ bài trên spec ĐÃ ghép Mục 0 FLM.
   Lỗi ⇒ KHÔNG ghi spec dự án nhưng VẪN seed phần còn lại của môn, rồi thoát mã 1 ở cuối (report_seed báo WARN). */
const kqDuAn = kiemDuAn(layDuAn(spec), moiBai(spec), (l) => l.slug || slugify(l.title));
const loiDuAn = inKetQuaKiem(kqDuAn);

/* 1. Semester (by code) ---------------------------------------------------- */
const sm = spec.semester;
let semester = await prisma.semester.findUnique({ where: { code: sm.code } });
if (!semester) {
  console.log(`  + semester ${sm.code} "${sm.name}" @${sm.ordinal}`);
  if (APPLY) semester = await prisma.semester.create({
    data: { code: sm.code, name: sm.name, ordinal: sm.ordinal ?? 0, isActive: true, description: sm.description ?? null },
  });
} else console.log(`  = semester ${sm.code} (id ${semester.id})`);

/* 2. Course (by courseCode) ------------------------------------------------ */
const c = spec.course;
const cslug = c.slug || slugify(c.title);
let course = await prisma.course.findFirst({ where: { courseCode: c.courseCode, academyType: 'FPT' } });
const courseData = {
  title: c.title, courseCode: c.courseCode, academyType: 'FPT',
  semesterId: semester?.id ?? null,
  shortDescription: c.shortDescription ?? null,
  description: c.description ?? null,
  whatYouLearn: c.whatYouLearn ?? null,
  requirements: c.requirements ?? null,
  // `documents: [{ title, url, mo_ta, loai, nhom }]` (có cấu trúc, 28/11/2026) ⇒ JSON vào cùng cột; web đọc bằng docTaiLieuKhoa().
  documentsNote: Array.isArray(c.documents) && c.documents.length ? JSON.stringify(c.documents) : (c.documentsNote ?? null),
  level: c.level ?? 'BEGINNER', language: c.language ?? 'Vietnamese',
  status: c.status ?? 'PUBLISHED', isPublished: (c.status ?? 'PUBLISHED') === 'PUBLISHED',
};
// Ảnh bìa: spec khai thumbnailUrl thì dùng; không thì tra COVER_MAP theo mã (ảnh
// gốc làm tay của các môn cũ). CHỈ đặt khi CÓ giá trị — nếu cả hai đều trống thì
// BỎ HẲN trường khỏi bản patch để GIỮ bìa đang có trong CSDL. (Trước đây đặt
// `thumbnailUrl: c.thumbnailUrl ?? null` nên mỗi lần re-seed một môn không khai
// bìa lại XOÁ bìa cũ về null — chính là lỗi "môn cũ mất ảnh bìa".)
const cover = c.thumbnailUrl ?? COVER_MAP[c.courseCode];
if (cover) courseData.thumbnailUrl = cover;
// CHỈ cho khoá MỚI. Trước 22/12/2026 ba cột này nằm trong bản patch ⇒ mỗi deploy đặt khoá về miễn phí, giá 0, đè lựa chọn admin.
const QUYEN_KHOA_MOI = { accessType: 'FREE', isFree: true, price: 0 };
if (!course) {
  console.log(`  + course ${c.courseCode} "${c.title}" [${courseData.status}]`);
  if (APPLY) course = await prisma.course.create({
    data: { ...courseData, ...QUYEN_KHOA_MOI, slug: cslug, publishedAt: courseData.isPublished ? new Date() : null },
    select: { id: true, slug: true },
  });
} else {
  console.log(`  ~ course ${c.courseCode} exists (id ${course.id}) → patch metadata`);
  // Slug KHÔNG nằm trong `courseData`: đổi slug của một khoá đang chạy sẽ làm
  // chết mọi link đã phát ra ngoài (bài chia sẻ, bookmark, ảnh OG đã cache).
  // Nhưng im lặng bỏ qua cũng nguy hiểm ngang: khối mô phỏng trong thân bài
  // dựng đường "Quay lại bài học" TỪ slug trong file này, nên hai bên lệch
  // nhau là mọi nút quay lại của môn đó trỏ vào trang 404 mà không ai biết.
  if (course.slug !== cslug) {
    console.warn(
      `  ! LỆCH SLUG: file khai '${cslug}' nhưng CSDL đang là '${course.slug}'.\n` +
      `    Seeder KHÔNG tự đổi slug. Hãy sửa \`course.slug\` trong file nội dung cho khớp CSDL\n` +
      `    (hoặc đổi slug trong CSDL một cách có chủ đích), rồi seed lại — nếu không, link\n` +
      `    "Quay lại bài học" của mọi khối mô phỏng trong môn này sẽ trỏ vào /courses/${cslug}/learn (404).`
    );
  }
  if (APPLY) await prisma.course.update({ where: { id: course.id }, data: courseData });
}

/* 3. Sections + lessons ---------------------------------------------------- */
let secN = 0, lesNew = 0, lesUpd = 0;
// course.syncOrder (opt-in): after seeding, make the DB order match the FILE
// order — sections and the lessons inside them. Without it a lesson added in
// the middle of a chapter (or a new Lab section) is APPENDED after everything
// that already exists (e.g. after the chapter quiz / after "Final Exam"), and
// someone has to fix sort_order by hand on prod (project_academy_ship_batch).
// Rows that exist in the DB but are no longer in the file keep their relative
// order and are placed after the file's rows — never deleted.
const SYNC = !!c.syncOrder;
// course.pruneSections (opt-in): khi VIẾT LẠI một môn (đổi cấu trúc chương/slug),
// XOÁ hẳn các section & lesson còn trong DB nhưng KHÔNG còn trong file — thay vì
// giữ lại (mặc định). Không có cờ này thì viết lại đổi slug sẽ để chương CŨ nằm
// mồ côi cạnh chương MỚI → course hiển thị trùng lặp. Cascade xoá cả tiến độ của
// các bài đã bỏ (chấp nhận được vì cấu trúc đổi hẳn). CHỈ bật cho môn cố ý viết lại.
const PRUNE = !!c.pruneSections;
const orderPlan = []; // [{ sectionId, lessonIds: [] }] in file order
if (course) {
  const secs = spec.sections || [];
  const maxSec = await prisma.courseSection.aggregate({ where: { courseId: course.id }, _max: { sortOrder: true } });
  let secOrder = (maxSec._max.sortOrder ?? -1) + 1;

  for (const s of secs) {
    // Identify an existing section by its FIRST lesson's slug — stable across
    // title edits (e.g. switching a section title to bilingual "EN|||VI").
    // Keying by title alone would create a duplicate section every time a
    // title changes. Fall back to title match for a section with no lessons.
    const firstLes = (s.lessons || [])[0];
    const anchorSlug = firstLes ? (firstLes.slug || slugify(firstLes.title)) : null;
    let section = null;
    if (anchorSlug) {
      const anchor = await prisma.lesson.findFirst({
        where: { slug: anchorSlug, section: { courseId: course.id } },
        select: { sectionId: true },
      });
      if (anchor) section = await prisma.courseSection.findUnique({ where: { id: anchor.sectionId } });
    }
    if (!section) section = await prisma.courseSection.findFirst({ where: { courseId: course.id, title: s.title } });
    if (!section) {
      const so = secOrder++; secN++;
      console.log(`    + section @${so}: ${s.title}`);
      if (APPLY) section = await prisma.courseSection.create({
        data: { courseId: course.id, title: s.title, description: s.description ?? null, sortOrder: so },
      });
    } else {
      console.log(`    = section: ${s.title}`);
      if (APPLY) await prisma.courseSection.update({ where: { id: section.id }, data: { title: s.title, description: s.description ?? null } });
    }

    const plan = section ? { sectionId: section.id, lessonIds: [] } : null;
    if (plan) orderPlan.push(plan);
    const maxLes = section ? await prisma.lesson.aggregate({ where: { sectionId: section.id }, _max: { sortOrder: true } }) : { _max: { sortOrder: -1 } };
    let lesOrder = (maxLes._max.sortOrder ?? -1) + 1;

    for (const l of (s.lessons || [])) {
      const lslug = l.slug || slugify(l.title);
      const quizData = l.quiz ? {
        timeLimitSeconds: l.quiz.timeLimitSeconds ?? 600,
        // Carry every field LessonQuizPlayer renders. Until 12/09/2026 only question/options/
        // correctIndex/points survived, so hundreds of written explanations (and multi-answer
        // correctIndexes, code, ESSAY sampleAnswer) never reached the site. Optional keys are
        // added only when present, so old quizData stays byte-identical.
        questions: (l.quiz.questions || []).map((q, i) => ({
          id: q.id ?? `q${i + 1}`, question: q.question,
          options: q.options, correctIndex: q.correctIndex, points: q.points ?? 1,
          ...(Array.isArray(q.correctIndexes) ? { correctIndexes: q.correctIndexes } : {}),
          ...(q.type ? { type: q.type } : {}),
          ...(q.code ? { code: q.code, ...(q.codeLang ? { codeLang: q.codeLang } : {}) } : {}),
          ...(q.sampleAnswer ? { sampleAnswer: q.sampleAnswer } : {}),
          ...(q.explanation ? { explanation: q.explanation } : {}),
        })),
      } : undefined;
      // Chữ trích từ pptx có thể mang nửa cặp surrogate (emoji/ký tự bị cắt) hoặc NUL ⇒ Prisma ném
      // "unexpected end of hex escape" và bài giữ nội dung cũ (seed-academy rc=1 từ 09/11/2026). Làm sạch ở cửa ghi.
      const sach = (v) => (typeof v === 'string' ? v.toWellFormed().replace(/\u0000/g, '') : v);
      const lessonCore = {
        title: sach(l.title), description: sach(l.description ?? null),
        // Khối mô phỏng được DỰNG ở đây, không viết tay trong file nội dung:
        // mọi bài có cùng một dạng markup, hai nửa song ngữ luôn cân nhau, và
        // link về /simulation mang sẵn ngữ cảnh quay lại đúng bài này.
        content: sach(withSimulation(l.content ?? null, { ...l, slug: lslug }, cslug)),
        lessonType: normType(l.type), isFreePreview: l.isFreePreview ?? false, isPublished: l.isPublished ?? true,
      };

      const existing = section ? await prisma.lesson.findFirst({ where: { sectionId: section.id, slug: lslug } }) : null;
      if (!existing) {
        const lo = lesOrder++; lesNew++;
        console.log(`      + lesson @${lo} [${lessonCore.lessonType}]: ${l.title}`);
        if (APPLY && section) {
          const created = await prisma.lesson.create({
            data: {
              sectionId: section.id, slug: lslug, sortOrder: lo, ...lessonCore,
              details: { create: { videoPlatform: 'EMBED', ...(quizData ? { quizData } : {}) } },
            },
            select: { id: true },
          });
          plan?.lessonIds.push(created.id);
        }
      } else if (!NO_UPDATE) {
        plan?.lessonIds.push(existing.id);
        lesUpd++;
        console.log(`      ~ lesson [${lessonCore.lessonType}]: ${l.title} (re-author)`);
        if (APPLY) {
          await prisma.lesson.update({ where: { id: existing.id }, data: lessonCore });
          await prisma.lessonDetail.upsert({
            where: { lessonId: existing.id },
            create: { lessonId: existing.id, videoPlatform: 'EMBED', ...(quizData ? { quizData } : {}) },
            update: { ...(quizData ? { quizData } : {}) },
          });
        }
      } else {
        plan?.lessonIds.push(existing.id);
        console.log(`      = lesson (skip): ${l.title}`);
      }
    }
  }
}

/* 4. Optional: make DB order match file order ------------------------------ */
// Two passes (+100000 then final) so no intermediate state ever has two rows
// fighting for the same slot — no unique index today, but the UI sorts by it.
async function renumber(model, ids) {
  await prisma.$transaction(ids.map((id, i) => prisma[model].update({ where: { id }, data: { sortOrder: 100000 + i } })));
  await prisma.$transaction(ids.map((id, i) => prisma[model].update({ where: { id }, data: { sortOrder: i } })));
}
if (SYNC && course && APPLY) {
  let prunedLes = 0;
  for (const p of orderPlan) {
    const all = await prisma.lesson.findMany({ where: { sectionId: p.sectionId }, select: { id: true }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
    const rest = all.map((x) => x.id).filter((id) => !p.lessonIds.includes(id));
    if (PRUNE && rest.length) {
      await prisma.lesson.deleteMany({ where: { id: { in: rest } } }); // cascade: detail/progress
      prunedLes += rest.length;
      await renumber('lesson', p.lessonIds);
    } else {
      await renumber('lesson', [...p.lessonIds, ...rest]);
    }
  }
  const fileSecIds = orderPlan.map((p) => p.sectionId);
  const allSec = await prisma.courseSection.findMany({ where: { courseId: course.id }, select: { id: true }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
  const restSec = allSec.map((x) => x.id).filter((id) => !fileSecIds.includes(id));
  if (PRUNE && restSec.length) {
    await prisma.courseSection.deleteMany({ where: { id: { in: restSec } } }); // cascade: lessons→detail/progress
    await renumber('courseSection', [...new Set(fileSecIds)]);
    console.log(`  ✂ pruneSections: xoá ${restSec.length} section + ${prunedLes} lesson mồ côi (không còn trong file); ${fileSecIds.length} section theo đúng thứ tự file`);
  } else {
    await renumber('courseSection', [...new Set(fileSecIds), ...restSec]);
    console.log(`  ↕ syncOrder: ${fileSecIds.length} sections + their lessons renumbered to file order` + (restSec.length ? ` (${restSec.length} section(s) not in file kept after)` : '') + (prunedLes ? ` · ✂ ${prunedLes} lesson mồ côi đã xoá` : ''));
  }
} else if (SYNC && !APPLY) console.log('  ↕ syncOrder: would renumber sections/lessons to file order');

if (!SYNC && course && APPLY && await xepBoCongCu(prisma, course.id, course.slug)) console.log('  🧰 bài Bộ công cụ đưa về đúng chỗ');
if (course && APPLY && await ganVideoBoCongCu(prisma, course.id, course.slug)) console.log('  🧰 video bài Bộ công cụ: đặt lại theo đúng khoá');

/* 5. Đồng bộ số liệu khoá (totalLessons/totalDurationSeconds) --------------- */
// Thẻ ở /academy và endpoint danh sách (course.routes.ts ?gon=1) hiển thị CỘT
// `course.totalLessons` đã lưu, KHÔNG đếm lại (cố ý, để tránh join bảng bài mỗi
// lần liệt kê). Cột đó do syncCourseStats() trong route giữ đồng bộ — nhưng
// seeder này không đi qua route, nên nếu không tự cập nhật thì mọi môn seed để
// `total_lessons` = 0 (mặc định) và thẻ báo "0 bài" dù đã có bài. Đếm lại y hệt
// syncCourseStats: tổng số bài + tổng thời lượng video của mọi section.
if (APPLY && course) {
  const secs = await prisma.courseSection.findMany({ where: { courseId: course.id }, include: { lessons: { where: { lessonType: { not: LOAI_BO_CONG_CU } }, select: { videoDurationSeconds: true } } } });
  const totalLessons = secs.reduce((s, x) => s + x.lessons.length, 0);
  const totalDurationSeconds = secs.reduce((s, x) => s + x.lessons.reduce((a, l) => a + (l.videoDurationSeconds || 0), 0), 0);
  await prisma.course.update({ where: { id: course.id }, data: { totalLessons, totalDurationSeconds } });
  console.log(`  ∑ stats: total_lessons=${totalLessons} · duration=${totalDurationSeconds}s`);
}

/* 6. Dự án xuyên suốt khoá → bảng course_project_specs (1:1 với khoá; cờ bài nằm trong noi_dung.bai).
   Idempotent: so vân tay, không đổi thì không ghi. Tệp bỏ hẳn `duAn` mà CSDL còn ⇒ xoá bản spec — tiến độ người học
   nằm ở bảng riêng (course_project_choices/milestones/defences) nên KHÔNG mất. */
if (course && !loiDuAn) {
  const moi = kqDuAn.duLieu; // null khi tệp không có duAn
  const cu = await prisma.courseProjectSpec.findUnique({ where: { courseId: course.id }, select: { vanTay: true } });
  if (moi) {
    const vanTay = vanTayDuAn(moi);
    if (cu?.vanTay === vanTay) console.log(`  = duAn: không đổi (${moi.deTai.length} đề tài · ${moi.moc.length} mốc)`);
    else {
      console.log(`  ⚑ duAn: ${moi.deTai.length} đề tài · ${moi.moc.length} mốc · rubric ${moi.baoVe.rubric.length} tiêu chí → ${cu ? 'cập nhật' : 'tạo'} spec`);
      if (APPLY) await prisma.courseProjectSpec.upsert({
        where: { courseId: course.id },
        create: { courseId: course.id, noiDung: moi, vanTay },
        update: { noiDung: moi, vanTay },
      });
    }
  } else if (cu) {
    console.log('  ⚑ duAn: tệp không còn khối duAn → xoá spec dự án (tiến độ người học giữ nguyên)');
    if (APPLY) await prisma.courseProjectSpec.delete({ where: { courseId: course.id } });
  }
}
if (loiDuAn) process.exitCode = 1;

console.log(`\nsections +${secN} · lessons +${lesNew} ~${lesUpd}. ${APPLY ? 'Done.' : 'Dry-run — add --apply.'}`);
await prisma.$disconnect();
