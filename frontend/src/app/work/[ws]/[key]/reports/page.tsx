'use client';

/**
 * Báo cáo của dự án. Tab đang mở nằm trong `?tab=` để link chia sẻ được
 * (giáo viên mở thẳng tab Contributions).
 */

import { Suspense, useCallback } from 'react';
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import { workError, type ProjectConfig } from '@/lib/work-api';
import ProjectHeader from '@/components/work/ProjectHeader';
import { useLookups, useProject, useProjectRealtime, projectErrorTitle } from '@/components/work/hooks';
import { EmptyState, PageLoading } from '@/components/work/ui';
import { cn } from '@/lib/utils';
import BurndownTab from '@/components/work/reports/BurndownTab';
import VelocityTab from '@/components/work/reports/VelocityTab';
import FlowTab from '@/components/work/reports/FlowTab';
import ReleaseTab from '@/components/work/reports/ReleaseTab';
import SprintReportTab from '@/components/work/reports/SprintReportTab';
import EpicsTab from '@/components/work/reports/EpicsTab';
// CTW Đóng góp (10/10/2026): tab Contributions = bảng chỉ số đầy đủ + chi tiết người + theo task + đánh giá chéo.
import ContribView from '@/components/work/contrib/ContribView';
import HealthTab from '@/components/work/reports/HealthTab';
import WeeklyReportTab from '@/components/work/reports/WeeklyReportTab';
import TimeTab from '@/components/work/reports/TimeTab';
import CapacityTab from '@/components/work/reports/CapacityTab';
import RolesTab from '@/components/work/reports/RolesTab'; // dm5 G4 (C5): giờ theo vai C1–C5
import IssueDrawer from '@/components/work/IssueDrawer';
import { ClientWeeklyTab, SteeringTab } from '@/components/work/reports/S4ReportTabs';
import { studioOn } from '@/components/work/studio/shared';
import { ProjectAgentsReport } from '@/components/work/agents/PeopleVsAgents';
import { projectHasAgents } from '@/components/work/agents/leases';
import Link from 'next/link';
import { LayoutTemplate, Presentation } from 'lucide-react';
import { wt } from '@/components/work/i18n';

const TABS = [
  { id: 'health', get label() { return wt('rep.tab_health'); } },
  { id: 'weekly', get label() { return wt('rep.tab_weekly'); } },
  { id: 'burndown', get label() { return wt('rep.tab_burndown'); } },
  { id: 'velocity', get label() { return wt('rep.tab_velocity'); } },
  // UX-B: dòng chảy (CFD, throughput, cycle time, aging WIP) + burnup theo release.
  { id: 'flow', get label() { return wt('charts.tabFlow'); } },
  { id: 'release', get label() { return wt('charts.tabRelease'); } },
  { id: 'sprint', get label() { return wt('rep.tab_sprint'); } },
  { id: 'epics', get label() { return wt('rep.tab_epics'); } },
  { id: 'contributions', get label() { return wt('rep.tab_contributions'); } },
  { id: 'time', get label() { return wt('rep.tab_time'); } },
  // dm5 G4 (C5): giờ theo 5 mũ C1–C5 mỗi tuần + cảnh báo QA thấp / quá giờ.
  { id: 'roles', get label() { return wt('g4.tabRoles'); } },
  { id: 'capacity', get label() { return wt('rep.tab_capacity'); } },
  // CTW-28 A15: chỉ hiện khi dự án có AI agent (lọc trong ReportsView).
  { id: 'agents', get label() { return wt('rep.tab_agents'); } },
  // Đợt S4 (mô-đun reports): chỉ hiện khi bật + người của đội (lọc trong ReportsView).
  { id: 'client', get label() { return wt('rep.tab_client'); } },
  { id: 'steering', get label() { return wt('rep.tab_steering'); } },
] as const;
type TabId = (typeof TABS)[number]['id'];
const S4_TABS: ReadonlySet<string> = new Set(['client', 'steering']);

