'use client';

// Lộ trình học TƯƠNG TÁC cho một khoá Academy — thay bản đồ HTML tĩnh (.lz-map).
// Sinh trực tiếp từ course.sections (đã liên kết LessonProgress), nên mỗi chương/
// bài có trạng thái ĐÃ HỌC thật. Không gọi API mới: mọi dữ liệu do trang learn
// truyền vào. Bấm một bài → nhảy tới bài đó (dùng lại selectLesson của trang).

import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle, ChevronDown, ChevronRight, Map as MapIcon, Target, PenLine, Timer } from 'lucide-react';
import type { CourseSection, LessonDto } from '@/types';
import { ChapterQuiz } from './ChapterQuiz';
import { pickLang } from '@/lib/utils';
import { coMoPhong, duongMoPhong, TEN_PHONG } from '@/lib/examMoPhong';
import { useTranslation } from '@/context/LocaleContext';
import { useNoi } from '@/lib/noi';

type Goal = 'pass' | 'good';

interface Props {
  sections: CourseSection[];
  /**
   * Ép ngôn ngữ, bỏ qua hook.
   *
   * Thêm 15/09/2026 cho app desktop. App dùng lại chính component này, nhưng
   * nó KHÔNG bọc `LocaleProvider` (đó là ngữ cảnh của Next), nên
   * `useTranslation()` rơi vào lối lùi và trả `locale: 'en'` — tức lộ trình sẽ
   * hiện tiêu đề TIẾNG ANH giữa một app tiếng Việt, trong khi phần còn lại của
   * màn hình hiện tiếng Việt. Không lỗi nào, chỉ trông như hỏng.
   *
   * Tuỳ chọn và mặc định là giá trị của hook, nên WEB không đổi gì.
   */
  locale?: 'vi' | 'en';
  isCompleted: (lessonId: number) => boolean;
  currentLessonId?: number;
  overallProgress: number;
  courseId: number;
  courseCode?: string;
  onJump: (lesson: LessonDto) => void;
}

