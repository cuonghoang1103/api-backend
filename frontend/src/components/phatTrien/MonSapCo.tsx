import { useState } from 'react'
import { AlarmClock, Armchair, Award, BookOpen, CalendarDays, Camera, GlassWater, Image, Mailbox,
  PenTool, PiggyBank, Radio, LibraryBig, Sparkles, Stars, CircleDot, RectangleHorizontal, Speaker } from 'lucide-react'
import { s, useT } from './chung'

// Mỗi hình ứng với món tiếp theo trong goc3d/goc-cua-minh/phong.mjs.
function ChauCay(){
  return <svg viewBox="0 0 60 80" fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round">
    <path d="M11 51Q30 55 49 51L45 73Q30 78 15 73Z"/>
    <path d="M9 51V44Q30 40 51 44V51Q30 56 9 51Z"/>
    <path d="M30 47V19M30 45Q27 34 15 28M30 44Q34 31 44 27M30 29Q13 13 30 3Q47 13 30 29ZM24 35Q4 38 5 20Q21 17 24 35ZM36 35Q56 35 55 18Q38 18 36 35Z"/>
  </svg>
}
const mon=[
  [ChauCay,'chậu cây','potted plant'],[LibraryBig,'kệ sách','bookshelf'],
  [RectangleHorizontal,'thảm dệt','woven rug'],[PenTool,'cốc bút','pencil cup'],
  [AlarmClock,'đồng hồ','clock'],[Image,'tranh núi','mountain print'],
  [BookOpen,'sổ tay','notebook'],[Radio,'máy nghe nhạc','music player'],
  [Armchair,'gối hoa','flower cushion'],[CalendarDays,'lịch','calendar'],
  [PiggyBank,'ống heo','piggy bank'],[Speaker,'loa','speaker'],
  [Award,'huy chương','medal'],[GlassWater,'bình nước','water bottle'],
  [CircleDot,'quả bóng','ball'],[Mailbox,'hộp thư','mailbox'],
  [Stars,'chòm sao','constellation'],[Camera,'máy ảnh','camera'],[Sparkles,'dây đèn','fairy lights'],
] as const

export default function MonSapCo({muc}:{muc:number}){
  const t=useT()
  const [open,setOpen]=useState(false)
  const [Icon,vi,en]=mon[muc-1]
  const label=t(`Mức ${muc+1}: ${vi}`,`Level ${muc+1}: ${en}`)
  return <button className={s.unlock} data-first={muc===1} aria-label={label}
    aria-expanded={open} onClick={()=>setOpen(!open)} onBlur={()=>setOpen(false)}
    onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}}>
    <Icon/>{open && <span>{label}</span>}
  </button>
}
