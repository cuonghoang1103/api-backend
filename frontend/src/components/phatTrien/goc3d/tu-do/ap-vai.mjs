// Lớp ẩn tháo cùng áo, hoạt động trên bản sao riêng của diễn viên.
import {Matrix4,Vector3,BufferGeometry,Float32BufferAttribute,Uint16BufferAttribute} from 'three'
import masks from './lot.mjs'

function hidden(bits,i){
  return (parseInt(bits[i>>2],16)&(1<<(i&3)))!==0
}
// Chia mỗi tam giác ở tay thành bốn ô nhỏ cho đường cắt dưới khăn và viền áo dài.
// Giữ tọa độ đỉnh gốc, nội suy pháp tuyến và trọng số theo tên xương.
export function armGrid(geo){
  const {position,normal,skinIndex,skinWeight}=geo.attributes
  const xyz=[],norm=[],bones=[],weights=[],indices=[],mid=new Map()
  function point(a,b){
    const p=new Vector3(),q=new Vector3()
    for(const [attr,data] of [[position,xyz],[normal,norm]]){
      p.fromBufferAttribute(attr,a).lerp(q.fromBufferAttribute(attr,b),.5)
      if(attr===normal)p.normalize()
      data.push(p.x,p.y,p.z)
    }
    const links=new Map()
    for(const i of [a,b])for(let j=0;j<4;j++){
      const joint=skinIndex.getComponent(i,j),w=skinWeight.getComponent(i,j)
      if(w)links.set(joint,(links.get(joint)||0)+w*.5)
    }
    if(links.size>4)throw Error('Tay có hơn bốn xương')
    for(const [joint,w] of links){bones.push(joint);weights.push(w)}
    for(let i=links.size;i<4;i++){bones.push(0);weights.push(0)}
    return xyz.length/3-1
  }
  for(let i=0;i<position.count;i++)point(i,i)
  function edge(a,b){
    const key=Math.min(a,b)*position.count+Math.max(a,b)
    if(!mid.has(key))mid.set(key,point(a,b))
    return mid.get(key)
  }
  const ix=geo.index.array
  for(let i=0;i<ix.length;i+=3){
    const a=ix[i],b=ix[i+1],c=ix[i+2],u=edge(a,b),v=edge(b,c),w=edge(c,a)
    indices.push(a,u,w,u,b,v,w,v,c,u,v,w)
  }
  return new BufferGeometry().setIndex(indices)
    .setAttribute('position',new Float32BufferAttribute(xyz,3))
    .setAttribute('normal',new Float32BufferAttribute(norm,3))
    .setAttribute('skinIndex',new Uint16BufferAttribute(bones,4))
    .setAttribute('skinWeight',new Float32BufferAttribute(weights,4))
}

// Chính xác cùng bốn mức nâng vai với lot.phase trên Blender.
export function breathMask(t){
  const u=((t%3)+3)%3/3
  return 'tho'+Math.min(3,Math.floor(4*Math.max(0,Math.min((u-.36)/.22,(.88-u)/.24))))
}
export function lining(rig,items){
  const saved=[],slices=[]
  // Khăn len không có tay áo, không phủ thân: không ẩn mặt da nào. (Bản khăn cũ ẩn da tay theo từng clip;
  // tay vung ra khỏi vùng đó là lộ ống tay cụt, thủng, răng cưa.)
  const id=Object.keys(masks).find(k=>items[k]&&k!=='khan')
  for(const [key,ids] of Object.entries(masks[id]||{})){
    const o=rig.getObjectByName(key)
    if(!o)throw Error('Thiếu mặt V15 '+key)
    saved.push([o,o.geometry])
    const geo=(id==='khan'||id==='ao-dai')&&key.startsWith('De_Tay') ? armGrid(o.geometry) : o.geometry
    if(typeof ids!=='string'){
      // Mỗi tam giác có ba đỉnh riêng. Cập nhật vùng vẽ khi đổi clip,
      // tránh cắt cánh tay ở dáng nghỉ theo biên độ của động tác vẫy.
      const dest=o.geometry=geo.toNonIndexed()
      dest.setIndex(Array.from({length:geo.index.count},(_,i)=>i))
      slices.push(clip=>{
        const cut=ids[clip]
        let count=0
        for(const [name,attr] of Object.entries(dest.attributes)){
          const src=geo.attributes[name].array,n=attr.itemSize
          count=0
          for(let i=0;i<geo.index.count;i++){
            if(hidden(cut,Math.floor(i/3)))continue
            const start=geo.index.array[i]*n
            for(let k=0;k<n;k++)attr.array[count*n+k]=src[start+k]
            count++
          }
          attr.array.fill(0,count*n)
          attr.needsUpdate=true
        }
        dest.setDrawRange(0,count)
      })
      continue
    }
    o.geometry=geo.clone()
    o.geometry.setIndex(Array.from(geo.index.array).filter((_,i)=>!hidden(ids,Math.floor(i/3))))
  }
  const remove=()=>{for(const [o,geo] of saved){o.geometry.dispose();o.geometry=geo}}
  let active
  remove.select=(clip,t=0)=>{
    if(clip==='dung_tho'&&id==='khan')clip=breathMask(t)
    if(clip===active)return
    for(const apply of slices)apply(clip)
    active=clip
  }
  remove.select('dung_tho')
  return remove
}

