/**
 * course-seed.mjs — create/patch ONE general "CuongThai" course from a JSON
 * spec: CourseCategory ▸ Course(academyType=GENERAL) ▸ CourseSection ▸ Lesson.
 * ─────────────────────────────────────────────────────────────────────────────
 * Sibling of `academy-seed-course.mjs`, which is hard-wired to the FPTU
 * catalogue (academyType='FPT' + a Semester). These courses are OUR OWN
 * curriculum: no semester, no course code, they show up under the general
 * "Tất cả khoá học" tab of /courses.
 *
 * PURE DATA — no LLM. Idempotent:
 *   • Category keyed by `slug` (created if missing, else patched).
 *   • Course keyed by `slug` (created, else patched). academyType stays
 *     GENERAL and semesterId stays null so it never leaks into Academy.
 *   • Section keyed by its FIRST lesson's slug — stable across title edits
 *     (a bilingual "EN|||VI" retitle must NOT fork a duplicate section).
 *     Falls back to title match for a section that has no lessons yet.
 *   • Lesson keyed by (section, slug). Existing lessons are UPDATED in place
 *     unless --no-update; new ones append after the current last one.
 * Re-running therefore re-authors content safely and never duplicates or
 * wipes per-user progress (LessonProgress keys on lessonId, preserved).
 *
 *   node scripts/course-seed.mjs --file ./content/courses/nodejs.mjs --dry
 *   node scripts/course-seed.mjs --file ./content/courses/nodejs.mjs --apply
 *
 * SPEC SHAPE (default-exported object):
 *   {
 *     category: { slug:'backend', name:'Backend', icon?, sortOrder? },
 *     course: {
 *       slug:'nodejs-tu-zero-den-production',
 *       title:'Node.js',                       // plain EN, short (no |||)
 *       level:'BEGINNER'|'INTERMEDIATE'|'ADVANCED',
 *       thumbnailUrl, shortDescription ('EN|||VI', < 500 chars!),
 *       description, whatYouLearn, requirements, documentsNote,
 *       isFeatured?, status?:'PUBLISHED'|'DRAFT'
 *     },
 *     sections: [
 *       { title:'Section 0 — …|||Mục 0 — …', description, lessons:[
 *           { title, slug, type:'VIDEO'|'QUIZ'|'EXERCISE'|'SOLUTION',
 *             description, content:'<html>', isFreePreview:true,
 *             teachingNotes:'<html>',   // video script — admin/teacher side
 *             simulation:{ scenario, options?, url?, poster?, caption },
 *             simulations:[ … ],        // nhiều kịch bản cho một bài
 *             // xem scripts/lib/simulation-block.mjs
 *             quiz:{ timeLimitSeconds, questions:[{question,options,correctIndex,points}] } },
 *       ] },
 *     ],
 *   }
 */
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import { withSimulation } from './lib/simulation-block.mjs';
import { themMaMau } from './lib/ma-mau.mjs'; // 📦 thẻ "Tải mã" cho bài có lệnh chay/<bài>/<tệp>
import { inKetQuaKiem, kiemDuAn, layDuAn, moiBai, vanTayDuAn } from './lib/du-an.mjs';
import { chenBoCongCu, ganVideoBoCongCu, LOAI_BO_CONG_CU, xepBoCongCu } from './lib/bo-cong-cu.mjs';
import { loiTenKhoa } from './lib/ten-khoa.mjs';
import { readFileSync } from 'node:fs';

/* Bản đồ ảnh bìa content/courses/covers.json (slug → URL) — 21/12/2026, sổ lỗi ANHWEB2012.
   11 khoá spec khai `thumbnailUrl: …/course-covers/<slug>.png?v=1` mà tệp CHƯA TỪNG lên R2 ⇒ thẻ /courses hiện ô chữ.
   Ảnh vẽ lại nằm ở khoá MỚI (images/course-covers/v2-2012/…). Bản đồ THẮNG spec: nó chỉ chứa URL đã kiểm là 200 (chạy
   `node scripts/kiem-anh-web.mjs`), còn spec có thể đang bị phiên khác sửa dở. Đổi ảnh một khoá có mục trong bản đồ
   ⇒ sửa BẢN ĐỒ (hoặc xoá mục rồi sửa spec), không thì spec mới bị lờ đi — seed in dòng "⚠ covers.json thắng spec". */
let COVER_MAP = {};
try {
  COVER_MAP = JSON.parse(readFileSync(new URL('../content/courses/covers.json', import.meta.url), 'utf8'));
} catch { /* không có bản đồ vẫn chạy, chỉ mất phần ghi đè */ }

