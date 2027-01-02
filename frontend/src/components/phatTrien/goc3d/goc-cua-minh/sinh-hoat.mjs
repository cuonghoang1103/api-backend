import * as T from 'three'
import {kana,netLuc} from './net-kana.mjs'
import {em,kep} from '../nhan-vat/emote.mjs'
import {xuong} from './khoi.mjs'

// Tọa độ mặt sàn trong phòng, lối đi giữa bàn bên trái và kệ bên phải.
const ban=[.09,.08],tham=[.13,.41],cua=[.03,-.48],cay=[-.47,.55],dem=[.47,.51],giuong=[.7,.28]
const hoc=new Set(['HOC_BAI','GO_CODE','TIENG_NHAT','TIENG_ANH','THI'])
const diem=ma=>hoc.has(ma)?ban:ma==='DI_HOC'?cua:ma==='NGU'?giuong:ma==='CHUAN_BI_NGU'?dem:tham
const goc=-.39,cos=Math.cos(goc),sin=Math.sin(goc)
const huong=(a,b,u)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*em(u)
const dai=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const tim=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1])+goc

export function hanhTrinh(){
  let ma,viTri,quay=0,huongCu=0,loTrinh=[],luc=0,ranh=0,quang=0
  return (m,t,tinh,mung=false)=>{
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
  bed.hop(0,.088,0,1.88,.17,1.09,0xb57866,.08)
  bed.hop(0,.224,0,1.86,.148,1.07,0xdfd6ff,.07)
  bed.hop(-.91,.392,0,.148,.784,1.125,tim,.064)
  bed.hop(-.91,.756,0,.15,.09,1.13,0xaa97f0,.042)
  bed.hop(-.415,.337,0,.81,.095,1.03,kem,.047)
  // Chăn rỗng bên trong, hai mép rủ xuống nệm.
  const chan=new T.Shape()
  chan.moveTo(-.55,.25)
  chan.lineTo(-.55,.59)
  chan.bezierCurveTo(-.55,.93,.55,.93,.55,.59)
  chan.lineTo(.55,.25)
  chan.lineTo(.46,.25)
  chan.lineTo(.46,.59)
  chan.bezierCurveTo(.46,.80,-.46,.80,-.46,.59)
  chan.lineTo(-.46,.25)
  chan.closePath()
  const vai=new T.ExtrudeGeometry(chan,{depth:.61,steps:10,bevelSegments:4,bevelSize:.018,bevelThickness:.018})
  vai.rotateY(Math.PI/2)
  const pos=vai.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i)
    pos.setY(i,y-Math.max(0,x-.23)*.49*(y-.25))
  }
  vai.computeVertexNormals()
  const duvet=new T.Mesh(vai,new T.MeshStandardMaterial({color:0x8974db}))
  duvet.position.x=.144
  const fold=new T.Mesh(new T.ExtrudeGeometry(chan,{depth:.071,bevelSize:.025,bevelThickness:.022,bevelSegments:4}).rotateY(Math.PI/2),new T.MeshStandardMaterial({color:0xcab8fe}))
  fold.position.x=.132
  bed.hop(.727,.431,0,.083,.37,1.04,0x8974db,.04)
  bed.hop(.91,.42,-.34,.08,.42,.08,dam)
  bed.cau(.91,.67,-.34,.14,.14,.14,0xffd278)
  const lit=bed.gop(g,'Giường ngủ')
  duvet.name='Chăn'
  fold.name='Viền chăn'
  lit.add(duvet,fold)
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
  let truoc,chu=[]
  function vietChu(t){
    const {kyTu,net}=netLuc(t)
    if(kyTu!==truoc){
      for(const o of chu){viet.remove(o);o.geometry.dispose();o.material.dispose()}
      truoc=kyTu
      chu=kana[kyTu].map(d=>{
        const path=document.createElementNS('http://www.w3.org/2000/svg','path')
        path.setAttribute('d',d)
        const len=path.getTotalLength()
        const pts=Array.from({length:65},(_,i)=>{
          const {x,y}=path.getPointAtLength(i/64*len)
          return new T.Vector3((x-54.5)*.0031,(54.5-y)*.0031,.038)
        })
        const geo=new T.TubeGeometry(new T.CatmullRomCurve3(pts),64,.008,6)
        const obj=new T.Mesh(geo,new T.MeshBasicMaterial({color:kem}))
        obj.userData.pts=pts
        viet.add(obj)
        return obj
      })
    }
    phan.visible=false
    chu.forEach((o,i)=>{
      const buoc=Math.floor(net[i]*64)
      o.geometry.setDrawRange(0,buoc*36)
      if(net[i]>0 && net[i]<1){phan.visible=true;phan.position.copy(o.userData.pts[buoc])}
    })
  }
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
    lit.quaternion.copy(g.quaternion).invert()
    lit.rotateY(.24)
    const cao=g.position.y/g.scale.x
    lit.position.set(-.46,-cao,0).applyQuaternion(lit.quaternion)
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
