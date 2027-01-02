'use client'

import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { duocNhac, gioHoSo } from './gioLich'
import type { HoSo, MucLich, Viec } from './types'

const TheNhac=lazy(()=>import('./TheNhac'))

// /hom-nay?tz= khởi tạo hồ sơ trước khi bắt đầu nhắc trên các trang khác.
const doi = 'ct:phat-trien-nhac'
const key = (id: string|number) => 'ct:phat-trien-nhac:'+id
type GioNhac=Pick<HoSo,'timezone'|'remindFrom'|'remindTo'|'snoozedUntil'>
export function useBatNhac(p?:HoSo) {
  const id=useAuthStore(st=>st.user?.id)
  useEffect(()=>{
    if(!id || !p)return
    const {timezone,remindFrom,remindTo,snoozedUntil}=p
    const prefs=p.remindersOn?{timezone,remindFrom,remindTo,snoozedUntil}:null
    try { localStorage.setItem(key(id),JSON.stringify(prefs)) } catch { /* Chế độ riêng tư */ }
    window.dispatchEvent(new CustomEvent(doi,{detail:prefs}))
  },[p,id])
}

export default function NhacWeb(){
  const id=useAuthStore(st=>st.isAuthenticated?st.user?.id:null)
  return id?<Nhac key={id} userId={id}/>:null
}

function Nhac({userId}:{userId:number|string}){
  const [prefs,setPrefs]=useState<GioNhac|null>(null)
  useEffect(()=>{
    function sync(e?:Event){
      if(e instanceof CustomEvent){setPrefs(e.detail);return}
      if(e instanceof StorageEvent && e.key!==key(userId))return
      try {
        const saved=JSON.parse(localStorage.getItem(key(userId))||'null')
        // Giá trị 1 của bản trước chưa có múi giờ.
        if(saved===1){
          void import('@/lib/api').then(({phatTrienApi})=>phatTrienApi('GET /hom-nay'))
            .then(({hoSo:p})=>setPrefs(p.remindersOn?p:null)).catch(()=>{})
        }else setPrefs(saved||null)
      } catch { /* Đợi sự kiện từ Dashboard */ }
    }
    sync()
    window.addEventListener(doi,sync)
    window.addEventListener('storage',sync)
    return ()=>{window.removeEventListener(doi,sync);window.removeEventListener('storage',sync)}
  },[userId])
  const [v,setV]=useState<Viec|MucLich>()
  // /nhac-lich/nhan chỉ nhận được một lần. Giữ mục đã hoãn trong tab này.
  const hoanKey=key(userId)+':hoan'
  type Hen=Pick<MucLich,'khoa'|'ngay'> & {luc:string}
  const [hen,setHen]=useState<Hen|undefined>(()=>{
    try{return JSON.parse(sessionStorage.getItem(hoanKey)||'null')||undefined}catch{return undefined}
  })
  const hoan=useCallback((h?:Hen)=>{
    try{
      if(h)sessionStorage.setItem(hoanKey,JSON.stringify(h))
      else sessionStorage.removeItem(hoanKey)
    }catch{ /* Vẫn hoãn trong bộ nhớ */ }
    setHen(h)
  },[hoanKey])
  useEffect(()=>{
    if(!prefs){setV(undefined);return}
    const p=prefs
    const controller=new AbortController()
    const {signal}=controller
    let busy=false
    async function poll(){
      if(document.hidden || busy)return
      busy=true
      try{
        const now=gioHoSo(p.timezone)
        if(!duocNhac(p,now.gio,Date.now())){setV(undefined);return}
        if(v){
          if('khoa' in v && (v.ngay<now.ngay || (v.ngay===now.ngay && v.ketThuc && v.ketThuc<=now.gio)))setV(undefined)
          return
        }
        if(hen && Date.parse(hen.luc)>Date.now())return
        const {phatTrienApi:api}=await import('@/lib/api')
        if(signal.aborted || document.hidden)return
        if(hen){
          // Không lưu tên việc vào trình duyệt. Đọc lại để bỏ qua buổi vừa huỷ.
          if(hen.ngay>=now.ngay){
            const tuan=await api('GET /lich',{params:{tu:hen.ngay},signal})
            if(signal.aborted || document.hidden)return
            const m=tuan.ngay.find(d=>d.ngay===hen.ngay)?.muc.find(x=>x.khoa===hen.khoa)
            if(m && m.trangThai==='CHUA' && (m.ngay>now.ngay || !m.ketThuc || m.ketThuc>now.gio))setV(m)
          }
          hoan()
          return
        }
        const [lich,viec]=await Promise.all([
          api('GET /nhac-lich',{signal}).catch(()=>[]),
          api('GET /nhac',{signal}).catch(()=>[]),
        ])
        for(const task of [...lich,...viec]){
          if(signal.aborted || document.hidden)return
          const {nhan}='khoa' in task
            ?await api('POST /nhac-lich/nhan',{signal,body:{khoa:task.khoa}})
            :await api('POST /nhac/nhan',{signal,body:{id:task.id}})
          if(nhan){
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
  },[prefs,v,hen,hoan])
  if(!v || !prefs)return null
  return <Suspense fallback={null}>
    <TheNhac v={v} zone={prefs.timezone} close={luc=>{
      if(luc && 'khoa' in v)hoan({khoa:v.khoa,ngay:v.ngay,luc})
      setV(undefined)
    }} tat={()=>{
      setPrefs(null)
      hoan()
      try{localStorage.setItem(key(userId),'0')}catch{}
    }}/>
  </Suspense>
}
