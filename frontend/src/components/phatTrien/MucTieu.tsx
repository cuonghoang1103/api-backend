import { useState } from 'react'
import { Check, Pencil, Plus, Target } from 'lucide-react'
import { api, s, Hop, LuaChon, Tai, TienDo, useDoc, useGhi, useChu, useT, useTrang } from './chung'
import { Phong, gioPhong } from './Phong'
import { hienNgay, ngonNgu, kyNang, loai } from './tinh'
import { DongViec, SuaViec } from './Viec'
import type { MucTieuDayDu, GhiChuDayDu, CotMoc, Loai } from './types'

function SuaMucTieu({g,close,nextDream=false}:{g?:MucTieuDayDu;close:()=>void;nextDream?:boolean}){
  const t=useT()
  const chu=useChu()
  const [category,setCategory]=useState<Loai>(g?.category||'SCHOOL')
  const {run,loi,pending}=useGhi()
  return <Hop title={nextDream?t('Đặt ước mơ tiếp theo','Set my next dream'):g?t('Sửa mục tiêu','Edit goal'):t('Thêm mục tiêu','Add goal')} close={close}>
    <form className={s.stack} onSubmit={e=>{
      e.preventDefault()
      const f=new FormData(e.currentTarget)
      const body={title:g && f.get('title')===chu(g.title)?g.title:f.get('title'),category,categoryName:f.get('custom')||null,why:f.get('why')||null,
        targetDate:f.get('date')||null,horizon:nextDream?'DREAM':f.get('horizon'),status:nextDream?'ACTIVE':f.get('status'),language:f.get('language')||null,skill:f.get('skill')||null}
      // Khi thử lại, tiếp tục từ bước đã lưu để không nhân đôi mục tiêu.
      let id=g?.id,hasStep=false
      run(async()=>{
        if(!id || g)id=(await api(g?'PATCH /muc-tieu/:id':'POST /muc-tieu',{id,body})).id
        if(nextDream){
          if(!hasStep){
            await api('POST /muc-tieu/:id/cot-moc',{id,body:{title:f.get('first')}})
            hasStep=true
          }
          await api('PUT /ho-so',{body:{dreamText:body.title}})
        }
        close()
      })
    }}>
      <label>{t('Mình muốn làm gì?','What do I want to achieve?')}<input name="title" maxLength={200} required defaultValue={chu(g?.title)}/></label>
      {nextDream && <label>{t('Cột mốc đầu tiên','First milestone')}<input name="first" required maxLength={200}/></label>}
      <label>{t('Vì sao?','Why?')}<textarea rows={2} name="why" maxLength={4000} defaultValue={g?.why||''}/></label>
      <div className={s.pair}>
        {!nextDream && <label>{t('Thời gian','Horizon')}<select name="horizon" defaultValue={g?.horizon||'SHORT'}><LuaChon ds={{DREAM:t('Ước mơ','Dream'),LONG:t('Dài hạn','Long term'),SHORT:t('Ngắn hạn','Short term')}}/></select></label>}
        <label>{t('Ngày đích','Target date')}<input type="date" name="date" defaultValue={g?.targetDate||''}/></label>
        <label>{t('Nhóm','Category')}<select value={category} onChange={e=>setCategory(e.target.value as Loai)}><LuaChon ds={loai(t)}/></select></label>
        {!nextDream && <label>{t('Trạng thái','Status')}<select name="status" defaultValue={g?.status}><LuaChon ds={{ACTIVE:t('Đang làm','Active'),PAUSED:t('Tạm dừng','Paused'),DONE:t('Hoàn thành','Done'),DROPPED:t('Đã bỏ','Dropped')}}/></select></label>}
        {category==='CUSTOM' && <label>{t('Tên nhóm','Category name')}<input name="custom" maxLength={60} defaultValue={g?.categoryName||''} required/></label>}
        {category==='LANGUAGE' && <>
          <label>{t('Ngôn ngữ','Language')}<select name="language" defaultValue={g?.language||'en'}><LuaChon ds={ngonNgu(t)}/></select></label>
          <label>{t('Kỹ năng','Skill')}<select name="skill" defaultValue={g?.skill||''}><option value="">—</option><LuaChon ds={kyNang(t)}/></select></label>
        </>}
      </div>
      {loi}<button className={s.primary} disabled={pending}>{t('Lưu','Save')}</button>
    </form>
  </Hop>
}

