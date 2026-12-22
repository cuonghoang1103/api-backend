'use client';

/**
 * /interview/report/[id] — the payoff screen. The tone shifts from "being
 * evaluated" to "understanding yourself": warmer, data-dense. Every score is
 * traceable — expand a question to see your answer vs the reference, the
 * rubric, and the objective coverage that produced the number.
 */
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
} from 'recharts';
import { Loader2, ChevronDown, AlertTriangle, RotateCcw, Flag, Volume2, Square, Download } from 'lucide-react';
import { toast } from 'sonner';
import ParticleBackground from '@/components/repos/ParticleBackground';
import Markdown from '@/components/markdown/Markdown';
import { useSpeech } from '@/hooks/useSpeech';
import { interviewApi } from '@/lib/interview-api';
import DoiChieuY from '@/components/interview/DoiChieuY';
import { downloadPdf } from '@/lib/chatExport';
import { makeT, type ILang } from '@/lib/interview-i18n';
import type { InterviewReport, ReportResponse, ReportTurn } from '@/types/interview';
import { useTieuDeTab } from '@/hooks/useTieuDeTab';

const HIRE_LABEL: Record<string, { label: string; cls: string }> = {
  STRONG_YES: { label: 'Strong Hire', cls: 'text-tone-emerald' },
  YES: { label: 'Hire', cls: 'text-tone-emerald' },
  LEAN_YES: { label: 'Lean Hire', cls: 'text-tone-lime' },
  LEAN_NO: { label: 'Lean No-Hire', cls: 'text-tone-amber' },
  NO: { label: 'No Hire', cls: 'text-tone-red' },
  STRONG_NO: { label: 'Strong No-Hire', cls: 'text-tone-red' },
};

const gradeColor = (g?: string | null) =>
  `var(--tone-${g === 'A' ? 'emerald' : g === 'B' ? 'lime' : g === 'C' ? 'amber' : g === 'D' ? 'orange' : 'red'})`; // tông chữ theo nền (WEB-46)

// Colour a turn by the SCORE actually shown (AI final or deterministic), not the
// deterministic letter grade — an AI-graded 85 was rendering red before.
const scoreColor = (s?: number | null) =>
  s == null ? 'var(--text-secondary)' : `var(--tone-${s >= 85 ? 'emerald' : s >= 70 ? 'lime' : s >= 55 ? 'amber' : s >= 40 ? 'orange' : 'red'})`;

// Compose the final report into a spoken script: overall verdict + strengths +
// weaknesses + advice. markdown/list text is read as plain sentences.
function buildReportSpeech(r: InterviewReport, lang: 'VI' | 'EN', phuY: boolean, tuCham: number | null): string {
  const vi = lang === 'VI';
  const hire = !phuY && r.hireRecommendation ? HIRE_LABEL[r.hireRecommendation]?.label ?? '' : '';
  const parts: string[] = [];
  if (phuY) parts.push(vi
    ? `Buổi này chưa có AI chấm nên không có điểm của máy.${tuCham != null ? ` Bạn tự chấm ${tuCham} trên 100.` : ' Bạn chưa tự chấm.'}`
    : `No AI graded this session, so there is no machine score.${tuCham != null ? ` You scored yourself ${tuCham} out of 100.` : ' You have not scored yourself yet.'}`);
  else parts.push(
    vi
      ? `Kết quả buổi phỏng vấn: điểm tổng ${r.overallScore ?? 0} trên 100, xếp loại ${r.letterGrade ?? 'chưa có'}.${hire ? ` Đề xuất tuyển dụng: ${hire}.` : ''}`
      : `Interview result: overall score ${r.overallScore ?? 0} out of 100, grade ${r.letterGrade ?? 'n/a'}.${hire ? ` Recommendation: ${hire}.` : ''}`,
  );
  if (!phuY && r.strengths?.length) parts.push((vi ? 'Điểm mạnh: ' : 'Strengths: ') + r.strengths.join('; ') + '.');
  if (!phuY && r.weaknesses?.length) parts.push((vi ? 'Cần cải thiện: ' : 'Areas to improve: ') + r.weaknesses.join('; ') + '.');
  if (r.actionableAdvice) parts.push((vi ? 'Lời khuyên: ' : 'Advice: ') + r.actionableAdvice);
  return parts.join(' ');
}

