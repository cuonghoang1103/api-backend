// Bước chân chạm đất thật cho các bạn có hai chân (CuongMini, Kodo).
// GLB chỉ có một xương cho mỗi chân, nên bàn chân được đặt lại lúc chạy, đè lên clip `di` và `chay`:
//   chân trụ đứng yên so với mặt đất, gót xuống trước, bàn chân áp sát, mũi chân đẩy; chân kia vung qua.
// Tệp này không phụ thuộc DOM hay WebGL. Hệ toạ độ của xương (Blender): X sang phải, Y ra sau lưng, Z lên.
const PI=Math.PI
const kep=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const em=x=>{x=kep(x);return x*x*(3-2*x)}
const du=x=>((x%1)+1)%1

/**
 * Thông số dáng. beta: phần chu kỳ một chân chạm đất (đi > 0,5 nên luôn có chân trên đất; chạy < 0,5 nên có lúc bay).
 * nhac: độ nhấc chân, nhun: biên độ nhún của thân, cả hai tính theo chiều cao nhân vật.
 * got, mui: góc gót chạm trước và góc mũi chân đẩy (radian). vao, ra: phần thời gian trụ dành cho hai pha đó.
 */
export const KIEU={
  di:{beta:.62,nhac:.042,got:.3,mui:.46,vao:.2,ra:.36,nhun:.0095},
  chay:{beta:.3,nhac:.08,got:.16,mui:.62,vao:.16,ra:.5,nhun:0}
}
/**
 * Một bàn chân tại pha `p` của chu kỳ (p = 0 là giữa lúc chân này trụ). `quang` là quãng thân đi được trong một chu kỳ.
 * Trả về: f = bàn chân ở trước (+) hay sau (−) thân; z = điểm thấp nhất của đế cách đất bao nhiêu (theo chiều cao);
 * goc = ngóc mũi (+) hay chúc mũi (−); tru = đang chạm đất; u = tiến độ pha trụ hoặc pha vung.
 */
export function chanTai(kieu,p,quang){
  const k=KIEU[kieu],A=quang*k.beta/2,s=du(p+k.beta/2)
  if(s<k.beta){
    const u=s/k.beta
    const goc=u<k.vao?k.got*(1-em(u/k.vao)):u>1-k.ra?-k.mui*em((u-(1-k.ra))/k.ra):0
    return {f:A*(1-2*u),z:0,goc,tru:true,u}
  }
  // Vung: nối liền vận tốc với pha trụ ở cả hai đầu (chân còn trôi về sau một chút rồi mới vung, và rút về ngay trước khi chạm).
  const w=(s-k.beta)/(1-k.beta),m=-2*A*(1-k.beta)/k.beta,w2=w*w,w3=w2*w
  const f=(2*w3-3*w2+1)*-A+(w3-2*w2+w)*m+(-2*w3+3*w2)*A+(w3-w2)*m
  return {f,z:k.nhac*Math.sin(PI*w),goc:-k.mui+(k.got+k.mui)*em(w),tru:false,u:w}
}
/** Thân nhún theo pha chu kỳ (theo chiều cao): đi thì cao nhất khi qua chân trụ, thấp nhất lúc hai chân cùng chạm. */
export function nhunTai(kieu,pha){
  return KIEU[kieu].nhun*Math.cos(4*PI*pha)
}
/** Số chân đang chạm đất tại pha `pha` (0 = giữa lúc chân trái trụ). */
export function soChanCham(kieu,pha,quang=1){
  return [0,.5].filter(l=>chanTai(kieu,pha+l,quang).tru).length
}

/**
 * Đo đế bàn chân một lần lúc nạp, ở dáng đứng. Trả về cho mỗi chân: xương, vị trí và góc nghỉ,
 * và ba số trong hệ của xương: sau (gót), truoc (mũi) theo trục Y, day (đế) theo trục Z.
 * Đế giày bo tròn nên điểm tì lấy lùi vào `VAO_DE` chiều dài mỗi đầu.
 */
