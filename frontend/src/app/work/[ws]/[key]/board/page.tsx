'use client';

/**
 * Board của dự án. Ngăn kéo chi tiết thẻ mở bằng `?issue=<số>` để link chia
 * sẻ được và nút Back đóng được ngăn kéo.
 */

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Info, Plus, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { userName, workApi, workError, type ProjectConfig } from '@/lib/work-api';
import Board from '@/components/work/Board';
import CreateIssueDialog from '@/components/work/CreateIssueDialog';
import IssueDrawer from '@/components/work/IssueDrawer';
import GettingStartedCard from '@/components/work/onboarding/GettingStartedCard';
import StartProjectButton from '@/components/work/onboarding/StartProjectButton';
import ProjectHeader from '@/components/work/ProjectHeader';
import { CompleteSprintDialog } from '@/components/work/SprintDialogs';
import { CREATE_ISSUE_EVENT, useLookups, useProject, useProjectRealtime, wk, projectErrorTitle } from '@/components/work/hooks';
import { AgentLeasesProvider, AssigneeKindFilter, assigneeKindOk, projectHasAgents, type AssigneeKind } from '@/components/work/agents/leases';
import { BoardPageFiltersContext, FilterSection, type BoardPageFilters } from '@/components/work/board/extraFilters';
import {
  EmptyState, IssueTypeIcon, isTyping, UserAvatar, PageLoading,
} from '@/components/work/ui';
import { wt } from '@/components/work/i18n';
import CuongMiniHoiNhanh from '@/components/work/CuongMiniHoiNhanh';

function daysLeft(end: string | null) {
  if (!end) return null;
  const d = Math.ceil((new Date(end).getTime() - Date.now()) / 86_400_000);
  return d;
}

