import { ChevronLeft, ChevronRight } from 'lucide-react'
import { s, useT, useTrang } from './chung'
import { hienNgay, ngaySau } from './tinh'
import { thuHai } from './tinhTuan'

type Props={ngay:string; chon:(ngay:string)=>void; gioiHan?:boolean}
export function DieuHuongTuan({ngay,chon,gioiHan}:Props){
  const t=useT()
  const {h}=useTrang()
  const tu=thuHai(ngay), den=ngaySau(tu,6)
  const nay=tu===thuHai(h.ngay)
  return <div className={s.row}>
    <div className={s.month}>
      <button className={s.square} aria-label={t('Tuần trước','Previous week')} onClick={()=>chon(ngaySau(ngay,-7))}><ChevronLeft/></button>
      <b aria-live="polite">{hienNgay(tu,t,tu.slice(0,4)!==den.slice(0,4))} – {hienNgay(den,t,true)}</b>
      <button className={s.square} aria-label={t('Tuần sau','Next week')} disabled={gioiHan && nay} onClick={()=>chon(ngaySau(ngay,7))}><ChevronRight/></button>
    </div>
    <button className={s.text} onClick={()=>chon(h.ngay)}>{t('Tuần này','This week')}</button>
  </div>
}
