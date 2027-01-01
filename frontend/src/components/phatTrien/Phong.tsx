import { useEffect, useRef, useState } from 'react'
import { s, useT } from './chung'
import { anh } from './tinh'
import type { Goc, NhanVat, SoSanh } from './types'

type San = Awaited<ReturnType<typeof import('./goc3d/goc-cua-minh/index.mjs').taoGoc>>
const doCam: Record<string,string> = {SCHOOL:'sach',WORK:'code',LANGUAGE:'tieng-anh',MONEY:'tien',HEALTH:'the-duc'}
function duLieu(n: NhanVat, g: Goc, gio: string, soViec=0) {
  return {...n, gio, dangLam:doCam[n.dangLam || ''] || null,
    goc:{soViec,muc:Math.max(g.muc.level,g.doVat.length),soNgay:g.soNgay,soBai:g.soBai,soCo:g.soCotMoc}}
}
export function gioPhong(timeZone:string) {
  const h = Number(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',timeZone}).format(new Date()))
  return h < 5 || h >= 18 ? 'toi' : h < 13 ? 'sang' : 'chieu'
}

// Dùng chung hàng đợi cho khởi tạo và huỷ, kể cả khi đổi mục giữa lúc tải GLB.
let hang: Promise<void> = Promise.resolve()
function xep(fn:()=>Promise<void>) {
  hang = hang.then(fn,fn).catch(()=>{})
}
function useHieuUng(){
  const [bat,setBat]=useState(false)
  useEffect(()=>{
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const net = (navigator as Navigator & {connection?:EventTarget & {saveData?:boolean}}).connection
    function update(){ setBat(!media.matches && !net?.saveData && !!window.WebGL2RenderingContext) }
    media.addEventListener('change',update)
    net?.addEventListener('change',update)
    const id=requestAnimationFrame(update)
    return ()=>{cancelAnimationFrame(id);media.removeEventListener('change',update);net?.removeEventListener('change',update)}
  },[])
  return bat
}

export type Canh = {cu:number; moi:number; title:string; xp:number; truoc:{muc:number;soViec:number}; soViec:number}
type Props = {n:NhanVat; g?:Goc; gio:string; soViec?:number; canh?:Canh; mo?:boolean; nhap?:boolean}
export function Phong({n,g,gio,soViec,canh,mo,nhap}: Props) {
  const t=useT()
  const ref=useRef<HTMLDivElement>(null)
  const san=useRef<San>()
  const [hien,setHien]=useState('')
  const [loi,setLoi]=useState(false)
  const choPhep=useHieuUng() && !loi && !!g
  const data=g && duLieu(n,g,gio,canh?.soViec??soViec)
  const khoa=JSON.stringify(data)
  const event=useRef<Canh>()
  const last=useRef('')
  useEffect(()=>{
    if(!choPhep)return
    const el=ref.current!
    const fail=()=>setLoi(true)
    el.addEventListener('loi3d',fail)
    return ()=>{
      el.removeEventListener('loi3d',fail)
      setHien('')
      xep(async()=>{const old=san.current; san.current=undefined; last.current=''; await old?.huy()})
    }
  },[choPhep])
  useEffect(()=>{
    if(!choPhep || !data)return
    let live=true
    xep(async()=>{
      if(!live)return
      try {
        let stage=san.current
        const fresh=!stage
        if (!stage) {
          const {taoGoc}=await import('./goc3d/goc-cua-minh/index.mjs')
          if(!live)return
          stage=san.current=await taoGoc(ref.current!,data)
        }
        if(!live)return
        if(canh && event.current!==canh){
          event.current=canh
          if(canh.moi>canh.cu) await stage.lenMuc({...data,cu:canh.cu,moi:canh.moi,trangThai:'THUONG',dangLam:null},canh.truoc)
          else await stage.xongViec(data,canh.truoc)
        } else if(!fresh && !canh && last.current!==khoa) await stage.datNhanVat(data)
        if(!live)return
        if(mo) await stage.mo(n.mo)
        else if(nhap && fresh && n.trangThai==='THUONG') await stage.nhapVao()
        last.current=canh?'':khoa
        if(live)setHien(n.than)
      }catch{if(live)setLoi(true)}
    })
    return ()=>{live=false}
    // Cùng dữ liệu khi React Query trả object mới thì giữ nguyên hoạt ảnh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[choPhep,khoa,canh,mo,nhap])
  const ok=choPhep && hien===n.than
  return <div className={s.scene} role="img" aria-label={t('Góc của mình','My room')+' · '+n.ten}>
    <div className={s.stage} aria-hidden ref={ref} style={{visibility:ok?'visible':'hidden'}}/>
    {!ok && <img className={s.fallback} src={anh(n)} alt=""/>}
  </div>
}

export function useAnhBan(ds:SoSanh['cacBan'],gio:string) {
  const [frames,setFrames]=useState<OffscreenCanvas[]>([])
  const enabled=useHieuUng()
  useEffect(()=>{
    if(!enabled || !ds.length)return
    let live=true
    xep(async()=>{
      let stage:San|undefined
      try{
        if(!live)return
        const {taoGoc}=await import('./goc3d/goc-cua-minh/index.mjs')
        if(!live)return
        const list=ds.map(({nhanVat,goc},i)=>duLieu(nhanVat,goc,i===ds.length-1?gio:i?'chieu':'sang'))
        stage=await taoGoc(document.createElement('div'),list[0])
        if(!live)return
        const images=await stage.cacAnh(list)
        if(live)setFrames(images)
      }catch{ /* Giữ ảnh dự phòng của từng bản. */ }
      finally{await stage?.huy()}
    })
    return ()=>{live=false}
  },[enabled,ds,gio])
  return enabled?frames:[]
}

export function AnhBan({frame,n}:{frame?:OffscreenCanvas;n:NhanVat}){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    if(frame)ref.current?.getContext('2d')?.drawImage(frame,0,144,768,480,0,0,768,480)
  },[frame])
  return <span className={s.frame}>{frame?<canvas width="768" height="480" ref={ref}/>:<img src={anh(n)} alt=""/>}</span>
}

// Khi chụp thẻ chỉ cần nhân vật. Sân khấu so sánh đã giải phóng trước
// lượt này, không tạo ba WebGL context cùng lúc.
export function useThe3D(open:boolean,n:NhanVat,phienBan:string,labels:string[]) {
  const enabled=useHieuUng()
  const t=useT()
  const nhan=t('Phiên bản','Version')
  const [url,setUrl]=useState('')
  const text=JSON.stringify(labels)
  useEffect(()=>{
    if(!enabled || !open)return
    let live=true, objectUrl=''
    xep(async()=>{
      let stage:San|undefined
      try{
        if(!live)return
        const {taoGoc}=await import('./goc3d/goc-cua-minh/index.mjs')
        if(!live)return
        stage=await taoGoc(document.createElement('div'),{...n,dangLam:doCam[n.dangLam||'']||null})
        const blob=await stage.chupThe({ten:n.ten,phienBan,nhan,viecDaLam:JSON.parse(text),luu:false})
        if(!live || !blob)return
        objectUrl=URL.createObjectURL(blob)
        setUrl(objectUrl)
      }finally{await stage?.huy()}
    })
    return ()=>{live=false;if(objectUrl)URL.revokeObjectURL(objectUrl);setUrl('')}
  },[enabled,open,n,phienBan,nhan,text])
  return url
}