function BoardView({ config, pid, slug }: { config: ProjectConfig; pid: number; slug: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const lk = useLookups(config);
  const meId = useAuthStore((s) => s.user?.id);
  useProjectRealtime(pid);

  const board = useQuery({ queryKey: wk.board(pid), queryFn: () => workApi.board(pid) });
  const [q, setQ] = useState('');
  const [onlyMine, setOnlyMine] = useState(false);
  const [people, setPeople] = useState<number[]>([]);
  const [types, setTypes] = useState<number[]>([]);
  // CTW-28: All / People / Agents.
  const [kind, setKind] = useState<AssigneeKind>('ALL');
  const [createOpen, setCreateOpen] = useState(false);
  const [completeOpen, setCompleteOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const issueParam = Number(search?.get('issue')) || null;
  const openIssue = useCallback((n: number) => {
    const p = new URLSearchParams(search?.toString());
    p.set('issue', String(n));
    router.push(`${pathname}?${p.toString()}`, { scroll: false });
  }, [router, pathname, search]);
  const closeIssue = useCallback(() => {
    const p = new URLSearchParams(search?.toString());
    p.delete('issue');
    const s = p.toString();
    router.push(s ? `${pathname}?${s}` : pathname!, { scroll: false });
  }, [router, pathname, search]);

  // Phím tắt: c = tạo thẻ, / = tìm.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey || issueParam || document.querySelector('[role="dialog"]')) return;
      if (e.key === 'c' && config.permissions.createIssues) { e.preventDefault(); setCreateOpen(true); }
      if (e.key === '/') { e.preventDefault(); searchRef.current?.focus(); }
    };
    const onCreate = () => config.permissions.createIssues && setCreateOpen(true);
    document.addEventListener('keydown', onKey);
    window.addEventListener(CREATE_ISSUE_EVENT, onCreate);
    return () => { document.removeEventListener('keydown', onKey); window.removeEventListener(CREATE_ISSUE_EVENT, onCreate); };
  }, [config.permissions.createIssues, issueParam]);

  const issues = board.data?.issues;
  const assignees = useMemo(() => {
    const ids = new Set((issues ?? []).map((i) => i.assigneeId).filter((x): x is number => !!x));
    return config.members.filter((m) => ids.has(m.id));
  }, [issues, config.members]);

  const visible = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t && !onlyMine && !people.length && !types.length && kind === 'ALL') return null;
    return new Set((issues ?? []).filter((i) => {
      if (onlyMine && i.assigneeId !== meId) return false;
      if (!assigneeKindOk(kind, i.assigneeId, lk)) return false;
      if (people.length && !(i.assigneeId && people.includes(i.assigneeId))) return false;
      if (types.length && !types.includes(i.typeId)) return false;
      if (t && !i.title.toLowerCase().includes(t) && !lk.issueKey(i.number).toLowerCase().includes(t)) return false;
      return true;
    }).map((i) => i.id));
  }, [issues, q, onlyMine, people, types, kind, meId, lk]);
  const filtered = visible !== null;

  const sprint = board.data?.sprint;
  const left = daysLeft(sprint?.endAt ?? null);

  // Bộ lọc của trang — Board vẽ chung một hàng với Group by / quick filters.
  const filterControls = (
    <>
        <div className="relative">
          <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--w-text-3)]" />
          <input
            ref={searchRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && (setQ(''), (e.target as HTMLInputElement).blur())}
            placeholder={wt('board.searchBoard')}
            className="w-input h-[28px] w-[180px] pl-7 text-[12px]"
          />
        </div>
        <div className="flex items-center -space-x-1">
          {assignees.slice(0, 8).map((m) => (
            <button
              key={m.id}
              type="button"
              title={userName(m)}
              onClick={() => setPeople((p) => (p.includes(m.id) ? p.filter((x) => x !== m.id) : [...p, m.id]))}
              className={cn('rounded-full ring-2 ring-[var(--w-panel)] transition-transform hover:z-10 hover:-translate-y-0.5', people.includes(m.id) && 'z-10 ring-[var(--w-accent)]')}
            >
              <UserAvatar user={m} size={24} />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setOnlyMine((v) => !v)} className={cn('w-btn w-btn-sm', onlyMine && 'w-btn-on')}>
          {wt('board.onlyMine')}
        </button>
        {/* Đợt 8D: loại thẻ + People/Agents nằm trong nút "Bộ lọc" của BoardToolbar (pageFilters bên dưới). */}
    </>
  );

  // Đợt 8D: phần của trang trong bong bóng "Bộ lọc" (BoardToolbar) — loại thẻ, People/Agents.
  const issueTypes = useMemo(() => config.issueTypes.filter((t) => t.level !== 1), [config.issueTypes]);
  const rowActive = !!q.trim() || onlyMine || people.length > 0;
  const pageFilters = useMemo<BoardPageFilters>(() => ({
    count: types.length + (kind !== 'ALL' ? 1 : 0),
    rowActive,
    clear: () => { setQ(''); setOnlyMine(false); setPeople([]); setTypes([]); setKind('ALL'); },
    content: (
      <>
        {projectHasAgents(config) && !config.clientView && (
          <FilterSection title={wt('g8d.fAssignee')}>
            <AssigneeKindFilter config={config} value={kind} onChange={setKind} />
          </FilterSection>
        )}
        {issueTypes.length > 0 && (
          <FilterSection title={wt('g8d.fType')}>
            {issueTypes.map((t) => {
              const on = types.includes(t.id);
              return (
                <button key={t.id} type="button" aria-pressed={on} onClick={() => setTypes((ts) => (on ? ts.filter((x) => x !== t.id) : [...ts, t.id]))}
                  className={cn('w-btn w-btn-sm', on && '!border-[var(--w-accent-border)] !bg-[var(--w-accent-soft)] !text-[var(--w-accent-text)]')}>
                  <IssueTypeIcon type={t} size={12} /> {t.name}
                </button>
              );
            })}
          </FilterSection>
        )}
      </>
    ),
  }), [config, issueTypes, kind, types, rowActive]);

  return (
    <div className="flex h-full flex-col">
      <ProjectHeader
        config={config}
        title={sprint ? sprint.name : wt('board.board')}
        // UX-A: "x days left" là thông tin của sprint ⇒ đứng cạnh tên sprint, không chiếm chỗ của nút.
        extra={sprint && left !== null ? (
          <span className={cn('shrink-0 whitespace-nowrap text-[12px] max-sm:!hidden', left < 0 ? 'text-[var(--w-red)]' : 'text-[var(--w-text-3)]')}>
            {left < 0 ? wt('board.daysOverdue', { n: -left }) : left === 0 ? wt('board.endsToday') : wt('board.daysLeft', { n: left })}
          </span>
        ) : undefined}
      >
        {sprint?.state === 'ACTIVE' && config.permissions.manageSprints && (
          <button type="button" className="w-btn w-btn-sm" onClick={() => setCompleteOpen(true)}>
            <CheckCircle2 size={13} /> <span className="hidden sm:inline">{wt('board.completeSprint')}</span>
          </button>
        )}
        {config.permissions.createIssues && (
          <button type="button" className="w-btn w-btn-primary w-btn-sm" onClick={() => setCreateOpen(true)} title={wt('board.createIssueC')}>
            <Plus size={14} /> <span className="hidden sm:inline">{wt('board.create')}</span>
          </button>
        )}
      </ProjectHeader>

      {board.data?.fallback && (
        <div className="flex shrink-0 items-center gap-2 border-b border-[var(--w-border)] bg-[var(--w-accent-soft)] px-4 py-2 text-[12px] text-[var(--w-text-2)]">
          <Info size={13} className="shrink-0 text-[var(--w-accent-text)]" />
          {wt('board.fallback')}
        </div>
      )}
      {/* CTW-28 (§8.5): dự án tắt "Done của agent ⇒ Review" ⇒ nhắc ngay trên board (velocity có thể gồm việc chưa ai duyệt). */}
      {(config.settings?.agents as { doneToReview?: boolean } | undefined)?.doneToReview === false && config.members.some((m) => m.kind === 'AGENT') && (
        <div className="flex shrink-0 items-center gap-2 border-b border-[var(--w-border)] bg-[color-mix(in_srgb,var(--w-orange)_10%,transparent)] px-4 py-2 text-[12px] text-[var(--w-text-2)]">
          <Info size={13} className="shrink-0 text-[var(--w-orange)]" />
          {wt('board.agentsSkipReview')}
        </div>
      )}
      {sprint?.goal && (
        <div className="shrink-0 border-b border-[var(--w-border)] px-4 py-2 text-[12px] text-[var(--w-text-2)]">
          <span className="font-medium text-[var(--w-text)]">{wt('board.sprintGoal')}</span> {sprint.goal}
        </div>
      )}

      {/* Danh sách "Getting started" — tự ẩn khi xong hoặc bị tắt. */}
      <GettingStartedCard config={config} slug={slug} onCreateIssue={config.permissions.createIssues ? () => setCreateOpen(true) : undefined} className="mx-4 mt-3 shrink-0" />

      {config.permissions.transition && <CuongMiniHoiNhanh pid={config.id} slug={config.workspace.slug} projectKey={config.key} className="w-card mx-4 mb-2 shrink-0 overflow-hidden" />}
      <div className="min-h-0 flex-1">
        {board.isLoading ? (
          <PageLoading />
        ) : board.error ? (
          <EmptyState title={wt('board.loadFailed')} body={workError(board.error)} action={<button type="button" className="w-btn" onClick={() => board.refetch()}>{wt('board.tryAgain')}</button>} />
        ) : board.data && !board.data.issues.length && !filtered ? (
          <EmptyState
            title={wt('board.emptyTitle')}
            body={config.permissions.createIssues ? wt('board.emptyBodyCreate') : wt('board.emptyBody')}
            action={config.permissions.createIssues ? <button type="button" className="w-btn w-btn-primary" onClick={() => setCreateOpen(true)}><Plus size={14} /> {wt('board.createIssue')}</button> : undefined}
          />
        ) : board.data ? (
          <AgentLeasesProvider config={config}>
            <BoardPageFiltersContext.Provider value={pageFilters}>
              <Board config={config} lk={lk} data={board.data} visible={visible} onOpen={openIssue} toolbarLeading={filterControls} />
            </BoardPageFiltersContext.Provider>
          </AgentLeasesProvider>
        ) : null}
      </div>

      <CreateIssueDialog open={createOpen} onClose={() => setCreateOpen(false)} config={config} onCreated={openIssue} />
      {sprint && completeOpen && (
        <CompleteSprintDialog
          open
          onClose={() => setCompleteOpen(false)}
          pid={pid}
          sprint={{ ...sprint, completedAt: null, committedPoints: null, completedPoints: null, position: 0 }}
          plannedSprints={config.sprints.filter((s) => s.state === 'PLANNED').map((s) => ({ ...s, completedAt: null, committedPoints: null, completedPoints: null, position: 0 }))}
        />
      )}
      <IssueDrawer pid={pid} num={issueParam} onClose={closeIssue} onOpenIssue={openIssue} />
    </div>
  );
}

// useSearchParams bắt buộc nằm trong <Suspense> — thiếu là Next 14 báo lỗi lúc build.
export default function BoardPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <BoardPageInner />
    </Suspense>
  );
}

function BoardPageInner() {
  const params = useParams<{ ws: string; key: string }>();
  const { pid, config, isLoading, error } = useProject(params.ws, params.key);
  if (isLoading) return <PageLoading />;
  if (error || !config || !pid) {
    return <EmptyState title={projectErrorTitle(error)} body={error ? workError(error) : wt('common.projectNotFoundBody')} action={<StartProjectButton label={wt('common.startNewProject')} />} />;
  }
  return <BoardView config={config} pid={pid} slug={params.ws} />;
}
