'use client';

import { linkChiaSe } from '@/components/sach-hoc/moiTruong';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Zap, Loader2, AlertCircle, ChevronRight, Share2, Check, MessageCircle, Undo2 } from 'lucide-react';
import { hoiVeTrang, useNguCanhTrang } from '@/store/nguCanhTrangStore';
import { cauHoiVeBuoc, type NguCanhTrang } from '@/lib/nguCanhTrang';
import { useTranslation } from '@/hooks/useTranslation';
import { CATALOG, CATEGORIES, type AlgoDef } from './catalog';
import { runCode, buildFrames, type Frame, type TracerMeta, type TracerState } from './engine';
import Array1DView from './Array1DView';
import LogView from './LogView';
import GraphView from './GraphView';
import Array2DView from './Array2DView';
import ChartView from './ChartView';
import GridView from './GridView';
import MazeEditor from './MazeEditor';
import CodeEditor from './CodeEditor';

const MAZE_RE = /const MAZE = (\[[\s\S]*?\]);/;
const SG_RE = /const S = \[[^\]]*\], G = \[[^\]]*\];/;
function parseMaze(src: string): number[][] | null {
  const m = src.match(MAZE_RE);
  if (!m) return null;
  try {
    const g = JSON.parse(m[1]);
    if (Array.isArray(g) && g.length > 0 && g.every((row) => Array.isArray(row) && row.every((x) => typeof x === 'number'))) {
      return g as number[][];
    }
  } catch { /* not a plain literal — skip the editor */ }
  return null;
}

// Slow → fast. Higher speed = shorter delay per step.
const SPEEDS = [
  { label: '0.1×', ms: 2400 },
  { label: '0.25×', ms: 1100 },
  { label: '0.5×', ms: 650 },
  { label: '1×', ms: 320 },
  { label: '2×', ms: 150 },
  { label: '4×', ms: 65 },
  { label: '8×', ms: 22 },
];
const ARRAY_INPUT_CATEGORIES = ['Sorting', 'Searching', 'Two Pointers'];
/** Thuật toán dùng giá trị làm CHỈ SỐ (mảng đếm / chữ số / số xô) ⇒ số âm làm sai hoặc vỡ mã mẫu. */
const NON_NEGATIVE_ONLY = new Set(['counting-sort', 'radix-sort', 'bucket-sort']);
const MAX_VALUES = 30;
const MAX_ABS = 999;

const ARRAY_RE = /\[\s*-?\d+(?:\s*,\s*-?\d+)*\s*\]/;
const TARGET_RE = /const target = (-?\d+);/;

/** Mảng số nguyên đầu tiên trong mã (đúng chỗ `applyInput` thay) — để ô nhập luôn khớp với mã đang hiện. */
function extractArray(src: string): number[] | null {
  const m = src.match(ARRAY_RE);
  if (!m) return null;
  try { const a = JSON.parse(m[0]); return Array.isArray(a) ? (a as number[]) : null; } catch { return null; }
}
function extractTarget(src: string): number | null {
  const m = src.match(TARGET_RE);
  return m ? Number(m[1]) : null;
}

/**
 * Đọc ô "Custom input". Trước 21/12/2026 mọi mẩu không phải số bị BỎ ÂM THẦM ("3,foo,2" ⇒ [3,2], không báo gì).
 * Nay: báo rõ phần sai và không chạy cho tới khi sửa.
 */
