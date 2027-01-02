import { lazy, Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { BatteryFull, BatteryLow, BatteryMedium, BookOpen, CalendarDays, Check, Focus, Lightbulb, Mail, Play, Plus, Settings, Sparkles, Wallet } from 'lucide-react'
import { api, Hop, s, TienDo, useDoc, useGhi, useChu, useT, useTrang } from './chung'
import type { Canh } from './Phong'
import { BanHoc } from './BanHoc'
import { conLai, daXongNgay, gop, hienNgay, lyDo, ngaySau } from './tinh'
import { coLienKet, DongViec, SuaViec, ViecCu } from './Viec'
import { sauGiacNgu,viecBayGio } from './sinhHoat'
import { usePhut } from './usePhut'
import { sapToi } from './gioLich'
import { DaiNgay } from './DaiNgay'
import type { Viec } from './types'
import { tenBan } from './troLy'

const OnLai=lazy(()=>import('./HieuBai').then(m=>({default:m.OnLai})))
const TinNhom=lazy(()=>import('./NhomHoc'))
const NhoGiup=lazy(()=>import('./NhoGiup'))
function Nhom(){
  const {h}=useTrang()
  const t=useT()
  const [open,mo]=useState(false)
  const [nhap,dat]=useState('')
  const tin=h.tinMoi
  return <section className={s.group}>
    {tin && <button className={s.news} aria-label={t('Nhóm học của mình','My study group')+' · '+tenBan[tin.tu]+' · '+tin.chu} onClick={()=>mo(true)}>
      <img width="44" height="44" alt="" src={tin.tu==='cuongmini'?'/mascots/3d/cuongmini-THUONG.webp':tin.tu==='gpt'?'/images/bots/codex-x.svg':'/images/bots/claude-mini.svg'}/>
      <span className={s.message}>
        <b>{tenBan[tin.tu]}</b>
        <time dateTime={tin.createdAt}>{new Date(tin.createdAt).toLocaleTimeString(t('vi-VN','en-GB'),{hour:'2-digit',minute:'2-digit',timeZone:h.hoSo.timezone})}</time>
        <span>{tin.chu}</span>
      </span>
    </button>}
    <form onSubmit={e=>{
      e.preventDefault()
      dat(String(new FormData(e.currentTarget).get('chu')).trim())
    }}>
      <label>{t('Nhờ CuongMini nhớ giúp','Ask CuongMini to remember')}
        <input name="chu" required maxLength={500} placeholder={t('Mai 8h tối học kana 30 phút','Tomorrow at 8 pm study kana 30 min')}/>
      </label>
      <button className={s.text}>{t('Xem lại','Review')} →</button>
    </form>
    <Suspense fallback={<span role="status">{t('Đang tải…','Loading…')}</span>}>
      {open && <TinNhom close={()=>mo(false)}/>}
      {nhap && <NhoGiup chu={nhap} close={()=>dat('')}/>}
    </Suspense>
  </section>
}

function MoBai({v}:{v:Viec}){
  const t=useT()
  if(!coLienKet(v.linkUrl))return null
  return <a className={s.secondary} href={v.linkUrl!} target="_blank" rel="noopener noreferrer">
    <BookOpen/>{t('Mở bài','Open lesson')}
  </a>
}

function DongHo({v}:{v:Viec}){
  const t=useT()
  const {mung}=useTrang()
  const {pending,run,loi}=useGhi()
  const start=v.focusStartedAt!
  const [left,setLeft]=useState(()=>conLai(start,Date.now()))
  useEffect(()=>{
    const tick=()=>setLeft(conLai(start,Date.now()))
    const id=setInterval(tick,500)
    document.addEventListener('visibilitychange',tick)
    return ()=>{clearInterval(id);document.removeEventListener('visibilitychange',tick)}
  },[start])
  const action=(hanhDong:string)=>api('POST /viec/:id/tap-trung',{id:v.id,body:{hanhDong}})
  return <>
    {left?<strong className={s.clock} role="timer">{Math.floor(left/60)}:{String(left%60).padStart(2,'0')}</strong>:
      <p role="status">{t('Đủ 5 phút rồi. Mình làm tiếp hay xong?','Five minutes up. Am I done or shall I keep going?')}</p>}
    <div className={s.row}>
      {!left && <button className={s.primary} disabled={pending} onClick={()=>run(async()=>{
        await action('dung');await action('bat-dau')
      })}>{t('Thêm 5 phút','Another 5 min')}</button>}
      <button className={left?s.primary:s.secondary} disabled={pending}
        onClick={()=>run(async()=>mung(await api('POST /viec/:id/xong',{id:v.id,body:{xong:true}})))}>
        <Check/>{t('Xong rồi','Done')}</button>
      <MoBai v={v}/>
      <button disabled={pending} onClick={()=>run(()=>action('dung'))}>{t('Dừng','Stop')}</button>
    </div>{loi}
  </>
}

function BayGio({them,canh}:{them:()=>void;canh?:Canh}){
  const {h}=useTrang()
  const t=useT()
  const chu=useChu()
  const q=useDoc('GET /goc')
  const {run,pending,loi}=useGhi()
  const het=daXongNgay(h)
  const v=het?undefined:h.viecTiep?.viec
  const tap=v?.focusStartedAt
  const now=usePhut(h.hoSo.timezone)
  const [ghi,mo]=useState(false)
  const [thuc,vanLam]=useState(false)
  const muc=viecBayGio(now,h.lich?.homNay||[],{...h.hoSo,tap:tap?v:null,viec:h.viec})
  const lop=muc.lop
  const {sangNay,muc:dauNgay}=sauGiacNgu(now.gio,h.hoSo,h.lich?.homNay||[],h.lich?.ngayMai||[])
  useEffect(()=>{if(muc.ma!=='NGU')vanLam(false)},[muc.ma])
  return <section className={s.hero}>
    <div className={s.intro}>
      {lop?<><div className={s.eyebrow}><CalendarDays/>{muc.ma==='LOP'?t('Đang ở lớp','In class'):t('Sắp vào lớp','Class soon')}</div>
        <h2>{chu(lop.tieuDe)}</h2>
        <p>{[lop.phong,lop.batDau,lop.ketThuc && t('Tan lúc ','Ends at ')+lop.ketThuc].filter(Boolean).join(' · ')}</p>
        <button className={s.primary} onClick={()=>mo(true)}>{t('Ghi nhanh ý thầy cô dặn','Jot down a class reminder')}</button>
        {ghi && <Hop title={chu(lop.tieuDe)} close={()=>mo(false)}>
          <form className={s.stack} onSubmit={e=>{
            e.preventDefault()
            const title=String(new FormData(e.currentTarget).get('y')).trim()
            run(async()=>{await api('POST /viec',{body:{title,category:'SCHOOL',date:h.ngay,note:chu(lop.tieuDe)}});mo(false)})
          }}>
            <label>{t('Thầy cô dặn gì?','What did your teacher say?')}<input name="y" autoFocus required maxLength={500} pattern=".*\S.*"/></label>
            {loi}<button className={s.primary} disabled={pending}>{t('Lưu thành việc','Save as a task')}</button>
          </form>
        </Hop>}
      </>:muc.ma==='NGU'&&!thuc?<><h2>{sangNay?t('Khuya rồi, sáng mình làm tiếp','It’s late. Let’s continue in the morning.'):t('Khuya rồi, mai mình làm tiếp','It’s late. Let’s continue tomorrow.')}</h2>
        <p>{dauNgay?[
          sangNay?(dauNgay.batDau && dauNgay.batDau<'12:00'?t('Sáng nay','This morning'):t('Hôm nay','Today')):t('Ngày mai','Tomorrow'),
          dauNgay.batDau,chu(dauNgay.tieuDe),dauNgay.phong
        ].filter(Boolean).join(' · '):sangNay?t('Hôm nay chưa có lịch.','Today is open.'):t('Ngày mai chưa có lịch.','Tomorrow is open.')}</p>
        <button className={s.text} onClick={()=>vanLam(true)}>{t('Mình vẫn muốn làm','I still want to work')}</button>
      </>:<>
      <div className={s.eyebrow}><Focus/>{het?t('Đã xong hôm nay','All done today'):tap?t('Đang tập trung','Focusing'):t('Việc bây giờ','Right now')}</div>
      <h2 title={chu(v?.title)}>{chu(v?.title) || (het?t('Mình làm xong rồi. Nghỉ thôi.','I’m all done. Time to rest.'):t('Bắt đầu bằng một việc nhỏ','I’ll start with one small task'))}</h2>
      {v && h.viecTiep && !tap && <p>{lyDo(h.viecTiep.lyDo,t)}</p>}
      {v && tap && <DongHo v={v} key={tap}/>}
      {!tap && <div className={s.row}>
        {het && <button className={s.primary} onClick={()=>{
          const field=document.getElementById('pt-learned')
          field?.focus({preventScroll:true})
          field?.scrollIntoView({block:'center'})
        }}><Sparkles/>{t('Khép lại hôm nay','Wrap up today')}</button>}
        {!v?<button className={het?s.secondary:s.primary} onClick={them}><Plus/>{t('Thêm việc','Add task')}</button>:
          <button className={s.primary} disabled={pending} onClick={()=>run(()=>api('POST /viec/:id/tap-trung',{id:v.id,body:{hanhDong:'bat-dau'}}))}>
            <Play fill="currentColor"/>{t('Bắt đầu 5 phút','Start 5 min')}</button>}
        {v && <MoBai v={v}/>}
        {v && <button disabled={pending} onClick={()=>run(()=>!h.viec.some(item=>item.id===v.id)?
          api('POST /viec-cu',{body:{id:v.id,chon:'DE_SAU'}}):
          api('PATCH /viec/:id',{id:v.id,body:{date:ngaySau(h.ngay,1)}}))}>{t('Để sau','Later')}</button>}
      </div>}{loi}</>}
    </div>
    <BanHoc g={q.data} canh={canh} het={het}/>
  </section>
}
function GhiLai({end=false}:{end?:boolean}){
  const {h:{ngay,ngayNay:d}}=useTrang()
  const t=useT()
  const field=end?'learned':'answer'
  const [value,setValue]=useState(d[field]||'')
  const {run,pending,loi}=useGhi()
  const saved=!!d[field] && value===d[field]
  return <form className={s.line} onSubmit={e=>{
    e.preventDefault()
    run(()=>api('PUT /ngay/:ngay',{ngay,body:{[field]:value,...(end && {closed:true})}}))
  }}>
    <h2 className={s.row}>{end?<Sparkles/>:<Lightbulb/>}{end?t('Khép lại hôm nay','Wrap up today'):t('Một phút động não','One minute to reflect')}</h2>
    <label>{end?t('Hôm nay mình học được gì?','What did I learn today?'):t(d.cauHoi.vi,d.cauHoi.en)}
      <textarea id={'pt-'+field} rows={2} placeholder={t('Viết vài dòng cho mình…','A few words for myself…')} maxLength={4000} value={value} onChange={e=>setValue(e.target.value)}/>
    </label>
    {loi}<button className={s.text} disabled={pending||saved||!value.trim()}>{saved?t('Đã lưu','Saved'):t('Lưu vào phiên bản','Save to version')}</button>
  </form>
}
function CanDeY(){
  const {h}=useTrang()
  const t=useT()
  const chu=useChu()
  const cu=h.viecCuKyTruoc
  const sap=sapToi(h.sapHan,cu,!!h.tien,h.nhanVat.thuToiHan)
  return <aside className={s.aside}><section className={s.attention}>
    <h2>{t('Sắp tới','Coming up')}</h2>
    {!sap.length && !cu && !h.tien && !h.nhanVat.thuToiHan && <p>{t('Chưa có hạn nào trong 7 ngày tới.','Nothing due in the next 7 days.')}</p>}
    {sap.map(({loai,id,href,title,con,ngay},i)=>{
      const text=<><i><CalendarDays/></i><span>{chu(title)} · {con===1?t('ngày mai','tomorrow'):con===0?t('hôm nay','today'):con<0?t('đã qua hạn','overdue'):hienNgay(ngay,t)}</span></>
      const link=loai==='COT_MOC'?'/dashboard?muc=muc-tieu':href
      return link && /^(\/[^/\\]|https:\/\/)/.test(link)?<a key={i} className={s.notice} href={link}>{text}</a>:<div className={s.notice} key={loai+id+i}>{text}</div>
    })}
    {cu>0 && <button className={s.text} onClick={()=>{
      const el=document.querySelector<HTMLDetailsElement>('#pt-viec-cu')
      if(el){el.open=true;el.querySelector('summary')?.focus();el.scrollIntoView({block:'nearest'})}
    }}>{t(`Còn ${cu} việc cũ từ kỳ trước`,`${cu} ${cu===1?'task':'tasks'} from last term`)} →</button>}
    {h.tien && <Link className={s.notice} href="/dashboard?muc=tien"><i><Wallet/></i>
      {t(`${h.tien.soKhoan} khoản đến hạn trong 3 ngày`,`${h.tien.soKhoan} ${h.tien.soKhoan===1?'payment':'payments'} due within 3 days`)}</Link>}
    {h.nhanVat.thuToiHan>0 && <Link className={s.notice} href="/dashboard?muc=phien-ban"><Mail/>{t('Mở thư mình đã viết','Read my letter')}</Link>}
    </section><GhiLai/><GhiLai end/>
  </aside>
}
export function HomNay({canh,caiDat}:{canh?:Canh;caiDat:()=>void}){
  const {h}=useTrang()
  const t=useT()
  const [more,setMore]=useState(false)
  const [add,setAdd]=useState(false)
  const {run,loi,pending}=useGhi()
  const {ngayNay:{energy},vong:{xong,tong},muc}=h
  const date=new Date(h.ngay).toLocaleDateString(t('vi-VN','en-US'),{timeZone:'UTC',weekday:'long',day:'numeric',month:'long'})
  const tasks=gop(h.viec,daXongNgay(h)?null:h.viecTiep)
  const limit=energy===1?1:energy===3?5:3
  const firstDone=tasks.findIndex(v=>v.done)
  const visible=more?tasks:tasks.filter((_,i)=>i<limit || i===firstDone)
  const xp=h.daLam.reduce((sum,e)=>sum+e.xp,0)
  return <>
    <div className={s.heading}>
      <div className={s.day}>
        <h1>{date.charAt(0).toUpperCase()+date.slice(1)}</h1>
        <div className={s.dayTools}>
          <Link className={s.square} href="/dashboard/lich" aria-label={t('Lịch trong ngày','Day planner')}><CalendarDays/></Link>
          <button className={s.square} onClick={caiDat} aria-label={t('Cài đặt','Settings')}><Settings/></button>
        </div>
        <Link href="/dashboard?muc=phien-ban" className={s.level}>
          {t('Phiên bản','Version')} {h.phienBan}, {t('mức','level')} {muc.level} · {muc.xp} XP
          <TienDo value={muc.trongMuc} max={muc.canMuc}/>
        </Link>
      </div>
      <div className={s.energy}><span>{t('Sức hôm nay','Energy')}</span>
        <div>{[BatteryLow,BatteryMedium,BatteryFull].map((Icon,i)=>
          <button key={i} aria-pressed={energy===i+1} disabled={pending} onClick={()=>run(()=>api('PUT /ngay/:ngay',{ngay:h.ngay,body:{energy:i+1}}))}>
            <Icon/>{[t('Mệt','Low'),t('Vừa','Okay'),t('Khoẻ','High')][i]}
          </button>)}</div>
      </div>
    </div>{loi}
    <BayGio them={()=>setAdd(true)} canh={canh}/>
    {h.onLai && <Suspense fallback={null}><OnLai key={h.onLai.viecId} bai={h.onLai}/></Suspense>}
    <DaiNgay/>
    <Nhom/>
    <div className={s.split} data-today data-short={visible.length<=2}>
      <section className={s.todayList}>
        <div className={s.listBody}>
        <div className={s.between}>
          <div className={s.row}><h2>{t('Việc hôm nay','Today’s tasks')}</h2>
            <svg viewBox="0 0 24 24" aria-hidden fill="none" strokeWidth="3">
              <circle cx="12" cy="12" r="9" stroke="var(--c-surface-2)"/>
              <circle cx="12" cy="12" r="9" stroke="var(--c-accent)" pathLength="100" strokeLinecap="round" style={{strokeDasharray:100*xong/(tong||1)+' 100'}} transform="rotate(-90 12 12)"/>
            </svg><small aria-live="polite">{xong}/{tong}</small></div>
          <button className={s.text} onClick={()=>setAdd(true)}><Plus/>{t('Thêm việc','Add task')}</button>
        </div>
        {add && <div className={s.line}><SuaViec close={daThem=>{setAdd(false);if(daThem)setMore(true)}}/></div>}
        {visible.map(v=><DongViec key={v.id} v={v}/>)}
        {!tasks.length && <p>{t('Chưa có việc nào. Mình muốn thử gì trong 5 phút?','No tasks yet. What could I try for five minutes?')}</p>}
        {(more || visible.length<tasks.length) && <button onClick={()=>setMore(!more)}>
          {more?t('Thu gọn','Show less'):t(`Xem thêm ${tasks.length-visible.length} việc`,`Show ${tasks.length-visible.length} more`)}</button>}
        </div>
        <Link className={s.growth} href="/dashboard?muc=phien-ban"><Sparkles/><span><b>{t('Hôm nay mình lớn thêm gì?','How did I grow today?')}</b> {t(`Xong ${xong} việc, thêm ${xp} XP.`,`${xong} completed, +${xp} XP.`)}</span></Link>
        <div className={s.archives}><ViecCu/></div>
      </section>
      <CanDeY/>
    </div>
  </>
}