const prisma = new PrismaClient();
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

/* ── Simulation clip embedded INSIDE the lesson body ───────────────────────
   The lesson's MAIN video frame belongs to the instructor's own recorded
   lecture (normally a YouTube link), so the animated explainer goes into the
   body instead, right after the opening paragraph.

   Rendered by `scripts/lib/simulation-block.mjs` — shared with the Academy
   seeder — rather than pasted into the content files, so that every lesson
   gets identical markup, the bilingual halves stay balanced (the content
   checker counts ml-en against ml-vi), and restyling later is one edit
   instead of twenty. */

const isYouTube = (url) => /(?:youtube\.com|youtu\.be)/i.test(String(url));

// 🧰 Bài "Bộ công cụ" (content/bo-cong-cu/khoa/<slug>.json) chen vào Chương 0 — xem lib.
const spec = chenBoCongCu((await import(pathToFileURL(path.resolve(FILE)).href)).default);
console.log(`── course-seed ${spec.course.slug} : ${APPLY ? 'APPLY' : 'DRY'} ──`);

/* Guard: shortDescription is VarChar(500) and a bilingual "EN|||VI" string
   overflows it easily (P2000 at write time, after a long run). Fail early. */
const sd = spec.course.shortDescription;
if (sd && sd.length > 500) {
  console.error(`  ✗ shortDescription ${sd.length} ký tự > 500 (VarChar(500)) — rút ngắn trước khi seed.`);
  process.exit(1);
}
// Tên khoá: "EN" hoặc "EN|||VI" ĐỦ hai vế (23/12/2026 — trang khoá, SEO, sơ đồ đã đọc bằng pickLang). Trước đó chốt này từ chối
// mọi "|||" ⇒ 4 khoá vừa đổi sang tên hai thứ tiếng (content-creator, deploy-vps, observability-monitoring, web-foundations)
// thoát mã 1 và giữ nội dung cũ sau mỗi deploy.
const loiTen = loiTenKhoa(spec.course.title);
if (loiTen) {
  console.error(`  ✗ ${loiTen}`);
  process.exit(1);
}

/* Dự án xuyên suốt khoá (21/11/2026, docs/du-an-hop-dong.md): kiểm `duAn` + cờ bài NGAY ĐẦU, in lỗi rõ ràng.
   Lỗi ⇒ KHÔNG ghi spec dự án nhưng VẪN seed phần còn lại của khoá, rồi thoát mã 1 ở cuối (report_seed báo WARN). */
const kqDuAn = kiemDuAn(layDuAn(spec), moiBai(spec), (l) => l.slug || slugify(l.title));
const loiDuAn = inKetQuaKiem(kqDuAn);

/* 1. Category (by slug) ---------------------------------------------------- */
let category = null;
if (spec.category) {
  const cat = spec.category;
  const catSlug = cat.slug || slugify(cat.name);
  category = await prisma.courseCategory.findUnique({ where: { slug: catSlug } });
  const catData = {
    name: cat.name, description: cat.description ?? null,
    icon: cat.icon ?? null, sortOrder: cat.sortOrder ?? 0, isActive: true,
  };
  if (!category) {
    console.log(`  + category ${catSlug} "${cat.name}"`);
    if (APPLY) category = await prisma.courseCategory.create({ data: { ...catData, slug: catSlug } });
  } else {
    console.log(`  = category ${catSlug} (id ${category.id})`);
    if (APPLY) await prisma.courseCategory.update({ where: { id: category.id }, data: catData });
  }
}