function parseNumbers(text: string, algoId: string): { nums: number[]; error: string | null } {
  const tokens = text.split(/[\s,;]+/).filter(Boolean);
  if (!tokens.length) return { nums: [], error: 'Enter at least one integer, e.g. 5, 3, 8, 1.' };
  const bad = tokens.filter((t) => !/^-?\d+$/.test(t));
  if (bad.length) {
    const list = bad.slice(0, 4).map((t) => `"${t}"`).join(', ');
    return { nums: [], error: `Not an integer: ${list}${bad.length > 4 ? '…' : ''}. Use whole numbers separated by commas or spaces.` };
  }
  const nums = tokens.map(Number);
  if (nums.length > MAX_VALUES) return { nums: [], error: `Too many values (${nums.length}). Use at most ${MAX_VALUES} so every bar stays readable.` };
  const big = nums.filter((x) => Math.abs(x) > MAX_ABS);
  if (big.length) return { nums: [], error: `Keep values between -${MAX_ABS} and ${MAX_ABS} (got ${big.slice(0, 3).join(', ')}).` };
  if (NON_NEGATIVE_ONLY.has(algoId) && nums.some((x) => x < 0)) {
    return { nums: [], error: 'This algorithm uses values as array positions (counts, digits or buckets), so the sample code needs numbers ≥ 0.' };
  }
  return { nums, error: null };
}

/** Tóm tắt trạng thái MỘT tracer ở bước đang xem — làm ngữ cảnh cho câu hỏi gửi CuongMini. */
function summarizeTracer(st: TracerState): string {
  const cap = (a: unknown[], n = 30) => (a.length > n ? a.slice(0, n).join(', ') + ', …' : a.join(', '));
  switch (st.kind) {
    case 'array1d':
    case 'chart':
      return `${st.title || 'Array'}: [${cap(st.data)}]` +
        (st.selected.length ? `; đang xét chỉ số ${cap(st.selected, 10)}` : '') +
        (st.patched.length ? `; vừa đổi/đã chốt chỉ số ${cap(st.patched, 10)}` : '');
    case 'array2d':
      return `${st.title || 'Table'}: ${st.data.length}×${st.data[0]?.length ?? 0}` +
        (st.patched.length ? `; ô vừa ghi (hàng,cột) ${cap(st.patched, 6)}` : '') +
        (st.selected.length ? `; ô đang đọc ${cap(st.selected, 6)}` : '');
    case 'graph': {
      const w = st.nodes.filter((n) => n.weight != null).map((n) => `${n.id}=${n.weight}`);
      return `${st.title || 'Graph'} (${st.directed ? 'có hướng' : 'vô hướng'}): đã thăm ${cap(st.nodes.filter((n) => n.visited).map((n) => n.id), 20) || '—'}` +
        `; đang chọn ${cap(st.nodes.filter((n) => n.selected).map((n) => n.id), 10) || '—'}` + (w.length ? `; nhãn đỉnh ${cap(w, 20)}` : '');
    }
    case 'grid': {
      const count = (k: string) => st.states.filter((x) => x === k).length;
      return `${st.title || 'Grid'} ${st.rows}×${st.cols}: start ${st.start ?? '?'}, goal ${st.goal ?? '?'}, đã thăm ${count('visited')}, biên ${count('frontier')}, ô đường đi ${count('path')}`;
    }
    case 'log':
      return `${st.title || 'Console'} (dòng cuối): ${st.lines.slice(-3).join(' | ') || '—'}`;
    default:
      return '';
  }
}

