'use client';
/**
 * My Language — Hội thoại AI (role-play chat). Pro/Max.
 * Pick a scenario → chat with the AI (in character) by typing or speaking.
 * Each AI line: target language + Vietnamese translation + a gentle correction
 * of the learner's last message. Voice input via Groq STT (/ai/stt).
 */
import CuongMiniRobot from '@/components/cuongmini/CuongMiniRobot';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Send, Mic, Square, Loader2, Languages, RotateCcw, AlertTriangle } from 'lucide-react';
import { languageApi } from '@/lib/language-api';
import { SectionShell, SpeakerButton } from '@/components/language/primitives';
import { usePro } from '@/hooks/usePro';
import { useSpeech } from '@/hooks/useSpeech';
import type { VocabLang } from '@/lib/notesTts';
import { loiMayChu, useChu, useTieng } from '@/app/language/chu/chung';
import { CHU_VIET } from '@/app/language/chu/viet';

type Tx = (typeof CHU_VIET)['vi'];

function speakLang(code: string): VocabLang | undefined {
  const c = (code || '').toLowerCase();
  if (c === 'ja') return 'ja-JP';
  if (c === 'zh') return 'zh-CN';
  if (c === 'en') return 'en-US';
  return undefined;
}

const SCENARIOS = (tx: Tx) => ([
  { emoji: '🍜', label: tx.goiMon, value: 'Gọi món ăn tại nhà hàng — AI đóng vai nhân viên phục vụ.' },
  { emoji: '🧭', label: tx.hoiDuong, value: 'Hỏi đường đến một địa điểm — AI đóng vai người dân địa phương.' },
  { emoji: '🏨', label: tx.nhanPhong, value: 'Nhận phòng (check-in) khách sạn — AI đóng vai lễ tân.' },
  { emoji: '💼', label: tx.phongVan, value: 'Phỏng vấn xin việc — AI đóng vai nhà tuyển dụng.' },
  { emoji: '🛍️', label: tx.muaSam, value: 'Mua sắm ở cửa hàng — AI đóng vai người bán hàng.' },
  { emoji: '👋', label: tx.lamQuen, value: 'Làm quen một người bạn mới — AI đóng vai người bạn đó.' },
]);

type Turn = { role: 'user' | 'assistant'; content: string; translation?: string; correction?: string };

