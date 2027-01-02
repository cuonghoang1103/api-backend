import type {HieuBai,Viec} from './types'

export function moiViet(v:Viec){
  const hoc=v.category==='SCHOOL'||v.category==='LANGUAGE'||!!v.language||!!v.linkUrl
  return hoc && (v.estimateMinutes??v.focusMinutes??0)>=10 && !v.hocDuoc && !v.conMo
}

// Máy chủ chọn đúng một mục đến hạn, kể cả lượt hỏi lại sau khi quên.
export function chonOn(bai:HieuBai|null,ngay:string){
  if(!bai || (!bai.hocDuoc?.trim() && !bai.conMo?.trim()))return null
  const cach=(Date.parse(ngay)-Date.parse(bai.ngay))/86400000
  return cach>0?{bai,cach}:null
}

type Chu=Pick<Viec,'hocDuoc'|'conMo'>
export function banNhap(v:Chu,luu:string|null){
  const goc={hocDuoc:v.hocDuoc??'',conMo:v.conMo??''}
  if(luu)try{
    const d=JSON.parse(luu)
    if(d?.goc===JSON.stringify(goc) && typeof d.hocDuoc==='string' && typeof d.conMo==='string')
      return {hocDuoc:d.hocDuoc,conMo:d.conMo}
  }catch{}
  return goc
}
export function giuNhap(v:Chu,chu:Chu){
  const goc=JSON.stringify(banNhap(v,null))
  return JSON.stringify(chu)===goc?null:JSON.stringify({goc,...chu})
}
