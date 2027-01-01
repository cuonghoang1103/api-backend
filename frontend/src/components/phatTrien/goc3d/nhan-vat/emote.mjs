// Bộ 30 emote dùng chung cho CuongMini và các bạn.
// Tệp này không phụ thuộc DOM hay WebGL: chỉ sinh "dáng" theo thời gian, rồi đặt dáng lên khung xương.
// Mọi kích thước (đầu, thân, bàn tay) đo từ mẫu lúc chạy, nên thay GLB cùng tên xương là dùng được.
//
// Dáng (mọi kênh bằng 0 là dáng nghỉ):
//   mat   tên nét mặt (Mat_…)          nguc  hiệu ứng màn hình ngực (khoá của HIEU_UNG)
//   y, x  nhảy lên, lắc ngang (theo chiều cao)   ha  nhún xuống lấy đà 0..1
//   xoay, nghieng, cui  xoay, nghiêng, ngả cả thân (radian)     co  phóng đều ba trục
//   dau   {xoay, cui, nghieng} cho riêng xương đầu
//   tay   [trái màn hình, phải màn hình], mỗi tay {h:[ra ngoài, lên, ra trước], w:0..1,
//           duoi: 0 gập khuỷu … 1 duỗi thẳng (bỏ trống = khuỷu như dáng nghỉ), co: lắc cổ tay (radian), sat: 0..1 cho tay tì sát đầu}
//   chan  [trái, phải] nhấc chân 0..1
//   tai   -1 cụp … 1 vểnh (tai Hunto, lá Lysi, ăng-ten Kodo)    lac  lắc ngang -1..1    quay  thêm vòng chong chóng
//   nhin  [x, y] hướng mắt (x dương: phải màn hình, y dương: lên)        hat  hạt vẽ quanh đầu (neo:'tay' = neo giữa hai bàn tay)        dao  {k:'sach'|'phim' (laptop), hien, go, lat}
const S=Math.sin,C=Math.cos,PI=Math.PI,TAU=PI*2
export const kep=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
export const em=x=>{x=kep(x);return x*x*(3-2*x)}
/** 0 trước a, 1 sau b, mềm ở giữa. */
const len=(u,a,b)=>em((u-a)/(b-a))
/** Lên trong a..b, giữ, rồi xuống trong c..d. */
const giu=(u,a,b,c,d)=>len(u,a,b)*(1-len(u,c,d))
/** Vọt quá đích một chút rồi về: dùng cho lúc bật ra. */
const nay=x=>{x=kep(x);return 1+2.4*(x-1)**3+1.4*(x-1)**2}
/** Một cú nảy: 0 ở hai đầu, 1 ở giữa, rơi nhanh hơn lên. */
const nhay=(u,a,b)=>{const p=kep((u-a)/(b-a));return 4*p*(1-p)}
const tron=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k)

// Hướng bàn tay tính từ vai: [ra ngoài, lên, ra trước]. Khuỷu chỉ đổi tầm với (gập hay duỗi), không làm tay dài ra.
const H={
  gio:[.62,.74,.26],     // giơ chếch lên
  vayNgoai:[.9,.42,.2],  // vẫy: tay duỗi, ngả ra ngoài
  vayTrong:[.62,.76,.2], // vẫy: tay duỗi, dựng lên, vẫn cách mép đầu
  cao:[.36,.92,.16],     // giơ thẳng lên trời
  ngang:[.97,.12,.2],    // dang ngang
  truoc:[.16,.2,.97],    // đưa ra trước
  go:[.06,-.2,.97],      // gõ phím: tay đưa ra trước, ngang đế laptop
  goXuong:[.06,-.5,.86], // gõ phím: nhấn xuống
  vo:[-.5,.34,.8],       // chụm ra trước ngực để vỗ
  nguc:[-.78,.2,.6],     // áp lên ngực
  bung:[-.74,-.3,.6],    // áp lên bụng
  cam2:[-.5,.74,.46],    // chống cằm: bàn tay lên dưới cằm, hơi vào trong
  ma:[-.12,.86,.5],      // áp lên má
  mieng:[-.56,.66,.5],   // che miệng
  hong:[.62,-.5,-.1],    // chống hông
  buong:[.16,-.98,.1],   // buông thõng
  sau:[.3,-.55,-.78],    // giấu sau lưng
  cam:[.12,-.42,.9]      // cầm vật trước bụng
}
const tay=(h,w=1,them)=>({h,w,...them})
const haiTay=(h,w=1,them)=>[tay(h,w,them),tay(h,w,them)]

// Hạt bay lên rồi tan. Toạ độ x theo nửa bề ngang đầu, y theo nửa chiều cao đầu tính từ tâm đầu (1 là đỉnh đầu).
function bay(k,u,a,b,x0,y0,dx,dy,s=.2,q=0){
  const p=(u-a)/(b-a)
  if(p<=0||p>=1)return null
  return {k,x:x0+dx*em(p)+.05*S(p*TAU*1.5+x0*9),y:y0+dy*(1-(1-p)**2),s:s*(.55+.45*nay(p*3)),mo:Math.min(1,p*6)*kep((1-p)*3.2),q}
}
const dem=ds=>ds.filter(Boolean)

/**
 * Mỗi emote: vi, en, giay, tieng {tep, luc}, lap (giữ trạng thái), dang(u, t) → dáng.
 * u chạy 0..1 theo thời lượng; t là giây. Emote giữ trạng thái chỉ dùng t để lặp mềm.
 * rieng.<mã>(u, t, d) chỉnh thêm cho bạn có cơ thể khác.
 */