/* 2. Course (by slug) ------------------------------------------------------ */
const c = spec.course;
const cslug = c.slug || slugify(c.title);
let course = await prisma.course.findUnique({ where: { slug: cslug }, select: { id: true, slug: true, academyType: true } });
if (course && course.academyType !== 'GENERAL') {
  console.error(`  ✗ course slug "${cslug}" đã tồn tại nhưng academyType=${course.academyType} (khoá Academy) — đổi slug để khỏi ghi đè.`);
  process.exit(1);
}
const courseData = {
  title: c.title, academyType: 'GENERAL', semesterId: null, courseCode: c.courseCode ?? null,
  categoryId: category?.id ?? null,
  shortDescription: c.shortDescription ?? null,
  description: c.description ?? null,
  whatYouLearn: c.whatYouLearn ?? null,
  requirements: c.requirements ?? null,
  // `documents: [{ title, url, mo_ta, loai, nhom }]` (có cấu trúc, 28/11/2026) ⇒ JSON vào cùng cột; web đọc bằng docTaiLieuKhoa().
  documentsNote: Array.isArray(c.documents) && c.documents.length ? JSON.stringify(c.documents) : (c.documentsNote ?? null),
  level: c.level ?? 'BEGINNER', language: c.language ?? 'Vietnamese',
  isFeatured: c.isFeatured ?? false,
  status: c.status ?? 'PUBLISHED', isPublished: (c.status ?? 'PUBLISHED') === 'PUBLISHED',
};
// Ảnh bìa: bản đồ covers.json → spec. CHỈ đặt khi CÓ giá trị — cả hai trống thì BỎ HẲN trường khỏi bản patch để GIỮ
// bìa đang có trong CSDL (ảnh admin tải lên qua giao diện). Trước 21/12/2026 đặt thẳng `c.thumbnailUrl ?? null` nên mỗi
// deploy xoá bìa của khoá không khai về null — cùng lỗi Academy đã sửa 13/09 (academy-seed-course.mjs).
const coverMap = COVER_MAP[cslug];
if (coverMap && c.thumbnailUrl && coverMap !== c.thumbnailUrl) console.log(`  ⚠ covers.json thắng spec: ${coverMap} (spec: ${c.thumbnailUrl})`);
const cover = coverMap ?? c.thumbnailUrl;
if (cover) courseData.thumbnailUrl = cover;
// CHỈ cho khoá MỚI. Trước 22/12/2026 ba cột này nằm trong bản patch ⇒ mỗi deploy đặt khoá về miễn phí, giá 0, đè lựa chọn admin.
const QUYEN_KHOA_MOI = { accessType: 'FREE', isFree: true, price: 0 };
if (!course) {
  console.log(`  + course "${c.title}" /${cslug} [${courseData.status}]`);
  if (APPLY) course = await prisma.course.create({
    data: { ...courseData, ...QUYEN_KHOA_MOI, slug: cslug, publishedAt: courseData.isPublished ? new Date() : null },
    select: { id: true, slug: true, academyType: true },
  });
} else {
  console.log(`  ~ course "${c.title}" exists (id ${course.id}) → patch metadata`);
  if (APPLY) await prisma.course.update({ where: { id: course.id }, data: courseData });
}

/* 3. Sections + lessons ---------------------------------------------------- */
let secN = 0, lesNew = 0, lesUpd = 0;
/*
 * course.syncOrder (tuỳ chọn): sau khi seed, bắt thứ tự trong CSDL khớp thứ tự
 * trong FILE — cả section lẫn lesson bên trong nó.
 *
 * ⚠️ VÌ SAO CẦN: `lesOrder` dưới đây bắt đầu từ `max(sortOrder hiện có) + 1`,
 * nên MỌI bài mới đều bị ĐẨY XUỐNG CUỐI chương, bất kể nó nằm ở đâu trong file.
 * Bài cũ thì chỉ được cập nhật nội dung, không bao giờ sắp xếp lại.
 *
 * Đo thật 19/09/2026: thêm bài "1.0 — Slide bài giảng" vào ĐẦU chương 1 của
 * `web-foundations`, seed xong nó nằm ở `sortOrder 6` — tức SAU cả bài "1.6 —
 * Kiểm tra chương 1". Người học đi tìm slide ở đầu chương và không thấy.
 *
 * Bộ seed Academy đã có cờ này từ trước (`academy-seed-course.mjs`) vì đúng
 * chuyện đó từng xảy ra ở đó. Port sang đây, cùng một cách làm.
 *
 * Hàng nào còn trong CSDL mà không còn trong file thì GIỮ NGUYÊN thứ tự tương
 * đối và xếp SAU các hàng của file — không bao giờ xoá.
 */