export function CourseRoadmap({ sections, isCompleted, currentLessonId, overallProgress, courseId, courseCode, onJump, locale: localeEp }: Props) {
  /* Tiêu đề chương/bài lưu dạng song ngữ `EN|||VI`. Quên tách là người dùng
     đọc thấy nguyên dấu `|||` giữa hai bản dịch — đã lọt ra production và
     người dùng báo ngày 08/09/2026. Lấy locale từ hook toàn cục (đúng cái
     nút EN/VN trên đầu trang bật) thay vì bắt nơi gọi truyền xuống, để
     component nào dùng lại cũng không thể quên. */
  const { locale: localeHook } = useTranslation();
  const locale = localeEp ?? localeHook;
  // Số câu Exam Room ĐÃ gán theo từng chương (điền dần bằng script phân loại).
  // Fetch 1 lần/khoá; chương nào có câu thì hiện link "luyện chương này".
  const [counts, setCounts] = useState<Record<number, number>>({});
  useEffect(() => {
    let alive = true;
    fetch(`/api/v1/exams/practice/section-counts/${courseId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (alive && j?.success && j.data) setCounts(j.data as Record<number, number>); })
      .catch(() => { /* im lặng — chỉ là gợi ý luyện đề */ });
    return () => { alive = false; };
  }, [courseId]);
  // Chương xếp theo thứ tự; bài trong chương cũng vậy.
  const noi = useNoi();
  const ordered = useMemo(
    () => [...sections].sort((a, b) => a.sortOrder - b.sortOrder)
      .map((s) => ({ ...s, lessons: [...(s.lessons ?? [])].sort((a, b) => a.sortOrder - b.sortOrder) })),
    [sections],
  );

  const allLessons = useMemo(() => ordered.flatMap((s) => s.lessons ?? []), [ordered]);
  const total = allLessons.length;
  const done = allLessons.filter((l) => isCompleted(l.id)).length;
  const remaining = Math.max(0, total - done);

  // Chương chứa bài đang học → mở sẵn.
  const currentSectionId = useMemo(
    () => ordered.find((s) => s.lessons?.some((l) => l.id === currentLessonId))?.id,
    [ordered, currentLessonId],
  );
  const [open, setOpen] = useState<Set<number>>(() => new Set(currentSectionId != null ? [currentSectionId] : []));
  useEffect(() => {
    if (currentSectionId != null) setOpen((p) => (p.has(currentSectionId) ? p : new Set(p).add(currentSectionId)));
  }, [currentSectionId]);
  const toggle = (id: number) => setOpen((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  // Mục tiêu điểm — CHỈ client, nhớ theo localStorage. Không hứa điểm, chỉ tạo
  // động lực + nhịp học.
  const [goal, setGoal] = useState<Goal>('pass');
  useEffect(() => {
    try { const v = localStorage.getItem(`ct-goal-${courseId}`); if (v === 'good' || v === 'pass') setGoal(v); } catch { /* ignore */ }
  }, [courseId]);
  const pickGoal = (g: Goal) => { setGoal(g); try { localStorage.setItem(`ct-goal-${courseId}`, g); } catch { /* ignore */ } };

  const goalNote = goal === 'good'
    ? noi('Mục tiêu 8–9: học kỹ từng bài + luyện đề mỗi chương sau khi học xong.', 'Aiming for 8–9: study every lesson closely and practise exam questions after each chapter.')
    : noi('Mục tiêu qua môn (6–7): hoàn tất lộ trình là nền tảng vững để đi thi.', 'Aiming to pass (6–7): finishing the roadmap gives you a solid base for the exam.');

  return (
    <div className="space-y-4">
      {/* Tổng quan tiến độ + mục tiêu */}
      <div className="rounded-xl bg-[var(--bg-glass)] border border-[var(--border-color)] p-4">
        <div className="flex items-center justify-between gap-3 mb-2">
          <span className="text-sm font-medium text-text-primary">{noi('Tiến độ khoá học', 'Course progress')}</span>
          <span className="text-sm font-bold text-tone-violet">{overallProgress}%</span>
        </div>
        <div className="h-2 rounded-full bg-darkborder/60 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-neon-indigo to-neon-violet transition-all" style={{ width: `${overallProgress}%` }} />
        </div>
        <p className="mt-2 text-xs text-text-muted">
          {noi('Đã xong', 'Finished')} <span className="text-text-secondary font-medium">{done}/{total}</span> {noi('bài', 'lessons')}
          {remaining > 0 ? <> — {noi('còn', '')} <span className="text-text-secondary font-medium">{remaining}</span> {noi('bài để hoàn tất lộ trình.', 'left to complete the roadmap.')}</> : noi(' — hoàn tất lộ trình 🎉', ' — roadmap complete 🎉')}
        </p>

        {/* Mục tiêu điểm */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs text-text-muted"><Target className="w-3.5 h-3.5" /> {noi('Mục tiêu điểm:', 'Target grade:')}</span>
          <div className="inline-flex rounded-lg border border-[var(--border-color)] overflow-hidden">
            {([['pass', noi('Qua môn (6–7)', 'Pass (6–7)')], ['good', noi('GPA khá (8–9)', 'Good GPA (8–9)')]] as [Goal, string][]).map(([g, label]) => (
              <button
                key={g}
                onClick={() => pickGoal(g)}
                aria-pressed={goal === g}
                className={`px-3 py-1.5 text-xs font-medium transition-colors ${goal === g ? 'bg-neon-indigo/20 text-tone-indigo' : 'text-text-muted hover:text-text-secondary'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2 text-xs text-text-muted italic">{goalNote}</p>

        {/* Luyện đề cả môn — mở Phòng Thi lọc đúng khoá này. */}
        {courseCode && (
          <a
            href={`/exam?course=${encodeURIComponent(courseCode)}`}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-neon-indigo/15 px-3 py-1.5 text-xs font-semibold text-tone-indigo transition-colors hover:bg-neon-indigo/25"
          >
            <PenLine className="w-3.5 h-3.5" /> {noi(`Luyện đề ${courseCode} trên Phòng Thi`, `Practise ${courseCode} papers in the Exam Room`)}
          </a>
        )}
        {/* PEA + EOS (Exam Room › /exam/mo-phong) — mọi môn (23/11/2026). */}
        {courseCode && coMoPhong(courseCode) && (
          <a
            href={duongMoPhong(courseCode)}
            className="mt-3 ml-2 inline-flex items-center gap-1.5 rounded-lg border border-neon-indigo/40 px-3 py-1.5 text-xs font-semibold text-tone-indigo transition-colors hover:bg-neon-indigo/15"
          >
            <Timer className="w-3.5 h-3.5" /> {TEN_PHONG} · {courseCode}
          </a>
        )}
      </div>

      {/* Lộ trình theo chương */}
      <ol className="relative">
        {ordered.map((section, idx) => {
          const lessons = section.lessons ?? [];
          const dCount = lessons.filter((l) => isCompleted(l.id)).length;
          const tCount = lessons.length;
          const pct = tCount > 0 ? Math.round((dCount / tCount) * 100) : 0;
          const complete = tCount > 0 && dCount === tCount;
          const started = dCount > 0;
          const isOpen = open.has(section.id);
          const hasCurrent = lessons.some((l) => l.id === currentLessonId);
          const isLast = idx === ordered.length - 1;

          return (
            <li key={section.id} className="flex gap-3">
              {/* Rail trái: badge + đường nối */}
              <div className="relative flex flex-col items-center pt-1">
                <div
                  className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    complete ? 'bg-green-500/20 text-tone-green'
                      : started ? 'bg-neon-indigo/20 text-tone-indigo'
                        : 'bg-darkborder/50 text-text-muted'
                  }`}
                >
                  {complete ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                </div>
                {!isLast && <div className="w-px flex-1 bg-darkborder/60 my-1" />}
              </div>

              {/* Nội dung chương */}
              <div className={`flex-1 pb-3 ${isLast ? '' : ''}`}>
                <button
                  onClick={() => toggle(section.id)}
                  aria-expanded={isOpen}
                  className={`w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left transition-colors ${
                    hasCurrent ? 'bg-neon-indigo/10' : 'hover:bg-[var(--bg-glass)]'
                  }`}
                >
                  {isOpen ? <ChevronDown className="w-4 h-4 text-text-muted shrink-0" /> : <ChevronRight className="w-4 h-4 text-text-muted shrink-0" />}
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-semibold text-text-primary truncate">{pickLang(section.title, locale)}</span>
                    <span className="block text-xs text-text-muted">{dCount}/{tCount} {noi('bài', 'lessons')} · {pct}%</span>
                  </span>
                  {complete && <span className="shrink-0 rounded-full bg-green-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-tone-green">{noi('Xong', 'Done')}</span>}
                </button>

                {/* Bài trong chương */}
                {isOpen && (
                  <>
                  <ul className="mt-1 space-y-0.5 pl-2">
                    {lessons.map((lesson) => {
                      const ldone = isCompleted(lesson.id);
                      const isCurrent = lesson.id === currentLessonId;
                      return (
                        <li key={lesson.id}>
                          <button
                            onClick={() => onJump(lesson)}
                            className={`w-full flex items-center gap-2 rounded-md px-3 py-1.5 text-left text-sm transition-colors ${
                              isCurrent ? 'bg-neon-violet/15 text-tone-violet font-medium' : 'text-text-secondary hover:bg-[var(--bg-glass)] hover:text-text-primary'
                            }`}
                          >
                            {ldone
                              ? <CheckCircle2 className="w-4 h-4 shrink-0 text-tone-green" />
                              : <Circle className="w-4 h-4 shrink-0 text-text-muted" />}
                            <span className="flex-1 min-w-0 truncate">{pickLang(lesson.title, locale)}</span>
                            {isCurrent && <span className="shrink-0 text-[10px] font-bold uppercase text-tone-violet">{noi('Đang học', 'Current')}</span>}
                          </button>
                        </li>
                      );
                    })}
                    {tCount === 0 && <li className="px-3 py-1.5 text-xs text-text-muted">{noi('Chưa có bài trong chương này.', 'No lessons in this chapter yet.')}</li>}
                  </ul>
                  {/* Đề luyện cuối chương — làm ngay trong bài, tự chấm (câu đề thật đã gán chương). */}
                  {counts[section.id] > 0 && (
                    <ChapterQuiz sectionId={section.id} sectionTitle={pickLang(section.title, locale)} count={counts[section.id]} lessonId={lessons[0]?.id} />
                  )}
                  {/* Mở nguyên Phòng Thi lọc đúng chương này (đề thực hành PE đầy đủ). */}
                  {courseCode && counts[section.id] > 0 && (
                    <a
                      href={`/exam?course=${encodeURIComponent(courseCode)}&section=${section.id}`}
                      className="ml-2 mt-1 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-tone-indigo transition-colors hover:bg-neon-indigo/10"
                    >
                      <PenLine className="w-3.5 h-3.5" /> {noi('Mở đề chương này trên Phòng Thi', 'Open this chapter in the Exam Room')}
                    </a>
                  )}
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// Vỏ có tiêu đề gập/mở — dùng ở đầu cột nội dung trang học.
export function CourseRoadmapPanel(props: Props & { defaultOpen?: boolean }) {
  const [open, setOpen] = useState(props.defaultOpen ?? false);
  const { locale: localeHook } = useTranslation();
  const en = (props.locale ?? localeHook) === 'en';
  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl mb-8 overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 px-6 py-4 text-left hover:bg-[var(--bg-glass)] transition-colors"
      >
        <span className="flex items-center gap-2">
          <MapIcon className="w-5 h-5 text-tone-violet" />
          <span className="font-semibold text-text-primary">{en ? 'Learning path' : 'Lộ trình học'}</span>
          <span className="text-sm text-text-muted">· {props.overallProgress}% {en ? 'complete' : 'hoàn thành'}</span>
        </span>
        {open ? <ChevronDown className="w-5 h-5 text-text-muted" /> : <ChevronRight className="w-5 h-5 text-text-muted" />}
      </button>
      {open && (
        <div className="px-6 pb-6 pt-1 border-t border-[var(--border-color)]">
          <CourseRoadmap {...props} />
        </div>
      )}
    </div>
  );
}