export const EMOTE={
  chao:{vi:'Chào',en:'Hello',giay:2,tieng:{tep:'chao',luc:.2},
    dang(u,t){
      const g=giu(u,.06,.22,.8,.97),vay=S(TAU*2.3*(t-.3))*giu(u,.12,.24,.78,.92)
      return {mat:u>.08&&u<.82?'Mat_cuoi_tit':'Mat_vui',nguc:'sao',
        y:.045*nhay(u,.08,.3),ha:.5*giu(u,0,.07,.07,.16)+.3*nhay(u,.28,.4),nghieng:-.04*g,dau:{nghieng:-.05*g},
        tay:[tay(H.ngang,.22*g),tay(tron(H.vayNgoai,H.vayTrong,.5+.5*vay),g,{duoi:1,co:.55*vay})],tai:.8*g,lac:.5*vay,
        hat:dem([bay('lap',u,.2,.6,1.5,.7,.3,.5,.2),bay('lap',u,.36,.8,1.2,1.1,.4,.4,.15)])}
    },
    // Akili ngả mũ chào.
    rieng:{akili:(u,t,d)=>{const m=giu(u,.08,.2,.3,.46);return {mu:{nay:m,cui:-.7*m}}}}},
  vui:{vi:'Vui',en:'Happy',giay:1.7,tieng:{tep:'phanKhich',luc:.15},
    dang(u,t){
      const g=giu(u,.08,.26,.72,.95)
      return {mat:'Mat_vui',nguc:'not',y:.095*nhay(u,.12,.42)+.045*nhay(u,.46,.72),ha:.6*giu(u,0,.08,.08,.2)+.3*nhay(u,.4,.5),
        tay:haiTay(tron(H.gio,H.ngang,.25+.25*S(TAU*2.4*t)),g),dau:{nghieng:.05*S(TAU*1.2*t)*g},tai:g,lac:.4*S(TAU*2.4*t),quay:5*g,
        hat:dem([bay('not',u,.18,.7,-1.35,.5,-.3,.9,.22,-.15),bay('not2',u,.32,.9,1.4,.3,.3,1,.2,.2)])}
    }},
  cuoiTit:{vi:'Cười tít',en:'Giggle',giay:1.8,tieng:{tep:'cuoiTit',luc:.12},
    dang(u,t){
      const g=giu(u,.07,.22,.76,.96),rung=Math.abs(S(TAU*4.5*t))*giu(u,.14,.28,.7,.9)
      return {mat:'Mat_cuoi_tit',nguc:'not',y:.022*rung,cui:.07*g,dau:{cui:.06*g,nghieng:.03*S(TAU*2.2*t)*g},
        tay:[tay(H.mieng,g),tay(H.bung,.8*g)],tai:.6*g,lac:.7*S(TAU*4.5*t)*g,
        hat:dem([bay('ha',u,.16,.5,-1.3,.6,-.35,.35,.2,-.3),bay('ha',u,.3,.66,1.3,.7,.35,.35,.2,.3),bay('ha',u,.48,.86,-1.25,.9,-.3,.3,.16,-.3)])}
    }},
  voTay:{vi:'Vỗ tay',en:'Clap',giay:1.8,tieng:{tep:'dapTay',luc:.2},
    dang(u,t){
      const g=giu(u,.06,.2,.8,.96),nhip=.5+.5*C(TAU*2.8*(t-.3)),cham=nhip**3
      return {mat:'Mat_vui',nguc:'sao',y:.018*cham*g,nghieng:.035*S(TAU*1.4*t)*g,dau:{nghieng:.03*S(TAU*1.4*t)*g},
        tay:haiTay(tron(H.truoc,H.vo,.25+.75*nhip),g),tai:.7*g,lac:.4*S(TAU*2.8*t),
        hat:dem(g>.8?[{k:'no',neo:'tay',x:0,y:.5,s:.2*cham,mo:cham}]:[])}
    }},
  nhayMung:{vi:'Nhảy mừng',en:'Jump for joy',giay:1.9,tieng:{tep:'nhay',luc:.3},
    dang(u,t){
      const bat=nhay(u,.2,.56),nho=nhay(u,.64,.84),len2=giu(u,.16,.3,.62,.9)
      return {mat:u>.14&&u<.9?'Mat_cuoi_tit':'Mat_vui',nguc:'sao',y:.2*bat+.06*nho,
        ha:.9*giu(u,.02,.14,.16,.22)+.7*nhay(u,.54,.66)+.3*nhay(u,.83,.92),
        tay:haiTay(tron(H.gio,H.cao,bat),len2),chan:[.5*bat,.5*bat],tai:len2,quay:9*len2,
        hat:dem([bay('sao',u,.3,.8,-1.3,.9,-.5,.5,.22,-.3),bay('sao',u,.34,.86,1.3,1,.5,.5,.2,.3),bay('lap',u,.38,.8,-.6,1.5,-.2,.5,.16),bay('lap',u,.42,.9,.7,1.5,.3,.45,.14)])}
    },
    rieng:{
      hunto:(u,t,d)=>({y:d.y*.7,nghieng:.08*S(TAU*2*u)*giu(u,.2,.3,.7,.9)}),
      // Akili: chạm đất thì mũ nảy lên và hai dải xích rung.
      akili:(u,t,d)=>{const r=.3*S(TAU*11*t)*giu(u,.555,.57,.6,.7);return {mu:{nay:nhay(u,.5,.74)},xich:[r,-r]}},
      lysi:(u,t,d)=>({ep:-.1*nhay(u,.2,.5)+.14*nhay(u,.52,.68)+.06*giu(u,.02,.14,.16,.24)})
    }},
  nhunNhay:{vi:'Nhún nhảy',en:'Dance',giay:2.2,tieng:{tep:'nua',luc:.2},
    dang(u,t){
      const g=giu(u,.06,.2,.82,.97),p=TAU*1.9*t,n=Math.abs(S(p))
      return {mat:u>.5&&u<.72?'Mat_nhay_mat':'Mat_vui',nguc:'nhac',y:.035*n*g,x:.045*S(p)*g,ha:.4*(1-n)*g,nghieng:.065*S(p)*g,
        dau:{nghieng:-.035*S(p)*g},tay:[tay(tron(H.hong,H.gio,.5+.5*S(p)),g),tay(tron(H.hong,H.gio,.5-.5*S(p)),g)],
        chan:[.5*Math.max(0,S(p)),.5*Math.max(0,-S(p))],tai:.6*g,lac:S(p),quay:6*g,
        hat:dem([bay('not',u,.1,.5,-1.4,.3,-.3,.9,.22,-.2),bay('not2',u,.3,.72,1.4,.5,.3,.8,.2,.2),bay('not',u,.52,.94,-1.3,.7,-.35,.7,.18,-.1)])}
    },
    // Akili nhảy bằng xích: lắc qua lắc lại, hai dải chạy ngược chiều.
    rieng:{akili:(u,t,d)=>({xoay:.1*S(TAU*1.9*t)*giu(u,.06,.2,.82,.97)})}},
  omTim:{vi:'Ôm tim',en:'Heart hug',giay:2.1,tieng:{tep:'yeu',luc:.25},
    dang(u,t){
      const g=giu(u,.08,.26,.78,.97)
      return {mat:u>.12&&u<.8?'Mat_cuoi_tit':'Mat_thuong',nguc:'tim',x:.02*S(TAU*.9*t)*g,nghieng:.05*S(TAU*.9*t)*g,cui:.04*g,
        dau:{nghieng:.04*S(TAU*.9*t+.6)*g},tay:haiTay(H.nguc,g),tai:.5*g,lac:.4*S(TAU*.9*t),
        hat:dem([bay('tim',u,.22,.76,-.9,1.05,-.25,.6,.26,-.12),bay('tim',u,.4,.94,.85,1.2,.3,.5,.2,.14)])}
    }},
  thaTim:{vi:'Thả tim',en:'Blow hearts',giay:2.1,tieng:{tep:'yeu',luc:.45},
    dang(u,t){
      const om=giu(u,.05,.2,.3,.42),tha=giu(u,.3,.44,.8,.96)
      return {mat:u>.3&&u<.8?'Mat_nhay_mat':'Mat_thuong',nguc:'tim',y:.05*nhay(u,.3,.52),ha:.5*giu(u,.16,.28,.3,.38)+.3*nhay(u,.5,.62),cui:-.05*tha,
        tay:haiTay(tron(H.nguc,H.gio,tha/(om+tha+1e-6)),Math.max(om,tha)),tai:tha,quay:5*tha,
        hat:dem([bay('tim',u,.36,.84,-.7,.9,-.9,.95,.24,-.2),bay('tim',u,.42,.92,.75,1,.95,.85,.28,.2),bay('tim',u,.5,.98,0,1.25,.1,.95,.2)])}
    }},
  camOn:{vi:'Cảm ơn',en:'Thank you',giay:2.1,tieng:{tep:'camOn',luc:.3},
    dang(u,t){
      const g=giu(u,.06,.22,.78,.97),cui=giu(u,.14,.36,.6,.84)
      return {mat:cui>.4?'Mat_cuoi_tit':'Mat_vui',nguc:'tim',cui:.09*cui,ha:.5*cui,dau:{cui:.09*cui},
        tay:haiTay(H.nguc,g),tai:.5*g-.6*cui,
        hat:dem([bay('hoa',u,.5,.94,-1.25,.6,-.25,.5,.2,-.2),bay('hoa',u,.58,.98,1.25,.75,.25,.45,.17,.2)])}
    }},
  xinLoi:{vi:'Xin lỗi',en:'Sorry',giay:2.3,tieng:{tep:'xinLoi',luc:.3},
    dang(u,t){
      const g=giu(u,.06,.2,.8,.97),cui=giu(u,.12,.3,.68,.88)
      return {mat:cui>.5?'Mat_buon_nhe':'Mat_ngai',nguc:'mua',cui:.1*cui,ha:.6*cui,dau:{cui:.1*cui},co:1-.02*cui,
        tay:haiTay(H.bung,g),tai:-g,nhin:[0,-.6*cui],
        hat:dem([bay('giot',u,.16,.62,1.2,.75,.12,-.5,.2)])}
    }},
  dongY:{vi:'Đồng ý',en:'Yes',giay:1.6,tieng:{tep:'dung',luc:.2},
    dang(u,t){
      const g=giu(u,.06,.2,.8,.97),gat=nhay(u,.16,.42)+nhay(u,.46,.72)
      return {mat:'Mat_vui',nguc:'dung',dau:{cui:.15*gat},cui:.03*gat,y:.012*gat,
        tay:[tay(H.hong,.5*g),tay(tron(H.truoc,H.gio,.45),g)],tai:.6*g-.3*gat,
        hat:dem([bay('dung',u,.2,.86,1.5,.5,.2,.5,.26)])}
    }},
  lacDau:{vi:'Lắc đầu',en:'No',giay:1.7,
    dang(u,t){
      const g=giu(u,.06,.2,.8,.97),lac=S(TAU*2.2*(t-.2))*giu(u,.1,.22,.76,.92)
      return {mat:'Mat_ngai',nguc:'loi',dau:{xoay:.2*lac},xoay:.07*lac,nhin:[-.5*lac,0],
        tay:haiTay(tron(H.truoc,H.ngang,.45+.2*lac),.8*g),tai:-.3*g,lac:-lac,
        hat:dem([bay('sai',u,.16,.86,-1.5,.5,-.2,.5,.24)])}
    }},
  suyNghi:{vi:'Suy nghĩ',en:'Thinking',giay:2.6,lap:true,tieng:{tep:'dangNghi',luc:.3},
    dang(u,t,e){
      return {mat:'Mat_suy_nghi',nguc:'cham',nghieng:.03*e,x:.012*S(TAU*.5*t),dau:{nghieng:.03,cui:-.05,xoay:-.1},
        tay:[tay(H.bung,.9,{duoi:.5}),tay(H.cam2,1,{duoi:.9,sat:.8})],nhin:[-.7,.55+.2*S(TAU*.4*t)],tai:.3*S(TAU*.5*t),lac:.5*S(TAU*.35*t),
        hat:[0,1,2].map(i=>({k:'cham',x:-1.02-.2*i,y:.8+.22*i,s:.07+.03*i,mo:.35+.65*kep(S(TAU*.8*t-i*.9)*.5+.5)})).concat([{k:'hoi',x:-1.5,y:1.5+.05*S(TAU*.5*t),s:.26,q:.15*S(TAU*.5*t)}])}
    }},
  yTuong:{vi:'Ý tưởng',en:'Idea',giay:1.9,tieng:{tep:'yTuong',luc:.5},
    dang(u,t){
      const nghi=giu(u,.04,.16,.3,.4),bat=giu(u,.34,.44,.82,.97)
      return {mat:u<.36?'Mat_suy_nghi':u<.52?'Mat_ngac_nhien':'Mat_vui',nguc:u<.36?'cham':'den',
        y:.09*nhay(u,.36,.58),ha:.7*giu(u,.24,.34,.36,.42)+.4*nhay(u,.56,.66),dau:{cui:-.05*bat,nghieng:.04*nghi},
        tay:[tay(H.hong,.5*bat),tay(tron(H.mieng,H.cao,bat/(nghi+bat+1e-6)),Math.max(nghi,bat))],tai:bat,quay:8*bat,nhin:[0,.5*bat],
        hat:dem([u>.36?{k:'den',x:0,y:1.62+.03*S(TAU*2*t),s:.24*nay((u-.36)*7)*kep((.97-u)*9),mo:kep((.97-u)*9)}:null,bay('lap',u,.44,.84,-.9,1.5,-.35,.35,.15),bay('lap',u,.5,.9,.9,1.6,.35,.3,.15)])}
    },
    rieng:{akili:(u,t,d)=>({mu:{nay:nhay(u,.36,.62)}})}},
  toMo:{vi:'Tò mò',en:'Curious',giay:2.1,tieng:{tep:'uOa',luc:.35},
    dang(u,t){
      const g=giu(u,.06,.26,.74,.96),ngo=S(TAU*.9*(t-.3))*giu(u,.2,.34,.7,.9)
      return {mat:'Mat_to_mo',nguc:'timKiem',x:.035*g,cui:.08*g,nghieng:-.05*g,ha:.2*g,dau:{nghieng:-.035*g,xoay:.12*g+.04*ngo},
        tay:[tay(H.sau,.6*g),tay(tron(H.truoc,H.gio,.3),.8*g)],nhin:[.8*g,.2*ngo],tai:g,lac:.6*ngo,
        hat:dem([{k:'hoi',x:1.45,y:1.3+.06*S(TAU*1.2*t),s:.26*kep(g*1.4),mo:g,q:.2*S(TAU*1.2*t)}])}
    },
    // Akili: chỉ một bên xích nhích tới, xe xoay quanh bên kia (6,6 bước xích cho mỗi radian).
    rieng:{akili:(u,t,d)=>{const h=.1*giu(u,.06,.26,.74,.96);return {xoay:h,x:0,xich:[6.6*h,6.6*h],tay:[tay(H.ngang,.5*h/.1),d.tay[1]]}}}},
  batNgo:{vi:'Bất ngờ',en:'Surprised',giay:1.5,tieng:{tep:'ngacNhien',luc:.08},
    dang(u,t){
      const g=giu(u,.03,.12,.66,.95),giat=nhay(u,.04,.34)
      return {mat:'Mat_ngac_nhien',nguc:'giatMinh',y:.1*giat,co:1+.04*giu(u,.03,.1,.2,.5),cui:-.07*g,dau:{cui:-.06*g},
        ha:.5*nhay(u,.32,.46),tay:haiTay(tron(H.ngang,H.gio,.55),g),chan:[.4*giat,.4*giat],tai:g,quay:10*giat,
        x:.008*S(TAU*14*t)*giu(u,.3,.36,.5,.8),
        hat:dem([{k:'than',x:1.4,y:1.25,s:.3*nay(u*8)*kep((.9-u)*6),mo:kep((.9-u)*6)},{k:'vach',x:-1.35,y:1.2,s:.26*kep(u*10)*kep((.7-u)*5),mo:kep((.7-u)*5),q:.5}])}
    },
    // Akili giật mình: mũ nảy lên.
    rieng:{akili:(u,t,d)=>({mu:{nay:1.25*nhay(u,.03,.3)+.4*nhay(u,.3,.46)}})}},
  xauHo:{vi:'Xấu hổ',en:'Shy',giay:2.3,tieng:{tep:'xauHo',luc:.3},
    dang(u,t){
      const g=giu(u,.07,.26,.78,.97),lac=S(TAU*1.3*t)*g
      return {mat:'Mat_xau_ho',nguc:'tim',xoay:.14*lac,x:.016*lac,cui:.08*g,ha:.3*g,co:1-.02*g,dau:{cui:.09*g,nghieng:.04*lac},
        tay:haiTay(H.ma,g,{duoi:.9,sat:.8}),chan:[.25*Math.max(0,lac),.25*Math.max(0,-lac)],tai:-.7*g,nhin:[.4*lac,-.5*g],
        hat:dem([bay('hong',u,.16,.72,-1.3,-.1,-.15,.5,.2),bay('hong',u,.3,.9,1.3,0,.15,.5,.2)])}
    }},
  tuHao:{vi:'Tự hào',en:'Proud',giay:2.1,tieng:{tep:'tuHao',luc:.3},
    dang(u,t){
      const g=giu(u,.06,.24,.78,.97)
      return {mat:'Mat_tu_hao',nguc:'sao',co:1+.035*g,cui:-.08*g,y:.03*nhay(u,.1,.3),ha:.4*giu(u,0,.08,.08,.16)+.25*nhay(u,.28,.4),dau:{cui:-.07*g,nghieng:.03*S(TAU*.8*t)*g},
        tay:haiTay(H.hong,g),tai:g,quay:4*g,
        hat:dem([bay('lap',u,.2,.6,-1.5,.9,-.1,.25,.24),bay('lap',u,.34,.76,1.5,1.2,.1,.25,.2),bay('lap',u,.5,.92,-1.2,1.5,-.1,.2,.16),bay('sao',u,.3,.9,1.2,.5,.3,.6,.2,.3)])}
    }},
  coLen:{vi:'Cố lên',en:'You can do it',giay:1.9,tieng:{tep:'coVu',luc:.2},
    dang(u,t){
      const g=giu(u,.06,.2,.8,.97),dam=nhay(u,.16,.44)+nhay(u,.48,.76)
      return {mat:'Mat_quyet_tam',nguc:'tenLua',y:.05*dam,ha:.5*giu(u,.02,.12,.14,.2)+.3*nhay(u,.42,.5),nghieng:-.04*g,
        tay:[tay(H.hong,g),tay(tron(H.truoc,H.cao,.35+.65*dam),g)],chan:[0,.3*dam],tai:g,quay:6*g,
        hat:dem([bay('vach',u,.2,.5,1.6,1,.25,.35,.24,-.5),bay('sao',u,.5,.9,1.5,1.2,.3,.4,.2,.3),bay('lap',u,.26,.7,-1.4,.9,-.2,.4,.16)])}
    }},
  buon:{vi:'Buồn',en:'Sad',giay:2.3,tieng:{tep:'buon',luc:.3},
    dang(u,t){
      const g=giu(u,.06,.3,.76,.97)
      return {mat:'Mat_buon_nhe',nguc:'mua',ha:.7*g,cui:.07*g,co:1-.025*g,dau:{cui:.1*g,nghieng:.03*S(TAU*.5*t)*g},x:.01*S(TAU*.5*t)*g,
        tay:haiTay(H.buong,g),tai:-g,nhin:[0,-.8*g],
        hat:dem([bay('tho',u,.34,.86,1.15,-.15,.5,-.25,.24)])}
    },
    rieng:{hunto:(u,t,d)=>({y:-.07*giu(u,.06,.3,.76,.97),quay:-3}),lysi:(u,t,d)=>({ep:.2*giu(u,.06,.3,.76,.97)})}},
  khoc:{vi:'Khóc',en:'Crying',giay:2.3,tieng:{tep:'khoc',luc:.3},
    dang(u,t){
      const g=giu(u,.06,.22,.8,.97),nac=Math.abs(S(TAU*3*t))*giu(u,.16,.3,.74,.92)
      return {mat:'Mat_khoc',nguc:'mua',y:.016*nac,cui:.08*g,dau:{cui:.09*g},ha:.4*g,
        tay:haiTay(tron(H.ma,H.mieng,.3),g),tai:-.8*g,lac:.3*S(TAU*6*t)*g,
        hat:dem([0,1,2,3,4,5].map(i=>{const a=.14+i*.11,s=i%2?1:-1;const p=(u-a)/.34;return p>0&&p<1?{k:'le',x:s*(1.02+.6*p),y:-.05+.6*p-1.6*p*p,s:.13,mo:kep((1-p)*4),q:-s*(.5+p)}:null}))}
    }},
  doi:{vi:'Dỗi',en:'Sulky',giay:2.1,tieng:{tep:'doi',luc:.25},
    dang(u,t){
      const g=giu(u,.06,.22,.78,.97)
      return {mat:'Mat_gian',nguc:'nong',xoay:-.24*g,cui:-.04*g,y:.04*nhay(u,.1,.28),ha:.4*giu(u,0,.08,.08,.14)+.3*nhay(u,.26,.36),co:1+.02*g,
        dau:{cui:-.05*g,nghieng:-.03*g},tay:haiTay(H.nguc,g),chan:[0,.6*nhay(u,.4,.56)],tai:-.4*g,nhin:[.8*g,.2*g],
        hat:dem([{k:'gian',x:1.15,y:1.2,s:.26*nay((u-.14)*6)*kep((.9-u)*7),mo:kep((u-.14)*8)*kep((.9-u)*7)},bay('tho',u,.3,.7,-1.3,-.2,-.5,.1,.22),bay('tho',u,.5,.9,-1.3,-.2,-.5,.1,.18)])}
    }},
  so:{vi:'Sợ',en:'Scared',giay:2.1,tieng:{tep:'so',luc:.15},
    dang(u,t){
      const g=giu(u,.04,.16,.76,.97)
      return {mat:'Mat_so',nguc:'canhBao',x:.01*S(TAU*13*t)*g,co:1-.04*g,ha:.6*g,cui:-.05*g,y:.05*nhay(u,.03,.2),dau:{cui:.05*g},
        tay:haiTay(tron(H.ma,H.mieng,.5),g,{duoi:.95,sat:.8}),tai:-g,lac:S(TAU*13*t)*g,nhin:[.5*S(TAU*1.5*t)*g,0],
        hat:dem([bay('giot',u,.14,.56,-1.3,.8,-.2,-.5,.2),bay('giot',u,.3,.76,1.3,.9,.2,-.5,.18),{k:'rung',x:-1.5,y:-.5,s:.22*g,mo:g*(.5+.5*S(TAU*7*t)),q:0},{k:'rung',x:1.5,y:-.5,s:.22*g,mo:g*(.5-.5*S(TAU*7*t)),q:PI}])}
    }},
  chongMat:{vi:'Chóng mặt',en:'Dizzy',giay:2.5,tieng:{tep:'chongMat',luc:.3},
    dang(u,t){
      const g=giu(u,.06,.22,.8,.97),p=TAU*.95*t
      return {mat:'Mat_chong_mat',nguc:'lac',x:.04*S(p)*g,nghieng:.065*S(p)*g,cui:.04*C(p)*g,dau:{nghieng:.03*S(p-.8)*g,xoay:.08*C(p)*g},
        tay:haiTay(tron(H.ngang,H.buong,.35+.2*S(p)),.9*g),chan:[.3*Math.max(0,S(p)),.3*Math.max(0,-S(p))],tai:-.4*g,lac:S(p-.5),quay:-2*g,
        hat:[0,1,2].map(i=>{const a=TAU*1.1*t+i*TAU/3;return {k:i===1?'lap':'sao',x:1.05*C(a),y:1.4+.16*S(a),s:.18*g*(.8+.2*S(a)),mo:g,sau:S(a)<0?1:0,q:a}})}
    }},
  buonNgu:{vi:'Buồn ngủ',en:'Sleepy',giay:2.5,tieng:{tep:'buonNgu',luc:.3},
    dang(u,t){
      const g=giu(u,.06,.24,.8,.97),ngap=giu(u,.12,.32,.52,.68),gat=giu(u,.62,.78,.84,.94)
      return {mat:ngap>.4?'Mat_ngap':'Mat_met',nguc:'ngu',cui:-.06*ngap+.07*gat,dau:{cui:-.07*ngap+.11*gat,nghieng:.04*g},co:1+.02*ngap,ha:.4*gat,
        tay:[tay(tron(H.ngang,H.gio,.5),.8*ngap),tay(H.mieng,ngap)],tai:-.7*g,
        hat:dem([bay('z',u,.5,.96,1.3,1,.4,.5,.2,-.15),bay('tho',u,.3,.62,-.2,-.4,-.3,-.3,.2)])}
    }},
  ngu:{vi:'Ngủ',en:'Sleeping',giay:3,lap:true,
    dang(u,t,e){
      const tho=S(TAU*.42*t)
      return {mat:'Mat_ngu',nguc:'ngu',ha:.6+.1*tho,cui:.06,co:1+.012*tho,dau:{cui:.1+.025*tho,nghieng:.03},nghieng:.02,
        tay:haiTay(H.buong,.9),tai:-1,quay:-4,
        hat:dem([0,1,2].map(i=>{const p=((t*.42+i/3)%1);return {k:'z',x:.95+.5*p,y:.9+.7*p,s:.1+.12*p,mo:kep(p*5)*kep((1-p)*3),q:-.2+.3*S(p*TAU)}}))}
    },
    rieng:{hunto:(u,t,d)=>({y:-.1+.012*S(TAU*.42*t)}),lysi:(u,t,d)=>({ep:.22+.03*S(TAU*.42*t)})}},
  hetPin:{vi:'Hết pin',en:'Low battery',giay:2.6,tieng:{tep:'hetPin',luc:.4},
    dang(u,t){
      const g=giu(u,.04,.14,.84,.97),b1=len(u,.1,.18),b2=len(u,.3,.38),b3=len(u,.5,.58),tut=(b1+b2+b3)/3*(1-len(u,.84,.97))
      return {mat:tut>.6?'Mat_ngu':'Mat_met',nguc:'pin',ha:.8*tut,cui:.07*tut,co:1-.03*tut,dau:{cui:.11*tut,nghieng:.05*b2*g},
        tay:haiTay(H.buong,g),tai:-tut*1.1,quay:-5*tut,nhin:[0,-.6*tut],
        hat:dem([{k:'pin',x:1.25,y:1.35,s:.28*kep(g*1.5),mo:g*(.45+.55*(S(TAU*2.4*t)>-.2?1:0))},bay('tho',u,.6,.9,-1.2,-.3,-.4,-.2,.2)])}
    },
    rieng:{hunto:(u,t,d)=>({y:-.13*d.ha/.8}),lysi:(u,t,d)=>({ep:.26*d.ha/.8})}},
  doiBung:{vi:'Đói bụng',en:'Hungry',giay:2.3,tieng:{tep:'doiBung',luc:.4},
    dang(u,t){
      const g=giu(u,.06,.22,.8,.97),xoa=TAU*1.5*t
      return {mat:u>.3&&u<.7?'Mat_met':'Mat_buon_nhe',nguc:'pin',cui:.07*g,ha:.3*g,x:.012*S(xoa)*g,dau:{cui:.07*g,nghieng:.035*S(TAU*.7*t)*g},
        tay:[tay(tron(H.bung,H.nguc,.3+.3*S(xoa)),g),tay(tron(H.bung,H.nguc,.3+.3*C(xoa)),g)],tai:-.6*g,nhin:[0,-.5*g],
        hat:dem([{k:'com',x:1.35,y:1.42+.04*S(TAU*.9*t),s:.3*kep(g*1.3),mo:g},{k:'cham',x:.98,y:.92,s:.05*g,mo:g},{k:'cham',x:1.1,y:1.06,s:.07*g,mo:g},
          {k:'rung',x:-1.5,y:-1.5,s:.24*g,mo:g*(.5+.5*S(TAU*5*t)),q:0}])}
    }},
  docSach:{vi:'Đọc sách',en:'Reading',giay:2.8,lap:true,
    dang(u,t,e){
      const dong=(t*.45)%1
      return {mat:'Mat_tap_trung',nguc:'lich',cui:.05,dau:{cui:.1,nghieng:.02*S(TAU*.3*t)},tay:haiTay(H.cam,1),
        nhin:[-.7+1.4*dong,-.75],tai:.3+.2*S(TAU*.45*t),dao:{k:'sach',hien:1,lat:len(dong,.86,1)},
        hat:dem([dong>.86?{k:'lap',x:1.25,y:.9,s:.16,mo:1-Math.abs(dong-.93)/.07}:null])}
    }},
  goPhim:{vi:'Gõ phím',en:'Typing',giay:2.6,lap:true,
    dang(u,t,e){
      const go=TAU*4.2*t,a=Math.max(0,S(go)),b=Math.max(0,-S(go))
      return {mat:'Mat_tap_trung',nguc:'code',cui:.05,dau:{cui:.09,nghieng:.02*S(TAU*.6*t)},y:.004*(a+b),
        tay:[tay(tron(H.go,H.goXuong,a),1,{duoi:.95}),tay(tron(H.go,H.goXuong,b),1,{duoi:.95})],nhin:[.4*S(TAU*.6*t),-.75],tai:.4,lac:.3*S(go),
        dao:{k:'phim',hien:1,go:[a,b]},
        hat:dem([0,1,2].map(i=>{const p=((t*.9+i/3)%1);return {k:i===1?'ngoac':'o',x:(i-1)*1.25+.2*S(i*3+p*4),y:.95+.8*p,s:.15+.04*i,mo:kep(p*5)*kep((1-p)*3),q:.3*S(p*5+i)}}))}
    }}
}
export const TEN_EMOTE=Object.keys(EMOTE)
/**
 * Tiếng của bốn bạn (Kodo, Hunto, Lysi, Akili): emote → khoá trong tai-san/giong/cam-ban-be.json.
 * Emote không có câu hợp nghĩa thì để im. CuongMini dùng `tieng` ghi ngay trong từng emote (thư mục cam/).
 */
