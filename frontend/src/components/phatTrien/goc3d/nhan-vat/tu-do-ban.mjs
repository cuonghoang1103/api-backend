// Tủ đồ của Kodo, Hunto, Lysi, Akili. Mỗi món là một GLB rời (một vật liệu, màu đỉnh) gắn vào xương có sẵn.
// Không sửa GLB, xương hay vật liệu của nhân vật. Tháo đồ thì nhân vật trở lại nguyên trạng.
//
//   const danhMuc=await napDanhMuc()                       // blender/tu-do-ban/tu-do-ban.json
//   const mon=await napMon(GLTFLoader,'kodo',danhMuc.kodo.tet)
//   const do_=macBan(T,san.actor,danhMuc.kodo.tet,mon)
//   … mỗi khung hình, SAU khi đặt xương và TRƯỚC khi vẽ: do_.capNhat(giay,{cat,emote:{t,D},dui})
//   do_.thao()
//
// Đồ cầm tay và emote: trước khi diễn một emote (hay một clip), gọi do_.duDoan(số mẫu, i=>đặt dáng mẫu i)
// để biết món nào sẽ quệt vào đầu hoặc thân. Món đó được cất gọn suốt emote (thu nhỏ vào bàn tay rồi
// hiện lại khi xong); món không vướng thì vẫn nằm trong tay và diễn cùng.
//
// Món cứng nằm dưới xương ghi trong extras.diem.xuong. Món có da (đồ ôm khối thạch của Lysi) dùng lại
// chính các xương của nhân vật nên co giãn cùng thân. Phần đung đưa (tua, bông, đuôi khăn) là con lắc
// nhỏ có giảm chấn. Đồ cầm tay giữ thẳng theo thân và tự cất khi bàn tay đó bận diễn.

export const THU_MUC='/mascots/3d/'
export const BAN_CO_DO=['kodo','hunto','lysi','akili']
export const BO=['thay-giao','tot-nghiep','giang-sinh','tet']
/** Tám bộ đợt hai (giống tủ đồ đợt hai của CuongMini). Bạn nào đã may thì có trong danh mục, sau bốn bộ đầu. */
export const BO_DOT_HAI=['di-mua','dau-bep','di-ngu','kham-pha','the-thao','sieu-anh-hung','trung-thu','sinh-nhat']
/** Emote mà hai tay phải làm việc khác (vỗ tay, ôm, cầm món riêng của emote): chỉ những emote này mới tạm cất đồ cầm tay. */
export const EMOTE_BAN_TAY=['voTay','omTim','camOn','xauHo','khoc','docSach','goPhim']

export async function napDanhMuc(){
  const r=await fetch(THU_MUC+'tu-do-ban.json')
  if(!r.ok)throw Error('Không nạp được tủ đồ các bạn')
  return r.json()
}
export async function napMon(GLTFLoader,ma,cauHinh){
  const nap=new GLTFLoader(),kq={}
  await Promise.all(Object.keys(cauHinh.mon).map(async id=>{
    kq[id]=await nap.loadAsync(`${THU_MUC}${ma}/${id}.glb`)
  }))
  return kq
}

const muot=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}

/**
 * @param T        three.module.js
 * @param actor    gltf.scene của nhân vật (san.actor)
 * @param cauHinh  một bộ trong danh mục: {mon:{id:nơi đeo}, giau:[tên nút], anNguc}
 * @param mon      {id: kết quả GLTFLoader}
 */
