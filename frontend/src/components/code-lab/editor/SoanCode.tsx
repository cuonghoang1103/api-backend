'use client';

/**
 * Ô soạn code của Code Lab (21/12/2026, mục 65 + "BỔ SUNG 65").
 *
 * Cùng kỹ thuật với components/exp-hub/CodeEditor (textarea trong suốt đè lên lớp tô màu highlight.js — không thêm thư
 * viện, không đổi kích thước gói), thêm các thao tác soạn của một IDE gọn: tự đóng ngoặc/nháy/thẻ JSX, Enter giữ thụt lề,
 * Tab/Shift+Tab thụt nhiều dòng, Ctrl/⌘+/ chú thích, Alt+↑/↓ dời dòng, Shift+Alt+↓ nhân đôi dòng, và gợi ý (từ khoá, API
 * hay dùng, thành viên sau dấu chấm, đoạn mẫu, tên trong tệp). Lõi thuần ở soanLogic.ts / goiY.ts (có test).
 *
 * Bàn phím & trợ năng:
 *  - Ctrl/⌘+Enter (Chạy thử) và Ctrl/⌘+Shift+Enter (Nộp) KHÔNG bị bắt — nổi lên khung cha như trước.
 *  - Tab bị bắt để thụt lề ⇒ lối ra bằng bàn phím: nhấn Esc rồi Tab (như CodeMirror/VS Code "Tab moves focus").
 *  - Đang gõ bộ gõ tiếng Việt (IME, `isComposing`) ⇒ không can thiệp phím nào.
 *  - Danh sách gợi ý là listbox, ô soạn trỏ tới bằng aria-activedescendant; ↑/↓ chọn, Enter/Tab nhận, Esc đóng.
 *  - Hai công tắc (Workspace, nhớ theo máy): "Tự đóng ngoặc" và "Gợi ý khi gõ". Ctrl+Space / Ctrl+I luôn gọi được gợi ý
 *    (macOS hay dùng Ctrl+Space để đổi bộ gõ ⇒ có Ctrl+I thay).
 * Gợi ý chỉ là từ vựng chung của ngôn ngữ — không chứa gì của lời giải.
 */
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import hljs from '@/components/exp-hub/hljsCore';
import {
  apSua, batTatChuThich, doiDong, goKyTu, hoNgon, nhanDoiDong, thutLe, xoaLui, xuongDong, type Sua, type Vao,
} from './soanLogic';
import { layGoiY, moRongDoanMau, type KetQuaGoiY, type LoaiGoiY } from './goiY';
import { useDich } from '@/lib/useDich';
import { dich } from '@/lib/dich';

export interface TuyChonSoan {
  /** Tự đóng ngoặc/nháy/thẻ JSX + Backspace xoá cặp. */
  dongCap: boolean;
  /** Tự hiện gợi ý khi gõ (Ctrl+Space / Ctrl+I vẫn gọi được khi tắt). */
  goiY: boolean;
}
export const TUY_CHON_MAC_DINH: TuyChonSoan = { dongCap: true, goiY: true };
const KHOA = 'codelab.troGo';

/** Công tắc trợ giúp gõ, nhớ theo máy (localStorage). */
export function useTuyChonSoan(): [TuyChonSoan, (t: TuyChonSoan) => void] {
  const [t, setT] = useState<TuyChonSoan>(TUY_CHON_MAC_DINH);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KHOA);
      if (raw) setT({ ...TUY_CHON_MAC_DINH, ...(JSON.parse(raw) as Partial<TuyChonSoan>) });
    } catch { /* storage bị chặn — giữ mặc định */ }
  }, []);
  const dat = useCallback((moi: TuyChonSoan) => {
    setT(moi);
    try { window.localStorage.setItem(KHOA, JSON.stringify(moi)); } catch { /* ignore */ }
  }, []);
  return [t, dat];
}

const HLJS_ALIASES: Record<string, string> = {
  js: 'javascript', jsx: 'javascript', mjs: 'javascript', ts: 'typescript', tsx: 'typescript', py: 'python', sh: 'bash',
  shell: 'bash', 'c++': 'cpp', cs: 'csharp', golang: 'go', rs: 'rust', kt: 'kotlin', md: 'markdown', html: 'xml',
  text: 'plaintext', plaintext: 'plaintext',
};
const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function toMau(code: string, language: string): string {
  const lang = HLJS_ALIASES[language?.toLowerCase()] ?? language?.toLowerCase();
  try {
    if (lang && lang !== 'plaintext' && hljs.getLanguage(lang)) return hljs.highlight(code, { language: lang, ignoreIllegals: true }).value;
  } catch { /* chữ thường */ }
  return escapeHtml(code);
}

