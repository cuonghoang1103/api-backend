// Miệng CuongMini (chủ sản phẩm chọn kiểu B ngày 28/12/2026): nhỏ như trên web, CHỈ hiện khi có tiếng, nói xong thì tan.
// Vẽ lên màn hình mặt, không phải khối 3D, nên mọi mẫu CuongMini dùng chung được. Phần đầu là hàm thuần, chạy được trong node.
const kep=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
/** Đọc âm thanh thành nhịp miệng. Trả về {fps, am, bet}: am = độ to 0..1, bet = 0 tròn môi (o, u) .. 1 bẹt (i, e). */
export function nhipTuAm(kenh,sr,fps=30){
  const n=Math.max(1,Math.ceil(kenh.length/sr*fps)),am=new Float32Array(n),bet=new Float32Array(n),h=Math.round(.022*sr)
  for(let i=0;i<n;i++){
    const c=Math.round((i+.5)/fps*sr),a=Math.max(1,c-h),b=Math.min(kenh.length,c+h)
    let e=0,d=0
    for(let k=a;k<b;k++){e+=kenh[k]**2;d+=(kenh[k]-kenh[k-1])**2}
    am[i]=Math.sqrt(e/Math.max(1,b-a));bet[i]=Math.sqrt(d/Math.max(1e-12,e))*sr/48000
  }
  const xep=[...am].sort((x,y)=>x-y),to=xep[Math.floor(n*.95)]||0
  if(to<1e-4){am.fill(0);bet.fill(0);return{fps,am,bet}}
  const r=[...bet].filter((_,i)=>am[i]>.1*to).sort((x,y)=>x-y),lo=r[Math.floor(r.length*.15)]??0,hi=r[Math.floor(r.length*.85)]??1
  for(let i=0;i<n;i++){am[i]=kep(am[i]/to);bet[i]=hi>lo?kep((bet[i]-lo)/(hi-lo)):.5}
  return{fps,am,bet}
}
export const docNhip=(nhip,giay)=>{const i=Math.floor(giay*nhip.fps);return i<0||i>=nhip.am.length?[0,0]:[nhip.am[i],nhip.bet[i]]}
/** Mở nhanh, khép chậm; hiện và tan êm. `noi` = null khi im, [am,bet] khi có tiếng. */
export function buocMieng(cu,noi,dt){
  const [a,b]=noi??[0,0],m=cu??{am:0,bet:.5,hien:0},di=(x,y,v)=>x+(y-x)*(1-Math.exp(-v*dt))
  const hien=kep(m.hien+(noi?dt/.10:-dt/.22))
  return{am:di(m.am,a,a>m.am?45:16),bet:di(m.bet,noi?b:m.bet,14),hien}
}
// Toạ độ bản vẽ web (khung 168×165). Miệng nằm trong ô 20×14 này, dưới hai mắt.
export const O_MIENG=[74,88,20,14]
/** Vẽ mặt nạ trắng trên nền đen vào ngữ cảnh 2D cỡ rong×cao. */
export function veMieng(g,{am,bet,hien},rong,cao){
  const [x0,y0,w,h]=O_MIENG,y=94.6
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,rong,cao)
  if(hien<=0)return
  g.setTransform(rong/w,0,0,cao/h,-x0*rong/w,-y0*cao/h)
  g.globalAlpha=hien;g.fillStyle=g.strokeStyle='#fff';g.lineCap='round';g.lineWidth=3
  g.beginPath()
  if(am<.14){g.moveTo(80.2,y-.9);g.quadraticCurveTo(84,y+2.4,87.8,y-.9);g.stroke();return}
  if(bet>.45){
    const r=3.7+1.5*bet,s=2.2+4.6*am
    g.moveTo(84-r,y-1.6);g.quadraticCurveTo(84,y-.9,84+r,y-1.6);g.bezierCurveTo(84+r,y-1.6+s*1.15,84-r,y-1.6+s*1.15,84-r,y-1.6)
  }else g.ellipse(84,y+.4,2.7+.9*am,1.8+2.9*am,0,0,7)
  g.fill()
}
/** T = three. Trả về {vao(shader), dat(trangThai)}: `vao` gọi trong onBeforeCompile của vật liệu mặt. */
export function taoMieng(T){
  const R=160,C=112,cv=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(R,C):Object.assign(document.createElement('canvas'),{width:R,height:C})
  const g=cv.getContext('2d'),anh=new T.CanvasTexture(cv);anh.flipY=false
  const u={cmMieng:{value:anh},cmMiengHien:{value:0}};let truoc=''
  veMieng(g,{am:0,bet:0,hien:0},R,C)
  return{
    vao(shader){
      Object.assign(shader.uniforms,u)
      const [x,y,w,h]=O_MIENG
      shader.fragmentShader='uniform sampler2D cmMieng;uniform float cmMiengHien;\n'+shader.fragmentShader.replace('#include <alphamap_fragment>',`
        if(cmMiengHien>0.){
          vec2 oM=(vMapUv*vec2(107.2,52.)+vec2(${30.4-x},${50.5-y}))/vec2(${w}.,${h}.);
          if(all(greaterThan(oM,vec2(0.)))&&all(lessThan(oM,vec2(1.))))diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.212,.651,.521),texture2D(cmMieng,oM).r);
        }
        #include <alphamap_fragment>`)
    },
    dat(m){
      const s=m?{am:Math.round(m.am*24)/24,bet:Math.round(m.bet*10)/10,hien:Math.round(m.hien*10)/10}:{am:0,bet:0,hien:0},khoa=`${s.am},${s.bet},${s.hien}`
      u.cmMiengHien.value=s.hien
      if(khoa===truoc)return
      truoc=khoa;veMieng(g,s,R,C);anh.needsUpdate=true
    }
  }
}
