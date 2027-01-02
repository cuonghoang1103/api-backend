import * as T from 'three'
import {kana,netLuc} from './net-kana.mjs'
import {em,kep} from '../nhan-vat/emote.mjs'
import {xuong} from './khoi.mjs'

// Tọa độ mặt sàn trong phòng, lối đi giữa bàn bên trái và kệ bên phải.
const ban=[.09,.08],tham=[.13,.41],cua=[.03,-.48],cay=[-.47,.55],dem=[.47,.51],giuong=[.14,.16]
const hoc=new Set(['HOC_BAI','GO_CODE','TIENG_NHAT','TIENG_ANH','THI'])
const diem=ma=>hoc.has(ma)?ban:ma==='DI_HOC'?cua:ma==='NGU'?giuong:ma==='CHUAN_BI_NGU'?dem:tham
const goc=-.39,cos=Math.cos(goc),sin=Math.sin(goc)
const huong=(a,b,u)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*em(u)
const dai=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const tim=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1])+goc

export function hanhTrinh(){
  let ma,viTri,gioTruoc,quay=0,huongCu=0,loTrinh=[],luc=0,ranh=0,quang=0
  const phut=gio=>Number(gio.slice(0,2))*60+Number(gio.slice(3))
  return (m,t,tinh,mung=false,gio)=>{
    const denGioNgu=m==='NGU' && ma!==m && gio && gioTruoc && phut(gio)===(phut(gioTruoc)+1)%1440
    gioTruoc=gio
    if(mung && !tinh){
      // Dừng tại vị trí hiện tại, quay lại chào rồi mới chọn đường đi tiếp.
      viTri??=tham
      if(ma!=='MUNG'){luc=t;quay=huongCu;loTrinh=[];ma='MUNG'}
      huongCu=huong(quay,0,(t-luc)/.3)
      const [x,z]=viTri
      return {x:x*cos+z*sin,z:z*cos-x*sin,theta:huongCu,di:null,toi:1,vang:false}
    }
    const doi=m!==ma
    const den=diem(m)
    // Nhảy giờ hoặc mở lại trang giữa đêm thì vào thẳng tư thế ngủ.
    if(!ma || tinh || (doi && m==='NGU' && !denGioNgu)){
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
    const theta=o?huong(o.q,o.g,(t-o.start)/.36):huong(quay,viTri===cay?-1.15:m==='SOAN_CAP'?-.91:0,(t-luc)/.45)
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
  // Bề ngang theo X, đầu giường ở phía tường sau (−Z).
  bed.hop(0,.065,0,1.21,.13,1.40,0xb47968,.064)
  bed.hop(0,.157,0,1.22,.14,1.39,0xe6deff,.07)
  bed.hop(0,.44,-.665,1.31,.88,.132,tim,.066)
  bed.hop(0,.845,-.665,1.32,.092,.14,0xb5a7ee,.046)
  for(const i of [-1,1]){
    bed.hop(i*.594,.45,-.65,.13,.895,.16,tim,.06)
    bed.cau(i*.594,.91,-.65,.071,.071,.071,0xffcf8c)
  }
  // Gối bông tựa lên đầu giường.
  const lit=bed.gop(g,'Giường ngủ')
  const dem=new T.SphereGeometry(1,40,24)
  const p=dem.attributes.position
  const bo=x=>Math.sign(x)*Math.sqrt(Math.abs(x))
  for(let i=0;i<p.count;i++){
    const x=bo(p.getX(i)),y=bo(p.getY(i))
    p.setXYZ(i,x*.594,y*.348,.18*p.getZ(i)*(1+.45*x*x))
  }
  dem.computeVertexNormals()
  const goi=new T.Mesh(dem,new T.MeshStandardMaterial({color:kem,roughness:.94}))
  goi.name='Gối tựa'
  goi.rotation.x=-.29
  goi.position.set(0,.524,-.39)
  lit.add(goi)
  const den=xuong()
  den.sao(.594,.91,-.57,.057,0xffedac)
  den.gop(lit,'Đèn ngủ',true)
  // Mặt chăn liền mạch cong qua đầu gối, hai bên và chân giường rủ xuống.
  const rong=.63
  function matChan(u,v){
    const x=rong*(u+.09*Math.sin(u*Math.PI))*(1-.06*em((v-.83)/.17))
    const le=em((Math.abs(u)-.72)/.28)
    const z=.112+.69*v-.027*le+.038*(1-u*u)*(1-v)
    const chanGiuong=em((v-.79)/.21)
    const y=.397-.048*v+.038*Math.sin(v*3.85)
      -.058*u*u-.12*le-.207*chanGiuong*(1-.61*le-.21*u*u)
      +.012*Math.sin(u*14+v)*Math.sin(v*Math.PI)
    return [x,y,z]
  }
  const vai=new T.PlaneGeometry(1,1,48,32)
  const pos=vai.attributes.position
  for(let i=0;i<pos.count;i++){
    const u=2*pos.getX(i),v=.5-pos.getY(i)
    pos.setXYZ(i,...matChan(u,v))
  }
  vai.computeVertexNormals()
  const chan=new T.Mesh(vai,new T.MeshStandardMaterial({color:0x9183ed,side:T.DoubleSide,roughness:.95}))
  chan.name='Chăn'
  lit.add(chan)
  const mep=xuong()
  mep.day(Array.from({length:33},(_,i)=>matChan(i/16-1,0)),.035,0xd3c9ff,48)
  mep.day(Array.from({length:33},(_,i)=>matChan(i/16-1,1)),.015,0xbeb0ff,48)
  mep.gop(lit,'Viền chăn')
  const zz=xuong()
  for(const [x,y,r] of [[.48,1.117,.046],[.598,1.201,.032]]){
    zz.que([x-r,y+r,.11],[x+r,y+r,.11],.009,kem)
    zz.que([x+r,y+r,.11],[x-r,y-r,.11],.009,kem)
    zz.que([x-r,y-r,.11],[x+r,y-r,.11],.009,kem)
  }
  const zzz=zz.gop(lit,'Zz',true)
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
  let truoc,chu=[]
  function vietChu(t){
    const {kyTu,net}=netLuc(t)
    if(kyTu!==truoc){
      for(const o of chu){viet.remove(o);o.geometry.dispose();o.material.dispose()}
      truoc=kyTu
      // Bù độ hẹp của các mẫu viết tay trên bảng nhỏ, giữ đường cong từng nét.
      const ngang=({'う':1.35,'き':1.18,'く':1.36,'こ':1.12})[kyTu]||1
      chu=kana[kyTu].map(d=>{
        const path=document.createElementNS('http://www.w3.org/2000/svg','path')
        path.setAttribute('d',d)
        const len=path.getTotalLength()
        const pts=Array.from({length:65},(_,i)=>{
          const {x,y}=path.getPointAtLength(i/64*len)
          return new T.Vector3((x-54.5)*.0031*ngang,(54.5-y)*.0031,.038)
        })
        const geo=new T.TubeGeometry(new T.CatmullRomCurve3(pts),64,.0097,8)
        const obj=new T.Mesh(geo,new T.MeshBasicMaterial({color:kem}))
        obj.userData.pts=pts
        viet.add(obj)
        return obj
      })
    }
    phan.visible=false
    chu.forEach((o,i)=>{
      const buoc=Math.floor(net[i]*64)
      o.geometry.setDrawRange(0,buoc*o.geometry.index.count/64)
      if(net[i]>0 && net[i]<1){phan.visible=true;phan.position.copy(o.userData.pts[buoc])}
    })
  }
  const but=xuong()
  // Đầu phấn là chấm màu, không nối thêm một đoạn trắng vào nét đang viết.
  but.cau(0,0,.008,.012,.012,.012,0xffae62)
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
    lit.quaternion.copy(g.quaternion).invert()
    const cao=g.position.y/g.scale.x
    lit.position.set(0,-cao,0).applyQuaternion(lit.quaternion)
    zzz.position.y=.014*Math.sin(t*Math.PI/1.8)
    lit.scale.set(em(pose.toi*4),em(pose.toi*4),em(pose.toi*4))
    nghe.visible=ma==='TIENG_ANH'&&w>.01
    nghe.position.y=-.076*w
    nghe.scale.setScalar(w)
    viet.visible=ma==='TIENG_NHAT'&&w>.01
    viet.position.set(-.245,.305,.51)
    viet.scale.setScalar(w)
    if(viet.visible)vietChu(t)
    trang.visible=!!mon?.visible && mon.name==='sach' && t%4<1
    if(trang.visible){trang.position.copy(mon.position);trang.position.z-=.018;trang.rotation.y=Math.PI*em(t%4)}
    binh.visible=!!pose.ganCay && pose.toi===1
    binh.position.set(0,.23,.394)
    binh.rotation.z=-.4+.18*Math.sin(2*t)
  }
}
