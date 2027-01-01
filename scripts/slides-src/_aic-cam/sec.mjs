// The chapter names follow the English titles in web-security, including section zero.
import { lesson as core } from './jvc.mjs';
import { M,T,hop,ten,nen,so,nv,trang,lamBo,beRong } from './khuon.mjs';

export const chapters = [
  'Security as a developer skill','Injection','Cross-site scripting (XSS)','Broken access control',
  'Authentication and sessions','CSRF, CORS and clickjacking','Server-side request forgery and file uploads',
  'Secrets and configuration','Supply chain and dependencies','Logging, monitoring and incident response',
  'Security review for your project','Capstone: break and fix an app',
];
const {lam:B,luc:G,nau:O,xam:K,do:R,cam:C}=M,W='#fff',L='#ebe4dc';
const map=(a,f)=>a.map(f).join('');
const label=(x,y,s,w,m=K,c=48,d=2)=>T(x,y,s,{w,c,m,d,giua:true});
const slab=(x,y,w,h,m,s,c=48,fill=false)=>hop(x-w/2,y-h/2,w,h,{v:m,n:fill?m:nen(m),day:5})+label(x,y,s,w-34,fill?W:m,c);
const arrow=(x,y,u,v,m=B)=>ten(x,y,u,v,{m,day:10});
const line=(x,y,u,v,m=B,d=6)=>`<path d="M${x} ${y} L${u} ${v}" stroke="${m}" stroke-width="${d}"/>`;
const ring=(x,y,r,m,n=W)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${m}" stroke-width="7" fill="${n}"/>`;
const tip=s=>label(960,879,s,1680,O,48);
const frame=(x,y,w,h)=>hop(x,y,w,h,{v:L,n:W,r:28,day:5});
function timeline([a,b,c,d]){
  return label(350,259,a,490,B)+label(1570,259,b,490,G)+
    map([350,1570],x=>line(x,330,x,769,L,12))+
    map([c,d],(s,i)=>{const y=460+i*238,m=i?G:B;
      return ring(350,y,17,m)+ring(1570,y,17,m)+arrow(i?1540:380,y,i?380:1540,y,m)+label(960,y-76,s,1040,m,52);});
}
function gate([a,b,c,d]){
  return slab(328,508,440,190,B,a)+arrow(570,508,705,508)+
    `<path d="M925 287 L1150 508 925 729 700 508Z" fill="${nen(O)}" stroke="${O}" stroke-width="7"/>`+
    label(925,507,b,330,O,48)+map([c,d],(s,i)=>{const y=i?658:358,m=i?R:G;
      return arrow(1060,i?609:407,1305,y,m)+slab(1556,y,470,175,m,s)+label(1218,y+(i?76:-76),i?'No':'Yes',178,m,40);});
}
function matrix([a,b,c,d]){
  return frame(154,239,1612,520)+map(['Subject','Requested action','Decision'],(s,i)=>label([447,993,1537][i],317,s,525,B,41))+
    line(180,382,1740,382,L)+line(180,565,1740,565,L)+
    map([a,c],(s,i)=>{const y=473+i*185;
      return label(447,y,s,514)+label(993,y,i?d:b,512)+slab(1537,y,348,104,i?R:G,i?'Deny':'Allow',48,true);});
}
function fork([a,b,c,d]){
  return label(960,253,a,1430,B,53)+slab(960,416,785,143,O,b,51)+
    map([c,d],(s,i)=>{const x=i?1420:500,m=i?G:B;
      return arrow(960+(i?180:-180),501,x,596,m)+slab(x,689,764,145,m,s,48);});
}
function check([a,b,c,d]){
  return frame(128,243,1664,526)+label(952,319,a,1500,B,54)+
    map([b,c,d],(s,i)=>{const y=450+i*125,m=i===2?G:B;
      return line(182,y-64,1734,y-64,L,4)+ring(263,y,32,m)+line(245,y,261,y+15,m,7)+line(260,y+15,284,y-17,m,7)+label(1000,y,s,1300,m,47);});
}
function compare([a,b,c,d]){
  return map([a,c],(s,i)=>{const x=508+i*900,m=i?G:R;
    return frame(x-396,245,792,530)+label(x,324,i?'After the fix':'Before the fix',704,m,42)+
      label(x,447,s,713,K,51)+arrow(x,518,x,601,m)+slab(x,680,699,135,m,i?d:b,48,true);});
}
function quiz([a,b,c,d]){
  return nv('tutor/nghi',325,794,485)+label(1170,278,a,1180,B,48)+map([b,c,d],(s,i)=>so('ABC'[i],674,447+i*132,43,B)+label(1270,447+i*132,s,1040,K,48));
}
function interview([a,b,c]){
  return nv('cuongmini/chi',336,798,500)+label(1170,275,'Model answer',1124,G,44)+
    label(1170,435,a,1146,K,54,3)+line(608,592,1740,592,L)+label(1170,665,'Loses points',1100,R,42)+label(1170,754,b,1150,R,48);
}
function evidence([cmd,count,topic]){
 const sep=cmd.lastIndexOf(' '),parts=beRong(cmd,40,{mono:true})>1490?[cmd.slice(0,sep),cmd.slice(sep+1)]:[cmd];
 return hop(125,230,1670,531,{n:'#203751',r:35})+label(960,296,topic,1470,'#a9e5ff',44)+
  map(parts,(s,i)=>T(196,402+i*64,s,{w:1530,c:40,d:1,mono:true,m:W,a:'start'}))+
  line(190,525,1730,525,B,3)+map(['tests '+count,'pass '+count,'fail 0'],(s,i)=>label(425+i*535,647,s,469,i?'#92edbe':W,61));
}
function answer([letter,good,other,bad]){
 return ring(389,505,160,G,nen(G))+label(389,505,letter,203,G,139)+
    label(1146,285,'Correct decision',1080,G,46)+slab(1146,430,1130,172,G,good,54,true)+
    label(1146,598,'Tempting choice '+other,1100,R,42)+label(1146,710,bad,1060,K,51);
}
function batch([a,b,c,d]){
  return frame(100,265,775,500)+label(487,333,'One deletion request',722,B,46)+
    map([a,b],(s,i)=>{
      const y=470+i*175,m=i?R:B;
      return slab(310,y,342,130,m,s,46)+label(670,y,i?d:c,352,m,42);
    })+
    arrow(896,551,1045,551,O)+slab(1280,551,442,185,O,'Check all owners',49,true)+
    line(1510,551,1610,551,R,10)+line(1610,492,1610,610,R,14)+
    label(1754,551,'No writes',236,R,46);
}

