import { ngaySau, type Dich } from './tinh'
import { phut, theoGio } from './gioLich'
import type { MucLich } from './types'

export const thuHai=(ngay:string)=>ngaySau(ngay,-((new Date(ngay).getUTCDay()+6)%7))
// Lời mời ngày thứ Hai vẫn dành cho tuần vừa hết.
export const tuanNhinLai=(ngay:string)=>thuHai(ngaySau(ngay,-1))
export const tenThu=(i:number,t:Dich)=>t(i===6?'CN':'T'+(i+2),['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i])
export const hhmm=(n:number)=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')

// Mỗi nhóm giao nhau dùng chung số cột. Trả cột ngay ở phút kết thúc.
// minPhut chỉ dành cho vùng bấm, không dùng để kết luận trùng lịch.
export function xepCot(ds:MucLich[],minPhut=0){
  const o=ds.filter(m=>m.batDau).sort(theoGio).map(m=>{
    const tu=phut(m.batDau!)
    const den=m.ketThuc?phut(m.ketThuc):tu+30
    return {m,tu,den:Math.max(den,tu+minPhut),cot:0,tong:1}
  })
  let dau=0,cuoi=0
  const het:number[]=[]
  function chot(den:number){
    for(let i=dau;i<den;i++)o[i].tong=het.length
    dau=den
    het.length=0
  }
  o.forEach((x,i)=>{
    if(x.tu>=cuoi)chot(i)
    const cot=het.findIndex(p=>p<=x.tu)
    x.cot=cot<0?het.length:cot
    het[x.cot]=x.den
    cuoi=Math.max(cuoi,x.den)
  })
  chot(o.length)
  return o
}
