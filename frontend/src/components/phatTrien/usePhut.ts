import { useEffect, useState } from 'react'
import { gioHoSo } from './gioLich'

export function usePhut(zone:string){
  const [luc,setLuc]=useState(()=>new Date())
  useEffect(()=>{
    let timer:ReturnType<typeof setTimeout>
    function tick(){
      clearTimeout(timer)
      setLuc(new Date())
      timer=setTimeout(tick,60000-Date.now()%60000)
    }
    tick()
    document.addEventListener('visibilitychange',tick)
    return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',tick)}
  },[])
  return gioHoSo(zone,luc)
}