/** Câu tự luận AI không chấm: máy chỉ dò từ, không có điểm của máy (WEB-24). */
const laPhuY = (tn: ReportTurn) => !tn.mcq && tn.turnScore?.final == null;
/** Người học đã tự cho điểm câu này chưa. */
const tuChamCua = (tn: ReportTurn) => (!tn.mcq && Object.keys(tn.selfScore?.ratings ?? {}).length ? tn.selfScore!.score : null);

/** Compose the full report as Markdown for the PDF export. */
function buildReportMarkdown(r: InterviewReport, turns: ReportTurn[], lang: 'VI' | 'EN', phuY: boolean, tuCham: number | null): string {
  const vi = lang === 'VI';
  const hire = !phuY && r.hireRecommendation ? HIRE_LABEL[r.hireRecommendation]?.label ?? r.hireRecommendation : '';
  const bd = r.scoreBreakdown;
  const L = (v: string, e: string) => (vi ? v : e);
  const md: string[] = [];
  md.push(`# ${L('Báo cáo phỏng vấn', 'Interview Report')}`);
  if (phuY) md.push(`${L('Bạn tự chấm', 'You self-scored')}: **${tuCham == null ? L('chưa tự chấm', 'not scored') : `${tuCham}/100`}**\n\n${makeT(lang)('doTuGiaiThich')}`);
  else md.push(`${L('Điểm tổng', 'Overall score')}: **${r.overallScore ?? 0}/100** · ${L('Xếp loại', 'Grade')}: **${r.letterGrade ?? '—'}**${hire ? ` · ${L('Đề xuất', 'Recommendation')}: **${hire}**` : ''}`);
  md.push(`${L('Đã trả lời', 'Answered')}: ${bd?.answered ?? 0}/${bd?.total ?? 0}${bd?.redFlagTotal ? ` · ${L('Chỗ có thể ngược với đáp án mẫu', 'Possible contradictions')}: ${bd.redFlagTotal}` : ''}`);
  if (!phuY && r.strengths?.length) { md.push(`## ${L('Điểm mạnh', 'Strengths')}`); r.strengths.forEach((s) => md.push(`- ${s}`)); }
  if (!phuY && r.weaknesses?.length) { md.push(`## ${L('Cần cải thiện', 'Areas to improve')}`); r.weaknesses.forEach((s) => md.push(`- ${s}`)); }
  if (r.actionableAdvice) { md.push(`## ${L('Lời khuyên', 'Advice')}`); md.push(r.actionableAdvice.replace(/\*\*/g, '')); }
  md.push(`## ${L('Chi tiết từng câu', 'Per-question detail')}`);
  turns.forEach((tn) => {
    const sc = tn.turnScore?.final ?? tn.turnScore?.deterministic ?? tn.deterministicScore?.score ?? null;
    md.push(`### #${tn.order + 1} ${tn.topic ? `(${tn.topic})` : ''} — ${laPhuY(tn) ? (tuChamCua(tn) == null ? L('chưa tự chấm', 'not scored') : `${L('tự chấm', 'self-scored')} ${tuChamCua(tn)}/100`) : sc == null ? '—' : `${sc}/100`}`);
    md.push(`**${L('Câu hỏi', 'Question')}:** ${tn.questionText}`);
    md.push(`**${L('Câu trả lời của bạn', 'Your answer')}:** ${tn.userAnswer || L('(bỏ trống)', '(blank)')}`);
    const det = tn.deterministicScore;
    if (laPhuY(tn) && det && det.reliable !== false) {
      const co = [...det.mustHit, ...det.shouldHit]; const thieu = [...det.mustMiss, ...det.shouldMiss];
      if (co.length) md.push(`**${makeT(lang)('yCoNhac')}:** ${co.join('; ')}`);
      if (thieu.length) md.push(`**${makeT(lang)('yChuaThay')}:** ${thieu.join('; ')}`);
    }
    if (tn.referenceAnswer) md.push(`**${L('Đáp án mẫu', 'Model answer')}:** ${tn.referenceAnswer}`);
  });
  return md.join('\n\n');
}