const VAO_DE=.2
export function doChan(T,actor){
  actor.updateMatrixWorld(true)
  const ra=[]
  for(const c of ['T','P']){
    const x=actor.getObjectByName('Chan'+c),de=actor.getObjectByName('De_Chan'+c)
    if(!x)return null
    let hop=x.userData.de
    if(!hop){
      if(!de)return null
      // Hộp bao thật của lưới chân (đã tính da) đổi về hệ của xương cha.
      const b=new T.Box3().setFromObject(de,true),nguoc=new T.Matrix4().copy(x.parent.matrixWorld).invert(),p=new T.Vector3(),h=new T.Box3()
      for(let i=0;i<8;i++)h.expandByPoint(p.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).applyMatrix4(nguoc))
      hop={sau:h.max.y-x.position.y,truoc:h.min.y-x.position.y,day:h.min.z-x.position.z}
    }
    const dai=hop.sau-hop.truoc
    // Các điểm thấp của đế giày, ghi trong hệ của xương chân, để soi chân có lún xuống đất không.
    const diem=[]
    if(de?.isMesh&&de.getVertexPosition){
      const vt=de.geometry.attributes.position,tam=[],nguocX=new T.Matrix4().copy(x.matrixWorld).invert()
      let thap=Infinity,cao=-Infinity
      for(let i=0;i<vt.count;i++){const p=de.getVertexPosition(i,new T.Vector3()).applyMatrix4(de.matrixWorld);tam.push(p);thap=Math.min(thap,p.y);cao=Math.max(cao,p.y)}
      // Lấy chắc 24 điểm thấp nhất, cộng thêm các điểm rải đều quanh mép đế.
      const duoi=tam.filter(p=>p.y<thap+(cao-thap)*.3).sort((a,b)=>a.y-b.y),buoc=Math.max(1,Math.floor(duoi.length/40))
      for(let i=0;i<duoi.length;i+=i<24?1:buoc)diem.push(duoi[i].applyMatrix4(nguocX))
    }
    ra.push({x,nghi:x.position.clone(),nghiQ:x.quaternion.clone(),sau:hop.sau-dai*VAO_DE,truoc:hop.truoc+dai*VAO_DE,day:hop.day,dai,hop,de:diem})
  }
  return ra
}
/**
 * Đặt một bàn chân: dời tới trước `f`, nâng điểm thấp nhất của đế lên `z`, ngóc mũi `goc` (âm là chúc mũi).
 * Bàn chân lăn quanh gót khi ngóc mũi và quanh mũi khi nhấc gót, nên điểm tì luôn nằm đúng chỗ trên mặt đất.
 * `f`, `z` tính bằng đơn vị của mẫu. Tính từ dáng nghỉ của xương.
 */
export function datChan(ch,f,z,goc){
  const a=-goc,py=goc>0?ch.sau:ch.truoc,pz=ch.day,c=Math.cos(a),s=Math.sin(a)
  ch.x.position.set(ch.nghi.x,ch.nghi.y-f+py-(py*c-pz*s),ch.nghi.z+z+pz-(py*s+pz*c))
  ch.x.quaternion.set(Math.sin(a/2),0,0,Math.cos(a/2)).premultiply(ch.nghiQ)
}
/** Điểm gót và mũi của đế (trong hệ xương cha) ở dáng hiện tại: dùng để đo trượt và xuyên đất. */
export function diemDe(ch){
  const q=ch.x.quaternion,a=2*Math.atan2(q.x,q.w),c=Math.cos(a),s=Math.sin(a)
  const d=py=>({y:ch.x.position.y+py*c-ch.day*s,z:ch.x.position.z+py*s+ch.day*c})
  return {got:d(ch.sau),mui:d(ch.truoc)}
}

/**
 * Bộ bước cho một mẫu. `clips` là bảng clip của mẫu (đọc quãng đường từ userData.toc_do), `cao` là chiều cao nhân vật.
 * dat(clip, pha, {nhun}) đặt hai chân và thân cho khung này, trả về hàm hoàn lại. nhay(y) lo hai chân khi cả người rời đất.
 */
