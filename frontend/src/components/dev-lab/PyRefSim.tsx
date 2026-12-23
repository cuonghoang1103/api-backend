'use client';
/** Python: tên trỏ tới đối tượng. Bên phải vẽ bộ nhớ sau từng dòng, mũi tên từ tên tới list, list trong list cũng là mũi tên. */
import { useMemo, useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { css as s, cx, Frame, Seg, tx, usePlayer } from '../os-lab/ui';
import { Chan, chon, d, Ma, PhimTat, type Lang } from './chung';
import { BAI_PY, chayPy, inGia, type AnhP, type Gia } from './engine/pyref';

const HANG = 58; const TEN_W = 74; const X_NGOAI = 142; const X_TRONG = 258; const CAO = 26;
const chuO = (g: Gia) => (typeof g === 'string' ? `'${g}'` : typeof g === 'number' ? String(g) : '');
const rongO = (g: Gia) => (typeof g === 'object' ? 26 : Math.max(26, chuO(g).length * 7.8 + 12));
const laRef = (g: Gia): g is { r: number } => typeof g === 'object';

/** Chỗ đứng của từng list, tính một lần từ ảnh cuối để không cái nào nhảy khi sang bước. */
function xep(cuoi: AnhP) {
  const cha = new Map<number, number[]>(); for (const v of cuoi.vat) for (const g of v.o) if (laRef(g)) cha.set(g.r, [...(cha.get(g.r) ?? []), v.so]);
  const cho = new Map<number, { x: number; y: number }>(); let hang = 0;
  for (const v of cuoi.vat) if (!cha.has(v.so)) cho.set(v.so, { x: X_NGOAI, y: 30 + HANG * hang++ });
  for (const v of cuoi.vat) if (cha.has(v.so)) { const y = cha.get(v.so)!.map((c) => cho.get(c)!.y); cho.set(v.so, { x: X_TRONG, y: y.reduce((a, b) => a + b, 0) / y.length }); }
  return { cho, hang };
}
function SoDo({ a, cho, cao, lang }: { a: AnhP; cho: Map<number, { x: number; y: number }>; cao: number; lang: Lang }) {
  const vat = new Map(a.vat.map((v) => [v.so, v.o])); const toi = new Set<number>(); const di = (g: Gia) => { if (laRef(g) && !toi.has(g.r)) { toi.add(g.r); vat.get(g.r)!.forEach(di); } }; a.khung.forEach((k) => k.bien.forEach(([, g]) => di(g)));
  const ten: { t: string; g: Gia; y: number; k: number }[] = []; let hang = 0; a.khung.forEach((k, i) => k.bien.forEach(([t, g]) => ten.push({ t, g, y: 30 + HANG * hang++, k: i })));
  const mui = (x1: number, y1: number, x2: number, y2: number, bat: boolean, key: string) => <g key={key} className={bat ? d.muiBat : d.mui}><path d={`M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2 - 7},${y2}`} /><polygon points={`${x2},${y2} ${x2 - 8},${y2 - 4.5} ${x2 - 8},${y2 + 4.5}`} /></g>;
  const mo = a.khung.flatMap((k) => k.bien.map(([t, g]) => `${t} → ${laRef(g) ? `#${g.r} ` : ''}${inGia(g, (n) => vat.get(n)!)}`)).join('; ');
  return (
    <svg className={d.pySvg} viewBox={`0 0 360 ${cao}`} role="img" aria-label={mo || tx(lang, 'memory is empty', 'bộ nhớ trống')}>
      {ten.map((x) => { const bat = a.bat.includes(x.t) && (x.k === a.khung.length - 1 || !a.khung.at(-1)!.bien.some(([n]) => n === x.t)); const c = laRef(x.g) ? cho.get(x.g.r)! : null; return (
        <g key={`${x.k}${x.t}`}>
          {c && mui(8 + TEN_W, x.y + CAO / 2, c.x, c.y + CAO / 2, bat, 'm')}
          {x.k > 0 && <text x={8} y={x.y - 7} className={d.pyPhu}>{tx(lang, `inside ${a.khung[x.k].ten}()`, `trong ${a.khung[x.k].ten}()`)}</text>}
          <rect x={8} y={x.y} width={TEN_W} height={CAO} rx={13} className={cx(d.pyTen, bat && d.pyBat)} /><text x={8 + TEN_W / 2} y={x.y + 17.5} className={d.pyChu} textAnchor="middle">{x.t}</text>
        </g>); })}
      {a.vat.map((v) => { const c = cho.get(v.so)!; const bat = a.bat.includes(`#${v.so}`); const con = toi.has(v.so); let x = c.x; const rong = Math.max(26, v.o.reduce<number>((t, g) => t + rongO(g), 0)); return (
        <g key={v.so} className={con ? undefined : d.pyMo}>
          <text x={c.x} y={c.y - 6} className={d.pyPhu}>#{v.so}{con ? ' list' : ` ${tx(lang, '· no name points here', '· không tên nào trỏ tới')}`}</text>
          <rect x={c.x} y={c.y} width={rong} height={CAO} rx={5} className={cx(d.pyList, bat && d.pyBat, !con && d.pyBo)} />
          {v.o.map((g, i) => { const x0 = x; x += rongO(g); return <g key={i}>{i > 0 && <line x1={x0} y1={c.y} x2={x0} y2={c.y + CAO} className={d.pyVach} />}{laRef(g) ? <circle cx={x0 + 13} cy={c.y + CAO / 2} r={3.5} className={d.pyCham} /> : <text x={x0 + rongO(g) / 2} y={c.y + 17.5} className={d.pyChu} textAnchor="middle">{chuO(g)}</text>}</g>; })}
          {v.o.map((g, i) => { if (!laRef(g)) return null; const e = cho.get(g.r)!; const x0 = c.x + v.o.slice(0, i).reduce<number>((t, z) => t + rongO(z), 0) + 13; return mui(x0 + 5, c.y + CAO / 2, e.x, e.y + CAO / 2, a.bat.includes(`#${g.r}`), `t${i}`); })}
        </g>); })}
    </svg>
  );
}

export default function PyRefSim({ lang = 'en', preset = 'alias' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const [ma, setMa] = useState(BAI_PY.some((b) => b.ma === preset) ? preset : 'alias');
  const bai = BAI_PY.find((b) => b.ma === ma)!; const anh = useMemo(() => chayPy(bai), [bai]);
  const { cho, cao } = useMemo(() => { const x = xep(anh.at(-1)!); const ten = Math.max(...anh.map((y) => y.khung.reduce((n, k) => n + k.bien.length, 0))); return { cho: x.cho, cao: 16 + HANG * Math.max(x.hang, ten) }; }, [anh]);
  const [doan, setDoan] = useState<number | null>(null);
  const p = usePlayer(anh.length, 1600); const a = anh[Math.min(p.i, anh.length - 1)];
  const doi = (m: string) => { setMa(m); setDoan(null); p.reset(); };
  const thu = (n: number) => { setDoan(n); p.reset(); p.setPlaying(true); };
  useLabBridge('pyref', { ma, i: p.i, atEnd: p.atEnd, objects: a.vat.length, out: a.out.length, guess: doan ?? '' }, { preset: (v) => doi(String(v)), guess: (v) => thu(Number(v)) });
  return (
    <Frame title={t('Python: names point at objects', 'Python: tên trỏ tới đối tượng')} sub={t('What the memory looks like after each line', 'Bộ nhớ trông ra sao sau từng dòng')}>
      <div className={d.w}>
        <div className={d.hang}><Seg value={ma} onChange={doi} options={BAI_PY.map((b) => [b.ma, chon(lang, b.ten)] as [string, string])} /><PhimTat lang={lang} /></div>
        <div className={d.jsLuoi}>
          <div className={d.dkPhai}>
            <Ma src={bai.src} loai="py" ln={a.ln} tour="py-code" />
            <div className={cx(d.khoi, d.pyRa)} data-tour="py-out"><div className={d.tieuDe}><span>{t('Printed', 'In ra')}</span></div><div className={cx(s.mono, d.pyDong)}>{a.out.length ? a.out.map((x, i) => <span key={i} className={d.moi}>{x}</span>) : <span className={d.rong}>{t('nothing yet', 'chưa có gì')}</span>}</div></div>
          </div>
          <div className={d.khoi} data-tour="py-memory">
            <div className={d.tieuDe}><span>{t('Names', 'Tên')} → {t('objects in memory', 'đối tượng trong bộ nhớ')}</span></div>
            <SoDo a={a} cho={cho} cao={cao} lang={lang} />
          </div>
        </div>
        <div className={doan === null && p.i === 0 && !p.playing ? d.doan : undefined} data-tour="py-guess">
          {doan === null && p.i === 0 && !p.playing && <p><b>{t('Predict first.', 'Đoán trước đã.')}</b> {chon(lang, bai.hoi)}</p>}
          {(doan !== null || (p.i === 0 && !p.playing)) && <div className={d.oDoan}>
            {doan !== null && <span>{t('Your guess:', 'Bạn đoán:')}</span>}
            {bai.dap.map((n, i) => <button key={i} type="button" className={cx(d.the, doan === i && p.atEnd && (i === bai.dung ? d.theDung : d.theSai))} disabled={doan !== null && doan !== i} aria-pressed={doan === i} onClick={() => thu(i)}>{n}</button>)}
            {doan !== null && p.atEnd && <span>{doan === bai.dung ? t('Correct.', 'Đúng.') : t(`Python prints ${bai.dap[bai.dung]}. Step back and follow the arrows.`, `Python in ra ${bai.dap[bai.dung]}. Lùi lại và lần theo mũi tên.`)}</span>}
            {doan !== null && <button type="button" className={s.btn} onClick={() => { setDoan(null); p.reset(); }}>{t('Guess again', 'Đoán lại')}</button>}
          </div>}
        </div>
        <Chan p={p} lang={lang} ev={a.ev} />
      </div>
    </Frame>
  );
}
