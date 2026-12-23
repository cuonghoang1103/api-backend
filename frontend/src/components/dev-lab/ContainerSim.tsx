'use client';
/** Vòng đời container: bấm lệnh thật, xem trạng thái, PID 1, lớp ghi, volume và `docker ps -a` đổi theo. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useLabBridge } from '../labs/bus';
import { css as s, cx, Frame, Seg, tx, usePlayer } from '../os-lab/ui';
import { Chan, chon, d, PhimTat, type Lang } from './chung';
import { ANH, chayLenh, cotStatus, KICH_BAN, lenhDuoc, type AnhDk, type Lenh, type MaAnh } from './engine/docker';

const CAC_LENH: Lenh[] = ['create', 'run', 'start', 'stop', 'kill', 'restart', 'pause', 'unpause', 'write', 'rm', 'rmf'];
const TEN_LENH: Partial<Record<Lenh, string>> = { rmf: 'rm -f' };
export default function ContainerSim({ lang = 'en', preset = 'lifecycle' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const [kb, setKb] = useState(KICH_BAN[preset] ? preset : 'lifecycle'); const [anhMa, setAnhMa] = useState<MaAnh>(KICH_BAN[kb].anh); const [ds, setDs] = useState<Lenh[]>(KICH_BAN[kb].lenh);
  const anh = useMemo(() => chayLenh(anhMa, ds), [anhMa, ds]); const p = usePlayer(anh.length, 1700); const a = anh[Math.min(p.i, anh.length - 1)];
  const cho = useRef<number | null>(null);
  useEffect(() => { if (cho.current !== null) { p.setI(cho.current); p.setPlaying(cho.current < anh.length - 1); cho.current = null; } }); // sau khi dãy bước đã dài ra
  /** trạng thái SAU khi lệnh hiện tại chạy trọn: nút lệnh dựa vào đây, không dựa vào giữa chừng một cú stop */
  const cuoiLenh = anh.reduce((m, x, i) => (x.iLenh === a.iLenh ? i : m), p.i); const c = a.c; const duoc = lenhDuoc(anh[cuoiLenh].c);
  const go = (l: Lenh) => { if (!duoc.includes(l)) return; cho.current = cuoiLenh + 1; p.setPlaying(false); setDs([...ds.slice(0, a.iLenh + 1), l]); };
  const doi = (v: string) => { setKb(v); setAnhMa(KICH_BAN[v].anh); setDs(KICH_BAN[v].lenh); p.reset(); };
  const doiAnh = (v: MaAnh) => { setAnhMa(v); setDs([]); p.reset(); };
  useLabBridge('container', { view: kb, state: c?.tt ?? 'none', code: c?.ma ?? -1, writable: c?.ghi.length ?? 0, volume: a.vol?.length ?? 0, atEnd: p.atEnd }, { preset: (v) => doi(String(v)), run: (v) => go(String(v) as Lenh), clear: () => { setDs([]); p.reset(); } });
  return (
    <Frame title={t('The life of a container', 'Vòng đời một container')} sub={t('Run real commands and watch the state, PID 1, the writable layer and the volume', 'Gõ lệnh thật và xem trạng thái, PID 1, lớp ghi và volume đổi theo')}>
      <div className={d.w}>
        <div className={d.hang}><Seg value={kb} onChange={doi} options={[['lifecycle', t('Full life cycle', 'Trọn vòng đời')], ['exit', t('Main process ends', 'Tiến trình chính thoát')], ['stop', t('stop vs kill', 'stop và kill')], ['volume', t('Layer vs volume', 'Lớp ghi và volume')]]} /><PhimTat lang={lang} /></div>
        <div className={d.hang}><Seg label={t('Main process', 'Tiến trình chính')} value={anhMa} onChange={doiAnh} options={(Object.keys(ANH) as MaAnh[]).map((k) => [k, chon(lang, ANH[k].ten)] as [MaAnh, string])} /></div>
        <div className={d.nutLenh} role="group" aria-label={t('Commands', 'Các lệnh')} data-tour="ct-commands">
          {CAC_LENH.map((l) => <button key={l} type="button" className={cx(s.btn, s.mono, a.lenh === l && s.on)} disabled={!duoc.includes(l)} onClick={() => go(l)}>{l === 'write' ? t('write 2 files', 'ghi 2 tệp') : TEN_LENH[l] ?? l}</button>)}
          <button type="button" className={s.btn} onClick={() => { setDs([]); p.reset(); }}><RotateCcw />{t('Start empty', 'Bắt đầu trống')}</button>
        </div>
        <div className={d.dkLuoi}>
          <div className={d.khoi} data-tour="ct-states"><div className={d.tieuDe}><span>{t('States', 'Trạng thái')}</span><i>{t('arrows are commands', 'mũi tên là lệnh')}</i></div><SoDo lang={lang} a={a} truoc={p.i ? anh[p.i - 1].c?.tt ?? null : null} /></div>
          <div className={d.dkPhai}>
            <div className={cx(d.hop, c?.tt === 'running' && d.hopChay, !c && d.hopMat)} data-tour="ct-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><b>{c ? 'container app' : t('No container', 'Không có container')}</b>{c && <span className={cx(d.nhan, c.tt === 'running' && d.nhanOk, c.tt === 'paused' && d.nhanWarn)}>{c.tt}{c.ma !== null ? ` (${c.ma})` : ''}</span>}</div>
              <div className={d.tang}><span>PID 1</span><code>{c?.pid1 ? `${ANH[anhMa].pid1}${c.tt === 'paused' ? t('  (frozen)', '  (đóng băng)') : ''}` : '–'}</code></div>
              <div className={d.tang}><span>{t('Writable layer', 'Lớp ghi')}</span><code>{c ? (c.ghi.join(' ') || t('empty', 'trống')) : '–'}</code></div>
              <div className={d.tang}><span>{t('Logs', 'Log')}</span><code>{c?.log.join(' ') || '–'}</code></div>
            </div>
            <div className={cx(d.hop, a.vol === null && d.hopMat)} data-tour="ct-volume">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><b>volume data</b><span style={{ fontSize: 12.5, color: 'var(--ol-muted)' }}>{t('lives outside the container', 'nằm ngoài container')}</span></div>
              <div className={d.tang}><span>{t('Files', 'Tệp')}</span><code>{a.vol === null ? '–' : a.vol.join(' ') || t('empty', 'trống')}</code></div>
            </div>
            <div data-tour="ct-ps"><div className={d.tieuDe}><span>docker ps -a</span></div>
              <table className={d.bang}><thead><tr><th>NAMES</th><th>STATUS</th></tr></thead><tbody>{c ? <tr><td>app</td><td>{cotStatus(c)}</td></tr> : <tr><td colSpan={2} style={{ color: 'var(--ol-muted)' }}>{t('no rows', 'không có dòng nào')}</td></tr>}</tbody></table></div>
            <Man a={a} lang={lang} />
          </div>
        </div>
        <Chan p={p} lang={lang} ev={a.ev} tone={a.loi ? 'bad' : c?.ma === 137 ? 'warn' : undefined} />
      </div>
    </Frame>
  );
}