const ink='#172d45',soft='#f2f6fb';
const text=(x,y,s,w,c=43,m=K)=>T(x,y,s,{a:'start',c,w,d:1,m,giua:true});
const rect=(x,y,w,h,n,r=18)=>hop(x,y,w,h,{n,r});
const dots=(x,y)=>map([R,C,G],(m,i)=>ring(x+40*i,y,9,m,m));
const screen=([app,a,v,b,u,msg])=>frame(145,222,1630,562)+
  rect(147,224,1626,92,soft)+dots(205,269)+label(960,270,app,1200,B,43)+
  map([[a,v],[b,u]],([key,value],i)=>{
    const y=414+i*145;
    return text(245,y,key,395,43)+hop(650,y-55,1000,110,{v:'#cbd9e6',day:3})+
      text(691,y,value,915,47,B);
  })+rect(235,662,1445,90,nen(O))+label(960,707,msg,1360,O,45);

function records([name,header,...rows]){
  const cols=header.split('|'),w=1640/cols.length,h=383/rows.length;
  return text(145,249,name,1620,47,B)+rect(128,303,1664,95,ink)+
    map([header,...rows],(s,i)=>{
      const y=i?407+(i-.5)*h:350;
      return (i?rect(128,y-h/2,1664,h-5,i===rows.length?nen(O):soft,8):'')+
        map(s.split('|'),(v,j)=>label(140+w*(j+.5),y,v,w-36,i===0?W:i===rows.length?O:K,i?44:39));
    });
}
function tree([root,a,b,c,d,before='Before the fix',after='After the fix']){
  return label(960,247,root,1450,B,48)+map([[a,b],[c,d]],([node,child],i)=>{
    const x=160+i*842,m=i?G:R;
    return frame(x,325,755,448)+text(x+60,404,i?after:before,656,43,m)+
      line(x+55,461,x+702,461,L)+text(x+58,523,node,652,46)+
      line(x+98,568,x+98,670,m)+line(x+98,670,x+162,670,m)+
      slab(x+430,670,524,116,m,child,42);
  });
}

