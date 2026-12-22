import { kieuBia } from './tenDia';
import s from './bia.module.css';
import { useTranslation } from '@/context/LocaleContext';
import { CHU } from './chu';

/** Một bìa đĩa vuông: nền, hoạ tiết, tên lớn, vết sờn, tem "Đã nghe". */
export function BiaDia({ i, ten, lang, daNghe }: { i: number; ten: string; lang?: string; daNghe?: boolean }) {
  const tx = CHU[useTranslation().locale];
  const k = kieuBia(i, ten);
  return (
    <span className={s.bia} style={{ background: k.nen, color: k.chu }}>
      <i style={{ background: k.hinh }} />
      <span lang={lang} className={s.tenBia} style={{ fontSize: k.co }}>{ten}</span>
      <i className={s.cu} />
      {daNghe && <span className={s.tem}>{tx.daNghe}</span>}
    </span>
  );
}