function Goal({g}:{g:MucTieuDayDu}){
  const t=useT()
  const chu=useChu()
  const [edit,setEdit]=useState(false)
  const [task,setTask]=useState<number>()
  const [step,setStep]=useState<CotMoc|null>()
  const {run,pending,loi}=useGhi()
  const progress=g.tienDo
  return <details className={s.goal}>
    <summary><small>{chu(g.categoryName)||loai(t)[g.category]} {g.targetDate && ' · '+hienNgay(g.targetDate,t,true)}</small>
      <h3>{chu(g.title)}</h3>
      <small>{progress.xong}/{progress.tong} {progress.theo==='COT_MOC'?t('cột mốc','milestones'):t('việc','tasks')} · {progress.phanTram}%</small>
      <TienDo value={progress.phanTram}/>
    </summary>
    <div className={s.row}>
      <button onClick={()=>setEdit(true)}><Pencil/>{t('Sửa mục tiêu','Edit goal')}</button>
      <button className={s.text} onClick={()=>setStep(null)}><Plus/>{t('Cột mốc','Milestone')}</button>
    </div>
    {g.why && <p>{g.why}</p>}
    {edit && <SuaMucTieu g={g} close={()=>setEdit(false)}/>}
    {step!==undefined && <Hop title={t('Cột mốc','Milestone')} close={()=>setStep(undefined)}>
      <form className={s.stack} onSubmit={e=>{
        e.preventDefault()
        const f=new FormData(e.currentTarget)
        run(async()=>{
          await api(step?'PATCH /cot-moc/:id':'POST /muc-tieu/:id/cot-moc',{id:step?.id??g.id,body:{title:step && f.get('title')===chu(step.title)?step.title:f.get('title'),dueDate:f.get('date')||null}})
          setStep(undefined)
        })
      }}>
        <label>{t('Tên cột mốc','Milestone name')}<input name="title" required maxLength={200} defaultValue={chu(step?.title)}/></label>
        <label>{t('Hạn','Due')}<input name="date" type="date" defaultValue={step?.dueDate||''}/></label>
        {loi}<button disabled={pending} className={s.primary}>{t('Lưu','Save')}</button>
      </form>
    </Hop>}
    {[...g.cotMoc,null].map(m=><section key={m?.id||0} className={s.line}>
      {m && <div className={s.row}>
        <button className={s.tick} role="checkbox" aria-checked={!!m.doneAt} aria-label={chu(m.title)} disabled={pending}
          onClick={()=>run(()=>api('PATCH /cot-moc/:id',{id:m.id,body:{done:!m.doneAt}}))}><span>{m.doneAt && <Check/>}</span></button>
        <button onClick={()=>setStep(m)}><Target/>{chu(m.title)} {hienNgay(m.dueDate,t,true)}<Pencil/></button>
      </div>}
      {g.viec.filter(v=>v.milestoneId===(m?.id??null)).map(v=><DongViec v={v} key={v.id} ngay/>)}
      <button className={s.text} onClick={()=>setTask(m?.id||0)}><Plus/>{m?t('Việc cho cột mốc','Milestone task'):t('Việc cho mục tiêu','Goal task')}</button>
    </section>)}
    {task!==undefined && <Hop title={chu(g.title)} close={()=>setTask(undefined)}>
      <SuaViec goalId={g.id} milestoneId={task} close={()=>setTask(undefined)}/>
    </Hop>}
    {step===undefined && loi}
  </details>
}

