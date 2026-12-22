'use client';

import { useEffect, useState } from 'react';
import type { NN } from './chu';

const CHU = { vi: { co: 'Đã có trong CV', chua: 'Đưa vào CV', loi: 'Chưa lưu được, bấm lại' }, en: { co: 'On your CV', chua: 'Add to CV', loi: 'Not saved, try again' } };
/** Bấm thì thêm vào mục Chứng chỉ của /cv/profile, bấm lại thì gỡ. */
export default function NutCv({ co, doi, nn, ten }: { co: boolean; doi: (co: boolean) => Promise<boolean>; nn: NN; ten: string }) {
  const [tt, setTt] = useState(co); const [ban, setBan] = useState(false); const [loi, setLoi] = useState(false); const g = CHU[nn];
  useEffect(() => { setTt(co); }, [co]);
  const bam = async () => { if (ban) return; setBan(true); setLoi(false); try { setTt(await doi(!tt)); } catch { setLoi(true); } finally { setBan(false); } };
  return <button type="button" className={`nut${tt ? ' xong' : ''}`} aria-pressed={tt} aria-busy={ban} aria-label={`${loi ? g.loi : tt ? g.co : g.chua}: ${ten}`} onClick={bam}>{loi ? g.loi : tt ? g.co : g.chua}</button>;
}
