import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Gộp các chi tiết cứng theo vật liệu, giữ màu riêng ở từng đỉnh.
export function khoi(detail){
  const parts=[],smaller=new Map()
  function tint(g,c,x,y,z){
    const col=new T.Color(c),rgb=new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<rgb.length;i+=3)col.toArray(rgb,i)
    g.setAttribute('color',new T.BufferAttribute(rgb,3))
    return g.translate(x,y,z)
  }
  function part(g,c,x=0,y=0,z=0,low){
    parts.push(tint(g,c,x,y,z))
    if(detail&&low)smaller.set(g,()=>tint(low(),c,x,y,z))
    return g
  }
  const box=(x,y,z,w,h,d,c,a=0)=>part(new T.BoxGeometry(w,h,d).rotateZ(a),c,x,y,z)
  const ball=(x,y,z,w,h,d,c)=>part(new T.SphereGeometry(1,16,10).scale(w,h,d),c,x,y,z,()=>new T.SphereGeometry(1,8,6).scale(w,h,d))
  const tube=(ps,r,c,n=16)=>part(new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(p=>new T.Vector3(...p))),n,r,10),c)
  function rod(a,b,r,c){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a))
    const g=new T.CylinderGeometry(r,r,v.length(),8)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
    part(g,c,...a.map((x,i)=>(x+b[i])/2))
  }
  function mesh(parent,material){
    const o=new T.Mesh(mergeGeometries(parts),material)
    if(smaller.size)detail(o,()=>mergeGeometries(parts.map(g=>smaller.get(g)?.()??g)))
    parent.add(o)
    return o
  }
  return {part,box,ball,tube,rod,mesh}
}
