'use client';

/**
 * /cv/review — the STATIC rules-engine review (Phase 3). Free, instant, no LLM.
 * A diagnostic, not a celebration: it shows what a recruiter would register in
 * six seconds, then a specific, uncomfortable, correct list of what's wrong.
 * No score animations, no confetti — its power is being sober.
 */
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  ArrowLeft, Loader2, AlertOctagon, AlertTriangle, Info,
  CheckCircle2, ScanEye, Target as TargetIcon, Sparkles, ShieldAlert, HelpCircle, Dumbbell,
} from 'lucide-react';
import { cvApi } from '@/lib/cv-api';
import type { CvLintResult, CvSeverity, CvCritiqueResult } from '@/types/cv';
import { useNgonNguDn } from '@/lib/dichKhu';
import { dn } from '@/app/cv/dn';
import { dichSoat } from '@/app/cv/dichSoat';
import { useTieuDeTab } from '@/hooks/useTieuDeTab';

const MARKETS = [
  { value: 'VN', get label() { return dn('Việt Nam'); } },
  { value: 'INTERNATIONAL', get label() { return dn('Quốc tế (US/EU/remote)'); } },
];
const LEVELS = ['STUDENT', 'FRESHER', 'JUNIOR', 'MID', 'SENIOR', 'LEAD'];

const SEV_META: Record<CvSeverity, { label: string; icon: React.ElementType; cls: string }> = {
  CRITICAL: { get label() { return dn('Nghiêm trọng'); }, icon: AlertOctagon, cls: 'text-red-500' },
  MAJOR: { get label() { return dn('Lớn'); }, icon: AlertTriangle, cls: 'text-amber-500' },
  MINOR: { get label() { return dn('Nhỏ'); }, icon: Info, cls: 'text-sky-500' },
};
const BAND_META: Record<string, { label: string; cls: string }> = {
  INTERVIEW: { get label() { return dn('Có cửa được gọi phỏng vấn'); }, cls: 'text-emerald-500' },
  MAYBE: { get label() { return dn('Nửa vời — dễ bị bỏ qua'); }, cls: 'text-amber-500' },
  REJECT: { get label() { return dn('Nhiều khả năng bị loại'); }, cls: 'text-red-500' },
};

