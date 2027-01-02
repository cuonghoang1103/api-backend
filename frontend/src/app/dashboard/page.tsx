'use client'

import { lazy, Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { CalendarDays, History, House, Languages, Settings, Target, Wallet } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { s, Tai, Trang, useDoc, useT } from '@/components/phatTrien/chung'
import { HomNay } from '@/components/phatTrien/HomNay'
import { useQueryClient } from '@tanstack/react-query'
import { useBatNhac } from '@/components/phatTrien/NhacWeb'
import { CaiDat, NhapVai } from '@/components/phatTrien/HoSo'
import { moiViet } from '@/components/phatTrien/hocDuoc'
import type { Goc,Viec } from '@/components/phatTrien/types'
import type { Canh } from '@/components/phatTrien/Phong'

const So=lazy(()=>import('@/components/phatTrien/HieuBai').then(m=>({default:m.So})))
const Viet=lazy(()=>import('@/components/phatTrien/HieuBai').then(m=>({default:m.Viet})))
const Lich=lazy(()=>import('@/components/phatTrien/Lich'))
const NhinTuan=lazy(()=>import('@/components/phatTrien/NhinTuan'))
const MucTieu=lazy(()=>import('@/components/phatTrien/MucTieu').then(m=>({default:m.MucTieu})))
const PhienBan=lazy(()=>import('@/components/phatTrien/PhienBan').then(m=>({default:m.PhienBan})))
const NgoaiNgu=lazy(()=>import('@/components/phatTrien/HocVaTien').then(m=>({default:m.NgoaiNgu})))
const Tien=lazy(()=>import('@/components/phatTrien/HocVaTien').then(m=>({default:m.Tien})))

export default function DashboardPage(){
  return <Suspense><Bang/></Suspense>
}

function Bang(){
  const router=useRouter()
  const params=useSearchParams()
  const auth=useAuthStore(st=>st.isAuthenticated)
  const ready=useAuthStore(st=>st.isHydrated && !st.isLoading)
  const t=useT()
  const [sua,setSua]=useState<boolean>()
  const [settings,setSettings]=useState(false)
  const [ghi,viet]=useState<Viec>()
  const [canh,setCanh]=useState<Canh>()
  const q=useDoc('GET /hom-nay',{params:{tz:Intl.DateTimeFormat().resolvedOptions().timeZone}},auth)
  const h=q.data
  const client=useQueryClient()
  const id=useAuthStore(st=>st.user?.id)
  useBatNhac(h?.hoSo)
  useEffect(()=>{
    if(auth || !ready)return
    const timer=setTimeout(()=>{
      if(!useAuthStore.getState().isAuthenticated)
        router.replace('/login?next='+encodeURIComponent('/dashboard'+window.location.search))
    },600)
    return ()=>clearTimeout(timer)
  },[auth,ready,router])
  useEffect(()=>{
    if(!canh)return
    const id=setTimeout(()=>setCanh(undefined),5200)
    return ()=>clearTimeout(id)
  },[canh])
  const links=[
    ['hom-nay',House,t('Hôm nay','Today')],['lich',CalendarDays,t('Lịch','Calendar')],['muc-tieu',Target,t('Mục tiêu','Goals')],
    ['phien-ban',History,t('Phiên bản','Versions')],['ngoai-ngu',Languages,t('Ngoại ngữ','Languages')],
    ['tien',Wallet,t('Tiền','Money')],
  ] as const
  const tab=params.get('muc')==='so-hieu-bai'?'so-hieu-bai':params.get('muc')==='tuan'?'tuan':links.find(([slug])=>slug===params.get('muc'))?.[0] || 'hom-nay'
  const role=sua ?? h?.lanDau
  useEffect(()=>{setCanh(undefined);viet(undefined)},[tab,id])
  return <div className={s.page}><div className={s.wrap}>
    <nav className={s.nav} aria-label={t('Phiên bản của mình','My growth')}>
      {links.map(([slug,Icon,text])=><Link key={slug} href={'/dashboard?muc='+slug}
        aria-current={(tab==='tuan'||tab==='so-hieu-bai'?'phien-ban':tab)===slug?'page':undefined} onClick={()=>setSua(false)}>
        <Icon/>{text}
      </Link>)}
      <div className={s.tools}>
        <Link href="/dashboard/lich"><CalendarDays/>{t('Lịch trong ngày','Day planner')}</Link>
        <button className={s.square} onClick={()=>setSettings(true)} aria-label={t('Cài đặt','Settings')}><Settings/></button>
      </div>
    </nav>
    {auth && <Tai q={q}/>}
    {auth && h && <Trang.Provider value={{h,viet,suaVai:()=>setSua(true),mung:k=>{
      // Dùng ngay số máy chủ trả về, kể cả khi lần đọc gợi ý sau đó mất mạng.
      client.setQueriesData<typeof h>({queryKey:['phat-trien',id,'GET /hom-nay']}, old=>old && ({
        ...old,muc:k.muc,vong:k.vong,viec:old.viec.map(v=>v.id===k.viec.id?k.viec:v),
        viecTiep:k.viec.done && old.viecTiep?.viec.id===k.viec.id ? old.goiY.find(y=>y.viec.id!==k.viec.id)??null : old.viecTiep,
      }))
      if(k.viec.done){
        if(moiViet(k.viec))viet(k.viec)
        // React Query có thể vẽ lại phòng trước khi React chạy cảnh mừng.
        // So với số liệu trước lần ghi, kể cả khi phòng đã dựng xong đồ mới.
        const goc=client.getQueryData<Goc>(['phat-trien',id,'GET /goc',{}])
        setCanh({
          title:k.viec.title,xp:k.suKien?.xp ?? 0,cu:h.muc.level,moi:k.lenMuc?k.muc.level:h.muc.level,
          truoc:{muc:Math.max(h.muc.level,goc?.doVat.length??0),soViec:h.vong.xong},
          soViec:k.vong.xong,
        })
      }else setCanh(undefined)
    }}}>
      <Suspense fallback={<p role="status">{t('Đang tải…','Loading…')}</p>}>
      <div className={s.reveal} key={tab}>
      {role ? <NhapVai close={()=>setSua(false)}/> :
        tab==='so-hieu-bai'?<So/>:tab==='lich'?<Lich/>:tab==='tuan'?<NhinTuan/>:
        tab==='muc-tieu'?<MucTieu/>:tab==='phien-ban'?<PhienBan/>:tab==='ngoai-ngu'?<NgoaiNgu/>:tab==='tien'?<Tien/>:
        <HomNay caiDat={()=>setSettings(true)} key={h.ngay} canh={canh}/>}
      </div></Suspense>
      {ghi && <Suspense fallback={null}><Viet key={ghi.id} v={ghi} close={()=>viet(undefined)}/></Suspense>}
      {settings && <CaiDat close={()=>setSettings(false)}/>}
    </Trang.Provider>}
  </div></div>
}
