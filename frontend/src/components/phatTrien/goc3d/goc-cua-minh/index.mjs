import * as T from 'three'
import {HO_SO} from '../nhan-vat/ho-so.mjs'
import {em,kep} from '../nhan-vat/emote.mjs'
import {phong} from './phong.mjs'
import {taoBan} from './nhan-vat.mjs'
import {tha,xuong} from './khoi.mjs'
import {viec} from './dao-cu.mjs'

function denPhong(san,gio,nhe){
  const dem=gio==='toi',chieu=gio==='chieu'
  const [troi,nang,vien,phu]=san.scene.children.filter(o=>o.isLight)
  troi.color.set(dem?0x9794fe:0xfff5e6)
  troi.groundColor.set(dem?0xdf9aaf:0xeeb7a9)
  troi.intensity=dem?1.18:1.48
  nang.position.set(-2.6,4.8,3.7)
  nang.color.set(chieu?0xffc988:dem?0xeecbff:0xfff5e3)
  nang.intensity=dem?1.85:2.16
  vien.position.set(2,3,-3)
  vien.color.set(dem?0x8dcaff:0xffedd8)
  vien.intensity=dem?2.9:1.24
  phu.position.set(3,2,4)
  phu.color.set(0xe2e4ff)
  phu.intensity=dem?.8:1
  const bongNang=nang.shadow
  nang.castShadow=san.renderer.shadowMap.enabled=!nhe
  san.renderer.shadowMap.type=T.PCFShadowMap
  Object.assign(bongNang.camera,{left:-2,right:2,bottom:-2,top:2,near:1,far:13})
  bongNang.camera.updateProjectionMatrix()
  bongNang.mapSize.set(512,512)
  bongNang.normalBias=.008
  bongNang.radius=3
  let denBan=san.scene.getObjectByName('Đèn đọc')
  if(!denBan){denBan=new T.PointLight(0xffb64f,1,1.72,1.6);denBan.name='Đèn đọc';san.scene.add(denBan)}
  denBan.position.set(-.827,.578,-.707)
  denBan.intensity=dem?.68:chieu?.25:.1
}
function duLieu(cu,doi){
  const n={...cu,...doi,goc:{...cu.goc,...doi.goc}}
  if('doMac' in doi)n.mac=doi.doMac
  if(!Object.hasOwn(HO_SO,n.than))throw Error('Thân không hợp lệ')
  if(!(n.cao>0&&n.cao<=1))throw Error('Thiếu chiều cao hợp lệ từ hồ sơ')
  if(n.dangLam&&!Object.hasOwn(viec,n.dangLam)&&n.dangLam!=='thu')throw Error('Việc không hợp lệ')
  if(doi.thuToiHan>0&&!n.dangLam)n.dangLam='thu'
  if(doi.vangMat>=2)n.trangThai='NGU'
  return n
}
function anhTam(canvas){
  const cv=new OffscreenCanvas(canvas.width,canvas.height)
  cv.getContext('2d').drawImage(canvas,0,0)
  return cv
}
function tamAnh(cv,rong,cao){
  const map=new T.CanvasTexture(cv)
  map.colorSpace=T.SRGBColorSpace
  return new T.Mesh(new T.PlaneGeometry(rong,cao),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
}
const ngoi=p=>Number(['MET','NGU','TAP_TRUNG'].includes(p.trangThai))

/** cao, chang và các mốc cũ do nơi gọi cung cấp. Không suy ra chặng từ XP. */
export async function taoGoc(khung,banDau={}){
  const canvas=document.createElement('canvas')
  canvas.style.cssText='display:block;width:100%;height:100%'
  canvas.setAttribute('role','img')
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl)throw Error('WebGL2 không khả dụng. Hãy dùng ảnh dự phòng trong tai-san/goc-cua-minh/.')
  const giam=matchMedia('(prefers-reduced-motion: reduce)')
  const macDinh={than:'cuongmini',mac:null,cao:1,chang:1,gio:'sang',goc:{muc:1},trangThai:'THUONG'}
  let p=duLieu(macDinh,banDau),ban,ph,mo,so,chet=false,banRon=0,hien=true,raf=0
  let t=0,truoc=0,hen=0,canh,tu=0,ngoiCu=ngoi(p),camTu=-1,ngoiTu=-1
  let lia
  let hang=Promise.resolve(),n=0,thoiGian=0,soKhung=0,fps=0
  khung.append(canvas)
  function datCo(w,h,chup=false,le=0){
    const {renderer,camera:c}=ban.san
    if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)
    const rong=chup?1.96:Math.max(4.14,2.73*w/(h-le)),cao=rong*h/w
    // Chừa chỗ cho lời nhắn bằng khung chiếu, giữ canvas phủ kín cả khi lia.
    const dy=le*cao/(2*h)
    Object.assign(c,{left:-rong/2,right:rong/2,top:cao/2+dy,bottom:-cao/2+dy,far:30})
    const y=chup?.737:.81,z=chup?.385:0
    c.position.set(0,y+(chup?.43:1.39),z+8)
    c.lookAt(0,y,z)
    c.updateProjectionMatrix()
  }
  function kichThuoc(){
    const d=p.muc3D==='nhe'?1:Math.min(2,devicePixelRatio)
    const le=parseFloat(getComputedStyle(khung).getPropertyValue('--goc-loi-nhan'))||0
    datCo(Math.max(1,Math.round(khung.clientWidth*d)),Math.max(1,Math.round(khung.clientHeight*d)),
      false,Math.min(le,khung.clientHeight/2)*d)
  }
  function dung(){
    cancelAnimationFrame(raf)
    raf=truoc=hen=0
    soKhung=thoiGian=0
  }
  function an(){return chet||document.hidden||!hien||banRon||!ban}
  function veChoCu(){
    if(!lia)return
    tha(lia.sang)
    lia=null
    const c=ban.san.camera
    c.position.set(0,2.2,8)
    c.zoom=1
    c.updateProjectionMatrix()
  }
  function nhinMonMoi(diem){
    if(!diem || giam.matches)return
    const dich=ph.nha.localToWorld(new T.Vector3(...diem))
    const k=xuong()
    k.sao(0,.15,0,.065,0xffde74)
    k.sao(.09,.11,0,.032,0xfffaf0)
    const sang=k.gop(ban.san.scene,'Món mới',true)
    sang.position.copy(dich)
    sang.position.z+=.1
    sang.material.depthTest=false
    sang.renderOrder=10
    lia={dich,sang,batDau:t+.85}
  }
  function liaMay(c){
    if(!lia)return
    const {dich,sang,batDau}=lia
    const dt=t-batDau
    if(dt>=2.35 || giam.matches){veChoCu();return}
    // Trục nhìn cố định để giữ mặt trước của lưới đã gộp. Dịch song song
    // và tăng zoom trong 1,5 giây, sau đó trả máy về vị trí ban đầu.
    const k=em(dt/1.5)*(1-em((dt-1.5)/.85))
    c.position.set(0,2.2,8).addScaledVector(dich,.65*k)
    c.position.y-=.81*.65*k
    c.zoom=1+.9*k
    c.updateProjectionMatrix()
    sang.scale.setScalar(k*(1+.14*Math.sin(10*dt)))
  }
  function roiCanh(){
    veChoCu()
    tha(mo,so)
    mo=so=null
    if(ban)ban.g.visible=true
    if(ph)ph.nha.visible=true
  }
  function bat(loai,dai){
    canh=giam.matches?null:{loai,dai}
    tu=t
  }
  const dungYen=()=>giam.matches||p.tinh
  function ve(tam=false){
    const {renderer,scene,camera}=ban.san
    if(!so){
      const u=canh?kep((t-tu)/canh.dai):1
      const a={loai:canh?.loai,u,ngoi:ngoiCu+(ngoi(p)-ngoiCu)*em((t-ngoiTu)/.52),cam:em((t-camTu)/.44)}
      const vai=canh?.loai==='len'&&!giam.matches?
        {...p,cao:canh.caoCu+(p.cao-canh.caoCu)*em((u-.12)/.6)}:p
      ban.dien(vai,dungYen()?0:t,dungYen()?{}:a,dungYen())
      // Đợi nhân vật khuất sau cửa mới hiện giấy nhắn.
      if(ph.giay)ph.giay.visible=p.song==='DI_HOC' && !ban.g.visible
      if(mo&&canh?.loai==='nhapMo'){
        const f=em(u*1.45)
        mo.position.set(.83*(1-f),.98-.31*f+.049*Math.abs(Math.sin(f*Math.PI*3)),.02+f*.32)
        mo.material.opacity=1-em((u-.41)*2.5)
        if(u>=1){tha(mo);mo=null}
      }
      if(u===1)canh=null
      liaMay(camera)
      if(!tam)renderer.render(scene,camera)
    }else if(!tam){
      const c=so.userData.camera
      c.top=1.5*canvas.height/canvas.width
      c.bottom=-c.top
      c.updateProjectionMatrix()
      renderer.render(so,c)
    }
    if(!tam)n++
  }
  function buoc(ms){
    raf=0
    if(an())return
    if(ms>=hen-.6){
      if(truoc)t+=(ms-truoc)/1000
      truoc=ms
      hen=hen?Math.max(hen+1000/29,ms+5):ms+1000/29
      try { ve() } catch (detail) {
        huy()
        khung.dispatchEvent(new CustomEvent('loi3d',{detail}))
        return
      }
      if(!thoiGian)thoiGian=ms
      else if(++soKhung&&ms-thoiGian>=1000){
        fps=soKhung*1000/(ms-thoiGian)
        if(p.song && fps<18 && n>40){p.tinh=true;ve()}
        thoiGian=ms;soKhung=0
      }
    }
    if(!dungYen()&&!so)raf=requestAnimationFrame(buoc)
  }
  function capNhat(){
    dung()
    if(an())return
    kichThuoc()
    ve()
    if(!dungYen()&&!so)raf=requestAnimationFrame(buoc)
  }
  const co=new ResizeObserver(capNhat)
  const giao=new IntersectionObserver(([e])=>{hien=e.isIntersecting;capNhat()})
  function matGL(e){
    if(!chet){
      const loi=Error('Mất ngữ cảnh WebGL2. Chuyển sang ảnh tĩnh.')
      huy()
      khung.dispatchEvent(new CustomEvent('loi3d',{detail:loi}))
    }
  }
  function xep(fn){
    if(chet)return Promise.reject(Error('Sân khấu đã huỷ'))
    banRon++
    dung()
    const ketQua=hang.then(()=>{if(!chet)return fn()}).finally(()=>{
      banRon--
      if(!banRon)capNhat()
    })
    hang=ketQua.catch(()=>{})
    return ketQua
  }
  async function nap(data){
    if(!ban||data.than!==ban.ma){
      ban?.huy()
      ban=null
      ph=null
      const moi=await taoBan(canvas,data.than)
      if(chet){moi.huy();return}
      ban=moi
    }
    await ban.mac(data.mac)
    if(chet)return
    const khoa=JSON.stringify([data.goc,data.gio])
    if(ph?.khoa!==khoa){
      tha(ph?.nha)
      ph=phong(data.goc,data.gio)
      ph.khoa=khoa
      ban.san.scene.add(ph.nha)
    }
    ph.capNhat(data.dongHo||new Date().toTimeString().slice(0,5),data.giay)
    const den=[data.gio,data.muc3D,data.am,data.song].join()
    if(ph.den!==den){
      denPhong(ban.san,data.gio,data.muc3D==='nhe')
      const scene=ban.san.scene
      const denBan=scene.getObjectByName('Đèn đọc')
      if(data.am){denBan.intensity=1.1;scene.children.find(o=>o.isHemisphereLight).color.set(0xffdaa0)}
      if(['NGU','CHUAN_BI_NGU'].includes(data.song)){
        denBan.intensity=0
        for(const light of scene.children.filter(o=>o.isLight))light.intensity*=.55
      }
      ph.den=den
    }
    canvas.setAttribute('aria-label',(data.ten||HO_SO[data.than].ten)+' · '+(viec[data.dangLam]||'Góc của mình'))
  }
  function doi(data,loai,dai,truoc=p.goc){
    return xep(async()=>{
      roiCanh()
      const moi=duLieu(p,data)
      await nap(moi)
      if(chet)return
      if(ngoi(moi)!==ngoi(p)){ngoiCu=ngoi(p);ngoiTu=t}
      if(moi.dangLam!==p.dangLam||moi.trangThai==='TAP_TRUNG')camTu=t
      if(loai==='len'||loai==='xong'){
        const moKhoa=moi.goc.muc>truoc.muc && ph.vatMoi
        const themSo=moi.goc.soViec>truoc.soViec && ph.soMoi
        nhinMonMoi(moKhoa || themSo)
      }
      const caoCu=p.cao
      p=moi
      if(loai)bat(loai,dai)
      else if(data.trangThai==='VUA_VE')bat('day',1.8)
      else {canh=null;tu=t}
      if(canh)canh.caoCu=caoCu
    })
  }
  function anh(data,size,don){
    const {renderer,scene,camera}=ban.san
    datCo(size,size,don)
    ph.nha.visible=!don
    ban.dien(data,0,{},true)
    renderer.render(scene,camera)
    ph.nha.visible=true
    return anhTam(canvas)
  }
  // Render từng ngày bằng cùng renderer. Chuyển ảnh cho nút chọn ngày riêng
  // để người dùng bàn phím cũng chọn được từng phiên bản.
  function cacAnh(ds,bongMo=[]){
    return xep(async()=>{
      const frames=[]
      for(const item of [...ds,...bongMo]){
        const data=duLieu(macDinh,item)
        await nap(data)
        if(chet)return []
        frames.push(anh(data,768,frames.length>=ds.length))
      }
      return frames
    })
  }
  function soSanh(ds){
    return xep(async()=>{
      roiCanh()
      if(!ds?.length)return
      if(ds.length!==3)throw Error('Cần ba bản có hồ sơ và góc riêng')
      const anhNgay=[]
      try{
        for(const ngay of ds){
          if(!ngay.goc||!ngay.cao||!ngay.than)throw Error('Thiếu dữ liệu ngày so sánh')
          const data=duLieu(macDinh,ngay)
          await nap(data)
          if(chet)return
          anhNgay.push(anh(data,768,false))
        }
      }finally{if(!chet)await nap(p)}
      if(chet)return
      so=new T.Scene()
      so.userData.camera=new T.OrthographicCamera(-1.5,1.5,1,-1,.1,10)
      so.userData.camera.position.z=3
      anhNgay.forEach((cv,i)=>{
        const o=tamAnh(cv,1,1)
        o.position.x=i-1
        so.add(o)
      })
    })
  }
  function uoc({doMac,phanTram=0}){
    return xep(async()=>{
      roiCanh()
      canh=null;tu=t
      const muc=kep(phanTram/100)
      const data={...p,trangThai:'THUONG',dangLam:null,mac:doMac}
      let cv
      try{
        await nap(data)
        if(chet)return
        cv=anh({...data,cao:1},768,true)
      }finally{if(!chet)await nap(p)}
      if(chet||giam.matches&&muc===1)return
      const ctx=cv.getContext('2d'),image=ctx.getImageData(0,0,cv.width,cv.height)
      const pixels=image.data
      for(let i=0;i<pixels.length;i+=4){
        if(i/4/cv.width<cv.height*(1-muc)){
          const x=pixels[i]*.18+pixels[i+1]*.57+pixels[i+2]*.25
          pixels[i]=74+.5*x;pixels[i+1]=118+.52*x;pixels[i+2]=174+.32*x;pixels[i+3]*=.92
        }
      }
      ctx.putImageData(image,0,0)
      // Viền nở theo đúng nền trong suốt của từng thân và bộ đồ.
      const halo=new OffscreenCanvas(cv.width,cv.height)
      const glow=halo.getContext('2d')
      glow.shadowColor='#acddff'
      glow.shadowBlur=32
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6
        glow.drawImage(cv,Math.cos(a)*7,Math.sin(a)*7)
      }
      glow.globalCompositeOperation='source-in'
      glow.fillStyle='#ecfaff'
      glow.fillRect(0,0,cv.width,cv.height)
      glow.globalCompositeOperation='source-over'
      glow.shadowBlur=0
      glow.drawImage(cv,0,0)
      mo=tamAnh(halo,1.86,1.86)
      mo.material.opacity=muc===1?1:.84
      mo.position.set(.94,1.01,.02)
      ban.san.scene.add(mo)
      if(muc===1)bat('nhapMo',2.3)
    })
  }
  function chupThe({ten=p.ten,phienBan=p.phienBan,viecDaLam=p.viecDaLam??[],luu=true,nhan='Phiên bản'}={}){
    return xep(async()=>{
      roiCanh()
      const cv=new OffscreenCanvas(960,1200),c=cv.getContext('2d')
      c.fillStyle='#f6f0fc';c.fillRect(0,0,960,1200)
      c.drawImage(anh(p,850,true),55,10)
      c.fillStyle='#302746';c.textAlign='center'
      c.font='800 54px Be, "Be Vietnam Pro", sans-serif'
      c.fillText(ten||HO_SO[p.than].ten,480,831,860)
      c.font='700 29px Be, "Be Vietnam Pro", sans-serif'
      c.fillStyle='#6a52aa'
      c.fillText(nhan+' '+(phienBan||new Date().toLocaleDateString('sv-SE').replaceAll('-','.')),480,892)
      c.fillStyle='#302746'
      // Chỉ nhận nhãn công việc đã chọn cho thẻ, không đưa lịch sử tài chính vào ảnh.
      viecDaLam.filter(s=>typeof s==='string'&&!/[₫$€¥£]|\d[\d., ]*(?:đ|vnd|usd|triệu|nghìn|k\b)/iu.test(s))
        .slice(0,3).forEach((s,i)=>c.fillText('✓  '+s,480,980+i*65,835))
      const blob=await cv.convertToBlob({type:'image/png'})
      if(luu&&!chet){
        const link=document.createElement('a')
        link.href=URL.createObjectURL(blob)
        link.download='phien-ban.png';link.click()
        setTimeout(()=>URL.revokeObjectURL(link.href),1000)
      }
      return blob
    })
  }
  function huy(){
    if(chet)return
    chet=true;dung();co.disconnect();giao.disconnect()
    document.removeEventListener('visibilitychange',capNhat)
    giam.removeEventListener('change',capNhat)
    canvas.removeEventListener('webglcontextlost',matGL)
    canvas.remove()
    const xoa=()=>{
      roiCanh()
      const r=ban?.huy()
      ban=ph=null
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      return r
    }
    return banRon?hang.then(xoa):xoa()
  }
  try{
    await nap(p)
    co.observe(khung);giao.observe(khung)
    document.addEventListener('visibilitychange',capNhat)
    giam.addEventListener('change',capNhat)
    canvas.addEventListener('webglcontextlost',matGL)
    if(p.trangThai==='VUA_VE')bat('day',1.8)
    capNhat()
  }catch(e){huy();throw e}
  return {cacAnh,cuChi:ten=>ban?.cuChi(ten),datNhanVat:doi,datTrangThai:trangThai=>doi({trangThai}),
    dangLam:dangLam=>doi({dangLam}),xongViec:(data={},truoc)=>doi({...data,dangLam:null,trangThai:'THUONG'},'xong',2,truoc),
    lenMuc:({cu,moi,...data},truoc)=>doi({...data,goc:{...data.goc,muc:Math.max(moi,data.goc?.muc||0)}},moi>cu?'len':null,2.3,truoc),
    tapTrung:bat=>doi({trangThai:bat?'TAP_TRUNG':'THUONG'}),ngu:()=>doi({trangThai:'NGU'}),
    thucDay:()=>doi({trangThai:'VUA_VE'}),soSanh,mo:uoc,nhapVao:()=>doi({trangThai:'THUONG',dangLam:null},'nhap',3),
    capThu:()=>doi({trangThai:'THUONG',dangLam:'thu'}),chupThe,huy,
    thongKe(){
      const i=ban?.san.renderer.info
      return i&&{...i.render,...i.memory,fps,soKhung:n,rong:canvas.width,cao:canvas.height}
    },
    // Cùng đường vẽ với vòng chạy. Cho phép lấy mẫu xương mà không đọc ngược GPU.
    kiem(giay,doc,chiDo=false){
      dung();t=tu+giay
      ve(chiDo)
      return doc({ban,ph,p,canvas,anh:()=>anh({...p,cao:1},640,true)})
    }}
}
