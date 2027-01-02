import { useEffect, useRef, useState } from 'react'
import { Archive, BookOpen, CalendarDays, Check, GitBranch, Pencil, ChevronDown } from 'lucide-react'
import { api, s, Hop, LuaChon, Tai, useDoc, useGhi, useChu, useT, useTrang } from './chung'
import { hienNgay, loai } from './tinh'
import { tenBan } from './troLy'
import type { LienKet, Viec, KetQuaCat } from './types'

type Sua={v?:Viec; hen?:{ngay:string;gio:string;title?:string;phut?:string}; goalId?:number; milestoneId?:number; close:(daThem?:boolean)=>void}
const local=(iso?:string|null)=>{
  if(!iso)return ''
  const d=new Date(iso)
  return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
}
export const coLienKet=(url?:string|null)=>!!url && /^(\/[^/\\]|https:\/\/)/.test(url)
function BaiHoc({chon}:{chon:(link:LienKet)=>void}){
  const t=useT()
  const chu=useChu()
  const [q,setQ]=useState('')
  const [text,setText]=useState('')
  useEffect(()=>{const id=setTimeout(()=>setQ(text),300);return ()=>clearTimeout(id)},[text])
  const query=useDoc('GET /goi-y-lien-ket',{params:{q}})
  return <div>
    <label>{t('Bài học gợi ý','Suggested lessons')}<input type="search" maxLength={120} value={text} onChange={e=>setText(e.target.value)} placeholder={t('Tìm bài học…','Search lessons…')}/></label>
    <Tai q={query}/>
    {query.data?.map((b,i)=><button key={i} className={s.item} type="button" onClick={()=>chon(b)}><span>{chu(b.linkLabel)}{b.khoa && <small>{chu(b.khoa)}</small>}</span></button>)}
    {query.data?.length===0 && <small>{t('Chưa tìm thấy bài phù hợp.','No matching lessons.')}</small>}
  </div>
}

