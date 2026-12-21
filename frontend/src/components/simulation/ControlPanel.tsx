'use client';

/**
 * Bảng điều khiển trái: chọn kịch bản và các biến thể của nó.
 *
 * Mỗi kịch bản tự khai báo danh sách tuỳ chọn trong `scenario.options`, nên
 * bảng này không biết gì về REST hay Redis — thêm kịch bản mới là bảng tự
 * mọc thêm nút, không phải sửa một dòng nào ở đây.
 *
 * 21/12/2026 — hai thay đổi sau một lượt người dùng thử thật:
 *  1. Ô TÌM + bộ LỌC theo mục ngay đầu danh sách. Trước đó muốn tìm
 *     "HashMap" phải cuộn qua 60 thẻ, và Tìm-trong-trang của trình duyệt
 *     không thấy vì danh sách nằm trong khung cuộn riêng.
 *  2. Bộ chọn NHÁNH (tuỳ chọn của kịch bản) tách thành `ScenarioOptionsEditor`
 *     để đặt NGAY DƯỚI sân khấu. Nằm ở cuối danh sách thì người học phải cuộn
 *     hết các nhóm mới thấy, nhiều người tưởng kịch bản chỉ có một nhánh.
 */

import { useMemo, useState } from 'react';
import { Check, GraduationCap, Search, X } from 'lucide-react';
import type { Lang, Scenario, ScenarioOptions } from './types';
import { lessonPath, tr } from './types';
import { SCENARIO_GROUPS, SCENARIOS, groupOf, scenariosInGroup } from './scenarios';

interface Props {
  scenario: Scenario;
  options: ScenarioOptions;
  lang: Lang;
  onSelectScenario: (id: string) => void;
  onChangeOption: (optionId: string, value: string) => void;
  /**
   * Có vẽ bộ chọn nhánh ở cuối danh sách không. Trang xưởng đặt nó cạnh sân
   * khấu nên truyền `false`; giữ mặc định `true` cho nơi nhúng khác.
   */
  showOptions?: boolean;
}