export const TIENG_BAN={
  chao:['chao',.2],vui:['vui',.15],cuoiTit:['cuoiTit',.2],nhayMung:['vui',.3],omTim:['yeu',.25],thaTim:['yeu',.45],
  camOn:['camOn',.3],xinLoi:['xinLoi',.3],suyNghi:['suyNghi',.3],yTuong:['yTuong',.5],batNgo:['batNgo',.1],xauHo:['xauHo',.3],
  tuHao:['tuHao',.3],coLen:['coLen',.25],buon:['buon',.3],khoc:['khoc',.3],doi:['doi',.25],so:['so',.15],
  chongMat:['chongMat',.3],buonNgu:['buonNgu',.3],hetPin:['hetPin',.4],doiBung:['doiBung',.4]
}
/** Tiếng của emote `ten` cho bạn `ma`: {thuMuc, tep, luc} hoặc null nếu emote này bạn ấy diễn im. Mỗi tiếng có hai bản: `<tep>-1.mp3`, `<tep>-2.mp3`. */
export function tiengCua(ma,ten){
  if(ma==='cuongmini'){const t=EMOTE[ten]?.tieng;return t?{thuMuc:'cam',tep:t.tep,luc:t.luc}:null}
  const t=TIENG_BAN[ten]
  return t?{thuMuc:'cam-'+ma,tep:t[0],luc:t[1]}:null
}
/** Bạn nào đã có khung xương đủ để diễn. */
export const BAN_DIEN={cuongmini:true,kodo:true,hunto:true,lysi:true,akili:true}

