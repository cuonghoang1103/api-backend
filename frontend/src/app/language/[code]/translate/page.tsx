'use client';
/**
 * My Language — Dịch văn bản (AI translation, VI ⇄ target). Pro/Max.
 * Not a black-box translator: alongside the translation it returns the reading
 * (romaji/pinyin), a literal gloss, grammar notes and alternative phrasings, so
 * the learner can see WHY it reads that way.
 */
import { useRef, useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Languages, Sparkles, Loader2, AlertTriangle, BookmarkPlus, Check, ArrowLeftRight, Copy, Mic, Square } from 'lucide-react';
import { toast } from 'sonner';
import { languageApi, notebookApi, type TranslateResult } from '@/lib/language-api';
import { SectionShell, SpeakerButton } from '@/components/language/primitives';
import { KetQuaCu } from '@/components/language/KetQuaCu';
import { usePro } from '@/hooks/usePro';
import { useSpeech } from '@/hooks/useSpeech';
import type { VocabLang } from '@/lib/notesTts';
import { loiMayChu, tenTieng, useChu, useTieng } from '@/app/language/chu/chung';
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

const TONES = (tx: Tx) => ([
  { key: '', label: tx.tuNhien },
  { key: 'trang trọng, lịch sự', label: tx.trangTrong },
  { key: 'thân mật, đời thường', label: tx.thanMat },
  { key: 'ngắn gọn, súc tích', label: tx.ngan },
  { key: 'văn phong email công việc', label: tx.email },
]);