function Man({ a, lang }: { a: AnhDk; lang: Lang }) {
  const ref = useRef<HTMLPreElement>(null); useEffect(() => { if (ref.current) ref.current.scrollTop = ref.current.scrollHeight; }, [a.term.length]);
  return <pre ref={ref} className={d.man} tabIndex={0} data-tour="ct-term" aria-label="terminal">{a.term.length ? a.term.map((x, i) => <div key={i} className={x.loai === 'lenh' ? d.manLenh : x.loai === 'loi' ? d.manLoi : d.manRa}>{x.loai === 'lenh' ? `$ ${x.chu}` : x.chu}</div>) : <span className={d.manRa}>{tx(lang, '$ press a command above, or Step', '$ bấm một lệnh ở trên, hoặc bấm Bước')}</span>}</pre>;
}

/** Sơ đồ vẽ ở bề ngang 360 để chữ còn đọc được trên điện thoại. */
function SoDo({ lang, a, truoc }: { lang: Lang; a: AnhDk; truoc: string | null }) {
  const t = (en: string, vi: string) => tx(lang, en, vi); const tt = a.c?.tt ?? null; const mat = !a.c && a.lenh !== null; const l = a.lenh;
  const di = (tu: string, den: string) => truoc === tu && tt === den;
  const nd = (x: number, y: number, k: string, phu: string) => <g><rect x={x} y={y} width={112} height={44} rx={7} className={tt === k ? d.ndBat : d.nd} /><text x={x + 56} y={y + 19}>{k}</text><text x={x + 56} y={y + 35} className={d.phu}>{phu}</text></g>;
  const nhan = (x: number, y: number, chu: string, bat: boolean, neo: 'middle' | 'start' | 'end' = 'middle') => <text x={x} y={y} className={cx(d.lenh, bat && d.lenhBat)} style={{ textAnchor: neo }}>{chu}</text>;
  const mt = (k: string, c: string, bat: boolean) => <path key={k} d={c} className={bat ? d.cBat : undefined} markerEnd={bat ? 'url(#ctB)' : 'url(#ctA)'} />;
  const chay = di('created', 'running'), dung = di('running', 'exited'), lai = di('exited', 'running'), ngu = di('running', 'paused'), day = di('paused', 'running');
  return (
    <svg className={d.soDo} viewBox="2 24 356 268" role="img" aria-label={t(`Current state: ${tt ?? 'no container'}`, `Trạng thái hiện tại: ${tt ?? 'không có container'}`)}>
      <defs>{(['ctA', 'ctB'] as const).map((id) => <marker key={id} id={id} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 z" style={{ fill: id === 'ctB' ? 'var(--ol-accent)' : 'var(--ol-muted)', stroke: 'none' }} /></marker>)}</defs>
      {nd(8, 30, 'created', t('no process yet', 'chưa có tiến trình'))}{nd(240, 30, 'running', t('PID 1 alive', 'PID 1 đang sống'))}{nd(240, 150, 'paused', t('frozen', 'đóng băng'))}{nd(8, 150, 'exited', t('stopped, still here', 'đã dừng, vẫn còn'))}
      {mt('a', 'M120 52 H238', chay)}{nhan(179, 45, 'start', chay)}
      {mt('b', 'M274 74 V148', ngu)}{nhan(269, 98, 'pause', ngu, 'end')}
      {mt('c', 'M298 150 V76', day)}{nhan(303, 98, 'unpause', day, 'start')}
      {mt('d', 'M240 66 L112 148', dung)}{nhan(168, 124, 'stop, kill', dung, 'start')}{nhan(168, 139, t('PID 1 ends', 'PID 1 thoát'), dung, 'start')}
      {mt('e', 'M64 150 C64 96 150 62 238 60', lai)}{nhan(84, 104, 'start', lai, 'end')}
      <rect x={8} y={246} width={344} height={40} rx={7} className={cx(d.ndMat, mat && d.ndMatBat)} /><text x={180} y={263}>{t('gone: not a state', 'không còn nữa: không phải trạng thái')}</text><text x={180} y={278} className={d.phu}>{t('writable layer deleted, volume kept', 'mất lớp ghi, volume vẫn còn')}</text>
      {mt('f', 'M64 194 V244', mat && truoc === 'exited')}{nhan(70, 223, 'rm', mat && l === 'rm', 'start')}
      {mt('g', 'M180 212 V244', mat && l === 'rmf')}{nhan(186, 223, t('rm -f (any state)', 'rm -f (mọi trạng thái)'), mat && l === 'rmf', 'start')}
    </svg>
  );
}
