// Cầu nối Three.js. Dùng với một bản nhân vật và các món đã nạp bằng GLTFLoader.
// Không thay đổi clip hoặc khung xương của tệp nguồn.
import {AnimationMixer, Matrix4, Object3D, Quaternion, Ray, Skeleton, Vector3} from 'three'

import {lining,neckline,flare} from './ap-vai.mjs'

const rad=Math.PI/180
const angles={que:u=>24+12*Math.cos(4*Math.PI*u),sach:()=>-9,
  'li-xi':u=>-16+6*Math.cos(4*Math.PI*u),bang:()=>28}
const follow={TaTruoc:[.15,.52],TaSau:[.22,.65],Tua:[.14,1],Bong:[.1,1.45],Duoi:[.19,.7]}
const yAxis=new Vector3(0,1,0)

export function mac(base,config,items,baking=false){
  const rig=base.scene.getObjectByName('CuongMini')
  const bone=name=>rig.getObjectByName(name)
  const body=bone('Than')
  const bags=['Quai','Balo'].map(bone).map(o=>[o,o.visible])
  if(config.giau_ba_lo)for(const [o] of bags)o.visible=false
  const capes=[],lit=[],attached=[],hands=[],soft=[],collars=[]
  const uncover=baking?()=>{}:lining(base.scene,config.mon)
  let hipZ=0
  for(const id of Object.keys(config.mon)){
    const group=items[id].scene.children[0].clone(false)
    const source=items[id].scene.children[0]
    const {diem,buCoTay}=source.userData
    // Cả hai GLB cùng đổi trục tại nút gốc. Chỉ giữ phép đổi của nhân vật.
    group.quaternion.identity()
    const parent=bone(diem.xuong)
    const skinned=source.children.some(o=>o.isSkinnedMesh)
    if(skinned||buCoTay)rig.add(group)
    else{
      parent.add(group)
      group.position.fromArray(diem.lech_m)
    }
    attached.push(group)
    // Đợt hai: đồ cầm tay treo thẳng vào cổ tay và tự giữ hướng theo thân (extras.thang: 1 = thẳng hẳn, 0 = xoay theo cổ tay).
    // Hướng được tính lại mỗi lần cập nhật ma trận, nên clip, emote hay bất cứ ai đặt xương thì món vẫn theo đúng bàn tay.
    if(source.userData.thang!=null){
      const k=source.userData.thang,nghi=new Quaternion().fromArray(source.userData.nghi),qa=new Quaternion(),qb=new Quaternion()
      // Món quệt vào khối đầu hay khối thân (tay đưa lên mặt, ôm ngực…) thì thu gọn vào bàn tay, hết vướng lại hiện ra.
      const mau=(source.userData.mau||[]).map(p=>new Vector3().fromArray(p)),thu=new Vector3(),nguoc=new Matrix4()
      const khoi=[['Ve_Dau',1.02],['Ve_Than',1.1]].map(([ten,no])=>{
        const o=rig.getObjectByName(ten);o.geometry.computeBoundingBox()
        return {o,tam:o.geometry.boundingBox.getCenter(new Vector3()),nua:o.geometry.boundingBox.getSize(new Vector3()).multiplyScalar(.5*no)}
      })
      let hien=1
      group.updateMatrixWorld=function(force){
        parent.getWorldQuaternion(qa);rig.getWorldQuaternion(qb)
        this.quaternion.identity().slerp(qa.invert().multiply(qb).multiply(nghi),k)
        this.scale.setScalar(1)
        Object3D.prototype.updateMatrixWorld.call(this,true)
        let vuong=false
        for(const kh of khoi){
          nguoc.copy(kh.o.matrixWorld).invert()
          for(const p of mau){
            thu.copy(p).applyMatrix4(this.matrixWorld).applyMatrix4(nguoc).sub(kh.tam)
            if(Math.abs(thu.x/kh.nua.x)**3.6+Math.abs(thu.y/kh.nua.y)**3.6+Math.abs(thu.z/kh.nua.z)**3.6<1){vuong=true;break}
          }
          if(vuong)break
        }
        hien+=((vuong?0:1)-hien)*.4
        this.userData.vuong=vuong
        if(hien<.995){this.scale.setScalar(Math.max(hien,1e-3));Object3D.prototype.updateMatrixWorld.call(this,true)}
        this.visible=hien>.03
      }
    }
    if(buCoTay){
      group.matrixAutoUpdate=false
      hands.push({id,group,parent,offset:new Vector3().fromArray(source.userData.tiepXuc||[0,0,0]),grip:new Vector3().fromArray(diem.lech_m)})
    }
    for(const o of source.children){
      if(!o.isMesh)continue
      const mesh=o.clone(false)
      group.add(mesh)
      // Đợt hai: tấm vải bay theo nhịp chạy (extras.bay) và món tự toả sáng nhẹ (extras.sang).
      if(o.userData.bay){mesh.matrixAutoUpdate=false;capes.push({mesh,tam:new Vector3().fromArray(o.userData.bay.tam),truc:new Vector3().fromArray(o.userData.bay.truc).normalize()})}
      if(o.userData.sang&&mesh.material?.emissive){const [r,g,b,k]=o.userData.sang;mesh.material=mesh.material.clone();mesh.material.emissive.setRGB(r,g,b);mesh.material.emissiveIntensity=k;lit.push(mesh.material)}
      if(o.isSkinnedMesh){
        const sk=o.skeleton
        const i=sk.bones.findIndex(b=>b.name==='Than')
        if(i>=0)hipZ=-sk.boneInverses[i].elements[14]
        mesh.bind(new Skeleton(sk.bones.map(b=>bone(b.name)),sk.boneInverses.map(m=>m.clone())),new Matrix4())
        mesh.frustumCulled=false
        if(o.name==='Chinh')collars.push(neckline(rig,mesh))
      }
      if(follow[o.name]){
        if(o.userData.tam){
          mesh.geometry=o.geometry.clone()
          const p=new Vector3().fromArray(o.userData.tam)
          soft.push({mesh,p,rest:o.geometry.attributes.position})
        }else soft.push({mesh})
      }
    }
  }
  // Chỉ giữ các tam giác ở gấu trước để dò chỗ bìa sách tựa vào áo.
  const hem=[],ray=new Ray(new Vector3(),new Vector3(0,1,0)),hit=new Vector3()
  const book=hands.find(h=>h.id==='sach')
  if(book?.group.userData.gocBia!=null&&items['gi-le']){
    const cloth=items['gi-le'].scene.getObjectByName('Chinh').geometry
    const vs=Array.from({length:cloth.attributes.position.count},(_,i)=>new Vector3().fromBufferAttribute(cloth.attributes.position,i))
    for(let i=0;i<cloth.index.count;i+=3){
      const pts=Array.from(cloth.index.array.subarray(i,i+3),j=>vs[j])
      if(pts.some(p=>p.x<0&&p.x>-.15&&p.y<-.15&&p.z<.17))hem.push(pts)
    }
    book.corner=new Vector3().fromBufferAttribute(book.group.getObjectByName('Chinh').geometry.attributes.position,
      book.group.userData.gocBia).add(book.offset)
  }
  function bookAngle(hand,space,angle){
    if(!book?.corner)return 25
    const local=new Matrix4().makeTranslation(0,0,hipZ).multiply(body.matrixWorld.clone().invert()).multiply(space)
    const v=book.corner.clone().applyAxisAngle(yAxis,angle),p=new Vector3()
    let yaw=30
    for(let i=0;i<4;i++){
      p.copy(v).applyAxisAngle(zAxis,rad*yaw).add(hand).applyMatrix4(local)
      ray.origin.set(p.x,-.5,p.z)
      let y=Infinity
      for(const [a,b,c] of hem)if(ray.intersectTriangle(a,b,c,false,hit))y=Math.min(y,hit.y)
      if(!Number.isFinite(y))break
      yaw+=300*(y-p.y-.00045)
    }
    return yaw
  }
  const zAxis=new Vector3(0,0,1)
  // Lấy mẫu tuyệt đối để phép quay không cộng dồn.
  const mixer=new AnimationMixer(rig)
  const clips=Object.fromEntries(base.animations.map(c=>[c.name,c]))
  const sample=(clip,key)=>clips[clip].tracks.find(t=>t.name===key)?.createInterpolant()
  const start={},carry={}
  for(const s of ['T','P']){
    for(const b of ['Tay'+s,'Khuyu'+s]){
      start[b]={position:bone(b).position.clone(),quaternion:bone(b).quaternion.clone()}
    }
  }
  for(const s of ['T','P'])carry[s]=new Quaternion().fromArray(sample('chinh_quai_cap','Tay'+s+'.quaternion').evaluate(1.25))
  let active,action,tracks
  const inv=new Matrix4(),m=new Matrix4(),point=new Vector3(),q=new Quaternion()
  const faces=[]
  rig.traverse(o=>{if(o.name.startsWith('Mat_'))faces.push([o,o.scale.clone()])})
  let override=false
  function restore(){
    if(override)for(const [o,scale] of faces)o.scale.copy(scale)
    override=false
  }
  function frame(clip,t){
    restore()
    uncover.select?.(clip,t)
    const role=clip==='vai'
    const name=role?config.clip:clip
    const tet=Object.hasOwn(config.mon,'li-xi')
    if(active!==clip){
      if(!clips[name])throw Error('Clip '+name)
      action?.stop()
      active=clip
      action=mixer.clipAction(clips[name]).play()
      tracks={}
      for(const b of Object.keys(start)){
        const hold=(name==='di'||(name==='chay'&&'bang' in config.mon)||('khan' in config.mon&&name!=='dung_tho'))&&hands.some(h=>h.parent.name.endsWith(b.at(-1)))
        const src=hold?'dung_tho':name
        tracks[b]={hold,pos:sample(name,b+'.position'),rot:sample(src,b+'.quaternion')}
      }
      tracks.lift=sample(name,'Than.position')
    }
    const d=clips[name].duration
    if(role)t*=d/3
    t=(t%d+d)%d
    const u=t/d
    mixer.setTime(t)
    if(role&&u>.12&&u<.88){
      override=true
      for(const [o,scale] of faces){
        scale.copy(o.scale)
        o.scale.setScalar(o.name===(tet?'Mat_vui':'Mat_cuoi_tit')?1:1e-5)
      }
    }
    for(const [b,rest] of Object.entries(start)){
      const {hold,pos,rot}=tracks[b],at=hold ? .23 : t
      const target=bone(b)
      target.quaternion.copy(rest.quaternion)
      target.position.copy(rest.position)
      if(pos)target.position.fromArray(pos.evaluate(t))
      if(rot)target.quaternion.fromArray(rot.evaluate(at))
    }
    for(const [side,s] of [['T',-1],['P',1]]){
      const arm=bone('Tay'+side),elbow=bone('Khuyu'+side)
      if(tet||('sach' in config.mon&&side==='T')){
        arm.quaternion.copy(carry[side])
        elbow.quaternion.setFromAxisAngle(yAxis,46*rad-.08)
        const grip=hands[0].grip
        const v=grip.clone().add(bone('CoTay'+side).position).applyQuaternion(elbow.quaternion)
          .add(elbow.position).applyQuaternion(arm.quaternion).normalize()
        const goal=tet?new Vector3(s*.317,-.236,.185+.055*Math.sin(Math.PI*u)**2):new Vector3(-.266,-.226,.167)
        goal.z-=hipZ
        arm.quaternion.premultiply(q.setFromUnitVectors(v,goal.sub(arm.position).normalize()))
      }else arm.quaternion.premultiply(q.setFromAxisAngle(zAxis,s*.29))
      if('khan' in config.mon){
        const right=['vui_mung','dung_lai'].includes(name) ? .85 : .53
        const left=['chinh_quai_cap','go_trong'].includes(name) ? .53 : .21
        arm.quaternion.premultiply(q.setFromAxisAngle(zAxis,s*(side==='P'?right:left)))
      }
      if(side==='T'&&'khan' in config.mon&&name==='dung_tho')arm.quaternion.premultiply(q.setFromAxisAngle(zAxis,-.135))
      if('ao-choang' in config.mon&&name==='chay')arm.quaternion.premultiply(q.setFromAxisAngle(yAxis,-s*.18))
      if(side==='T'&&'ao-choang' in config.mon&&name==='di')arm.quaternion.premultiply(q.setFromAxisAngle(yAxis,.14))
      if(side==='T'&&'ao-choang' in config.mon&&name==='vay_chao'){
        const k=Math.min(1,Math.max(0,(Math.min(u,1-u)-.14)/.14))
        elbow.quaternion.premultiply(q.setFromAxisAngle(yAxis,.39*k))
      }
      if(side==='P'&&'tui-qua' in config.mon)arm.quaternion.premultiply(q.setFromAxisAngle(new Vector3(1,0,0),-.42))
    }
    rig.updateWorldMatrix(true,true)
    inv.copy(rig.matrixWorld).invert()
    const space=bone('Vai').matrixWorld.clone().multiply(m.makeTranslation(0,0,-hipZ))
    const local=space.clone().invert()
    for(const {id,group,parent,grip,offset} of hands){
      point.copy(grip).applyMatrix4(parent.matrixWorld).applyMatrix4(local)
      if(id==='li-xi'){
        const right=grip.clone().applyMatrix4(bone('CoTayP').matrixWorld).applyMatrix4(local)
        const x=right.clone().sub(point),width=(x.length()*.5-.08294)/.147
        x.normalize()
        const y=new Vector3(0,0,1).cross(x).normalize()
        m.makeBasis(x,y,new Vector3().crossVectors(x,y)).scale(new Vector3(width,1,1))
        // Nghiêng đáy bao ra trước khi chạy, không đổi hai chỗ tựa.
        if(name==='chay')m.multiply(new Matrix4().makeRotationX(-.24))
        point.lerp(right,.5)
      }else{
        const angle=rad*(angles[id]?.(u)||0)
        m.makeRotationZ((id==='sach'?bookAngle(point,space,angle):id==='tui-qua'?0:38)*rad)
        m.multiply(new Matrix4().makeRotationY(angle))
        point.add(offset.clone().applyMatrix4(m))
      }
      group.matrix.multiplyMatrices(inv,space).multiply(m.setPosition(point))
      group.matrixWorldNeedsUpdate=true
    }
    for(const {mesh,p,rest} of soft){
      const [delay,gain]=follow[mesh.name]
      const z=s=>tracks.lift?.evaluate((s+d)%d)[2]||0
      const angle=gain*rad*Math.sin(Math.PI*u)**2*(4*Math.sin(4*Math.PI*(u-delay/d))+120*(z(t-delay)-z(t)))
      if(!p)mesh.rotation.y=angle
      else{
        q.setFromAxisAngle(yAxis,angle)
        const a=mesh.geometry.attributes.position
        for(let i=0;i<a.count;i++){
          point.fromBufferAttribute(rest,i).sub(p).applyQuaternion(q).add(p)
          if(mesh.name==='TaTruoc'&&['di','chay'].includes(name))point.y-=(name==='di' ? .4 : 1)*flare(rest.getX(i),rest.getY(i),rest.getZ(i))
          a.setXYZ(i,point.x,point.y,point.z)
        }
        a.needsUpdate=true
        mesh.geometry.computeVertexNormals()
      }
    }
    for(const c of capes){
      const goc=name==='chay' ? .40+.09*Math.sin(6*Math.PI*u) : name==='di' ? .13+.05*Math.sin(4*Math.PI*u) : .035+.03*Math.sin(2*Math.PI*u)
      c.mesh.matrix.makeTranslation(c.tam.x,c.tam.y,c.tam.z).multiply(new Matrix4().makeRotationAxis(c.truc,goc)).multiply(new Matrix4().makeTranslation(-c.tam.x,-c.tam.y,-c.tam.z))
      c.mesh.matrixWorldNeedsUpdate=true
    }
    rig.updateMatrixWorld(true)
    for(const fit of collars)fit(name==='di'&&tet ? .4 : Number(name==='chay'&& !('khan' in config.mon)))
  }
  function remove(){
    restore()
    for(const m of lit)m.dispose()
    uncover()
    mixer.stopAllAction()
    mixer.uncacheRoot(rig)
    for(const [b,rest] of Object.entries(start)){
      bone(b).position.copy(rest.position)
      bone(b).quaternion.copy(rest.quaternion)
    }
    for(const group of attached){
      group.removeFromParent()
      group.traverse(o=>{if(o.isSkinnedMesh){
        o.skeleton.dispose()
        if(o.name==='Chinh')o.geometry.dispose()
      }})
    }
    for(const s of soft)if(s.p)s.mesh.geometry.dispose()
    for(const [o,visible] of bags)o.visible=visible
  }
  return {frame,remove}
}
