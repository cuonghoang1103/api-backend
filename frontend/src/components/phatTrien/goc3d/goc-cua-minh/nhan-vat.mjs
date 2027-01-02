import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {taoSanKhau} from '../nhan-vat/mo-hinh.mjs'
import {taoKhung,apXuong,dangEmote,em,kep} from '../nhan-vat/emote.mjs'
import {napDanhMuc,napMon,macBan} from '../nhan-vat/tu-do-ban.mjs'
import {mac} from '../tu-do/mac.mjs'
import {dongTac} from '../dien/hanh-dong.mjs'
import {hanhTrinh,doSinhHoat} from './sinh-hoat.mjs'
import {dungMon,mocQuai} from './dao-cu.mjs'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {matTruoc,xuong,tha,bong} from './khoi.mjs'

let tu,tuBan
async function macDo(san,ma,bo){
  if(!bo)return
  const mini=ma==='cuongmini'
  const ds=mini?await(tu??=fetch('/mascots/3d/tu-do.json').then(r=>r.json())):
    (await(tuBan??=napDanhMuc()))[ma]
  if(!Object.hasOwn(ds,bo))throw Error('Không có bộ đồ '+bo)
  const cfg=ds[bo],nap=new GLTFLoader()
  const mon=mini?Object.fromEntries(await Promise.all(Object.keys(cfg.mon).map(async id=>
    [id,await nap.loadAsync('/mascots/3d/cuongmini/'+id+'.glb')]))):
    await napMon(GLTFLoader,ma,cfg)
  const dv=mini?mac({scene:san.actor,animations:Object.values(san.clips)},cfg,mon):macBan(T,san.actor,cfg,mon)
  const cam=mini?Object.keys(cfg.mon).filter(id=>/^tay_(trai|phai)$/.test(cfg.mon[id]))
    .map(id=>san.actor.getObjectByName(id)):dv.cam.map(c=>c.g)
  return {bo,cam,tui:!cfg.giau_ba_lo,
    nen(t){if(mini)dv.frame('dung_tho',t)},
    dat(t,ban){
      if(!mini)dv.capNhat(t,{cat:cam.map(()=>ban)})
      // Đợt hai của Mini tự đổi visible ở nhóm cha khi cập nhật ma trận.
      for(const g of cam)for(const m of g.children)m.visible=!ban
    },
    hoan(){dv.hoan?.()},
    thao(){
      if(mini)dv.remove()
      else dv.thao()
      tha(...Object.values(mon).map(o=>o.scene))
    }}
}

const V=T.Vector3
const tayThat=k=>k.tay.map(t=>t.ban.localToWorld(t.tam.clone()))
const S=Math.sin
function hatSang(cha){
  const o=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  const n=64,rgba=new Uint8Array(4*n*n)
  for(let i=0;i<n*n;i++){
    const d=Math.hypot(i%n-31.5,Math.floor(i/n)-31.5)/32
    rgba.set([255,255,255,255*(1-kep(d))**3],4*i)
  }
  const map=new T.DataTexture(rgba,n,n)
  map.needsUpdate=true
  o.material.map=map
  cha.add(o)
  return o
}

