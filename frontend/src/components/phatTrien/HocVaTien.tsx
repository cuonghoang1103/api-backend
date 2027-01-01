import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, ChevronLeft, ChevronRight, Eye, EyeOff, Plus, Headphones, Mic, PenLine, BookOpen, Languages } from 'lucide-react'
import { api, s, Hop, Tai, useDoc, useGhi, useChu, useT, useTrang } from './chung'
import { hienNgay, hienThang, thangSau, ngonNgu, kyNang } from './tinh'
import type { KyNang, Tieng } from './types'

const phong={VOCAB:'vocab',LISTEN:'listening',SPEAK:'conversation',READ:'reading',WRITE:'writing'}
const icons={VOCAB:Languages,LISTEN:Headphones,SPEAK:Mic,READ:BookOpen,WRITE:PenLine}
function Buoi({language,skill,close}:{language:Tieng;skill:KyNang;close:()=>void}){
  const t=useT()
  const {run,pending,loi}=useGhi()
  const [clientId]=useState(()=>crypto.randomUUID())
  const title=ngonNgu(t)[language]+' · '+kyNang(t)[skill]
  return <Hop title={title} close={close}>
    <form className={s.stack} onSubmit={e=>{
      e.preventDefault()
      const f=new FormData(e.currentTarget)
      const body={language,skill,title:f.get('title'),minutes:Number(f.get('minutes')),clientId}
      run(async()=>{await api('POST /ngoai-ngu/buoi',{body});close()})
    }}>
      <label>{t('Mình vừa luyện gì?','What did I practise?')}<input maxLength={300} required name="title" defaultValue={title}/></label>
      <label>{t('Số phút','Minutes')}<input required name="minutes" defaultValue="5" type="number" min="1" max="1440"/></label>
      {loi}<button className={s.primary} disabled={pending}>{t('Ghi buổi luyện','Log practice')}</button>
    </form>
  </Hop>
}

export function NgoaiNgu(){
  const t=useT()
  const chu=useChu()
  const q=useDoc('GET /ngoai-ngu')
  const [buoi,setBuoi]=useState<{language:Tieng;skill:KyNang}>()
  return <>
    <div className={s.heading}><h1>{t('Ngoại ngữ','Languages')}</h1></div>
    <Tai q={q}/>
    {q.data && <div className={s.languages}>{(Object.keys(ngonNgu(t)) as Tieng[]).map(language=>{
      const data=q.data.find(n=>n.language===language)
      return <section key={language}>
        <div className={s.language}>
          <small>{language.toUpperCase()}</small>
          <h2>{ngonNgu(t)[language]}</h2>
          <p>{data?.soBuoi||0} {t('buổi','sessions')} · {data?.phut||0} {t('phút','min')}</p>
        </div>
        {(Object.keys(phong) as KyNang[]).map(skill=>{
          const k=data?.kyNang.find(a=>a.skill===skill)
          const Icon=icons[skill]
          const label=kyNang(t)[skill]
          return <div className={s.skill} key={skill}>
            <Link href={`/language/${language}/${phong[skill]}`} prefetch={false}>
              <Icon/><span><b>{label}</b><small>{k?.soBuoi||0} {t('buổi','sessions')} · {k?.phut||0} {t('phút','min')}</small></span><ArrowUpRight/>
            </Link>
            <button className={s.square} title={t('Ghi buổi luyện','Log practice')} aria-label={t('Ghi buổi luyện','Log practice')+' '+label+' '+ngonNgu(t)[language]} onClick={()=>setBuoi({language,skill})}><Plus/></button>
          </div>
        })}
        {!!data?.mucTieu.length && <h3>{t('Mục tiêu','Goals')}</h3>}
        {data?.mucTieu.map(g=><Link key={g.id} href="/dashboard?muc=muc-tieu" className={s.item}>{chu(g.title)}<ArrowUpRight/></Link>)}
        {!!data?.ganDay.length && <h3>{t('Buổi học gần đây','Recent sessions')}</h3>}
        {data?.ganDay.slice(0,3).map(e=><p key={e.id}>{chu(e.title)} · {hienNgay(e.ngay,t)}</p>)}
      </section>
    })}</div>}
    {buoi && <Buoi {...buoi} close={()=>setBuoi(undefined)}/>}
  </>
}