export function taoBuoc(T,actor,clips,cao){
  const chan=doChan(T,actor),than=actor.getObjectByName('Than')
  if(!chan||!than)return null
  // Nhún của thân trong clip gốc: lấy mức giữa để đặt lại đúng pha.
  const giua={}
  for(const ten of ['di','chay']){
    const tr=clips[ten]?.tracks.find(t=>t.name==='Than.position')
    if(!tr)continue
    let a=Infinity,b=-Infinity
    for(let i=2;i<tr.values.length;i+=3){a=Math.min(a,tr.values[i]);b=Math.max(b,tr.values[i])}
    giua[ten]=(a+b)/2
  }
  // Mẫu có thể được phóng to ở nút gốc (Kodo 1,062): tốc độ của clip và chiều cao tính theo đơn vị của cảnh,
  // còn xương chân dời theo đơn vị của mẫu. `tl` đổi giữa hai bên để chân không trượt.
  const v1=new T.Vector3(),v2=new T.Vector3()
  actor.updateMatrixWorld(true)
  const tl=(chan[0].x.parent.getWorldScale(v1).z/actor.getWorldScale(v2).y)||1
  const quang=ten=>(clips[ten]?.userData?.toc_do??0)*(clips[ten]?.duration??1)/tl,qTam=new T.Quaternion()
  cao=cao/tl
  const luu=o=>{const p=o.position.clone(),q=o.quaternion.clone(),s=o.scale.clone();return ()=>{o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s)}}
  return {chan,cao,quang,tl,
    dat(ten,pha,{nhun=true}={}){
      if(!KIEU[ten])return null
      const hoan=[luu(chan[0].x),luu(chan[1].x),luu(than)],Q=quang(ten)
      chan.forEach((ch,i)=>{const d=chanTai(ten,pha+i*.5,Q);datChan(ch,d.f,d.z*cao,d.goc)})
      if(ten==='di'&&giua.di!==undefined){
        // Đi: thân cao nhất khi qua chân trụ, thấp nhất và hơi lún lúc hai chân cùng chạm.
        const n=nhun?nhunTai('di',pha)*cao:0,lun=nhun?.012*(.5-.5*Math.cos(4*PI*pha)):0
        than.position.z=giua.di+n
        than.scale.set(1+lun*.5,1+lun*.5,1-lun)
      }else if(!nhun&&giua[ten]!==undefined){than.position.z=giua[ten];than.scale.set(1,1,1)}
      return ()=>{for(const h of hoan)h()}
    },
    /**
     * Cả người đang ở cao `y` (theo chiều cao nhân vật) so với lúc đứng. Dưới ngưỡng thì hai chân ở lại đất và nhón gót,
     * quá ngưỡng mới rời đất, mũi chân chúc xuống và co nhẹ. Lúc rơi về, mũi chân chạm trước rồi gót mới hạ.
     * Đặt chồng lên dáng hiện có của xương chân. Trả về hàm hoàn lại, hoặc null nếu không cần.
     */
    nhay(y,tiLe=1){
      if(!(y>1e-5))return null
      const hoan=[luu(chan[0].x),luu(chan[1].x)],len=y*cao/tiLe
      for(const ch of chan){
        // Nhón: bàn chân xoay quanh mũi, gót lên. Xoay tới đâu thì gốc xương lên tới đó, phần còn lại là duỗi chân.
        const tay=Math.max(1e-4,-ch.truoc),nguong=tay*Math.sin(NHON),o=Math.min(len,nguong),a=Math.asin(o/tay)
        // Hết tầm cổ chân thì chân duỗi thêm một chút: cú nhún thấp vẫn giữ mũi chân trên đất, không lơ lửng vài li.
        const duoi=Math.min(len-o,DUOI*cao),bay=len-o-duoi,co=CO*cao*em(bay/(.1*cao))
        const c=Math.cos(a),s=Math.sin(a),py=ch.truoc,pz=ch.day
        ch.x.position.y+=py-(py*c-pz*s)
        ch.x.position.z+=pz-(py*s+pz*c)-o-duoi+co
        ch.x.quaternion.multiply(qTam.set(Math.sin(a/2),0,0,Math.cos(a/2)))
      }
      return ()=>{for(const h of hoan)h()}
    },
    /** Hai chân rời đất khi cả người lên quá mức này (theo chiều cao nhân vật). */
    nguong:Math.min(...chan.map(ch=>Math.max(1e-4,-ch.truoc)*Math.sin(NHON)))/cao+DUOI,
    /**
     * Gọi sau cùng, khi mọi dáng đã đặt xong: bàn chân nào lún xuống dưới mặt đất (do cả người nghiêng, cúi) thì nâng lên cho vừa chạm.
     * Dùng các điểm thật của đế giày nên không nâng thừa. Trả về hàm hoàn lại, hoặc null nếu không chân nào lún.
     * `bien` (đơn vị của cảnh): bàn chân hở đất ít hơn mức này (do cả người nghiêng) thì kéo xuống cho chạm; hở nhiều hơn thì
     * chỉ bớt đi đúng `bien`, nên chuyển động vẫn liền mạch. Chỉ dùng khi đứng diễn emote, không dùng lúc đi, chạy.
     */
    kepDat(bien=0){
      let hoan=null
      // Mặt đất là gốc của nhóm chứa nhân vật. Trong cảnh trường nhóm đó được phóng theo điểm ảnh và đặt giữa sân.
      const nen=actor.parent?.matrixWorld.elements,dat=nen?.[13]??0,phong=nen?.[5]??1
      for(const ch of chan){
        if(!ch.de?.length)continue
        ch.x.updateWorldMatrix(true,false)
        let thap=Infinity
        for(const p of ch.de)thap=Math.min(thap,v1.copy(p).applyMatrix4(ch.x.matrixWorld).y)
        thap=(thap-dat)/phong
        if(thap>0)thap=Math.min(thap,bien)
        if(Math.abs(thap)<1e-5)continue
        const z=ch.x.position.z,sau=hoan
        ch.x.position.z-=thap*phong/ch.x.parent.getWorldScale(v2).z
        hoan=()=>{ch.x.position.z=z;sau?.()}
      }
      return hoan
    }
  }
}
const NHON=.42,CO=.016,DUOI=.02

