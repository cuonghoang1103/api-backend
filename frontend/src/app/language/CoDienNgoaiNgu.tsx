'use client';

/** Trang /language, phong cách Cổ điển: trang giấy ấm, chữ là chính. Đủ mọi thứ của Con phố, không ảnh. */
import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/context/LocaleContext';
import CuongMiniRobot from '@/components/cuongmini/CuongMiniRobot';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import { NutPhongCach } from '@/components/language/vo/NutPhongCach';
import { SpeakerButton } from '@/components/language/primitives';
import { CHU } from './chuNgoaiNgu';
import type { MaTieng } from '@/lib/tienDoBaKhoa';
import { DanhSach } from './DanhSach';
import type { TiengNoi } from './linh-vat-sanh/cauNoi';
import { LoiCuongMini } from './linh-vat-sanh/LoiCuongMini';
import { NguonGiong } from './linh-vat-sanh/NguonGiong';
import { HoiMucTieu } from './muc-tieu/CauHoi';
import { DaiHoi } from './muc-tieu/DaiHoi';
import { useChoCuaTrang } from './linh-vat-sanh/useChoCuaTrang';
import { useCuongMiniSanh } from './linh-vat-sanh/useCuongMiniSanh';
import { useNgoaiNgu, useTuCuaNgay } from './useNgoaiNgu';
import { useLopHtml } from '@/hooks/useLopHtml';
import s from './coDienNgoaiNgu.module.css';

export default function CoDienNgoaiNgu({ daiApp }: { daiApp?: ReactNode }) {
  useLopHtml('vo-noi');
  const nn = useTranslation().locale === 'vi' ? 'vi' : 'en';
  const c = CHU[nn];
  const { tiem, tiep, dangHoc, sanSang, sapMo, dangNhap, loi, vangNgay, streak } = useNgoaiNgu();
  const code = tiep?.code ?? 'en';
  const w = useTuCuaNgay(code);
  const dangO = useRef<TiengNoi | null>(null); const henRe = useRef(0); useEffect(() => () => window.clearTimeout(henRe.current), []);
  const cm = useCuongMiniSanh(useMemo(() => (sanSang ? { vangNgay, due: tiep?.due ?? 0, streak, dangHoc: !!tiep } : null), [sanSang, vangNgay, tiep, streak]), () => dangO.current);
  /** Rê sang cột của tiếng khác thì CuongMini đổi sang nói tiếng đó, như ở Con phố. */
  const re = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; const t = (e.target as Element).closest<HTMLElement>('section[data-tieng]')?.dataset.tieng as TiengNoi | undefined; window.clearTimeout(henRe.current); if (!t || t === dangO.current) return; henRe.current = window.setTimeout(() => { dangO.current = t; cm.sangTiem(t); henRe.current = window.setTimeout(() => cm.toiTiem(t), 650); }, 250); };
  const hoi = useNutNoiStore((x) => x.mo); const cho = useRef<HTMLDivElement>(null); useChoCuaTrang(cho);
  const [hoiTieng, setHoiTieng] = useState<MaTieng | null>(null);
  return (
    <div className={s.trang} data-vo-noi="" data-co-dien>
      {hoiTieng && <HoiMucTieu dau={hoiTieng} dang={dangHoc} nn={nn} doiTieng onDong={() => setHoiTieng(null)} />}
      <div className={s.giay}>
        <header className={s.dau}>
          <div>
            <h1>{c.h1}</h1>
            <p role="status">{!sanSang ? '\u00a0' : loi ? c.loi : tiep ? c.dangHoc(tiep.ten[nn], tiep.bai ?? 0, tiep.due) : c.chonMuc}</p>
            <div className={s.nut}>
              {sanSang && tiep && <Link href={tiep.href} className={s.chinh}>{c.tiep(tiep.ten[nn], tiep.dang?.ngan[nn])}</Link>}
              {sanSang && tiep && tiep.due > 0 && <Link href={`/language/${tiep.code}/vocab?mode=review`} className={s.phu}>{c.on(tiep.due)}</Link>}
              {sanSang && tiep && <DaiHoi t={tiep} c={c} lopDai={s.dai} lopNut={s.phu} onMo={() => setHoiTieng(tiep.code)} />}
              <NutPhongCach khoa="sanh" vo="cu" lop={s.phu} />
            </div>
          </div>
          <div ref={cho} className={s.cuongMini}>
            <button type="button" data-cm-sanh onClick={() => cm.noiRanh(dangO.current ?? 'en')} aria-label={c.bamRobot} title={c.bamRobot}><CuongMiniRobot size={132} mood={cm.dangNoi ? cm.cau?.mat ?? 'vui' : 'thuong'} /></button>
            <LoiCuongMini cau={cm.cau} nn={nn} tat={cm.tat} coNhac={cm.coNhac} onLoa={cm.doiLoa} onHoi={hoi} />
          </div>
        </header>
        <div onPointerOver={re}><DanhSach tiem={tiem} c={c} nn={nn} onDoi={setHoiTieng} /></div>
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
        <NguonGiong lop={s.nho} />
      </div>
    </div>
  );
}