const PAD_Y = 12;
const PAD_X = 14;
const CO_CHU = 13;
const DONG_CAO = CO_CHU * 1.6;
const layerStyle: React.CSSProperties = {
  margin: 0,
  padding: `${PAD_Y}px ${PAD_X}px`,
  fontFamily: 'var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)',
  fontSize: `${CO_CHU}px`,
  lineHeight: '1.6',
  letterSpacing: 'normal',
  tabSize: 2,
  whiteSpace: 'pre',
  wordWrap: 'normal',
  wordBreak: 'normal',
  overflowWrap: 'normal',
  border: 0,
  boxSizing: 'border-box',
};

const NHAN_LOAI: Record<LoaiGoiY, string> = { get 'tu-khoa'() { return dich('từ khoá', 'keyword'); }, get ham() { return dich('hàm', 'function'); }, get 'thanh-vien'() { return dich('thành viên', 'member'); }, get 'doan-mau'() { return dich('đoạn mẫu', 'snippet'); }, get 'trong-tep'() { return dich('trong tệp', 'in this file'); } };
const KY_TU_ID = /^[\p{L}\p{N}_$]$/u;

interface Props {
  value: string;
  onChange: (code: string) => void;
  language: string;
  /** Tên tệp — quyết định họ ngôn ngữ (App.js có JSX ⇒ tự đóng thẻ). */
  tenTep?: string;
  height?: number;
  placeholder?: string;
  tuyChon?: TuyChonSoan;
  /** Nhãn cho trình đọc màn hình. */
  ariaLabel?: string;
}

