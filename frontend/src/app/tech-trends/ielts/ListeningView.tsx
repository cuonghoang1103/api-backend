'use client';

/**
 * Tab Nghe — các bài tự soạn của chặng đang xem (trình duyệt đọc transcript)
 * + nguồn ngoài đã kiểm. Số bài khác nhau theo chặng nên MỌI con số hiện ra
 * đều phải tính từ `d.listenings`, không gõ tay — đã dính một lần: chú thích
 * ghi cứng "6 bài" trong khi chặng 3 có 4.
 *
 * Cách phát: TỪNG DÒNG qua bộ đọc chung của khoá học (components/sach-hoc/
 * audio.ts — giọng Azure Neural thật, mỗi người nói một giọng, file lưu R2;
 * mất mạng/chưa đăng nhập thì tự lùi giọng trình duyệt). Trước 03/10/2026 tab
 * này gọi thẳng speechSynthesis nên luôn là giọng máy. Từng dòng một vì người
 * học cần dừng đúng giữa hai lượt thoại để chép kịp, và để tô sáng dòng đang đọc.
 *
 * Transcript ẨN cho tới khi bấm chấm bài. Nhìn chữ mà bảo là luyện nghe thì
 * chỉ đang luyện đọc.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Play, Square, Check, X, RotateCcw, Lightbulb, Headphones, Youtube, Gauge, Eye, EyeOff,
} from 'lucide-react';
import type { StageBundle } from './data/bundles';
import FigureView from './FigureView';
import { isCorrect } from './check';
import { play as phat, stopAudio, skipClip, type Voice, type Clip } from '@/components/sach-hoc/audio';
import { dungLoiDan } from '@/components/sach-hoc/nghe';
import { DemDocCau } from '@/components/sach-hoc/DemDocCau';
import { useTranslation } from '@/context/LocaleContext';
import { CHU, type Lg } from './chu';

/** Mỗi người nói một giọng, theo thứ tự xuất hiện trong bài. */
const GIONG: Voice[] = ['uk-nu', 'uk-nam', 'us-nu', 'us-nam'];

/** Tốc độ đọc — chặng 1 mặc định chậm hơn tốc độ thi thật. */
const RATES = (lg: Lg) => ([
  { label: CHU[lg].cham, value: 0.7 },
  { label: CHU[lg].vua, value: 0.85 },
  { label: CHU[lg].nhuThi, value: 1 },
]);