const VAO=.16,RA=.26
/** Tổng thời lượng một lượt diễn. Emote giữ trạng thái có thể giữ thêm `giuThem` giây, hoặc rút ngắn (số âm) nhưng không dưới 1,2 giây. */
export function thoiLuong(ten,giuThem=0){
  const e=EMOTE[ten]
  return e.giay+(e.lap?Math.max(1.2-e.giay,giuThem):0)
}
const SO=['y','x','ha','xoay','nghieng','cui','ep','tai','lac','quay']
/**
 * Dáng của emote `ten` tại giây `t`, cho bạn mang mã `ma`. Trả về null khi đã diễn xong.
 * Đầu và cuối luôn tan về dáng nghỉ, nên nối vào bất cứ clip nào cũng không giật.
 */
export function dangEmote(ma,ten,t,giuThem=0){
  const e=EMOTE[ten]
  if(!e)return null
  const D=thoiLuong(ten,giuThem)
  if(!(t>=0)||t>=D)return null
  const bao=len(t,0,VAO)*(1-len(t,D-RA,D)),u=t/D
  let d=e.dang(u,t,bao)
  const them=e.rieng?.[ma]?.(u,t,d)
  if(them)d={...d,...them}
  const r={mat:d.mat??null,nguc:d.nguc??null,bao,co:1+((d.co??1)-1)*bao}
  for(const k of SO)r[k]=(d[k]??0)*bao
  r.dau={xoay:(d.dau?.xoay??0)*bao,cui:(d.dau?.cui??0)*bao,nghieng:(d.dau?.nghieng??0)*bao}
  r.tay=[0,1].map(i=>{const y=d.tay?.[i];return {h:y?.h??H.buong,w:(y?.w??0)*bao,duoi:y?.duoi??null,co:(y?.co??0)*bao,sat:y?.sat??0}})
  r.chan=[0,1].map(i=>(d.chan?.[i]??0)*bao)
  // Trong emote: x dương là liếc sang phải màn hình, y dương là nhìn lên. Sân khấu (mo-hinh) tính y dương là nhìn xuống nên đổi dấu ở đây.
  r.nhin=[(d.nhin?.[0]??0)*bao,-(d.nhin?.[1]??0)*bao]
  r.hat=(d.hat??[]).map(h=>({q:0,sau:0,...h,mo:(h.mo??1)*bao})).filter(h=>h.mo>.01&&h.s>.005)
  r.dao=d.dao?{...d.dao,hien:(d.dao.hien??1)*bao}:null
  // Riêng Akili. mu: nay 0..1 mũ nảy lên, cui -1..1 mũ sụp tới trước, nghieng -1..1. xich: [trái, phải] nhích thêm, tính bằng bước xích.
  r.mu={nay:(d.mu?.nay??0)*bao,cui:(d.mu?.cui??0)*bao,nghieng:(d.mu?.nghieng??0)*bao}
  r.xich=[(d.xich?.[0]??0)*bao,(d.xich?.[1]??0)*bao]
  // Mặt chỉ đổi khi đã vào dáng, để mắt không chớp lạ ở hai đầu.
  if(bao<.25)r.mat=null
  return thichNghi(ma,r)
}
/** Cùng một dáng, diễn bằng thứ cơ thể bạn ấy có. */
function thichNghi(ma,r){
  if(ma==='hunto'){
    // Không chân: nhún thành hạ độ cao, nhảy thành vọt lên nhẹ hơn, chong chóng quay theo sức.
    r.y=r.y*.8-.05*r.ha;r.ha=0;r.chan=[0,0]
  }else if(ma==='lysi'){
    // Thạch: nhún là bẹp xuống, bật là giãn ra. Không ngả cả khối quá nhiều kẻo lộ đáy.
    // Nhún thấp (dưới 2 % chiều cao) thì thạch chỉ giãn ra chứ đáy không rời đất.
    r.ep=kep(r.ep+.13*r.ha-.5*Math.max(0,r.y),-.16,.27);r.ha=0;r.chan=[0,0];r.cui*=.6;if(r.y>0)r.y=Math.max(0,r.y-.02)
  }else if(ma==='akili'){
    // Xe xích nặng: bật nhẹ, gần như không trượt ngang, không nhấc chân. Nhún là thân lún trên giảm xóc (apXuong).
    // Mũ làm việc của đôi tai: vui thì nảy lên, buồn thì sụp xuống, lắc thì nghiêng theo.
    r.y=r.y>0?Math.max(0,r.y*.5-.01):r.y*.5;r.x*=.35;r.chan=[0,0]
    r.mu.nay=kep(r.mu.nay+.5*Math.max(0,r.tai),0,1.3);r.mu.cui=kep(r.mu.cui+.8*Math.max(0,-r.tai),-.8,1);r.mu.nghieng=kep(r.mu.nghieng+.6*r.lac,-1,1)
  }
  return r
}