export function SuaViec({v,hen,goalId,milestoneId,close}:Sua){
  const {h}=useTrang()
  const t=useT()
  const chu=useChu()
  const [more,setMore]=useState(!!(v||hen||goalId))
  const [goal,setGoal]=useState(goalId||v?.goalId||0)
  const [milestone,setMilestone]=useState(milestoneId||v?.milestoneId||0)
  const [link,setLink]=useState<LienKet|null>()
  const ten=useRef<HTMLInputElement>(null)
  const [search,setSearch]=useState(false)
  const goals=useDoc('GET /muc-tieu',{},more)
  const {loi,run,pending}=useGhi()
  return <form className={s.stack} onSubmit={e=>{
    e.preventDefault()
    const f=new FormData(e.currentTarget)
    const date=(key:string)=>f.get(key)?new Date(String(f.get(key))).toISOString():null
    const body={
      title:v && f.get('title')===chu(v.title)?v.title:String(f.get('title')).trim(),
      ...(more && {date:f.get('date'),batDau:f.get('batDau')||null,repeat:f.get('repeat'),dueAt:date('due'),goalId:goal||null,milestoneId:milestone||null,
        remindAt:date('remind'),estimateMinutes:Number(f.get('minutes'))||null,category:f.get('category')||null,
        priority:Number(f.get('priority')),note:f.get('note')||null}),
      ...(link===null ? {linkUrl:null,linkLabel:null,activityKey:null,language:null,skill:null} :
        link && {linkLabel:link.linkLabel,linkUrl:link.linkUrl,activityKey:link.activityKey,language:link.language??null,skill:link.skill??null}),
    }
    run(async()=>{await api(v?'PATCH /viec/:id':'POST /viec',{id:v?.id,body});close(!v)})
  }}>
    <div className={s.inline}>
      <input ref={ten} name="title" autoFocus aria-label={t('Tên việc','Task name')} maxLength={500} required pattern=".*\S.*"
        defaultValue={hen?.title??chu(v?.title)} placeholder={t('Việc mình muốn làm…','What do I want to do?')}/>
      <button className={more?s.secondary:s.primary} disabled={pending}>{v?t('Lưu','Save'):t('Thêm','Add')}</button>
    </div>
    {v && chu(v.title).length>70 && <p>{chu(v.title)}</p>}
    {(link || (link===undefined && v?.linkUrl)) && <div className={s.between}>
      {chu(link?.linkLabel||v?.linkLabel)||v?.linkUrl}<button type="button" onClick={()=>setLink(null)}>{t('Bỏ liên kết','Unlink')}</button></div>}
    {search?<BaiHoc chon={b=>{
      if(ten.current && !ten.current.value.trim())ten.current.value=chu(b.linkLabel).slice(0,500)
      setLink(b)
      setSearch(false)
    }}/>:<button type="button" className={s.text} onClick={()=>setSearch(true)}><BookOpen/>{t('Học một bài trên web','Study a lesson here')}</button>}
    {!more ? <button type="button" className={s.text} onClick={()=>setMore(true)}><ChevronDown/>{t('Ngày, giờ, hạn, lặp, mục tiêu và nhắc việc','Date, time, repeat, goal and reminders')}</button>:
    <>
      <div className={s.pair}>
        <label>{t('Ngày làm','Date')}<input type="date" name="date" required defaultValue={v?.date??hen?.ngay??h.ngay}/></label>
        <label>{t('Bắt đầu lúc','Start time')}<input type="time" name="batDau" defaultValue={v?.batDau||hen?.gio||''}/><small>{h.hoSo.timezone}</small></label>
        <label>{t('Lặp','Repeat')}<select name="repeat" defaultValue={v?.repeat}>
          <LuaChon ds={{none:t('Không lặp','Never'),daily:t('Mỗi ngày','Daily'),weekly:t('Mỗi tuần','Weekly'),monthly:t('Mỗi tháng','Monthly')}}/>
        </select></label>
        <label>{t('Hạn','Due')}<input type="datetime-local" name="due" defaultValue={local(v?.dueAt)}/></label>
        <label>{t('Nhắc lúc','Remind at')}<input type="datetime-local" name="remind" defaultValue={local(v?.remindAt)}/></label>
        <label>{t('Số phút','Minutes')}<input name="minutes" type="number" min="1" max="1440" defaultValue={v?.estimateMinutes??hen?.phut??''}/></label>
        <label>{t('Ưu tiên','Priority')}<select name="priority" defaultValue={v?.priority||0}><LuaChon ds={{0:'—',1:t('Thấp','Low'),2:t('Vừa','Medium'),3:t('Cao','High')}}/></select></label>
        <label>{t('Mục tiêu','Goal')}<select value={goal} onChange={e=>{setGoal(+e.target.value);setMilestone(0)}}>
          <option value={0}>—</option>{goals.data?.map(g=><option key={g.id} value={g.id}>{chu(g.title)}</option>)}
        </select></label>
        <label>{t('Cột mốc','Milestone')}<select disabled={!goal} value={milestone} onChange={e=>setMilestone(+e.target.value)}>
          <option value={0}>—</option>{goals.data?.find(g=>g.id===goal)?.cotMoc.map(m=><option key={m.id} value={m.id}>{chu(m.title)}</option>)}
        </select></label>
      </div>
      <Tai q={goals}/>
      <label>{t('Nhóm','Category')}<select name="category" defaultValue={v?.category||''}><option value="">—</option><LuaChon ds={loai(t)}/></select></label>
      <label>{t('Ghi chú','Notes')}<textarea name="note" maxLength={5000} defaultValue={v?.note||''}/></label>
      {v && <button type="button" disabled={pending} onClick={()=>run(async()=>{await api('DELETE /viec/:id',{id:v.id});close()})}><Archive/>{t('Cất việc','Archive task')}</button>}
    </>}
    {loi}
    <div className={s.row}>
      <button type="button" onClick={()=>close()}>{t('Huỷ','Cancel')}</button>
      {more && <button disabled={pending} className={s.primary}>{t('Lưu việc','Save task')}</button>}
    </div>
  </form>
}

