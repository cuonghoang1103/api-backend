'use client';

/**
 * Câu tự luận không có AI chấm (WEB-24): máy chỉ DÒ TỪ nên không có con số, không xanh/đỏ. Thứ tự: ý có nhắc / chưa thấy,
 * chỗ có thể ngược, đáp án mẫu, rồi người học tự cho điểm.
 */
import { useState } from 'react';
import { toast } from 'sonner';
import { Check, Minus } from 'lucide-react';
import Markdown from '@/components/markdown/Markdown';
import { interviewApi } from '@/lib/interview-api';
import { makeT, type ILang } from '@/lib/interview-i18n';
import type { ReportTurn } from '@/types/interview';

function DanhSach({ ten, y, co }: { ten: string; y: string[]; co: boolean }) {
  const Hinh = co ? Check : Minus;
  if (!y.length) return null;
  return (
    <div>
      <p className="mb-1 text-xs font-semibold text-text-secondary">{ten}</p>
      <ul className="space-y-1">
        {y.map((k) => (
          <li key={k} className="flex items-start gap-2 text-sm text-text-primary"><Hinh className="mt-1 h-3.5 w-3.5 shrink-0 text-text-secondary" aria-hidden /> {k}</li>
        ))}
      </ul>
    </div>
  );
}

export default function DoiChieuY({ turn, sessionId, lang, onTuCham }: { turn: ReportTurn; sessionId: number; lang: ILang; onTuCham: () => Promise<void> }) {
  const t = makeT(lang);
  const det = turn.deterministicScore;
  const [cham, setCham] = useState<Record<string, number>>(turn.selfScore?.ratings ?? {});
  const [dangLuu, setDangLuu] = useState(false);
  const luu = async () => {
    setDangLuu(true);
    try {
      await interviewApi.selfAssess(sessionId, turn.order, cham);
      await onTuCham();
      toast.success(t('tuChamXong'));
    } catch { toast.error(t('tuChamLoi')); }
    setDangLuu(false);
  };
  return (
    <>
      {det && (det.reliable === false ? <p className="text-xs text-text-secondary">{t('khongDoDuoc')}</p> : (
        <div className="space-y-3 rounded-lg border border-[var(--border-light)] p-3">
          <DanhSach ten={t('yCoNhac')} y={[...det.mustHit, ...det.shouldHit]} co />
          <DanhSach ten={t('yChuaThay')} y={[...det.mustMiss, ...det.shouldMiss]} co={false} />
          <p className="text-xs leading-relaxed text-text-secondary">{t('doTuCau')}</p>
          {det.redFlagsHit.map((k) => <p key={k} className="text-xs text-text-primary">⚠ {t('coTheNguoc')}: {k}</p>)}
          {det.keywordList && <p className="text-xs text-text-primary">{t('chiLietKe')}</p>}
        </div>
      ))}
      {turn.referenceAnswer && (
        <div>
          <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-text-secondary">{t('modelAnswerShort')}</div>
          <div className="markdown-body rounded-lg border border-[var(--border-light)] bg-[var(--bg-surface-hover)] p-3 text-sm leading-relaxed text-text-primary"><Markdown mdx={turn.referenceAnswer} openLinksInNewTab /></div>
        </div>
      )}
      {turn.rubric?.length > 0 && (
        <div className="rounded-lg border border-[var(--border-light)] p-3">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-text-secondary">{t('selfAssess')}</div>
          <p className="mb-3 text-xs text-text-secondary">{t('dongCham')}</p>
          <div className="space-y-3">
            {turn.rubric.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3">
                <span className="text-sm text-text-primary">{c.criterion}</span>
                <div className="flex shrink-0 gap-1" role="group" aria-label={c.criterion}>
                  {[0, 1, 2, 3, 4].map((v) => (
                    <button key={v} type="button" aria-pressed={cham[c.id] === v} onClick={() => setCham({ ...cham, [c.id]: v })}
                      className={`h-7 w-7 rounded-md border font-mono text-xs ${cham[c.id] === v ? 'border-amber-500/70 bg-amber-500/15 text-tone-amber' : 'border-[var(--border-light)] text-text-secondary'}`}>{v}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-end">
            <button type="button" onClick={luu} disabled={dangLuu || !Object.keys(cham).length}
              className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:opacity-90 disabled:opacity-40">{t('luuTuCham')}</button>
          </div>
        </div>
      )}
    </>
  );
}
