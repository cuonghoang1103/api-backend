'use client';
/**
 * My Language — Kiểm tra ngữ pháp (AI proofreading). Pro/Max.
 * Rates the text, lists every issue (error / warning / style) with a fix and a
 * Vietnamese explanation, and returns a corrected version.
 * Route is `grammar-check` because `grammar` is the static grammar-points page.
 */
import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { SpellCheck, Sparkles, Loader2, AlertTriangle, BookmarkPlus, Check, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { languageApi, notebookApi, type GrammarCheckResult, type GrammarIssue } from '@/lib/language-api';
import { SectionShell, ProgressRing, SpeakerButton } from '@/components/language/primitives';
import { KetQuaCu } from '@/components/language/KetQuaCu';
import { usePro } from '@/hooks/usePro';
import type { VocabLang } from '@/lib/notesTts';
import { loiMayChu, useChu, useTieng } from '@/app/language/chu/chung';
import { GhiChuTiengViet } from '@/app/language/chu/GhiChuTiengViet';
import { CHU_VIET } from '@/app/language/chu/viet';

type Tx = (typeof CHU_VIET)['vi'];

function speakLang(code: string): VocabLang | undefined {
  const c = (code || '').toLowerCase();
  if (c === 'ja') return 'ja-JP';
  if (c === 'zh') return 'zh-CN';
  if (c === 'en') return 'en-US';
  return undefined;
}

const VERDICT = (tx: Tx): Record<GrammarCheckResult['verdict'], { label: string; cls: string }> => ({
  good: { label: tx.chuan, cls: 'text-ao-dung' },
  ok: { label: tx.khaSua, cls: 'text-ao-phu' },
  poor: { label: tx.nhieuLoi, cls: 'text-ao-cam' },
});

const SEVERITY = (tx: Tx): Record<GrammarIssue['severity'], { label: string; cls: string; ring: string }> => ({
  error: { label: tx.loi, cls: 'text-ao-nhan', ring: 'ring-ao-nhan/30' },
  warning: { label: tx.chuaTuNhien, cls: 'text-ao-cam', ring: 'ring-ao-cam/30' },
  style: { label: tx.vanPhong, cls: 'text-ao-phu', ring: 'ring-ao-phu/30' },
});

export default function GrammarCheckPage() {
  const tx = useChu(CHU_VIET);
  const nt = useTieng();
  const code = String(useParams().code);
  const router = useRouter();
  const { isPro } = usePro();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GrammarCheckResult | null>(null);
  const [saved, setSaved] = useState(false);
  /** Văn bản mà `result` nói tới. Khác ô nhập ⇒ kết quả đã cũ (KETQUACU2912). */
  const [daXet, setDaXet] = useState('');
  const cu = text.trim() !== daXet;

  const forceLang = speakLang(code);
  const v = result ? VERDICT(tx)[result.verdict] : null;
  const clean = result != null && result.issues.length === 0;

  const check = async () => {
    if (!isPro) { router.push('/pro'); return; }
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    setSaved(false);
    setResult(null);
    const xet = text.trim();
    try {
      const r = await languageApi.grammarCheck({ languageCode: code, text });
      setResult(r.data.data ?? null);
      setDaXet(xet);
    } catch (e: unknown) {
      setError(loiMayChu(e, nt, tx.loiKiemTra));
    } finally {
      setLoading(false);
    }
  };

  const copy = async (s: string) => {
    try {
      await navigator.clipboard.writeText(s);
      toast.success(tx.daChep);
    } catch {
      toast.error(tx.loiChep);
    }
  };

  const saveToNotebook = async () => {
    if (!result || saved) return;
    const body = [
      tx.mdVanBanGoc(daXet),
      tx.mdDanhGia(result.score, VERDICT(tx)[result.verdict].label),
      result.summary ? `\n${result.summary}` : '',
      result.issues.length
        ? tx.mdLoiSua(result.issues.map((i) => `- [${SEVERITY(tx)[i.severity].label}${i.type ? ` · ${i.type}` : ''}] ${i.original ? `~~${i.original}~~ → ` : ''}${i.suggestion}${i.explanation ? `\n  ${i.explanation}` : ''}`).join('\n'))
        : '',
      result.corrected ? tx.mdDaSua(result.corrected) : '',
    ].filter(Boolean).join('\n\n');
    try {
      await notebookApi.save({ code, title: daXet.slice(0, 60) || tx.kiemTraNp, kind: 'grammar-check', body });
      setSaved(true);
      toast.success(tx.daLuuSoTay);
    } catch (e: unknown) {
      toast.error(loiMayChu(e, nt, tx.loiLuu));
    }
  };

  return (
    <SectionShell code={code} title={tx.kiemTraNp} icon={<SpellCheck className="text-ao-nhan" />}>
      <div className="mx-auto max-w-2xl space-y-4">
        <p className="text-sm text-text-muted">{tx.kiemTraNpMo}</p>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={tx.danVanBan}
          rows={7}
          className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-text-primary outline-none focus:border-ao-nhan/60"
        />

        <div className="flex items-center justify-between">
          <span className="text-xs text-text-muted">{tx.soKyTu(text.trim().length)}</span>
          <button
            type="button"
            onClick={check}
            disabled={loading || !text.trim()}
            className="inline-flex items-center gap-1.5 rounded-full bg-ao-nhan/15 px-4 py-2 text-sm font-semibold text-ao-nhan ring-1 ring-ao-nhan/30 transition hover:bg-ao-nhan/25 disabled:opacity-50"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {loading ? tx.dangKiemTra : tx.kiemTra}
            {!isPro && <span className="rounded-full bg-ao-nhan/25 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none">Pro</span>}
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-ao-cam/10 p-3 text-ao-cam ring-1 ring-ao-cam/30">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {loading && <p role="status" className="rounded-xl bg-[var(--bg-surface)] p-3 text-sm text-text-secondary ring-1 ring-[var(--border-color)]">{tx.dangKiemTra}</p>}

        {result && v && (
          <KetQuaCu cu={cu} chu={tx.ketQuaCu}><div className="space-y-4">
            <div className="flex items-center gap-3 rounded-2xl bg-[var(--bg-surface)] p-4 ring-1 ring-[var(--border-color)] shadow-[var(--shadow-md)]">
              <div className={v.cls}>
                <ProgressRing value={result.score} size={64} label={`${result.score}`} />
              </div>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold ${v.cls}`}>{v.label}</p>
                {result.summary && <p className="mt-1 text-sm text-text-secondary">{result.summary}</p>}
              </div>
            </div>

            {clean ? (
              <div className="flex items-center gap-2 rounded-xl bg-ao-dung/10 p-3 text-ao-dung ring-1 ring-ao-dung/30">
                <Check size={18} className="shrink-0" />
                <p className="text-sm">{tx.khongLoi}</p>
              </div>
            ) : (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-text-muted">{tx.soChoSua(result.issues.length)}</h3>
                <GhiChuTiengViet chu={result.issues.map((i) => i.explanation ?? '').join(' ')} className="text-xs text-text-muted" />
                <ul className="space-y-2">
                  {result.issues.map((it, i) => {
                    const sv = SEVERITY(tx)[it.severity];
                    return (
                      <li key={i} className={`rounded-xl bg-[var(--bg-surface)] p-3 text-sm ring-1 ${sv.ring} shadow-[var(--shadow-md)]`}>
                        <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${sv.cls} bg-current/10`}>{sv.label}</span>
                          {it.type && <span className="text-[11px] font-medium text-text-muted">{it.type}</span>}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {it.original && <span className={it.severity === 'error' ? 'rounded bg-ao-nhan/10 px-1.5 py-0.5 text-ao-nhan line-through' : 'rounded bg-[var(--bg-primary)] px-1.5 py-0.5 text-text-secondary ring-1 ring-[var(--border-color)]'}>{it.original}</span>}
                          {it.original && it.suggestion && <span className="text-text-muted">→</span>}
                          {it.suggestion && <span className="rounded bg-ao-dung/10 px-1.5 py-0.5 text-ao-dung">{it.suggestion}</span>}
                        </div>
                        {it.explanation && <p className="mt-1.5 text-text-secondary">{it.explanation}</p>}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {result.corrected && (
              <div className="rounded-xl bg-ao-dung/10 p-3 ring-1 ring-ao-dung/30">
                <div className="mb-1 flex items-center gap-2">
                  <span className="text-xs font-semibold text-ao-dung">{tx.banDaSua}</span>
                  <SpeakerButton text={result.corrected} forceLang={forceLang} size={15} className="h-6 w-6" rate={0.9} />
                  <button
                    type="button"
                    onClick={() => copy(result.corrected)}
                    aria-label={tx.chepDaSua}
                    className="ml-auto rounded-full p-1.5 text-text-muted transition hover:text-ao-dung"
                  >
                    <Copy size={14} />
                  </button>
                </div>
                <p className="whitespace-pre-wrap text-sm text-text-primary">{result.corrected}</p>
              </div>
            )}

            <button
              type="button"
              onClick={saveToNotebook}
              disabled={saved}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium ring-1 transition disabled:opacity-70 ${saved ? 'bg-ao-dung/15 text-ao-dung ring-ao-dung/30' : 'bg-[var(--bg-surface)] text-text-secondary ring-[var(--border-color)] hover:text-ao-nhan hover:ring-ao-nhan/40'}`}
            >
              {saved ? <Check size={15} /> : <BookmarkPlus size={15} />} {saved ? tx.daLuuSoTay : tx.luuSoTay}
            </button>
          </div></KetQuaCu>
        )}
      </div>
    </SectionShell>
  );
}
