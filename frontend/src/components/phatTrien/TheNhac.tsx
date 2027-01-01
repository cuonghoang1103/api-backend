import { Bell } from 'lucide-react'
import { api, s, useGhi, useChu, useT } from './chung'
import type { Viec } from './types'

export default function TheNhac({v,close,tat}:{v:Viec;close:()=>void;tat:()=>void}){
  const t=useT()
  const chu=useChu()
  const {run,loi,pending}=useGhi()
  return <div className={s.page} style={{minHeight:0,padding:0}}><aside className={s.reminder} role="status"><b className={s.row}><Bell/>{chu(v.title)}</b>
    <div className={s.row}>{t('Hoãn','Snooze')}
      {[10,30,60].map(phut=><button key={phut} disabled={pending} onClick={()=>run(async()=>{
        await api('POST /nhac/hoan',{body:{id:v.id,phut}})
        close()
      })}>{phut} {t('phút','min')}</button>)}
      <button onClick={()=>close()}>{t('Đóng','Dismiss')}</button>
    </div>{loi}
    <button disabled={pending} onClick={()=>run(async()=>{
      await api('PUT /ho-so',{body:{remindersOn:false}})
      tat()
    })}>{t('Tắt nhắc việc','Turn off reminders')}</button>
  </aside></div>
}
