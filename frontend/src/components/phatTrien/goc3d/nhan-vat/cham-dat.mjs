// Hiệu ứng chạm đất của sân khấu: bóng tiếp xúc dưới từng điểm tì, vòng bụi mềm lúc tiếp đất, và sự kiện "vừa chạm" để phát tiếng bước chân.
// Không cần biết nhân vật đang diễn gì: mỗi khung chỉ đo điểm tì đang cách đất bao nhiêu, nên đi, chạy, nhảy hay emote nào cũng dùng chung.
// Bóng và bụi là sprite hướng về máy quay. Máy quay của sân khấu gần như nằm ngang nên một elip dẹt đọc được như bóng trên mặt đất.
const kep=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const em=x=>{x=kep(x);return x*x*(3-2*x)}
const SONG=.46   // một cụm bụi sống bao nhiêu giây

function tamVe(T,ve){
  const R=96,cv=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(R,R):Object.assign(document.createElement('canvas'),{width:R,height:R})
  ve(cv.getContext('2d'),R)
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
  return t
}
/**
 * `san`: {scene, actor, camera, height}. `ban`: hồ sơ nhân vật. `buoc`: bộ bước (buoc.mjs) nếu bạn có hai chân.
 * Bóng và bụi nằm cùng nhóm với nhân vật và tính theo đơn vị của mẫu, nên cảnh phóng, dời cả nhóm (không xoay) vẫn đúng cỡ, đúng mặt đất.
 * Trả về {capNhat(nay, {tinh, clip}), nghe(fn), tat(), diem}. capNhat trả về các sự kiện chạm của khung này: [{diem, manh, loai}].
 */
