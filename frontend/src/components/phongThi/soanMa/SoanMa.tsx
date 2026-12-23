'use client';

/** Soạn mã nhiều tệp ngay trong phòng thi, kiểu VS Code: gợi ý, Tab nhận gợi ý, đoạn mẫu, tự đóng ngoặc, báo lỗi, định dạng, tìm và thay. */
import { useCallback, useEffect, useRef, useState } from 'react';
import type * as Monaco from 'monaco-editor';
import { chu, Hop, type L } from '../dungChung';
import g from '../goc.module.css';
import { danhDauLoi, napMonaco, ngonNguTep, type Mo } from './napMonaco';
import s from './soanMa.module.css';

export interface TepMa { ten: string; ma: string }
export const TEN_TEP: Record<string, string> = { java: 'Main.java', c: 'main.c', cpp: 'main.cpp', csharp: 'Program.cs', python: 'main.py', javascript: 'index.js', typescript: 'index.ts', tsx: 'App.tsx', jsx: 'App.jsx', sql: 'answer.sql', bash: 'run.sh', yaml: 'answer.yml', dockerfile: 'Dockerfile', nginx: 'nginx.conf', prisma: 'schema.prisma', css: 'style.css', html: 'index.html' };

const PHIM: Array<[string, string, string]> = [
  ['Tab', 'nhận gợi ý, thụt lề', 'accept a suggestion, indent'], ['Ctrl Space', 'mở gợi ý', 'open suggestions'], ['Shift Alt F', 'định dạng mã', 'format the code'], ['Ctrl /', 'chú thích dòng', 'toggle comment'],
  ['Alt ↑ ↓', 'dời dòng', 'move the line'], ['Shift Alt ↓', 'nhân đôi dòng', 'copy the line down'], ['Ctrl D', 'chọn thêm chỗ giống', 'select the next match'], ['Ctrl F', 'tìm và thay', 'find and replace'], ['F1', 'mọi lệnh', 'all commands'], ['Ctrl M', 'Tab chuyển ra ngoài khung', 'let Tab leave the editor'],
];