export default function ListeningView({ d, supported }: { d: StageBundle; supported: boolean }) {
  const lg = useTranslation().locale, tx = CHU[lg];
  const LISTENINGS = d.listenings;
  const LISTENING_SOURCES = d.sources;
  const [id, setId] = useState(LISTENINGS[0].id);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [graded, setGraded] = useState(false);
  const [rate, setRate] = useState(0.7);
  const [playing, setPlaying] = useState(false);
  const [lineIdx, setLineIdx] = useState(-1);
  const [cho, setCho] = useState<number | null>(null);
  const [showScript, setShowScript] = useState(false);

  /** Chặn callback của lượt phát cũ khi người dùng đã bấm Dừng hoặc đổi bài. */
  const runId = useRef(0);

  const ex = LISTENINGS.find((l) => l.id === id) ?? LISTENINGS[0];

  const stop = useCallback(() => {
    runId.current += 1;
    stopAudio();
    setPlaying(false);
    setLineIdx(-1);
    setCho(null);
  }, []);

  // Rời tab hoặc rời trang mà còn đang đọc thì tiếng vẫn chạy — phải dọn.
  useEffect(() => stop, [stop]);

  const reset = useCallback(() => {
    stop();
    setAnswers({});
    setGraded(false);
    setShowScript(false);
  }, [stop]);

  /**
   * Đọc lần lượt từng dòng. Dùng đệ quy qua onend thay vì đẩy cả mảng vào hàng
   * đợi: cách này biết được đang ở dòng nào để tô sáng, và dừng được giữa chừng.
   */
  const play = useCallback(() => {
    runId.current += 1;
    const myRun = runId.current;
    setPlaying(true);
    const nguoi: string[] = [];
    ex.lines.forEach((l) => { const w = l.who ?? ''; if (!nguoi.includes(w)) nguoi.push(w); });
    // Lời dẫn kiểu băng đề IELTS (nhạc hiệu, "Recording N", thời gian đọc câu hỏi).
    const so = LISTENINGS.findIndex((l) => l.id === ex.id) + 1;
    const { mo, ket } = dungLoiDan({ so: `Recording ${so}`, tieuDe: ex.title, cau: [1, ex.questions.length] });
    const bai = ex.lines.map((l) => ({ text: l.text, voice: GIONG[nguoi.indexOf(l.who ?? '') % GIONG.length], toc: rate }));
    const all: Clip[] = [...mo, ...bai, ...ket];
    void phat(
      all,
      () => { if (myRun === runId.current) { setPlaying(false); setLineIdx(-1); setCho(null); } },
      // Chỉ số dòng trừ phần lời dẫn đầu; ngoài lời thoại thì không tô dòng nào.
      { onClip: (i) => { if (myRun === runId.current) { setLineIdx(i >= mo.length && i < mo.length + bai.length ? i - mo.length : -1); setCho(all[i].pauseMs ? Date.now() + all[i].pauseMs! : null); } }, gapMs: 350 },
    );
  }, [ex.lines, ex.id, ex.title, ex.questions.length, LISTENINGS, rate]);

  const correctCount = ex.questions.filter((q, i) => isCorrect(answers[i] ?? '', q.answer, q.alt)).length;


  // Đổi chặng thì về mục đầu — id của chặng cũ không tồn tại ở chặng mới.
  const [owner, setOwner] = useState(d.id);
  if (owner !== d.id) {
    setOwner(d.id);
    setId(LISTENINGS[0].id); setAnswers({}); setGraded(false); setShowScript(false);
  }

  return (
    <div>
      {/* Chọn bài */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-1 px-1">
        {LISTENINGS.map((l, i) => (
          <button
            key={l.id}
            type="button"
            onClick={() => { setId(l.id); reset(); }}
            className={`shrink-0 px-3 py-2 rounded-xl border text-sm whitespace-nowrap transition-all active:scale-95 ${
              l.id === id
                ? 'bg-sky-500/20 border-sky-400/40 text-text-primary'
                : 'bg-[var(--bg-surface-hover)] border-[var(--border-light)] text-text-secondary hover:text-text-primary'
            }`}
          >{tx.baiSo(i + 1, l.titleVi)}</button>
        ))}
      </div>

      {!supported && (
        <p className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-tone-amber leading-relaxed">{tx.khongGiong}</p>
      )}

      <div className="rounded-2xl border border-[var(--border-light)] bg-[var(--bg-surface-hover)] p-4 sm:p-5 mb-4">
        <h3 className="text-xl font-bold text-text-primary">{ex.title}</h3>
        <p className="text-text-secondary text-sm mt-0.5">{ex.titleVi}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-text-muted">
          <span>{ex.kind}</span>
          <span>{ex.level}</span>
          <span>{tx.soCau(ex.questions.length)}</span>
        </div>
        <p className="mt-3 text-text-secondary text-sm leading-relaxed rounded-xl border border-[var(--border-light)] bg-[var(--bg-surface-hover)] p-3">
          {ex.context}
        </p>

        {/* Bản đồ cho dạng Map Labelling — nghe mà không có hình thì không luyện được dạng này */}
        {ex.figure && (
          <div className="mt-4">
            <FigureView figure={ex.figure} />
          </div>
        )}

        {/* Điều khiển phát */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {/* Bấm lại = phát lại từ đầu; dừng có nút riêng (03/10/2026). */}
          <button
            type="button"
            onClick={play}
            disabled={!supported}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm border transition-colors ${
              !supported
                ? 'bg-[var(--bg-surface-hover)] border-[var(--border-light)] text-text-muted cursor-not-allowed'
                : 'bg-emerald-500/20 border-emerald-400/40 text-tone-emerald hover:bg-emerald-500/30'
            }`}
          >
            {playing ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {playing ? tx.phatLai : tx.phat}
          </button>
          {playing && (
            <button
              type="button"
              onClick={stop}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm border transition-colors bg-rose-500/20 border-rose-400/40 text-tone-rose hover:bg-rose-500/30"
            >
              <Square className="w-4 h-4" />{' '}{tx.dung}</button>
          )}

          <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
            <Gauge className="w-3.5 h-3.5" />{tx.tocDo}</span>
          {RATES(lg).map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => { setRate(r.value); if (playing) stop(); }}
              className={`px-2.5 py-1.5 rounded-lg text-xs border transition-all active:scale-95 ${
                rate === r.value
                  ? 'bg-sky-500/20 border-sky-400/40 text-text-primary'
                  : 'bg-[var(--bg-surface-hover)] border-[var(--border-light)] text-text-secondary hover:text-text-primary'
              }`}
            >
              {r.label}
            </button>
          ))}

          {playing && cho && <div className="w-full"><DemDocCau het={cho} onBoQua={skipClip} /></div>}
          {playing && lineIdx >= 0 && (
            <span className="text-xs text-text-muted">{tx.dangDoc(lineIdx + 1, ex.lines.length)}</span>
          )}
        </div>

        {/* Từ khoá cần bắt */}
        <div className="mt-4">
          <p className="text-xs text-text-muted mb-1.5">{tx.ngheKy}</p>
          <div className="flex flex-wrap gap-2">
            {ex.listenFor.map((k, i) => (
              <span key={i} className="text-xs rounded-lg border border-violet-500/25 bg-violet-500/10 text-tone-violet px-2.5 py-1">
                {k}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Câu hỏi */}
        <div className="rounded-2xl border border-[var(--border-light)] bg-[var(--bg-surface-hover)] p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-text-primary">
              <Headphones className="w-4 h-4 text-tone-sky" />{tx.dienDapAn}</p>
            {graded && (
              <span
                className={`text-sm px-3 py-1 rounded-lg ${
                  correctCount >= ex.questions.length * 0.75
                    ? 'bg-emerald-500/20 text-tone-emerald'
                    : 'bg-amber-500/20 text-tone-amber'
                }`}
              >{tx.dungTren(correctCount, ex.questions.length)}</span>
            )}
          </div>

          <div className="space-y-2.5">
            {ex.questions.map((q, i) => {
              const given = answers[i] ?? '';
              const ok = isCorrect(given, q.answer, q.alt);
              return (
                <div
                  key={i}
                  className={`rounded-xl border p-3 transition-colors ${
                    graded
                      ? ok
                        ? 'border-emerald-400/30 bg-emerald-500/[0.07]'
                        : 'border-rose-400/30 bg-rose-500/[0.07]'
                      : 'border-[var(--border-light)] bg-[var(--bg-surface-hover)]'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className="shrink-0 text-xs font-bold text-tone-sky bg-sky-500/15 px-1.5 py-0.5 rounded">
                      {i + 1}
                    </span>
                    <p className="flex-1 text-text-primary text-sm leading-relaxed">{q.q}</p>
                    {graded && (ok
                      ? <Check className="w-4 h-4 text-tone-emerald shrink-0" />
                      : <X className="w-4 h-4 text-tone-rose shrink-0" />)}
                  </div>
                  <input
                    type="text"
                    value={given}
                    disabled={graded}
                    onChange={(e) => setAnswers((a) => ({ ...a, [i]: e.target.value }))}
                    placeholder="Listen, then type here…"
                    className="mt-2 w-full rounded-lg border border-[var(--border-light)] bg-[var(--bg-surface-hover)] px-3 py-2 text-sm text-text-primary placeholder:text-text-muted outline-none focus:border-sky-400/50 disabled:text-text-secondary"
                  />
                  {graded && (
                    <div className="mt-2 pt-2 border-t border-[var(--border-light)]">
                      <p className="text-xs text-tone-emerald">{tx.dapAn}{' '}<b>{q.answer}</b>
                        {q.alt && q.alt.length > 0 && (
                          <span className="text-text-muted">{' '}{tx.chapNhan(q.alt.join(', '))}</span>
                        )}
                      </p>
                      <p className="text-xs text-text-secondary mt-1 leading-relaxed">{q.why}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-4">
            {!graded ? (
              <button
                type="button"
                onClick={() => { setGraded(true); stop(); }}
                className="w-full px-4 py-3 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-text-primary text-sm hover:bg-emerald-500/30 transition-colors"
              >{tx.chamBai}</button>
            ) : (
              <button
                type="button"
                onClick={reset}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[var(--bg-surface-hover)] border border-[var(--border-light)] text-text-primary text-sm hover:bg-[var(--bg-surface-active)] transition-colors"
              >
                <RotateCcw className="w-4 h-4" />{tx.ngheLaiDau}</button>
            )}
          </div>
        </div>

        {/* Transcript + mẹo */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--border-light)] bg-[var(--bg-surface-hover)] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <p className="text-sm font-semibold text-text-primary">Transcript</p>
              <button
                type="button"
                disabled={!graded}
                onClick={() => setShowScript((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border transition-colors ${
                  graded
                    ? 'bg-[var(--bg-surface-hover)] border-[var(--border-light)] text-text-secondary hover:text-text-primary'
                    : 'bg-[var(--bg-surface-hover)] border-[var(--border-light)] text-text-muted cursor-not-allowed'
                }`}
              >
                {showScript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {graded ? (showScript ? tx.an : tx.hien) : tx.moSauCham}
              </button>
            </div>

            {graded && showScript ? (
              <div className="space-y-2">
                {ex.lines.map((l, i) => (
                  <div
                    key={i}
                    className={`rounded-lg px-3 py-2 transition-colors ${
                      lineIdx === i ? 'bg-violet-500/20' : 'bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    <p className="text-[10px] text-text-muted uppercase tracking-wide">{l.who}</p>
                    <p className="text-text-primary text-sm leading-relaxed">{l.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-text-muted leading-relaxed">
                {graded
                  ? tx.bamHien
                  : tx.moSauChamMo}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-4">
            <p className="flex items-center gap-2 text-tone-amber text-sm font-semibold mb-2">
              <Lightbulb className="w-4 h-4" />{tx.meoBai}</p>
            <ul className="space-y-2">
              {ex.tips.map((t, i) => (
                <li key={i} className="text-text-primary text-sm leading-relaxed flex gap-2">
                  <span className="text-tone-amber shrink-0">→</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* ── Nguồn nghe ngoài ── */}
      <div className="mt-8">
        <h3 className="flex items-center gap-2 text-lg font-bold text-text-primary mb-1">
          <Youtube className="w-5 h-5 text-tone-rose" />{tx.nguonNghe(LISTENING_SOURCES.length)}</h3>
        <p className="text-sm text-text-secondary mb-4 leading-relaxed">{tx.nguonNgheMo(d.listenings.length)}</p>
        <div className="grid gap-4 lg:grid-cols-2">
          {LISTENING_SOURCES.map((s) => (
            <div key={s.ytId} className="rounded-2xl border border-[var(--border-light)] bg-[var(--bg-surface-hover)] overflow-hidden">
              <div className="aspect-video bg-black">
                <iframe
                  src={
                    s.kind === 'playlist'
                      ? `https://www.youtube-nocookie.com/embed/videoseries?list=${s.ytId}`
                      : `https://www.youtube-nocookie.com/embed/${s.ytId}`
                  }
                  title={s.name}
                  loading="lazy"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
              <div className="p-4">
                <p className="font-semibold text-text-primary text-sm">{s.name}</p>
                <p className="text-xs text-text-muted mt-0.5">
                  {s.channel} · {s.kind === 'playlist' ? 'Playlist' : 'Video'}
                </p>
                <span className="inline-block mt-2 text-[11px] rounded-lg border border-sky-500/25 bg-sky-500/10 text-tone-sky px-2 py-1">
                  {s.level}
                </span>
                <p className="text-text-secondary text-sm mt-2.5 leading-relaxed">{s.how}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