function GhiChu({kind,notes}:{kind:GhiChuDayDu['kind'];notes:GhiChuDayDu[]}){
  const t=useT()
  const improve=kind==='IMPROVE'
  const label=improve?t('Điểm cần sửa','Areas to improve'):t('Điểm mạnh','Strengths')
  const [edit,setEdit]=useState<GhiChuDayDu|null>()
  const {run,loi,pending}=useGhi()
  const close=()=>setEdit(undefined)
  return <section className={s.stack}>
    <div className={s.between}><h2>{label}</h2><button className={s.text} onClick={()=>setEdit(null)}><Plus/>{t('Thêm','Add')}</button></div>
    {!notes.length && <p>{improve?t('Một điều mình muốn làm tốt hơn?','What would I like to improve?'):t('Mình giỏi điều gì?','What am I good at?')}</p>}
    {notes.map(n=><div key={n.id}>
      <button className={s.name} onClick={()=>setEdit(n)}>{n.text}<Pencil/></button>
      {improve && <><p>{n.smallAction}</p>
        <div className={s.between}><small>{n.soLan} {t('lần','times')}</small>
          <button className={s.text} disabled={pending} onClick={()=>run(()=>api('PATCH /ghi-chu/:id',{id:n.id,body:{status:n.status==='ACTIVE'?'RESOLVED':'ACTIVE'}}))}>
            {n.status==='RESOLVED'?t('Đã sửa · Mở lại','Resolved · Reopen'):n.hoiLai?t('Đã đỡ hơn chưa?','Getting better?'):t('Đánh dấu đã sửa','Mark as resolved')}
          </button></div></>}
    </div>)}
    {edit===undefined?loi:<Hop title={label} close={close}>
      <form className={s.stack} onSubmit={e=>{
        e.preventDefault()
        const f=new FormData(e.currentTarget)
        run(async()=>{await api(edit?'PATCH /ghi-chu/:id':'POST /ghi-chu',{id:edit?.id,body:{kind,text:f.get('text'),smallAction:f.get('action')}});close()})
      }}>
        <label>{label}<input required name="text" maxLength={300} defaultValue={edit?.text}/></label>
        {improve && <label>{t('Hành động nhỏ, tự thêm vào việc hằng ngày','Small action, added to daily tasks')}<input name="action" required maxLength={200} defaultValue={edit?.smallAction||''}/></label>}
        {loi}<button disabled={pending} className={s.primary}>{t('Lưu','Save')}</button>
      </form>
    </Hop>}
  </section>
}

export function MucTieu(){
  const t=useT()
  const chu=useChu()
  const {h,suaVai}=useTrang()
  const [add,setAdd]=useState<'goal'|'dream'>()
  const achieved=h.nhanVat.mo.phanTram>=100
  const n=achieved?{...h.nhanVat,doMac:h.nhanVat.mo.doMac,trangThai:'KHOE' as const,dangLam:null}:h.nhanVat
  const goals=useDoc('GET /muc-tieu')
  const notes=useDoc('GET /ghi-chu')
  const g=useDoc('GET /goc')
  return <>
    <div className={s.heading}><h1>{t('Mục tiêu','Goals')}</h1>
      <button className={s.text} onClick={()=>setAdd('goal')}><Plus/>{t('Thêm mục tiêu','Add goal')}</button>
    </div>
    {add && <SuaMucTieu nextDream={add==='dream'} close={()=>setAdd(undefined)}/>}
    <section className={s.hero}>
      <div className={s.intro}>
        <div className={s.eyebrow}><Target/>{t('Ước mơ','My dream')}</div>
        <h2>{chu(h.hoSo.dreamText)||t('Mình muốn trở thành ai?','Who do I want to become?')}</h2>
        <p>{t('Cột mốc đã hoàn thành','Milestones reached')} · {h.nhanVat.mo.phanTram}%</p>
        {achieved && <button className={s.primary} onClick={()=>setAdd('dream')}><Plus/>{t('Đặt ước mơ tiếp theo','Set my next dream')}</button>}
        <button className={s.text} onClick={suaVai}><Pencil/>{t('Sửa ước mơ và trang phục','Edit dream and outfit')}</button>
      </div>
      <div className={s.room}>
        <Phong n={n} g={g.data} mo={!achieved} gio={gioPhong(h.hoSo.timezone)}/>
        {achieved && <div role="status" className={s.speech}>{t('Mình đã làm được rồi!','I made it!')}</div>}
      </div>
    </section>
    <div className={s.split}>
      <div className={s.stack}><Tai q={goals}/>
        {Object.entries({DREAM:t('Ước mơ','Dreams'),LONG:t('Dài hạn','Long term'),SHORT:t('Ngắn hạn','Short term')}).map(([key,label])=>{
          const list=goals.data?.filter(g=>g.horizon===key)
          return list?.length?<section key={key}><h2>{label}</h2>{list.map(g=><Goal g={g} key={g.id}/>)}</section>:null
        })}
        {goals.data?.length===0 && <button className={s.secondary} onClick={()=>setAdd('goal')}><Plus/>{t('Thêm mục tiêu đầu tiên','Add my first goal')}</button>}
      </div>
      <aside className={s.stack}><Tai q={notes}/>{(['STRENGTH','IMPROVE'] as const).map(k=><GhiChu key={k} kind={k} notes={notes.data?.filter(n=>n.kind===k)||[]}/>)}</aside>
    </div>
  </>
}
