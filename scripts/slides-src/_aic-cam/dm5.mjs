// SWP391 — mỗi hình là một phần của tài liệu, màn hình hoặc cuộc trao đổi.
import { M, T, nv, hop, so, nen, bia, trang, lamBo } from './khuon.mjs';

const {lam:blue,nau:orange,luc:green,do:red,xam:ink}=M;
const white='#fff', grey='#edf1f5', border='#ccd7df';
const colors=[blue,orange,green,'#705398','#14777b'];
const each=(a,f)=>a.map(f).join('');
const rect=(x,y,w,h,n=white,v,r=16)=>hop(x,y,w,h,{n,v,r});
const text=(x,y,s,w,m=ink,c=46,a='middle')=>T(x,y,s,{w,m,c,a,giua:true});
const left=(x,y,s,w,m,c)=>text(x,y,s,w,m,c,'start');
const tag=(x,y,w,h,s,m)=>rect(x,y,w,h,m)+text(x+w/2,y+h/2,s,w-24,white,43);
const note=s=>text(960,889,s,1640,orange,46);
const rule=(x,y,w)=>rect(x,y,w,3,border,undefined,0);
const tick=(x,y,on)=>rect(x,y,52,52,on?green:white,on?green:border,9)+
  (on?'<path d="M'+(x+10)+' '+(y+25)+' l12 12 21 -24" fill="none" stroke="white" stroke-width="7"/>':'');

function sheet([head,...rows]){
  const columns=head.split('/'),w=1680/columns.length,h=470/rows.length;
  return rect(120,220,1680,566,white,border)+rect(120,220,1680,92,blue)+
    each(columns,(s,i)=>text(120+(i+.5)*w,266,s,w-32,white,44))+
    each(rows,(r,i)=>{
      const y=315+i*h;
      return each(r.split('/'),(s,j)=>{
        const x=120+j*w,on=s.startsWith('*');
        return rect(x+2,y,w-4,h-4,on?M.nenCam:i%2?grey:white,undefined,7)+
          text(x+w/2,y+h/2,on?s.slice(1):s,w-30,on?orange:j?ink:blue,j?42:44);
      });
    });
}

