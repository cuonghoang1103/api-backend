import {useState} from 'react'
import {Hop,s,useT,useTrang} from './chung'
import {SuaViec} from './Viec'
import {tachViec} from './tachViec'
export default function NhoGiup({chu,close}:{chu:string;close:()=>void}){
  const {h}=useTrang()
  const t=useT()
  const [hen]=useState(()=>tachViec(chu,h.ngay))
  return <Hop title={t('Xem lại trước khi lưu','Check before saving')} close={close}>
    <SuaViec hen={hen} close={close}/>
  </Hop>
}
