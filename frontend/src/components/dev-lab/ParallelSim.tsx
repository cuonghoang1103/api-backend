'use client';
/** Hai agent cùng làm: chọn hai việc, chọn chỗ ngồi, nhìn thời gian và chỗ đụng nhau. */
import { useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { cx, Explain, Frame, tx } from '../os-lab/ui';
import { chon, d, type Lang } from './chung';
import { CACH, tinh, VIEC, type Cach } from './engine/parallel';

const DAI = 72; const MAU = ['var(--ol-accent)', '#2e9160'];
const DAU: Record<string, [number, number]> = { same: [0, 1], apart: [1, 2] };
export default function ParallelSim({ lang = 'en', preset = 'same' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const [hai, setHai] = useState<[number, number]>(DAU[preset] ?? DAU.same); const [cach, setCach] = useState<Cach>('lan');
  const k = tinh(hai, cach); const moc = tinh(hai, 'lan').tong;
  const bat = (i: number) => { if (!hai.includes(i)) setHai([hai[1], i]); };
  useLabBridge('parallel', { a: VIEC[hai[0]].ma, b: VIEC[hai[1]].ma, way: cach, total: k.tong, clash: k.dung.length }, { pick: (v) => bat(Number(v)), way: (v) => { if ((CACH as readonly string[]).includes(String(v))) setCach(v as Cach); }, preset: (v) => { setHai(DAU[String(v)] ?? DAU.same); setCach('lan'); } });
  const TEN: Record<Cach, string> = { lan: t('one after the other', 'làm lần lượt'), chung: t('together, same folder', 'cùng lúc, chung thư mục'), rieng: t('together, a worktree each', 'cùng lúc, mỗi việc một worktree') };
  const giay = (n: number) => t(`${n} s`, `${n} giây`);
  const loi = {
    tuantu: t(`${giay(k.tong)}. Slow and calm: the second agent sees what the first one did.`, `${giay(k.tong)}. Chậm mà yên: agent sau thấy được việc của agent trước.`),
    'lan-lon': t('Measured: both agents met strange code in their files, took twice as long, and neither could commit only its own part.', 'Đo thật: cả hai gặp mã lạ trong tệp của mình, làm lâu gấp đôi, và chẳng ai commit được riêng phần mình.'),
    'dung-do': t(`Nobody got in the way while working. The clash came at the merge: ${k.dung.length} files. Total ${giay(k.tong)}, against ${giay(moc)} one after the other.`, `Lúc làm thì chẳng ai vướng ai. Đụng nhau lúc gộp: ${k.dung.length} tệp. Tổng ${giay(k.tong)}, còn làm lần lượt là ${giay(moc)}.`),
    on: cach === 'chung' ? t(`No common file, ${giay(k.tong)} instead of ${giay(moc)}. Be careful all the same: tests run on the half-finished work of the other one too.`, `Không chung tệp nào, ${giay(k.tong)} thay vì ${giay(moc)}. Vẫn nên cẩn thận: test chạy luôn cả phần làm dở của bên kia.`) : t(`No common file, no clash. ${giay(k.tong)} instead of ${giay(moc)}. This is the pair worth splitting.`, `Không chung tệp nên không đụng. ${giay(k.tong)} thay vì ${giay(moc)}. Cặp như thế này mới đáng chia.`),
  }[k.ket];
  const nut = (bat_: boolean) => cx(d.the, bat_ && d.theDung);
  return (
    <Frame title={t('Two agents, two tasks', 'Hai agent, hai việc')} sub={t('Seconds from one real run each, Claude Code 2.1.358. Yours will differ; the shape will not.', 'Số giây lấy từ một lượt chạy thật cho mỗi việc, Claude Code 2.1.358. Máy bạn ra số khác, nhưng hình dáng thì giống.')}>
      <div className={d.w}>
        <div className={d.khoi}><div className={d.tieuDe}><span>{t('Pick two tasks', 'Chọn hai việc')}</span></div>
          <div className={d.oDoan}>{VIEC.map((v, i) => <button key={v.ma} type="button" className={nut(hai.includes(i))} aria-pressed={hai.includes(i)} onClick={() => bat(i)}>{chon(lang, v.ten)}</button>)}</div></div>
        <div className={d.khoi}><div className={d.tieuDe}><span>{t('Where do they work?', 'Cho làm ở đâu?')}</span></div>
          <div className={d.oDoan}>{CACH.map((c) => <button key={c} type="button" className={nut(cach === c)} aria-pressed={cach === c} onClick={() => setCach(c)}>{TEN[c]}</button>)}</div></div>
        <div className={d.khoi} aria-live="polite">
          <div className={d.tieuDe}><span>{t('Time', 'Thời gian')}</span><i className={d.nhan}>{giay(k.tong)}</i></div>
          <div style={{ display: 'grid', gap: 8, padding: '6px 0' }}>
            {k.lan.map((l, i) => { const v = VIEC[hai[i]]; return (
              <div key={v.ma}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13 }}><span>{chon(lang, v.ten)}</span><span style={{ opacity: 0.75, textAlign: 'right' }}>{v.tep.length ? v.tep.join(', ') : t('changes nothing', 'không sửa gì')}</span></div>
                <div style={{ position: 'relative', height: 20, borderRadius: 6, background: 'color-mix(in srgb, currentColor 8%, transparent)' }}><span style={{ position: 'absolute', left: `${(l.tu / DAI) * 100}%`, width: `${((l.den - l.tu) / DAI) * 100}%`, top: 0, bottom: 0, borderRadius: 6, background: MAU[i], transition: 'left .3s, width .3s' }} /></div></div>); })}
            <div style={{ visibility: k.gop ? 'visible' : 'hidden' }}><div style={{ fontSize: 13 }}>{t('untangle the merge', 'gỡ chỗ đụng lúc gộp')}</div>
              <div style={{ position: 'relative', height: 20, borderRadius: 6, background: 'color-mix(in srgb, currentColor 8%, transparent)' }}><span style={{ position: 'absolute', left: `${((k.tong - k.gop) / DAI) * 100}%`, width: `${(k.gop / DAI) * 100}%`, top: 0, bottom: 0, borderRadius: 6, background: 'var(--ol-bad)' }} /></div></div>
          </div>
        </div>
        <div style={{ minHeight: 78 }}><Explain tone={k.ket === 'lan-lon' ? 'bad' : k.ket === 'dung-do' ? 'warn' : 'ok'}>{loi}</Explain></div>
      </div>
    </Frame>
  );
}
