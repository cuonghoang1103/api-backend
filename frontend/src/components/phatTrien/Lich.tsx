import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react'
import { useSearchParams } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus } from 'lucide-react'
import { lichHocApi } from '@/lib/api'
import { mauMon } from '@/lib/lich/chung'
import { Hop, s, Tai, useChu, useDoc, useGhi, useKey, useT, useTrang } from './chung'
import { coLienKet, SuaViec } from './Viec'
import { DieuHuongTuan } from './DieuHuongTuan'
import { hienNgay, ngaySau } from './tinh'
import { phut, theoGio } from './gioLich'
import { hhmm, tenThu, thuHai, xepCot } from './tinhTuan'
import { usePhut } from './usePhut'
import type { MucLich, TuanLich } from './types'
import c from './lich.module.css'

const SoanLich=lazy(()=>import('@/app/dashboard/SoanLich'))
const gio=(m:MucLich)=>[m.batDau,m.ketThuc].filter(Boolean).join('–')
const px=1.2 // 72 px/giờ
type Hen={ngay:string;gio:string}
type Chon={mo:(m:MucLich)=>void;them:(hen:Hen)=>void}

function ChiTiet({m,nghi,close}:{m:MucLich;nghi:TuanLich['nghi'];close:()=>void}){
  const t=useT(),chu=useChu()
  const {run,loi,pending}=useGhi()
  const con=nghi.find(n=>n.mon===m.tieuDe)?.conDuoc
  const dd=[['co','CO',t('Có mặt','Present')],['vang','VANG',t('Vắng','Absent')],['phep','PHEP',t('Có phép','Excused')]] as const
  return <Hop title={chu(m.tieuDe)} close={close}>
    <p>{[hienNgay(m.ngay,t,true),gio(m),m.phong,chu(m.phu)].filter(Boolean).join(' · ')}</p>
    {m.chongGio && <p className={c.warn}>{t('Trùng giờ với một mục khác.','Overlaps another event.')}</p>}
    {m.loai==='LOP' && <>
      <h3>{t('Điểm danh','Attendance')}</h3>
      <div className={s.row}>
        {dd.map(([status,k,label])=><button key={k} className={m.trangThai===k?s.primary:s.secondary}
          aria-pressed={m.trangThai===k} disabled={pending} onClick={()=>run(async()=>{
            await lichHocApi.cham(m.id,m.ngay,status)
            close()
          })}>{label}</button>)}
      </div>
      <p>{con===undefined?t('Chưa có số buổi được nghỉ còn lại.','Remaining absences are unavailable.'):
        t(`Mình còn được nghỉ ${con} buổi môn này.`,`${con} ${con===1?'absence':'absences'} left for this subject.`)}</p>
    </>}
    {coLienKet(m.href) && <a className={s.text} href={m.href!}>{t('Mở chi tiết','Open details')} →</a>}
    {loi}
  </Hop>
}

function Muc({m,mo,style}:{m:MucLich;mo:Chon['mo'];style?:CSSProperties}){
  const t=useT(),chu=useChu()
  const tt={CHUA:'',CO:t('Có mặt','Present'),VANG:t('Vắng','Absent'),PHEP:t('Có phép','Excused'),XONG:t('Đã xong','Done')}[m.trangThai]
  const trung=m.chongGio?t('Trùng giờ','Overlap'):''
  const ten=chu(m.tieuDe)
  const text=[ten,hienNgay(m.ngay,t),gio(m),m.phong,chu(m.phu),tt,trung].filter(Boolean).join(' · ')
  const mau=m.loai==='LOP'?mauMon(m.tieuDe,m.mau):m.loai==='THI'?'var(--c-warning)':'var(--violet)'
  return <button className={c.event} data-timed={!!style} style={{...style,'--mau':mau} as CSSProperties}
    onClick={()=>mo(m)} aria-label={text} title={text}>
    <strong>{ten}</strong>
    {trung && <span className={c.warn}>{trung}</span>}
    <span>{gio(m)||t('Chưa đặt giờ','Any time')}</span>
    {m.phong && <span>{m.phong}</span>}
    {tt && <span>{tt}</span>}
  </button>
}

