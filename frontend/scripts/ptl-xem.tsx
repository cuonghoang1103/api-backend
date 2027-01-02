// Dữ liệu chỉ dùng để chụp giao diện. Tất cả thao tác chỉ thay đổi bộ nhớ trong trang.
import { useState,useEffect,useContext,createContext } from 'react'
import { HomNay } from '../src/components/phatTrien/HomNay'
import { House,CalendarDays,Target,History,Languages,Wallet } from 'lucide-react'
import { dich } from '../src/components/phatTrien/tinh'
import {Viet,So} from '../src/components/phatTrien/HieuBai'
import {moiViet} from '../src/components/phatTrien/hocDuoc'
const ctx=createContext(null)
export const useRouter=()=>({push(){}})
export const hoiCuongMini=chu=>{window.dispatchEvent(new CustomEvent('chat',{detail:chu}));return true}
export const useTrang=()=>useContext(ctx)
export const useT=()=>dich(useTrang().en)
export const useChu=()=>s=>s||''
export const usePhut=()=>useTrang().now
export const useKey=()=>['pt','mau']
export const s=new Proxy({},{get:(_,k)=>k})
export const useQueryClient=()=>({invalidateQueries(){}})
export const useDoc=(route,{params={}}={})=>{
  const {g,h,so}=useTrang()
  const bo=x=>x.toLowerCase().normalize('NFD').replace(/\p{Mark}/gu,'').replaceAll('đ','d')
  if(route==='GET /so-hieu-bai')return {data:so.filter(x=>bo(x.title).includes(bo(params.mon||'')) && bo([x.title,x.hocDuoc,x.conMo].join(' ')).includes(bo(params.q||'')))}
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
export const api=async(route,o)=>{
  if(route==='PATCH /viec/:id')window.dispatchEvent(new CustomEvent('save',{detail:o}))
  if(route.endsWith('/xong'))return o
}
export default function Link({href,...props}){
  return <a {...props} href="#" onClick={e=>{e.preventDefault();if(href.includes('so-hieu-bai'))window.dispatchEvent(new Event('book'))}}/>
}
function Demo(){
  const [sample,set]=useState({id:'08:30',en:false})
  const {id,en}=sample,t=dich(en)
  const [canh,play]=useState()
  const [done,mark]=useState([])
  const [ghi,viet]=useState()
  const [chat,ke]=useState('')
  const [saved,save]=useState({})
  const [book,mo]=useState(false)
  const ngay=id==='week'?'2027-01-11':'2027-01-05'
  const gio=id.includes(':')?id:({one:'09:05',all:'21:05',news:'10:30',week:'07:15',write:'09:05',book:'09:10',short:'09:10',review:'09:10',answer:'09:10'})[id]
  const titles=[t('Ôn chữ kana','Review kana'),t('Làm giao diện giỏ hàng','Build the cart UI'),t('Luyện nghe tiếng Anh','English listening')]
  useEffect(()=>{
    function update(e){
      if(e.source===parent && typeof e.data?.id==='string')set(e.data)
    }
    const events={message:update,book:()=>{mo(true);viet(undefined)},chat:e=>ke(e.detail),save:e=>save(prev=>({...prev,[e.detail.id]:e.detail.body}))}
    for(const [name,fn] of Object.entries(events))window.addEventListener(name,fn)
    return ()=>{for(const [name,fn] of Object.entries(events))window.removeEventListener(name,fn)}
  },[])
  function celebrate(i,n){
    play({title:titles[i],cu:9,moi:9,xp:10,soViec:n,truoc:{muc:9,soViec:n-1}})
  }
  useEffect(()=>{
    const n=id==='one'?1:id==='all'?3:0
    mark([0,1,2].slice(0,n || (gio>='19:30'?2:gio>='09:00'?1:0)))
    mo(false);ke('');viet(id==='write'?viec[0]:undefined)
    window.scrollTo(0,0)
    if(n)celebrate(n-1,n)
    else play(undefined)
  },[sample])
  useEffect(()=>{
    if(!canh)return
    const id=setTimeout(()=>play(undefined),5200)
    return ()=>clearTimeout(id)
  },[canh])
  const viec=titles.map((title,id)=>({title,id,con:[],date:ngay,done:done.includes(id),category:id===1?'WORK':'LANGUAGE',...saved[id],estimateMinutes:sample.id==='short'?5:[60,35,60][id],
    themBoi:id===1 && sample.id==='news'?'claude':null}))
  const muc=(id,batDau,ketThuc,lop=false)=>({id,ngay,batDau,ketThuc,khoa:String(id),loai:lop?'LOP':'VIEC',
    tieuDe:lop?'FER202':viec[id].title,phong:lop?'BE-403':null,trangThai:done.includes(id)?'XONG':'CHUA'})
  const next=viec.find(x=>!x.done)
  const so=[
    [t('Mảng và object','Arrays and objects'),t('Mảng giữ thứ tự. Object giúp mình tìm giá trị bằng tên, như lấy tên từ hồ sơ.','An array keeps the order. An object lets me look up a value by name.'),t('Khi nào nên dùng Map?','When should I use a Map?'),'claude',t('Thử dùng mã sinh viên làm khoá rồi tìm một người nhé.','Try using student IDs as keys and looking someone up.')],
    [t('Tiếng Nhật · あ và お','Japanese · あ and お'),t('お có một nét nhỏ bên phải.','お has a short stroke on the right.'),'','gpt',t('Viết lại hai chữ cạnh nhau thử nhé.','Try writing them side by side.')],
    [t('FER202 · State','FER202 · State'),t('Khi state đổi, React gọi lại component.','React calls the component again when state changes.'),t('Khi nào React gộp cập nhật?','When does React batch updates?'),'claude-duet',t('Hãy thử tăng biến đếm hai lần trong cùng một lần bấm.','Try incrementing a counter twice in one click.')],
    [t('Tiếng Anh · nghe nối âm','English · connected speech'),t('Mình nghe cả cụm thay vì tách từng từ.','I listen to the phrase as a whole.')],
    [t('Cơ sở dữ liệu','Databases'),t('Khoá chính phân biệt từng dòng.','A primary key identifies each row.')]
  ].map(([title,hocDuoc,conMo,tu,chu],i)=>({viecId:i+10,title,hocDuoc,conMo,...saved[i+10],ngay:['2027-01-02','2027-01-02','2027-01-01','2026-12-29','2026-12-15'][i],
    loiNhan:tu?[{id:i,chu,tu,createdAt:'2027-01-02T10:12:00+07:00'}]:[]}))
  useEffect(()=>{
    if(!['review','answer','short','news'].includes(id))return
    const timer=setInterval(()=>{
      const el=document.querySelector(id==='short'?'.noteLine':id==='news'?'.news':'.recall')
      if(!el)return
      clearInterval(timer)
      if(id==='answer' && !el.querySelector('.noteContent'))el.querySelector('button')?.click()
      el.scrollIntoView({block:'center'})
    },70)
    return ()=>clearInterval(timer)
  },[sample])
  const h={ngay,onLai:['review','answer'].includes(id)?{...so[0],viecId:id==='review'?10:20}:null,phienBan:'2027.01',nhanVat:{ten:'CuongMini',than:'cuongmini',trangThai:'THUONG',chang:4,cao:.91,mo:{}},
    hoSo:{timezone:'Asia/Ho_Chi_Minh'},viec,viecCu:{ds:[],tong:0},viecCuKyTruoc:0,
    tinMoi:id==='news'?{tu:'claude',chu:t('Mình thêm phần giỏ hàng vào 16:00 rồi. Thử nút tăng số lượng trước nhé?','I added the cart UI for 16:00. Shall we start with the quantity button?'),createdAt:ngay+'T10:24:00+07:00',id:9,viecId:1}:null,
    muc:{level:9,xp:420+done.length*10,trongMuc:54,canMuc:100},vong:{xong:done.length,tong:3},
    viecTiep:next?{viec:next,lyDo:{ma:'UU_TIEN',bien:{}}}:null,goiY:[],daLam:done.map(()=>({xp:10})),
    ngayNay:{energy:2,cauHoi:{vi:'Hôm nay mình muốn thử điều gì?',en:'What would I like to try today?'}},
    denLucNhinTuan:id==='week',sapHan:[{loai:'VIEC',id:1,con:1,title:t('Nộp bài thực hành','Submit lab work')}],
    lich:{homNay:[muc(0,'08:00','09:00'),muc(3,'12:50','15:10',true),muc(1,'16:00','16:35'),muc(2,'19:30','20:30')],ngayMai:[{...muc(0,'08:00','09:00'),trangThai:'CHUA'},muc(3,'12:50','15:10',true)]}}
  const g={muc:h.muc,doVat:[],soNgay:50,soBai:13,soCotMoc:2}
  return <ctx.Provider value={{h,g,en,so,viet,now:{ngay,gio},suaVai(){},mung:({id,body})=>{
    if(body.xong){if(moiViet(viec[id]))viet(viec[id]);celebrate(id,done.length+1);mark([...done,id])}else mark(done.filter(x=>x!==id))
  }}}>
    <main className="page"><div className="wrap">
      <nav className="nav">{[House,CalendarDays,Target,History,Languages,Wallet].map((Icon,i)=>
        <a aria-current={i?undefined:'page'} key={i}><Icon/>{(en?['Today','Calendar','Goals','Versions','Languages','Money']:['Hôm nay','Lịch','Mục tiêu','Phiên bản','Ngoại ngữ','Tiền'])[i]}</a>)}</nav>
      {book||id==='book'?<So/>:<HomNay canh={canh} caiDat={()=>{}}/>}
      {ghi && <Viet v={ghi} close={()=>viet(undefined)}/>}
      {chat && <Hop title="CuongMini" close={()=>ke('')}><textarea rows={6} defaultValue={chat}/></Hop>}
    </div></main>
  </ctx.Provider>
}
window.ReactDOM.createRoot(document.getElementById('app')).render(<Demo/>)