// ───────── Đặt dáng lên khung xương ─────────
/** Hộp bao của riêng lưới gắn trên nút `o` (không tính các nút con có tên khác), trong hệ toạ độ của `o`. */
function hopRieng(T,o){
  const hop=new T.Box3()
  if(o.userData.hop){hop.min.fromArray(o.userData.hop[0]);hop.max.fromArray(o.userData.hop[1]);return hop}
  const nguoc=new T.Matrix4().copy(o.matrixWorld).invert(),m=new T.Matrix4(),tam=new T.Box3()
  const them=x=>{
    if(!x.isMesh||!x.geometry)return
    x.geometry.boundingBox||x.geometry.computeBoundingBox()
    hop.union(tam.copy(x.geometry.boundingBox).applyMatrix4(m.multiplyMatrices(nguoc,x.matrixWorld)))
  }
  them(o)
  // Xương có lưới được nạp thành xương + một lưới (hay nhóm lưới) con nằm đúng gốc: đó vẫn là thân của nút này.
  for(const c of o.children)if(!c.isBone&&c.position.lengthSq()<1e-12&&Math.abs(c.quaternion.w)>1-1e-9&&Math.abs(c.scale.x-1)<1e-6)c.traverse(them)
  return hop
}
/**
 * Đo khung xương một lần lúc nạp. `actor` là gốc mẫu (đã updateMatrixWorld ở dáng nghỉ).
 * Trả về các xương cần dùng, tâm và bán kính bàn tay, khối đầu và khối thân để tay không xuyên qua.
 */
