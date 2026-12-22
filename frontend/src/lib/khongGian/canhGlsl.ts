/**
 * Mã vẽ (GLSL, WebGL2) của sáu cảnh Không gian: trời theo giờ, mây, biển, mưa trên kính, lửa… Bản vẽ đã được duyệt 22/12/2026.
 * Chỉ `canhSong.ts` dùng. Thêm cảnh: thêm một hàm `vec4 canh(vec2 p, vec2 s)` vào CANH rồi khai ảnh ở canhSong.ts.
 */
export const GLSL_CHUNG = `#version 300 es
precision highp float; precision highp int;
uniform vec2 R, M; uniform float T, gio, mua, tuyet, suong, dem, den, nhip, tieu, doc;
uniform vec3 zen, hor, nang, amb; uniform vec2 sun; uniform float trang, sunCao;
uniform sampler2D pT, pD, pM, a0, a1, a2, a3, m0, m1;
out vec4 ra;
#define L(c) pow(c, vec3(2.2))
float S(float a,float b,float x){ float d=b-a; d=abs(d)<1e-5?1e-5:d; float t=clamp((x-a)/d,0.,1.); return t*t*(3.-2.*t); }
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 h22(vec2 p){ return vec2(h2(p),h2(p+37.7)); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n2(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=.5; } return s; }
// trời: q.y từ 0 (đỉnh) tới 1 (chân trời); as = tỉ lệ ngang/dọc
vec3 troi(vec2 q, float as, float lod){
  float y=clamp(q.y,0.,1.); vec3 c=mix(zen,hor,pow(y,1.9));
  vec2 d=vec2((q.x-sun.x)*as,q.y-sun.y); float r=length(d);
  c+=nang*.16*exp(-r*3.2)*(1.-dem*.4)+hor*.25*exp(-abs(q.y-1.)*7.)*(1.-dem);
  c+=nang*(1.-mua)*(dem>.5? (S(.034,.030,r)*(5.+1.5*n2(d*60.))+.7*exp(-r*22.)) : (S(.034,.028,r)*5.+1.6*exp(-r*15.)));
  if(dem>.05){ vec2 g=q*vec2(as,1.)*46.; vec2 i=floor(g); vec2 o=h22(i); float b=pow(h2(i+9.),14.); float s=S(.10,.0,length(fract(g)-.15-.7*o)); c+=dem*(1.-mua)*(1.-S(.6,1.,y)*.9)*s*b*vec3(.9,.95,1.2)*(1.6+.9*sin(T*(1.+3.*o.x)+o.y*40.)); 
    g=q*vec2(as,1.)*120.; i=floor(g); o=h22(i); c+=dem*(1.-mua)*S(.22,0.,length(fract(g)-.2-.6*o))*pow(h2(i+3.),9.)*.45*(1.-y); }
  return c; }
vec3 mayMau(vec4 m, float k){ vec3 s=nang*(.52+.10*k)*m.r+(amb*1.05+hor*.12)*m.g*.86; return mix(s,vec3(dot(s,vec3(.33)))*vec3(.9,.95,1.05),mua*.8); }
void may(inout vec3 c, vec2 q, float as, float lod){
  // tầng cao, trôi chậm
  vec2 u=vec2(q.x*as*.27+T*.0016+gio*.05,q.y*.86+.03); vec3 t=texture(m1,vec2(u.x,clamp(u.y,.02,.98)),lod).rgb; float a=t.b*(1.-S(.75,.95,q.y));
  c=mix(c,mix(mayMau(vec4(t,1),1.),hor,.12+.2*q.y),a*(1.-mua*.6));
  // mây tích sát chân trời
  u=vec2(q.x*as*.27+T*.0030+gio*.031,(q.y-.30)/.66); if(u.y>0.&&u.y<1.){ t=texture(m0,vec2(u.x,clamp(u.y,.005,.985)),lod).rgb; a=t.b*S(1.,.93,u.y); c=mix(c,mix(mayMau(vec4(t,1),1.),hor*.95,.10+.38*u.y*u.y),a); }
  if(mua>.01||suong>.01){ float f=fb(vec2(q.x*as*1.5+T*.015,q.y*3.)-vec2(0,T*.004)); vec3 g=mix(hor,zen,.35); g=vec3(dot(g,vec3(.3,.5,.2)))*vec3(.90,.98,1.10); g=g*(.34+.95*f)+dem*den*vec3(.085,.052,.034)*q.y*q.y*(.5+f); c=mix(c,g,max(mua*.86,suong*.55)); } }
void bong(inout vec3 c, vec2 q, float as){ // chim bay ban ngày
  if(dem>.5||mua>.5) return; for(int i=0;i<5;i++){ float f=float(i); vec2 p=vec2(fract(T*.008+h1(f)*.35+.1)*1.3-.15,.34+.05*h1(f+3.)+.02*sin(T*.3+f)); vec2 d=(q-p)*vec2(as,1.)*130.; float w=sin(T*5.+f*2.)*.8; float y=d.y+abs(d.x)*w*.6-abs(d.x)*.15; c=mix(c,zen*.25,.75*S(.32,.1,abs(y))*S(1.7,1.2,abs(d.x))); } }
vec3 mo(vec3 c, vec3 xa, float k){ return mix(c,xa,1.-exp(-k)); }
// núi: u.x 0..1 lặp gương, u.y 0..1 trong ảnh
void nui(inout vec3 c, vec2 u, vec3 xa, float day, float tuyetK, float lod){
  if(u.y<0.||u.y>.875) return; float x=abs(fract(u.x*.5)*2.-1.); vec2 v=vec2(x,u.y); vec3 A=L(texture(a0,v,lod).rgb),B=texture(a1,v,lod).rgb; float m=texture(a2,v,lod).r; if(m<.01) return;
  A=mix(A,vec3(.80,.86,.95)*(.65+.35*B.b),tuyetK*S(.25,.75,B.b)); vec3 l=A*(amb*1.25+hor*.18+nang*B.r*1.35*(1.-mua*.8)); c=mix(c,mo(l,xa,B.g*day),m); }
vec3 bien(vec2 q, float as, float chan, float chay, vec3 xa){ // q.y > chan
  float d=(q.y-chan); float z=1./(d*3.2+.012); vec2 w=vec2((q.x-.5)*as*z*1.1+chay,z*1.4); float hz=S(0.,.10,d);
  float n=fb(w*vec2(2.2,3.4)+vec2(T*.12,T*.32)), n1=fb(w*vec2(5.6,8.)-vec2(T*.2,-T*.5)); float s=(n-.5)*.7+(n1-.5)*.5*hz;
  float y=clamp(1.-d*2.2+s*.55,0.,1.); vec3 r=mix(zen,hor,pow(y,2.2)); vec3 sau=mix(vec3(.012,.075,.105),vec3(.02,.13,.15),S(.35,.75,n))*(amb*1.4+nang*.3);
  float fr=mix(.30,.92,exp(-d*7.)); vec3 c=mix(sau,r,fr*(.72+.5*s)); 
  float gx=abs(q.x+s*.05-sun.x)*as; float k=exp(-gx*gx*mix(60.,9.,S(0.,.35,d))); float l=pow(max(0.,n1*1.18-.12+n*.25),7.)*9.; c+=nang*k*l*(1.-mua)*(dem>.5?1.3:1.15)*S(-.02,.03,d+.02);
  c+=vec3(.8,.9,1.)*(amb+nang*.4)*S(.74,.86,n1+n*.18)*hz*.35; return mix(c,xa,exp(-d*26.)*.75); }
float hat(vec2 q, float as, float ti, float v, float ng){ vec2 u=vec2((q.x*as+q.y*ng)*ti,q.y*ti*.055+T*v); vec2 i=floor(vec2(u.x,0)); u.y+=h1(i.x)*17.; float j=floor(u.y); float r=h2(vec2(i.x,j)); vec2 f=vec2(fract(u.x)-.5,fract(u.y)); return step(.45,r)*S(.13,.0,abs(f.x+(r-.5)*.5))*S(0.,.25,f.y)*S(.5+.4*r,.25,f.y); }
void muaRoi(inout vec3 c, vec2 q, float as, vec3 sang){ if(mua<.01) return; float a=hat(q,as,34.,1.9,.05)*.55+hat(q+.31,as,62.,1.5,.06)*.4+hat(q+.7,as,105.,1.2,.07)*.3; c+=sang*a*mua*.30; }
void tuyetRoi(inout vec3 c, vec2 q, float as, vec3 sang, int lop){ if(tuyet<.01) return; for(int i=0;i<lop;i++){ float f=float(i),ti=mix(7.,34.,f/float(lop)); vec2 u=vec2(q.x*as,q.y)*ti; u.y-=T*(1.5+f*.12)*(.55+.03*ti); u.x+=sin(T*.35+f*2.1+q.y*3.)*.8+f*5.3; vec2 g=floor(u),o=h22(g+f*17.); vec2 d=fract(u)-.2-.6*o; float r=.055+.085*o.x; c=mix(c,sang,S(r,r*.25,length(d))*tuyet*(.35+.5*o.y)*step(.35,h2(g+5.))); } }
// giọt nước trên kính: xy = lệch, z = vùng trong
vec3 giot(vec2 q, float as){ vec2 o=vec2(0); float tr=0.; vec2 b=vec2(q.x*as,q.y);
  { vec2 u=b*26.; vec2 i=floor(u); vec2 r=h22(i); vec2 d=fract(u)-.2-.6*r; float ph=fract(T*.045*(.5+r.x)+r.y); float s=.10+.22*h2(i+7.); s*=S(0.,.08,ph)*S(1.,.55,ph)*step(.35,h2(i+3.)); float m=s>.01?S(s,s*.35,length(d*vec2(1.1,.95))):0.; o+=d*m*1.; tr=max(tr,m); }
  { vec2 u=b*62.; vec2 i=floor(u); vec2 r=h22(i+90.); vec2 d=fract(u)-.25-.5*r; float ph=fract(T*.07*(.4+r.x)+r.y); float m=S(.27,.08,length(d)/(.3+1.*h2(i)))*S(0.,.1,ph)*S(1.,.5,ph)*step(.5,r.y); o+=d*m*.6; tr=max(tr,m*.8); }
  for(int k=0;k<2;k++){ float K=float(k); vec2 u=b*vec2(7.+3.*K,1.15+.5*K)+K*3.7; float cot=floor(u.x); u.y-=h1(cot+K*9.)*7.+T*(.035+.03*h1(cot)); vec2 i=vec2(cot,floor(u.y)); float r=h2(i+K*31.); if(r<.42) continue; float t=fract(T*(.10+.05*r)+r*9.); float y=t<.6? t*.35 : .21+(t-.6)*1.75; y=.05+.9*y/.91; vec2 f=vec2(fract(u.x)-.5,fract(u.y)); float lx=(r-.5)*.5+.09*sin(b.y*31.+r*30.)*S(1.,.2,abs(f.x)*2.); float asp=(7.+3.*K)/(1.15+.5*K);
    vec2 d=vec2(f.x-lx,(f.y-y)*asp); float s=.15+.07*r; float m=S(s,s*.4,length(d*vec2(1.,.72+.2*sign(d.y)))); float v=S(.10,.04,abs(f.x-lx))*step(f.y,y)*S(0.,.25,f.y+.12); float g=fract(b.y*52.); float hg=S(.07,.02,length(vec2(f.x-lx,(g-.5)*.16)))*step(f.y,y-.03)*S(y-.55,y,f.y); o+=d*m*1.7+vec2((f.x-lx)*.7,0.)*hg; tr=max(tr,max(m,v*S(y-.9,y,f.y)*.85)); }
  return vec3(o,tr); }
vec3 lua(vec2 p, float cao_){ // p: x -1..1, y 0 (đáy)..1
  float y=p.y/cao_; float x=p.x; float n=fb(vec2(x*2.6,y*1.7-T*1.35))*.62+fb(vec2(x*6.+3.,y*3.4-T*2.3))*.38; float w=(1.-pow(abs(x),1.7)); float f=w*(1.25-y*1.12)+(n-.52)*(1.05+y*1.1)-.42; float a=S(.0,.55,f)*S(-.02,.07,y); vec3 c=mix(vec3(1.,.13,.012),vec3(1.,.52,.09),S(.05,.5,f)); c=mix(c,vec3(1.,.86,.48),S(.45,.95,f)); return c*a*3.1; }
vec3 tone(vec3 x){ x*=1.02; return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2)); }
vec3 xong(vec3 c, vec2 s){ c=tone(c); float v=length((s-.5)*vec2(1.05,.9)); c*=1.-.42*S(.42,.95,v); c+=(h2(s*R+fract(T)*61.)-.5)*.014; return c; }
vec3 xaMau(){ vec3 x=mix(hor,zen,.18); return mix(x,vec3(dot(x,vec3(.33)))*vec3(.9,.97,1.06),mua*.7); }
`;
export const CANH = {
phong: `vec3 ngoai(vec2 q, float lod){ float as=16./9.; vec2 s=vec2(q.x,q.y/.52); vec3 c=troi(s,as/.52,lod); may(c,s,as/.52,lod); if(lod<1.) bong(c,s,as/.52); vec3 xa=xaMau();
  vec2 u=vec2((q.x-.5)/1.08+.5,(q.y-.262)/.75); if(u.y>0.){ u=clamp(u,.002,.998); float m=texture(a3,u,lod).g,k=texture(a3,u,lod).r; vec3 A=L(texture(a0,u,lod).rgb),B=L(texture(a1,u,lod).rgb),D=L(texture(a2,u,lod).rgb); float tat=S(.0,.4,h2(floor(u*vec2(64.,30.)))+.25*sin(T*.05+u.x*30.)+.5); tat=mix(1.,tat,S(.2,.5,D.r));
    A=mix(A,vec3(dot(A,vec3(.33)))*1.2+.22*tuyet,tuyet*.55); vec3 l=A*(amb*1.05+hor*.25)+B*nang*.62*(1.-mua*.9)*(1.-dem*.6)+D*vec3(1.35,.95,.52)*den*1.5*tat; c=mix(c,mix(l,xa,(1.-exp(-k*(1.7+mua*2.2+suong*4.)))*.93),m); c+=D*vec3(1.5,.92,.42)*den*m*tat*(.9+2.4*dem)*(1.-.45*(1.-exp(-k*3.))); }
  if(lod<2.) { muaRoi(c,q,as,hor*.7+amb*.5+.05); tuyetRoi(c,q,as,amb*1.4+hor*.45+.03,7); } return c; }
vec4 canh(vec2 p, vec2 s){ vec2 g=p; float me=S(.115,.03,length((p-vec2(.478,.60))*vec2(1.2,.75))); g.y+=me*(p.y-.74)*.010*sin(T*1.1); g.x+=me*S(.66,.5,p.y)*.0035*S(.75,.95,sin(T*.23))*sin(T*1.7); float cl=S(.10,.02,length((p-vec2(.862,.62))*vec2(1.,.8)))+S(.07,.02,length((p-vec2(.70,.665))*vec2(1.,.8))); g.x+=cl*.0022*sin(T*.9+p.y*22.)*S(.72,.60,p.y);
  vec3 A=L(texture(pT,g).rgb),B=L(texture(pD,g).rgb); float m=texture(pM,g).r; vec2 q=p+M*vec2(.012,.006); vec3 c=vec3(0);
  if(m<.995){ if(mua>.05){ vec3 d=giot(p*1.0,16./9.); float mo_=mix(2.9,.0,S(.1,.7,d.z)); c=ngoai(q-d.xy*.10,mo_*mua); c=mix(c,c*.92+(amb*.16+hor*.06),mua*(1.-S(.1,.6,d.z))*.35); c*=1.+d.y*.55*d.z; } else c=ngoai(q,0.); }
  vec3 tr=mix(amb*1.15,hor*.75,.38)+nang*.12*(1.-mua); vec3 dl=vec3(1.45,.80,.36)*den*(1.+.05*nhip); vec3 k=A*tr*1.25+B*dl*1.05; k+=dl*.22*exp(-length((p-vec2(.222,.635))*vec2(1.78,1.))*16.)*1.; 
  vec2 st=(p-vec2(.628,.905))*vec2(1.78,1.); float hy=-st.y; if(hy>0.&&hy<.16){ float x=st.x+.010*sin(hy*42.-T*1.3)*hy*9.; k+=(tr*.5+dl*.25)*S(.018+.05*hy,.0,abs(x))*fb(vec2(st.x*32.,hy*22.-T*.9))*S(0.,.03,hy)*S(.16,.04,hy)*.55; }
  return vec4(mix(c,k,m),1); }`,
tau: `vec3 ngoai(vec2 q){ float as=16./9.; float ch=.455; vec2 s=vec2(q.x,q.y/ch); float ch2=T*.034; vec3 c; vec3 xa=xaMau();
  if(q.y<ch+.002){ c=troi(s,as/ch,0.); may(c,s+vec2(T*.0016,0),as/ch,0.); nui(c,vec2(q.x*.92+.2+T*.0042,(q.y-(ch+.012-.30))/.345),xa,3.+mua*5.,tuyet,0.); }
  else { c=bien(q,as,ch,T*.55,xa); float d=q.y-ch; if(dem>.3){ for(int i=0;i<7;i++){ float f=float(i); vec2 b=vec2(fract(h1(f)*1.3-T*.0045*(1.+f*.2))*1.2-.1,ch+.012+.018*h1(f+8.)); vec2 e=(q-b)*vec2(as,1.); c+=vec3(1.5,.95,.4)*dem*(exp(-length(e)*420.)*3.+exp(-abs(e.x)*210.)*S(0.,.01,e.y)*exp(-e.y*26.)*.55*(.5+n2(q*vec2(30.,300.)+T))); } } else { for(int i=0;i<3;i++){ float f=float(i); vec2 b=vec2(fract(h1(f+2.)-T*.006*(1.+f*.3))*1.2-.1,ch+.016+.014*f); vec2 e=(q-b)*vec2(as,1.)*(52.-9.*f); float th=S(.10,.0,abs(e.y)-.02+abs(e.x)*.03)*S(.75,.6,abs(e.x)); float bu=step(abs(e.x+.05+e.y*.12),-e.y*0.+max(0.,(1.05+e.y)*.34))*step(-1.,e.y)*step(e.y,-.1); c=mix(c,vec3(.75,.62,.5)*(amb+nang*.45),bu*.9); c=mix(c,zen*.25+.02,th*.9); } } }
  // bờ cỏ, bụi cây và cột điện lướt qua
  for(int i=0;i<3;i++){ float f=float(i),v=.22+.36*f; float x=q.x*as*(1.+f*.2)+T*v*1.0+f*7.; float hh=.665+.05*f-.055*n2(vec2(x*1.3,f))-.030*n2(vec2(x*6.,f+3.))-.014*n2(vec2(x*26.,f+5.))*(1.-.4*f); float a=S(-.004-.004*f,.006+.004*f,q.y-hh); if(a>0.){ float n=n2(vec2(x*(9.-2.*f),q.y*34.)); vec3 g=mix(vec3(.022,.050,.016),vec3(.12,.155,.040),n*n*S(.07,0.,q.y-hh)); g=mix(g,vec3(.7,.76,.85),tuyet*.8); c=mix(c,mix(g*(amb*1.1+nang*.55*(1.-mua*.8)+hor*.12),xa,.10-.04*f),a); } }
  { float v=.95; float x=(q.x*as+T*v)/2.6; float k=floor(x); float fx=(fract(x)-.5)*2.6; float cot=S(.0095,.006,abs(fx))*step(.16,q.y); float xa_=S(.085,.08,abs(fx))*S(.0055,.003,abs(q.y-.205)); float day=0.; for(int i=0;i<3;i++){ float w=.200+.018*float(i)+.075*(1.-pow(abs(fract(x)*2.-1.),2.)); day=max(day,S(.0026,.0008,abs(q.y-w))); } c=mix(c,(amb*.25+.01),max(max(cot,xa_)*.94,day*.55)*S(.80,.7,q.y)); }
  muaRoi(c,vec2(q.x+q.y*.42,q.y),as,hor*.6+amb*.5+.04); tuyetRoi(c,vec2(q.x+T*.05,q.y),as,amb*1.4+hor*.45,6); if(suong>.01) c=mix(c,xa,suong*.35); return c; }
vec4 canh(vec2 p, vec2 s){ float r=sin(T*4.49)*.5+sin(T*8.98+1.)*.3; vec2 g=p+vec2(0.,.0009*r); vec3 A=L(texture(pT,g).rgb),B=L(texture(pD,g).rgb); float m=texture(pM,g).r; vec2 q=p+M*vec2(.014,.007)+vec2(0.,.0022*r); vec3 c=vec3(0);
  if(m<.995){ if(mua>.05){ vec3 d=giot(vec2(p.x-p.y*.35,p.y),16./9.); c=ngoai(q-d.xy*.11); c*=1.+d.y*.7*d.z; c=mix(c,c*.82+amb*.22+hor*.07,mua*.4*(1.-d.z)); } else c=ngoai(q); c+=L(texture(pD,vec2(1.-p.x,1.06-p.y*.9),3.).rgb)*vec3(1.4,.85,.42)*den*.055; }
  vec3 tr=mix(amb*1.2,hor*.8,.42)+nang*.16*(1.-mua); float qu=1.-.10*S(.35,.5,abs(fract(p.x*.55+T*.36)-.5))*(1.-dem); vec3 k=A*tr*1.25*qu+B*vec3(1.35,.83,.42)*den*.78; return vec4(mix(c,k,m),1); }`,
nha: `vec3 ngoai(vec2 q){ float as=16./9.; float ch=.565; vec2 s=vec2(q.x*1.3,q.y/ch); vec3 c=troi(s,as/ch,0.); may(c,s,as/ch,0.); vec3 xa=xaMau(); nui(c,vec2(q.x*.62+.42,(q.y+.045)/.70),xa,2.6+mua*3.+suong*4.,max(tuyet,.92),0.); tuyetRoi(c,q*1.4,as,amb*1.5+hor*.5+.03,8); muaRoi(c,q,as,hor*.6+amb*.5); return c; }
vec4 canh(vec2 p, vec2 s){ vec3 A=L(texture(pT,p).rgb),B=L(texture(pD,p).rgb); float m=texture(pM,p).r; vec3 c=vec3(0); if(m<.995){ c=ngoai(p+M*vec2(.014,.007)); float su=S(.10,.0,min(min(abs(p.x-.062),abs(p.x-.553)),min(abs(p.y-.555),1.))); c=mix(c,amb*1.5+hor*.4+.02,tuyet*.55*pow(su,2.)*fb(p*vec2(60.,34.))); }
  float fl=.80+.20*fb(vec2(T*2.7,3.))*1.6+.06*nhip; vec3 tr=mix(amb*1.2,hor*.7,.38)+nang*.12*(1.-mua); vec3 k=A*tr*1.3; float go=S(.52,.72,p.x)+S(.62,.95,p.y)*.35; vec3 dl=vec3(1.45,.66,.22)*den; k+=B*dl*mix(1.,fl,clamp(go,0.,1.))*.95; 
  vec2 f=(p-vec2(.846,.925))/vec2(.098,-.31); if(abs(f.x)<1.05&&f.y>-.05&&f.y<1.3) { k+=lua(vec2(f.x*1.12,f.y+.02),.92+.12*sin(T*.7))*den; for(int i=0;i<9;i++){ float j=float(i),t=fract(T*(.22+.1*h1(j))+h1(j*3.)); vec2 e=f-vec2((h1(j+floor(T*(.22+.1*h1(j))+h1(j*3.)))-.5)*1.1+.16*sin(t*9.+j),t*1.25); k+=vec3(3.,1.2,.25)*exp(-length(e*vec2(.098*1.78,.31))*520.)*(1.-t)*den; } }
  for(int i=0;i<3;i++){ vec2 b=vec2(i==0?.7365:i==1?.7170:.7605,i==0?.419:i==1?.455:.440); b=i==0?vec2(.736,.427):i==1?vec2(.716,.468):vec2(.7615,.455); vec2 e=(p-b)*vec2(1.78,1.); float w=.0018*sin(T*5.+float(i)*2.); e.x-=w*S(0.,-.03,e.y); float a=S(1.,.2,length(vec2(e.x*260.,(e.y+.010)*82.))); k+=vec3(2.6,1.35,.42)*a*den+vec3(1.2,.55,.18)*.10*exp(-length(e)*34.)*den*fl; }
  return vec4(mix(c,k,m),1); }`,
ho: `vec3 tren(vec2 q, float lod){ float as=16./9.; float ch=.60; vec2 s=vec2(q.x,q.y/ch); vec3 c=troi(s,as/ch,lod); 
  if(dem>.02&&mua<.6){ float a=0.; vec3 o=vec3(0); for(int i=0;i<3;i++){ float f=float(i); float x=q.x*1.7+f*.31+.18*sin(q.x*3.+T*.05+f); float b=.30-.07*f+.075*sin(x*3.1+T*.07)+.05*n2(vec2(x*3.+T*.05,f)); float d=(b-q.y); float r=.45+.55*n2(vec2(x*26.+T*.25,f*7.)); float v=S(-.012,.012,d)*exp(-d*(7.+2.*f))*r; o+=mix(vec3(.10,1.,.52),vec3(.34,.30,1.),clamp(d*5.,0.,1.))*v; } c+=o*dem*(1.-mua)*.62*S(.02,.35,q.x+.2); }
  may(c,vec2(s.x,s.y),as/ch,lod); if(lod<1.) bong(c,s,as/ch); nui(c,vec2(q.x*.94+.03,(q.y-(ch-.452))/.525),xaMau(),1.25+mua*3.+suong*2.6,tuyet,lod); return c; }
vec4 canh(vec2 p, vec2 s){ float as=16./9.,ch=.605; vec2 q=p+M*vec2(.008,.003); vec3 c; vec3 xa=xaMau();
  if(q.y<ch) c=tren(q,0.); else { float d=q.y-ch; float z=1./(d+.035); float r=(fb(vec2(q.x*as*z*1.3,z*2.2+T*.22))-.5)*.030*S(0.,.25,d)+(n2(vec2(q.x*70.*z*.2,z*9.+T*.8))-.5)*.010*S(0.,.12,d); float ry=ch-d*.98; if(mua>.01){ vec2 u=vec2(q.x*as,d*2.6)*13.; vec2 i=floor(u); float t=fract(T*1.1+h2(i)); float l=length((fract(u)-.5)*vec2(1.,1.4)); r+=mua*.016*sin((l-t*.5)*60.)*S(.06,.0,abs(l-t*.5))*(1.-t); } c=tren(vec2(q.x+r*.6,ry+r*1.6),1.2+d*5.); c*=mix(.86,.50,S(0.,.4,d)); c+=vec3(.010,.030,.034)*(amb*2.+nang*.3)*S(.0,.4,d)*3.; c=mix(c,xa,S(.03,.0,d)*.28);
    float gx=abs(q.x+r*3.-sun.x)*as; c+=nang*exp(-gx*gx*46.)*pow(n2(vec2(q.x*as*z*6.,z*16.+T*1.2)),6.)*1.5*(1.-mua)*S(.0,.05,d); }
  float ms=fb(vec2(q.x*3.2+T*.02,q.y*13.))*S(.10,.0,abs(q.y-ch+.004)); c=mix(c,mix(xa,amb*1.3,.3),ms*(.42+.5*suong+.25*S(4.,7.,gio)*S(9.,6.5,gio)));
  if(dem>.1&&mua<.5){ for(int i=0;i<16;i++){ float f=float(i); float t=fract(T*.010*(.6+.6*h1(f))+h1(f+4.)); float si=.45+.9*h1(f+9.); vec2 b=vec2(.12+.80*h1(f+2.)+.03*sin(T*.12+f),ch+.02-t*.55*si); float a=S(0.,.06,t)*S(1.,.7,t)*dem; for(int k=0;k<2;k++){ vec2 e=(q-(k==0?b:vec2(b.x+.0011*sin(T*1.5+q.y*150.),2.*ch-b.y+.01)))*vec2(as,1.)/(.0125*si); if(k==1) e.y=-e.y*.8; float th=S(1.08,.9,max(abs(e.x)*(1.25+.22*e.y),abs(e.y)*.82)); float w=k==0?1.:.34; c=mix(c,mix(vec3(1.9,.62,.12),vec3(2.6,1.5,.55),S(-1.,1.1,e.y))*(.75+.25*sin(T*3.+f*5.)),th*a*w); c+=vec3(1.2,.48,.12)*exp(-length(e)*.85)*.20*a*w; } } }
  muaRoi(c,q,as,hor*.6+amb*.5+.04); tuyetRoi(c,q,as,amb*1.5+hor*.5+.03,8); return vec4(c,1); }`,
san: `vec4 canh(vec2 p, vec2 s){ float as=16./9.; vec2 q=p+M*vec2(.008,.003); vec2 v=vec2(q.x,q.y/.56); vec3 c=troi(v,as/.56,0.); may(c,v,as/.56,0.); bong(c,v,as/.56); vec3 xa=xaMau();
  vec2 u=vec2((q.x-.5)/1.02+.5,(q.y-.315)/.70); if(u.y>0.){ u=clamp(u,.002,.998); vec4 X=texture(a3,u); float m=X.g,k=X.r; vec3 A=L(texture(a0,u).rgb),B=L(texture(a1,u).rgb),D=L(texture(a2,u).rgb); float tat=.55+.45*S(-.3,.3,sin(T*.06+h2(floor(u*vec2(70.,34.)))*40.)); tat=mix(1.,tat,S(.2,.5,D.r)); A=mix(A,vec3(dot(A,vec3(.33)))*1.2+.25*tuyet,tuyet*.6); vec3 l=A*(amb*1.05+hor*.25)*(1.-.25*mua)+B*nang*.66*(1.-mua*.92)*(1.-dem*.6)+D*vec3(1.35,.93,.5)*den*1.55*tat; l+=mua*pow(max(0.,A.g),1.5)*hor*.12; c=mix(c,mix(l,xa,(1.-exp(-k*(1.6+mua*2.4+suong*5.)))*.94),m); vec3 G=L(texture(a2,u,4.).rgb); c+=D*vec3(1.5,.92,.42)*den*m*tat*(.7+2.4*dem)*(1.-.4*(1.-exp(-k*3.)))+G*vec3(1.5,.85,.35)*den*(.5+1.6*dem)*m; }
  for(int i=0;i<2;i++){ float f=float(i); vec2 b=vec2(.30+.42*f+.018*sin(T*.4+f*2.),.20+.10*f+.012*sin(T*.62+f)); if(dem<.5&&mua<.3){ vec2 e=(q-b)*vec2(as,1.)*30.; float a=.5+.25*sin(T*.7+f*3.); e=mat2(cos(a),-sin(a),sin(a),cos(a))*e; float w=S(.03,-.03,abs(e.x)*1.25+abs(e.y)-.8); vec3 k=f<.5?mix(vec3(.85,.16,.07),vec3(.95,.62,.12),step(0.,e.x*e.y)):mix(vec3(.08,.35,.32),vec3(.9,.8,.5),step(0.,e.x*e.y)); c=mix(c,k*(amb+nang*.6),w); float du=S(.05,.0,abs(e.x+.16*sin(e.y*3.+T*3.)))*step(.8,e.y)*S(3.2,2.6,e.y); c=mix(c,k*(amb+nang*.4),du*.8); vec2 g=(q-b)*vec2(as,1.); float dy=S(.0012,.0,abs(g.x-(g.y*g.y*.55)*(f<.5?-1.:1.)-g.y*.12))*step(0.,g.y); c=mix(c,zen*.4,dy*.35*S(.42,.2,g.y)); } }
  muaRoi(c,q,as,hor*.7+amb*.5+.05); tuyetRoi(c,q,as,amb*1.4+hor*.45+.03,8); return vec4(c,1); }`,
bien: `vec4 canh(vec2 p, vec2 s){ float as=16./9.,ch=.50; vec2 q=p+M*vec2(.008,.003); vec2 v=vec2(q.x,q.y/ch); vec3 xa=xaMau(); vec3 c; if(q.y<ch){ c=troi(v,as/ch,0.); may(c,v,as/ch,0.); bong(c,v,as/ch); nui(c,vec2(q.x*.7+.95,(q.y-(ch+.004-.205))/.235),xa,7.,tuyet,0.); } else c=bien(q,as,ch,0.,xa);
  float t=T*.42; float w=.80+.028*sin(q.x*3.1+1.)+.020*sin(q.x*7.+t*.6)+.045*sin(t)+.010*n2(vec2(q.x*30.,T*.5)); float am=.80+.028*sin(q.x*3.1+1.)+.020*sin(q.x*7.)+.052; float cat=S(w-.002,w+.004,q.y); if(q.y>.70){ vec2 g=vec2((q.x-.5)*as/(q.y-.30),1./(q.y-.30)); float n=n2(g*420.)*.5+n2(g*130.)*.3+fb(g*22.)*.5; vec3 k=mix(vec3(.42,.31,.20),vec3(.66,.53,.37),n); float uot=S(am+.05,am-.01,q.y); k=mix(k,k*.46,uot); vec3 l=k*(amb*1.15+nang*.55*(1.-mua*.8)+hor*.12); l=mix(l,mix(hor,zen,.4)*.8,uot*.30*S(.2,.8,n2(g*7.))); c=mix(c,l,cat); float bo=S(.030,.0,abs(q.y-w+.010))*S(.30,.62,fb(vec2(q.x*26.,q.y*70.-T*.35))+.18); float b2=S(.012,.0,abs(q.y-w+.058+.02*sin(q.x*5.+t)))*S(.45,.7,fb(vec2(q.x*20.,q.y*60.+T*.3))+.1); c=mix(c,vec3(.92,.97,1.)*(amb*1.35+nang*.5+hor*.1),clamp(bo+b2*.7,0.,1.)); }
  muaRoi(c,q,as,hor*.7+amb*.5+.05); tuyetRoi(c,q,as,amb*1.4+hor*.45+.03,8); if(suong>.01) c=mix(c,xa,suong*.5*S(.35,.0,abs(q.y-ch))); return vec4(c,1); }`,
} as const;
export const DUOI = `
void main(){ vec2 s=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R; s.y=s.y/doc; float a=R.x/(R.y*doc),b=16./9.; vec2 p=s; if(a>b) p.y=(s.y-tieu2())*b/a+tieu2(); else { float n=a/b*.5; p.x=(s.x-.5)*a/b+clamp(tieu,n,1.-n); } p.y=min(p.y,1.); vec3 c=s.y<1.25?canh(p,s).rgb:vec3(0); if(doc<1.) c*=S(1.12,.90,s.y); ra=vec4(xong(c,vec2(s.x,s.y*doc)),1.); }`;
