import {useEffect,useRef} from 'react'
import {api,Hop,s,Tai,useDoc,useGhi,useT,useTrang} from './chung'
import {tenBan} from './troLy'
import type {Tin} from './types'

export function LoiTin({tin}:{tin:Tin}){
  const t=useT()
  const {h}=useTrang()
  return <span className={s.message}>
    <b>{tenBan[tin.tu]}</b>
    <time dateTime={tin.createdAt}>{new Date(tin.createdAt).toLocaleTimeString(t('vi-VN','en-GB'),{
      hour:'2-digit',minute:'2-digit',timeZone:h.hoSo.timezone})}</time>
    <span>{tin.chu}</span>
  </span>
}
export default function NhomHoc({close}:{close:()=>void}){
  const t=useT()
  const q=useDoc('GET /tin')
  const {run,pending,loi}=useGhi()
  const ds=Array.isArray(q.data)?q.data:q.data?.tin
  const doc=useRef(false)
  useEffect(()=>{
    if(doc.current || !ds?.some(m=>!m.docLuc))return
    doc.current=true
    void run(()=>api('POST /tin/da-doc',{body:{}}))
  },[ds,run])
  return <Hop title={t('Nhóm học của mình','My study group')} close={close}>
    <Tai q={q}/>{loi}
    {!ds?.length && q.data && <p>{t('Chưa có tin nhắn.','No messages yet.')}</p>}
    {ds?.map(m=><div className={s.item} key={m.id}>
      <LoiTin tin={m}/>
      <button className={s.square} disabled={pending} onClick={()=>{
        if(confirm(t('Xoá tin này?','Delete this message?')))void run(()=>api('DELETE /tin/:id',{id:m.id}))
      }}>{t('Xoá','Delete')}</button>
    </div>)}
  </Hop>
}