const SYNC = !!c.syncOrder;
const orderPlan = []; // [{ sectionId, lessonIds: [] }] theo đúng thứ tự file
if (course) {
  const secs = spec.sections || [];
  const maxSec = await prisma.courseSection.aggregate({ where: { courseId: course.id }, _max: { sortOrder: true } });
  let secOrder = (maxSec._max.sortOrder ?? -1) + 1;

  for (const s of secs) {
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

    const maxLes = section ? await prisma.lesson.aggregate({ where: { sectionId: section.id }, _max: { sortOrder: true } }) : { _max: { sortOrder: -1 } };
    let lesOrder = (maxLes._max.sortOrder ?? -1) + 1;
    const plan = section ? { sectionId: section.id, lessonIds: [] } : null;
    if (plan) orderPlan.push(plan);

    for (const l of (s.lessons || [])) {
      const lslug = l.slug || slugify(l.title);
      const quizData = l.quiz ? {
        timeLimitSeconds: l.quiz.timeLimitSeconds ?? 600,
        // Carry every field LessonQuizPlayer renders (explanation after submit,
        // multi-answer, code snippet) — same passthrough the Academy seeder got
        // on 12/09/2026. Optional keys only when present, so the quizData of
        // every existing course stays byte-identical.
        questions: (l.quiz.questions || []).map((q, i) => ({
          id: q.id ?? `q${i + 1}`, question: q.question,
          options: q.options, correctIndex: q.correctIndex, points: q.points ?? 1,
          ...(Array.isArray(q.correctIndexes) ? { correctIndexes: q.correctIndexes } : {}),
          ...(q.code ? { code: q.code, ...(q.codeLang ? { codeLang: q.codeLang } : {}) } : {}),
          ...(q.explanation ? { explanation: q.explanation } : {}),
        })),
      } : undefined;
      // ── The MAIN video frame ────────────────────────────────────────
      //   video: { url, platform, durationSeconds }
      // This is the big player at the top of the lesson, and it is reserved
      // for the instructor's own recorded lecture — normally a YouTube link.
      // Simulation clips must NOT go here (see `simulation` below); they
      // belong inside the lesson body so the main frame stays free.
      //
      // Written to BOTH Lesson and LessonDetail because the learn page reads
      // the detail first and falls back to the lesson row, and the course
      // card totals read videoDurationSeconds off the lesson.
      const video = l.video?.url
        ? {
            url: l.video.url,
            // YouTube links must stay on the EMBED path (the IFrame player
            // reports real duration and true completion); anything else is a
            // direct file. Guessing from the URL means the author writes one
            // line and never thinks about platform strings.
            platform: l.video.platform ?? (isYouTube(l.video.url) ? 'EMBED' : 'DIRECT'),
            durationSeconds: Math.max(0, Math.round(l.video.durationSeconds ?? 0)),
          }
        : null;

      /* ── The THREE tracks (VN / EN / YT) ─────────────────────────────────
           videos: {
             vi: { url, platform?, durationSeconds? },   // own recording, VI
             en: { url, platform? },                     // own recording, EN
             yt: { url, credit? },                       // borrowed lecture
           },
           defaultVideoTrack: 'VI' | 'EN' | 'YT'
         A bare `video:` (above) still works and lands on the track its URL
         implies — YouTube → YT, anything else → VI — so nothing authored
         before this existed has to change. */
      const vids = l.videos || {};
      const legacyTrack = video ? (isYouTube(video.url) ? 'yt' : 'vi') : null;
      const track = {
        vi: vids.vi?.url ? vids.vi : (legacyTrack === 'vi' ? { url: video.url, platform: video.platform } : null),
        en: vids.en?.url ? vids.en : null,
        yt: vids.yt?.url ? vids.yt : (legacyTrack === 'yt' ? { url: video.url } : null),
      };
      const trackPatch = {
        ...(track.vi ? { videoUrlVi: track.vi.url, videoPlatformVi: track.vi.platform ?? (isYouTube(track.vi.url) ? 'EMBED' : 'DIRECT') } : {}),
        ...(track.en ? { videoUrlEn: track.en.url, videoPlatformEn: track.en.platform ?? (isYouTube(track.en.url) ? 'EMBED' : 'DIRECT') } : {}),
        ...(track.yt ? { videoUrlYt: track.yt.url, ...(track.yt.credit ? { videoYtCredit: track.yt.credit } : {}) } : {}),
      };
      // Explicit wins; otherwise open on our own recording when there is one.
      const defaultTrack = l.defaultVideoTrack
        ? String(l.defaultVideoTrack).toUpperCase()
        : track.vi ? 'VI' : track.en ? 'EN' : track.yt ? 'YT' : null;
      if (defaultTrack) trackPatch.defaultVideoTrack = defaultTrack;
      // The lesson's headline video (legacy columns + card totals) follows
      // whichever track is the default.
      const headline = defaultTrack === 'EN' ? track.en : defaultTrack === 'YT' ? track.yt : track.vi;
      const headlineVideo = headline?.url
        ? {
            url: headline.url,
            platform: headline.platform ?? (isYouTube(headline.url) ? 'EMBED' : 'DIRECT'),
            durationSeconds: Math.max(0, Math.round(headline.durationSeconds ?? video?.durationSeconds ?? 0)),
          }
        : video;

      const lessonCore = {
        title: l.title, description: l.description ?? null,
        content: themMaMau(withSimulation(l.content ?? null, { ...l, slug: lslug }, cslug), cslug),
        lessonType: normType(l.type), isFreePreview: l.isFreePreview ?? false, isPublished: l.isPublished ?? true,
        // Only set when present: re-seeding a lesson whose video has not been
        // rendered yet must NOT wipe a video attached in an earlier pass.
        // Thời lượng do scripts/thoi-luong-seed.mjs ghi (ffprobe) — ở đây mà đặt 0 thì mỗi lần deploy số của bài nhảy về 0.
        ...(headlineVideo ? { videoUrl: headlineVideo.url } : {}),
      };
      // LessonDetail carries the teaching notes (the on-camera script), the
      // quiz payload and the video pointer. All optional and patched, never
      // blanked.
      const detailPatch = {
        ...(quizData ? { quizData } : {}),
        ...(l.teachingNotes ? { teachingNotes: l.teachingNotes } : {}),
        ...(headlineVideo ? { videoUrl: headlineVideo.url, videoPlatform: headlineVideo.platform } : {}),
        ...trackPatch,
      };

      const existing = section ? await prisma.lesson.findFirst({ where: { sectionId: section.id, slug: lslug } }) : null;
      if (!existing) {
        const lo = lesOrder++; lesNew++;
        console.log(`      + lesson @${lo} [${lessonCore.lessonType}]: ${l.title}`);
        if (APPLY && section) {
          const created = await prisma.lesson.create({
            data: {
              sectionId: section.id, slug: lslug, sortOrder: lo, ...lessonCore,
              details: { create: { videoPlatform: 'EMBED', ...detailPatch } },
            },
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
            create: { lessonId: existing.id, videoPlatform: 'EMBED', ...detailPatch },
            update: detailPatch,
          });
        }
      } else {
        plan?.lessonIds.push(existing.id);
        console.log(`      = lesson (skip): ${l.title}`);
      }
    }
  }

  /* 3b. syncOrder: bắt thứ tự CSDL khớp thứ tự file ------------------------
     Hai lượt (+100000 rồi số thật) để không lúc nào có hai hàng tranh cùng
     một chỗ — hôm nay chưa có unique index, nhưng giao diện sắp theo cột này. */
  if (SYNC && APPLY) {
    const renumber = async (model, ids) => {
      await prisma.$transaction(ids.map((id, i) => prisma[model].update({ where: { id }, data: { sortOrder: 100000 + i } })));
      await prisma.$transaction(ids.map((id, i) => prisma[model].update({ where: { id }, data: { sortOrder: i } })));
    };
    for (const p of orderPlan) {
      const all = await prisma.lesson.findMany({ where: { sectionId: p.sectionId }, select: { id: true }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
      const rest = all.map((x) => x.id).filter((id) => !p.lessonIds.includes(id));
      await renumber('lesson', [...p.lessonIds, ...rest]);
    }
    const fileSecIds = [...new Set(orderPlan.map((p) => p.sectionId))];
    const allSec = await prisma.courseSection.findMany({ where: { courseId: course.id }, select: { id: true }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
    const restSec = allSec.map((x) => x.id).filter((id) => !fileSecIds.includes(id));
    await renumber('courseSection', [...fileSecIds, ...restSec]);
    console.log(`  ↕ syncOrder: ${fileSecIds.length} section + bài bên trong đã đánh số lại theo thứ tự file`
      + (restSec.length ? ` (${restSec.length} section không có trong file, giữ lại phía sau)` : ''));
  } else if (SYNC && !APPLY) console.log('  ↕ syncOrder: sẽ đánh số lại section/bài theo thứ tự file');

  if (!SYNC && APPLY && await xepBoCongCu(prisma, course.id, cslug)) console.log('  🧰 bài Bộ công cụ đưa về đúng chỗ');
  if (APPLY && await ganVideoBoCongCu(prisma, course.id, cslug)) console.log('  🧰 video bài Bộ công cụ: đặt lại theo đúng khoá');

  /* 4. Roll up counters shown on the course card (lessons / duration). ------
     totalLessons is displayed on every CourseCard; leaving it at 0 makes a
     60-lesson course advertise "0 lessons". */
  if (APPLY) {
    const total = await prisma.lesson.count({ where: { section: { courseId: course.id }, isPublished: true, lessonType: { not: LOAI_BO_CONG_CU } } });
    await prisma.course.update({ where: { id: course.id }, data: { totalLessons: total } });
    console.log(`  · totalLessons = ${total}`);
  }
}

/* 5. Dự án xuyên suốt khoá → bảng course_project_specs (1:1 với khoá; cờ bài nằm trong noi_dung.bai).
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