function Luoi({ds,mo,them}:{ds:TuanLich['ngay']} & Chon){
  const t=useT()
  const {h}=useTrang()
  const now=usePhut(h.hoSo.timezone)
  const cot=ds.map(d=>xepCot(d.muc,40))
  const tatCa=cot.flat()
  const tu=Math.min(7,...tatCa.map(x=>Math.floor(x.tu/60)))*60
  const den=Math.min(24,Math.max(21,...tatCa.map(x=>Math.ceil(x.den/60))))*60
  const cao=(Math.max(den,...tatCa.map(x=>x.den))-tu)*px
  const luc=(phut(now.gio)-tu)*px
  const rong=cot.map(arr=>Math.max(1,...arr.map(x=>x.tong))*52)
  return <div className={c.desktop}>
    <div className={c.grid} style={{gridTemplateColumns:'52px '+rong.map(w=>'minmax('+w+'px,1fr)').join(' ')}}>
      <div/>
      {ds.map((d,i)=><div className={c.weekday} key={d.ngay} data-today={d.ngay===h.ngay}>
        <small>{tenThu(i,t)}</small> <b>{hienNgay(d.ngay,t)}</b>
      </div>)}
      {ds.some(d=>d.muc.some(m=>!m.batDau)) && <>
        <small className={c.any}>{t('Chưa đặt giờ','Any time')}</small>
        {ds.map(d=><div className={c.free} key={d.ngay}>
          {d.muc.filter(m=>!m.batDau).map(m=><Muc key={m.khoa} mo={mo} m={m}/>)}
        </div>)}
      </>}
      <div className={c.hours}>{Array.from({length:(den-tu)/60},(_,i)=><small key={i}>{hhmm(tu+i*60)}</small>)}</div>
      {ds.map((d,i)=><div key={d.ngay} className={c.track} data-today={d.ngay===h.ngay} style={{height:cao}}>
        <button className={c.blank} aria-label={t('Thêm việc ngày ','Add task on ')+hienNgay(d.ngay,t,true)}
          onClick={e=>{
            const y=e.clientY-e.currentTarget.getBoundingClientRect().top
            const n=e.detail?tu+15*Math.floor(y/(px*15)):540
            them({ngay:d.ngay,gio:hhmm(Math.max(0,Math.min(1425,n)))})
          }}/>
        {cot[i].map(({m,tu:bat,den:het,cot:k,tong})=><Muc key={m.khoa} m={m} mo={mo}
          style={{top:(bat-tu)*px,height:(het-bat)*px-3,left:(100*k/tong)+'%',width:'calc('+100/tong+'% - 3px)'}}/>)}
        {d.ngay===now.ngay && luc>=0 && luc<cao && <i className={c.now} style={{top:luc}}/>}
      </div>)}
    </div>
  </div>
}

function TungNgay({ds,ngay,chon,mo,them}:{ds:TuanLich['ngay'];ngay:string;chon:(d:string)=>void} & Chon){
  const t=useT()
  const {h}=useTrang()
  const ref=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const el=ref.current
    const selected=el?.querySelector<HTMLElement>('[aria-pressed=true]')
    if(el && selected)el.scrollLeft=selected.offsetLeft+(selected.offsetWidth-el.clientWidth)/2
  },[ngay])
  const muc=ds.find(d=>d.ngay===ngay)?.muc||[]
  return <div className={c.mobile}>
    <div ref={ref} className={c.strip}>
      {ds.map((d,i)=><button key={d.ngay} onClick={()=>chon(d.ngay)} aria-pressed={ngay===d.ngay}
        aria-current={d.ngay===h.ngay?'date':undefined} aria-label={tenThu(i,t)+' '+hienNgay(d.ngay,t,true)}>
        {tenThu(i,t)}<b>{d.ngay.slice(-2)}</b></button>)}
    </div>
    {!muc.length && <p>{t('Ngày này còn trống.','This day is open.')}</p>}
    {[...muc].sort(theoGio).map(m=><Muc key={m.khoa} m={m} mo={mo}/>)}
    <button className={c.open} onClick={()=>them({ngay,gio:'09:00'})}><Plus/>{t('Thêm vào ngày này','Add to this day')}</button>
  </div>
}

export default function Lich(){
  const t=useT(), chu=useChu()
  const {h}=useTrang()
  const mai=useSearchParams().get('ngay')==='mai'
  const [ngay,chon]=useState(mai?ngaySau(h.ngay,1):h.ngay)
  const [hen,them]=useState<Hen>()
  const [muc,mo]=useState<MucLich>()
  const [sua,soan]=useState(false)
  const client=useQueryClient(),key=useKey()
  const q=useDoc('GET /lich',{params:{tu:thuHai(ngay)}})
  const ds=q.data?.ngay
  const trung=ds?.flatMap(d=>d.muc).filter(m=>m.chongGio)
  return <section className={c.calendar}>
    <div className={s.heading}>
      <h1>{t('Lịch','Calendar')}</h1>
      <div className={s.row}>
        <button className={s.text} onClick={()=>soan(true)}><Pencil/>{t('Sửa thời khoá biểu','Edit timetable')}</button>
        <button className={s.primary} onClick={()=>them({ngay,gio:'09:00'})}><Plus/>{t('Thêm việc','Add task')}</button>
      </div>
    </div>
    <div className={s.between}>
      <DieuHuongTuan ngay={ngay} chon={chon}/>
      <small>{h.hoSo.timezone}</small>
    </div>
    <Tai q={q}/>
    {!!trung?.length && <p role="status" className={c.warn}>{t('Trùng giờ','Overlap')} · {trung.map(m=>chu(m.tieuDe)).join(', ')}</p>}
    {ds && <div className={s.reveal} key={q.data?.tu}>
      <Luoi ds={ds} mo={mo} them={them}/>
      <TungNgay ds={ds} ngay={ngay} chon={chon} mo={mo} them={them}/>
    </div>}
    {hen && <Hop title={t('Thêm việc','Add task')} close={()=>them(undefined)}>
      <SuaViec hen={hen} close={()=>them(undefined)}/>
    </Hop>}
    {muc && q.data && <ChiTiet m={muc} nghi={q.data.nghi} close={()=>mo(undefined)}/>}
    {sua && <Suspense fallback={<p role="status">{t('Đang tải…','Loading…')}</p>}>
      <SoanLich onDong={()=>soan(false)} onXong={()=>void client.invalidateQueries({queryKey:key})}/>
    </Suspense>}
  </section>
}
