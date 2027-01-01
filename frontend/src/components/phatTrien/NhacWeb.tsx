'use client'

import { lazy, Suspense, useEffect, useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import type { Viec } from './types'

const TheNhac=lazy(()=>import('./TheNhac'))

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
  const [v,setV]=useState<Viec>()
  useEffect(()=>{
    if(!enabled){setV(undefined);return}
    if(v)return
    const controller=new AbortController()
    const {signal}=controller
    let busy=false
    async function poll(){
      if(document.hidden || busy)return
      busy=true
      try{
        const {phatTrienApi:api}=await import('@/lib/api')
        if(signal.aborted || document.hidden)return
        const ds=await api('GET /nhac',{signal})
        for(const task of ds){
          if(signal.aborted || document.hidden)return
          if((await api('POST /nhac/nhan',{signal,body:{id:task.id}})).nhan){
            if(!signal.aborted)setV(task)
            break
          }
        }
      }catch{ /* Thử lại vào chu kỳ kế tiếp. */ }
      finally{busy=false}
    }
    const id=setInterval(poll,60000)
    document.addEventListener('visibilitychange',poll)
    void poll()
    return ()=>{controller.abort();clearInterval(id);document.removeEventListener('visibilitychange',poll)}
  },[enabled,v])
  if(!v || !enabled)return null
  return <Suspense fallback={null}>
    <TheNhac v={v} close={()=>setV(undefined)} tat={()=>{
      setEnabled(false)
      try{localStorage.setItem(key(userId),'0')}catch{}
    }}/>
  </Suspense>
}