// Wrap only at display time. Keep source lines and highlight ranges in the deck.
function wrap(s,limit,focus){
  const out=[];
  while(s.length>limit){
    const boundary=Math.max(...[' ', ',', ')', '(', ';', ':', '/', '='].map(ch=>s.lastIndexOf(ch,limit-1)))+1;
    let n=boundary>limit*.34?boundary:limit;
    if (n===limit && /[a-zA-Z0-9_]/.test(s[n-1]) && /[a-zA-Z0-9_]/.test(s[n])) {
      const i=s.slice(0,n).search(/[a-zA-Z0-9_]+$/);
      if (i>0) n=i;
    }
    const start=s.indexOf(focus);
    if(start>0 && start<n && start+focus.length>n)n=start;
    out.push(s.slice(0,n));s=s.slice(n);
  }
  return out.concat(s);
}
function snippet(source,focus,x,y,w,h,mode,keepDelimiters=false){
  const light=mode==='patch'||mode==='response',numbered=mode==='editor'||mode==='patch';
  const margin=numbered?105:42,lines=source.split('\n');
  let size=46,parts;
  for(;size>=30;size-=2){
    parts=lines.flatMap((l,i)=>wrap(l,Math.floor((w-margin-40)/(size*.61)),focus).map((s,j)=>({s,n:j?'':i+1})));
    // Keep a closing delimiter with its expression if a smaller size fits.
    if(keepDelimiters && size>30 && parts.some(({n,s})=>!n && /^[^\w\s]{1,3}$/.test(s)))continue;
    if(parts.length<=9&&parts.length*size*1.43<=h)break;
  }
  if(size<30)throw Error(source);
  const accent=mode==='editor'?'#ffb696':light?G:'#97ebca';
  const step=Math.min(80,h/parts.length);
  if (!parts.some(part => part.s.includes(focus))) throw Error('Missing highlight: '+focus);
  return '<g data-sec-code="1">'+map(parts,({s,n},i)=>{
    const cy=y+h/2+(i-(parts.length-1)/2)*step,at=s.indexOf(focus),left=x+margin;
    let row=n&&numbered?T(x+49,cy,n,{c:34,giua:true,m:light?B:'#a7bed7'}):'';
    if(at>=0&&focus){
      const start=left+beRong(s.slice(0,at),size,{mono:true});
      row+=rect(start-4,cy-size*.65,beRong(focus,size,{mono:true})+8,size*1.36,light?'#c6efda':mode==='editor'?'#814028':'#18565b',5);
    }
    return row+T(left,cy,s,{a:'start',c:size,m:at>=0&&focus?accent:light?ink:W,giua:true,mono:true});
  })+'</g>';
}
function code(kind,[file,raw,focus,note],keepDelimiters){
  const dev=kind==='editor';
  const w=1720,x=100;
  if(kind==='patch')return rect(x,225,w,555,soft)+
    rect(x,225,378,555,G)+label(289,398,file,322,W,44,4)+
    line(163,505,415,505,'#addec9',3)+label(289,636,note,322,W,37,5)+
    snippet(raw,focus,486,245,1325,514,kind,keepDelimiters);
  if(kind==='response')return frame(x,221,w,567)+rect(x+4,224,21,560,B)+
    text(183,298,file,1560,46,B)+line(186,353,1746,353,L)+
    snippet(raw,focus,136,365,1650,325,kind,keepDelimiters)+label(960,731,note,1580,O,43);
  return rect(x,212,w,584,ink)+
    rect(x,212,w,88,dev?B:'#304a65')+(dev?'':dots(160,258))+
    text(dev?161:315,255,file,dev?1580:1430,41,W)+
    snippet(raw,focus,x,312,w,360,kind,keepDelimiters)+
    line(150,691,1770,691,'#476682',3)+label(960,743,note,1580,'#ffd09e',42);
}
function delta([before,after,a,b,first='Before',second='After']){
  return map([before,after],(raw,i)=>{
    const y=221+301*i;
    return rect(94,y,1732,265,i?soft:ink)+rect(94,y,235,265,i?G:R)+
      label(211,y+130,i?second:first,215,W,43)+snippet(raw,i?b:a,341,y+10,1470,245,i?'response':'editor');
  });
}
// A decision is tied to a specific observation, with the alternative below it.
function verdict([pick,why,miss,reason]){
  return frame(135,231,1650,543)+map([[pick,why],[miss,reason]],([choice,detail],i)=>{
    const y=369+260*i,m=i?R:G;
    return rect(165,y-103,425,206,nen(m))+label(377,y,choice,382,m,48,3)+
      label(1174,y,detail,1060,K,49,3);
  })+line(183,500,1740,500,L,4);
}
function review([name,...checks]){
  return frame(137,214,1646,586)+rect(138,214,1644,112,ink)+
    text(200,270,'Pull request',370,43,'#abe7ff')+label(1115,270,name,1150,W,48)+
    map(checks,(item,i)=>{
      const [action,result]=item.split('|'),y=412+i*145;
      return hop(211,y-29,58,58,{r:8,v:G,day:5,n:nen(G)})+
        line(222,y,237,y+16,G,7)+line(237,y+16,261,y-17,G,7)+
        label(662,y,action,710,K,43)+label(1392,y,result,670,G,43)+
        (i<2?line(187,y+70,1733,y+70,L,3):'');
    });
}
function ledger([name,...rows]){
  return rect(115,213,1690,578,soft)+rect(115,213,429,578,ink)+
    label(330,500,name,350,W,51,5)+map(rows,(r,i)=>{
      const [key,value]=r.split('|'),y=315+i*187;
      return label(795,y,key,430,B,44)+label(1400,y,value,723,i===2?O:K,48)+
        (i<2?line(587,y+94,1760,y+94,'#d2deed',4):'');
    });
}
function clickView([front,back,point]){
  return map([[front,B,'What An saw'],[back,R,'What received the click']],([name,color,heading],i)=>{
    const x=121+i*870;
    return frame(x,224,808,539)+rect(x+3,227,802,99,soft)+dots(x+50,275)+label(x+470,275,heading,610,color,41)+
      label(x+404,410,i?'LabFlow · Booking 42':'Voucher page',732,K,48)+
      slab(x+404,548,688,132,color,name,46,true)+
      `<path d="M${x+512} 575 l17 92 22 -27 36 -4Z" fill="white" stroke="${ink}" stroke-width="7"/>`+
      label(x+404,707,point,712,color,40);
  });
}
function layers([first,second,visible,heading='Saved image layers']){
  return frame(120,213,1680,580)+label(560,294,heading,780,B,46)+
    rect(174,370,787,127,nen(O))+label(568,432,second,740,O,43)+
    line(567,500,567,554,L,14)+rect(174,558,787,149,ink)+label(567,631,first,726,W,43)+
    arrow(985,526,1140,526,B)+rect(1176,302,550,405,soft)+
    label(1451,384,'Container view',501,B,46)+line(1216,455,1688,455,L)+
    label(1451,563,visible,485,K,46,3);
}
function worksheet([name,...rows]){
  return frame(130,217,1660,578)+rect(133,220,1654,95,ink)+
    text(198,266,name,1450,45,W)+map(rows,(item,i)=>{
      const [key,value]=item.split('|'),y=398+i*147;
      return text(190,y,key,520,44,B)+rect(744,y-55,981,110,i===rows.length-1?nen(O):soft)+
        text(790,y,value,884,42,i===rows.length-1?O:K);
    });
}
function trail([a,b,c,d,...steps]){
  return line(234,495,1670,495,L,18)+map([a,b,c,d],(s,i)=>{
    const x=303+i*438,m=i===3?O:B;
    return ring(x,495,26,m,nen(m))+line(x,521,x,584,m,4)+
      label(x,380,s,393,m,48,3)+label(x,650,steps[i]??['Source','Boundary','Decision','Evidence'][i],370,K,40);
  });
}
const draw={trail,worksheet,layers,clickView,verdict,review,ledger,screen,records,tree,delta,answer,timeline,gate,matrix,fork,check,compare,quiz,interview,evidence,batch};
const hide='<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>';
export function lesson(key,title,pages){
  const [,chapter,n]=key.match(/^sec-(\d\d)-(\d+)$/),bai=Number(chapter)+'.'+n;
  const course='Web Security',name=chapters[Number(chapter)];
  if(!name)throw Error(key);
  const cover=core(key,title,[pages[0]]).slides[0];
  const items=pages.slice(1).map(([kind,t,caption,...args],i)=>{
    const body=draw[kind]?draw[kind](args):code(kind,args,Number(chapter)>=4);
    return trang(t,'<g data-hinh="1">'+body+tip(caption)+'</g>',{buoc:i<4?1:i<pages.length-6?2:3});
  });
  const inside=lamBo({khoa:course,duong:'courses/web-security',chuong:name,bai,chang:[['book-open'],['list'],['flag']]},items);
  const slides=[cover,...inside].map((s,i)=>{
    const footer=text(46,1044,'cuongthai.com/courses/web-security',688,36,'#ffe9d6')+
      label(905,1044,course,303,W,36,1)+label(['06','09'].includes(chapter)?1424:1435,1044,name,['06','09'].includes(chapter)?768:706,W,36,1)+T(1856,1057,i+1,{c:39,m:W});
    const body=(i?hide:'')+s.body.replace(/(<rect y="1008"[^>]+\/>).*?<\/svg>/s,'$1'+footer+'</svg>')
      .replace('Java Core · Lesson',course+' · Lesson').replace('font-size="25"','font-size="36"')
      .replace('font-size="30" font-weight="800"','font-size="36" font-weight="800"');
    if(/undefined|NaN|\[object/.test(body)||!body.includes(footer))throw Error(key+' '+(i+1));
    return {...s,kind:pages[i][0],body};
  });
  return {deck:{key,title,code:'SEC '+bai,sub:course},slides};
}