export default function CvReviewPage() {
  useTieuDeTab('Soát CV', 'CV review');
  useNgonNguDn(); // vẽ lại khi người dùng đổi ngôn ngữ web (chữ lấy qua `dn`)
  const router = useRouter();
  const [market, setMarket] = useState('VN');
  const [level, setLevel] = useState<string>('');
  const [res, setRes] = useState<CvLintResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [needLogin, setNeedLogin] = useState(false);
  // AI critique (Phase 7)
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [needPro, setNeedPro] = useState(false);
  const [critique, setCritique] = useState<CvCritiqueResult | null>(null);
  const [critiquing, setCritiquing] = useState(false);

  useEffect(() => {
    cvApi.critiqueStatus()
      .then((r) => { setAiAvailable(r.data.data.available); setNeedPro(!!r.data.data.needPro); })
      .catch(() => setAiAvailable(false));
  }, []);

  // P9 — CV → Interview: stash the CV text so /interview pre-fills its personalize
  // flow, then jump there. The CV literally seeds the practice questions.
  const practiceFromCv = async () => {
    try {
      const res = await cvApi.exportCv('txt');
      const text = await (res.data as Blob).text();
      sessionStorage.setItem('cvbuilder:interviewCv', text.slice(0, 16000));
    } catch { /* proceed without stash — interview page still works */ }
    router.push('/interview');
  };

  const runCritique = async () => {
    setCritiquing(true);
    try {
      let data: CvCritiqueResult;
      try {
        data = (await cvApi.critique()).data.data;
      } catch (e1) {
        // Auto-retry once on a transient failure (slow gateway → timeout / 5xx /
        // dropped connection). A 4xx (quota, Pro gate, validation) is a real block
        // and is surfaced as-is, not retried.
        const status = (e1 as { response?: { status?: number }; code?: string })?.response?.status;
        const transient = !status || status >= 500 || (e1 as { code?: string })?.code === 'ECONNABORTED';
        if (!transient) throw e1;
        toast.info(dn('Gateway hơi chậm — đang thử lại…'));
        await new Promise((r) => setTimeout(r, 1200));
        data = (await cvApi.critique()).data.data;
      }
      setCritique(data);
    } catch (e) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || dn('AI chấm thất bại — thử lại sau giây lát.'));
    } finally { setCritiquing(false); }
  };

  const run = useCallback(async (m: string, l: string) => {
    setLoading(true);
    try {
      const r = await cvApi.lint({ market: m, ...(l ? { level: l } : {}) });
      setRes(r.data.data);
      setLevel(r.data.data.level);
    } catch (e) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      if (status === 401) setNeedLogin(true);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { run('VN', ''); }, [run]);

  const issuesBySeverity = (sev: CvSeverity) => res?.issues.filter((i) => i.severity === sev) ?? [];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] pt-16">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:py-10">
        <Link href="/cv" className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
          <ArrowLeft className="h-4 w-4" /> CV Builder
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">{dn('Chấm CV — bản miễn phí')}</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {dn('Bắt lỗi bằng luật, không dùng AI, không tốn gì. Đây là những thứ nhà tuyển dụng loại bạn vì chúng — trước khi họ kịp làm thế.')}
        </p>

        {/* Market / level controls */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <select value={market} onChange={(e) => { setMarket(e.target.value); run(e.target.value, level); }}
            className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-1.5 text-sm">
            {MARKETS.map((m) => <option key={m.value} value={m.value}>{dn('Thị trường:')} {m.label}</option>)}
          </select>
          <select value={level} onChange={(e) => { setLevel(e.target.value); run(market, e.target.value); }}
            className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-1.5 text-sm">
            {LEVELS.map((l) => <option key={l} value={l}>{dn('Cấp:')} {l}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="mt-10 flex items-center gap-2 text-[var(--text-secondary)]"><Loader2 className="h-4 w-4 animate-spin" /> {dn('Đang chấm…')}</div>
        ) : needLogin ? (
          <div className="mt-8 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 text-sm text-[var(--text-secondary)]">
            {dn('Bạn cần đăng nhập.')} <Link href="/login" className="text-[var(--accent-color)]">{dn('Đăng nhập')}</Link>
          </div>
        ) : res ? (
          <div className="mt-6 space-y-5">
            {/* Score + band */}
            <section className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5">
              <div className="flex items-center gap-5">
                <div className="text-center">
                  <div className="text-4xl font-semibold tabular-nums">{res.score}</div>
                  <div className="text-xs text-[var(--text-secondary)]">/ 100</div>
                </div>
                <div className="h-12 w-px bg-[var(--border-color)]" />
                <div>
                  <div className={`text-sm font-semibold ${BAND_META[res.band]?.cls}`}>{BAND_META[res.band]?.label}</div>
                  <div className="mt-1 text-xs text-[var(--text-secondary)]">
                    {res.counts.items} {dn('mục ·', res.counts.items)} {res.counts.bullets} {dn('dòng ·', res.counts.bullets)} {res.counts.strongBullets} {dn('mạnh ·')} {res.counts.weakBullets} {dn('yếu ·')} {res.counts.bulletsWithMetric} {dn('có số')}
                  </div>
                </div>
              </div>
            </section>

            {/* AI Critique (Phase 7) */}
            <section className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-medium"><Sparkles className="h-4 w-4" /> {dn('AI chấm sâu — như một senior khó tính')}</div>
                {aiAvailable !== false && !critique && (
                  <button onClick={runCritique} disabled={critiquing || aiAvailable === null}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-color)] px-3 py-1.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50">
                    {critiquing ? <><Loader2 className="h-4 w-4 animate-spin" /> {dn('Đang chấm…')}</> : <><Sparkles className="h-4 w-4" /> {dn('Chấm bằng AI')}</>}
                  </button>
                )}
              </div>

              {aiAvailable === false && needPro && (
                <div className="mt-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
                  {dn('Tính năng AI của CV Builder dành cho tài khoản')} <strong>Pro</strong>{dn('. Bản chấm miễn phí bên dưới vẫn bắt phần lớn lỗi.')}
                  <Link href="/pro" className="ml-2 inline-flex items-center gap-1 rounded bg-amber-500 px-2.5 py-1 text-xs font-semibold text-black hover:opacity-90">{dn('Nâng cấp Pro')}</Link>
                </div>
              )}
              {aiAvailable === false && !needPro && (
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  {dn('AI chưa được cấu hình — bản chấm miễn phí bên dưới vẫn bắt phần lớn lỗi.')}
                </p>
              )}
              {aiAvailable !== false && !critique && !critiquing && (
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  {dn('AI review CV như hiring manager: verdict, lỗi kèm cách sửa (chỉ dùng sự thật của bạn, không bịa), và')} <strong>{dn('những câu interviewer sẽ hỏi')}</strong> {dn('về từng claim.')}
                </p>
              )}

              {critique && (
                <div className="mt-4 space-y-4">
                  <div className="flex items-center gap-3">
                    <span className={`text-sm font-semibold ${BAND_META[critique.overallVerdict]?.cls}`}>{BAND_META[critique.overallVerdict]?.label}</span>
                    {critique.injectionAttempted && (
                      <span className="inline-flex items-center gap-1 rounded bg-red-500/10 px-2 py-0.5 text-xs text-red-500"><ShieldAlert className="h-3 w-3" /> {dn('Phát hiện chèn chỉ thị lạ trong CV')}</span>
                    )}
                  </div>
                  {critique.sixSecondTest && <p className="rounded-lg bg-[var(--bg-primary)] p-3 text-sm">{critique.sixSecondTest}</p>}

                  {critique.interviewRisks.length > 0 && (
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-sm font-medium">{dn('Bạn đang hứa sẽ trả lời được những câu này')}</div>
                        <button onClick={practiceFromCv} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-color)] px-3 py-1.5 text-xs font-medium text-white hover:opacity-90">
                          <Dumbbell className="h-3.5 w-3.5" /> {dn('Luyện phỏng vấn từ CV này')}
                        </button>
                      </div>
                      <ul className="mt-2 space-y-2">
                        {critique.interviewRisks.map((r, i) => (
                          <li key={i} className="rounded-lg border border-[var(--border-color)] p-3">
                            <div className="text-sm font-medium">“{r.claim}”</div>
                            <div className="mt-1 text-sm text-[var(--text-secondary)]">{dn('Interviewer sẽ hỏi:')} {r.likelyQuestion}</div>
                            <div className="mt-0.5 text-xs text-[var(--text-secondary)]">{r.canYouAnswerIt}</div>
                            <button onClick={practiceFromCv} className="mt-2 inline-flex items-center gap-1 text-xs text-[var(--accent-color)] hover:underline"><Dumbbell className="h-3 w-3" /> {dn('Luyện tập trong Interview Simulator')}</button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {critique.issues.length > 0 && (
                    <div>
                      <div className="text-sm font-medium">{dn('Vấn đề AI thấy')}</div>
                      <ul className="mt-2 space-y-2">
                        {critique.issues.map((i, idx) => (
                          <li key={idx} className="border-l-2 border-[var(--border-color)] pl-3">
                            <div className="text-sm">{i.problem} {i.location && <span className="text-xs text-[var(--text-secondary)]">({i.location})</span>}</div>
                            {i.whyItMatters && <div className="text-xs text-[var(--text-secondary)]">{dn('Vì sao quan trọng:')} {i.whyItMatters}</div>}
                            {i.suggestedFix && <div className="mt-0.5 text-xs">→ {i.suggestedFix}</div>}
                            {i.needsUserInput && i.clarifyingQuestion && (
                              <div className="mt-1 flex items-start gap-1 text-xs text-amber-600 dark:text-amber-400"><HelpCircle className="mt-0.5 h-3 w-3 shrink-0" /> {i.clarifyingQuestion}</div>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {critique.strengths.length > 0 && (
                    <div>
                      <div className="text-sm font-medium text-emerald-500">{dn('Điểm mạnh')}</div>
                      <ul className="mt-1 space-y-1">{critique.strengths.map((s, i) => <li key={i} className="text-sm text-[var(--text-secondary)]">• {s}</li>)}</ul>
                    </div>
                  )}
                  <p className="text-xs text-[var(--text-secondary)]">{dn('AI chỉ dùng sự thật bạn đã ghi — nó KHÔNG bịa số liệu. Chỗ nào cần số, nó hỏi lại bạn.')}</p>
                </div>
              )}
            </section>

            {/* Six-second test */}
            <section className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5">
              <div className="flex items-center gap-2 text-sm font-medium"><ScanEye className="h-4 w-4" /> {dn('6 giây đầu tiên nhà tuyển dụng thấy')}</div>
              <p className="mt-2 rounded-lg bg-[var(--bg-primary)] p-3 text-sm">{res.sixSecondTest}</p>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">{dn('Đó là tất cả những gì họ đọc trong lượt quét đầu. Đủ để không loại bạn chưa?')}</p>
            </section>

            {/* Issues by severity */}
            {(['CRITICAL', 'MAJOR', 'MINOR'] as CvSeverity[]).map((sev) => {
              const list = issuesBySeverity(sev);
              if (list.length === 0) return null;
              const M = SEV_META[sev];
              return (
                <section key={sev} className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5">
                  <div className={`flex items-center gap-2 text-sm font-semibold ${M.cls}`}>
                    <M.icon className="h-4 w-4" /> {M.label} ({list.length})
                  </div>
                  <ul className="mt-3 space-y-3">
                    {list.map((i, idx) => (
                      <li key={idx} className="border-l-2 border-[var(--border-color)] pl-3">
                        <div className="text-sm">{dichSoat(i.problem)}</div>
                        {i.suggestedFix && <div className="mt-0.5 text-xs text-[var(--text-secondary)]">→ {dichSoat(i.suggestedFix)}</div>}
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}

            {/* Skill gaps */}
            {res.skillGaps.length > 0 && (
              <section className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5">
                <div className="flex items-center gap-2 text-sm font-semibold"><TargetIcon className="h-4 w-4" /> {dn('Kỹ năng không có bằng chứng')}</div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {dn('Bạn ghi những kỹ năng này nhưng không dòng nào cho thấy bạn đã dùng. Interviewer sẽ hỏi đúng chỗ đó.')}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {res.skillGaps.map((s) => (
                    <span key={s} className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-xs">{s}</span>
                  ))}
                </div>
              </section>
            )}

            {/* Strengths */}
            {res.strengths.length > 0 && (
              <section className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-500"><CheckCircle2 className="h-4 w-4" /> {dn('Đang làm tốt')}</div>
                <ul className="mt-2 space-y-1">
                  {res.strengths.map((s, i) => <li key={i} className="text-sm text-[var(--text-secondary)]">• {dichSoat(s)}</li>)}
                </ul>
              </section>
            )}

            <p className="pb-4 text-xs text-[var(--text-secondary)]">
              {dn('Quy ước')} {res.market === 'VN' ? dn('Việt Nam') : dn('quốc tế')} {dn('· cấp')} {res.level}. {dichSoat(res.conventionNotes.level)}
            </p>

            <div className="flex gap-2 pb-8">
              <Link href="/cv/profile" className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-color)] px-4 py-2 text-sm font-medium text-white hover:opacity-90">
                {dn('Sửa hồ sơ')}
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
