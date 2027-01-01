'use client'

import { useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { api, s, useGhi, useT } from './chung'
import type { Viec } from './types'

// GET /nhac khởi tạo hồ sơ với múi giờ mặc định nếu chưa có. Để /hom-nay?tz=
// khởi tạo trước, rồi tiếp tục nhắc trên các trang web khác của cùng tài khoản.
const doi = 'ct:phat-trien-nhac'
const key = (id: string|number) => 'ct:phat-trien-nhac:'+id
export function useBatNhac(enabled?: boolean) {
  const id=useAuthStore(st=>st.user?.id)
  useEffect(()=>{
    if(!id || enabled===undefined)return
    try { localStorage.setItem(key(id),enabled?'1':'0') } catch { /* Chế độ riêng tư */ }
    window.dispatchEvent(new CustomEvent(doi,{detail:enabled}))
  },[enabled,id])
}

export default function NhacWeb(){
  const id=useAuthStore(st=>st.isAuthenticated?st.user?.id:null)
  return id?<Nhac key={id} userId={id}/>:null
}

function Nhac({userId}:{userId:number|string}){
  const [enabled,setEnabled]=useState(false)
  useEffect(()=>{
    function sync(e?:Event){
      if(e instanceof CustomEvent){setEnabled(e.detail);return}
      try {setEnabled(localStorage.getItem(key(userId))==='1')} catch { /* Đợi sự kiện từ Dashboard */ }
    }
    sync()
    window.addEventListener(doi,sync)
    window.addEventListener('storage',sync)
    return ()=>{window.removeEventListener(doi,sync);window.removeEventListener('storage',sync)}
  },[userId])
  const t=useT()
  const [v,setV]=useState<Viec>()
  const {run,loi,pending}=useGhi()
  useEffect(()=>{
    if(!enabled){setV(undefined);return}
    if(v)return
    let live=true, busy=false
    async function poll(){
      if(document.hidden || busy)return
      busy=true
      try{
        const ds=await api('GET /nhac')
        for(const task of ds){
          if(!live || document.hidden)return
          if((await api('POST /nhac/nhan',{body:{id:task.id}})).nhan){
            if(live)setV(task)
            break
          }
        }
      }catch{ /* Thử lại vào chu kỳ kế tiếp. */ }
      finally{busy=false}
    }
    const id=setInterval(poll,60000)
    document.addEventListener('visibilitychange',poll)
    void poll()
    return ()=>{live=false;clearInterval(id);document.removeEventListener('visibilitychange',poll)}
  },[enabled,v])
  if(!v || !enabled)return null
  return <div className={s.page} style={{minHeight:0,padding:0}}><aside className={s.reminder} role="status"><b className={s.row}><Bell/>{v.title}</b>
    <div className={s.row}>{t('Hoãn','Snooze')}
      {[10,30,60].map(phut=><button key={phut} disabled={pending} onClick={()=>run(async()=>{
        const {snoozedUntil}=await api('POST /nhac/hoan',{body:{phut}})
        // Đã nhận thì remindedAt khác null. Đặt lại giờ để chính việc này được nhắc lại.
        await api('PATCH /viec/:id',{id:v.id,body:{remindAt:snoozedUntil}})
        setV(undefined)
      })}>{phut} {t('phút','min')}</button>)}
      <button onClick={()=>setV(undefined)}>{t('Đóng','Dismiss')}</button>
    </div>{loi}
    <button disabled={pending} onClick={()=>run(async()=>{
      await api('PUT /ho-so',{body:{remindersOn:false}})
      setEnabled(false)
      try{localStorage.setItem(key(userId),'0')}catch{}
    })}>{t('Tắt nhắc việc','Turn off reminders')}</button>
  </aside></div>
}