/** Bỏ dấu tiếng Việt + chữ thường, để "hang doi" khớp "Hàng đợi". */
export function foldVi(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

/** Toàn bộ chữ có thể tìm của một kịch bản, đã bỏ dấu. */
function haystackOf(s: Scenario): string {
  const group = SCENARIO_GROUPS.find((g) => g.id === groupOf(s));
  const parts = [
    s.id,
    s.name.vi,
    s.name.en,
    s.tagline.vi,
    s.tagline.en,
    group?.name.vi ?? '',
    group?.name.en ?? '',
    s.lesson?.subject ?? '',
    s.lesson?.code ?? '',
    s.lesson?.title.vi ?? '',
    s.lesson?.title.en ?? '',
    ...(s.keywords ?? []),
    ...s.options.flatMap((o) => o.choices.map((c) => `${c.label} ${c.fullLabel ?? ''}`)),
  ];
  return foldVi(parts.join(' \u2022 '));
}

export default function ControlPanel({ scenario, options, lang, onSelectScenario, onChangeOption, showOptions = true }: Props) {
  const vi = lang === 'vi';
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<string | null>(null);

  // Chỉ mục tìm kiếm dựng MỘT lần — danh sách kịch bản là hằng số.
  const index = useMemo(() => new Map(SCENARIOS.map((s) => [s.id, haystackOf(s)])), []);

  const tokens = useMemo(() => foldVi(query).split(/\s+/).filter(Boolean), [query]);
  const filtering = tokens.length > 0 || groupFilter !== null;

  const matches = (s: Scenario): boolean => {
    if (groupFilter && groupOf(s) !== groupFilter) return false;
    if (tokens.length === 0) return true;
    const hay = index.get(s.id) ?? '';
    return tokens.every((t) => hay.includes(t));
  };

  const visibleByGroup = SCENARIO_GROUPS.map((g) => ({ group: g, list: scenariosInGroup(g.id).filter(matches) }));
  const total = visibleByGroup.reduce((n, g) => n + g.list.length, 0);
  const currentHidden = filtering && !matches(scenario);

  const clearFilters = () => {
    setQuery('');
    setGroupFilter(null);
  };

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      {/* ── Tìm & lọc — dính ở đầu khung cuộn ─────────────────────── */}
      <div className="sticky top-0 z-10 space-y-2 border-b border-[#141c31] bg-[#070b16] p-4 pb-3">
        <label className="relative block">
          <span className="sr-only">{vi ? 'Tìm mô phỏng' : 'Search simulations'}</span>
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5d6d8c]" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && query) {
                e.preventDefault();
                e.stopPropagation();
                setQuery('');
              }
            }}
            placeholder={vi ? 'Tìm: HashMap, TCP, JWT, hàng đợi…' : 'Search: HashMap, TCP, JWT, queue…'}
            className="w-full rounded-lg border border-[#243050] bg-[#0a0f1e] py-2 pl-8 pr-8 text-[13px] text-[#e8eefc] placeholder:text-[#4d5b76] focus:border-[#3a4d7a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed]/60"
            aria-describedby="sim-search-count"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-1.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-[#6f8098] hover:text-[#e8eefc] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7c3aed]"
              aria-label={vi ? 'Xoá chữ tìm' : 'Clear search'}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </label>

        {/* Lọc theo mục. Bấm lại mục đang chọn = bỏ lọc. */}
        <div className="flex flex-wrap gap-1" role="group" aria-label={vi ? 'Lọc theo chủ đề' : 'Filter by topic'}>
          <button
            type="button"
            onClick={() => setGroupFilter(null)}
            aria-pressed={groupFilter === null}
            className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7c3aed] ${
              groupFilter === null ? 'border-[#3a4d7a] bg-[#131f38] text-[#e8eefc]' : 'border-[#1d2740] bg-[#0a0f1e] text-[#6f8098] hover:text-[#c3cfe4]'
            }`}
          >
            {vi ? 'Tất cả' : 'All'}
          </button>
          {SCENARIO_GROUPS.map((g) => {
            const on = groupFilter === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setGroupFilter(on ? null : g.id)}
                aria-pressed={on}
                className="rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7c3aed]"
                style={{
                  borderColor: on ? g.accent : '#1d2740',
                  background: on ? `${g.accent}22` : '#0a0f1e',
                  color: on ? g.accent : '#7f8fab',
                }}
              >
                {tr(g.name, lang)}
              </button>
            );
          })}
        </div>

        <p id="sim-search-count" className="text-[11px] text-[#5d6d8c]" aria-live="polite">
          {filtering
            ? vi
              ? `${total} mô phỏng khớp`
              : `${total} matching`
            : vi
              ? `${SCENARIOS.length} mô phỏng · gõ tên, thuật ngữ hoặc mã môn (không dấu cũng được)`
              : `${SCENARIOS.length} simulations · type a name, term or course code`}
          {filtering ? (
            <button type="button" onClick={clearFilters} className="ml-2 font-semibold text-[#a78bfa] underline-offset-2 hover:underline">
              {vi ? 'Bỏ lọc' : 'Clear filters'}
            </button>
          ) : null}
        </p>
      </div>

      <div className="flex flex-col gap-5 p-4 pt-3">
        {currentHidden ? (
          <p className="rounded-lg border border-[#243050] bg-[#0a0f1e] px-3 py-2 text-[11.5px] leading-relaxed text-[#93a4c4]">
            {vi ? 'Đang xem: ' : 'Now showing: '}
            <span className="font-semibold text-[#e8eefc]">{tr(scenario.name, lang)}</span>
            {vi ? ' (không nằm trong kết quả lọc).' : ' (not in the filtered results).'}
          </p>
        ) : null}

        {total === 0 ? (
          <div className="rounded-xl border border-dashed border-[#243050] p-4 text-center text-[12.5px] text-[#93a4c4]">
            {vi ? `Không có mô phỏng nào khớp “${query}”.` : `No simulation matches “${query}”.`}
            <button type="button" onClick={clearFilters} className="mt-2 block w-full font-semibold text-[#a78bfa] hover:underline">
              {vi ? 'Xem lại tất cả' : 'Show all again'}
            </button>
          </div>
        ) : null}

        {/* Kịch bản gom theo MỤC. Mười kịch bản nền tảng web nằm chung một danh
            sách phẳng thì còn đọc được; tới khi mỗi khoá học đóng góp thêm hai
            chục kịch bản của riêng nó thì phải có vách ngăn. */}
        {visibleByGroup.map(({ group, list }) => {
          if (list.length === 0) return null;
          return (
            <section key={group.id} aria-label={tr(group.name, lang)}>
              <h2 className="mb-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em]">
                <span className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: group.accent, boxShadow: `0 0 10px ${group.accent}` }} />
                <span style={{ color: group.accent }}>{tr(group.name, lang)}</span>
                <span className="text-[#3f4d68]">{list.length}</span>
              </h2>
              {group.blurb ? <p className="mb-2.5 text-[11px] leading-relaxed text-[#5d6d8c]">{tr(group.blurb, lang)}</p> : null}
              <div className="space-y-2">
                {list.map((s) => {
                  const active = s.id === scenario.id;
                  const Icon = s.icon;
                  return (
                    <div key={s.id}>
                      <button
                        type="button"
                        onClick={() => onSelectScenario(s.id)}
                        aria-pressed={active}
                        className="group flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7c3aed]"
                        style={{
                          borderColor: active ? `${s.accent}88` : '#1d2740',
                          background: active ? `${s.accent}14` : '#0a0f1e',
                          boxShadow: active ? `0 0 26px -10px ${s.accent}` : 'none',
                        }}
                      >
                        <span
                          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
                          style={{ borderColor: `${s.accent}55`, background: `${s.accent}1a`, color: s.accent }}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5">
                            <span className={`text-[13.5px] font-bold ${active ? 'text-[#f2f6ff]' : 'text-[#c3cfe4]'}`}>
                              {tr(s.name, lang)}
                            </span>
                            {active ? <Check className="h-3.5 w-3.5 shrink-0" style={{ color: s.accent }} /> : null}
                          </span>
                          <span className="mt-1 block text-[11.5px] leading-relaxed text-[#6f8098]">{tr(s.tagline, lang)}</span>
                          {s.options.some((o) => o.choices.length > 1) ? (
                            <span className="mt-1 block text-[10.5px] font-semibold text-[#5d6d8c]">
                              {vi ? 'Nhánh: ' : 'Branches: '}
                              {s.options
                                .flatMap((o) => o.choices.map((c) => c.label))
                                .slice(0, 6)
                                .join(' · ')}
                              {s.options.reduce((n, o) => n + o.choices.length, 0) > 6 ? ' …' : ''}
                            </span>
                          ) : null}
                        </span>
                      </button>
                      {/* Bài giảng tương ứng — nằm NGOÀI nút chọn kịch bản, vì
                          một thẻ <a> lồng trong <button> là HTML sai và trình
                          duyệt sẽ nuốt mất một trong hai cú bấm. */}
                      {s.lesson ? (
                        <a
                          href={lessonPath(s.lesson)}
                          className="mt-1 flex items-start gap-1 px-3 font-mono text-[11px] text-[#5d6f90] transition-colors hover:text-[#93a4c4]"
                          title={vi ? 'Mở bài học trong giáo trình' : 'Open the lesson in the curriculum'}
                        >
                          <GraduationCap className="mt-0.5 h-3 w-3 shrink-0" />
                          <span>
                            {s.lesson.subject ? `${s.lesson.subject} ` : ''}
                            {vi ? 'Bài' : 'Lesson'} {s.lesson.code} · {tr(s.lesson.title, lang)}
                          </span>
                        </a>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {showOptions ? <ScenarioOptionsEditor scenario={scenario} options={options} lang={lang} onChangeOption={onChangeOption} /> : null}
      </div>
    </div>
  );
}

/**
 * Bộ chọn NHÁNH của kịch bản đang xem (method, status, tình huống…).
 *
 * `compact` = dải ngang đặt sát sân khấu: nhãn tuỳ chọn và các nút nằm cùng
 * hàng, gợi ý của lựa chọn đang bật hiện ngay bên dưới.
 */
export function ScenarioOptionsEditor({
  scenario,
  options,
  lang,
  onChangeOption,
  compact = false,
}: {
  scenario: Scenario;
  options: ScenarioOptions;
  lang: Lang;
  onChangeOption: (optionId: string, value: string) => void;
  compact?: boolean;
}) {
  if (scenario.options.length === 0) return null;
  return (
    <div className={compact ? 'space-y-2' : 'flex flex-col gap-5'}>
      {scenario.options.map((opt) => {
        const current = opt.choices.find((c) => c.value === options[opt.id]);

        // Gom nhóm khi lựa chọn có khai báo `group` (14 mã HTTP → 4 nhóm).
        // Giữ đúng thứ tự nhóm xuất hiện lần đầu, không sắp xếp lại: thứ tự
        // trong dữ liệu là thứ tự sư phạm mà tác giả kịch bản đã cân nhắc.
        const grouped = opt.choices.some((c) => c.group);
        const groups: { name: string; choices: typeof opt.choices }[] = [];
        for (const choice of opt.choices) {
          const name = choice.group ? tr(choice.group, lang) : '';
          const bucket = groups.find((g) => g.name === name);
          if (bucket) bucket.choices.push(choice);
          else groups.push({ name, choices: [choice] });
        }

        const renderChoice = (choice: (typeof opt.choices)[number]) => {
          const active = options[opt.id] === choice.value;
          const color = choice.color ?? scenario.accent;
          return (
            <button
              key={choice.value}
              type="button"
              onClick={() => onChangeOption(opt.id, choice.value)}
              aria-pressed={active}
              aria-label={choice.fullLabel ? `${choice.label} — ${choice.fullLabel}` : choice.label}
              title={[choice.fullLabel, choice.hint ? tr(choice.hint, lang) : null].filter(Boolean).join(' — ') || undefined}
              className="rounded-lg border px-2.5 py-1.5 font-mono text-[12px] font-bold transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7c3aed]"
              style={{
                borderColor: active ? color : '#233052',
                background: active ? `${color}22` : '#0a0f1e',
                color: active ? color : '#8b9bb6',
                boxShadow: active ? `0 0 18px -8px ${color}` : 'none',
              }}
            >
              {choice.label}
            </button>
          );
        };

        const labelId = `sim-opt-${scenario.id}-${opt.id}`;
        return (
          <div key={opt.id} role="group" aria-labelledby={labelId} className={compact ? 'flex flex-wrap items-start gap-x-3 gap-y-1.5' : ''}>
            <h2
              id={labelId}
              className={
                compact
                  ? 'shrink-0 pt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8fab]'
                  : 'mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5d6d8c]'
              }
            >
              {tr(opt.label, lang)}
            </h2>

            <div className={compact ? 'min-w-0 flex-1' : ''}>
              {grouped ? (
                <div className={compact ? 'flex flex-wrap items-center gap-x-3 gap-y-1.5' : 'space-y-2'}>
                  {groups.map((g) => (
                    <div key={g.name} className={compact ? 'flex flex-wrap items-center gap-1.5' : ''}>
                      <div className={compact ? 'text-[10px] font-semibold uppercase tracking-wider text-[#4d5b76]' : 'mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#4d5b76]'}>
                        {g.name}
                      </div>
                      <div className="flex flex-wrap gap-1.5">{g.choices.map(renderChoice)}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">{opt.choices.map(renderChoice)}</div>
              )}

              {/* Nhãn đầy đủ + gợi ý của lựa chọn đang chọn. Nút bấm chỉ đủ chỗ
                  cho "422", còn "422 Unprocessable Entity" và lời giải thích
                  hiện ở đây — đọc được mà không phải rê chuột. */}
              {current?.fullLabel || current?.hint ? (
                <div className={compact ? 'mt-1.5 flex flex-wrap items-baseline gap-x-2' : 'mt-2 space-y-0.5'}>
                  {current.fullLabel ? (
                    <p className="font-mono text-[11.5px] font-bold" style={{ color: current.color ?? scenario.accent }}>
                      {current.fullLabel}
                    </p>
                  ) : null}
                  {current.hint ? <p className="text-[11.5px] leading-relaxed text-[#8193b0]">{tr(current.hint, lang)}</p> : null}
                </div>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
