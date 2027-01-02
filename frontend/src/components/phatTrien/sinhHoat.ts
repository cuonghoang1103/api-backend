import { gioHoSo, phut, theoGio } from './gioLich'
import type { HoSo, MucLich, Viec } from './types'
import type { Dich } from './tinh'

type Nhip=Pick<HoSo,'timezone'> & Partial<Pick<HoSo,'remindFrom'|'remindTo'|'gioNgu'|'gioDay'>> & {
  tap?:Viec|null; viec?:Viec[]
}
export function gioNgu(p:Nhip){
  if(p.gioNgu && p.gioDay)return {ngu:p.gioNgu,day:p.gioDay}
  // Hồ sơ cũ khởi tạo khung nhắc 07–22 dù chưa chọn giờ ngủ.
  return !p.remindFrom || !p.remindTo || (p.remindFrom==='07:00' && p.remindTo==='22:00')
    ? {ngu:'23:30',day:'06:30'}:{ngu:p.remindTo,day:p.remindFrom}
}
const nhan={
  HOC_BAI:['Đang học cùng bạn','Studying with you'], DI_HOC:['Đang ở lớp','In class'],
  TIENG_NHAT:['Đang học tiếng Nhật cùng bạn','Practising Japanese with you'],
  TIENG_ANH:['Đang học tiếng Anh cùng bạn','Practising English with you'],
  GO_CODE:['Đang viết code cùng bạn','Coding with you'],THI:['Đang làm bài thi','Taking an exam'],
  SOAN_CAP:['Đang soạn cặp','Packing for class'],AN:['Đang nghỉ ăn','Taking a meal break'],
  NGHI:['Đang nghỉ một chút','Taking a break'],TAP_THE_DUC:['Đang vận động','Exercising'],
  CHUAN_BI_NGU:['Đang chuẩn bị ngủ','Getting ready for bed'],NGU:['Đang ngủ','Sleeping'],CHOI:['Đang chơi trong phòng','Playing in my room'],
} as const
export type MaSong=keyof typeof nhan
export type HoatDong={ma:MaSong;tuLuc:string;denLuc:string;muc?:MucLich}
export function moTa(a:HoatDong,t:Dich){
  const [vi,en]=nhan[a.ma]
  return t(vi,en)+(a.denLuc?t(', tới ',' until ')+a.denLuc:'')
}
function mon(ten:string,lang?:Viec['language']):MaSong{
  if(lang==='ja'||/tiếng nhật|japanese|kana|kanji|jlpt|日本語/i.test(ten))return 'TIENG_NHAT'
  if(lang==='en'||/tiếng anh|english|ielts|toeic/i.test(ten))return 'TIENG_ANH'
  if(/\b(code|coding|python|java|react|javascript|typescript)\b|lập trình/i.test(ten))return 'GO_CODE'
  if(/thể dục|chạy bộ|gym|workout|yoga/i.test(ten))return 'TAP_THE_DUC'
  return 'HOC_BAI'
}
const gio=(m:number)=>new Date(((m+1440)%1440)*60000).toISOString().slice(11,16)
export function hoatDongLuc(bayGio:Date|{ngay:string;gio:string},lichHomNay:MucLich[],p:Nhip):HoatDong{
  const now=bayGio instanceof Date?gioHoSo(p.timezone,bayGio):bayGio
  const n=phut(now.gio)
  if(p.tap?.focusStartedAt){
    const start=Date.parse(p.tap.focusStartedAt)
    const end=gioHoSo(p.timezone,new Date(start+300000))
    return {ma:mon(p.tap.title,p.tap.language),tuLuc:gioHoSo(p.timezone,new Date(start)).gio,
      denLuc:end.ngay+end.gio>now.ngay+now.gio?end.gio:''}
  }
  const viec=new Map(p.viec?.map(v=>[v.id,v]))
  const ds=lichHomNay.filter(m=>m.ngay<=now.ngay && m.batDau && !['XONG','VANG','PHEP'].includes(m.trangThai))
    .map(m=>{
      const tu=phut(m.batDau!)
      const lech=(Date.parse(m.ngay)-Date.parse(now.ngay))/60000
      const v=m.loai==='VIEC'?viec.get(m.id):undefined
      const den=m.ketThuc?phut(m.ketThuc):tu+(v?.estimateMinutes||30)
      return {m,tu:tu+lech,den:(den<tu?den+1440:den)+lech,ma:m.loai==='LOP'?'DI_HOC' as const:m.loai==='THI'?'THI' as const:mon(m.tieuDe,v?.language)}
    }).filter(o=>o.den>=0 && (o.m.loai!=='VIEC'||!viec.get(o.m.id)?.done))
    .sort((a,b)=>Number(b.ma==='DI_HOC')-Number(a.ma==='DI_HOC')||Number(b.ma==='THI')-Number(a.ma==='THI')||a.tu-b.tu)
  const dang=ds.find(o=>o.tu<=n && n<o.den)
  const lop=ds.filter(o=>o.ma==='DI_HOC')
  const toi=lop.find(o=>o.tu>n)
  const gioNghi=gioNgu(p),ngu=phut(gioNghi.ngu),day=phut(gioNghi.day)
  const denNgu=(ngu-n+1440)%1440
  function khoang(ma:MaSong,tu:number,den:number,muc?:MucLich):HoatDong{
    for(const o of ds){
      if(o===dang)break
      if(o.tu>n)den=Math.min(den,o.tu)
    }
    return {ma,tuLuc:gio(tu),denLuc:gio(den),...(muc && {muc})}
  }
  if(dang)return khoang(dang.ma,dang.tu,dang.den,dang.m)
  if(ngu!==day && (ngu<day?n>=ngu && n<day:n>=ngu || n<day))
    return khoang('NGU',ngu,day>n?day:day+1440)
  if(toi && toi.tu-n<=30)return khoang('SOAN_CAP',toi.tu-30,toi.tu,toi.m)
  if(ngu!==day && denNgu<=30)return khoang('CHUAN_BI_NGU',ngu-30,n+denNgu)
  const limit=Math.min(ngu===day?1440:n+denNgu-30,toi?toi.tu-30:1440)
  const ve=lop.find(o=>n>=o.den && n<o.den+15)
  if(ve)return khoang('NGHI',ve.den,Math.min(limit,ve.den+15),ve.m)
  for(const [tu,den] of [[420,450],[690,750],[1080,1140]])if(n>=tu && n<den)return khoang('AN',tu,Math.min(limit,den))
  const tu=Math.max(0,...[day,450,750,1140,1260,...ds.map(o=>o.den+(o.ma==='DI_HOC'?15:0))].filter(x=>x<=n))
  return khoang(n>=1260?'NGHI':'CHOI',tu,Math.min(limit,...[420,690,1080,1260].filter(x=>x>n)))
}

