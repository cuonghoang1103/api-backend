import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, Download, House, Mail } from 'lucide-react'
import { api, s, Hop, Tai, TienDo, useDoc, useGhi, useKey, useT, useTrang } from './chung'
import { anh, chang, hienNgay, loai, ngaySau, thangSau, trongKy } from './tinh'
import { AnhBan, gioPhong, useAnhBan, useThe3D } from './Phong'
import type { DuLieu, NhanVat, PhienBan as Ban, SoSanh, SuKien, ThuDaMo } from './types'

function Thu({close}:{close:()=>void}){
  const t=useT()
  const {h}=useTrang()
  const q=useDoc('GET /thu')
  const {run,pending,loi}=useGhi()
  const [opened,setOpened]=useState<ThuDaMo>()
  const [when,setWhen]=useState('30')
  const [body,setBody]=useState('')
  return <Hop close={close} title={t('Thư cho mình mai sau','Letters to my future self')}>
    {opened?<article className={s.stack}><p className={s.writing}>{opened.body}</p>
      <button onClick={()=>setOpened(undefined)}>{t('Quay lại','Back')}</button></article>:
    <>
      <form className={s.stack} onSubmit={e=>{
        e.preventDefault()
        const f=new FormData(e.currentTarget)
        const date=when==='level'?{openLevel:Number(f.get('level'))}:{afterDays:Number(when)}
        run(async()=>{await api('POST /thu',{body:{body,...date}});setBody('')})
      }}>
        <label>{t('Viết cho mình','Write a letter')}<textarea value={body} onChange={e=>setBody(e.target.value)} maxLength={10000} required rows={5}/></label>
        <label>{t('Mở thư','Open')}<select value={when} onChange={e=>setWhen(e.target.value)}>
          {[30,90,365].map(d=><option value={d} key={d}>{t(`Sau ${d} ngày`,`In ${d} days`)}</option>)}
          <option value="level">{t('Khi lên mức','At level')}</option>
        </select></label>
        {when==='level' && <label>{t('Mức','Level')}<input type="number" min={h.muc.level+1} name="level" required/></label>}
        <button className={s.primary} disabled={pending||!body.trim()}>{t('Cất thư','Seal letter')}</button>
      </form>
      {loi}<Tai q={q}/>
      {q.data?.map(item=><div className={s.item} key={item.id}>
        <span>{t('Thư ngày','Written on')} {hienNgay(item.createdAt,t,true,h.hoSo.timezone)}
          <small>{item.openOn?t('Ngày mở ','Open on ')+hienNgay(item.openOn,t,true):t('Khi lên mức ','At level ')+item.openLevel}</small>
        </span>
        {(item.toiHan||item.openedAt) && <button className={s.text} disabled={pending}
          onClick={()=>run(async()=>setOpened(await api('POST /thu/:id/mo',{id:item.id})))}>
          {item.openedAt?t('Đọc lại','Read again'):t('Mở thư','Open')}</button>}
      </div>)}
    </>}
  </Hop>
}