export function DongViec({v,ngay=false}:{v:Viec;ngay?:boolean}){
  const {mung,viet}=useTrang()
  const t=useT()
  const chu=useChu()
  const [mode,modeSet]=useState<'edit'|'date'|'split'>()
  const {run,pending,loi}=useGhi()
  const close=()=>modeSet(undefined)
  const edit=t('Sửa','Edit'),move=t('Dời ngày','Reschedule'),split=t('Chia nhỏ','Break down')
  const [dangTich,dat]=useState<{id:number;done:boolean}>()
  function tick(task:Pick<Viec,'id'|'done'>){
    const xong=!task.done
    void run(async()=>{
      dat({id:task.id,done:xong})
      try{mung(await api('POST /viec/:id/xong',{id:task.id,body:{xong}}))}
      finally{dat(undefined)}
    })
  }
  function check(task:Pick<Viec,'id'|'done'|'title'>){
    const done=task.id===dangTich?.id?dangTich.done:task.done
    return <button className={s.tick} role="checkbox" aria-checked={done} aria-label={chu(task.title)} disabled={pending} onClick={()=>tick(task)}>
      <span>{done && <Check/>}</span>
    </button>
  }
  return <div className={s.task}>
    <div className={s.taskRow}>
      {check(v)}
      <button className={s.name} title={chu(v.title)} onClick={()=>modeSet('edit')}><span className={s.clamp}>{v.done?<s>{chu(v.title)}</s>:chu(v.title)}</span>{v.themBoi && <small>{tenBan[v.themBoi]} {t('thêm','added this')}</small>}</button>
      <small>{ngay?hienNgay(v.date,t,true):v.estimateMinutes?`${v.estimateMinutes} ${t('phút','min')}`:null}</small>
      {!v.done && <div className={s.icons}>
        {coLienKet(v.linkUrl) && <a href={v.linkUrl!} target="_blank" rel="noopener noreferrer" title={t('Mở bài','Open lesson')} aria-label={t('Mở bài','Open lesson')+' '+chu(v.title)}><BookOpen/></a>}
        <button title={edit} aria-label={edit+' '+chu(v.title)} onClick={()=>modeSet('edit')}><Pencil/></button>
        <button title={move} aria-label={move+' '+chu(v.title)} onClick={()=>modeSet('date')}><CalendarDays/></button>
        <button title={split} aria-label={split+' '+chu(v.title)} onClick={()=>modeSet('split')}><GitBranch/></button>
      </div>}
    </div>
    {v.done && <button className={s.noteLine} aria-label={t('Ghi chú cho ','Notes for ')+chu(v.title)} onClick={()=>viet(v)}>
      <Pencil/><span>{(v.hocDuoc||v.conMo)?.split('\n')[0] || t('Mình hiểu được gì?','What did I learn?')}</span>
    </button>}
    {v.con.map(c=><div key={c.id} className={s.child}>{check(c)}{c.done?<s>{chu(c.title)}</s>:chu(c.title)}</div>)}
    {!mode && loi}
    {mode && <Hop title={mode==='edit'?edit:mode==='date'?move:split} close={close}>
      {mode==='edit'?<SuaViec v={v} close={close}/>:<form className={s.stack} onSubmit={e=>{
        e.preventDefault()
        const body=Object.fromEntries(new FormData(e.currentTarget))
        run(async()=>{await api(mode==='date'?'PATCH /viec/:id':'POST /viec/:id/chia-nho',{id:v.id,body});close()})
      }}>
        <p>{chu(v.title)}</p>
        {mode==='date'?<label>{move}<input name="date" type="date" required defaultValue={v.date}/></label>:
          <label>{t('Bước nhỏ tiếp theo','Next small step')}<input name="title" maxLength={500} required autoFocus/></label>}
        {loi}<button disabled={pending} className={s.primary}>{t('Lưu','Save')}</button>
      </form>}
    </Hop>}
  </div>
}

export function ViecCu(){
  const {h:{viecCu:{tong,ds},ngay}}=useTrang()
  const [undo,setUndo]=useState<KetQuaCat>()
  const t=useT()
  const chu=useChu()
  const {run,pending,loi}=useGhi()
  return <>
    {tong>0 && <details id="pt-viec-cu" className={s.old} onToggle={e=>{
      if(e.currentTarget.open)e.currentTarget.scrollIntoView({block:'nearest'})
    }}>
      <summary>{t(`Mình còn ${tong} việc từ trước`,`I have ${tong} earlier tasks`)}</summary>
      {ds.slice(0,3).map(v=><div key={v.id} className={s.oldRow}><b>{chu(v.title)}</b><div role="group" aria-label={chu(v.title)}>
        {Object.entries({HOM_NAY:t('Làm hôm nay','Do today'),DE_SAU:t('Để sau','Later'),CAT:t('Cất đi','Archive')}).map(([chon,label])=>
          <button key={chon} disabled={pending} onClick={()=>run(async()=>{
            const res=await api('POST /viec-cu',{body:{id:v.id,chon}})
            if('maHoanTac' in res)setUndo(res)
          })}>{label}</button>)}
      </div></div>)}
      <button className={s.text} disabled={pending} onClick={()=>run(async()=>setUndo(await api('POST /viec-cu/cat-het',{body:{truocNgay:ngay}})))}>
        <Archive/>{t('Cất hết, bắt đầu nhẹ nhàng','Archive all and start fresh')}
      </button>
    </details>}
    {undo && undo.daCat>0 && <div role="status" className={s.row}>{t(`Đã cất ${undo.daCat} việc.`,`Archived ${undo.daCat}.`)}
      <button disabled={pending} className={s.text} onClick={()=>run(async()=>{
        await api('POST /viec-cu/hoan-tac',{body:{maHoanTac:undo.maHoanTac}});setUndo(undefined)
      })}>{t('Hoàn tác','Undo')}</button>
    </div>}{loi}
  </>
}