export function Tien(){
  const t=useT()
  const {h}=useTrang()
  const [show,setShow]=useState(false)
  const [month,setMonth]=useState(h.ngay.slice(0,7))
  const q=useDoc('GET /tien',{params:{thang:month}},show)
  const data=show?q.data:undefined
  const amount=(value?:string,currency='VND')=>value==null?'••••••':Number(value).toLocaleString(t('vi-VN','en-US'),{style:'currency',currency})
  return <>
    <div className={s.heading}><h1>{t('Tiền','Money')}</h1>
      <Link className={s.text} href="/finance" prefetch={false}>{t('Mở trang tài chính','Open finance')}<ArrowUpRight/></Link>
    </div>
    <div className={s.money}>
      <div className={s.between}>
        <div className={s.month}>
          <button className={s.square} aria-label={t('Tháng trước','Previous month')} onClick={()=>setMonth(thangSau(month,-1))}><ChevronLeft/></button>
          <b aria-live="polite">{hienThang(month,t)}</b>
          <button className={s.square} aria-label={t('Tháng sau','Next month')} onClick={()=>setMonth(thangSau(month,1))}><ChevronRight/></button>
        </div>
        <button onClick={()=>setShow(!show)}>{show?<EyeOff/>:<Eye/>}{show?t('Ẩn số tiền','Hide amounts'):t('Hiện số tiền','Show amounts')}</button>
      </div>
      <p>{t('Tổng số dư','Total balance')}</p><h2>{amount(data?.totalBalance)}</h2>
      {show && <Tai q={q}/>}
      {data?.hasUnconvertedUsd && <p>{t('Chưa quy đổi hết số dư USD.','Some USD balances have not been converted.')}</p>}
    </div>
    <div className={s.split}>
      <section><h2>{t('Tổng hợp tháng','Month in review')}</h2>
        {Object.entries({incomeThisMonth:t('Thu nhập','Income'),expenseThisMonth:t('Chi tiêu','Expenses'),debtPaidThisMonth:t('Đã trả nợ','Debt payments'),savingsThisMonth:t('Tiết kiệm','Savings'),totalRemainingDebt:t('Nợ còn lại','Outstanding debt'),netWorth:t('Tài sản ròng','Net worth')}).map(([key,label])=>
          <div className={s.item} key={key}>{label}<b>{amount(data?.[key as 'incomeThisMonth'|'expenseThisMonth'|'debtPaidThisMonth'|'savingsThisMonth'|'totalRemainingDebt'|'netWorth'])}</b></div>)}
      </section>
      <aside><h2>{t('Khoản sắp đến hạn','Upcoming payments')}</h2>
        {!show && <p>{h.tien?t(`${h.tien.soKhoan} khoản · Gần nhất ${hienNgay(h.tien.ganNhat,t)}`,`${h.tien.soKhoan} due · Next ${hienNgay(h.tien.ganNhat,t)}`):t('Chưa có khoản đến hạn trong 3 ngày tới.','No payments due in the next 3 days.')}</p>}
        {data?.upcomingPayments.map(p=><Link className={s.item} href={'/finance/debts/'+p.debtId} key={p.id}>
          <span>{p.lenderName}<small>{hienNgay(p.dueDate,t,true)} {p.isOverdue?t('· Quá hạn','· Overdue'):''}</small></span><b>{amount(p.amountDue,p.currency)}</b>
        </Link>)}
        {data?.upcomingPayments.length===0 && <p>{t('Không có khoản nào sắp đến hạn.','No upcoming payments.')}</p>}
        <Link href="/finance/debts" prefetch={false} className={s.text}>{t('Xem các khoản nợ','View debts')}<ArrowUpRight/></Link>
      </aside>
    </div>
  </>
}