function The({n,b}:{n:NhanVat;b:Ban}){
  const t=useT()
  const {run,pending,loi}=useGhi()
  const [open,setOpen]=useState(false)
  const ds=[...b.moi,...b.totHon,...b.daSua].filter(e=>e.category!=='MONEY'&&!/[$€¥£₫]|USD|VND|VNĐ|\d[\d., ]*(?:đ|k\b|tr\b|triệu|nghìn|ngàn)|\d{4,}/iu.test(e.title)).slice(0,3)
  const label=t('Phiên bản ','Version ')+b.phienBan
  const url=useThe3D(open,n,b.phienBan,ds.map(e=>e.title))
  async function save(){
    const a=document.createElement('a')
    a.download='Phien-ban-'+b.ngay+'.png'
    if(url){a.href=url;a.click();return}
    const cv=document.createElement('canvas')
    cv.width=960;cv.height=1200
    const c=cv.getContext('2d')!
    const img=new Image()
    img.src=anh(n)
    await img.decode()
    const g=c.createLinearGradient(0,0,960,1200)
    g.addColorStop(0,'#e5dfff');g.addColorStop(1,'#ffefe5')
    c.fillStyle=g;c.fillRect(0,0,960,1200)
    c.drawImage(img,160,55,640,640)
    c.textAlign='center';c.fillStyle='#262038';c.font='700 50px "Be Vietnam Pro", Inter, sans-serif'
    c.fillText(n.ten,480,765,860)
    c.fillStyle='#553cca';c.font='600 32px "Be Vietnam Pro", Inter, sans-serif';c.fillText(label,480,834)
    c.fillStyle='#302746';c.font='500 30px "Be Vietnam Pro", Inter, sans-serif'
    ds.forEach((e,i)=>{
      let line=e.title
      while(c.measureText(line).width>810)line=line.slice(0,-1)
      c.fillText('✓  '+line+(line===e.title?'':'…'),480,940+i*70)
    })
    a.href=cv.toDataURL('image/png');a.click()
  }
  return <>
    <button className={s.secondary} onClick={()=>setOpen(true)}><Download/>{t('Thẻ phiên bản','Version card')}</button>
    {open && <Hop close={()=>setOpen(false)} title={label}>
      {url?<img className={s.png} src={url} alt={[n.ten,label,...ds.map(e=>e.title)].join(' · ')}/>:<div className={s.card}><img alt="" src={anh(n)}/><h2>{n.ten}</h2><b>{label}</b>{ds.map(e=><p key={e.id}>✓ {e.title}</p>)}</div>}
      {loi}<button disabled={pending} className={s.primary} onClick={()=>run(save,false)}><Download/>{t('Tải PNG','Download PNG')}</button>
    </Hop>}
  </>
}

function NhatKy({day}:{day:string}){
  const t=useT()
  const {h}=useTrang()
  const b=useDoc('GET /phien-ban/:ngay',{ngay:day})
  const nv=useDoc('GET /nhan-vat/:ngay',{ngay:day},day!==h.ngay)
  const n=day===h.ngay?h.nhanVat:nv.data
  const ban=b.data
  const note=ban?.ghiLai
  const groups=ban && [
    [t('Mới','New'),ban.moi],[t('Tốt hơn','Improved'),ban.totHon],
    [t('Đã sửa','Resolved'),ban.daSua],[t('Ghi lại','Recorded'),ban.ghiLai.tapTrung],
  ] as const
  return <section className={s.journal}>
    <Tai q={b}/>{day!==h.ngay && <Tai q={nv}/>}
    {n && ban && <>
      <div className={s.row}><img alt="" src={anh(n)}/><div><h2>{t('Phiên bản','Version')} {ban.phienBan}</h2>
        <small>{n.ten} · {chang(n.chang,t)}</small></div></div>
      {groups?.map(([name,ds],i)=>ds.length || (i===3 && (note?.answer||note?.learned))?
        <div key={name} className={s.line}><h3>{name}</h3>
          {ds.map(e=><p key={e.id}>{e.title} {e.minutes?'· '+e.minutes+' '+t('phút','min'):null}</p>)}
          {i===3 && note && <>
            {note.answer && <><small>{t(note.cauHoi.vi,note.cauHoi.en)}</small><p className={s.writing}>{note.answer}</p></>}
            {note.learned && <><small>{t('Hôm nay mình học được gì?','What did I learn today?')}</small><p className={s.writing}>{note.learned}</p></>}
          </>}
        </div>:null)}
      {!groups?.some(([,ds])=>ds.length) && !note?.answer && !note?.learned && <p>{t('Ngày này chưa có ghi chép.','No entries for this day yet.')}</p>}
      <The n={n} b={ban}/>
    </>}
  </section>
}

