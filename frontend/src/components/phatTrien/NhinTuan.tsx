import { useState } from 'react'
import Link from 'next/link'
import { Check, Plus } from 'lucide-react'
import { api, s, Tai, useChu, useDoc, useGhi, useT, useTrang } from './chung'
import { DieuHuongTuan } from './DieuHuongTuan'
import { anh, hienNgay, ngaySau } from './tinh'
import { tenThu, thuHai, tuanNhinLai } from './tinhTuan'
import type { DanhGiaTuan } from './types'
import c from './tuan.module.css'

function NhatKy({d}:{d:DanhGiaTuan}){
  const t=useT(),chu=useChu()
  const {h}=useTrang()
  const {loi,pending,run}=useGhi()
  const [nhanXet,them]=useState(!!d.nhanXetClaude?.trim())
  const [daLuu,luu]=useState(false)
  const [mung,vui]=useState(false)
  const dong=!!d.dongLuc || mung
  const {viec:v,lop:l}=d
  const ten=chu(d.lamTot[0])
  const max=Math.max(1,...d.theoNgay.map(n=>Math.max(n.xong,n.dat)))
  const goiY:Record<string,string>={
    HOC_IT_NGAY:t('Mình chọn hai buổi ngắn để học tuần tới nhé.','I could pick two short study sessions for next week.'),
    HOAN_NHIEU:t('Mình thử chia việc hay dời thành một bước 5 phút.','I’ll try five minutes on a task I keep putting off.'),
    SAP_TRAN_NGHI:t('Mình xem lịch lớp và đặt nhắc trước giờ học nhé.','I’ll check my timetable and set a reminder before class.'),
    DAT_QUA_NHIEU:t('Tuần sau, mỗi ngày mình chọn một việc chính thôi.','Next week I’ll pick one main task a day.'),
    DEU_TAY:t('Mình đã giữ được nhịp. Tuần sau cứ thế nhé!','I found a steady rhythm. I’ll keep it going next week.'),
    TUAN_TRONG:t('Mình bắt đầu lại bằng một việc chỉ mất 5 phút nhé.','I can start fresh with one five-minute task.'),
  }
  const trong=d.goiY.some(y=>y.ma==='TUAN_TRONG') || ![v.dat,v.xong,l.co,l.vang,l.phep,l.chuaCham,d.phutTapTrung,d.ngoaiNguPhut].some(Boolean)
  const loiMo=ten?t(`Mình đã hoàn thành “${ten}”.`,`I finished “${ten}”.`):
    trong?t('Tuần này mình chưa ghi lại gì.','A quiet week in my journal.'):
    l.co?t(`Mình đã đi học ${l.co} buổi.`,`I attended ${l.co} ${l.co===1?'class':'classes'}.`):
    t('Mình dành một phút nhìn lại nhé.','I’ll take a minute to look back.')
  const y=trong?[goiY.TUAN_TRONG]:d.goiY.map(g=>goiY[g.ma]).filter(Boolean).slice(0,2)
  const fields={
    tuHao:t('Mình tự hào điều gì?','What am I proud of?'),
    vuong:t('Mình vướng ở đâu?','What got in the way?'),
    tuanSau:t('Tuần sau, việc quan trọng nhất là gì?','What matters most next week?')
  }
  return <div className={c.columns+' '+s.reveal}>
    <section>
      <div className={c.opening}>
        <img key={String(mung)} data-happy={mung} src={anh({than:h.nhanVat.than,trangThai:mung?'KHOE':'THUONG'})} alt={h.nhanVat.ten}/>
        <h2>{loiMo}</h2>
      </div>
      <p><b>{v.xong}/{v.dat}</b> {t('việc đã xong','tasks done')} · {t(`Tuần trước xong ${v.truoc}`,`${v.truoc} done last week`)}</p>
      <div className={c.chart} role="group" aria-label={t('Việc đã xong trên số đã đặt','Tasks completed out of planned')}>
        {d.theoNgay.map(({ngay,xong,dat},i)=><div key={ngay}>
          <small>{xong}/{dat}</small>
          <div className={c.barTrack} aria-hidden><i style={{height:100*Math.max(xong,dat)/max+'%'}}/><b style={{height:100*xong/max+'%'}}/></div>
          <small>{tenThu(i,t)}</small>
        </div>)}
      </div>
      <p>{t('Đã đi học','Classes attended')} <b>{l.co}/{l.co+l.vang+l.phep+l.chuaCham}</b>
        {!!l.chuaCham && t(` · ${l.chuaCham} buổi chưa chấm`,` · ${l.chuaCham} unmarked`)}</p>
      {!!y.length && <div className={s.line}>{y.map((text,i)=><p key={i}>{text}</p>)}</div>}
    </section>
    <form className={s.stack} onChange={()=>luu(false)} onSubmit={e=>{
      e.preventDefault()
      const f=new FormData(e.currentTarget)
      const close=(e.nativeEvent as SubmitEvent).submitter?.getAttribute('value')==='dong' && !dong
      const body=Object.fromEntries(Array.from(f,([key,value])=>[key,String(value).trim()||null] as const)
        .filter(([key,value])=>value!==null || (key==='nhanXetClaude'?d.nhanXetClaude:d.traLoi[key as keyof typeof fields])))
      run(async()=>{
        const saved=await api('PUT /tuan/:thuHai',{thuHai:d.tuan,body:{...body,...(close && {dong:true})}})
        if(close && saved.dongLuc)vui(true)
        if(!saved.nhanXetClaude?.trim())them(false)
        luu(true)
      })
    }}>
      {(Object.keys(fields) as (keyof typeof fields)[]).map(k=><label key={k}>{fields[k]}
        <input disabled={pending} name={k} defaultValue={d.traLoi[k]||''} maxLength={k==='tuanSau'?500:1000}/>
      </label>)}
      {!dong && <small>{t('Đóng tuần sẽ đưa việc này vào thứ Hai','Closing adds this priority to Monday')} {hienNgay(ngaySau(d.tuan,7),t)}.</small>}
      {nhanXet?<label>{t('Nhận xét của Claude','Claude’s comments')}
        <textarea disabled={pending} name="nhanXetClaude" rows={3} defaultValue={d.nhanXetClaude||''} autoFocus={!d.nhanXetClaude}/>
      </label>:<button className={s.text} type="button" onClick={()=>them(true)}><Plus/>{t('Thêm nhận xét','Add comments')}</button>}
      {loi}
      <div className={s.row}>
        <button value="luu" className={s.secondary} disabled={pending||daLuu}>{daLuu?t('Đã lưu','Saved'):t('Lưu','Save')}</button>
        {dong?<span role="status" className={s.row}>
          {mung && <img className={c.smallHappy} data-happy src={anh({than:h.nhanVat.than,trangThai:'KHOE'})} alt=""/>}
          <Check/>{mung?t('Mình đã khép lại tuần này rồi!','I wrapped up the week!'):t('Đã đóng tuần','Week closed')}</span>:
          <button className={s.primary} value="dong" disabled={pending}><Check/>{t('Đóng tuần','Close week')}</button>}
      </div>
    </form>
  </div>
}

export default function NhinTuan(){
  const {h}=useTrang()
  const t=useT()
  const [ngay,chon]=useState(tuanNhinLai(h.ngay))
  const q=useDoc('GET /tuan',{params:{ngay:thuHai(ngay)}})
  return <article className={c.weekReview}>
    <div className={s.heading}>
      <h1>{t('Đánh giá tuần','Weekly review')}</h1>
      <Link className={s.text} href="/dashboard?muc=phien-ban">← {t('Phiên bản','Versions')}</Link>
    </div>
    <DieuHuongTuan ngay={ngay} chon={chon} gioiHan/>
    <Tai q={q}/>
    {q.data && <NhatKy d={q.data} key={q.data.tuan}/>}
  </article>
}
