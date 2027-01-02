import {useEffect,useState} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {BookOpen,MessageCircle,Pencil,Printer} from 'lucide-react'
import {hoiCuongMini} from '@/store/hoiCuongMiniStore'
import {api,Hop,s,Tai,useChu,useDoc,useGhi,useKey,useT,useTrang} from './chung'
import {banNhap,chonOn,giuNhap} from './hocDuoc'
import {hienNgay} from './tinh'
import {LoiTin} from './NhomHoc'
import {coLienKet} from './Viec'
import type {HieuBai,Viec} from './types'

type Ghi=Pick<Viec,'title'|'hocDuoc'|'conMo'>
type DeViet=Ghi & {id:number}
const duong='/dashboard?muc=so-hieu-bai'
function Ke({bai,dong}:{bai:Ghi;dong?:()=>void}){
  const t=useT(),chu=useChu(),router=useRouter()
  return <button type="button" className={s.text} onClick={()=>{
    const cau=[chu(bai.title),bai.hocDuoc,bai.conMo && t('Mình còn mơ hồ về ','I’m still unsure about ')+bai.conMo].filter(Boolean).join('\n\n')
    dong?.()
    if(!hoiCuongMini(cau))router.push('/chat')
  }}><MessageCircle/>{t('Kể cho CuongMini','Tell CuongMini')}</button>
}
const tam=new Map<string,string>()
function doc(key:string){
  if(tam.has(key))return tam.get(key)!
  try{return sessionStorage.getItem(key)}catch{return null}
}
function luu(key:string,chu:string|null){
  if(chu)tam.set(key,chu)
  else tam.delete(key)
  try{if(chu)sessionStorage.setItem(key,chu);else sessionStorage.removeItem(key)}catch{}
}

export function Viet({v,close}:{v:DeViet;close:()=>void}){
  const t=useT(),chu=useChu()
  const key='pt-hieu-'+useKey()[1]+'-'+v.id
  const [d,set]=useState(()=>banNhap(v,doc(key)))
  const {run,pending,loi}=useGhi()
  function ghi(doi:Partial<typeof d>){
    const moi={...d,...doi}
    set(moi)
    luu(key,giuNhap(v,moi))
  }
  const coChu=!!(d.hocDuoc.trim()||d.conMo.trim())
  return <Hop title={t('Mình hiểu được gì?','What did I learn?')} close={close}>
    <form className={s.learn} onSubmit={e=>{
      e.preventDefault()
      run(async()=>{
        await api('PATCH /viec/:id',{id:v.id,body:d})
        luu(key,null)
        close()
      })
    }}>
      <label>{chu(v.title)}
        <textarea autoFocus rows={5} maxLength={4000} value={d.hocDuoc} disabled={pending}
          placeholder={t('Viết như đang kể cho bạn nghe, sai cũng được','Explain it to a friend. It’s okay to get it wrong.')}
          onChange={e=>ghi({hocDuoc:e.target.value})}/>
      </label>
      <label>{t('Còn mơ hồ chỗ nào?','What’s still unclear?')}
        <textarea rows={2} maxLength={1000} value={d.conMo} disabled={pending} onChange={e=>ghi({conMo:e.target.value})}/>
      </label>
      {loi}
      <div className={s.row}>
        <button className={s.primary} disabled={pending||(!coChu&&!v.hocDuoc&&!v.conMo)}>{t('Lưu','Save')}</button>
        <button type="button" onClick={close}>{t('Để sau','Later')}</button>
        {giuNhap(v,d) && <small>{t('Giữ nháp trong thẻ này','Draft kept in this tab')}</small>}
      </div>
      <div className={s.row}>
        <Link href={duong} className={s.text} onClick={close}><BookOpen/>{t('Sổ hiểu bài','Learning journal')}</Link>
        {coChu && <Ke bai={{...v,...d}} dong={close}/>}
      </div>
    </form>
  </Hop>
}

function NoiDung({bai}:{bai:HieuBai}){
  const t=useT(),chu=useChu()
  return <div className={s.noteContent}>
    {bai.hocDuoc && <p>{bai.hocDuoc}</p>}
    {bai.conMo && <p><b>{t('Còn mơ hồ','Still unclear')}</b> · {bai.conMo}</p>}
    {coLienKet(bai.linkUrl) && <a href={bai.linkUrl!} target="_blank" rel="noopener noreferrer" className={s.text}>
      <BookOpen/>{chu(bai.linkLabel)||t('Mở bài','Open lesson')}</a>}
    {bai.loiNhan.map(tin=><blockquote key={tin.id}><LoiTin tin={tin}/></blockquote>)}
  </div>
}