type Metric=SoSanh['chiSo'][number]['ma']
function ChiTiet({data,ma}:{data:SoSanh;ma:Metric}){
  const key=useKey()
  const t=useT()
  const client=useQueryClient()
  const q=useQuery({
    queryKey:[...key,'events',data.truoc.tu,data.nay.den],retry:false,staleTime:60000,
    refetchOnWindowFocus:false,refetchOnReconnect:false,networkMode:'always',
    queryFn:async({signal})=>{
      const result:SuKien[]=[]
      const days=new Set<string>()
      // Chỉ đọc lại dữ liệu cũ. Tín hiệu huỷ thuộc về hộp so sánh, không
      // gắn vào yêu cầu đang dùng chung với lịch hoặc nhật ký.
      function cache<T>(route:string,opt:object){
        const state=client.getQueryState<T>([...key,route,opt])
        return state && !state.isInvalidated && Date.now()-state.dataUpdatedAt<60000 ? state.data : undefined
      }
      for(let thang=data.truoc.tu.slice(0,7);thang<=data.nay.den.slice(0,7);thang=thangSau(thang,1)){
        signal.throwIfAborted()
        const params={thang}
        const list=cache<DuLieu['GET /phien-ban']>('GET /phien-ban',{params})
          ?? await api('GET /phien-ban',{params,signal})
        for(const {ngay,soLuong} of list){
          if(soLuong && ngay>=data.truoc.tu && ngay<=data.nay.den && days.size<60)days.add(ngay)
        }
      }
      const dates=[...days]
      for(let i=0;i<dates.length;i+=4){
        signal.throwIfAborted()
        const batch=await Promise.all(dates.slice(i,i+4).map(ngay=>
          cache<Ban>('GET /phien-ban/:ngay',{ngay}) ?? api('GET /phien-ban/:ngay',{ngay,signal})
        ))
        batch.forEach(b=>result.push(...b.moi,...b.totHon))
      }
      return result
    }
  })
  if(q.isFetching)return <p role="status">{t('Đang tải các việc trong hai kỳ…','Loading activities for both periods…')}</p>
  return <><Tai q={q}/>{q.data && <div className={s.pair}>{[data.nay,data.truoc].map(ky=>{
    const list=q.data.filter(e=>trongKy(e,ky,ma))
    return <div key={ky.tu}><b>{hienNgay(ky.tu,t,true)} – {hienNgay(ky.den,t,true)}</b>
      {list.map(e=><p key={e.id}>{hienNgay(e.ngay,t)} · {e.title}</p>)}
      {!list.length && <p>{t('Chưa có việc.','No entries.')}</p>}</div>
  })}</div>}</>
}
function SoSanh30({data}:{data:SoSanh}){
  const t=useT()
  const [ma,setMa]=useState<Metric>()
  const names={...loai(t),DISCIPLINE:t('Kỷ luật','Consistency')}
  const max=Math.max(1,...data.chiSo.flatMap(k=>[k.nay,k.truoc]))
  return <section className={s.line}>
    <h2>{t('Mình hôm nay so với 30 ngày trước','How I’ve changed in 30 days')}</h2>
    <p>{t('Chọn một dòng để xem những việc được tính trong hai kỳ.','Choose a row to see which activities counted in each period.')}</p>
    {data.chiSo.map(k=><button key={k.ma} className={s.compare} onClick={()=>setMa(k.ma)}>
      <b>{names[k.ma]}</b><span><TienDo value={k.nay} max={max}/><TienDo value={k.truoc} max={max}/></span>
      <span>{k.nay} {t('việc','now')}</span><small>{t('Trước đây','Before')} {k.truoc}</small><ChevronRight/>
    </button>)}
    {ma && <Hop title={names[ma]} close={()=>setMa(undefined)} wide><ChiTiet data={data} ma={ma}/></Hop>}
  </section>
}