// Điền lần lượt từng dòng, giữ nguyên vị trí các trường còn lại.
function form([step,heading,...fields]){
  const h=460/fields.length;
  return rect(171,216,1578,580,white,border)+tag(199,237,1522,90,heading,blue)+
    each(fields,(s,i)=>{
      const [name,value]=s.split('/'),k=+step,active=i===k-1,y=338+i*h;
      return left(230,y+h/2,name,430,active?orange:blue,44)+
        rect(675,y+4,1040,h-12,active?M.nenCam:grey,active?orange:undefined)+
        (k===0||i<k?left(710,y+h/2,value,970,active?orange:ink,45):rule(720,y+h/2+13,937));
    });
}
function board([step,name,owner,proof]){
  const k=+step,w=425;
  return each(['Ready','In progress','Review','Done'],(s,i)=>{
    const x=110+i*w,m=i===k?orange:blue;
    return rect(x,234,w-12,536,i===k?M.nenCam:grey)+text(x+206,302,s,380,m,47)+rule(x+24,361,364)+
      (i===k?rect(x+23,390,365,333,white,m)+tag(x+47,415,316,74,owner,m)+
        text(x+205,568,name,329,ink,46)+rule(x+48,636,312)+text(x+205,680,proof,322,m,35):
        rect(x+34,405,343,110,'#f6f8fa',border)+rule(x+57,444,271)+rule(x+57,476,169));
  });
}
function chat(rows){
  const h=584/rows.length;
  return each(rows,(row,i)=>{
    const [who,s]=row.split('/'),m=colors[i],x=i%2?308:112,y=214+i*h;
    return rect(x,y,1490,h-12,nen(m),m,32)+tag(x+18,y+13,291,h-38,who,m)+left(x+350,y+h/2-5,s,1115,ink,45);
  });
}
function edit([old,now,why]){
  return each([[old,red,'Draft'],[now,green,'Revision']],([s,m,name],i)=>{
    const y=226+i*201;
    return rect(125,y,1670,181,nen(m),m)+tag(146,y+29,308,122,name,m)+left(510,y+90,s,1246,ink,48);
  })+left(155,725,'Review note',340,orange,44)+left(510,725,why,1266,ink,44);
}
function checklist([name,...items]){
  const h=450/items.length;
  return rect(210,215,1500,570,white,border)+left(273,280,name,1340,blue,52)+rule(260,337,1400)+
    each(items,(s,i)=>{
      const y=342+(i+.5)*h;
      return tick(276,y-26,s.startsWith('*'))+left(372,y,s.replace(/^\*/,''),1260,ink,46);
    });
}
function memo([name,quote,author,comment]){
  return rect(116,231,1010,535,'#fff6dc',M.vien)+left(185,312,name,875,orange,45)+rule(185,375,857)+
    T(184,557,quote,{c:54,w:855,d:4,giua:true,a:'start'})+
    rect(1185,315,608,405,M.nenLam,blue)+tag(1214,341,546,82,author,blue)+
    T(1489,553,comment,{c:46,w:538,d:4,giua:true});
}
function ticket([id,status,title,...items]){
  const h=315/items.length;
  return rect(180,220,1560,574,white,border)+tag(224,253,540,82,id,blue)+tag(1190,253,502,82,status,orange)+
    left(232,410,title,1440,ink,52)+rule(225,466,1465)+each(items,(s,i)=>{
      const y=469+(i+.5)*h,[k,v]=s.split('/');
      return left(235,y,k,380,blue,42)+left(650,y,v,1020,ink,44);
    });
}
function clock(rows){
  const h=565/rows.length;
  return each(rows,(s,i)=>{
    const [when,action,proof]=s.split('/'),y=223+i*h,m=colors[i];
    return left(137,y+h/2,when,348,m,45)+rect(520,y+6,1250,h-12,grey)+rect(520,y+6,20,h-12,m)+
      left(578,y+h/2,action,546,ink,46)+text(1452,y+h/2,proof,568,m,42);
  });
}
function wire([head,label,value,button,state]){
  return rect(126,220,1668,573,white,blue,26)+rect(126,220,1668,107,blue)+
    each(['#fa897f','#ffcc65','#74d5aa'],(m,i)=>rect(168+i*53,255,33,33,m))+
    left(385,274,head,1290,white,48)+left(204,410,label,800,blue,46)+
    rect(204,466,842,101,grey,border)+left(239,516,value,776,ink,48)+
    (state.includes(' · ')?left(205,611,state.split(' · ')[1],865,red,40):'')+tag(204,658,535,100,button,blue)+
    rect(1116,380,607,354,M.nenCam)+text(1419,458,'Screen state',520,orange,46)+
    T(1419,599,state,{w:536,c:48,d:3,giua:true});
}
function timeline([title,...items]){
  const w=1596/items.length;
  return left(165,288,title,1576,blue,51)+rule(163,502,1592)+each(items,(r,i)=>{
    const [v,s]=r.split('/'),x=160+(i+.5)*w,m=colors[i];
    return text(x,404,v,w-29,m,46)+rect(x-19,484,38,38,m)+rect(x-w/2+6,560,w-12,177,nen(m),m)+text(x,650,s,w-42,ink,44);
  });
}
function guess([q,...choices]){
  return nv('cuongmini/nghi',375,904,550)+text(1200,314,q,1160,ink,52)+
    each(choices,(s,i)=>rect(665,453+i*164,1080,140,M.nenLam,blue)+text(1205,523+i*164,'ABC'[i]+'. '+s,1008,blue,47));
}
function interview([a,b,c]){
  return nv('reviewer/noi',335,887,475)+left(638,278,'Sample answer',1100,green)+
    left(638,419,a,1120,ink,48)+left(638,556,b,1120,ink,48)+
    rect(598,694,1200,199,M.nenDo)+left(638,794,'Avoid: '+c,1125,red,44);
}
function list(items,final){
  return nv(final?'cuongmini/mung':'cuongmini/viet',390,905,535)+each(items,(s,i)=>{
    const y=580+(i-(items.length-1)/2)*180;
    return so(i+1,795,y,52,colors[i])+left(900,y,s,910,ink,52);
  });
}
// Các đoạn cùng dùng một trục, đầu và cuối là hai biên trong lịch mẫu.
function ranges([name,...rows]){
  const x=n=>610+29*n;
  return left(151,255,name,1560,blue,50)+each(rows,(r,i)=>{
    const [label,a,b]=r.split('/'),y=360+98*i,m=colors[i];
    return left(151,y,label,428,m,44)+rule(x(0),y,x(30)-x(0))+
      rect(x(a),y-17,x(b)-x(a),34,m)+text(1650,y,a+'–'+b+'%',275,m,44);
  });
}
// UML — Hai quan hệ có hướng ngược nhau.
function relations([base,required,optional]){
  const oval=(x,y,s,m)=>`<ellipse cx="${x}" cy="${y}" rx="330" ry="117" fill="${nen(m)}" stroke="${m}" stroke-width="4"/>`+text(x,y,s,530,m,45);
  const arrow=(x,y,dir)=>`<path d="M${x} ${y} h${dir*300}" stroke-dasharray="15 10" stroke="${ink}" stroke-width="5"/><path d="M${x+dir*300} ${y} m${-24*dir} -18 l${24*dir} 18 -${24*dir} 18" fill="none" stroke="${ink}" stroke-width="5"/>`;
  return oval(455,350,base,blue)+oval(1465,350,required,green)+
    oval(455,665,base,blue)+oval(1465,665,optional,orange)+arrow(810,350,1)+arrow(1110,665,-1)+
    text(960,287,'«include»',335,green,44)+text(960,609,'«extend»',335,orange,44)+
    text(960,410,'Required',321,ink,40)+text(960,730,'Conditional',330,ink,40);
}
// Giữ các trường cố định khi thay đổi trạng thái kiểm tra khung giờ.
function booking([state,message]){
  const m={Loading:blue,Available:green,Conflict:orange}[state];
  const input=(x,y,w,label,value)=>left(x,y,label,w,ink,41)+rect(x,y+39,w,95,grey,border)+left(x+23,y+85,value,w-50,blue,46);
  return rect(138,214,1644,598,white,border)+tag(165,234,1590,84,'S22 · Create Reservation',blue)+
    input(207,378,719,'Lab','IoT Lab A102')+input(207,596,334,'Start','09:00')+input(590,596,336,'End','11:00')+
    input(994,378,719,'Date','2026-10-20')+rect(994,555,719,192,nen(m),m)+
    text(1353,605,state,652,m,48)+text(1353,686,message,670,ink,43);
}
// Cắt ngang các cột liên quan trong RTM, định vị bước mới bằng màu cam.
function trace([step,heading,caption,...fields]){
  const w=1680/fields.length;
  return left(126,278,heading,1640,blue,50)+each(fields,(s,i)=>{
    const [label,v]=s.split('/'),x=120+w*i,k=+step;
    return rect(x,370,w-4,119,blue)+text(x+w/2,430,label,w-20,white,41)+
      rect(x,495,w-4,153,i===k?M.nenCam:grey)+text(x+w/2,572,i<=k?v:'—',w-16,i===k?orange:ink,46);
  })+left(129,753,caption,1640,blue,44);
}
const art={trace,booking,relations,ranges,sheet,form,board,chat,edit,checklist,memo,ticket,clock,wire,timeline};
const special={guess,interview,practice:a=>list(a,false),recap:a=>list(a,true)};
export function lesson(key,title,pages){
  const bai=key.slice(5).replace('-','.');
  const deck={key,code:'DM5 '+bai,title,sub:'SWP391 project'};
  const items=pages.map(([kind,t,...args],i)=>{
    if(kind==='cover')return bia(t,args[0],nv('cuongmini/chi',1490,905,630,{lat:true}));
    const body=special[kind]?special[kind](args):art[kind](args.slice(1))+note(args[0]);
    return trang(t,'<g data-hinh="1">'+body+'</g>',{buoc:Math.ceil(i*5/(pages.length-1))});
  });
  const meta={khoa:'SWP391 project',duong:'courses/du-an-mot-minh-5-vai',chuong:bai.startsWith('1.')?'Five roles':'Requirements',bai,
    chang:['book-open','list','clock','users','flag'].map(icon=>[icon])};
  const hide='<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>';
  const slides=lamBo(meta,items).map(s=>({...s,body:hide+s.body
    .replace('x="960" y="1053.0"','x="1370" y="1053.0"')
    .replace('x="68" y="27"','x="68" y="33"')
    .replace(/font-size="(25|30|36)"/g,'font-size="42"')}));
  return {deck,slides};
}
