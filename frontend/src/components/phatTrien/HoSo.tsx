import { useState } from 'react'
import { Check, Pencil } from 'lucide-react'
import { api, s, Hop, LuaChon, useDoc, useGhi, useChu, useT, useTrang } from './chung'
import { Phong, gioPhong } from './Phong'
import { anh, tenThan } from './tinh'
import { gioNgu } from './sinhHoat'
import type { Than } from './types'

export function NhapVai({close}:{close:()=>void}){
  const {h}=useTrang()
  const {hoSo:p}=h
  const chu=useChu()
  const t=useT()
  const [than,setThan]=useState(p.companion)
  const [mac,setMac]=useState(p.outfit || '')
  const {run,pending,loi}=useGhi()
  const q=useDoc('GET /goc')
  const outfits={'':t('Mặc định','Default'),'thay-giao':t('Thầy giáo','Teacher'),'tot-nghiep':t('Tốt nghiệp','Graduate'),
    'giang-sinh':t('Giáng sinh','Christmas'),tet:t('Tết','Lunar New Year'),'di-mua':t('Đi mưa','Raincoat'),
    'dau-bep':t('Đầu bếp','Chef'),'di-ngu':t('Đồ ngủ','Pyjamas'),'kham-pha':t('Khám phá','Explorer'),
    'the-thao':t('Thể thao','Sports'),'sieu-anh-hung':t('Siêu anh hùng','Superhero'),'trung-thu':t('Trung thu','Mid-Autumn'),'sinh-nhat':t('Sinh nhật','Birthday')}
  return <>
    <div className={s.heading}><h1>{t('Nhập vai','My character')}</h1>
      <button onClick={close}>{h.lanDau?t('Bỏ qua','Skip'):t('Quay lại','Back')}</button></div>
    <div className={s.role}>
      <div className={s.preview}><Phong g={q.data} gio={gioPhong(p.timezone)} nhap
        n={{...h.nhanVat,than,doMac:mac||null}}/></div>
      <form className={s.stack} onSubmit={e=>{
        e.preventDefault()
        const f=new FormData(e.currentTarget)
        const body={companion:than,avatarName:String(f.get('name')).trim()||null,dreamText:f.get('dream')===chu(p.dreamText)?p.dreamText:String(f.get('dream')).trim()||null,
          outfit:mac||null,dreamOutfit:f.get('future')||null}
        run(async()=>{await api('PUT /ho-so',{body});close()})
      }}>
        <h2>{t('Chọn hình hài của mình','How do I look?')}</h2>
        <div className={s.choices}>{(Object.keys(tenThan) as Than[]).map(k=>
          <button key={k} type="button" aria-pressed={k===than} onClick={()=>setThan(k)}>
            <img src={anh({than:k,trangThai:'THUONG'})} alt=""/>{tenThan[k]}
          </button>)}</div>
        <label>{t('Tên của mình','My name')}<input name="name" maxLength={40} defaultValue={p.avatarName||''} placeholder={tenThan[than]}/></label>
        <label>{t('Mình muốn trở thành ai?','Who do I want to become?')}
          <textarea rows={2} name="dream" maxLength={200} defaultValue={chu(p.dreamText)} placeholder={t('Mình muốn…','I want to…')}/></label>
        <div className={s.pair}>
          <label>{t('Trang phục','Outfit')}<select value={mac} onChange={e=>setMac(e.target.value)}><LuaChon ds={outfits}/></select></label>
          <label>{t('Bộ đồ ước mơ','Dream outfit')}<select name="future" defaultValue={p.dreamOutfit||''}><LuaChon ds={outfits}/></select></label>
        </div>
        {loi}<button className={s.primary} disabled={pending}><Check/>{t('Lưu hình hài','Save character')}</button>
        <small>{t('Mình có thể đổi lại bất cứ lúc nào.','I can change this at any time.')}</small>
      </form>
    </div>
  </>
}

export function CaiDat({close}:{close:()=>void}) {
  const {h:{hoSo:p},suaVai}=useTrang()
  const t=useT()
  const {run,pending,loi}=useGhi()
  const gio=gioNgu(p)
  return <Hop title={t('Cài đặt','Settings')} close={close}>
    <form className={s.stack} onSubmit={e=>{
      e.preventDefault()
      const f=new FormData(e.currentTarget)
      const doi=f.get('from')!==gio.day || f.get('to')!==gio.ngu
      const body={remindersOn:f.has('on'),...(doi && {remindFrom:f.get('from'),remindTo:f.get('to')}),pushOn:p.pushCoThe && f.has('push')}
      run(async()=>{await api('PUT /ho-so',{body}); close()})
    }}>
      <button type="button" className={s.secondary} onClick={()=>{close();suaVai()}}><Pencil/>{t('Sửa hình hài và ước mơ','Edit character and dream')}</button>
      <label className={s.row}><input type="checkbox" name="on" defaultChecked={p.remindersOn}/>{t('Nhắc việc','Task reminders')}</label>
      <div className={s.pair}>
        <label>{t('Thức dậy · bắt đầu nhắc','Wake up · start reminders')}<input type="time" required name="from" defaultValue={gio.day}/></label>
        <label>{t('Đi ngủ · ngừng nhắc','Bedtime · stop reminders')}<input type="time" required name="to" defaultValue={gio.ngu}/></label>
      </div>
      <small>{p.timezone}{gio.ngu!==p.remindTo && t(
        ' · Hiện nhắc từ '+p.remindFrom+' đến '+p.remindTo+'. Đổi giờ ngủ sẽ cập nhật cả giờ nhắc.',
        ' · Reminders currently run from '+p.remindFrom+' to '+p.remindTo+'. Editing sleep times also updates reminders.'
      )}</small>
      <p>{t('Web nhắc khi có thẻ CuongThai đang hiển thị. Khi đóng web, chỉ ứng dụng iPhone đã kết nối mới có thể nhắc.',
        'Web reminders appear in a visible CuongThai tab. When the web is closed, only a connected iPhone app can send reminders.')}</p>
      {p.pushCoThe ? <label className={s.row}><input type="checkbox" name="push" defaultChecked={p.pushOn}/>{t('Nhắc qua iPhone','Send iPhone reminders')}</label>
        : <small>{t('Chưa có iPhone sẵn sàng nhận nhắc.','No iPhone is ready to receive reminders.')}</small>}
      {loi}<button className={s.primary} disabled={pending}>{t('Lưu','Save')}</button>
    </form>
  </Hop>
}

