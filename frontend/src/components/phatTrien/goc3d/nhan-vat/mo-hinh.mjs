import {hoSo} from './ho-so.mjs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {taoMieng} from './mieng.mjs'
import {taoNguc} from './nguc.mjs'
import {taoXich} from './xich.mjs'
import {taoBuoc,taoNayThach,taoDayThan} from './buoc.mjs'
import {taoChamDat} from './cham-dat.mjs'

const TRUC_X=new T.Vector3(1,0,0)
// Một sân khấu trong suốt di chuyển giữa các cảnh. Chỉ một nhân vật sống tại một thời điểm.
export async function taoSanKhau(canvas=document.createElement('canvas'),dpr=devicePixelRatio,ma='cuongmini',ngoaiSan=false){
  const ban=hoSo(ma)
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl)return null
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  const gltf=await new GLTFLoader().loadAsync(ban.glb)
  const actor=gltf.scene,scene=new T.Scene(),mixer=new T.AnimationMixer(actor)
  const clips=Object.fromEntries(gltf.animations.map(c=>[c.name,c]))
  const faces=[],icons=[]
  actor.traverse(o=>{
    if(o.name.startsWith('Mat_'))faces.push(o)
    if(o.name.startsWith('Nguc_'))icons.push(o)
    if(o.isMesh)o.frustumCulled=false
  })
  // CuongMini: một tấm ngực duy nhất, hình trên đó vẽ sống. Các bạn khác vẫn dùng hình in sẵn.
  const tam=ban.ma==='cuongmini'&&icons.find(o=>o.name==='Nguc_lenh'),nguc=tam?taoNguc(T,tam):null
  const head=actor.getObjectByName('Dau')
  const tui=ban.tuDo.map(k=>actor.getObjectByName(k))
  // Dùi trống nằm ngoài khung xương: gốc bám lòng bàn tay, hướng vung do nhịp gõ quyết định.
  const tay=['T','P'].map(k=>actor.getObjectByName('CoTay'+k))
  const giuaTay=tay.map(o=>{
    actor.updateMatrixWorld(true)
    return o.worldToLocal(new T.Box3().setFromObject(o,true).getCenter(new T.Vector3()))
  })
  // Tách màu mint khỏi nền và má. Chỉ cặp mắt trượt trên UV, không xoay cổ.
  const gaze={value:new T.Vector2()}
  const mieng=ban.ma==='cuongmini'?taoMieng(T):null
  for(const face of faces)face.traverse(o=>{
    if(!o.isMesh)return
    o.material.onBeforeCompile=shader=>{
      shader.uniforms.cmGaze=gaze
      mieng?.vao(shader)
      if(ban.bay||ban.thach||ban.xich){
        // Má nằm trên vỏ. Dời cả tròng, đồng tử và đốm sáng cùng nhau.
        shader.fragmentShader='uniform vec2 cmGaze;\n'+shader.fragmentShader.replace('#include <map_fragment>',
          'diffuseColor *= texture2D(map,vMapUv-cmGaze);')
        return
      }
      shader.fragmentShader='uniform vec2 cmGaze;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        vec3 fixedLed = texture2D(map,vMapUv).rgb;
        vec3 movedLed = texture2D(map,vMapUv-cmGaze).rgb;
        vec3 navy = vec3(${ban.mauKinh.join(',')});
        float oldEye = smoothstep(.001,.012,fixedLed.g-fixedLed.r);
        float newEye = smoothstep(.001,.012,movedLed.g-movedLed.r);
        vec3 led = mix(mix(fixedLed,navy,oldEye),movedLed,newEye);
        diffuseColor.rgb *= length(cmGaze)>0.00001 ? led : fixedLed;
      `)
    }
  })
  // Akili: trên trang, xích là hai InstancedMesh đặt theo quãng đường (mượt ở mọi tốc độ khung hình, bánh lăn đúng).
  // Các nút mắt xích có sẵn trong GLB chỉ để clip phát được ở nơi khác, nên ẩn đi. Quãng đường đọc từ hai nút Xich_sT, Xich_sP của clip.
  let xich=null
  if(ban.xich){
    xich=taoXich(T,actor)
    actor.traverse(o=>{if(/^(Mat|Banh)[TP]_\d+$/.test(o.name))o.visible=false})
    xich.s=['Xich_sT','Xich_sP'].map(k=>actor.getObjectByName(k));xich.nen=[0,0]
    // Emote cộng thêm quãng cho từng dải (xoay tại chỗ, nhích một bên).
    actor.userData.xichThem=(dT,dP)=>xich.capNhat(xich.nen[0]+dT,xich.nen[1]+dP)
    // Mọi lần đặt xích đều cộng `lech` (phần bù khi đổi clip + phần lăn ngược chiều khi quay tại chỗ) và ghi lại quãng đang hiện,
    // để đo tốc độ dải xích cho tiếng lăn bánh.
    const capGoc=xich.capNhat
    xich.lech=[0,0];xich.hien=[0,0];xich.w=(xich.thamSo.x[1]-xich.thamSo.x[0])/2
    xich.capNhat=(sT,sP,...them)=>{xich.hien=[sT+xich.lech[0],sP+xich.lech[1]];capGoc(xich.hien[0],xich.hien[1],...them)}
  }
  const rest=mixer.clipAction(clips.dung_tho).play()
  mixer.update(0)
  const bounds=new T.Box3().setFromObject(actor,true)
  const height=bounds.max.y-(ban.bay?0:bounds.min.y)
  // Hai chân chạm đất thật: đo đế giày ở dáng đứng, rồi mỗi khung đặt lại bàn chân (buoc.mjs).
  const buoc=ban.bay||ban.thach||ban.xich?null:taoBuoc(T,actor,clips,height)
  // Lysi đi bằng cách bật nảy: bẹp khi chạm, giãn khi lên.
  const nayThach=ban.thach?taoNayThach(T,actor,clips,height):null
  const thanXe=ban.xich?actor.getObjectByName('Than'):null,qXe=new T.Quaternion()
  let xeTu=null,xeClip=null
  // Bạn không chân: các điểm đáy, để dáng nghiêng của emote không ấn mép thân xuống dưới đất (tạo khi cần).
  let dayThan
  rest.stop()
  const span=height*1.55,r=span/2
  const camera=new T.OrthographicCamera(-r,r,r,-r,.01,height*10)
  camera.position.set(0,height*.58,height*4)
  camera.lookAt(0,height*.52,0)
  const sky=new T.HemisphereLight(),sun=new T.DirectionalLight(),rim=new T.DirectionalLight(),fill=new T.DirectionalLight()
  scene.add(actor,sky,sun,rim,fill)
  const go=new T.MeshStandardMaterial({color:'#c98343',roughness:.62}),boc=new T.MeshStandardMaterial({color:'#c4382b',roughness:.78}),day=new T.MeshStandardMaterial({color:'#f5b948',roughness:.7})
  const dui=tay.map(()=>{
    const g=new T.Group(),them=(geo,mat,y)=>{const m=new T.Mesh(geo,mat);m.position.y=y*height;m.frustumCulled=false;g.add(m)}
    them(new T.CylinderGeometry(.0165*height,.021*height,.44*height,18),go,.15)
    them(new T.SphereGeometry(.021*height,16,10),go,-.07)
    them(new T.CylinderGeometry(.026*height,.026*height,.03*height,18),day,.315)
    them(new T.SphereGeometry(.062*height,24,18),boc,.385)
    g.visible=false;scene.add(g)
    return g
  })
  const truc=new T.Vector3(0,1,0),cao=new T.Vector3(),cham=new T.Vector3(),huongDui=new T.Vector3()
  function vungDui(u,hien){
    const ganTrong=hien>0&&tay[0].getWorldPosition(cao).x<tay[1].getWorldPosition(cham).x?0:1
    dui.forEach((g,i)=>{
      g.visible=hien>0
      if(!g.visible)return
      tay[i].localToWorld(g.position.copy(giuaTay[i]))
      // Tay gần trống gõ cả ba nhịp vào giữa mặt trống. Tay kia giơ dùi ra ngoài, không che mặt.
      const gan=i===ganTrong
      const nhip=gan?(.5+.5*Math.cos(8*Math.PI*(u-.265)))**2:.5+.5*Math.sin(8*Math.PI*u)
      const rong=ban.ma==='kodo'||ban.ma==='hunto'||ban.thach||ban.xich
      if(rong&&gan){
        // Quét dùi ngoài thái dương rồi mới hạ vào mặt trống.
        cao.set(-.68,.79,.18);cham.set(-.89,ban.bay?.34:.41,.3)
      }else if(gan){cao.set(-.12,.95,.3);cham.set(-.87,.40,.3)}
      else if(rong){cao.set(.67,.78,.3);cham.set(.84,.59,.24)}
      else{cao.set(.42,.88,.2);cham.set(.66,.70,.2)}
      g.quaternion.setFromUnitVectors(truc,huongDui.lerpVectors(cao,cham,nhip).normalize())
      // Tay Lysi ở xa tâm hơn. Thu cả dùi để đầu tròn luôn nằm trong khung.
      g.scale.setScalar(ban.thach?.8*hien:hien)
    })
  }
  function light(dark,settings){
    const s=settings?.[dark?'toi':'ngay']??{}
    const [x,y,z]=s.huong??[6,1,8]
    sun.position.set(x,z,-y)
    sun.color.set(s.mau??(dark?'#7aaaff':'#ffe0ad'))
    sun.intensity=dark?2.4:2.9
    sky.color.set(s.nen??(dark?'#547ff7':'#bedbff'))
    sky.groundColor.set(dark?'#af7d91':'#ffcda9')
    sky.intensity=dark?.79:1.28
    fill.position.set(-3,1.8,4)
    fill.color.set(s.den??(dark?'#ffac49':'#fff1e6'))
    fill.intensity=dark?2.18:1.53
    rim.position.set(-1,2,-3)
    rim.color.set(dark?'#95caff':'#ffdda9')
    rim.intensity=3.7
  }
  let chamDat=null,suKien=[]
  // Trạng thái bánh xích cho từng góc nhìn (cùng khoá với chamDat): quãng, góc, tốc độ hai dải.
  const xichTT=new Map()
  let xichHien=null,xichLien=false,xichToc=[0,0]
  const bangCham=new Map()
  let current,dim=0,restore=[],lastZ,batDauNoi=null,phaHien=null,hoan=null,hoanBuoc=null,hoanNhay=null
  // dien.pha = {clip, giay, w}: trộn thêm một clip thứ hai. dien.xuong(): chỉnh xương sau clip, trả về hàm hoàn lại.
  // dien.co: phóng đều ba trục. dien.cui: ngả cả thân tới trước.
  function draw(size,clip,time,angle,face,look=[0,0],speech=null,dien=null){
    // Hoàn theo thứ tự ngược lúc đặt: chân lúc nhảy, dáng emote, rồi bước chân.
    hoanNhay?.();hoanNhay=null;hoan?.();hoan=null;hoanBuoc?.();hoanBuoc=null
    const px=Math.max(96,Math.round(size*1.55*Math.min(dpr,2)))
    // Khi ghép vào cảnh lớn, kích thước bộ đệm do cảnh đó quản lý.
    if(!dien?.choVe&&dim!==px){renderer.setSize(px,px,false);dim=px}
    if(lastZ!==undefined)head.position.z=lastZ
    for(const [o,k] of restore)o.scale.copy(k)
    restore=[]
    if(current!==clip){
      mixer.stopAllAction()
      mixer.clipAction(clips[clip]).reset().play()
      current=clip;phaHien=null
    }
    const a=mixer.clipAction(clips[clip])
    a.time=time%a.getClip().duration
    const pha=dien?.pha&&dien.pha.clip!==clip&&clips[dien.pha.clip]&&dien.pha.w>0?dien.pha:null
    if(phaHien!==(pha?.clip??null)){
      if(phaHien)mixer.clipAction(clips[phaHien]).stop()
      phaHien=pha?.clip??null
      if(phaHien)mixer.clipAction(clips[phaHien]).reset().play()
    }
    a.setEffectiveWeight(pha?1-pha.w:1)
    if(pha){
      const b=mixer.clipAction(clips[pha.clip])
      b.time=Math.min(pha.giay,b.getClip().duration-1e-4);b.setEffectiveWeight(pha.w)
    }
    mixer.update(0)
    // dien.buoc === false: giữ nguyên chân của clip gốc. dien.tinh (giảm chuyển động): bước vẫn đúng nhưng thân không nhún.
    if(buoc&&!pha&&dien?.buoc!==false)hoanBuoc=buoc.dat(clip,a.time/a.getClip().duration,{nhun:!dien?.tinh})
    else if(nayThach&&!pha&&(clip==='di'||clip==='chay')&&dien?.buoc!==false)hoanBuoc=nayThach.dat(a.time/a.getClip().duration,{nhun:!dien?.tinh},clip)
    else if(thanXe&&dien?.buoc!==false){
      // Akili: vừa lăn bánh thì thân ngửa nhẹ ra sau rồi về (xe nặng lấy đà). Lúc phanh đã có clip dung_lai lo.
      const nay=dien?.nay??performance.now()/1000,lan=clip==='di'||clip==='chay'
      if(lan&&xeClip!==clip&&!(xeClip==='di'||xeClip==='chay'))xeTu=nay
      xeClip=clip
      const t=lan&&xeTu!==null?(nay-xeTu)/.5:-1
      if(t>=0&&t<1&&!dien?.tinh){
        const q0=thanXe.quaternion.clone(),z0=thanXe.position.z,k=Math.sin(Math.PI*t)*(1-t)*1.6
        thanXe.quaternion.multiply(qXe.setFromAxisAngle(TRUC_X,-.07*k));thanXe.position.z-=.012*height*k
        hoanBuoc=()=>{thanXe.quaternion.copy(q0);thanXe.position.z=z0}
      }
    }
    if(xich){
      // Clip đi và chạy lặp theo vòng: cộng quãng của các vòng đã qua để xích lăn liền mạch.
      const c=a.getClip(),vong=c.userData?.xich_vong??0,them=vong&&!pha?vong*Math.floor(time/c.duration):0
      const tho=[xich.s[0].position.x+them,xich.s[1].position.x+them]
      const khoa=typeof dien?.chamDat==='string'?dien.chamDat:'',nay=dien?.nay??performance.now()/1000
      let tt=xichTT.get(khoa)
      if(!tt){tt={nay:null,goc:angle,quay:[0,0],bu:[0,0],tho:null,clip:null,s:null,v:[0,0]};xichTT.set(khoa,tt)}
      xichHien=tt;xichLien=tt.nay!==null&&nay>=tt.nay&&nay-tt.nay<.25
      // Đổi clip (đi → phanh) hay nhảy thời gian thì quãng trong clip nhảy về số khác: bù lại để dải xích đứng đúng chỗ đang dở.
      if(tt.tho&&(tt.clip!==clip||!xichLien))for(let i=0;i<2;i++)tt.bu[i]+=tt.tho[i]-tho[i]
      tt.tho=tho;tt.clip=clip
      // Quay tại chỗ: hai dải lăn ngược chiều nhau đúng bằng cung mà mỗi dải quét trên mặt đất.
      if(xichLien){const dg=angle-tt.goc;if(Math.abs(dg)<1){tt.quay[0]+=xich.w*dg;tt.quay[1]-=xich.w*dg}}
      tt.goc=angle
      xich.lech=[tt.bu[0]+tt.quay[0],tt.bu[1]+tt.quay[1]]
      xich.nen[0]=tho[0];xich.nen[1]=tho[1]
      xich.capNhat(tho[0],tho[1])
    }
    // Hunto ngừng một nhịp để nghĩ trước khi hiện sóng âm.
    if(speech===null)batDauNoi=null
    else batDauNoi??=speech
    const nghi=ban.bay&&speech>0&&speech-batDauNoi<.24
    for(const group of [faces,icons]){
      const chosen=group===faces?face??(nghi?'Mat_suy_nghi':null):dien?.bung??(speech!==null&&!nghi?'Nguc_song':null)
      if(nguc&&group===icons)nguc.dat(chosen,dien?.giay??performance.now()/1000,{am:dien?.mieng?.am??.5},dien?.tinh)
      const active=nguc&&group===icons?tam:group.find(o=>o.name===chosen)
      const show=active||group.reduce((a,b)=>a.scale.x>b.scale.x?a:b)
      for(const o of group)o.visible=o===show
      restore.push([show,show.scale.clone()])
      show.scale.setScalar(1)
    }
    for(const o of tui)o.visible=dien?.tui!==false
    lastZ=head.position.z
    if(ban.bay&&speech!==null){
      if(!nghi)head.position.z+=.0024*(1-Math.cos(10*Math.max(0,speech-batDauNoi-.24)))
    }else if(speech!==null)head.position.z+=.0028*Math.sin(speech*17)*(.78+.22*Math.cos(speech*9))
    const scan=clip==='liec_buom'?Math.sin(2*Math.PI*a.time/a.getClip().duration):0
    const dx=look[0]-scan,dy=look[1]-.5*Math.abs(scan)
    const k=2.75/Math.max(1,Math.hypot(dx,dy))
    if(ban.thach)gaze.value.set(dx*k/98,dy*k/63)
    else if(ban.bay)gaze.value.set(dx*k/52,dy*k/52)
    else if(ban.xich)gaze.value.set(dx*k/200,dy*k/112)
    else gaze.value.set(dx*k/107.2,dy*k/52)
    mieng?.dat(dien?.mieng)
    const ep=dien?.ep??0
    actor.position.set((dien?.x??0)*height,(dien?.y??0)*height,0)
    actor.rotation.set(dien?.cui??0,angle+(dien?.xoay??0),dien?.nghieng??0,'ZYX')
    const co=dien?.co??1
    actor.scale.set((1+ep*.55)*co,(1-ep)*co,(1+ep*.55)*co)
    // Cảnh trường đặt nhân vật trong một nhóm đã phóng: cập nhật nhóm trước để đo chân đúng với mặt đất của nhóm.
    if(actor.parent!==scene)actor.parent?.updateWorldMatrix(true,false)
    actor.updateMatrixWorld(true)
    hoan=dien?.xuong?.()??null
    // Cả người lên cao: hai chân ở lại đất và nhón, quá ngưỡng mới rời đất.
    if(!buoc&&dien&&dien.buoc!==false){
      if(dayThan===undefined)dayThan=taoDayThan(T,actor,height)
      if(dayThan){
        actor.updateMatrixWorld(true)
        // Lún thì nâng cả người lên. Hở đất vài li khi đứng diễn (không phải đang nảy đi, không phải bạn bay) thì hạ xuống cho chạm.
        const m=dayThan.thap(),bien=ban.bay||clip==='di'||clip==='chay'?0:.012*height*actor.scale.y
        const d=m<0?m:Math.min(m,bien)
        if(Math.abs(d)>1e-5){actor.position.y-=d;actor.updateMatrixWorld(true)}
      }
    }
    if(buoc&&dien?.buoc!==false){
      if(dien?.y>0){hoanNhay=buoc.nhay(dien.y,actor.scale.y);actor.updateMatrixWorld(true)}
      // Dáng nghiêng, cúi của emote có thể ấn mép giày xuống dưới đất: nâng bàn chân đó lên cho vừa chạm.
      if(dien){const h=buoc.kepDat(clip==='di'||clip==='chay'?0:.012*height*actor.scale.y),truoc=hoanNhay;if(h){hoanNhay=()=>{h();truoc?.()};actor.updateMatrixWorld(true)}}
    }
    vungDui(a.time/a.getClip().duration,dien?.dui??0)
    if(xich&&xichHien){
      // Tốc độ hai dải xích (đơn vị của mẫu mỗi giây), tính cả phần emote cộng thêm. Vẽ lại cùng một thời điểm thì giữ số cũ.
      const tt=xichHien,nay=dien?.nay??performance.now()/1000
      if(!xichLien)tt.v=[0,0]
      else if(nay>tt.nay+1e-6)tt.v=[(xich.hien[0]-tt.s[0])/(nay-tt.nay),(xich.hien[1]-tt.s[1])/(nay-tt.nay)]
      tt.s=xich.hien.slice();tt.nay=nay;xichToc=tt.v
    }
    // dien.chamDat: bóng dưới từng điểm tì, bụi lúc tiếp đất. dien.nay: đồng hồ của cảnh (giây) để bụi chạy đúng cả khi xuất phim.
    // Truyền một chuỗi thay cho true khi cùng một nhân vật được vẽ ở nhiều góc trong một khung: mỗi góc giữ bụi riêng.
    for(const c of bangCham.values())c.tat()
    if(dien?.chamDat){
      const khoa=dien.chamDat===true?'':dien.chamDat
      chamDat=bangCham.get(khoa)
      if(!chamDat){chamDat=taoChamDat(T,{scene,actor,camera,height},ban,buoc);bangCham.set(khoa,chamDat)}
      chamDat.bat();suKien=chamDat.capNhat(dien.nay??performance.now()/1000,{tinh:dien.tinh,clip})
    }else suKien=[]
    if(!dien?.choVe)renderer.render(scene,camera)
  }
  return {height,canvas,clips,light,draw,actor,renderer,scene,camera,fill,buoc,get suKien(){return suKien},get xichToc(){return xichToc},xich,get chamDat(){return chamDat}}
}