export function SoanCode({ value, onChange, language, tenTep = '', height = 200, placeholder, tuyChon = TUY_CHON_MAC_DINH, ariaLabel }: Props) {
  const tr = useDich();
  const taRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const khungRef = useRef<HTMLDivElement>(null);
  const thoatTabRef = useRef(false);
  const phimCuoiRef = useRef<string>('');
  const cwRef = useRef(0);
  const [goiY, setGoiY] = useState<(KetQuaGoiY & { x: number; y: number; tren: boolean }) | null>(null);
  const [chon, setChon] = useState(0);
  const id = useId();
  const lbId = `${id}-goiy`;
  const huongDanId = `${id}-hd`;

  const ho = useMemo(() => hoNgon(tenTep, language, value), [tenTep, language, value]);

  const syncScroll = useCallback(() => {
    const ta = taRef.current, pre = preRef.current;
    if (ta && pre) { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; }
  }, []);

  /** Áp một phép sửa, giữ được hoàn tác của trình duyệt (execCommand). */
  const ap = useCallback((sua: Sua | null) => {
    const ta = taRef.current;
    if (!ta || !sua) return;
    // sửa do mã chèn (ngoặc, đoạn mẫu…) không được bật lại danh sách gợi ý ở onInput
    phimCuoiRef.current = '';
    if (sua.chen === '' && sua.tu === sua.den) { ta.setSelectionRange(sua.chonDau, sua.chonCuoi); return; }
    const truoc = ta.value;
    const mongDoi = apSua(truoc, sua);
    ta.focus();
    ta.setSelectionRange(sua.tu, sua.den);
    let ok = false;
    try { ok = sua.chen ? document.execCommand('insertText', false, sua.chen) : document.execCommand('delete', false); } catch { ok = false; }
    if (!ok || ta.value !== mongDoi) {
      // trình duyệt không hỗ trợ / làm khác ⇒ đặt thẳng (mất một bước hoàn tác, không mất chữ)
      ta.value = mongDoi;
      onChange(mongDoi);
    }
    ta.setSelectionRange(sua.chonDau, sua.chonCuoi);
    syncScroll();
  }, [onChange, syncScroll]);

  const doRongKyTu = useCallback(() => {
    if (cwRef.current) return cwRef.current;
    const ta = taRef.current;
    try {
      const ctx = document.createElement('canvas').getContext('2d');
      if (ctx && ta) { ctx.font = getComputedStyle(ta).font; cwRef.current = ctx.measureText('0'.repeat(40)).width / 40; }
    } catch { /* ignore */ }
    return cwRef.current || CO_CHU * 0.6;
  }, []);

  const capNhatGoiY = useCallback((tuGoi: boolean) => {
    const ta = taRef.current;
    if (!ta || ta.selectionStart !== ta.selectionEnd) { setGoiY(null); return; }
    const pos = ta.selectionStart;
    const g = layGoiY(ta.value, pos, ho, tuGoi);
    if (!g) { setGoiY(null); return; }
    const dong = ta.value.slice(0, pos).split('\n');
    let cot = 0;
    for (const c of dong[dong.length - 1]) cot = c === '\t' ? cot + 2 - (cot % 2) : cot + 1;
    const rong = khungRef.current?.clientWidth ?? 600;
    const x = Math.max(4, Math.min(rong - 284, PAD_X + cot * doRongKyTu() - ta.scrollLeft));
    const yDuoi = PAD_Y + dong.length * DONG_CAO - ta.scrollTop;
    const caoDs = Math.min(g.muc.length, 8) * 28 + 8;
    const tren = yDuoi + caoDs > height && yDuoi - DONG_CAO - caoDs > 0;
    setGoiY({ ...g, x, y: tren ? yDuoi - DONG_CAO - caoDs : yDuoi, tren });
    setChon(0);
  }, [ho, height, doRongKyTu]);

  const nhanGoiY = useCallback((i: number) => {
    const ta = taRef.current;
    if (!ta || !goiY) return;
    const m = goiY.muc[i];
    if (!m) return;
    const pos = ta.selectionStart;
    const dd = ta.value.lastIndexOf('\n', goiY.tu - 1) + 1;
    const thut = /^[ \t]*/.exec(ta.value.slice(dd, goiY.tu))![0];
    const { chen, conTro } = moRongDoanMau(m.chen, thut);
    setGoiY(null);
    ap({ tu: goiY.tu, den: pos, chen, chonDau: goiY.tu + conTro, chonCuoi: goiY.tu + conTro });
  }, [goiY, ap]);

  const onKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const ta = e.currentTarget;
    // bộ gõ tiếng Việt / IME đang ghép chữ ⇒ không đụng tới
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    const mod = e.metaKey || e.ctrlKey;
    phimCuoiRef.current = e.key;

    if (goiY) {
      if (e.key === 'ArrowDown' && !mod && !e.altKey) { e.preventDefault(); setChon((c) => (c + 1) % goiY.muc.length); return; }
      if (e.key === 'ArrowUp' && !mod && !e.altKey) { e.preventDefault(); setChon((c) => (c - 1 + goiY.muc.length) % goiY.muc.length); return; }
      if ((e.key === 'Enter' && !mod && !e.shiftKey && !e.altKey) || (e.key === 'Tab' && !e.shiftKey && !mod)) { e.preventDefault(); nhanGoiY(chon); return; }
      if (e.key === 'Escape') { e.preventDefault(); setGoiY(null); return; }
    }
    if (mod && e.key === 'Enter') return; // Chạy thử / Nộp — khung cha xử lý

    if (e.key === 'Escape') { thoatTabRef.current = true; return; }
    if (e.key === 'Tab' && !mod && !e.altKey) {
      if (thoatTabRef.current) { thoatTabRef.current = false; return; } // Esc rồi Tab ⇒ rời ô soạn
      e.preventDefault();
      const v: Vao = { text: ta.value, s: ta.selectionStart, e: ta.selectionEnd, ho };
      ap(thutLe(v, e.shiftKey));
      return;
    }
    thoatTabRef.current = false;

    const v: Vao = { text: ta.value, s: ta.selectionStart, e: ta.selectionEnd, ho };
    if (e.ctrlKey && !e.metaKey && !e.altKey && (e.key === ' ' || e.code === 'Space' || e.key.toLowerCase() === 'i')) {
      e.preventDefault(); capNhatGoiY(true); return;
    }
    if (mod && !e.altKey && (e.key === '/' || e.code === 'Slash')) { e.preventDefault(); ap(batTatChuThich(v)); return; }
    if (e.altKey && !mod && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      const sua = e.shiftKey ? (e.key === 'ArrowDown' ? nhanDoiDong(v) : null) : doiDong(v, e.key === 'ArrowUp');
      if (sua) { e.preventDefault(); ap(sua); }
      return;
    }
    if (e.key === 'Enter' && !mod && !e.altKey && !e.shiftKey) { e.preventDefault(); ap(xuongDong(v)); return; }
    if (!tuyChon.dongCap) return;
    if (e.key === 'Backspace' && !mod && !e.altKey) {
      const sua = xoaLui(v);
      if (sua) { e.preventDefault(); ap(sua); }
      return;
    }
    if (e.key.length === 1 && !mod && !e.altKey) {
      const sua = goKyTu(v, e.key);
      if (sua) { e.preventDefault(); ap(sua); }
    }
  }, [goiY, chon, nhanGoiY, ho, ap, capNhatGoiY, tuyChon.dongCap]);

  const onInput = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
    const k = phimCuoiRef.current;
    // gõ chữ / dấu chấm ⇒ cập nhật gợi ý; xoá khi đang mở ⇒ lọc lại; còn lại ⇒ đóng
    if (tuyChon.goiY && (KY_TU_ID.test(k) || k === '.')) requestAnimationFrame(() => capNhatGoiY(false));
    else if (goiY && k === 'Backspace') requestAnimationFrame(() => capNhatGoiY(false));
    else if (goiY) setGoiY(null);
  }, [onChange, tuyChon.goiY, goiY, capNhatGoiY]);

  // đổi tệp / mất focus ⇒ đóng danh sách
  useEffect(() => { setGoiY(null); }, [tenTep]);

  const html = toMau(value, language) + '\n';
  const dangChon = goiY ? `${lbId}-${chon}` : undefined;

  return (
    <div
      ref={khungRef}
      className="exphub-code-editor relative overflow-hidden rounded border border-white/10 bg-[#1e1e1e]"
      style={{ height }}
    >
      <pre
        ref={preRef}
        aria-hidden
        className="hljs pointer-events-none absolute inset-0 overflow-hidden text-slate-200"
        style={layerStyle}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <textarea
        ref={taRef}
        value={value}
        onChange={onInput}
        onScroll={() => { syncScroll(); if (goiY) setGoiY(null); }}
        onKeyDown={onKeyDown}
        onBlur={() => setGoiY(null)}
        onMouseDown={() => { thoatTabRef.current = false; if (goiY) setGoiY(null); }}
        placeholder={placeholder}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        aria-label={ariaLabel ?? (tenTep ? tr(`Soạn ${tenTep}`, `Edit ${tenTep}`) : tr('Ô soạn code', 'Code editor'))}
        aria-describedby={huongDanId}
        aria-autocomplete="list"
        aria-expanded={goiY ? 'true' : 'false'}
        aria-controls={goiY ? lbId : undefined}
        aria-activedescendant={dangChon}
        className="absolute inset-0 h-full w-full resize-none overflow-auto bg-transparent text-transparent caret-white placeholder:text-slate-600 focus:outline-none"
        style={{ ...layerStyle, color: 'transparent', WebkitTextFillColor: 'transparent' }}
      />
      <span id={huongDanId} className="sr-only">
        {tr('Tab thụt lề; nhấn Esc rồi Tab để rời ô soạn. Ctrl+Space hoặc Ctrl+I mở gợi ý. Ctrl hoặc Command + Enter để chạy thử.', 'Tab indents; press Esc then Tab to leave the editor. Ctrl+Space or Ctrl+I opens suggestions. Ctrl or Command + Enter runs the tests.')}
      </span>
      {goiY && (
        <ul
          id={lbId}
          role="listbox"
          aria-label={tr('Gợi ý', 'Suggestions')}
          className="absolute z-20 max-h-[232px] w-[280px] overflow-y-auto rounded-md border py-1 text-[12px] shadow-lg"
          style={{ left: goiY.x, top: goiY.y, background: '#252526', borderColor: '#454545', color: '#d4d4d4', fontFamily: layerStyle.fontFamily }}
        >
          {goiY.muc.map((m, i) => (
            <li
              key={`${m.loai}:${m.nhan}`}
              id={`${lbId}-${i}`}
              role="option"
              aria-selected={i === chon}
              onMouseDown={(ev) => { ev.preventDefault(); nhanGoiY(i); }}
              onMouseEnter={() => setChon(i)}
              className="flex cursor-pointer items-center gap-2 px-2 py-[5px]"
              style={i === chon ? { background: '#04395e', color: '#fff' } : undefined}
            >
              <span className="min-w-0 flex-1 truncate">
                <b style={{ color: i === chon ? '#fff' : '#9cdcfe' }}>{m.nhan.slice(0, goiY.tienTo.length)}</b>{m.nhan.slice(goiY.tienTo.length)}
              </span>
              <span className="shrink-0 text-[11px] opacity-70">{m.chiTiet ?? NHAN_LOAI[m.loai]}</span>
            </li>
          ))}
        </ul>
      )}
      {goiY && <span className="sr-only" aria-live="polite">{goiY.muc.length} {tr('gợi ý', 'suggestions')}</span>}
    </div>
  );
}