// Bản đồ thấp độ dưới cằm. Chiếu tam giác thật của vỏ đầu ở bước 2 mm.
const chinCache=new WeakMap()
function floorMap(geo){
  if(chinCache.has(geo))return chinCache.get(geo)
  const map=new Float32Array(512*512).fill(Infinity)
  const p=geo.attributes.position,idx=geo.index.array
  const pts=Array.from({length:p.count},(_,i)=>new Vector3().fromBufferAttribute(p,i).multiplyScalar(500).add(new Vector3(256,256,0)))
  for(let i=0;i<idx.length;i+=3){
    const a=pts[idx[i]],b=pts[idx[i+1]],c=pts[idx[i+2]]
    if(Math.min(a.z,b.z,c.z)>50)continue
    const det=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
    if(Math.abs(det)<1e-8)continue
    for(let x=Math.ceil(Math.min(a.x,b.x,c.x));x<=Math.max(a.x,b.x,c.x);x++){
      for(let y=Math.ceil(Math.min(a.y,b.y,c.y));y<=Math.max(a.y,b.y,c.y);y++){
        const u=((x-a.x)*(c.y-a.y)-(y-a.y)*(c.x-a.x))/det
        const v=((y-a.y)*(b.x-a.x)-(x-a.x)*(b.y-a.y))/det
        if(u>=0&&v>=0&&u+v<=1)map[y*512+x]=Math.min(map[y*512+x],.002*(a.z+u*(b.z-a.z)+v*(c.z-a.z)))
      }
    }
  }
  chinCache.set(geo,map)
  return map
}
export function flare(x,y,z){
  return .124*Math.max(0,Math.min(1,(.17-z)/.06))*Math.max(0,Math.min(1,(.19-Math.abs(x))/.07))*Math.max(0,Math.min(1,(-y-.08)/.10))
}
export function neckline(rig,mesh){
  const head=rig.getObjectByName('Ve_Dau_1')
  const floor=floorMap(head.geometry)
  const rim=floorMap(rig.getObjectByName('Ve_Dau').geometry)
  const rest=mesh.geometry.attributes.position
  mesh.geometry=mesh.geometry.clone()
  const attr=mesh.geometry.attributes
  const groups=mesh.skeleton.bones.map(()=>[])
  for(let i=0;i<rest.count;i++){
    const j=attr.skinIndex.getComponent(i,attr.skinWeight.getY(i)?1:attr.skinWeight.getZ(i)?2:0)
    // Khi hãm chạy, viền tay dài phía nách cũng xoay lên sát cằm.
    if(rest.getZ(i)>.16||(j>0&&mesh.parent.name==='ao-dai'))groups[j].push(i)
  }
  const p=new Vector3(),inv=new Matrix4(),m=new Matrix4(),h=new Matrix4()
  const hem=[]
  for(let i=0;i<rest.count;i++){
    const y=rest.getY(i),dy=flare(rest.getX(i),y,rest.getZ(i))
    if(dy)hem.push([i,y,dy])
  }
  let wasRunning=false
  return running=>{
    h.copy(head.matrixWorld).invert()
    for(const [j,ids] of groups.entries()){
      m.multiplyMatrices(h,mesh.skeleton.bones[j].matrixWorld).multiply(mesh.skeleton.boneInverses[j])
      inv.copy(m).invert()
      const clearance=mesh.parent.name==='ao-dai'&&j>0 ? .010 : .005
      for(const i of ids){
        p.fromBufferAttribute(rest,i).applyMatrix4(m)
        const cell=(Math.round(p.y*500)+256)*512+Math.round(p.x*500)+256
        const top=Math.min(floor[cell],rim[cell])
        if(p.z>top-clearance){p.z=top-clearance;p.applyMatrix4(inv)}
        else p.fromBufferAttribute(rest,i)
        attr.position.setXYZ(i,p.x,p.y,p.z)
      }
    }
    if(wasRunning||running)for(const [i,y,dy] of hem)attr.position.setY(i,y-running*dy)
    wasRunning=running
    attr.position.needsUpdate=true
    mesh.geometry.computeVertexNormals()
  }
}