export default function TranslatePage() {
  const tx = useChu(CHU_VIET);
  const nt = useTieng();
  const code = String(useParams().code);
  const router = useRouter();
  const { isPro } = usePro();
  const { startRecording, stopRecording, recording, recordSupported } = useSpeech();
  const [direction, setDirection] = useState<'to' | 'from'>('to');
  const [tone, setTone] = useState('');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TranslateResult | null>(null);
  const [saved, setSaved] = useState(false);
  const autoStop = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (autoStop.current) clearTimeout(autoStop.current); }, []);

  const target = tenTieng(code, nt, tx.dangHocNn);
  const forceLang = speakLang(code);
  // TTS only covers the target languages (VocabLang has no vi-VN), so the
  // speaker only appears when the output IS the target language.
  const outLang = direction === 'to' ? forceLang : undefined;
  const canSpeak = direction === 'to' && !!forceLang;
  const srcLabel = direction === 'to' ? tx.tiengViet : target;
  const dstLabel = direction === 'to' ? target : tx.tiengViet;

  const swap = () => {
    setDirection((d) => (d === 'to' ? 'from' : 'to'));
    // Chained translations are the common case: feed the result back in.
    if (result?.translation) setText(result.translation);
    setResult(null);
    setError(null);
    setSaved(false);
  };

  const toggleMic = async () => {
    if (recording) { stopRecording(); return; }
    if (!isPro) { router.push('/pro'); return; }
    startRecording(async (blob) => {
      if (autoStop.current) clearTimeout(autoStop.current);
      if (!blob) return;
      setTranscribing(true);
      try {
        const r = await languageApi.transcribe({ audio: blob, languageCode: direction === 'to' ? 'vi' : code });
        const said = r.data.data?.text?.trim();
        if (said) setText((t) => (t ? `${t} ${said}` : said));
      } catch {
        toast.error(tx.loiGiongNoi);
      } finally {
        setTranscribing(false);
      }
    });
    autoStop.current = setTimeout(() => stopRecording(), 15_000);
  };

  /** Nội dung và chiều dịch mà `result` nói tới (KETQUACU2912). */
  const [daXet, setDaXet] = useState('');
  const khoaXet = `${direction}|${tone}|${text.trim()}`;

  const run = async () => {
    if (!isPro) { router.push('/pro'); return; }
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    setSaved(false);
    setResult(null);
    const xet = khoaXet;
    try {
      const r = await languageApi.translate({ languageCode: code, text, direction, tone: tone || undefined });
      setResult(r.data.data ?? null);
      setDaXet(xet);
    } catch (e: unknown) {
      setError(loiMayChu(e, nt, tx.loiDich));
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
      `### ${srcLabel}\n${text.trim()}`,
      `### ${dstLabel}\n${result.translation}${result.reading ? `\n\n*${result.reading}*` : ''}`,
      result.literal ? tx.mdNghiaSat(result.literal) : '',
      result.notes ? tx.mdGhiChu(result.notes) : '',
      result.alternatives.length
        ? tx.mdCachKhac(result.alternatives.map((a) => `- ${a.text}${a.note ? ` — ${a.note}` : ''}`).join('\n'))
        : '',
    ].filter(Boolean).join('\n\n');
    try {
      await notebookApi.save({ code, title: text.trim().slice(0, 60) || tx.banDich, kind: 'translate', body });
      setSaved(true);
      toast.success(tx.daLuuSoTay);
    } catch (e: unknown) {
      toast.error(loiMayChu(e, nt, tx.loiLuu));
    }
  };

  return (
    <SectionShell code={code} title={tx.dichVanBan} icon={<Languages className="text-ao-phu" />}>
      <div className="mx-auto max-w-2xl space-y-4">
        <p className="text-sm text-text-muted">{tx.dichMo}</p>

        {/* Direction */}
        <div className="flex items-center justify-center gap-2 rounded-2xl bg-[var(--bg-surface)] p-2 ring-1 ring-[var(--border-color)] shadow-[var(--shadow-md)]">
          <span className="flex-1 truncate text-center text-sm font-semibold text-text-primary">{srcLabel}</span>
          <button
            type="button"
            onClick={swap}
            aria-label={tx.daoChieu}
            className="rounded-full bg-ao-phu/15 p-2 text-ao-phu ring-1 ring-ao-phu/30 transition hover:bg-ao-phu/25"
          >
            <ArrowLeftRight size={16} />
          </button>
          <span className="flex-1 truncate text-center text-sm font-semibold text-text-primary">{dstLabel}</span>
        </div>

        {/* Tone */}
        <div className="flex flex-wrap gap-1.5">
          {TONES(tx).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTone(t.key)}
              className={`rounded-full px-3 py-1 text-xs font-medium ring-1 transition ${
                tone === t.key
                  ? 'bg-ao-phu/15 text-ao-phu ring-ao-phu/40'
                  : 'bg-[var(--bg-surface)] text-text-muted ring-[var(--border-color)] hover:text-text-secondary'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={direction === 'to' ? tx.nhapTiengViet : tx.nhapCanDich}
            rows={6}
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 pr-11 text-sm text-text-primary outline-none focus:border-ao-phu/60"
          />
          {recordSupported && (
            <button
              type="button"
              onClick={toggleMic}
              disabled={transcribing}
              aria-label={recording ? tx.dungGhi : tx.nhapGiongNoi}
              className={`absolute right-2 top-2 rounded-full p-2 ring-1 transition disabled:opacity-60 ${
                recording
                  ? 'animate-pulse bg-ao-nhan/20 text-ao-nhan ring-ao-nhan/40'
                  : 'bg-[var(--bg-surface)] text-text-muted ring-[var(--border-color)] hover:text-ao-phu'
              }`}
            >
              {transcribing ? <Loader2 size={15} className="animate-spin" /> : recording ? <Square size={15} /> : <Mic size={15} />}
            </button>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-text-muted">{tx.soKyTu(text.trim().length)}</span>
          <button
            type="button"
            onClick={run}
            disabled={loading || !text.trim()}
            className="inline-flex items-center gap-1.5 rounded-full bg-ao-phu/15 px-4 py-2 text-sm font-semibold text-ao-phu ring-1 ring-ao-phu/30 transition hover:bg-ao-phu/25 disabled:opacity-50"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {loading ? tx.dangDich : tx.dich}
            {!isPro && <span className="rounded-full bg-ao-phu/25 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none">Pro</span>}
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-ao-cam/10 p-3 text-ao-cam ring-1 ring-ao-cam/30">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {result && (
          <KetQuaCu cu={khoaXet !== daXet} chu={tx.ketQuaCu}><div className="space-y-4">
            <div className="rounded-2xl bg-[var(--bg-surface)] p-4 ring-1 ring-[var(--border-color)] shadow-[var(--shadow-md)]">
              <div className="mb-2 flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-ao-phu">{dstLabel}</span>
                {canSpeak && <SpeakerButton text={result.translation} forceLang={outLang} size={15} className="h-6 w-6" rate={0.9} />}
                <button
                  type="button"
                  onClick={() => copy(result.translation)}
                  aria-label={tx.chepBanDich}
                  className="ml-auto rounded-full p-1.5 text-text-muted transition hover:text-ao-phu"
                >
                  <Copy size={14} />
                </button>
              </div>
              <p className="whitespace-pre-wrap text-base text-text-primary">{result.translation}</p>
              {result.reading && <p className="mt-1 text-sm italic text-text-muted">{result.reading}</p>}
            </div>

            {result.literal && (
              <div className="rounded-xl bg-[var(--bg-surface)] p-3 ring-1 ring-[var(--border-color)] shadow-[var(--shadow-md)]">
                <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-text-muted">{tx.nghiaTungPhan}</h3>
                <p className="text-sm text-text-secondary">{result.literal}</p>
              </div>
            )}

            {result.notes && (
              <div className="rounded-xl bg-ao-nhan/10 p-3 ring-1 ring-ao-nhan/30">
                <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-ao-nhan">{tx.ghiChuNp}</h3>
                <GhiChuTiengViet chu={result.notes} className="mb-1 text-xs text-text-muted" />
                <p className="whitespace-pre-wrap text-sm text-text-secondary">{result.notes}</p>
              </div>
            )}

            {result.alternatives.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-text-muted">{tx.cachKhac}</h3>
                <ul className="space-y-2">
                  {result.alternatives.map((a, i) => (
                    <li key={i} className="rounded-xl bg-[var(--bg-surface)] p-3 text-sm ring-1 ring-[var(--border-color)] shadow-[var(--shadow-md)]">
                      <div className="flex items-start gap-2">
                        <p className="min-w-0 flex-1 text-text-primary">{a.text}</p>
                        {canSpeak && <SpeakerButton text={a.text} forceLang={outLang} size={14} className="h-6 w-6 shrink-0" rate={0.9} />}
                      </div>
                      {a.note && <p className="mt-1 text-text-muted">{a.note}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button
              type="button"
              onClick={saveToNotebook}
              disabled={saved || khoaXet !== daXet}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium ring-1 transition disabled:opacity-70 ${saved ? 'bg-ao-dung/15 text-ao-dung ring-ao-dung/30' : 'bg-[var(--bg-surface)] text-text-secondary ring-[var(--border-color)] hover:text-ao-phu hover:ring-ao-phu/40'}`}
            >
              {saved ? <Check size={15} /> : <BookmarkPlus size={15} />} {saved ? tx.daLuuSoTay : tx.luuSoTay}
            </button>
          </div></KetQuaCu>
        )}
      </div>
    </SectionShell>
  );
}