export default function SoanMa({ tep, doi, ngon, L, cao = 460, nhan, motTep = false }: { tep: TepMa[]; doi: (t: TepMa[]) => void; ngon?: string | null; L: L; cao?: number; nhan: string; motTep?: boolean }) {
  const t = chu(L);
  const khung = useRef<HTMLDivElement>(null); const ed = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null); const mo = useRef<Mo | null>(null);
  const [tt, setTt] = useState<'tai' | 'san' | 'loi'>('tai'); const [i, setI] = useState(0); const [loi, setLoi] = useState(0);
  const [hop, setHop] = useState<null | 'moi' | 'ten' | 'phim'>(null); const [ten, setTen] = useState('');
  const mau = useRef(new Map<string, Monaco.editor.ITextModel>()); const goc = useRef(`pt${Math.random().toString(36).slice(2, 8)}`);
  const vt = Math.min(i, tep.length - 1); const hien = tep[vt];
  const ref = useRef({ tep, doi, vt, L }); ref.current = { tep, doi, vt, L };

  /** Mỗi tệp một mô hình để giữ lịch sử hoàn tác khi đổi qua lại. */
  const moHinh = useCallback((x: TepMa) => {
    const m = mo.current!; const co = mau.current.get(x.ten); if (co) return co;
    const md = m.editor.createModel(x.ma, ngonNguTep(x.ten, ngon), m.Uri.parse(`file:///${goc.current}/${x.ten.split('/').map(encodeURIComponent).join('/')}`));
    let h: ReturnType<typeof setTimeout>;
    md.onDidChangeContent(() => {
      const { tep: ds, doi: d } = ref.current; const ma = md.getValue();
      if (ds.some((y) => y.ten === x.ten && y.ma !== ma)) d(ds.map((y) => (y.ten === x.ten ? { ...y, ma } : y)));
      clearTimeout(h); h = setTimeout(() => { if (!md.isDisposed()) danhDauLoi(m, md, ref.current.L); }, 500);
    });
    danhDauLoi(m, md, ref.current.L);
    mau.current.set(x.ten, md); return md;
  }, [ngon]);

  useEffect(() => {
    let song = true; const don: Array<() => void> = []; const kho = mau.current;
    napMonaco().then((m) => {
      if (!song || !khung.current) return;
      mo.current = m;
      const toi = () => document.documentElement.classList.contains('theme-dark');
      const e = m.editor.create(khung.current, {
        model: null, theme: toi() ? 'pt-toi' : 'pt-sang', automaticLayout: true, minimap: { enabled: false }, fontSize: 14.5, lineHeight: 23, tabSize: ngon === 'java' || ngon === 'c' || ngon === 'python' ? 4 : 2, insertSpaces: true,
        fontFamily: "'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace", scrollBeyondLastLine: false, padding: { top: 12, bottom: 12 }, bracketPairColorization: { enabled: true }, autoClosingBrackets: 'always', autoClosingQuotes: 'languageDefined', autoIndent: 'full',
        quickSuggestions: { other: true, comments: false, strings: false }, tabCompletion: 'on', acceptSuggestionOnEnter: 'smart', suggestSelection: 'first', snippetSuggestions: 'top', formatOnPaste: true, wordWrap: window.innerWidth < 700 ? 'on' : 'off', fixedOverflowWidgets: true, scrollbar: { alwaysConsumeMouseWheel: false }, ariaLabel: nhan,
      });
      ed.current = e; e.setModel(moHinh(ref.current.tep[ref.current.vt])); setTt('san');
      const a = m.editor.onDidChangeMarkers(() => { const md = e.getModel(); if (md) setLoi(m.editor.getModelMarkers({ resource: md.uri }).filter((x) => x.severity === m.MarkerSeverity.Error).length); });
      const q = new MutationObserver(() => m.editor.setTheme(toi() ? 'pt-toi' : 'pt-sang')); q.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      don.push(() => { a.dispose(); q.disconnect(); e.dispose(); kho.forEach((x) => x.dispose()); kho.clear(); });
    }).catch((x) => { console.warn('[phong-thi] chưa nạp được trình soạn mã, dùng ô gõ thường', x); if (song) setTt('loi'); });
    return () => { song = false; don.forEach((f) => f()); ed.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (tt === 'san' && hien && ed.current) { ed.current.setModel(moHinh(hien)); } }, [tt, vt, hien?.ten]); // eslint-disable-line react-hooks/exhaustive-deps

  const dongY = () => {
    const x = ten.trim().replace(/^\/+/, '');
    if (!x || x.includes('..') || tep.some((y, k) => y.ten === x && !(hop === 'ten' && k === vt))) return;
    if (hop === 'moi') { doi([...tep, { ten: x, ma: '' }]); setI(tep.length); }
    else { const md = mau.current.get(hien.ten); mau.current.delete(hien.ten); doi(tep.map((y, k) => (k === vt ? { ...y, ten: x } : y))); setTimeout(() => md?.dispose(), 0); }
    setHop(null);
  };
  return (
    <div className={s.may}>
      <div className={s.tren}>
        <div className={s.the} role="tablist" aria-label={t('Các tệp', 'Files')}>
          {tep.map((x, k) => <button key={x.ten} type="button" role="tab" aria-selected={k === vt} onClick={() => setI(k)}>{x.ten}</button>)}
          {!motTep && <button type="button" onClick={() => { setTen(''); setHop('moi'); }} aria-label={t('Thêm tệp', 'New file')}>+</button>}
        </div>
        <div className={s.nut}>
          {!motTep && <button type="button" onClick={() => { setTen(hien.ten); setHop('ten'); }}>{t('Đổi tên', 'Rename')}</button>}
          {!motTep && tep.length > 1 && <button type="button" onClick={() => { if (window.confirm(t(`Xoá tệp ${hien.ten}?`, `Delete ${hien.ten}?`))) { mau.current.get(hien.ten)?.dispose(); mau.current.delete(hien.ten); doi(tep.filter((_, k) => k !== vt)); setI(Math.max(0, vt - 1)); } }}>{t('Xoá', 'Delete')}</button>}
          <button type="button" disabled={tt !== 'san'} onClick={() => void ed.current?.getAction('editor.action.formatDocument')?.run()}>{t('Định dạng', 'Format')}</button>
          <button type="button" onClick={() => setHop('phim')}>{t('Phím tắt', 'Shortcuts')}</button>
        </div>
      </div>
      {tt === 'loi' ? <textarea className={s.tho} style={{ height: cao }} spellCheck={false} aria-label={nhan} value={hien.ma} onChange={(e) => doi(tep.map((y, k) => (k === vt ? { ...y, ma: e.target.value } : y)))} />
        : <div ref={khung} className={s.khung} style={{ height: cao }} data-tai={tt === 'tai' ? t('Đang mở trình soạn mã', 'Opening the editor') : undefined} />}
      <p className={s.cuoi} role="status" data-loi={loi > 0}>{tt === 'loi' ? t('Trình soạn mã chưa tải được, bạn vẫn gõ được ở ô này.', 'The editor did not load. You can still type here.') : loi ? t(`${loi} lỗi cú pháp, chỗ gạch đỏ`, `${loi} syntax ${loi === 1 ? 'error' : 'errors'}, underlined in red`) : t('Không thấy lỗi cú pháp', 'No syntax errors')}</p>
      {hop && hop !== 'phim' && (
        <Hop nhan={t('Tên tệp', 'File name')} dong={() => setHop(null)} nhanDong={t('Đóng', 'Close')}>
          <h2>{hop === 'moi' ? t('Thêm tệp', 'New file') : t('Đổi tên tệp', 'Rename file')}</h2>
          <input data-dau className={s.o} value={ten} onChange={(e) => setTen(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') dongY(); }} aria-label={t('Tên tệp', 'File name')} placeholder={TEN_TEP[ngon ?? ''] ?? 'main.txt'} autoCapitalize="none" spellCheck={false} />
          <p className={g.mo}>{t('Đặt trong thư mục bằng dấu /, vd model/Student.java', 'Use / for folders, e.g. model/Student.java')}</p>
          <div className={g.nut}><button type="button" className={g.phu} onClick={() => setHop(null)}>{t('Để sau', 'Cancel')}</button><button type="button" className={g.chinh} onClick={dongY}>{t('Lưu', 'Save')}</button></div>
        </Hop>
      )}
      {hop === 'phim' && (
        <Hop nhan={t('Phím tắt', 'Shortcuts')} dong={() => setHop(null)} nhanDong={t('Đóng', 'Close')}>
          <h2>{t('Phím tắt, giống VS Code', 'Shortcuts, same as VS Code')}</h2>
          <dl className={s.phim}>{PHIM.map(([k, a, b]) => <div key={k}><dt>{k}</dt><dd>{t(a, b)}</dd></div>)}</dl>
          <p className={g.mo}>{t('Trên Mac, Ctrl là phím Command, trừ Ctrl Space và Ctrl M.', 'On a Mac, Ctrl means Command, except Ctrl Space and Ctrl M.')}</p>
          <button type="button" className={g.chinh} data-dau onClick={() => setHop(null)}>{t('Đóng', 'Close')}</button>
        </Hop>
      )}
    </div>
  );
}
