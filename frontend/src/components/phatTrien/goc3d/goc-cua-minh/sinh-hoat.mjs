import {em,kep} from '../nhan-vat/emote.mjs'
import {xuong} from './khoi.mjs'

// Tọa độ mặt sàn trong phòng, lối đi giữa bàn bên trái và kệ bên phải.
const ban=[.09,.08],tham=[.13,.41],cua=[.03,-.48],cay=[-.47,.55],dem=[.47,.51],giuong=[.78,.46]
const hoc=new Set(['HOC_BAI','GO_CODE','TIENG_NHAT','TIENG_ANH','THI'])
const diem=ma=>hoc.has(ma)?ban:ma==='DI_HOC'?cua:ma==='NGU'?giuong:ma==='CHUAN_BI_NGU'?dem:tham
const goc=-.39,cos=Math.cos(goc),sin=Math.sin(goc)
const huong=(a,b,u)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*em(u)
const dai=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const tim=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1])+goc

export function hanhTrinh(){
  let ma,viTri,quay=0,huongCu=0,loTrinh=[],luc=0,ranh=0,quang=0
  return (m,t,tinh)=>{
    const doi=m!==ma
    const den=diem(m)
    if(!ma || tinh){
      viTri=den;loTrinh=[];quay=0;luc=t-2;ranh=t+52
    }else if(doi || (t>=ranh && ['NGHI','CHOI','AN'].includes(m))){
      const dich=doi?den:viTri===cay?dem:viTri===dem?tham:cay
      const qua=viTri===cua||dich===cua?ban:tham
      const ds=[viTri,qua,dich]
      if(dai(viTri,dich)<.02 || (dich===giuong && viTri===dem))ds.splice(1,1)
      loTrinh=[]
      let start=t+.42,q=huongCu
      quay=huongCu
      for(let i=1;i<ds.length;i++){
        const a=ds[i-1],b=ds[i],d=dai(a,b)
        if(d<.02)continue
        const g=tim(a,b),end=start+.36+d/.63
        loTrinh.push({a,b,start,end,q,g,d})
        q=g;start=end
      }
      luc=loTrinh.length?start:t-.9
      quang=0
      ranh=t+45+Math.random()*40
    }
    ma=m
    while(loTrinh.length && t>=loTrinh[0].end){
      const o=loTrinh.shift()
      viTri=o.b;quay=o.g;quang+=o.d
    }
    const o=loTrinh[0]
    const u=o?kep((t-o.start-.36)/(o.end-o.start-.36)):0
    const theta=o?huong(o.q,o.g,(t-o.start)/.36):huong(quay,viTri===cay?-1.15:viTri===dem?-.48:m==='SOAN_CAP'?-1.1:0,(t-luc)/.45)
    huongCu=theta
    if(o)viTri=o.a.map((a,i)=>a+(o.b[i]-a)*u)
    const [x,z]=viTri
    return {x:x*cos+z*sin,z:z*cos-x*sin,theta,di:o && u>0?quang+u*o.d:null,
      toi:tinh?1:em((t-luc-.4)/.5),vang:m==='DI_HOC' && !o,ganCay:viTri===cay}
  }
}