export function taoKhung(T,actor,ma='cuongmini'){
  const x=n=>actor.getObjectByName(n)
  actor.updateMatrixWorld(true)
  const k={ma,actor,than:x('Than'),dau:x('Dau'),chan:[x('ChanT'),x('ChanP')],tay:[],khoi:[],phu:{}}
  for(const n of ['ang_ten','tai_trai','tai_phai','dia','la_trai','la_phai','TaiT','TaiP'])if(x(n))k.phu[n]=x(n)
  if(ma==='akili'&&x('Mu'))k.phu.Mu=x('Mu')
  for(const c of ['T','P']){
    const vai=x('Tay'+c),ban=x('CoTay'+c),hop=hopRieng(T,ban)
    const tam=hop.getCenter(new T.Vector3()),co=hop.getSize(new T.Vector3())
    k.tay.push({vai,khuyu:x('Khuyu'+c)??null,ban,tam,r:Math.max(co.x,co.y,co.z)/2})
  }
  const khoi=(o,le)=>{
    if(!o)return
    const hop=hopRieng(T,o)
    if(hop.isEmpty())return
    k.khoi.push({o,tam:hop.getCenter(new T.Vector3()),ban:hop.getSize(new T.Vector3()).multiplyScalar(.5),le})
  }
  // Lề quanh đầu rộng hơn quanh thân: đầu là nơi không được che, thân thì tay vốn tì sát.
  khoi(k.dau,.5);khoi(k.than,0)
  const thach=x('Thach')
  if(!k.khoi.length&&thach)khoi(thach,.15)
  if(ma==='akili'){
    // Hai dải xích là khối cứng: bàn tay buông xuống thì tì lên xích chứ không cắm vào. Số đo lấy từ tham số xích trong GLB.
    let ts=null;actor.traverse(o=>{if(o.userData?.xich)ts=o.userData.xich})
    const gam=x('Gam')
    if(ts&&gam){
      const y0=Math.min(...ts.vong.map(v=>v[0]-v[2]))-ts.day,y1=Math.max(...ts.vong.map(v=>v[0]+v[2]))+ts.day,z1=Math.max(...ts.vong.map(v=>v[1]+v[2]))+ts.day
      for(const xx of ts.x)k.khoi.push({o:gam,tam:new T.Vector3(xx-ts.gam[0],(y0+y1)/2-ts.gam[1],.35*z1-ts.gam[2]),ban:new T.Vector3(ts.rong/2+.02,(y1-y0)*.59,z1*.54),le:0})
      k.w=(ts.x[1]-ts.x[0])/2;k.buoc=ts.p
    }
  }
  // Khung đầu để neo hạt: tâm, nửa bề ngang, nửa chiều cao, tính trong hệ của actor.
  const dauHop=new T.Box3(),nguoc=new T.Matrix4().copy(actor.matrixWorld).invert()
  const goc=k.khoi[0]
  if(goc){
    const p=new T.Vector3()
    for(let i=0;i<8;i++){
      p.set(i&1?1:-1,i&2?1:-1,i&4?1:-1).multiply(goc.ban).add(goc.tam)
      dauHop.expandByPoint(goc.o.localToWorld(p).applyMatrix4(nguoc))
    }
  }
  // Akili đội mũ bảo hộ cao và rộng hơn đầu: hạt phải bay ngoài vành mũ, nên khung neo tính cả mũ.
  if(ma==='akili'&&k.phu.Mu){
    const mu=k.phu.Mu,hm=hopRieng(T,mu),p=new T.Vector3()
    if(!hm.isEmpty())for(let i=0;i<8;i++)dauHop.expandByPoint(mu.localToWorld(p.set(i&1?hm.max.x:hm.min.x,i&2?hm.max.y:hm.min.y,i&4?hm.max.z:hm.min.z)).applyMatrix4(nguoc))
  }
  k.neo={tam:dauHop.getCenter(new T.Vector3()),ban:dauHop.getSize(new T.Vector3()).multiplyScalar(.5)}
  k.dauNghi=k.dau?k.dau.quaternion.clone():null
  return k
}
/**
 * Đặt dáng `d` lên khung `k`. Gọi sau khi clip nền đã chạy. Trả về hàm hoàn lại xương như trước khi đặt.
 * Tay xoay quanh vai, gập/duỗi ở khuỷu, lắc ở cổ tay (xương không dài ra), và bị đẩy ra ngoài nếu chạm khối đầu hay khối thân.
 */