// ───────── Lysi: đi bằng cách bật nảy như thạch ─────────
/** Mỗi chu kỳ clip `di` có hai cú nảy. CHAM: phần thời gian mỗi cú nảy nằm trên đất. */
export const NAY_THACH={cham:.36,cao:.062,bep:.12,gian:.07}
/**
 * Một cú nảy tại pha `h` (0..1, 0 = vừa chạm đất). `quang` = quãng đi được trong một cú nảy.
 * Trả về: z độ cao (theo chiều cao), ep > 0 bẹp xuống, < 0 giãn ra, f = thân ở trước (+) hay sau (−) điểm giữa, cham = đang trên đất.
 * Lúc trên đất thân lùi dần về sau đúng bằng quãng cảnh trôi, nên đế không trượt; lúc trên không thì vọt lên trước.
 */
export function nayTai(h,quang,cham=NAY_THACH.cham){
  const k={...NAY_THACH,cham},A=quang*k.cham/2
  h=du(h)
  if(h<k.cham){const u=h/k.cham;return {z:0,ep:k.bep*Math.sin(PI*u)**.8,f:A*(1-2*u),cham:true}}
  const t=(h-k.cham)/(1-k.cham),m=-2*A*(1-k.cham)/k.cham,t2=t*t,t3=t2*t
  const f=(2*t3-3*t2+1)*-A+(t3-2*t2+t)*m+(-2*t3+3*t2)*A+(t3-t2)*m
  // Giãn mạnh lúc vừa bật, về tròn ở đỉnh, giãn nhẹ lần nữa trước khi chạm.
  return {z:k.cao*4*t*(1-t),ep:-k.gian*(Math.sin(PI*Math.min(1,t/.45))+.5*Math.sin(PI*Math.min(1,Math.max(0,(t-.7)/.3)))),f,cham:false}
}
export function taoNayThach(T,actor,clips,cao){
  const goc=actor.getObjectByName('Goc')
  if(!goc)return null
  actor.updateMatrixWorld(true)
  const tl=((goc.parent??goc).getWorldScale(new T.Vector3()).z/actor.getWorldScale(new T.Vector3()).y)||1
  const quangChay=(clips.chay?.userData?.toc_do??0)*(clips.chay?.duration??1)/2,CHAM_CHAY=.16
  const clip=clips.di,quang=(clip?.userData?.toc_do??0)*(clip?.duration??1)/2
  // Bóng của các cảnh đọc độ cao từ userData.do_cao của clip: ghi đường nảy mới vào đó.
  if(clip?.userData)clip.userData.do_cao=Array.from({length:25},(_,i)=>+(nayTai(2*i/24,quang).z*cao).toFixed(5))
  return {quang,
    dat(pha,{nhun=true}={},ten='di'){
      if(!nhun)return null
      if(ten==='chay'){
        // Chạy: clip gốc đã nảy sẵn, chạm đất quanh pha 0 và 0,5. Chỉ thêm phần lùi thân lúc chạm để đáy không trượt.
        const y=goc.position.y
        goc.position.y-=nayTai(2*pha+CHAM_CHAY/2,quangChay,CHAM_CHAY).f/tl
        return ()=>{goc.position.y=y}
      }
      const p=goc.position.clone(),s=goc.scale.clone(),d=nayTai(2*pha,quang)
      goc.position.z+=d.z*cao/tl;goc.position.y-=d.f/tl
      goc.scale.set(s.x*(1+d.ep*1.05),s.y*(1+d.ep*.35),s.z*(1-d.ep))
      return ()=>{goc.position.copy(p);goc.scale.copy(s)}
    }
  }
}