/** Bảng phím tắt + hai công tắc — đặt cạnh tên tệp trong Workspace. Dùng <details> nên mở/đóng được bằng bàn phím. */
export function ThanhSoan({ tuyChon, onDoi }: { tuyChon: TuyChonSoan; onDoi: (t: TuyChonSoan) => void }) {
  const tr = useDich();
  const PHIM: Array<[string, string]> = [
    ['Ctrl/⌘ + Enter', tr('Chạy thử (kiểm mẫu)', 'Run tests (samples)')],
    ['Ctrl/⌘ + Shift + Enter', tr('Nộp (toàn bộ kiểm)', 'Submit (every test)')],
    ['Ctrl + Space · Ctrl + I', tr('Mở gợi ý', 'Open suggestions')],
    ['↑ ↓ · Enter / Tab · Esc', tr('Chọn · nhận · đóng gợi ý', 'Choose · accept · close suggestions')],
    ['Tab · Shift + Tab', tr('Thụt / lùi lề (cả nhiều dòng)', 'Indent / outdent (several lines too)')],
    ['Ctrl/⌘ + /', tr('Bật/tắt chú thích dòng', 'Toggle line comment')],
    ['Alt + ↑ / ↓', tr('Dời dòng lên / xuống', 'Move line up / down')],
    ['Shift + Alt + ↓', tr('Nhân đôi dòng', 'Duplicate line')],
    ['Ctrl/⌘ + Z · Shift + Z', tr('Hoàn tác · làm lại', 'Undo · redo')],
    [tr('Esc rồi Tab', 'Esc then Tab'), tr('Rời ô soạn bằng bàn phím', 'Leave the editor with the keyboard')],
  ];
  return (
    <details className="relative shrink-0 text-[11px]">
      <summary className="cursor-pointer select-none rounded px-1.5 py-0.5" style={{ color: 'var(--text-secondary)' }} title={tr('Phím tắt và trợ giúp gõ', 'Keyboard shortcuts and typing help')}>
        {tr('⌨ Phím tắt', '⌨ Shortcuts')}
      </summary>
      <div
        className="absolute right-0 z-30 mt-1 w-[300px] rounded-lg border p-3 shadow-lg"
        style={{ background: 'var(--bg-card, #fff)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
      >
        <table className="w-full text-[11px]">
          <tbody>
            {PHIM.map(([k, m]) => (
              <tr key={k}>
                <td className="whitespace-nowrap py-0.5 pr-2 font-mono" style={{ color: 'var(--text-secondary)' }}>{k}</td>
                <td className="py-0.5">{m}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-2 space-y-1 border-t pt-2" style={{ borderColor: 'var(--border-color)' }}>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={tuyChon.dongCap} onChange={(e) => onDoi({ ...tuyChon, dongCap: e.target.checked })} />
            {tr('Tự đóng ngoặc, nháy, thẻ JSX', 'Auto-close brackets, quotes and JSX tags')}
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={tuyChon.goiY} onChange={(e) => onDoi({ ...tuyChon, goiY: e.target.checked })} />
            {tr('Tự hiện gợi ý khi gõ', 'Show suggestions while typing')}
          </label>
          <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            {tr('Gợi ý là từ khoá/API chung của ngôn ngữ và tên có trong tệp — không phải trình phân tích kiểu, không chứa lời giải.', "Suggestions are the language's common keywords and APIs plus names in this file. There is no type checking, and they never contain the solution.")}
          </p>
        </div>
      </div>
    </details>
  );
}