export function apXuong(T,k,d){
  const luu=[],nho=o=>{luu.push([o,o.quaternion.clone(),o.position.clone()]);return o}
  const q=new T.Quaternion(),e=new T.Euler(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),qa=new T.Quaternion(),qb=new T.Quaternion(),mot=new T.Quaternion()
  // Hệ xương theo Blender: X sang phải màn hình, Y ra sau lưng, Z lên trên.
  if(k.than&&d.ha&&k.ma!=='lysi'&&k.ma!=='hunto')nho(k.than).position.z-=(k.ma==='akili'?.19:.3)*d.ha*k.than.position.z
  if(k.dau&&(d.dau.cui||d.dau.xoay||d.dau.nghieng))nho(k.dau).quaternion.multiply(q.setFromEuler(e.set(d.dau.cui,-d.dau.nghieng,d.dau.xoay,'ZXY')))  // đổi dấu để cùng chiều với nghiêng thân
  k.chan.forEach((o,i)=>{
    if(!o||!d.chan[i]||k.ma==='hunto'||k.ma==='lysi')return
    nho(o).position.z+=.07*d.chan[i];o.position.y-=.025*d.chan[i]
  })
  const xoayPhu=(n,rx,ry,rz)=>{const o=k.phu[n];if(o&&(rx||ry||rz))nho(o).quaternion.multiply(q.setFromEuler(e.set(rx,ry,rz,'XYZ')))}
  if(k.ma==='kodo')xoayPhu('ang_ten',.5*Math.max(0,-d.tai),.45*d.lac,0)
  if(k.ma==='hunto'){
    xoayPhu('tai_trai',.0,-.42*d.tai+.2*d.lac,0);xoayPhu('tai_phai',0,.42*d.tai+.2*d.lac,0)
    xoayPhu('dia',0,0,d.quay)
  }
  if(k.ma==='lysi'){xoayPhu('la_trai',0,-.5*d.tai+.3*d.lac,0);xoayPhu('la_phai',0,.5*d.tai+.3*d.lac,0)}
  if(k.ma==='cuongmini'){xoayPhu('TaiT',0,0,.25*d.lac*Math.abs(d.tai));xoayPhu('TaiP',0,0,.25*d.lac*Math.abs(d.tai))}
  if(k.ma==='akili'){
    // Mũ chỉ nhấc lên (tối đa 2,6 cm) và nghiêng nhẹ: vành không chạm kính, lòng mũ không hở khỏi đầu.
    const mu=k.phu.Mu
    if(mu&&d.mu&&(d.mu.nay||d.mu.cui||d.mu.nghieng)){nho(mu).position.z+=.02*d.mu.nay;mu.quaternion.multiply(q.setFromEuler(e.set(.115*d.mu.cui,.085*d.mu.nghieng,0,'XYZ')))}
    // Thân xoay bao nhiêu thì hai dải xích chạy ngược chiều nhau bấy nhiêu: không trượt trên đất.
    if(k.w)k.actor.userData.xichThem?.(d.xoay*k.w+(d.xich?.[0]??0)*k.buoc,-d.xoay*k.w+(d.xich?.[1]??0)*k.buoc)
  }
  k.actor.updateMatrixWorld(true)
  const huongThan=k.actor.getWorldQuaternion(new T.Quaternion())
  // Xoay nút `o` thêm một phép quay `qw` tính trong không gian thế giới (quanh chính gốc của nó).
  const xoayTG=(o,qw)=>{
    o.getWorldQuaternion(qb);o.parent.getWorldQuaternion(q)
    o.quaternion.copy(q.invert().multiply(qw).multiply(qb))
    o.updateMatrixWorld(true)
  }
  const ngam=(t,dich)=>{
    // Xoay vai sao cho hướng vai → tâm bàn tay trùng `dich` (hướng thế giới).
    t.vai.getWorldPosition(a);t.ban.localToWorld(b.copy(t.tam)).sub(a).normalize()
    xoayTG(t.vai,qa.setFromUnitVectors(b,dich))
  }
  const truoc=new T.Vector3(0,0,1).applyQuaternion(huongThan),v1=new T.Vector3(),v2=new T.Vector3()
  k.tay.forEach((t,i)=>{
    const p=d.tay[i]
    if(!t.vai||!t.ban||!(p.w>0))return
    const nghi=nho(t.vai).quaternion.clone(),nghiK=t.khuyu&&p.duoi!=null?nho(t.khuyu).quaternion.clone():null
    if(nghiK){
      // Gập hay duỗi khuỷu để đổi tầm với. Hai đoạn tay giữ nguyên chiều dài: chỉ góc ở khuỷu đổi.
      t.vai.getWorldPosition(a);t.khuyu.getWorldPosition(b);t.ban.localToWorld(c.copy(t.tam))
      const l1=a.distanceTo(b),l2=b.distanceTo(c),nay=a.distanceTo(c),dich=(l1+l2)*(.62+.375*kep(p.duoi))
      const goc=x=>Math.acos(kep((l1*l1+l2*l2-x*x)/(2*l1*l2),-1,1))
      v1.subVectors(a,b);v2.subVectors(c,b);v1.cross(v2)
      if(v1.lengthSq()<1e-12)v1.subVectors(a,b).cross(truoc)
      if(v1.lengthSq()>1e-12)xoayTG(t.khuyu,qa.setFromAxisAngle(v1.normalize(),goc(dich)-goc(nay)))
    }
    c.set((i?1:-1)*p.h[0],p.h[1],p.h[2]).normalize().applyQuaternion(huongThan)
    // Tìm dáng đích đầy đủ (đã né đầu và thân) trước, rồi mới trộn theo trọng số: vào và ra đều mềm.
    ngam(t,c.clone())
    // Chạm khối nào thì dời đích ra mặt khối đó rồi ngắm lại. Ba lượt là đủ vì tay ngắn.
    // `sat` thu lề quanh đầu lại để bàn tay tì sát mặt đầu (ôm má, chống cằm) thay vì lửng bên ngoài.
    const sc=k.actor.getWorldScale(new T.Vector3()).x
    for(let luot=0;luot<3;luot++){
      let cham=false
      for(const kh of k.khoi){
        const tamTay=t.ban.localToWorld(b.copy(t.tam)),r=t.r*sc
        const cuc=kh.o.worldToLocal(tamTay.clone()).sub(kh.tam),s2=kh.o.getWorldScale(a).x||1
        const le=(r*(.55+kh.le*(1-p.sat)))/s2
        const n=Math.hypot(cuc.x/(kh.ban.x+le),cuc.y/(kh.ban.y+le),cuc.z/(kh.ban.z+le))
        if(n>=1||n<1e-6)continue
        cham=true
        const dich=kh.o.localToWorld(cuc.multiplyScalar(1.02/n).add(kh.tam))
        t.vai.getWorldPosition(a)
        ngam(t,dich.sub(a).normalize())
      }
      if(!cham)break
    }
    if(p.w<1){
      t.vai.quaternion.copy(mot.copy(nghi).slerp(t.vai.quaternion,p.w));t.vai.updateMatrixWorld(true)
      if(nghiK){t.khuyu.quaternion.copy(mot.copy(nghiK).slerp(t.khuyu.quaternion,p.w));t.khuyu.updateMatrixWorld(true)}
    }
    // Lắc cổ tay quanh trục hướng về người xem: số dương là ngả bàn tay ra ngoài.
    if(p.co){nho(t.ban);xoayTG(t.ban,qa.setFromAxisAngle(truoc,(i?-1:1)*p.co*Math.min(1,p.w*2)))}
  })
  return ()=>{for(const [o,qq,pp] of luu){o.quaternion.copy(qq);o.position.copy(pp)}}
}
/** Kiểm tra: tâm bàn tay cách mặt khối đầu/thân bao nhiêu (≥ 1 là ở ngoài), dùng cho test. */
export function doTay(T,k){
  const b=new T.Vector3(),ra=[]
  k.actor.updateMatrixWorld(true)
  for(const t of k.tay)for(const kh of k.khoi){
    const cuc=kh.o.worldToLocal(t.ban.localToWorld(b.copy(t.tam)).clone()).sub(kh.tam)
    ra.push(Math.hypot(cuc.x/kh.ban.x,cuc.y/kh.ban.y,cuc.z/kh.ban.z))
  }
  return ra
}