function ReportsView({ config, pid }: { config: ProjectConfig; pid: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const lk = useLookups(config);
  useProjectRealtime(pid);

  const reportsOn = studioOn(config, 'reports') && !!config.permissions.viewReports;
  const hasAgents = projectHasAgents(config) && config.role !== 'CLIENT' && !config.clientView;
  // CTW Đóng góp: khách không thấy số liệu đóng góp của đội (máy chủ cũng chặn 403).
  const teamSide = config.role !== 'CLIENT' && !config.clientView;
  const tabs = TABS.filter((t) => (reportsOn || !S4_TABS.has(t.id)) && (t.id !== 'agents' || hasAgents) && (t.id !== 'contributions' || teamSide) && ((t.id !== 'flow' && t.id !== 'release' && t.id !== 'roles') || teamSide));
  const raw = search?.get('tab');
  const tab: TabId = tabs.some((t) => t.id === raw) ? (raw as TabId) : 'health';
  const setTab = useCallback((id: TabId) => {
    const p = new URLSearchParams(search?.toString());
    if (id === 'health') p.delete('tab');
    else p.set('tab', id);
    const s = p.toString();
    router.replace(s ? `${pathname}?${s}` : pathname!, { scroll: false });
  }, [router, pathname, search]);

  // ?issue=<số> mở ngăn chi tiết thẻ (từ tab Health).
  const issueParam = Number(search?.get('issue'));
  const openNum = Number.isInteger(issueParam) && issueParam > 0 ? issueParam : null;
  const setIssue = useCallback((num: number | null) => {
    const p = new URLSearchParams(search?.toString());
    if (num) p.set('issue', String(num));
    else p.delete('issue');
    const s = p.toString();
    router.replace(s ? `${pathname}?${s}` : pathname!, { scroll: false });
  }, [router, pathname, search]);

  return (
    <div className="flex h-full flex-col">
      <ProjectHeader config={config} title={wt('portal.tReports')}>
        {/* CTW đợt 8b: trình soạn báo cáo kéo-thả + lịch tự gửi (đội dự án). */}
        {teamSide && (
          <Link href={`/work/${config.workspace.slug}/${config.key}/reports/builder`} className="w-btn w-btn-sm" data-testid="header-report-builder"><LayoutTemplate size={14} />{wt('c8b.tabBuilder')}</Link>
        )}
        {reportsOn && (
          <Link href={`/work/${config.workspace.slug}/${config.key}/present`} className="w-btn w-btn-sm" data-testid="header-present"><Presentation size={14} />{wt('rep.present')}</Link>
        )}
      </ProjectHeader>

      <div className="shrink-0 overflow-x-auto border-b border-[var(--w-border)] px-4">
        <div className="flex gap-1" role="tablist" aria-label={wt('portal.tReports')}>
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                '-mb-px whitespace-nowrap border-b-2 px-2.5 py-2.5 text-[13px] font-medium transition-colors',
                tab === t.id
                  ? 'border-[var(--w-accent)] text-[var(--w-text)]'
                  : 'border-transparent text-[var(--w-text-2)] hover:text-[var(--w-text)]',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
        <div className="w-page">
          {tab === 'health' && <HealthTab pid={pid} config={config} onOpenIssue={setIssue} />}
          {tab === 'weekly' && <WeeklyReportTab pid={pid} config={config} />}
          {tab === 'burndown' && <BurndownTab pid={pid} />}
          {tab === 'velocity' && <VelocityTab pid={pid} />}
          {tab === 'flow' && <FlowTab pid={pid} onOpenIssue={setIssue} />}
          {tab === 'release' && <ReleaseTab pid={pid} />}
          {tab === 'sprint' && <SprintReportTab pid={pid} config={config} lk={lk} />}
          {tab === 'epics' && <EpicsTab pid={pid} config={config} lk={lk} />}
          {tab === 'contributions' && <ContribView pid={pid} config={config} />}
          {tab === 'time' && <TimeTab pid={pid} config={config} onOpenIssue={setIssue} />}
          {tab === 'roles' && <RolesTab pid={pid} config={config} />}
          {tab === 'capacity' && <CapacityTab pid={pid} config={config} />}
          {tab === 'agents' && hasAgents && <ProjectAgentsReport config={config} />}
          {tab === 'client' && reportsOn && <ClientWeeklyTab config={config} />}
          {tab === 'steering' && reportsOn && <SteeringTab config={config} />}
        </div>
      </div>
      <IssueDrawer pid={pid} num={openNum} onClose={() => setIssue(null)} onOpenIssue={(n) => setIssue(n)} />
    </div>
  );
}

// useSearchParams bắt buộc nằm trong <Suspense> — thiếu là Next 14 báo lỗi lúc build.
export default function ReportsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ReportsPageInner />
    </Suspense>
  );
}

function ReportsPageInner() {
  const params = useParams<{ ws: string; key: string }>();
  const { pid, config, isLoading, error } = useProject(params.ws, params.key);
  if (isLoading) return <PageLoading />;
  if (error || !config || !pid) {
    return <EmptyState title={projectErrorTitle(error)} body={error ? workError(error) : wt('dash.mayDeleted')} />;
  }
  return <ReportsView config={config} pid={pid} />;
}