// Tập trung luôn giữ đồng hồ đang chạy. Còn lại ưu tiên lớp trong 30 phút tới.
export function viecBayGio(now:{ngay:string;gio:string},lich:MucLich[],p:Nhip){
  const a=hoatDongLuc(now,lich,p)
  if(p.tap?.focusStartedAt)return {ma:'VIEC'} as const
  if(a.ma==='DI_HOC')return {ma:'LOP',lop:a.muc!} as const
  if(a.ma==='NGU'||a.ma==='CHUAN_BI_NGU')return {ma:'NGU'} as const
  const lop=lich.filter(m=>m.ngay===now.ngay && m.loai==='LOP' && m.trangThai==='CHUA' &&
    m.batDau && m.batDau>now.gio && phut(m.batDau)-phut(now.gio)<=30)
    .sort((a,b)=>a.batDau!.localeCompare(b.batDau!))[0]
  if(lop)return {ma:'SAP',lop} as const
  return {ma:'VIEC'} as const
}

export function sauGiacNgu(gioHienTai:string,p:Nhip,homNay:MucLich[],ngayMai:MucLich[]){
  const sangNay=gioHienTai<gioNgu(p).day && gioHienTai<'12:00'
  const muc=(sangNay?homNay:ngayMai).filter(x=>!['XONG','VANG','PHEP'].includes(x.trangThai)
    && (!sangNay || !x.batDau || x.batDau>=gioHienTai)).sort(theoGio)[0]
  return {sangNay,muc}
}
