import * as T from 'three'
import {khoi} from '../canh/khoi.mjs'

// Dời các đỉnh của khối hộp về mặt bo tròn, dùng chung pháp tuyến tại đường nối.
export function xuong(){
  const k=khoi()
  function hop(x,y,z,w,h,d,c,r=.022,a=0){
    r=Math.min(w/2,h/2,d/2,r)
    const g=new T.BoxGeometry(w,h,d,3,3,3),{position:p,normal:n}=g.attributes
    const v=new T.Vector3(),q=v.clone(),b=new T.Vector3(w/2-r,h/2-r,d/2-r),l=b.clone().negate()
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i)
      // Các đỉnh giữa của mỗi cạnh nằm đúng ở mép phần phẳng.
      for(const [j,m] of [w,h,d].entries())if(Math.abs(v.getComponent(j))<m*.4)
        v.setComponent(j,Math.sign(v.getComponent(j))*(m/2-r*.9))
      q.copy(v).clamp(l,b)
      v.sub(q).normalize()
      n.setXYZ(i,v.x,v.y,v.z)
      q.addScaledVector(v,r)
      p.setXYZ(i,q.x,q.y,q.z)
    }
    return k.part(g.rotateZ(a),c,x,y,z)
  }
  const cau=(x,y,z,w,h,d,c,a=0)=>k.part(new T.SphereGeometry(1,12,8).scale(w,h,d).rotateZ(a),c,x,y,z)
  const tru=(x,y,z,r,h,c,day=r,a=0)=>k.part(new T.CylinderGeometry(r,day,h,24).rotateZ(a),c,x,y,z)
  const vong=(x,y,z,r,d,c)=>k.part(new T.TorusGeometry(r,d,7,32),c,x,y,z)
  function sao(x,y,z,r,c){
    for(const a of [0,Math.PI/2])cau(x,y,z,r*.3,r,r*.26,c,a)
    cau(x,y,z,r*.58,r*.58,r*.36,c)
  }
  function gop(cha,ten,tuSang=false){
    const o=k.mesh(cha,tuSang?new T.MeshBasicMaterial({vertexColors:true}):
      new T.MeshStandardMaterial({vertexColors:true,roughness:.63}))
    o.name=ten
    return o
  }
  return {hop,cau,tru,vong,sao,gop,que:k.rod,day:k.tube}
}

export function tha(...roots){
  const taiNguyen=new Set()
  for(const root of roots){
    root?.traverse(o=>{
      if(o.isInstancedMesh)taiNguyen.add(o)
      if(o.geometry)taiNguyen.add(o.geometry)
      if(o.skeleton)taiNguyen.add(o.skeleton)
      for(const m of [o.material].flat().filter(Boolean)){
        taiNguyen.add(m)
        for(const t of Object.values(m))if(t?.isTexture)taiNguyen.add(t)
      }
      if(o.shadow)taiNguyen.add(o.shadow)

    })
    root?.removeFromParent()
  }
  for(const o of taiNguyen){
    o.dispose()
    if(o.isTexture)o.image?.close?.()
  }
}

// Vết tì mềm nằm trên chính mặt sàn, co theo khoảng cách đến sàn.
export function bong(cha,x,z,w,d,dam){
  const o=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    uniforms:{dam:{value:dam}},transparent:true,depthWrite:false,
    vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 p;uniform float dam;
      void main(){gl_FragColor=vec4(.13,.055,.12,dam*pow(max(0.,1.-dot(p,p)),2.));}`
  }))
  o.rotation.x=-Math.PI/2
  o.position.set(x,.002,z)
  o.scale.set(w,d,1)
  cha.add(o)
  return o
}

// Máy trực giao cố định. Bỏ các tam giác quay lưng ở cả hai góc chụp,
// chỉ trên bản gộp của vật cứng. Không thay đổi toạ độ hoặc vật liệu gốc.
export function matTruoc(o){
  o.updateWorldMatrix(true,false)
  const {index,attributes:{position}}=o.geometry
  const a=new T.Vector3(),b=a.clone(),c=a.clone(),giu=[]
  const nghich=o.matrixWorld.clone().invert()
  const goc=[.05,.178].map(y=>new T.Vector3(0,y,1).transformDirection(nghich))
  for(let i=0;i<index.count;i+=3){
    const x=index.getX(i),y=index.getX(i+1),z=index.getX(i+2)
    a.fromBufferAttribute(position,x)
    b.fromBufferAttribute(position,y).sub(a)
    c.fromBufferAttribute(position,z).sub(a)
    b.cross(c)
    if(b.dot(goc[0])>0||b.dot(goc[1])>0)giu.push(x,y,z)
  }
  o.geometry.setIndex(giu)
}
