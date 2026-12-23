'use client';
/** SQL từng dòng ghép: INNER/LEFT JOIN, dòng không khớp, NULL, nhân dòng khi khoá trùng, rồi GROUP BY. */
import { useMemo, useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { cx, Frame, Seg, tx, usePlayer } from '../os-lab/ui';
import { BangDl, Chan, d, Ma, oChu, PhimTat, type Lang } from './chung';
import { BAI_NOI, ghep, gom, SQL_NHOM, type KieuNoi } from './engine/sql';

type Man = 'inner' | 'left' | 'fanout' | 'group';
export default function JoinSim({ lang = 'en', preset = 'inner' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const [man, setMan] = useState<Man>((['inner', 'left', 'fanout', 'group'] as const).find((x) => x === preset) ?? 'inner');
  return (
    <Frame title={t('JOIN and GROUP BY, row by row', 'JOIN và GROUP BY, từng dòng một')} sub={t('See which rows pair up, which are dropped, and where NULL comes from', 'Xem dòng nào ghép được, dòng nào bị bỏ, NULL từ đâu ra')}>
      <div className={d.w}>
        <div className={d.hang}><Seg value={man} onChange={setMan} options={[['inner', 'INNER JOIN'], ['left', 'LEFT JOIN'], ['fanout', t('Duplicate keys', 'Khoá trùng')], ['group', 'GROUP BY']]} /><PhimTat lang={lang} /></div>
        {man === 'group' ? <Gom lang={lang} doi={setMan} /> : <Noi key={man} lang={lang} man={man} doi={setMan} />}
      </div>
    </Frame>
  );
}

function Noi({ lang, man, doi }: { lang: Lang; man: Exclude<Man, 'group'>; doi: (m: Man) => void }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const bai = BAI_NOI[man === 'fanout' ? 'don-tra' : 'khach-don']; const kieu: KieuNoi = man === 'left' ? 'left' : 'inner';
  const anh = useMemo(() => ghep(bai, kieu), [bai, kieu]); const p = usePlayer(anh.length, 1300); const a = anh[Math.min(p.i, anh.length - 1)];
  useLabBridge('join', { view: man, rows: a.ra.length, match: a.khop ?? '', atEnd: p.atEnd }, { preset: (v) => doi(String(v) as Man) });
  const moi = p.i > 0 && a.ra.length > anh[p.i - 1].ra.length; const kt = a.t === null ? null : bai.trai.dong[a.t][bai.khoaTrai]; const kp = a.p === null ? null : bai.phai.dong[a.p][bai.khoaPhai];
  const lopXet = a.khop === 'co' ? d.dKhop : a.khop === 'null' ? d.dNull : d.dXet;
  return <>
    <Ma src={bai.sql(kieu)} loai="sql" />
    <div className={d.noi} data-tour="join-tables">
      <BangDl ten={bai.trai.ten} phu={t('left', 'bên trái')} cot={bai.trai.cot} dong={bai.trai.dong} khoa={bai.khoaTrai} lop={(i) => (i === a.t ? lopXet : undefined)} />
      <div className={cx(d.soSanh, a.khop === 'co' && d.ssCo, (a.khop === 'null' || (a.t !== null && a.p === null)) && d.ssNull)} aria-hidden>
        {a.t !== null && a.p !== null ? <><span>{kp ?? 'NULL'} = {kt} ?</span><small>{a.khop === 'co' ? t('match', 'khớp') : a.khop === 'null' ? t('NULL, so dropped', 'ra NULL, bỏ') : t('no match', 'không khớp')}</small></>
          : a.t !== null ? <><span>{kt}</span><small>{kieu === 'left' ? t('kept with NULL', 'giữ lại, điền NULL') : t('dropped', 'bị bỏ')}</small></> : <small>{a.het ? t('done', 'xong') : t('compare the keys', 'so hai khoá')}</small>}
      </div>
      <BangDl ten={bai.phai.ten} phu={t('right', 'bên phải')} cot={bai.phai.cot} dong={bai.phai.dong} khoa={bai.khoaPhai} lop={(i) => (i === a.p ? lopXet : undefined)} />
    </div>
    <BangDl tour="join-result" ten={t('Result', 'Kết quả')} phu={t(`${a.ra.length} rows`, `${a.ra.length} dòng`)} cot={bai.cotRa} dong={a.ra.length ? a.ra : [bai.cotRa.map(() => '')]} lop={(i) => (moi && i === a.ra.length - 1 ? cx(d.moi, a.p === null ? d.dNull : d.dKhop) : undefined)} />
    <Chan p={p} lang={lang} ev={a.ev} tone={a.het && man === 'fanout' ? 'warn' : a.khop === 'co' ? 'ok' : undefined} />
  </>;
}

function Gom({ lang, doi }: { lang: Lang; doi: (m: Man) => void }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const { vao, anh } = useMemo(gom, []); const p = usePlayer(anh.length, 1500); const a = anh[Math.min(p.i, anh.length - 1)];
  useLabBridge('join', { view: 'group', rows: a.nhom.length, match: '', atEnd: p.atEnd }, { preset: (v) => doi(String(v) as Man) });
  return <>
    <Ma src={SQL_NHOM} loai="sql" />
    <div className={d.hai} data-tour="join-tables">
      <BangDl ten={t('Rows from LEFT JOIN', 'Các dòng từ LEFT JOIN')} phu={t(`${vao.length} rows`, `${vao.length} dòng`)} cot={['name', 'order id', 'total']} dong={vao} lop={(i) => (i === a.i ? d.dXet : undefined)} />
      <div>
        <div className={d.tieuDe}><span>{t('Groups', 'Các nhóm')}</span><i>{a.nhom.length}</i></div>
        <div className={d.nhom}>
          {a.nhom.length === 0 && <span className={d.rong}>{t('no group yet', 'chưa có nhóm nào')}</span>}
          {a.nhom.map((n) => <div key={n.ten} className={cx(d.khoi, d.moi, a.i !== null && vao[a.i][0] === n.ten && d.khoiBat)}>
            <b>{n.ten}</b><div className={d.gop}>{n.dong.map((r, i) => <span key={i} className={d.nhan}>{oChu(r[1])}</span>)}</div>
            <dl><dt>count(*)</dt><dd>{n.dem}</dd><dt>count(o.id)</dt><dd>{n.demId}</dd><dt>sum</dt><dd>{oChu(n.tong)}</dd></dl>
          </div>)}
        </div>
      </div>
    </div>
    <BangDl tour="join-result" ten={t('Result', 'Kết quả')} phu={a.het ? t('one row per group', 'mỗi nhóm một dòng') : t('ready when all rows are read', 'có khi đọc hết các dòng')} cot={['name', 'count(*)', 'count(o.id)', 'sum']} dong={a.het ? a.nhom.map((n) => [n.ten, n.dem, n.demId, n.tong]) : [['', '', '', '']]} />
    <Chan p={p} lang={lang} ev={a.ev} tone={a.het ? 'ok' : undefined} />
  </>;
}