export function doSinhHoat(g){
  const kem=0xffefd2,tim=0x7161cc,dam=0x39335c,ngoc=0x40d5bf
  const desk=xuong()
  desk.hop(0,.108,.51,1.02,.048,.33,kem,.022)
  for(const x of [-.42,.42])desk.hop(x,.051,.53,.073,.102,.23,0xd88661)
  const ban=desk.gop(g,'Bàn học thấp')
  const bed=xuong()
  bed.hop(0,.088,0,1.88,.17,1.09,0xb57866,.08)
  bed.hop(0,.224,0,1.86,.148,1.07,0xdfd6ff,.07)
  bed.hop(-.82,.44,0,.12,.72,1.06,tim,.05)
  bed.cau(-.48,.3,-.13,.31,.08,.31,kem)
  bed.hop(.91,.42,-.34,.08,.42,.08,dam)
  bed.cau(.91,.67,-.34,.14,.14,.14,0xffd278)
  const lit=bed.gop(g,'Giường ngủ')
  const ngu=xuong()
  ngu.cau(.91,.67,-.34,.134,.134,.134,0xffeeab)
  ngu.sao(.91,.67,-.203,.08,0xfff3b7)
  ngu.gop(lit,'Đèn ngủ',true)
  const tai=xuong()
  for(const i of [-1,1]){
    tai.cau(i*.482,.66,0,.067,.139,.122,dam)
    tai.cau(i*.529,.66,0,.045,.109,.103,ngoc)
    tai.cau(i*.54,.66,.081,.024,.048,.025,kem)
  }
  tai.day(Array.from({length:17},(_,i)=>[.49*Math.cos(i*Math.PI/16),.69+.437*Math.sin(i*Math.PI/16),0]),.025,tim)
  const nghe=tai.gop(g,'Tai nghe')
  const bang=xuong()
  bang.hop(0,0,0,.47,.34,.038,0xecaa69)
  bang.hop(0,0,.02,.43,.30,.012,0x22495b)
  const viet=bang.gop(g,'Bảng kana')
  const net=[[[.01,.118],[-.012,-.098]], [[-.083,.095],[.09,.095]], [[-.068,.045],[.077,.045]], [[-.12,-.012],[.117,-.012]], [[-.02,-.01],[-.10,-.094]], [[.02,-.01],[.107,-.094]]]
  const chu=net.map(([a,b])=>{
    const k=xuong()
    k.que([0,0,0],[b[0]-a[0],b[1]-a[1],0],.008,kem)
    const o=k.gop(viet,'Nét chữ')
    o.position.set(...a,.036)
    return o
  })
  const but=xuong()
  but.que([0,0,0],[.104,.035,.06],.012,kem)
  const phan=but.gop(viet,'Phấn')
  const page=xuong()
  page.hop(.108,0,0,.216,.15,.008,kem)
  const trang=page.gop(g,'Lật trang')
  const nuoc=xuong()
  nuoc.tru(0,0,0,.097,.16,ngoc)
  nuoc.que([0,0,0],[.20,.105,0],.033,ngoc)
  nuoc.vong(-.09,.02,0,.071,.018,dam)
  const binh=nuoc.gop(g,'Bình tưới')
  return (ma,t,pose,w,mon)=>{
    const ngu=ma==='NGU'
    ban.visible=hoc.has(ma)&&w>.01
    ban.scale.setScalar(w)
    lit.visible=ngu && pose.toi>0
    // Bù phép quay quanh chân, giữ nệm song song với sàn.
    lit.rotation.z=-g.rotation.z
    const haut=g.position.y/g.scale.x
    lit.position.set(-.53,-haut,0).applyAxisAngle(lit.up.clone().set(0,0,1),-g.rotation.z)
    lit.scale.set(em(pose.toi*4),em(pose.toi*4),em(pose.toi*4))
    nghe.visible=ma==='TIENG_ANH'&&w>.01
    nghe.position.y=-.076*w
    nghe.scale.setScalar(w)
    viet.visible=ma==='TIENG_NHAT'&&w>.01
    viet.position.set(-.245,.305,.51)
    viet.scale.setScalar(w)
    const i=t%5*1.55
    chu.forEach((o,j)=>o.scale.setScalar(Math.max(.001,kep(i-j))))
    const [a,b]=net[Math.min(5,Math.floor(i))]
    phan.position.set(a[0]+(b[0]-a[0])*kep(i-5>1?1:i%1),a[1]+(b[1]-a[1])*kep(i-5>1?1:i%1),.047)
    trang.visible=mon?.visible && mon.name==='sach' && t%4<1
    if(trang.visible){trang.position.copy(mon.position);trang.position.z-=.018;trang.rotation.y=Math.PI*em(t%4)}
    binh.visible=pose.ganCay && pose.toi===1
    binh.position.set(0,.23,.394)
    binh.rotation.z=-.4+.18*Math.sin(2*t)
  }
}
