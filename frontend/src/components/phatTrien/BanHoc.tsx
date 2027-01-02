import {useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import {Maximize} from 'lucide-react'
import {s,useT,useTrang,useChu,useKey} from './chung'
import {Phong,type Canh} from './Phong'
import {usePhut} from './usePhut'
import {demNguoc,phut,theoGio} from './gioLich'
import {hoatDongLuc,moTa} from './sinhHoat'
import {tenBan} from './troLy'
import type {Goc} from './types'
import type {NhomCau} from './loiBan'

const banNhap=()=>document.hidden || !!document.querySelector('dialog[open],input:focus,textarea:focus,[contenteditable=true]:focus')
const dongTac=['chao','dongY','cuoiTit','omTim','toMo','vui','coLen','thaTim','tuHao','yTuong']
function Bong({text}:{text:string}){
  const [n,set]=useState(0)
  useEffect(()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){set(text.length);return}
    const id=setInterval(()=>set(i=>{
      if(i+3>=text.length)clearInterval(id)
      return i+3
    }),35)
    return ()=>clearInterval(id)
  },[text])
  return <div className={s.speech} title={text}><span className={s.sr} role="status">{text}</span><span aria-hidden>{text.slice(0,n)}</span></div>
}

export function BanHoc({g,canh,het}:{g?:Goc;canh?:Canh;het:boolean}){
  const {h,suaVai}=useTrang()
  const t=useT(),chu=useChu()
  const key='pt-noi-'+useKey()[1]
  const now=usePhut(h.hoSo.timezone)
  const ds=h.lich?.homNay||[]
  const v=h.viecTiep?.viec
  const tap=v?.focusStartedAt?v:h.viec.find(x=>x.focusStartedAt)
  const a=hoatDongLuc(now,ds,{...h.hoSo,tap,viec:h.viec})
  const lop=ds.filter(m=>m.loai==='LOP' && m.trangThai==='CHUA' && m.batDau && m.batDau>now.gio && phut(m.batDau)-phut(now.gio)<=120).sort(theoGio)[0]
  const vang=a.ma==='DI_HOC',ngu=a.ma==='NGU',ve=a.ma==='NGHI' && !!a.muc
  const gio=Number(now.gio.slice(0,2))
  const [muc,doi]=useState('nhieu')
  const [text,noi]=useState('')
  const [cuChi,dien]=useState<{ten:string}>()
  const gan=useRef<string[]>([]),buoc=useRef(0),luot=useRef(0)
  const ref=useRef<HTMLDivElement>(null)
  const [hien,thay]=useState(true)
  const vuaNoi=useRef({luc:0,ma:''}),soCau=useRef(0)
  const ban=!!tap
  const lang=t('vi','en')
  const canhNoi=a.ma+lang+(h.tinMoi?.id??0)
  useEffect(()=>{
    try{doi(localStorage.getItem(key)||'nhieu')}catch{}
    const ob=new IntersectionObserver(([entry])=>thay(entry.isIntersecting))
    ob.observe(ref.current!)
    function chi(){dien({ten:'chi'})}
    window.addEventListener('pt-nhac',chi)
    return ()=>{ob.disconnect();window.removeEventListener('pt-nhac',chi)}
  },[key])
  function doc(tuCham=false,dau=false){
    if(!hien || banNhap() || ban || vang || muc==='im')return
    if(!tuCham && !canh && vuaNoi.current.ma===canhNoi && Date.now()-vuaNoi.current.luc<(ngu?1800000:15000))return
    const id=++luot.current
    const them=h.viec.find(x=>!x.done && x.themBoi && x.id===h.tinMoi?.viecId)??h.viec.find(x=>!x.done && x.themBoi)
    let nhom:NhomCau='choi',ten='',cau=''
    if(canh){nhom='xong';ten=chu(canh.title)}
    else if(ngu || a.ma==='CHUAN_BI_NGU')nhom='nghi'
    else if(lop){
      nhom='lop'
      const truoc=demNguoc(lop,now,t).truoc
      const phong=lop.phong?t(' ở ',' in ')+lop.phong:''
      ten=t(truoc+' học '+chu(lop.tieuDe)+phong+'.',chu(lop.tieuDe)+phong+' '+truoc+'.')
    }else if(them?.themBoi && !tuCham && (!dau || h.tinMoi?.viecId===them.id)){
      cau=tenBan[them.themBoi]+t(' thêm cho bạn “',' added “')+chu(them.title)+'”.'
    }else if(dau && gio<11)nhom='sang'
    else if(a.muc && !ve)nhom='hoc'
    else if(dau && !ve)cau=gio<18?t('Chào buổi chiều! Mình cùng xem lịch nhé?','Good afternoon! Shall we check the plan?'):t('Chào buổi tối! Hôm nay bạn thế nào?','Good evening! How was your day?')
    else if(v && !het && soCau.current%2===0){nhom='viec';ten=chu(v.title)}
    void import('./loiBan').then(mod=>{
      if(id!==luot.current || banNhap())return
      vuaNoi.current={luc:Date.now(),ma:canhNoi}
      soCau.current++
      const line=cau&&!gan.current.includes(cau)?cau:mod.noi(nhom,t,ten,gan.current)
      gan.current=[...gan.current.slice(-7),line]
      noi(line)
      if(tuCham && !ngu)dien({ten:dongTac[++buoc.current%dongTac.length]})
    }).catch(()=>{})
  }
  const docRef=useRef(doc)
  docRef.current=doc
  useEffect(()=>{
    noi('')
    if(muc==='im'||!hien||ban||vang)return
    const first=setTimeout(()=>docRef.current(false,true),canh?0:550)
    let timer:ReturnType<typeof setTimeout>
    function hen(){
      if(ngu || a.ma==='CHUAN_BI_NGU')return
      timer=setTimeout(()=>{docRef.current();hen()},(muc==='it'?100000:25000)+Math.random()*20000)
    }
    hen()
    return ()=>{luot.current++;clearTimeout(first);clearTimeout(timer)}
  },[muc,hien,ban,vang,ngu,a.ma,canh,h.tinMoi?.id,lang])
  useEffect(()=>{
    if(!text)return
    const id=setTimeout(()=>noi(''),Math.min(15000,6500+text.length*32))
    return ()=>clearTimeout(id)
  },[text])
  const phong=a.muc?.phong?', '+a.muc.phong:''
  return <div className={s.homeRoom} ref={ref}>
    <div className={s.room}>
      <Phong soViec={h.vong.xong} n={h.nhanVat} g={g} gio={gio<5||gio>=18?'toi':gio<13?'sang':'chieu'}
        song={a.ma} focus={!!tap} am={het} ve={ve} cuChi={cuChi} canh={canh}/>
      {vang?<div className={s.paper}>{t('Mình đang ở lớp ','I’m in class · ')}<b>{chu(a.muc?.tieuDe)}{phong}</b>
        {t('Về lúc ','Back at ')}{a.denLuc}</div>:
        <button className={s.touch} aria-label={t('Trò chuyện với ','Talk to ')+h.nhanVat.ten} disabled={!!tap||muc==='im'} onClick={()=>doc(true)}/>}
      {ngu && <span className={s.zz} aria-hidden>z ᶻ</span>}
      {text && !vang && <Bong key={text} text={text}/>}
      {canh && <div key={canh.soViec} data-all={het} className={s.spark} aria-hidden>{Array.from({length:het?22:5},(_,i)=>
        <i key={i} style={{left:(i*37%96)+'%',animationDelay:i%6*.08+'s'}}>{het?'▪':'✦'}</i>)}</div>}
      <button className={s.myRoom} onClick={suaVai}>{t('Góc của mình','My room')}<Maximize/></button>
    </div>
    <div className={s.caption}>
      <span role="status">{canh && <b>{canh.moi>canh.cu?t('Mức ','Level ')+canh.moi+' · ':''}+{canh.xp} XP · </b>}{ve?t('Mình vừa tan lớp. ','Back from class. '):''}{moTa(a,t)}</span>
      <select aria-label={t('CuongMini trò chuyện','CuongMini chatter')} value={muc} onChange={e=>{
        doi(e.target.value)
        try{localStorage.setItem(key,e.target.value)}catch{}
      }}>
        <option value="nhieu">{t('Nói nhiều','Chatty')}</option>
        <option value="it">{t('Nói ít','Occasional')}</option>
        <option value="im">{t('Im lặng','Silent')}</option>
      </select>
    </div>
    {h.denLucNhinTuan && <Link href="/dashboard?muc=tuan" className={s.text}>{t('Mình cùng nhìn lại tuần qua nhé?','Shall we look back on the week?')} →</Link>}
  </div>
}