export function OnLai({bai}:{bai:HieuBai}){
  const {h}=useTrang()
  const t=useT(),chu=useChu()
  const [mo,xem]=useState(false)
  const [xong,dat]=useState(false)
  const {run,pending,loi}=useGhi()
  const on=chonOn(bai,h.ngay)
  if(!on||xong)return null
  const {cach}=on
  const ten=chu(bai.title)
  return <section className={s.recall}>
    <div className={s.eyebrow}>CuongMini · {t('Ôn lại','Recall')}</div>
    <p>{t(cach+' ngày trước bạn học “'+ten+'”. Thử kể lại bằng một câu?',
      (cach===1?'Yesterday':cach+' days ago')+' you studied “'+ten+'”. Can you explain it in one sentence?')}</p>
    {!mo?<button className={s.text} onClick={()=>xem(true)}>{t('Xem ghi chú','Reveal note')} →</button>:<>
      <NoiDung bai={bai}/>
      <div className={s.row}>
        {[true,false].map(nho=><button key={String(nho)} className={nho?s.secondary:s.text} disabled={pending} onClick={()=>run(async()=>{
          await api('POST /so-hieu-bai/:viecId/on',{viecId:bai.viecId,body:{nho}})
          dat(true)
        })}>{nho?t('Nhớ rồi','I remember'):t('Quên rồi','I forgot')}</button>)}
        <Ke bai={bai}/>
      </div>{loi}
    </>}
  </section>
}

function TrangSo({q,mon,truoc,ngay}:{q:string;mon:string;truoc?:number;ngay?:string}){
  const t=useT(),chu=useChu()
  const kq=useDoc('GET /so-hieu-bai',{params:{...(q&&{q}),...(mon&&{mon}),...(truoc!==undefined&&{truoc})}})
  const ds=kq.data||[],cuoi=ds[ds.length-1]
  const [more,xem]=useState(false)
  const [sua,viet]=useState<HieuBai>()
  return <>
    <Tai q={kq}/>
    {kq.data && !ds.length && !truoc && <p>{t('Chưa có ghi chú phù hợp.','No matching notes yet.')}</p>}
    {ds.map((bai,i)=><article key={bai.viecId}>
      {bai.ngay!==(i?ds[i-1].ngay:ngay) && <h2>{hienNgay(bai.ngay,t,true)}</h2>}
      <h3>{chu(bai.title)}</h3>
      <NoiDung bai={bai}/>
      <div className={s.row}>
        <button className={s.text} onClick={()=>viet(bai)}><Pencil/>{t('Sửa ghi chú','Edit note')}</button>
        <Ke bai={bai}/>
      </div>
    </article>)}
    {sua && <Viet v={{...sua,id:sua.viecId}} close={()=>viet(undefined)}/>}
    {ds.length===30 && (more?<TrangSo key={cuoi.viecId} q={q} mon={mon} truoc={cuoi.viecId} ngay={cuoi.ngay}/>:
      <button className={s.text} onClick={()=>xem(true)}>{t('Xem thêm','Load more')}</button>)}
  </>
}

export function So(){
  const t=useT()
  const [loc,doi]=useState({q:'',mon:''})
  const [ds,set]=useState(loc)
  useEffect(()=>{
    const id=setTimeout(()=>set({q:loc.q.trim(),mon:loc.mon.trim()}),300)
    return ()=>clearTimeout(id)
  },[loc])
  return <section className={s.journal}>
    <div className={s.heading}>
      <h1>{t('Sổ hiểu bài','Learning journal')}</h1>
      <button className={s.text} onClick={()=>window.print()}><Printer/>{t('In ghi chú đang xem','Print visible notes')}</button>
    </div>
    <div className={s.pair}>
      <label>{t('Tìm ghi chú','Search notes')}<input type="search" value={loc.q} onChange={e=>doi({...loc,q:e.target.value})}/></label>
      <label>{t('Lọc theo môn','Filter by subject')}<input type="search" value={loc.mon} onChange={e=>doi({...loc,mon:e.target.value})}/></label>
    </div>
    <TrangSo key={JSON.stringify(ds)} {...ds}/>
  </section>
}
