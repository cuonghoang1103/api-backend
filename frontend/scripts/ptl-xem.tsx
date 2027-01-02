// Dữ liệu chỉ dùng để chụp giao diện. Tất cả thao tác chỉ thay đổi bộ nhớ trong trang.
import { useState,useEffect,useContext,createContext } from 'react'
import { HomNay } from '../src/components/phatTrien/HomNay'
import { House,CalendarDays,Target,History,Languages,Wallet } from 'lucide-react'
import { dich } from '../src/components/phatTrien/tinh'
const ctx=createContext(null)
export const useTrang=()=>useContext(ctx)
export const useT=()=>dich(useTrang().en)
export const useChu=()=>s=>s||''
export const usePhut=()=>useTrang().now
export const useKey=()=>['pt','mau']
export const s=new Proxy({},{get:(_,k)=>k})
export const useQueryClient=()=>({invalidateQueries(){}})
export const useDoc=route=>{
  const {g,h}=useTrang()
  return {data:route==='GET /goc'?g:route==='GET /tin'?[h.tinMoi].filter(Boolean):[]}
}
export const Tai=()=>null
export const TienDo=({value,max})=><span className="bar"><span style={{width:100*value/max+'%'}}/></span>
export const LuaChon=({ds})=>Object.entries(ds).map(([k,v])=><option key={k} value={k}>{v}</option>)
export function Hop({children,close,title}){
  return <dialog className="modal" ref={el=>{if(el&&!el.open)el.showModal()}} onCancel={close}>
    <div className="between"><h2>{title}</h2><button className="square" onClick={close}>×</button></div>{children}
  </dialog>
}
export const useGhi=()=>({run:async fn=>{await fn()}})
export const api=async(route,o)=>{if(route.endsWith('/xong'))return o}
export default function Link({href,...props}){
  return <a {...props} href="#" onClick={e=>e.preventDefault()}/>
}
function Demo(){
  const [sample,set]=useState({id:'08:30',en:false})
  const {id,en}=sample,t=dich(en)
  const [canh,play]=useState()
  const [done,mark]=useState([])
  const ngay=id==='week'?'2027-01-11':'2027-01-05'
  const gio=id.includes(':')?id:({one:'09:05',all:'21:05',news:'10:30',week:'07:15'})[id]
  const titles=[t('Ôn chữ kana','Review kana'),t('Làm giao diện giỏ hàng','Build the cart UI'),t('Luyện nghe tiếng Anh','English listening')]
  useEffect(()=>{
    function update(e){
      if(e.source===parent && typeof e.data?.id==='string')set(e.data)
    }
    window.addEventListener('message',update)
    return ()=>window.removeEventListener('message',update)
  },[])
  function celebrate(i,n){
    play({title:titles[i],cu:9,moi:9,xp:10,soViec:n,truoc:{muc:9,soViec:n-1}})
  }
  useEffect(()=>{
    const n=id==='one'?1:id==='all'?3:0
    mark([0,1,2].slice(0,n || (gio>='19:30'?2:gio>='09:00'?1:0)))
    if(n)celebrate(n-1,n)
    else play(undefined)
  },[sample])
  useEffect(()=>{
    if(!canh)return
    const id=setTimeout(()=>play(undefined),5200)
    return ()=>clearTimeout(id)
  },[canh])
  const viec=titles.map((title,id)=>({title,id,con:[],date:ngay,done:done.includes(id),estimateMinutes:[60,35,60][id],
    themBoi:id===1 && sample.id==='news'?'claude':null}))
  const muc=(id,batDau,ketThuc,lop=false)=>({id,ngay,batDau,ketThuc,khoa:String(id),loai:lop?'LOP':'VIEC',
    tieuDe:lop?'FER202':viec[id].title,phong:lop?'BE-403':null,trangThai:done.includes(id)?'XONG':'CHUA'})
  const next=viec.find(x=>!x.done)
  const h={ngay,phienBan:'2027.01',nhanVat:{ten:'CuongMini',than:'cuongmini',trangThai:'THUONG',chang:4,cao:.91,mo:{}},
    hoSo:{timezone:'Asia/Ho_Chi_Minh'},viec,viecCu:{ds:[],tong:0},viecCuKyTruoc:0,
    tinMoi:id==='news'?{tu:'claude',chu:t('Mình thêm phần giỏ hàng vào 16:00 rồi. Thử nút tăng số lượng trước nhé?','I added the cart UI for 16:00. Shall we start with the quantity button?'),createdAt:ngay+'T10:24:00+07:00',id:9,viecId:1}:null,
    muc:{level:9,xp:420+done.length*10,trongMuc:54,canMuc:100},vong:{xong:done.length,tong:3},
    viecTiep:next?{viec:next,lyDo:{ma:'UU_TIEN',bien:{}}}:null,goiY:[],daLam:done.map(()=>({xp:10})),
    ngayNay:{energy:2,cauHoi:{vi:'Hôm nay mình muốn thử điều gì?',en:'What would I like to try today?'}},
    denLucNhinTuan:id==='week',sapHan:[{loai:'VIEC',id:1,con:1,title:t('Nộp bài thực hành','Submit lab work')}],
    lich:{homNay:[muc(0,'08:00','09:00'),muc(3,'12:50','15:10',true),muc(1,'16:00','16:35'),muc(2,'19:30','20:30')],ngayMai:[muc(3,'12:50','15:10',true)]}}
  const g={muc:h.muc,doVat:[],soNgay:50,soBai:13,soCotMoc:2}
  return <ctx.Provider value={{h,g,en,now:{ngay,gio},suaVai(){},mung:({id,body})=>{
    if(body.xong){celebrate(id,done.length+1);mark([...done,id])}else mark(done.filter(x=>x!==id))
  }}}>
    <main className="page"><div className="wrap">
      <nav className="nav">{[House,CalendarDays,Target,History,Languages,Wallet].map((Icon,i)=>
        <a aria-current={i?undefined:'page'} key={i}><Icon/>{(en?['Today','Calendar','Goals','Versions','Languages','Money']:['Hôm nay','Lịch','Mục tiêu','Phiên bản','Ngoại ngữ','Tiền'])[i]}</a>)}</nav>
      <HomNay canh={canh} caiDat={()=>{}}/>
    </div></main>
  </ctx.Provider>
}
window.ReactDOM.createRoot(document.getElementById('app')).render(<Demo/>)