export async function taoBan(canvas,ma){
  const san=await taoSanKhau(canvas,1,ma)
  if(!san)throw Error('Không tạo được WebGL2 để vẽ Góc của mình.')
  const {actor,scene,renderer,buoc}=san,k=taoKhung(T,actor,ma)
  const g=new T.Group()
  scene.add(g)
  g.position.z=.385
  g.add(actor)
  const anhMieng=new Set(),sang={value:0}
  actor.traverse(o=>{
    o.castShadow=['Ve_Dau','Ve_Dau_1','De_ChanT','De_ChanP','Thach'].includes(o.name)
    if(!o.name.startsWith('Mat_'))return
    o.traverse(m=>{
      if(!m.material)return
      const bienDich=m.material.onBeforeCompile
      m.material.onBeforeCompile=shader=>{
        bienDich(shader)
        if(shader.uniforms.cmMieng)anhMieng.add(shader.uniforms.cmMieng.value)
        shader.uniforms.sangMat=sang
        shader.fragmentShader='uniform float sangMat;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
          'outgoingLight*=1.+sangMat*smoothstep(.05,.3,diffuseColor.g);\n#include <opaque_fragment>')
      }
    })
  })
  const thach=ma==='lysi',bay=ma==='hunto',xe=ma==='akili'
  // Dáng đứng tại chỗ: bánh và từng mắt xích giữ đúng ma trận ở quãng đường 0.
  if(xe)for(const o of [san.xich.mat,san.xich.banh]){
    const m=new T.Matrix4(),ds=[]
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m)
      ds.push(o.geometry.clone().applyMatrix4(m))
    }
    o.visible=false
    const coDinh=new T.Mesh(mergeGeometries(ds),o.material)
    o.parent.add(coDinh)
    matTruoc(coDinh)
  }
  const vet=bong(g,0,0,1,.88,.29)
  const de=[-1,1].map(i=>bong(g,i*.1,0,.35,.47,.56))
  const dem=xuong()
  dem.cau(0,.066,-.149,.331,.066,.181,0xbd6382)
  dem.cau(0,.091,-.149,.333,.056,.183,0xffac85)
  const ghe=dem.gop(g,'Đệm ngồi')
  const tia=hatSang(g),den=hatSang(g)
  const cham=new T.Mesh(new T.SphereGeometry(.033,12,8),new T.MeshBasicMaterial({color:0xfffbc9}))
  cham.material.depthTest=false
  cham.renderOrder=5
  g.add(cham)
  const duoi=Array.from({length:7},()=>cham.clone())
  g.add(...duoi)
  const quai=k.tay.map(()=>{
    const o=new T.Mesh(new T.CylinderGeometry(.015,.015,1,10),new T.MeshStandardMaterial())
    g.add(o)
    return o
  })
  let doMac,mon,daoCu
  const duong=hanhTrinh()
  let batDau=0,truoc,ngoai
  function cuChi(ten){ngoai=ten;batDau=null}
  function dien(p,t,a={},tinh=false){
    const song=p.song
    const mungNgay=song && (p.mung || ['xong','len'].includes(a.loai)) && !tinh
    const pose=song && duong(song,t,tinh,mungNgay)
    if(song && !daoCu)daoCu=doSinhHoat(g)
    if(song!==truoc){
      if(song && !tinh)cuChi(song==='CHUAN_BI_NGU'?'buonNgu':song==='NGU'?'ngu':!truoc?'chao':null)
      truoc=song
    }
    if(batDau===null || (pose && pose.toi<1))batDau=t
    const di=pose?.di!=null
    const hoc=!mungNgay && ['HOC_BAI','TIENG_NHAT','GO_CODE','TIENG_ANH','THI'].includes(song)
    const {dangLam,chang=1,trangThai:tt}=p,ngu=song?!mungNgay && song==='NGU' && pose.toi>0:tt==='NGU',met=!song&&tt==='MET',tap=song?hoc:tt==='TAP_TRUNG'
    if(pose){
      g.visible=!pose.vang
      if(!g.visible)return
      g.position.set(pose.x,0,pose.z)
      g.rotation.set(0,pose.theta,0)
    }
    const {loai,u=1}=a,nhap=loai==='nhap',mung=['xong','len','nhapMo'].includes(loai),day=loai==='day'
    const cam=ngu||nhap||mung||mungNgay||day||di?null:song?({GO_CODE:'code',HOC_BAI:'sach',THI:'sach','TAP_THE_DUC':'the-duc'}[song]||null):dangLam||(tap?'sach':null)
    if(mung)ngoai=null
    const et=ngoai && pose?.toi===1 && !di && !tinh && !ngu && !p.focus && dangEmote(ma,ngoai==='chi'?'chao':ngoai,t-batDau)
    const cu=et && !mung?et:null
    const nhay=song && mung && !tinh && !ngu && !di?dangEmote(ma,'nhayMung',Math.max(0,(u-.16)/.84)*1.899):null
    const dong=nhay||cu
    const lam=!!cam,co=p.cao*1.36
    g.scale.setScalar(co/san.height)
    const h=san.height
    const ngoi=pose?Number(hoc&&!mungNgay)*pose.toi*(1-(nhay?.bao||0)):a.ngoi??Number(ngu||met||tap)
    const nang=em((u-.13)/.33)*(1-em((u-.66)/.34))
    const xem=nhap?em((u-.39)*6)*(1-em((u-.82)*6)):0
    const vui=mung||day?nang:tt==='KHOE'&&!lam?(tinh?.64:.56+.12*S(t*5)):0
    const doc=dangEmote(ma,cam==='code'?'goPhim':'docSach',.7+t%1.4)
    const d=dangEmote(ma,'docSach',.8)
    const w=pose?(hoc?ngoi:lam?pose.toi:0):lam?a.cam??1:xem
    d.ha=ngoi*.76+vui*.12+(day||mung?.28*Math.sin(Math.PI*kep(u/.22))**2:0)
      +(tt==='KHOE'&&!tinh?.22*(.5+.5*S(t*5)):0)
    d.tai=vui*.54-ngoi*.28
    d.lac=0
    d.quay=bay&&!tinh?t*11:0
    d.dau={cui:0,nghieng:0,xoay:0}
    d.tay=doc.tay.map(b=>{
      if(vui)return {...b,w:vui,h:[.975,.15,.19]}
      if(thach||xe){
        const f=thach?.58:.45
        return {...b,w:1,h:[f+(1-w)*.14,b.h[1]*w-.46*(1-w),.84]}
      }
      if(w)return nhap?{...b,w,h:[.01,-.14,.99]}:{...b,w}
      return {...b,w:doMac?0:.12+.16*(chang-1),h:[.44,-.86,.38]}
    })
    if(song==='TIENG_NHAT' && !di){
      const i=t%5*1.55
      d.tay[0]={...d.tay[0],w,h:[.12+.18*Math.cos(i*3),.02+.22*Math.sin(i*3),.94],duoi:1}
    }
    if(dong){
      d.tay=dong.tay;d.tai=dong.tai;d.dau=dong.dau;d.ha+=dong.ha;d.lac=dong.lac
      if(ngoai==='chi')d.tay[1]={...d.tay[1],w:dong.bao,h:[.94,-.24,.2],duoi:1}
    }
    const mat=dong?.mat?dong.mat:ngu?'Mat_ngu':met?'Mat_met':mung&&u>.18&&u<.88?'Mat_cuoi_tit':
      !tinh&&!nhap&&t%4.7>4.59?'Mat_ngu':'Mat_nghi'
    const nhin=nhap?[xem*(em((u-.65)*18)*1.56-.78),xem]:lam?[cam==='sach'?.38*S(t*2):0,w]:[0,ngoi*.45]
    const bieuTuong=ngu?'trang':met?'pin':mung?'sao':nhap?'tim':cam==='tieng-anh'?'not':cam==='thu'?'thu':cam==='sach'?'lich':'lenh'
    const noi=!mungNgay && song==='TIENG_ANH' && !di && !tinh
    const diBo=di && san.clips.di
    const soan=!mungNgay && song==='SOAN_CAP' && pose.toi===1 && !dong && san.clips.chinh_quai_cap
    const clip=diBo?'di':soan?'chinh_quai_cap':dongTac.Idle[0]
    if(soan)for(const tay of d.tay)tay.w=0
    const quang=diBo?pose.di/(g.scale.x*(diBo.userData?.toc_do||.34)):t
    san.draw(1,clip,ngu && pose?0:soan && tinh?soan.duration/2:quang,0,mat,dong?.nhin||nhin,noi?t:null,{
      choVe:true,tinh,giay:t,tui:song?['SOAN_CAP','DI_HOC'].includes(song)||p.ve:doMac?.tui,
      buoc:!ngu,mieng:noi?{hien:1,am:.45+.4*S(14*t),bet:.5+.5*S(9*t)}:null,
      bung:ma==='cuongmini'&&bieuTuong==='trang'?'ngu':ma==='cuongmini'?bieuTuong:'Nguc_'+bieuTuong,
      y:dong?.y||(bay?(tinh?0:.017*S(t*2.3))-.031*ngoi:0),
      xuong(){
        doMac?.nen(t)
        const q=k.dau.quaternion.clone(),hoan=apXuong(T,k,d)
        // Trước mặt là −Y trong hệ xương. Bù góc cúi của clip nghỉ tại cổ.
        if(!dong)k.dau.quaternion.copy(k.dau.parent.getWorldQuaternion(new T.Quaternion()).invert())
          .multiply(g.quaternion).multiply(new T.Quaternion().setFromAxisAngle(new V(1,0,0),-Math.PI/2-.055+.05*Math.max(w,ngoi)+.013*(5-chang)))
        const coY=k.dau.position.y,coZ=k.dau.position.z
        if(ngu && pose && ma==='cuongmini'){k.dau.position.y-=.163*pose.toi;k.dau.position.z+=.196*pose.toi}
        if(ngu && pose)k.dau.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new V(0,0,1),-.94*pose.toi))
        const chan=buoc?.chan.map(({x})=>[x,x.position.y])
        for(const [x,y] of chan??[])x.position.y=y-.104*ngoi
        actor.updateMatrixWorld(true)
        doMac?.dat(t,lam||nhap||mung||day||ngu||tt==='KHOE')
        return ()=>{
          doMac?.hoan()
          for(const [x,y] of chan??[])x.position.y=y
          k.dau.position.y=coY;k.dau.position.z=coZ
          k.dau.quaternion.copy(q)
          hoan()
        }
      }})
    if(song && ma==='cuongmini')for(const name of ['Ve_Balo','Ve_Balo_1','Ve_Balo_2','Ve_Quai']){
      const o=actor.getObjectByName(name)
      if(o)o.visible=!ngu && (p.ve===true || ['SOAN_CAP','DI_HOC'].includes(song))
    }
    if(ngu && pose){
      const nam=em((pose.toi-.22)/.78)
      g.rotation.set(0,Math.PI/2*nam,1.215*nam,'ZXY')
      g.rotateOnWorldAxis(new V(0,1,0),.24)
      g.position.y=(.401+(tinh?0:.005*S(t*Math.PI/1.8)))*g.scale.x*em(pose.toi*2.2)
    }
    vet.visible=!ngu||!pose
    actor.updateWorldMatrix(true,true)
    ghe.visible=!!buoc&&ngoi>.01
    ghe.scale.setScalar(ngoi)
    vet.material.uniforms.dam.value=bay?.16:.33
    de.forEach((o,i)=>{
      o.visible=!bay&&(!ngu||!pose)
      if(buoc){
        const f=buoc.chan[i]
        const v=g.worldToLocal(f.x.localToWorld(new V(0,(f.sau+f.truoc)/2,f.day)))
        o.position.set(v.x,.006,v.z)
      }else{
        o.position.x=(i?1:-1)*(xe?.33:.1)
        o.scale.set(xe?.41:.52,xe?.97:.62,1)
      }
    })
    if((mon?.name??null)!==cam){tha(mon);mon=cam?dungMon(g,cam):null}
    for(const o of quai)o.visible=!!mon&&w>.7
    if(mon)mon.visible=!dong
    if(mon && !mon.visible)for(const o of quai)o.visible=false
    if(mon?.visible){
      const [l,r]=tayThat(k).map(v=>g.worldToLocal(v))
      const kichCo=Math.min(.65,r.x-l.x+(cam==='sach'?-.018:.046))
      mon.scale.setScalar(kichCo*em(w))
      const z=Math.max(l.z,r.z)+k.tay[0].r*.88
      const gioiHan=cam==='tien'?(xe?.268:.204):cam==='code'?(thach?.19:.254):.31
      const truoc=thach?.38:xe?.355:bay?.354:cam==='tien'||cam==='code'?.324:.272
      mon.position.set((l.x+r.x)/2,kep((l.y+r.y)*.5-.014,.158,gioiHan),Math.max(z,truoc))
      const [x,y,d,mau]=mocQuai[cam]
      quai.forEach((o,i)=>{
        if(!o.visible)return
        const a=i?r:l,b=new V(i?x:-x,y,d).multiplyScalar(mon.scale.x).add(mon.position)
        const vec=b.clone().sub(a),len=vec.length()
        vec.normalize()
        const bat=a.clone().addScaledVector(thach?new V(0,0,1):vec,Math.min(len,k.tay[i].r*.99))
        vec.subVectors(b,bat).normalize()
        o.position.lerpVectors(bat,b,.5)
        o.scale.set(1,Math.max(.001,bat.distanceTo(b)),1).multiplyScalar(em((w-.7)/.3))
        o.quaternion.setFromUnitVectors(new V(0,1,0),vec)
        o.material.color.set(mau)
      })
    }
    if(pose)daoCu(mungNgay?'CHOI':song,tinh?4:t,pose,w,mon)
    // Đốm sáng đi theo cung cong trước mặt rồi tắt tại ngực hoặc đèn.
    const dich=nhap&&actor.getObjectByName('Nguc_lenh')
    const nguc=dich?g.worldToLocal(new T.Box3().setFromObject(dich).getCenter(new V())):new V(0,.31,.26)
    den.position.set(0,h*(xe?.923:.994)+actor.position.y-(xe||buoc?.042*d.ha:0),.072)
    den.scale.setScalar(h*(.15+.052*chang))
    den.material.color.set(0xffdf8c)
    den.material.opacity=ngu?.08:.18+.13*chang
    const phase=nhap?u/.42:mung?u/.66:2
    const pulse=em((phase-.77)*4)*(1-em((phase-1.03)*2))
    // Tăng nhẹ độ sáng theo màu gốc, tránh bão hoà cả ba kênh thành trắng.
    sang.value=pulse*.32
    den.material.opacity+=pulse
    const arc=f=>{
      const dich=nhap?nguc:den.position
      const p=new V(-1.09*h,.66*h,.74*h).lerp(dich,f)
      p.y+=h*(nhap?.29:.41)*S(f*Math.PI)
      p.z=.73*h+(dich.z-.73*h)*em((f-.87)/.13)
      return p
    }
    tia.visible=cham.visible=phase<=1
    if(tia.visible){
      tia.position.copy(arc(em(phase)))
      cham.position.copy(tia.position)
      tia.scale.setScalar(.53)
      tia.material.color.set(nhap?0x7bfff2:0xffce62)
    }
    duoi.forEach((o,i)=>{
      const f=phase-(i+1)*.024
      o.visible=phase<=1&&f>0
      if(o.visible){o.position.copy(arc(em(f)));o.scale.setScalar(.72-i*.09)}
    })
  }
  return {san,k,g,ma,dien,cuChi,quai,get mon(){return mon},get doMac(){return doMac},
    async mac(bo){
      if((doMac?.bo??null)===(bo??null))return
      san.draw(1,'dung_tho',0,0,'Mat_nghi',[0,0],null,{choVe:true})
      doMac?.thao()
      doMac=null
      doMac=await macDo(san,ma,bo)
    },
    huy(){
      doMac?.thao()
      for(const t of anhMieng)t.dispose()
      // Three giữ LUT ánh sáng ngoài các map của vật liệu.
      const lut=new Set()
      scene.traverse(o=>{
        if(!o.material)return
        const t=renderer.properties.get(o.material).uniforms?.dfgLUT?.value
        if(t)lut.add(t)
      })
      for(const t of lut)t.dispose()
      tha(scene)
      renderer.resetState()
      renderer.dispose()
      return {...renderer.info.memory}
    }}
}