export default function AlgorithmVisualizer() {
  const [algoId, setAlgoId] = useState<string>(CATALOG[0].id);
  const [code, setCode] = useState<string>(CATALOG[0].code);
  const [metas, setMetas] = useState<TracerMeta[]>([]);
  const [frames, setFrames] = useState<Frame[]>([]);
  const [lines, setLines] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(2);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [customInput, setCustomInput] = useState(() => (extractArray(CATALOG[0].code) ?? []).join(', '));
  const [targetInput, setTargetInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  /** Mã của lần chạy gần nhất — hình đang hiện thuộc về mã NÀY; khác mã trong editor ⇒ báo "chưa chạy lại". */
  const [ranCode, setRanCode] = useState<string>('');
  const router = useRouter();
  const pathname = usePathname();
  const laEn = useTranslation().locale === 'en';
  const [maze, setMaze] = useState<number[][] | null>(null);
  const [mazeStart, setMazeStart] = useState<[number, number]>([0, 0]);
  const [mazeGoal, setMazeGoal] = useState<[number, number]>([0, 0]);
  const initRef = useRef(false);

  const algo = useMemo<AlgoDef | undefined>(() => CATALOG.find((a) => a.id === algoId), [algoId]);
  const lastStep = Math.max(0, frames.length - 1);
  const showCustomInput = !!algo && ARRAY_INPUT_CATEGORIES.includes(algo.category);
  // Searching / two-pointer algorithms assume a sorted array — keep it sorted.
  const needsSorted = !!algo && (algo.category === 'Searching' || algo.category === 'Two Pointers');
  const codeTarget = useMemo(() => (showCustomInput ? extractTarget(code) : null), [showCustomInput, code]);
  const dirty = !running && ranCode !== '' && code !== ranCode;

  /** Ô nhập lấy lại đúng mảng + target đang nằm trong mã (đổi thuật toán, khôi phục mẫu, Random). */
  const syncInputsFrom = useCallback((src: string) => {
    setCustomInput((extractArray(src) ?? []).join(', '));
    const t = extractTarget(src);
    setTargetInput(t == null ? '' : String(t));
    setInputError(null);
  }, []);

  const build = useCallback(async (src: string) => {
    setRunning(true);
    setError(null);
    setPlaying(false);
    setRanCode(src);
    const res = await runCode(src);
    if (!res.ok) {
      setError(res.error || 'Unknown error');
      setMetas([]); setFrames([]); setLines([]); setStep(0); setRunning(false);
      return;
    }
    const { metas: m, frames: f, lines: l } = buildFrames(res.commands);
    setMetas(m);
    setFrames(f);
    setLines(l);
    setStep(0);
    setRunning(false);
    // Auto-play from the start so the user immediately sees the animation.
    setPlaying(true);
  }, []);

  // Initial load: a shared "?code=" URL wins over the default algorithm.
  useEffect(() => {
    let shared: string | null = null;
    try {
      const c = new URLSearchParams(window.location.search).get('code');
      if (c) shared = decodeURIComponent(escape(atob(c)));
    } catch { shared = null; }
    if (shared) { setAlgoId(''); setCode(shared); void build(shared); }
    else { syncInputsFrom(CATALOG[0].code); void build(CATALOG[0].code); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load + run whenever the user picks a different algorithm (skip the mount run above).
  useEffect(() => {
    if (!initRef.current) { initRef.current = true; return; }
    if (!algo) return;
    setCode(algo.code);
    syncInputsFrom(algo.code);
    void build(algo.code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [algoId]);

  // Copy a shareable link that embeds the current code.
  const share = useCallback(() => {
    try {
      const enc = btoa(unescape(encodeURIComponent(code)));
      const url = linkChiaSe('/algorithms', `code=${encodeURIComponent(enc)}`);
      void navigator.clipboard?.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard blocked — ignore */ }
  }, [code]);

  // Replace the first plain-number array literal (and `const target = N;`) in the code, then re-run.
  const applyInput = useCallback((nums: number[], target?: number | null) => {
    if (!nums.length || !ARRAY_RE.test(code)) return;
    const arr = needsSorted ? [...nums].sort((a, b) => a - b) : nums;
    let next = code.replace(ARRAY_RE, '[' + arr.join(', ') + ']');
    if (target != null && TARGET_RE.test(next)) next = next.replace(TARGET_RE, `const target = ${target};`);
    setCode(next);
    setCustomInput(arr.join(', '));
    setInputError(null);
    void build(next);
  }, [code, build, needsSorted]);

  const applyFromFields = useCallback(() => {
    const { nums, error: err } = parseNumbers(customInput, algoId);
    if (err) { setInputError(err); return; }
    let target: number | null = null;
    if (codeTarget != null) {
      const t = targetInput.trim();
      if (!/^-?\d+$/.test(t) || Math.abs(Number(t)) > MAX_ABS * MAX_VALUES) { setInputError('Target must be a whole number.'); return; }
      target = Number(t);
    }
    applyInput(nums, target);
  }, [customInput, targetInput, codeTarget, algoId, applyInput]);

  const randomize = useCallback(() => {
    const n = 8 + Math.floor(Math.random() * 4); // 8–11 values
    const nums = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 20));
    applyInput(nums, codeTarget);
  }, [applyInput, codeTarget]);

  const resetSample = useCallback(() => {
    if (!algo) return;
    setCode(algo.code);
    syncInputsFrom(algo.code);
    void build(algo.code);
  }, [algo, build, syncInputsFrom]);

  // For pathfinding algorithms, expose the maze as an editable grid.
  useEffect(() => {
    const g = algo?.category === 'Pathfinding' ? parseMaze(algo.code) : null;
    setMaze(g);
    if (g) { setMazeStart([0, 0]); setMazeGoal([g.length - 1, (g[0]?.length ?? 1) - 1]); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [algoId]);

  const paintWall = useCallback((r: number, c: number, wall: boolean) => {
    setMaze((m) => (m ? m.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? (wall ? 1 : 0) : v)) : row)) : m));
  }, []);

  const clearWalls = useCallback(() => {
    setMaze((m) => (m ? m.map((row) => row.map(() => 0)) : m));
  }, []);

  const runMaze = useCallback(() => {
    if (!maze) return;
    const lit = '[' + maze.map((row) => '[' + row.join(',') + ']').join(',') + ']';
    const next = code
      .replace(MAZE_RE, 'const MAZE = ' + lit + ';')
      .replace(SG_RE, `const S = [${mazeStart[0]}, ${mazeStart[1]}], G = [${mazeGoal[0]}, ${mazeGoal[1]}];`);
    setCode(next);
    void build(next);
  }, [maze, mazeStart, mazeGoal, code, build]);

  // Playback loop.
  useEffect(() => {
    if (!playing) return;
    if (step >= lastStep) { setPlaying(false); return; }
    const t = setTimeout(() => setStep((s) => Math.min(lastStep, s + 1)), SPEEDS[speedIdx].ms);
    return () => clearTimeout(t);
  }, [playing, step, lastStep, speedIdx]);

  const frame = frames[Math.min(step, lastStep)] || {};
  const currentLine = lines[Math.min(step, lastStep)] ?? null;
  const ranLines = useMemo(() => ranCode.split('\n'), [ranCode]);
  const currentLineText = currentLine && currentLine > 0 ? (ranLines[currentLine - 1] ?? '').trim() : '';
  const lastLog = useMemo(() => {
    for (const m of metas) { const st = frame[m.id]; if (st && st.kind === 'log' && st.lines.length) return st.lines[st.lines.length - 1]; }
    return '';
  }, [metas, frame]);

  /**
   * NGỮ CẢNH cho CuongMini (lớp dùng chung `useNguCanhTrang`, 21/12/2026): thuật toán, bước, dòng code đang chạy,
   * dữ liệu tracer, console. Khung CuongMini đọc bản MỚI NHẤT lúc Gửi ⇒ hỏi "bước này" ở bất kỳ bước nào cũng đúng,
   * không còn phải nhét cả khối trạng thái vào ô nhập như bản 036bf04b1.
   */
  const nguCanhAlgo = useMemo<NguCanhTrang | null>(() => {
    if (frames.length === 0 && !algo) return null;
    const s = Math.min(step, lastStep);
    const duLieu: string[] = [];
    for (const m of metas) { const st = frame[m.id]; if (st) { const t = summarizeTracer(st); if (t) duLieu.push(`- ${t}`); } }
    if (codeTarget != null) duLieu.push(`- target = ${codeTarget}`);
    return {
      loai: 'thuat-toan',
      tieuDe: algo ? `Algorithm Visualizer · ${algo.name}` : 'Algorithm Visualizer · custom code',
      muc: ['Algorithms', algo?.category ?? '', algo?.name ?? ''].filter(Boolean),
      buoc: `Bước ${s}/${lastStep}${dirty ? ' (mã trong editor đã sửa sau lần chạy này)' : ''}`
        + (currentLine && currentLine > 0 ? ` — đang chạy dòng ${currentLine}: ${currentLineText}` : '')
        + (lastLog ? `\nConsole: ${lastLog}` : ''),
      noiDung: [
        algo ? `${algo.name} (${algo.category}) — ${algo.description}` : 'Mã tự viết (không thuộc mẫu nào).',
        'Trạng thái mô phỏng do trang tính ra khi chạy mã (không phải AI đoán):',
        ...duLieu,
      ].join('\n'),
      code: ranCode.trim() ? { ngonNgu: 'javascript', ma: ranCode, dongDangChay: currentLine && currentLine > 0 ? currentLine : undefined } : undefined,
    };
  }, [frames.length, algo, step, lastStep, metas, frame, codeTarget, dirty, currentLine, currentLineText, lastLog, ranCode]);
  useNguCanhTrang(nguCanhAlgo);

  /** "Ask about this step": mở CuongMini với câu điền sẵn — ngữ cảnh bước tự đi kèm (chip "📍 Đang xem"). */
  const askCuongMini = useCallback(() => {
    if (!hoiVeTrang(cauHoiVeBuoc('thuat-toan', laEn), pathname ?? '/algorithms', laEn)) router.push('/chat');
  }, [laEn, pathname, router]);

  const togglePlay = () => {
    if (step >= lastStep) { setStep(0); setPlaying(true); }
    else setPlaying((p) => !p);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-3 pt-20 pb-6 xl:pr-16 2xl:pr-20 lg:mt-16 lg:flex lg:h-[calc(100vh-4rem)] lg:flex-col lg:overflow-hidden lg:pb-2 lg:pt-3">
      {/* Panel CuongMini bên phải (≥1024px): `.app-main` tự chừa lề `--cm-ben` (globals.css); ở đây chỉ gọn cột khi `cm-ben-mo`. */}
      <div className="grid grid-cols-1 gap-4 transition-[margin] duration-200 lg:grid-cols-[200px_1fr_minmax(300px,0.9fr)] lg:[.cm-ben-mo_&]:grid-cols-[1fr_minmax(260px,0.85fr)] 2xl:[.cm-ben-mo_&]:grid-cols-[200px_1fr_minmax(300px,0.9fr)] lg:min-h-0 lg:flex-1 lg:overflow-hidden">
        {/* ── Left: algorithm tree (scrolls on its own) ────────── */}
        <aside className="rounded-xl border p-3 lg:min-h-0 lg:overflow-y-auto lg:[.cm-ben-mo_&]:hidden 2xl:[.cm-ben-mo_&]:block" style={{ borderColor: 'var(--border-color, rgba(127,127,127,0.2))' }}>
          <h2 className="mb-3 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Algorithms</h2>
          <div className="space-y-4">
            {CATEGORIES.map((cat) => (
              <div key={cat}>
                <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-secondary, #888)' }}>{cat}</div>
                <ul className="space-y-0.5">
                  {CATALOG.filter((a) => a.category === cat).map((a) => {
                    const active = a.id === algoId;
                    return (
                      <li key={a.id}>
                        <button
                          onClick={() => setAlgoId(a.id)}
                          className="flex w-full items-center gap-1 rounded-md px-2 py-1.5 text-left text-sm transition-colors"
                          style={{
                            background: active ? 'var(--accent-color, #6366f1)' : 'transparent',
                            color: active ? '#fff' : 'var(--text-primary)',
                          }}
                        >
                          <ChevronRight size={13} className="opacity-60" />
                          {a.name}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </aside>

        {/* ── Center: visualization + controls ─────────────────── */}
        <main className="flex flex-col rounded-xl border p-4 pb-0 lg:min-h-0 lg:overflow-y-auto" style={{ borderColor: 'var(--border-color, rgba(127,127,127,0.2))' }}>
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <h1 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{algo?.name}</h1>
              <p className="text-sm" style={{ color: 'var(--text-secondary, #888)' }}>{algo?.description}</p>
            </div>
            {running ? <Loader2 className="animate-spin" size={18} style={{ color: 'var(--accent-color)' }} /> : null}
          </div>

          {error ? (
            <div className="mb-3 flex items-start gap-2 rounded-lg border p-3 text-sm" style={{ borderColor: '#ef4444', color: '#ef4444' }}>
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span className="font-mono">{error}</span>
            </div>
          ) : null}

          {showCustomInput ? (
            <div className="mb-3 rounded-lg border p-2 text-sm" style={{ borderColor: inputError ? '#ef4444' : 'var(--border-color, rgba(127,127,127,0.2))' }}>
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="algo-input" className="text-xs font-medium" style={{ color: 'var(--text-secondary, #888)' }}>Custom input</label>
                <input
                  id="algo-input"
                  type="text"
                  inputMode="numeric"
                  value={customInput}
                  onChange={(e) => { setCustomInput(e.target.value); if (inputError) setInputError(null); }}
                  onKeyDown={(e) => { if (e.key === 'Enter') applyFromFields(); }}
                  placeholder="e.g. 5, 3, 8, 1, 9, 2"
                  aria-invalid={!!inputError}
                  aria-describedby="algo-input-help"
                  className="min-w-[160px] flex-1 rounded-md border bg-transparent px-2 py-1 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color,#6366f1)]"
                  style={{ borderColor: 'var(--border-color, rgba(127,127,127,0.3))', color: 'var(--text-primary)' }}
                />
                {codeTarget != null ? (
                  <>
                    <label htmlFor="algo-target" className="text-xs font-medium" style={{ color: 'var(--text-secondary, #888)' }}>Target</label>
                    <input
                      id="algo-target"
                      type="text"
                      inputMode="numeric"
                      value={targetInput}
                      onChange={(e) => { setTargetInput(e.target.value); if (inputError) setInputError(null); }}
                      onKeyDown={(e) => { if (e.key === 'Enter') applyFromFields(); }}
                      className="w-20 rounded-md border bg-transparent px-2 py-1 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color,#6366f1)]"
                      style={{ borderColor: 'var(--border-color, rgba(127,127,127,0.3))', color: 'var(--text-primary)' }}
                    />
                  </>
                ) : null}
                <button
                  onClick={applyFromFields}
                  className="rounded-md px-3 py-1 text-xs font-medium text-white"
                  style={{ background: 'var(--accent-color, #6366f1)' }}
                >
                  Apply
                </button>
                <button
                  onClick={randomize}
                  className="rounded-md border px-3 py-1 text-xs font-medium"
                  style={{ borderColor: 'var(--border-color, rgba(127,127,127,0.3))', color: 'var(--text-secondary, #888)' }}
                >
                  🎲 Random
                </button>
              </div>
              <p id="algo-input-help" role={inputError ? 'alert' : undefined} className="mt-1.5 text-xs" style={{ color: inputError ? '#ef4444' : 'var(--text-secondary, #888)' }}>
                {inputError
                  ?? `Whole numbers, up to ${MAX_VALUES} values. Indexes start at 0.${needsSorted ? ' This algorithm needs a sorted array, so Apply sorts your numbers ascending first.' : ''}`}
              </p>
            </div>
          ) : null}

          {maze ? (
            <MazeEditor
              grid={maze}
              start={mazeStart}
              goal={mazeGoal}
              onPaint={paintWall}
              onMoveStart={(r, c) => setMazeStart([r, c])}
              onMoveGoal={(r, c) => setMazeGoal([r, c])}
              onClear={clearWalls}
              onRun={runMaze}
              disabled={running}
            />
          ) : null}

          {/* tracer views */}
          <div className="space-y-4">
            {metas.map((m) => {
              const s = frame[m.id];
              if (!s) return null;
              if (s.kind === 'array1d') return <Array1DView key={m.id} state={s} />;
              if (s.kind === 'chart') return <ChartView key={m.id} state={s} />;
              if (s.kind === 'grid') return <GridView key={m.id} state={s} />;
              if (s.kind === 'graph') return <GraphView key={m.id} state={s} />;
              if (s.kind === 'array2d') return <Array2DView key={m.id} state={s} />;
              return <LogView key={m.id} state={s} />;
            })}
            {metas.length === 0 && !error && !running ? (
              <div className="py-12 text-center text-sm" style={{ color: 'var(--text-secondary, #888)' }}>Run the code to visualize.</div>
            ) : null}
          </div>

          {/* controls — dính đáy cột giữa: log dài không còn đẩy nút điều khiển xuống khỏi màn hình */}
          <div className="-mx-4 mt-auto space-y-2 border-t px-4 pb-3 pt-3 lg:sticky lg:bottom-0 lg:z-10" style={{ background: 'var(--bg-primary, #111)', borderColor: 'var(--border-color, rgba(127,127,127,0.2))' }}>
            {currentLineText || lastLog ? (
              <div className="space-y-0.5 text-xs" aria-live="polite">
                {currentLineText ? (
                  <div className="truncate font-mono" style={{ color: 'var(--text-primary)' }} title={currentLineText}>
                    <span style={{ color: 'var(--text-secondary, #888)' }}>Line {currentLine}: </span>{currentLineText}
                  </div>
                ) : null}
                {lastLog ? (
                  <div className="truncate" style={{ color: 'var(--text-secondary, #888)' }} title={lastLog}>Console: {lastLog}</div>
                ) : null}
              </div>
            ) : null}
            <input
              type="range"
              min={0}
              max={lastStep}
              value={Math.min(step, lastStep)}
              onChange={(e) => { setPlaying(false); setStep(Number(e.target.value)); }}
              className="w-full accent-[var(--accent-color,#6366f1)]"
              aria-label="Step"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <button onClick={() => { setPlaying(false); setStep(0); }} className="rounded-md p-2 hover:bg-black/5 dark:hover:bg-white/5" title="Reset" style={{ color: 'var(--text-primary)' }}><RotateCcw size={16} /></button>
                <button onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }} className="rounded-md p-2 hover:bg-black/5 dark:hover:bg-white/5" title="Step back" style={{ color: 'var(--text-primary)' }}><SkipBack size={16} /></button>
                <button onClick={togglePlay} className="rounded-md px-4 py-2 text-white" style={{ background: 'var(--accent-color, #6366f1)' }} title={playing ? 'Pause' : 'Play'}>
                  {playing ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <button onClick={() => { setPlaying(false); setStep((s) => Math.min(lastStep, s + 1)); }} className="rounded-md p-2 hover:bg-black/5 dark:hover:bg-white/5" title="Step forward" style={{ color: 'var(--text-primary)' }}><SkipForward size={16} /></button>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={askCuongMini}
                  disabled={frames.length === 0}
                  className="flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium disabled:opacity-40"
                  style={{ borderColor: 'var(--accent-color, #6366f1)', color: 'var(--accent-color, #6366f1)' }}
                  title="Open CuongMini with this algorithm, step, code line and data filled in — then type your question"
                >
                  <MessageCircle size={13} /> Ask about this step
                </button>
                <span className="text-xs tabular-nums" style={{ color: 'var(--text-secondary, #888)' }}>Step {Math.min(step, lastStep)} / {lastStep}</span>
                <div className="flex items-center gap-2" title="Playback speed — drag to slow down / speed up">
                  <Zap size={13} style={{ color: 'var(--text-secondary, #888)' }} />
                  <input
                    type="range"
                    min={0}
                    max={SPEEDS.length - 1}
                    step={1}
                    value={speedIdx}
                    onChange={(e) => setSpeedIdx(Number(e.target.value))}
                    className="w-24 accent-[var(--accent-color,#6366f1)] sm:w-32"
                    aria-label="Playback speed"
                  />
                  <span className="w-10 text-right text-xs font-semibold tabular-nums" style={{ color: 'var(--accent-color, #6366f1)' }}>{SPEEDS[speedIdx].label}</span>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* ── Right: code editor ───────────────────────────────── */}
        <aside className="flex flex-col rounded-xl border lg:min-h-0 lg:overflow-hidden" style={{ borderColor: 'var(--border-color, rgba(127,127,127,0.2))', minHeight: 420 }}>
          <div className="flex items-center justify-between border-b px-3 py-2" style={{ borderColor: 'var(--border-color, rgba(127,127,127,0.2))' }}>
            <span
              className="text-sm font-medium"
              style={{ color: 'var(--text-primary)' }}
              title="The visualizer executes JavaScript in a sandboxed Web Worker in your browser. Other languages (e.g. Java) are not executed here."
            >
              Code · JavaScript <span className="text-xs font-normal" style={{ color: 'var(--text-secondary, #888)' }}>(runs in your browser)</span>
            </span>
            <div className="flex items-center gap-1.5">
              {algo && code !== algo.code ? (
                <button
                  onClick={resetSample}
                  className="flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium"
                  style={{ borderColor: 'var(--border-color, rgba(127,127,127,0.3))', color: 'var(--text-secondary, #888)' }}
                  title="Restore the original sample code and input"
                  disabled={running}
                >
                  <Undo2 size={13} /> Sample
                </button>
              ) : null}
              <button
                onClick={share}
                className="flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium"
                style={{ borderColor: 'var(--border-color, rgba(127,127,127,0.3))', color: copied ? '#10b981' : 'var(--text-secondary, #888)' }}
                title="Copy a shareable link with this code"
              >
                {copied ? <Check size={13} /> : <Share2 size={13} />}
                {copied ? 'Copied' : 'Share'}
              </button>
              <button onClick={() => void build(code)} className="rounded-md px-3 py-1 text-xs font-medium text-white" style={{ background: 'var(--accent-color, #6366f1)' }} disabled={running}>
                {running ? 'Running…' : 'Run ▶'}
              </button>
            </div>
          </div>
          {dirty ? (
            <div className="border-b px-3 py-1.5 text-xs" role="status" style={{ borderColor: 'var(--border-color, rgba(127,127,127,0.2))', color: '#d97706' }}>
              Code edited — the visualization still shows the previous run. Press <strong>Run ▶</strong> to update it.
            </div>
          ) : null}
          <div className="flex-1 overflow-hidden rounded-b-xl">
            <CodeEditor value={code} onChange={setCode} highlightLine={dirty ? null : currentLine} />
          </div>
        </aside>
      </div>

      <p className="mx-auto mt-4 max-w-3xl text-center text-xs lg:mt-2 lg:shrink-0" style={{ color: 'var(--text-secondary, #888)' }}>
        Edit the code and press <strong>Run</strong>. Tracers: <code>Array1DTracer</code>, <code>ChartTracer</code>,{' '}
        <code>GraphTracer</code>, <code>Array2DTracer</code>, <code>GridTracer</code>, <code>LogTracer</code> — call{' '}
        <code>Tracer.delay()</code> to add an animation step, then <strong>Share</strong> to copy a link with your code.
        Runs safely in your browser.
      </p>
    </div>
  );
}