export default function RolePlayPage() {
  const tx = useChu(CHU_VIET);
  const nt = useTieng();
  const code = String(useParams().code);
  const router = useRouter();
  const { isPro } = usePro();
  const { startRecording, stopRecording, recording, recordSupported } = useSpeech();

  const [scenario, setScenario] = useState<string>('');
  const [custom, setCustom] = useState('');
  const [started, setStarted] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTrans, setShowTrans] = useState<Record<number, boolean>>({});
  const autoStop = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const hopRef = useRef<HTMLDivElement | null>(null);

  const forceLang = speakLang(code);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    // Tin mới và ô trả lời luôn cùng trong tầm mắt (KHUNGCHAT2912).
    if (turns.length || sending) hopRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [turns, sending]);

  useEffect(() => () => { if (autoStop.current) clearTimeout(autoStop.current); }, []);

  // Send one turn. `userMsg` empty = request the opener.
  const send = useCallback(async (sc: string, userMsg: string, history: Turn[]) => {
    setSending(true);
    setError(null);
    try {
      const r = await languageApi.rolePlayTurn({
        languageCode: code,
        scenario: sc,
        history: history.map((t) => ({ role: t.role, content: t.content })),
        message: userMsg,
      });
      const reply = r.data.data;
      if (!reply) throw new Error('empty');
      setTurns((prev) => {
        const next = [...prev];
        // Attach the correction to the learner's last message.
        if (userMsg && reply.correction) {
          for (let i = next.length - 1; i >= 0; i--) {
            if (next[i].role === 'user') { next[i] = { ...next[i], correction: reply.correction }; break; }
          }
        }
        next.push({ role: 'assistant', content: reply.reply, translation: reply.translation });
        return next;
      });
    } catch (e: unknown) {
      const msg = loiMayChu(e, nt, tx.loiGui);
      setError(msg);
    } finally {
      setSending(false);
    }
  }, [code, nt, tx]);

  const begin = () => {
    if (!isPro) { router.push('/pro'); return; }
    const sc = (custom.trim() || scenario).trim();
    if (!sc) return;
    setScenario(sc);
    setStarted(true);
    setTurns([]);
    setShowTrans({});
    void send(sc, '', []);
  };

  const submitMsg = () => {
    if (!isPro) { router.push('/pro'); return; }
    const msg = input.trim();
    if (!msg || sending) return;
    const history = turns;
    setTurns((prev) => [...prev, { role: 'user', content: msg }]);
    setInput('');
    void send(scenario, msg, history);
  };

  const toggleMic = () => {
    if (recording) { stopRecording(); return; }
    if (!isPro) { router.push('/pro'); return; }
    void startRecording(async (blob) => {
      if (autoStop.current) { clearTimeout(autoStop.current); autoStop.current = null; }
      if (!blob) { setError(tx.loiMicro); return; }
      setTranscribing(true);
      try {
        const r = await languageApi.transcribe({ audio: blob, languageCode: code });
        const txt = (r.data.data?.text || '').trim();
        if (txt) setInput((p) => (p.trim() ? p.trimEnd() + ' ' : '') + txt);
      } catch {
        setError(tx.loiGiongNoi);
      } finally {
        setTranscribing(false);
      }
    });
    autoStop.current = setTimeout(() => stopRecording(), 15_000);
  };

  const restart = () => {
    setStarted(false);
    setTurns([]);
    setInput('');
    setError(null);
  };

  return (
    <SectionShell code={code} title={tx.hoiThoaiAi} icon={<CuongMiniRobot size={30} tinh />}>
      <div className="mx-auto max-w-2xl">
        {!started ? (
          <div className="space-y-4">
            <p className="text-sm text-text-muted">{tx.hoiThoaiAiMo}</p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {SCENARIOS(tx).map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => { setScenario(s.value); setCustom(''); }}
                  className={`flex flex-col items-start gap-1 rounded-2xl p-3 text-left ring-1 transition ${
                    scenario === s.value && !custom.trim()
                      ? 'bg-ao-nhan/15 ring-ao-nhan/40'
                      : 'bg-[var(--bg-surface)] ring-[var(--border-color)] hover:ring-ao-nhan/30'
                  }`}
                >
                  <span className="text-2xl">{s.emoji}</span>
                  <span className="text-sm font-medium text-text-primary">{s.label}</span>
                </button>
              ))}
            </div>
            <input
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              placeholder={tx.tuTaTinhHuong}
              className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-text-primary outline-none focus:border-ao-nhan/60"
            />
            <button
              type="button"
              onClick={begin}
              disabled={!custom.trim() && !scenario}
              className="inline-flex items-center gap-2 rounded-full bg-ao-nhan px-5 py-2.5 text-sm font-semibold text-ao-tren transition hover:opacity-90 disabled:opacity-40"
            >
              <CuongMiniRobot size={24} tinh /> {tx.batDau}{!isPro && <span className="rounded-full bg-white/25 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none">Pro</span>}
            </button>
          </div>
        ) : (
          /* Cao theo số tin, tối đa vừa một màn: ít tin thì ô trả lời nằm ngay dưới, không có vùng trống. */
          <div ref={hopRef} className="flex max-h-[calc(100dvh-170px)] scroll-mb-24 flex-col sm:scroll-mb-4">
            {/* Scenario bar */}
            <div className="mb-2 flex items-center gap-2 rounded-xl bg-[var(--bg-surface)] px-3 py-2 ring-1 ring-[var(--border-color)] shadow-[var(--shadow-md)]">
              <CuongMiniRobot size={30} mood={sending ? 'nghi' : 'thuong'} choi={false} className="shrink-0" />
              <p className="min-w-0 flex-1 truncate text-xs text-text-secondary">{SCENARIOS(tx).find((x) => x.value === scenario && nt === 'en')?.label ?? scenario}</p>
              <button type="button" onClick={restart} title={tx.doiTinhHuong} className="inline-flex items-center gap-1 text-xs font-medium text-text-muted hover:text-ao-nhan">
                <RotateCcw size={13} /> {tx.doi}</button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-0.5 py-2">
              {turns.map((t, i) => (
                <div key={i} className={`flex flex-col ${t.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-3.5 py-2 ring-1 ${
                    t.role === 'user'
                      ? 'rounded-tr-sm bg-ao-nhan/20 ring-ao-nhan/30'
                      : 'rounded-tl-sm bg-[var(--bg-surface)] ring-[var(--border-color)]'
                  }`}>
                    <p className="break-words text-sm text-text-primary">{t.content}</p>
                    {t.role === 'assistant' && (
                      <div className="mt-1 flex items-center gap-1">
                        <SpeakerButton text={t.content} forceLang={forceLang} size={14} className="h-6 w-6" rate={0.9} />
                        {t.translation && (
                          <button type="button" onClick={() => setShowTrans((s) => ({ ...s, [i]: !s[i] }))} className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-text-muted hover:text-ao-nhan">
                            <Languages size={12} /> {showTrans[i] ? tx.an : tx.dich}
                          </button>
                        )}
                      </div>
                    )}
                    {t.role === 'assistant' && showTrans[i] && t.translation && (
                      <p className="mt-1 border-t border-[var(--border-color)] pt-1 text-xs text-text-secondary">{t.translation}</p>
                    )}
                  </div>
                  {t.role === 'user' && t.correction && (
                    <p className="mt-1 max-w-[85%] rounded-xl bg-ao-cam/10 px-2.5 py-1.5 text-[11px] text-ao-cam ring-1 ring-ao-cam/25">
                      ✏️ {t.correction}
                    </p>
                  )}
                </div>
              ))}
              {sending && (
                <div className="flex items-center gap-2 text-sm text-text-muted">
                  <Loader2 size={16} className="animate-spin text-ao-phu" /> {tx.aiDangTraLoi}</div>
              )}
            </div>

            {error && (
              <div className="mb-2 flex items-start gap-2 rounded-xl bg-ao-cam/10 p-2.5 text-ao-cam ring-1 ring-ao-cam/30">
                <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                <p className="text-xs">{error}</p>
              </div>
            )}

            {/* Input bar */}
            <div className="flex items-end gap-2 pt-1">
              {recordSupported && (
                <button
                  type="button"
                  onClick={toggleMic}
                  disabled={transcribing || sending}
                  title={recording ? tx.dung : tx.noi}
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 transition disabled:opacity-50 ${
                    recording ? 'animate-pulse bg-ao-nhan/20 text-ao-nhan ring-ao-nhan/40' : 'bg-[var(--bg-surface)] text-ao-nhan ring-[var(--border-color)] hover:ring-ao-nhan/40'
                  }`}
                >
                  {transcribing ? <Loader2 size={18} className="animate-spin" /> : recording ? <Square size={18} /> : <Mic size={18} />}
                </button>
              )}
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                // Hội thoại bằng tiếng Nhật: Enter khi bộ gõ đang dựng chữ là
                // phím chốt chữ, gửi lúc đó thì câu trả lời đứt giữa chừng
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submitMsg(); } }}
                placeholder={tx.nhapTraLoi}
                rows={1}
                className="max-h-32 min-h-[40px] flex-1 resize-none rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-ao-nhan/60"
              />
              <button
                type="button"
                onClick={submitMsg}
                disabled={!input.trim() || sending}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ao-nhan text-ao-tren transition hover:opacity-90 disabled:opacity-40"
                aria-label={tx.gui}
              >
                <Send size={17} />
              </button>
            </div>
          </div>
        )}
      </div>
    </SectionShell>
  );
}