// ───────── Bạn không có chân (thạch, xe xích, bạn bay): giữ đáy vừa chạm đất ─────────
/**
 * Ghi lại các điểm thấp nhất của cả người, mỗi điểm gắn với xương (hoặc lưới) mang nó, để mỗi khung biết đáy đang ở đâu
 * mà không phải duyệt cả lưới. thap() trả về độ cao của điểm thấp nhất so với mặt đất (đơn vị của cảnh), âm là đang lún.
 */
export function taoDayThan(T,actor,cao){
  actor.updateMatrixWorld(true)
  const tam=[],v=new T.Vector3()
  const hien=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true}
  actor.traverse(o=>{
    if(!o.isMesh||!hien(o)||!o.geometry?.attributes?.position)return
    const vt=o.geometry.attributes.position,si=o.isSkinnedMesh?o.geometry.attributes.skinIndex:null,sw=si?o.geometry.attributes.skinWeight:null
    const ban=o.isInstancedMesh?o.count:1,buoc=Math.max(1,Math.floor(vt.count*ban/40000)),m=new T.Matrix4()
    // Lưới nhân bản (các mắt xích): mỗi bản sao có ma trận riêng.
    for(let k=0;k<ban;k++){
      if(o.isInstancedMesh)o.getMatrixAt(k,m)
      for(let i=k%buoc;i<vt.count;i+=buoc){
        const p=o.isInstancedMesh?new T.Vector3().fromBufferAttribute(vt,i).applyMatrix4(m):o.getVertexPosition?o.getVertexPosition(i,new T.Vector3()):new T.Vector3().fromBufferAttribute(vt,i)
        p.applyMatrix4(o.matrixWorld)
        let neo=o
        if(si){let c=0;for(let j=1;j<4;j++)if(sw.getComponent(i,j)>sw.getComponent(i,c))c=j;neo=o.skeleton.bones[si.getComponent(i,c)]??o}
        tam.push({p,neo})
      }
    }
  })
  if(!tam.length)return null
  tam.sort((a,b)=>a.p.y-b.p.y)
  // Chỉ giữ lớp đáy: trong vòng 8 % chiều cao kể từ điểm thấp nhất (bạn bay vốn lơ lửng nên tính từ đáy của bạn ấy).
  tam.splice(Math.max(1,tam.findIndex(d=>d.p.y>tam[0].p.y+.08*cao)))
  // Giữ ít điểm mà vẫn bắt được mép: 16 điểm thấp nhất, cộng điểm xa nhất theo 32 hướng quanh đáy (ưu tiên điểm thấp).
  const chon=new Set(tam.slice(0,16)),nguoc=new T.Matrix4()
  for(let h=0;h<32;h++){
    const c=Math.cos(h/32*2*PI),sn=Math.sin(h/32*2*PI)
    let tot=null,diemTot=-Infinity
    for(const d of tam){const g=d.p.x*c+d.p.z*sn-3*d.p.y;if(g>diemTot){diemTot=g;tot=d}}
    chon.add(tot)
  }
  const diem=[...chon].map(d=>({neo:d.neo,p:d.p.clone().applyMatrix4(nguoc.copy(d.neo.matrixWorld).invert())}))
  return {diem,thap(){let m=Infinity;for(const d of diem)m=Math.min(m,v.copy(d.p).applyMatrix4(d.neo.matrixWorld).y);return m}}
}
