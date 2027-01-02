import type { Dich } from './tinh'
import type { MucLich, SapHan } from './types'

export function gioHoSo(timeZone:string, luc=new Date()) {
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',
    hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(luc)
  const read=(key:string)=>parts.find(p=>p.type===key)!.value
  return {ngay:read('year')+'-'+read('month')+'-'+read('day'), gio:read('hour')+':'+read('minute')}
}
export const phut=(gio:string)=>Number(gio.slice(0,2))*60+Number(gio.slice(3))
export const theoGio=(a:MucLich,b:MucLich)=>(a.batDau||'24:00').localeCompare(b.batDau||'24:00')
export function demNguoc(m:MucLich, now:ReturnType<typeof gioHoSo>, t:Dich) {
  if(!m.batDau)return {dang:false,chu:'',truoc:''}
  const con=(Date.parse(m.ngay)-Date.parse(now.ngay))/60000+phut(m.batDau)-phut(now.gio)
  const dang=con<=0 && (m.ketThuc?con+phut(m.ketThuc)-phut(m.batDau)>0:con===0)
  const g=Math.floor(con/60), p=con%60
  const dai=[g && t(g+' giờ',g+' hr'),p && t(p+' phút',p+' min')].filter(Boolean).join(' ')
  return {dang,chu:dang?t('Đang diễn ra','In progress'):con<0?t('Đã qua','Past'):t('Còn ','In ')+dai,
    truoc:con>0?t(dai+' nữa', 'in '+dai):''}
}

export function duocNhac(p:{remindFrom:string;remindTo:string;snoozedUntil:string|null},gio:string,luc:number){
  const {remindFrom:tu,remindTo:den}=p
  if(p.snoozedUntil && Date.parse(p.snoozedUntil)>luc)return false
  return tu<den?gio>=tu && gio<den:gio>=tu || gio<den
}

export function sapToi(ds:SapHan[],viecCu:number,tien:boolean,thu:number){
  const cho=6-Number(viecCu>0)-Number(tien)-Number(thu>0)
  return ds.filter(m=>m.con>=-3 && m.con<=7).slice(0,cho)
}