export function taoChamDat(T,san,ban,buoc){
  const {scene,actor,camera,height:H}=san
  const neo=actor.parent??scene,trongCanh=neo!==scene
  const nhom=new T.Group();nhom.name='ChamDat';neo.add(nhom)
  const anhBong=tamVe(T,(g,R)=>{
    const m=g.createRadialGradient(R/2,R/2,0,R/2,R/2,R/2)
    m.addColorStop(0,'rgba(86,52,30,.95)');m.addColorStop(.55,'rgba(86,52,30,.5)');m.addColorStop(1,'rgba(86,52,30,0)')
    g.fillStyle=m;g.fillRect(0,0,R,R)
  })
  const anhBui=tamVe(T,(g,R)=>{
    const m=g.createRadialGradient(R/2,R*.52,R*.08,R/2,R/2,R/2)
    // Bụi đất ấm, mềm: giữa sáng, rìa ngả nâu nhạt để vẫn thấy trên nền sáng lẫn nền tối.
    m.addColorStop(0,'rgba(226,192,150,.85)');m.addColorStop(.45,'rgba(218,180,136,.55)');m.addColorStop(.8,'rgba(212,172,128,.16)');m.addColorStop(1,'rgba(212,172,128,0)')
    g.fillStyle=m;g.fillRect(0,0,R,R)
  })
  const sprite=(anh,thuTu)=>{
    const s=new T.Sprite(new T.SpriteMaterial({map:anh,transparent:true,depthWrite:false,toneMapped:false,opacity:0}))
    s.frustumCulled=false;s.renderOrder=thuTu;s.visible=false;nhom.add(s);return s
  }
  const x=n=>actor.getObjectByName(n),v=new T.Vector3(),v2=new T.Vector3(),goc=x('Goc'),than=x('Than')
  actor.updateMatrixWorld(true)
  // Điểm tì: do() trả về {x, z: chỗ trên mặt đất, cao: cách đất, rong, dai: cỡ bóng theo ngang và dọc thân}.
  const diem=[]
  if(buoc){
    for(const ch of buoc.chan)diem.push({loai:'chan',dam:.34,tan:.07,do(){
      const tl=actor.scale.y
      ch.x.parent.localToWorld(v.copy(ch.x.position));ch.x.localToWorld(v2.set(0,ch.sau,ch.day))
      const got=v2.y;ch.x.localToWorld(v2.set(0,ch.truoc,ch.day))
      const mui=v2.y;ch.x.localToWorld(v2.set(0,(ch.sau+ch.truoc)/2,ch.day))
      return {x:v2.x,z:v2.z,cao:Math.min(got,mui),rong:ch.dai*.95*tl,dai:ch.dai*1.35*tl}
    }})
  }else if(ban.thach){
    const hop=new T.Box3().setFromObject(actor,true),r=hop.max.x-hop.min.x
    diem.push({loai:'thach',dam:.3,tan:.3,do(){goc.getWorldPosition(v);const k=actor.scale.x*goc.scale.x;return {x:v.x,z:v.z,cao:v.y,rong:r*.86*k,dai:r*.86*k}}})
  }else if(ban.xich){
    for(const n of ['ChanT','ChanP']){
      const o=x(n)
      diem.push({loai:'xich',dam:.32,tan:.2,do(){o.getWorldPosition(v);goc.getWorldPosition(v2);return {x:v.x,z:v.z,cao:v2.y,rong:.2*H*actor.scale.x,dai:.62*H*actor.scale.x}}})
    }
  }else if(ban.bay){
    const nghi=than.getWorldPosition(new T.Vector3()).y
    // Bay: không có điểm tì, chỉ có bóng nhỏ và nhạt dần theo độ cao.
    diem.push({loai:'bay',dam:.2,tan:.5,bay:true,do(){than.getWorldPosition(v);return {x:v.x,z:v.z,cao:.1*H+(v.y-nghi),rong:.5*H,dai:.5*H}}})
  }
  // Bóng thân chung, nhạt, cho các bạn có chân (từng bàn chân có bóng đậm riêng).
  const bongThan=buoc?sprite(anhBong,-3):null
  for(const d of diem){d.bong=sprite(anhBong,-2);d.truoc=null;d.dinh=0;d.dat=true}
  const bui=Array.from({length:20},()=>({s:sprite(anhBui,6),sinh:-9}))
  let luot=0,nayTruoc=null,vetXich=0
  const nghe=new Set()
  // Đổi điểm tì từ toạ độ thế giới về nhóm của nhân vật.
  const veNhom=p=>{
    if(trongCanh){const e=neo.matrixWorld.elements;p.x=(p.x-e[12])/e[0];p.z=(p.z-e[14])/e[10];p.cao=(p.cao-e[13])/e[5]}
    return p
  }
  const phun=(nay,px,pz,manh,huong)=>{
    const b=bui[luot++%bui.length]
    b.neo=neo.position.x;b.sinh=nay;b.x=px;b.z=pz;b.manh=manh;b.huong=huong
  }
  const sau=new T.Vector3()
  function capNhat(nay,{tinh=false,clip=null}={}){
    const suKien=[],lien=nayTruoc!==null&&nay>=nayTruoc&&nay-nayTruoc<.25
    if(!lien){for(const d of diem){d.truoc=null;d.dinh=0}for(const b of bui)b.sinh=-9}
    nayTruoc=nay
    camera.getWorldDirection(sau)
    const g=actor.rotation.y,cg=Math.abs(Math.cos(g)),sg=Math.abs(Math.sin(g))
    let tong=0,xTB=0,zTB=0
    for(const d of diem){
      const p=veNhom(d.do()),cao=Math.max(0,p.cao),k=kep(cao/(d.tan*H))
      // Bóng: đậm và to khi chạm, nhạt và nhỏ dần khi nhấc. Đặt lùi sau nhân vật theo hướng nhìn để không đè lên chân.
      const be=p.rong*cg+p.dai*sg,co=1-.45*k
      d.bong.visible=true
      d.bong.position.set(p.x,-.004*H,p.z).addScaledVector(sau,1.6*H)
      d.bong.scale.set(be*1.5*co,Math.min(.075*H,.026*H+be*.1)*co,1)
      d.bong.material.opacity=d.dam*(1-.72*k)
      tong+=cao;xTB+=p.x;zTB+=p.z
      if(d.bay)continue
      // Vừa chạm: khung trước còn trên không, khung này đã sát đất. Độ mạnh theo độ cao lớn nhất kể từ lúc rời đất.
      const sat=cao<.004*H
      if(lien&&d.truoc!==null){
        if(!sat)d.dinh=Math.max(d.dinh,cao)
        if(sat&&!d.dat&&d.dinh>.012*H){
          const manh=kep(d.dinh/(.2*H))
          suKien.push({diem:diem.indexOf(d),loai:d.loai,manh,x:p.x,z:p.z})
          if(!tinh){
            // Bước đi cũng có một làn bụi nhỏ thấy được; nhảy mạnh thì bốn cụm.
            const n=manh>.5?4:2,r=be*.5,bui=Math.max(.38,manh)
            for(let i=0;i<n;i++)phun(nay,p.x+(i%2?1:-1)*r*(i<2?1:.5),p.z,bui*(i<2?1:.7),i%2?1:-1)
          }
          d.dinh=0
        }
        if(sat)d.dinh=0
      }
      d.dat=sat;d.truoc=cao
    }
    if(bongThan){
      const n=diem.length,k=kep(tong/n/(.3*H))
      bongThan.visible=true
      bongThan.position.set(xTB/n,-.006*H,zTB/n).addScaledVector(sau,1.7*H)
      bongThan.scale.set(.5*H*(1-.4*k),.085*H*(1-.4*k),1)
      bongThan.material.opacity=.15*(1-.6*k)
    }
    // Akili: bụi nhỏ ở cuối xích khi đang lăn bánh.
    if(ban.xich&&!tinh&&lien&&(clip==='di'||clip==='chay')&&diem[0].dat&&nay-vetXich>(clip==='chay'?.11:.2)){
      vetXich=nay
      // Mỗi lần một cụm sau từng dải xích.
      for(let j=0;j<2;j++){const d=veNhom(diem[j].do()),lui=.3*H;phun(nay,d.x-Math.sin(g)*lui,d.z-Math.cos(g)*lui,clip==='chay'?.8:.55,j?1:-1)}
    }
    for(const b of bui){
      const t=(nay-b.sinh)/SONG
      if(!(t>=0&&t<1)||tinh){b.s.visible=false;continue}
      const lan=em(Math.min(1,t*1.6)),cỡ=H*(.052+.055*b.manh)*(.55+.95*lan)
      b.s.visible=true
      // Bụi ở lại chỗ vừa chạm trong khi cả nhóm đi tiếp.
      const troi=trongCanh?(b.neo-neo.position.x)/neo.scale.x:0
      b.s.position.set(b.x+troi+b.huong*H*(.02+.07*b.manh)*lan,cỡ*.42+H*(.012+.02*b.manh)*t,b.z).addScaledVector(sau,-.5*H)
      b.s.scale.set(cỡ*1.5,cỡ*.8,1)
      b.s.material.opacity=(.5+.28*b.manh)*(1-t)**1.4
    }
    if(suKien.length)for(const f of nghe)f(suKien)
    return suKien
  }
  return {capNhat,diem,nghe:f=>{nghe.add(f);return ()=>nghe.delete(f)},
    tat(){nhom.visible=false},bat(){nhom.visible=true},nhom}
}
