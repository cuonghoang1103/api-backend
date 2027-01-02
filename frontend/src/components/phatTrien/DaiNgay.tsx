import { useEffect } from 'react'
import Link from 'next/link'
import { useQueryClient } from '@tanstack/react-query'
import { s, useChu, useKey, useT, useTrang } from './chung'
import { demNguoc, theoGio } from './gioLich'
import { usePhut } from './usePhut'

export function DaiNgay(){
  const {h}=useTrang()
  const t=useT(), chu=useChu()
  const now=usePhut(h.hoSo.timezone)
  const client=useQueryClient()
  const [,id]=useKey()
  const toiCN=new Date(now.ngay).getUTCDay()===0 && now.gio>='18:00'
  useEffect(()=>{
    if(now.ngay!==h.ngay || toiCN)
      void client.invalidateQueries({queryKey:['phat-trien',id,'GET /hom-nay']})
  },[now.ngay,h.ngay,toiCN,id,client])
  if(!h.lich)return null
  const mai=[...h.lich.ngayMai].sort(theoGio)
  const ds=[...h.lich.homNay].sort(theoGio)
  return <section className={s.agenda}>
    <div className={s.between}>
      <h2>{t('Hôm nay của mình','My day')}</h2>
      <Link className={s.text} href="/dashboard?muc=lich">{t('Xem cả tuần','See full week')} →</Link>
    </div>
    {!ds.length && <p>{t('Hôm nay lịch trống.','Nothing scheduled today.')}</p>}
    {ds.map(m=>{
      const {dang,chu:time}=demNguoc(m,now,t)
      const live=dang && m.trangThai!=='XONG'
      return <div key={m.khoa} className={s.slot} data-live={live}>
        <time>{m.batDau||'—'}</time>
        <span>{chu(m.tieuDe)} {m.phong && <small>{m.phong}</small>}
          {m.chongGio && <small> · {t('Trùng giờ','Overlap')}</small>}</span>
        <small>{m.trangThai==='XONG'?t('Đã xong','Done'):time}</small>
      </div>
    })}
    <Link className={s.tomorrow} href="/dashboard?muc=lich&ngay=mai"><span>
      {t('Ngày mai','Tomorrow')}: {mai.length?chu(mai[0].tieuDe)+(mai[0].batDau?' '+mai[0].batDau:'')+(mai[0].phong?', '+mai[0].phong:''):t('chưa có lịch','nothing scheduled')}
    </span>{mai.length>1 && <small>+{mai.length-1}</small>}</Link>
  </section>
}