export function macBan(T,actor,cauHinh,mon){
  const goc=actor.children[0]                       // nút đổi trục của rig
  const xuong=ten=>actor.getObjectByName(ten)
  // Hộp bao mọi lưới dưới một xương, tính trong hệ của chính xương đó (dùng cho vạt áo né chân).
  function hopXuong(x,khai,le){
    if(!x)return null
    let hop
    if(khai)hop=new T.Box3(new T.Vector3().fromArray(khai[0]),new T.Vector3().fromArray(khai[1]))   // bàn chân là lưới có da: rập khai sẵn hộp
    else{
      actor.updateMatrixWorld(true)
      hop=new T.Box3().setFromObject(x)
      if(hop.isEmpty())return null
      hop.applyMatrix4(new T.Matrix4().copy(x.matrixWorld).invert())
    }
    return {x,hop:hop.expandByScalar(le)}
  }
  const nhom=[],lac=[],cam=[],da=[],sang=[]
  const giau=(cauHinh.giau??[]).map(xuong).filter(Boolean)
  const nguc=[];if(cauHinh.anNguc)actor.traverse(o=>{if(o.name.startsWith('Nguc_'))nguc.push(o)})
  const hienCu=new Map([...giau,...nguc].map(o=>[o,o.visible]))   // để tháo đồ thì trả lại đúng như trước khi mặc
  // Akili: áo phủ lên ba nút ngực rồi dựng lại ba nút nổi trên mặt áo. Món áo ghi extras.dayNguc (mét, hệ rig);
  // các tấm hình ngực (Nguc_*) dời ra đúng bấy nhiêu để hình vẫn hiện trên nút giữa. Tháo đồ thì trả về chỗ cũ.
  const dayNguc=[]
  for(const id of Object.keys(cauHinh.mon)){
    const d=mon[id].scene.children[0].userData.dayNguc;if(!d)continue
    actor.traverse(o=>{if(o.name.startsWith('Nguc_')){const cu=o.position.clone();o.position.add(new T.Vector3().fromArray(d));dayNguc.push({o,cu})}})
    break
  }
  // Akili: mũ thay ghi extras.xen = {ten lưới, trục, trên}. Phần vỏ đầu cao hơn mức ấy nằm trọn trong mũ; để lại thì nó đâm
  // qua vải mỗi khi mũ trễ theo đầu. Lưới đầu tạm dùng một bản hình khác (chung thuộc tính đỉnh, chỉ số bỏ các tam giác
  // ấy); GLB và bản hình gốc giữ nguyên, tháo đồ thì trả lại. Vành mũ che mép cắt.
  const xen=[]
  for(const id of Object.keys(cauHinh.mon)){
    const x=mon[id].scene.children[0].userData.xen,o=x&&actor.getObjectByName(x.ten)
    if(!o?.isMesh||!o.geometry.index||xen.some(k=>k.o===o))continue
    const cu=o.geometry,vt=cu.attributes.position,chi=cu.index,giu=[]
    for(let i=0;i<chi.count;i+=3){
      const a=chi.getX(i),b=chi.getX(i+1),c=chi.getX(i+2)
      if(vt.getComponent(a,x.truc)>x.tren&&vt.getComponent(b,x.truc)>x.tren&&vt.getComponent(c,x.truc)>x.tren)continue
      giu.push(a,b,c)
    }
    const moi=new T.BufferGeometry()
    for(const [ten,tt] of Object.entries(cu.attributes))moi.setAttribute(ten,tt)
    moi.morphAttributes=cu.morphAttributes;moi.morphTargetsRelative=cu.morphTargetsRelative
    moi.setIndex(giu)
    moi.boundingBox=cu.boundingBox;moi.boundingSphere=cu.boundingSphere
    o.geometry=moi
    xen.push({o,cu,moi})
  }
  for(const id of Object.keys(cauHinh.mon)){
    const nguon=mon[id].scene.children[0],{diem,thang,cat}=nguon.userData
    const cha=xuong(diem.xuong)
    if(!cha)throw Error(`Món ${id}: không có xương ${diem.xuong}`)
    const g=new T.Group();g.name='Do_'+id;g.userData.noi=nguon.userData.noi
    nhom.push(g)
    let coDa=false
    for(const o of nguon.children){
      if(!o.isMesh)continue
      const m=o.clone(false)
      m.frustumCulled=false
      if(o.isSkinnedMesh){
        coDa=true
        const sk=o.skeleton,bo=new T.Skeleton(sk.bones.map(b=>xuong(b.name)),sk.boneInverses.map(x=>x.clone()))
        m.bind(bo,new T.Matrix4())
        da.push(bo)
      }
      g.add(m)
      // Món toả sáng nhẹ (ngôi sao đèn, ngọn nến): nút ghi extras.sang = [r,g,b,cường độ]; dùng vật liệu riêng, tháo đồ thì giải phóng.
      if(o.userData.sang&&m.material?.emissive){const [r_,g_,b_,k_]=o.userData.sang;m.material=m.material.clone();m.material.emissive.setRGB(r_,g_,b_);m.material.emissiveIntensity=k_;sang.push(m.material)}
      const l=o.userData.lac
      if(l){
        const huong=new T.Vector3().fromArray(l.huong??[0,0,-1]).normalize()
        lac.push({m,huong,dai:l.dai??.1,giam:l.giam??.9,max:l.max??.6,nang:l.nang??1,qua:new T.Vector3(),truoc:new T.Vector3(),moi:true,
          tranh:l.tranh?new T.Vector3().fromArray(l.tranh).normalize():null,ngang:l.ngang??null,matDuoi:l.matDuoi??null,
          ne:(l.ne??[]).map(k=>hopXuong(xuong(k.xuong),k.hop,k.le??.004)).filter(Boolean),co:1,mau:l.mau??[(l.dai??.1)*.5,l.dai??.1],day:l.day??.008,rong:l.rong??0})
      }
    }
    ;(coDa?goc:cha).add(g)
    if(!coDa)g.position.fromArray(diem.lech_m??[0,0,0])
    // Đồ cầm tay là món đeo ở tay_trai/tay_phai. Ống tay áo (tay_ao) KHÔNG phải đồ cầm: nếu bị "tạm cất" khi emote thì
    // da tay thật đang ẩn, chỉ còn bàn tay lơ lửng.
    if(/^tay_(trai|phai)$/.test(String(nguon.userData.noi))){
      const ben=diem.xuong.endsWith('T')?0:1
      // Vài chục điểm mẫu trên món (hệ riêng của món) để dò va chạm với đầu và thân.
      const mau=[]
      for(const o of g.children){
        const a=o.geometry.attributes.position,buoc=Math.max(1,Math.floor(a.count/40))
        for(let i=0;i<a.count;i+=buoc)mau.push(new T.Vector3().fromBufferAttribute(a,i).add(o.position))
      }
      cam.push({g,cha,ben,mau,thang:thang??1,cat:cat??true,nghieng:new T.Quaternion().setFromEuler(new T.Euler(...(nguon.userData.nghieng??[0,0,0])))})
    }
  }
  // ───── Da cánh tay trong ống tay áo ─────
  // Ống tay che hết cánh tay tới bàn tay và có đáy kín. Da tay bên trong đằng nào cũng khuất, mà để lại thì hay lòi
  // qua vải khi gập khuỷu, nên ẩn cả lưới da tay (GLB giữ nguyên; tháo đồ thì hiện lại). Bàn tay là lưới khác, vẫn hiện.
  const anTay=[]
  for(const id of Object.keys(cauHinh.mon)){
    const ong=mon[id].scene.children[0].userData.ong;if(!ong)continue
    for(const [k,{het}] of Object.entries(ong)){
      const m=het&&actor.getObjectByName('De_Tay'+k)
      if(m)anTay.push({m,cu:m.visible})
    }
  }
  // ───── Đồ trên thân phồng xẹp cùng thân ─────
  // Thân Kodo và Hunto có morph (thở, nhún). Món cứng gắn vào thân nhận lại đúng các morph ấy:
  // mỗi đỉnh của món lấy độ dời của ba đỉnh da gần nhất, và dùng chung mảng hệ số với lưới thân.
  const rieng=[]
  for(const g of nhom){
    const cha=g.parent,chu=cha.children.find(o=>o.isMesh&&!o.isSkinnedMesh&&o.geometry.morphAttributes.position?.length)
    if(!chu||cha===goc)continue
    const da_=chu.geometry.attributes.position,mo=chu.geometry.morphAttributes.position,n0=da_.count
    for(const m of g.children){
      if(!m.isMesh||m.isSkinnedMesh||lac.some(l=>l.m===m))continue
      const hinh=m.geometry.clone(),a=hinh.attributes.position,n=a.count
      const dich=mo.map(()=>new Float32Array(n*3))
      const dx=g.position.x+m.position.x,dy=g.position.y+m.position.y,dz=g.position.z+m.position.z
      for(let i=0;i<n;i++){
        const x=a.getX(i)+dx,y=a.getY(i)+dy,z=a.getZ(i)+dz
        let i0=-1,i1=-1,i2=-1,d0=1e9,d1=1e9,d2=1e9
        for(let k=0;k<n0;k++){
          const ex=da_.array[k*3]-x,ey=da_.array[k*3+1]-y,ez=da_.array[k*3+2]-z,d=ex*ex+ey*ey+ez*ez
          if(d<d0){d2=d1;i2=i1;d1=d0;i1=i0;d0=d;i0=k}else if(d<d1){d2=d1;i2=i1;d1=d;i1=k}else if(d<d2){d2=d;i2=k}
        }
        const w0=1/(d0+1e-6),w1=1/(d1+1e-6),w2=1/(d2+1e-6),W=w0+w1+w2
        for(let t=0;t<mo.length;t++){
          const b=mo[t].array,ra=dich[t]
          for(let c=0;c<3;c++)ra[i*3+c]=(b[i0*3+c]*w0+b[i1*3+c]*w1+b[i2*3+c]*w2)/W
        }
      }
      hinh.morphAttributes.position=dich.map(x=>new T.BufferAttribute(x,3))
      hinh.morphTargetsRelative=true
      m.geometry=hinh;m.morphTargetInfluences=chu.morphTargetInfluences;m.morphTargetDictionary=chu.morphTargetDictionary
      rieng.push(hinh)
    }
  }
  // ───── Đẩy tay ra ngoài mặt áo ─────
  // Bản đồ bán kính quanh trục đứng của thân (thân trần + mọi món cứng trên thân). Khi emote đưa bàn tay hay
  // khuỷu tay lún vào trong mặt đó, vai xoay thêm một chút để tay nằm trên mặt áo thay vì cắm xuyên qua.
  const than=xuong('Than'),NA=48,NZ=28
  let truong=null,banDa=null
  {
    const diem=[],v=new T.Vector3()
    const gom=(luoi,M)=>{const a=luoi.geometry.attributes.position;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);if(M)v.applyMatrix4(M);diem.push(v.x,v.y,v.z)}}
    const daThan=goc.children.find(o=>o.isSkinnedMesh&&o.name==='Thach')
    const thanLuoi=than.children.find(o=>o.isMesh&&o.name==='Ve_Than')
    let nenTay=null
    if(thanLuoi){gom(thanLuoi);nenTay=diem.length}
    else if(daThan)gom(daThan,daThan.skeleton.boneInverses[daThan.skeleton.bones.indexOf(than)])
    const coDo=diem.length
    for(const g of nhom){
      // Chỉ áo trên thân mới đẩy tay ra; khăn quàng, tay áo, mũ thì không (tay áo vốn bọc quanh tay).
      if(g.userData.noi!=='than')continue
      if(g.parent===than)for(const m of g.children){if(m.isMesh&&!lac.some(l=>l.m===m))gom(m,new T.Matrix4().makeTranslation(g.position.x+m.position.x,g.position.y+m.position.y,g.position.z+m.position.z))}
      else if(g.parent===goc)for(const m of g.children){
        // Món có da (áo kín có tay áo, đồ của Lysi): đưa về hệ xương Than bằng ma trận nghỉ của chính nó.
        const i=m.isSkinnedMesh?m.skeleton.bones.indexOf(than):-1
        if(i>=0)gom(m,m.skeleton.boneInverses[i]);else if(m.isSkinnedMesh&&daThan)gom(m,daThan.skeleton.boneInverses[daThan.skeleton.bones.indexOf(than)])
      }
    }
    const coAo=diem.length>coDo&&cauHinh.dayTay!==false
    if(coAo||daThan){
      let z0=1e9,z1=-1e9
      for(let i=2;i<diem.length;i+=3){z0=Math.min(z0,diem[i]);z1=Math.max(z1,diem[i])}
      const r=new Float32Array(NA*NZ),tran=new Float32Array(NA*NZ)
      for(let i=0;i<diem.length;i+=3){
        const a=Math.floor((Math.atan2(diem[i+1],diem[i])/(2*Math.PI)+.5)*NA)%NA,z=Math.min(NZ-1,Math.floor((diem[i+2]-z0)/(z1-z0)*NZ))
        const ro=Math.hypot(diem[i],diem[i+1])
        if(i<coDo)tran[a+z*NA]=Math.max(tran[a+z*NA],ro)
        r[a+z*NA]=Math.max(r[a+z*NA],ro)
      }
      // Lấp ô trống giữa các hàng đỉnh: lấy lớn nhất của ô kề.
      const no=x=>{const y=x.slice();for(let z=0;z<NZ;z++)for(let a=0;a<NA;a++){let m=x[a+z*NA];for(const [da,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const zz=z+dz;if(zz<0||zz>=NZ)continue;m=Math.max(m,x[(a+da+NA)%NA+zz*NA])}y[a+z*NA]=m}return y}
      const day=no(r),nen=no(tran)
      // Chỉ đẩy ở những ô có đồ nhô khỏi da; chỗ da trần thì để nguyên như lúc không mặc.
      for(let i=0;i<day.length;i++)if(day[i]-nen[i]<.0015)day[i]=0
      if(coAo)truong={r:day,z0,z1}
      // Lysi: bản đồ bán kính của chính khối thạch, để biết đồ cầm tay có đang chạm vào người không.
      if(daThan)banDa={r:nen,z0,z1}
    }
  }
  const tayDay=['T','P'].map((k,i)=>{
    const vai=xuong('Tay'+k),khuyu=xuong('Khuyu'+k),co=xuong('CoTay'+k),luoi=co?.children.find(o=>o.isMesh)
    if(!vai||!co||!luoi)return null
    luoi.geometry.computeBoundingBox()
    const hop=luoi.geometry.boundingBox
    return {vai,khuyu,co,tam:hop.getCenter(new T.Vector3()),r:hop.getSize(new T.Vector3()).x/2,goc:new T.Quaternion(),doi:false}
  }).filter(Boolean)
  const wK=new T.Vector3(),wB=new T.Vector3(),wG=new T.Vector3()
  const pT=new T.Vector3(),pV=new T.Vector3(),nT=new T.Vector3(),trucT=new T.Vector3(),qT=new T.Quaternion(),qC=new T.Quaternion(),MT=new T.Matrix4()
  function dayTay(){
    if(!truong)return
    for(const t of tayDay){
      t.goc.copy(t.vai.quaternion);t.doi=false
      for(let lan=0;lan<3;lan++){
        MT.copy(than.matrixWorld).invert()
        let sau=0
        // Ba quả cầu thử: bàn tay, giữa cẳng tay, khuỷu.
        t.khuyu.getWorldPosition(wK);wB.copy(t.tam).applyMatrix4(t.co.matrixWorld);wG.copy(wK).lerp(wB,.5)
        const buocZ=(truong.z1-truong.z0)/NZ
        for(const [w,r] of [[wB,t.r],[wG,t.r*.78],[wK,t.r*.78]]){
          pT.copy(w).applyMatrix4(MT)
          const ro=Math.hypot(pT.x,pT.y),a0=Math.floor((Math.atan2(pT.y,pT.x)/(2*Math.PI)+.5)*NA)
          const zc=Math.floor((pT.z-truong.z0)/buocZ),k=Math.ceil(r/buocZ)
          for(let z=Math.max(0,zc-k);z<=Math.min(NZ-1,zc+k);z++){
            // Lát cắt của quả cầu ở cao độ này.
            const dz=truong.z0+(z+.5)*buocZ-pT.z,rr=r*r-dz*dz
            if(rr<=0)continue
            for(let da=-1;da<=1;da++){
              const R=truong.r[(a0+da+NA)%NA+z*NA]
              if(!R)continue
              const d=R+Math.sqrt(rr)*(da?.9:1)-ro
              if(d>sau){sau=d;pV.copy(w);nT.set(pT.x/ro,pT.y/ro,0).transformDirection(than.matrixWorld)}
            }
          }
        }
        if(sau<=.0005)break
        // Xoay vai quanh trục vuông góc với (vai → điểm lún) và hướng đẩy ra.
        t.vai.getWorldPosition(pT)
        trucT.copy(pV).sub(pT)
        const tay=trucT.length()
        trucT.cross(nT).normalize()
        qT.setFromAxisAngle(trucT,Math.min(.6,sau/tay))
        t.vai.parent.getWorldQuaternion(qC)
        t.vai.quaternion.premultiply(qC.clone().invert().multiply(qT).multiply(qC))
        t.vai.updateWorldMatrix(false,true);t.doi=true
      }
    }
  }
  // ───── Ghim: mũ ôm chân ăng-ten (hay cuống lá) nên phần đó chỉ còn lắc được trong góc cho phép ─────
  const ghim=Object.entries(cauHinh.ghim??{}).filter(([,do_])=>typeof do_==='number').map(([ten,do_])=>({x:xuong(ten),max:do_*Math.PI/180,nghi:xuong(ten)?.quaternion.clone(),goc:new T.Quaternion(),doi:false})).filter(k=>k.x)
  // Akili: mũ thay ôm sát đầu (không có lòng rỗng như mũ bảo hộ) nên xương Mu chỉ còn một phần độ trễ và cú nảy:
  // ghim.Mu = {ti: phần giữ lại, goc: độ tối đa, nang: mét tối đa}. Chỗ nghỉ của xương do món mũ ghi (extras.nghi).
  const diu=Object.entries(cauHinh.ghim??{}).filter(([,v])=>typeof v==='object').map(([ten,v])=>{
    const x=xuong(ten),m=Object.keys(cauHinh.mon).map(id=>mon[id].scene.children[0].userData).find(u=>u.diem?.xuong===ten&&u.nghi)
    return x&&m?{x,ti:v.ti??1,max:(v.goc??180)*Math.PI/180,nang:v.nang??1,nghiQ:new T.Quaternion(),nghiP:new T.Vector3().fromArray(m.nghi),gocQ:new T.Quaternion(),gocP:new T.Vector3(),doi:false}:null
  }).filter(Boolean)
  function giuGhim(){
    for(const k of diu){
      k.gocQ.copy(k.x.quaternion);k.gocP.copy(k.x.position);k.doi=true
      k.x.quaternion.copy(k.nghiQ).slerp(k.gocQ,k.ti)
      const a=2*Math.acos(Math.min(1,Math.abs(k.x.quaternion.dot(k.nghiQ))))
      if(a>k.max)k.x.quaternion.copy(k.nghiQ).slerp(k.gocQ,k.ti*k.max/a)
      k.x.position.sub(k.nghiP).multiplyScalar(k.ti).clampLength(0,k.nang).add(k.nghiP)
      k.x.updateWorldMatrix(false,true)
    }
    for(const k of ghim){
      const a=2*Math.acos(Math.min(1,Math.abs(k.x.quaternion.dot(k.nghi))))
      if(a<=k.max)continue
      k.goc.copy(k.x.quaternion);k.doi=true
      k.x.quaternion.copy(k.nghi).slerp(k.goc,k.max/a)
      k.x.updateWorldMatrix(false,true)
    }
  }
  /** Trả xương về như trước khi đồ can thiệp (đẩy tay, ghim). Gọi trước khi đặt dáng khung hình kế tiếp. */
  function hoan(){
    for(const t of tayDay)if(t.doi){t.vai.quaternion.copy(t.goc);t.doi=false}
    for(const k of ghim)if(k.doi){k.x.quaternion.copy(k.goc);k.doi=false}
    for(const k of diu)if(k.doi){k.x.quaternion.copy(k.gocQ);k.x.position.copy(k.gocP);k.doi=false}
  }
  // Khối thay thế cho đầu và thân: hộp bo tròn (siêu ellipsoid) dựng từ hộp bao của lưới, gắn theo xương.
  const khoi=[]
  for(const ten of ['Dau','Than']){
    const x=xuong(ten),luoi=x?.children.find(o=>o.isMesh&&o.name==='Ve_'+ten),hop=new T.Box3()
    if(luoi){luoi.geometry.computeBoundingBox();hop.copy(luoi.geometry.boundingBox)}
    else if(ten==='Than'){
      // Lysi: cả khối thạch là một lưới có da. Đưa hộp bao (hệ nghỉ của rig) về hệ xương Than.
      const da_=goc.children.find(o=>o.isSkinnedMesh&&o.name==='Thach');if(!da_)continue
      da_.geometry.computeBoundingBox()
      hop.copy(da_.geometry.boundingBox).applyMatrix4(da_.skeleton.boneInverses[da_.skeleton.bones.indexOf(x)])
    }else continue
    const no=cauHinh.khoi?.[ten]??{}
    khoi.push({x,tam:hop.getCenter(new T.Vector3()),nua:hop.getSize(new T.Vector3()).multiplyScalar(.5*(no.no??1.04)),mu:no.mu??3.6,nghich:new T.Matrix4()})
  }
  const diemThu=new T.Vector3()
  function datCam(){
    goc.matrixWorld.decompose(P,Qg,S)
    for(const c of cam){
      // Giữ đồ thẳng theo thân: bù phần xoay của cổ tay. thang=1 thẳng hẳn, 0 xoay theo cổ tay.
      c.cha.matrixWorld.decompose(P,Qc,S)
      Q.copy(Qc).invert().multiply(Qg)
      c.g.quaternion.identity().slerp(Q,c.thang).multiply(c.nghieng)
    }
  }
  /** Món cầm tay nào đang chạm khối đầu/thân ở dáng hiện tại (đo ở cỡ thật, không tính lúc đang cất). */
  function cham(){
    for(const k of khoi)k.nghich.copy(k.x.matrixWorld).invert()
    return cam.map(c=>{
      const giu=c.g.scale.x;c.g.scale.setScalar(1);c.g.updateMatrixWorld(true)
      let dung=false
      for(const m of c.mau){
        diemThu.copy(m).applyMatrix4(c.g.matrixWorld)
        for(const k of khoi){
          S.copy(diemThu).applyMatrix4(k.nghich).sub(k.tam)
          if(Math.abs(S.x/k.nua.x)**k.mu+Math.abs(S.y/k.nua.y)**k.mu+Math.abs(S.z/k.nua.z)**k.mu<1){dung=true;break}
        }
        if(!dung&&banDa){
          S.copy(diemThu).applyMatrix4(MT.copy(than.matrixWorld).invert())
          const z=Math.floor((S.z-banDa.z0)/(banDa.z1-banDa.z0)*NZ)
          if(z>=0&&z<NZ&&Math.hypot(S.x,S.y)<banDa.r[Math.floor((Math.atan2(S.y,S.x)/(2*Math.PI)+.5)*NA)%NA+z*NA]-.003)dung=true
        }
        if(dung)break
      }
      c.g.scale.setScalar(giu)
      return dung
    })
  }
  /**
   * Dò trước một emote hay clip: dat(i) đặt dáng mẫu thứ i (trả về hàm hoàn lại, nếu có).
   * Trả về mảng cờ theo từng món cầm tay: true = món đó vướng, nên cất suốt đoạn diễn.
   */
  function duDoan(soMau,dat){
    const co=cam.map(()=>false)
    for(let i=0;i<soMau;i++){
      const hoan=dat(i)
      actor.updateMatrixWorld(true);datCam()
      cham().forEach((x,k)=>{co[k]||=x})
      hoan?.()
    }
    actor.updateMatrixWorld(true)
    return co
  }
  const P=new T.Vector3(),Q=new T.Quaternion(),Qc=new T.Quaternion(),Qg=new T.Quaternion(),S=new T.Vector3(),d=new T.Vector3(),G=new T.Vector3()
  let luc=null
  /**
   * giay: thời gian liên tục (giây).
   * trangThai.cat: mảng cờ từ duDoan() cho đoạn đang diễn; trangThai.emote={t, D}: giây đã diễn và tổng thời lượng,
   * để món bị cất thu vào trong 0,14 giây đầu và hiện lại ở cuối. trangThai.dui>0: tay đang cầm dùi trống.
   */
  function capNhat(giay,trangThai){
    for(const o of giau)o.visible=false
    for(const {m} of anTay)m.visible=false
    for(const o of nguc)o.visible=false
    const co=trangThai?.cat,e=trangThai?.emote,dui=trangThai?.dui??0
    const an=e?Math.min(muot(0,.2,e.t),1-muot(e.D-.26,e.D-.06,e.t)):1
    actor.updateMatrixWorld(true)
    giuGhim()
    dayTay()
    datCam()
    cam.forEach((c,i)=>{
      const k=c.cat?1-Math.max(co?.[i]?an:0,muot(.02,.3,dui)):1
      c.g.scale.setScalar(Math.max(k,1e-4));c.g.visible=k>.02
    })
    const dt=luc===null?0:giay-luc
    luc=giay
    const lien=dt>0&&dt<.12
    for(const c of cam)c.g.updateMatrixWorld(true)
    for(const l of lac){
      const cha=l.m.parent
      cha.updateWorldMatrix(true,false)
      // Gốc con lắc và hướng treo lúc nghỉ, trong hệ thế giới.
      P.copy(l.m.position).applyMatrix4(cha.matrixWorld)
      cha.matrixWorld.decompose(G,Qc,S)
      const L=l.dai*S.y
      d.copy(l.huong).applyQuaternion(Qc)
      // Hướng nghỉ: pha giữa hướng may sẵn và phương thẳng đứng (nang=1: treo hẳn theo trọng lực).
      G.set(0,-1,0).lerp(d,1-l.nang).normalize()
      if(!lien||l.moi){
        l.qua.copy(P).addScaledVector(G,L);l.truoc.copy(l.qua);l.moi=false
      }else{
        // Verlet: quán tính + kéo về hướng nghỉ, rồi giữ đúng chiều dài dây.
        const k=Math.pow(l.giam,dt*60)
        S.copy(l.qua).sub(l.truoc).multiplyScalar(k)
        l.truoc.copy(l.qua)
        l.qua.add(S).addScaledVector(G,L*Math.min(1,dt*dt*220))
        S.copy(l.qua).sub(P).normalize()
        l.qua.copy(P).addScaledVector(S,L)
      }
      S.copy(l.qua).sub(P).normalize()
      // Không cho lệch quá `max` rad so với hướng may sẵn (để khỏi quật vào người).
      const goc_=Math.acos(Math.min(1,Math.max(-1,S.dot(d))))
      if(goc_>l.max){S.lerp(d,1-l.max/goc_).normalize();l.qua.copy(P).addScaledVector(S,L)}
      S.applyQuaternion(Qc.invert())
      // Không quật vào người: bỏ phần lệch về phía `tranh` (hướng vào cơ thể, hệ của xương).
      if(l.tranh){const t=S.dot(l.tranh)-l.huong.dot(l.tranh);if(t>0){S.addScaledVector(l.tranh,-t).normalize();dat(l,cha,S)}}
      // Hai bên là xích (Akili): `ngang` giới hạn phần lệch sang hai bên của hướng treo (hệ của xương), vạt chỉ bay trước–sau.
      if(l.ngang!=null&&Math.abs(S.x-l.huong.x)>l.ngang){S.x=l.huong.x+Math.sign(S.x-l.huong.x)*l.ngang;S.normalize();dat(l,cha,S)}
      // Dưới là mặt dốc (mặt trên dải xích của Akili): thân nhún xuống lúc chạy thì vạt treo từ thân chìm theo vào xích dù không lắc.
      // `matDuoi`=[z0,k,le]: mặt z = z0 + k·y trong hệ rig (mét, z hướng lên). Đầu vạt xuống dưới mặt đó + le thì ngả vạt ra ngoài
      // (ngược `tranh`) vừa đủ để nằm trên mặt; hết nhún thì tự buông về hướng treo cũ. Hình lúc nghỉ không đổi.
      if(l.matDuoi&&l.tranh){
        cB_.copy((xuong('Goc')?.parent??actor).matrixWorld).invert()
        // điểm soi: các đỉnh ở đầu dưới của vạt (lấy một lần), xoay theo hướng treo đang thử
        if(!l.dauVat){const a=l.m.geometry.attributes.position,D=[];let xa=-1e9;for(let i=0;i<a.count;i++)xa=Math.max(xa,cA.fromBufferAttribute(a,i).dot(l.huong))
          for(let i=0;i<a.count;i++)if(cA.fromBufferAttribute(a,i).dot(l.huong)>xa-.02)D.push(cA.clone());l.dauVat=D.filter((_,i)=>i%Math.ceil(D.length/24)===0)}
        const chim=t=>{cA.copy(S).addScaledVector(l.tranh,-t).normalize();cQ.setFromUnitVectors(l.huong,cA);let m=-1e9
          for(const p of l.dauVat){cP.copy(p).applyQuaternion(cQ).add(l.m.position).applyMatrix4(cha.matrixWorld).applyMatrix4(cB_);m=Math.max(m,l.matDuoi[0]+l.matDuoi[1]*cP.y+l.matDuoi[2]-cP.z)}return m}
        if(chim(0)>0){let a=0,b=1.5;for(let i=0;i<10;i++){const m=(a+b)/2;if(chim(m)>0)a=m;else b=m}S.addScaledVector(l.tranh,-b).normalize();dat(l,cha,S)}
      }
      // Né chân: nếu vạt chạm khối chân thì hất dần ra ngoài (ngược `tranh`) tới khi hết chạm.
      if(l.ne.length&&l.tranh){
        for(let lan=0;lan<24&&chamChan(l,cha,S);lan++)S.addScaledVector(l.tranh,-.06).normalize()
        dat(l,cha,S)
        // Chân đã choán cả chỗ treo (đầu gối lên sát bụng): vạt thu ngắn lại, coi như bị vén lên.
        let co=1
        while(co>.11&&chamChan(l,cha,S,co))co-=.15
        // Thu lại thì tức thì (để không xuyên), buông ra thì từ từ (để không giật).
        l.co=co<l.co||!lien?co:Math.min(co,l.co+dt*5)
        l.m.scale.setScalar(l.co<.2?1e-3:l.co)
      }
      l.m.quaternion.setFromUnitVectors(l.huong,S)
    }
  }
  // Đặt lại quả lắc theo hướng S (hệ của cha) sau khi bị chặn.
  function dat(l,cha,huong){
    P.copy(l.m.position).applyMatrix4(cha.matrixWorld)
    d.copy(huong).transformDirection(cha.matrixWorld)
    l.qua.copy(P).addScaledVector(d,l.dai*cha.matrixWorld.getMaxScaleOnAxis())
    l.truoc.lerp(l.qua,.5)
  }
  const cA=new T.Vector3(),cP=new T.Vector3(),cB_=new T.Matrix4(),cQ=new T.Quaternion()
  function chamChan(l,cha,huong,co=1){
    for(const u of l.mau)for(const ngang of l.rong?[-l.rong,0,l.rong]:[0]){
      cP.copy(l.m.position).addScaledVector(huong,u*co);cP.x+=ngang*co;cP.applyMatrix4(cha.matrixWorld)
      for(const k of l.ne){
        // Hộp bao của cả bàn chân (tính trong hệ của xương chân), nới thêm bề dày vạt.
        cA.copy(cP).applyMatrix4(cB_.copy(k.x.matrixWorld).invert())
        if(cA.x>k.hop.min.x-l.day&&cA.x<k.hop.max.x+l.day&&cA.y>k.hop.min.y-l.day&&cA.y<k.hop.max.y+l.day&&cA.z>k.hop.min.z-l.day&&cA.z<k.hop.max.z+l.day)return true
      }
    }
    return false
  }
  function thao(){
    hoan()
    for(const [o,v] of hienCu)o.visible=v
    for(const {m,cu} of anTay)m.visible=cu
    anTay.length=0
    for(const {o,cu} of dayNguc)o.position.copy(cu)
    dayNguc.length=0
    for(const {o,cu,moi} of xen){o.geometry=cu;moi.dispose()}
    xen.length=0
    for(const h of rieng)h.dispose()
    for(const v of sang)v.dispose()
    sang.length=0
    for(const g of nhom)g.removeFromParent()
    for(const s of da)s.dispose()
    nhom.length=lac.length=cam.length=0
  }
  capNhat(0)
  luc=null
  return {capNhat,hoan,thao,duDoan,cham,nhom,cam,lac}
}
