import {useEffect} from 'react'
import { Bell } from 'lucide-react'
import { api, s, useGhi, useChu, useT } from './chung'
import { demNguoc } from './gioLich'
import { usePhut } from './usePhut'
import type { MucLich, Viec } from './types'

function LoiNhac({m,zone}:{m:MucLich;zone:string}){
  const t=useT(),chu=useChu()
  const now=usePhut(zone)
  const {truoc}=demNguoc(m,now,t)
  const ten=chu(m.tieuDe)
  const phong=m.phong?t(' ở ',' in ')+m.phong:''
  const viec=m.loai==='LOP'?'học '+ten:ten
  return <>{truoc?t(truoc+' '+viec+phong,ten+phong+' '+truoc):[m.batDau,ten+phong].filter(Boolean).join(' · ')}</>
}

type Props={v:Viec|MucLich;zone:string;close:(luc?:string)=>void;tat:()=>void}
export default function TheNhac({v,zone,close,tat}:Props){
  const t=useT()
  const chu=useChu()
  const {run,loi,pending}=useGhi()
  useEffect(()=>{window.dispatchEvent(new Event('pt-nhac'))},[v])
  const lich='khoa' in v
  return <div className={s.page} style={{minHeight:0,padding:0}}><aside className={s.reminder} role="status">
    <b className={s.row}><Bell/>{lich?<LoiNhac m={v} zone={zone}/>:chu(v.title)}</b>
    <div className={s.row}>{lich?t('Hoãn tất cả','Snooze all'):t('Hoãn','Snooze')}
      {[10,30,60].map(phut=><button key={phut} disabled={pending} onClick={()=>run(async()=>{
        const {snoozedUntil}=await api('POST /nhac/hoan',{body:lich?{phut}:{id:v.id,phut}})
        close(snoozedUntil)
      })}>{phut} {t('phút','min')}</button>)}
      <button disabled={pending} onClick={()=>close()}>{t('Đóng','Dismiss')}</button>
    </div>{loi}
    <button disabled={pending} onClick={()=>run(async()=>{
      await api('PUT /ho-so',{body:{remindersOn:false}})
      tat()
    })}>{t('Tắt nhắc việc','Turn off reminders')}</button>
  </aside></div>
}
