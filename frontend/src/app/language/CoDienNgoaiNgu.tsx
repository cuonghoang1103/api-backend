'use client';

/** Trang /language, phong cách Cổ điển: trang giấy ấm, chữ là chính. Đủ mọi thứ của Con phố, không ảnh. */
import type { ReactNode } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/context/LocaleContext';
import GauChao from '@/components/language/mascot/GauChao';
import { NutPhongCach } from '@/components/language/vo/NutPhongCach';
import { SpeakerButton } from '@/components/language/primitives';
import { KHOA_CHINH } from '@/lib/khoaChinh';
import { CHU } from './chuNgoaiNgu';
import { DanhSach } from './DanhSach';
import { useNgoaiNgu, useTuCuaNgay } from './useNgoaiNgu';
import { useLopHtml } from '@/hooks/useLopHtml';
import s from './coDienNgoaiNgu.module.css';

export default function CoDienNgoaiNgu({ daiApp }: { daiApp?: ReactNode }) {
  useLopHtml('vo-noi');
  const nn = useTranslation().locale === 'vi' ? 'vi' : 'en';
  const c = CHU[nn];
  const { tiem, tiep, sanSang, sapMo, dangNhap, loi, vangNgay, streak } = useNgoaiNgu();
  const code = tiep?.code ?? 'en';
  const w = useTuCuaNgay(code);
  return (
    <div className={s.trang} data-vo-noi="" data-co-dien>
      <div className={s.giay}>
        <header className={s.dau}>
          <div>
            <h1>{c.h1}</h1>
            <p role="status">{!sanSang ? '\u00a0' : loi ? c.loi : tiep ? c.dangHoc(tiep.ten[nn], tiep.bai ?? 0, tiep.due) : c.chonTiem}</p>
            <div className={s.nut}>
              {sanSang && tiep && <Link href={tiep.href} className={s.chinh}>{c.tiep(tiep.ten[nn])}</Link>}
              {sanSang && tiep && tiep.due > 0 && <Link href={`/language/${tiep.code}/vocab?mode=review`} className={s.phu}>{c.on(tiep.due)}</Link>}
              <NutPhongCach khoa="sanh" vo="cu" lop={s.phu} />
            </div>
          </div>
          <GauChao variant="bip" size={150} huong="tren" bubbleClassName={s.loiGau} tinhHinh={{ vangNgay, due: tiep?.due ?? 0, streak, dangNhap, tenKhoa: tiep ? (nn === 'vi' ? KHOA_CHINH[tiep.code]?.ten ?? tiep.ten.vi : tiep.ten.en) : undefined }} />
        </header>
        <DanhSach tiem={tiem} c={c} nn={nn} />
        <div className={s.cuoi}>
          {w && (
            <section aria-label={c.tuNgay}>
              <h2>{c.tuNgay}</h2>
              <p className={s.tu}><span lang={code}>{w.word}</span><SpeakerButton text={w.word} reading={w.pronunciations?.[0]?.value} audioUrl={w.audioUrl} className={s.loa} /></p>
              {w.pronunciations?.length > 0 && <p className={s.nho}>{w.pronunciations.map((p) => p.value).join(', ')}</p>}
              <p>{w.meaningVi}</p>
              {w.exampleSentence && <p className={s.nho} lang={code}>{w.exampleSentence}</p>}
              <Link href={`/language/${code}/hoc-tu-vung`} className={s.lk}>{c.hocTu}</Link>
            </section>
          )}
          {sapMo.length > 0 && <section aria-label={c.sapMo}><h2>{c.sapMo}</h2><p>{sapMo.map((l) => (nn === 'vi' ? l.name : l.nameEn)).join(', ')}</p></section>}
        </div>
        {daiApp}
        {!dangNhap && sanSang && <p className={s.nho}>{c.dangNhap}</p>}
      </div>
    </div>
  );
}