export default function InterviewReportPage() {
  useTieuDeTab('Báo cáo phỏng vấn', 'Interview report');
  const { id } = useParams();
  const sessionId = Number(id);
  const [data, setData] = useState<ReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [displayLang, setDisplayLang] = useState<ILang>('VI');
  const [pdfBusy, setPdfBusy] = useState(false);
  const t = makeT(displayLang);
  const { speak, stopSpeak, speaking, ttsSupported } = useSpeech();

  const downloadReportPdf = async () => {
    if (!data) return;
    setPdfBusy(true);
    try {
      const md = buildReportMarkdown(data.report, data.turns, displayLang === 'EN' ? 'EN' : 'VI', data.kieuDiem === 'PHU_Y', data.diemTuCham ?? null);
      await downloadPdf(md, `interview-report-${sessionId}.pdf`);
    } catch {
      toast.error(displayLang === 'EN' ? 'PDF export failed' : 'Xuất PDF thất bại');
    } finally {
      setPdfBusy(false);
    }
  };

  const taiLai = async () => { setData((await interviewApi.report(sessionId)).data.data); };

  useEffect(() => {
    interviewApi.report(sessionId).then((res) => {
      setData(res.data.data);
      setDisplayLang(res.data.data.language === 'EN' ? 'EN' : 'VI');
    }).catch(() => {}).finally(() => setLoading(false));
  }, [sessionId]);

  // Auto-read the final evaluation aloud once when it loads (user opted in).
  const spokenRef = useRef(false);
  useEffect(() => {
    if (!data || !ttsSupported || spokenRef.current) return;
    spokenRef.current = true;
    const lang: 'VI' | 'EN' = data.language === 'EN' ? 'EN' : 'VI';
    speak(buildReportSpeech(data.report, lang, data.kieuDiem === 'PHU_Y', data.diemTuCham ?? null), lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, ttsSupported]);
  // Stop reading if the user leaves the report.
  useEffect(() => () => stopSpeak(), [stopSpeak]);

  if (loading) return <div className="min-h-screen bg-[var(--bg-primary)] pt-16 flex items-center justify-center text-text-secondary"><Loader2 className="w-5 h-5 animate-spin mr-2" /> {t('buildingReport')}</div>;
  if (!data) return <div className="min-h-screen bg-[var(--bg-primary)] pt-16 flex items-center justify-center text-text-secondary">{t('noReport')}</div>;

  const { report, turns } = data;
  const bd = report.scoreBreakdown;
  const radarData = (bd?.byTopic ?? []).map((t) => ({ topic: t.topic, score: t.avgScore }));
  const phuY = data.kieuDiem === 'PHU_Y';
  const tuCham = data.diemTuCham ?? null;
  const hire = !phuY && report.hireRecommendation ? HIRE_LABEL[report.hireRecommendation] : null;

  return (
    <div className="relative min-h-screen bg-[var(--bg-primary)] text-text-primary pt-16 overflow-hidden">
      <ParticleBackground density="medium" />
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-10">
        {/* Verdict header */}
        <div className="flex flex-col md:flex-row md:items-center gap-6 mb-8">
          <div className="flex items-center gap-5">
            {!phuY && (
              <div className="w-24 h-24 rounded-2xl flex flex-col items-center justify-center border-2" style={{ borderColor: gradeColor(report.letterGrade) }}>
                <span className="text-4xl font-bold" style={{ color: gradeColor(report.letterGrade) }}>{report.letterGrade ?? '—'}</span>
                <span className="text-xs font-mono text-text-secondary">{report.overallScore ?? 0}/100</span>
              </div>
            )}
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-text-secondary mb-1">{t('interviewResult')}</p>
              {hire && <p className={`text-2xl font-bold ${hire.cls}`}>{hire.label}</p>}
              <p className="text-sm text-text-secondary mt-1">{t('answeredSummary', { a: bd?.answered ?? 0, total: bd?.total ?? 0 })}{bd?.redFlagTotal ? ` · ${t('nghiSai', { rf: bd.redFlagTotal })}` : ''}</p>
              {phuY && <p className="text-sm text-text-primary mt-1">{t('youSelfScored')}: <b>{tuCham == null ? t('chuaTuCham') : `${tuCham}/100`}</b></p>}
            </div>
          </div>
          <div className="md:ml-auto flex gap-2 items-center">
            {/* Display-language toggle (realtime); defaults to the session language. */}
            <div className="flex rounded-lg border border-[var(--border-light)] overflow-hidden text-[11px] font-mono">
              {(['VI', 'EN'] as const).map((lg) => (
                <button
                  key={lg}
                  onClick={() => setDisplayLang(lg)}
                  className={`px-2 py-1.5 transition-colors ${displayLang === lg ? 'bg-amber-500 text-slate-950 font-semibold' : 'text-text-secondary hover:text-text-primary'}`}
                >
                  {lg}
                </button>
              ))}
            </div>
            {ttsSupported && (
              <button
                onClick={speaking ? stopSpeak : () => { const lang: 'VI' | 'EN' = data.language === 'EN' ? 'EN' : 'VI'; speak(buildReportSpeech(report, lang, phuY, tuCham), lang); }}
                title={speaking ? t('stopReading') : t('hearEvalTitle')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${speaking ? 'border-amber-500/50 bg-amber-500/10 text-tone-amber' : 'border-[var(--border-light)] text-text-secondary hover:text-text-primary hover:border-slate-500'}`}
              >
                {speaking ? <Square className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />} {speaking ? t('stop') : t('hearEval')}
              </button>
            )}
            <button
              onClick={downloadReportPdf}
              disabled={pdfBusy}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-light)] text-text-secondary text-sm font-semibold hover:text-text-primary hover:border-slate-500 transition-colors disabled:opacity-50"
            >
              {pdfBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} PDF
            </button>
            <Link href="/interview" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-sm font-semibold hover:opacity-90">
              <RotateCcw className="w-4 h-4" /> {t('practiceMore')}
            </Link>
          </div>
        </div>

        {phuY && <p className="mb-6 rounded-xl border border-[var(--border-light)] bg-[var(--bg-surface-hover)] p-4 text-sm text-text-primary leading-relaxed" role="note">{t('doTuGiaiThich')}</p>}

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Radar by topic */}
          {!phuY && radarData.length >= 3 && (
            <div className="rounded-2xl border border-[var(--border-light)] p-4">
              <div className="text-sm font-semibold text-text-primary mb-2">{t('competencyByTopic')}</div>
              <ResponsiveContainer width="100%" height={240}>
                <RadarChart data={radarData} outerRadius="72%">
                  <PolarGrid stroke="rgba(120,120,120,0.25)" />
                  <PolarAngleAxis dataKey="topic" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                  <Radar dataKey="score" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Self vs objective + advice */}
          <div className="rounded-2xl border border-[var(--border-light)] p-4">
            <div className="text-sm font-semibold text-text-primary mb-3">{phuY ? t('nenLam') : t('selfVsObjective')}</div>
            {!phuY && <div className="flex items-end gap-6 mb-4">
              <Metric label={t('youSelfScored')} value={bd?.self ?? null} suffix="/100" trong={t('chuaTuCham')} />
              <Metric label={t('objectiveScore')} value={bd?.deterministic ?? 0} suffix="/100" />
              {bd?.divergence != null && (
                <div>
                  <div className="text-xs text-text-secondary">{t('divergence')}</div>
                  <div className={`text-2xl font-bold ${Math.abs(bd.divergence) >= 15 ? 'text-tone-amber' : 'text-text-primary'}`}>{bd.divergence > 0 ? '+' : ''}{bd.divergence}</div>
                </div>
              )}
            </div>}
            {report.actionableAdvice && (
              <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-wrap">{report.actionableAdvice.replace(/\*\*/g, '')}</p>
            )}
          </div>
        </div>

        {/* Strengths / weaknesses */}
        {!phuY && <div className="grid sm:grid-cols-2 gap-4 mb-8">
          <ListCard title={t('strengths')} items={report.strengths} tone="ok" empty={t('emptyStrengths')} />
          <ListCard title={t('weaknesses')} items={report.weaknesses} tone="weak" empty={t('emptyWeaknesses')} />
        </div>}

        {/* Study plan — resources grounded in the knowledge base (source-traceable) */}
        {Array.isArray(report.suggestedResources) && report.suggestedResources.some((r) => r.sources?.length) && (
          <div className="rounded-2xl border border-[var(--border-light)] p-4 mb-8">
            <div className="text-sm font-semibold text-text-primary mb-3">{t('suggestedReading')}</div>
            <div className="space-y-3">
              {report.suggestedResources.filter((r) => r.sources?.length).map((r) => (
                <div key={r.topicId}>
                  <div className="text-xs font-mono uppercase tracking-wide text-tone-amber mb-1">{r.topic}</div>
                  <ul className="space-y-1">
                    {r.sources!.map((s) => {
                      const label = s.headingPath ? `${s.title} — ${s.headingPath}` : s.title;
                      return (
                        <li key={`${r.topicId}-${s.documentId}-${s.headingPath ?? ''}`} className="text-sm text-text-secondary flex items-start gap-2">
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                          {s.sourceUrl ? (
                            <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-tone-sky hover:underline">{label}</a>
                          ) : (
                            <span>{label}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Per-question drill-down */}
        <div className="rounded-2xl border border-[var(--border-light)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border-light)] text-sm font-semibold text-text-primary">{t('perQuestion')}</div>
          {turns.map((tn) => <TurnRow key={tn.order} turn={tn} sessionId={sessionId} lang={displayLang} onTuCham={taiLai} />)}
        </div>

        {/* Interview → CV (P9): a topic you explained well here may be worth adding to your CV.
            Must be <Link>, not a bare <a>: a bare <a> is a full document load. On the web that
            just throws away the SPA; inside the desktop app (origin app://cuongthai) it RELOADS
            THE WHOLE APP — the protocol handler serves index.html for any extensionless path —
            so every other tab's in-flight work is lost. This was the only bare internal anchor
            in any page the desktop reuses (checked 22/08/2026; the rest are target="_blank",
            which Electron routes to the system browser). */}
        <Link href="/cv/intake" className="mt-4 block rounded-2xl border border-amber-500/30 bg-amber-500/[0.06] p-4 hover:border-amber-500/60">
          <div className="text-sm font-semibold text-tone-amber">Vừa giải thích tốt một chủ đề?</div>
          <div className="mt-1 text-xs text-text-secondary">Nếu điều bạn vừa trình bày là từ một dự án thật mà CV chưa nhắc tới, hãy đưa nó vào — mở CV Builder để AI phỏng vấn lấy nội dung →</div>
        </Link>
      </div>
    </div>
  );
}

function Metric({ label, value, suffix = '', trong = '—' }: { label: string; value: number | null; suffix?: string; trong?: string }) {
  return (
    <div>
      <div className="text-xs text-text-secondary">{label}</div>
      <div className={value == null ? 'text-sm leading-8 text-text-secondary' : 'text-2xl font-bold text-text-primary'}>{value ?? trong}{value != null ? <span className="text-sm font-normal text-text-secondary">{suffix}</span> : null}</div>
    </div>
  );
}

function ListCard({ title, items, tone, empty }: { title: string; items: string[]; tone: 'ok' | 'weak'; empty: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border-light)] p-4">
      <div className="text-sm font-semibold text-text-primary mb-2">{title}</div>
      {items.length ? (
        <ul className="space-y-1.5">
          {items.map((it) => (
            <li key={it} className="text-sm text-text-secondary flex items-center gap-2">
              <span className={`w-1.5 h-1.5 rounded-full ${tone === 'ok' ? 'bg-emerald-500' : 'bg-amber-500'}`} /> {it}
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-text-secondary">{empty}</p>}
    </div>
  );
}

function TurnRow({ turn, sessionId, lang, onTuCham }: { turn: ReportTurn; sessionId: number; lang: ILang; onTuCham: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [flagged, setFlagged] = useState(false);
  const t = makeT(lang);
  const det = turn.deterministicScore;
  const ai = turn.turnScore?.criteria?.length ? turn.turnScore.criteria : null;
  const score = turn.turnScore?.final ?? turn.turnScore?.deterministic ?? det?.score ?? null;
  const tuCham = tuChamCua(turn);

  const flag = async () => {
    const reason = window.prompt(t(laPhuY(turn) ? 'baoSaiYHoi' : 'flagPrompt'));
    if (reason === null) return;
    try {
      await interviewApi.flagTurn(sessionId, turn.order, reason || '');
      setFlagged(true);
      toast.success(t('flagSent'));
    } catch {
      toast.error(t('flagFail'));
    }
  };
  return (
    <div className="border-b border-[var(--border-light)] last:border-0">
      <button onClick={() => setOpen((o) => !o)} className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[var(--bg-surface-hover)]">
        <span className="text-xs font-mono text-text-secondary w-8">#{turn.order + 1}</span>
        <span className="flex-1 text-sm text-text-primary line-clamp-1">{turn.questionText}</span>
        {turn.injectionAttempted && <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
        {turn.topic && <span className="text-xs text-text-secondary hidden sm:inline">{turn.topic}</span>}
        <span className="text-sm font-mono font-semibold shrink-0" style={{ color: laPhuY(turn) ? 'var(--text-secondary)' : scoreColor(score) }}>{laPhuY(turn) ? (turn.userAnswer ? (tuCham == null ? t('chuaTuCham') : t('tuChamSo', { n: tuCham })) : '—') : score ?? '—'}</span>
        <ChevronDown className={`w-4 h-4 text-text-secondary transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-3">
          <Block label={t('yourAnswer')} text={turn.userAnswer || t('blank')} />
          {turn.mcq && (
            <p className={`text-sm font-semibold ${turn.mcq.correct ? 'text-tone-emerald' : 'text-tone-red'}`}>
              {turn.mcq.correct ? t('correct') : t('incorrect')}{!turn.mcq.correct && turn.mcq.correctText ? ` · ${t('dapAnDung')} ${turn.mcq.correctText}` : ''}
            </p>
          )}
          {laPhuY(turn) && turn.userAnswer && <DoiChieuY turn={turn} sessionId={sessionId} lang={lang} onTuCham={onTuCham} />}
          {!turn.mcq && !laPhuY(turn) && det && (det.reliable === false ? (
            <p className="text-xs text-text-secondary leading-relaxed">{t('objSkipped')}</p>
          ) : (
            <div className="text-xs">
              <span className="text-text-secondary">{t('coverageShort')}</span>
              {det.mustHit.map((k) => <span key={k} className="inline-block mr-1 mb-1 px-1.5 py-0.5 rounded bg-emerald-500/10 text-tone-emerald border border-emerald-500/30">{k}</span>)}
              {det.mustMiss.map((k) => <span key={k} className="inline-block mr-1 mb-1 px-1.5 py-0.5 rounded bg-[var(--bg-surface-hover)] text-text-secondary border border-[var(--border-light)]">{t('missingInline', { k })}</span>)}
              {det.redFlagsHit.map((k) => <span key={k} className="inline-block mr-1 mb-1 px-1.5 py-0.5 rounded bg-red-500/10 text-tone-red border border-red-500/30">⚠ {k}</span>)}
            </div>
          ))}
          {!laPhuY(turn) && det?.keywordList && <p className="text-xs text-tone-amber">{t('chiLietKe')}</p>}
          {ai && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.06] p-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-tone-amber mb-3">{t('aiGrading')}</div>
              {turn.turnScore?.summary && <p className="text-sm text-text-secondary mb-3">{turn.turnScore.summary}</p>}
              <div className="space-y-2">
                {ai.map((c) => (
                  <div key={c.id} className="text-sm border-t border-[var(--border-light)] pt-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-text-primary">{turn.rubric?.find((r) => r.id === c.id)?.criterion ?? c.id}</span>
                      <span className="font-mono text-xs shrink-0" style={{ color: scoreColor(c.score * 25) }}>{c.score}/4</span>
                    </div>
                    <p className={`text-xs mt-0.5 ${c.evidence ? 'text-tone-emerald' : 'text-text-secondary'}`}>{c.evidence ? `“${c.evidence}”` : t('noEvidence')}</p>
                    {c.whatWasMissing && <p className="text-xs text-text-secondary mt-0.5">{t('missingLabel', { x: c.whatWasMissing })}</p>}
                  </div>
                ))}
              </div>
              {turn.needsReview && <p className="text-[11px] text-tone-amber mt-3">{t('needsReview')}</p>}
            </div>
          )}
          {turn.referenceAnswer && !(laPhuY(turn) && turn.userAnswer) && <Block label={t('modelAnswerShort')} text={turn.referenceAnswer} md />}
          <div className="flex justify-end">
            <button onClick={flag} disabled={flagged} className="inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-tone-amber disabled:text-tone-emerald">
              <Flag className="w-3.5 h-3.5" /> {flagged ? t('flagged') : laPhuY(turn) ? t('baoSaiY') : t('flagWrong')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Block({ label, text, md }: { label: string; text: string; md?: boolean }) {
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary mb-1">{label}</div>
      {md ? (
        <div className="text-sm text-text-primary leading-relaxed bg-[var(--bg-surface-hover)] rounded-lg p-3 border border-[var(--border-light)] markdown-body"><Markdown mdx={text} openLinksInNewTab /></div>
      ) : (
        <p className="text-sm text-text-primary leading-relaxed whitespace-pre-wrap bg-[var(--bg-surface-hover)] rounded-lg p-3 border border-[var(--border-light)]">{text}</p>
      )}
    </div>
  );
}