function Lich({data}:{data:SoSanh}){
  const t=useT()
  const {h}=useTrang()
  const [day,setDay]=useState(h.ngay)
  const [month,setMonth]=useState(day.slice(0,7))
  const ds=data.cacBan
  const first=ds[0]?.ngay||h.ngay
  const frames=useAnhBan(ds,gioPhong(h.hoSo.timezone))
  const q=useDoc('GET /phien-ban',{params:{thang:month}})
  const key=useKey()
  const client=useQueryClient()
  // /phien-ban phân theo tháng. Lấy lần lượt để thanh kéo không nhảy qua cả
  // tháng trước khi hôm nay là mùng một. Dừng nếu rời mục.
  const history=useQuery({
    queryKey:[...key,'days',first,h.ngay],staleTime:60000,retry:false,
    queryFn:async({signal})=>{
      const result:string[]=[]
      for(let thang=h.ngay.slice(0,7);thang>=first.slice(0,7);thang=thangSau(thang,-1)){
        signal.throwIfAborted()
        const params={thang}
        const items=await client.fetchQuery({queryKey:[...key,'GET /phien-ban',{params}],staleTime:60000,retry:false,
          queryFn:()=>api('GET /phien-ban',{params})})
        for(const item of items)if(item.ngay>=first && item.ngay<=h.ngay)result.push(item.ngay)
      }
      return result
    }
  })
  const start=month+'-01'
  const length=new Date(ngaySau(thangSau(month,1)+'-01',-1)).getUTCDate()
  const offset=(new Date(start).getUTCDay()+6)%7
  const available=q.data?.map(x=>x.ngay).filter(d=>d>=first && d<=h.ngay)||[]
  const days=Array.from(new Set([...ds.map(x=>x.ngay),...history.data||[],...available,day])).sort()
  const index=days.indexOf(day)
  function select(d:string){
    if(!d)return
    setDay(d);setMonth(d.slice(0,7))
  }
  return <>
    <div className={s.moments}>{ds.map((b,i)=>
      <button key={b.ngay} aria-pressed={b.ngay===day} onClick={()=>select(b.ngay)}>
        <AnhBan n={b.nhanVat} frame={frames[i]}/>
        <b>{b.ngay===h.ngay?t('Hôm nay','Today'):i===0?t('Ngày đầu','First day'):t('30 ngày trước','30 days ago')}</b>
        <small>{hienNgay(b.ngay,t)} · {t('mức','level')} {b.goc.muc.level}</small>
      </button>)}</div>
    {history.isError && <Tai q={history}/>}
    <div className={s.scrub}>
      <button aria-label={t('Ngày trước','Previous day')} disabled={!index} onClick={()=>select(days[index-1])}><ChevronLeft/></button>
      <input type="range" aria-label={t('Kéo để xem phiên bản theo ngày','Browse versions by day')} aria-valuetext={hienNgay(day,t,true)}
        min="0" max={days.length-1} value={index} disabled={days.length<=1} onChange={e=>select(days[+e.target.value])}/>
      <button aria-label={t('Ngày sau','Next day')} disabled={index===days.length-1} onClick={()=>select(days[index+1])}><ChevronRight/></button>
    </div>
    <div className={s.review}>
      <NhatKy day={day}/>
      <section>
        <div className={s.between}>
          <h2>{t(`Tháng ${Number(month.slice(5))} năm ${month.slice(0,4)}`,new Date(start).toLocaleDateString('en-US',{year:'numeric',month:'long',timeZone:'UTC'}))}</h2>
          <div className={s.row}>
            <button className={s.square} disabled={month<=first.slice(0,7)} aria-label={t('Tháng trước','Previous month')} onClick={()=>setMonth(thangSau(month,-1))}><ChevronLeft/></button>
            <button className={s.text} onClick={()=>select(h.ngay)}>{t('Hôm nay','Today')}</button>
            <button className={s.square} disabled={month>=h.ngay.slice(0,7)} aria-label={t('Tháng sau','Next month')} onClick={()=>setMonth(thangSau(month,1))}><ChevronRight/></button>
          </div>
        </div>
        <Tai q={q}/>
        <div className={s.cal}>
          {t('T2 T3 T4 T5 T6 T7 CN','Mo Tu We Th Fr Sa Su').split(' ').map(x=><small key={x}>{x}</small>)}
          {Array.from({length},(_,i)=>{
            const d=ngaySau(start,i)
            return <button key={d} style={!i?{gridColumnStart:offset+1}:undefined} disabled={d<first || d>h.ngay}
              aria-label={hienNgay(d,t,true)+(available.includes(d)?t(' có dữ liệu',' with entries'):'')} aria-pressed={day===d} onClick={()=>select(d)}>
              {i+1}{available.includes(d) && <i/>}
            </button>
          })}
        </div>
      </section>
    </div>
    <SoSanh30 data={data}/>
  </>
}

export function PhienBan(){
  const t=useT()
  const {h,suaVai}=useTrang()
  const q=useDoc('GET /so-sanh')
  const [letters,setLetters]=useState(false)
  return <>
    <div className={s.heading}><h1>{t('Phiên bản của mình','My versions')}</h1>
      <div className={s.row}>
        <button className={s.text} onClick={()=>setLetters(true)}><Mail/>{t('Thư cho mình mai sau','Letters to my future self')} {h.nhanVat.thuToiHan||''}</button>
        <button onClick={suaVai}><House/>{t('Góc của mình','My room')}</button>
      </div>
    </div>
    {letters && <Thu close={()=>setLetters(false)}/>}
    <Tai q={q}/>{q.data && <Lich data={q.data}/>}
  </>
}
