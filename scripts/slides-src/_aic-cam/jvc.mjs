import { sodo } from './kien-truc.mjs';
// Bố cục riêng của Java Core. Giữ nguyên khuôn cam dùng chung.
import { M, T, nv, hop, ten, so, nen, lenh, bia, trang, lamBo, beRong } from './khuon.mjs';

const { lam, nau, luc, do: red, xam } = M;
const label = (x, y, text, w, m = xam, c = 56) => T(x, y, text, { w, m, c, giua: true });
const box = (x, y, w, h, text, m) =>
  hop(x, y, w, h, { n: nen(m), v: m }) + label(x + w/2, y + h/2, text, w - 48, m);
const note = text => label(960, 876, text, 1680, nau, 46);
const arrow = (x, y, end, to = y) => ten(x, y, end, to, { day: 12 });
const join = (items, draw) => items.map(draw).join('');

function path([a, b, c, tip], symbol) {
  return join([a, b, c], (text, i) => {
    const x = 360 + 600*i, m = [lam, nau, luc][i];
    return (i ? arrow(x-345, 532, x-255) : '') +
      hop(x-230, 350, 460, 365, { v: m, n: nen(m), r: 40 }) +
      (symbol ? symbol(x,i,m) : so(i+1, x, 350, 58, m)) + label(x, symbol ? 588 : 550, text, 422, m, 62);
  }) + note(tip);
}

function pairs([a, b, c, d, tip], error = false) {
  return join([[a,b],[c,d]], ([from,to], i) => {
    const y = 260 + i*268, m = i ? luc : error ? red : lam;
    return box(145,y,650,202,from,m) + arrow(830,y+101,1050) + box(1085,y,690,202,to,m);
  }) + note(tip);
}

function bucket([small, grow, large, tree, tip]) {
  const cells = (x,y,count,m) => join(Array.from({length:count}), (_,i) =>
    hop(x+(i%(count/4))*32,y+Math.floor(i/(count/4))*30,26,24,{r:4,v:m,day:2,n:i===1 ? m : nen(m)}));
  return label(440,275,small,600,lam) + cells(380,330,16,lam) +
    arrow(760,385,1080) + label(1390,275,grow,700,lam) + cells(1265,330,32,lam) +
    label(440,555,large,600,luc) + cells(190,620,64,luc) + arrow(760,675,1080) +
    label(1390,555,tree,700,luc) +
    `<path d="M1270 753 L1390 640 L1510 753" stroke="${luc}" stroke-width="10" fill="none"/>` +
    join([[1270,753],[1390,640],[1510,753]],([x,y]) => dot(x,y,luc)) + note(tip);
}

const dot = (x,y,m) => `<circle cx="${x}" cy="${y}" r="32" fill="${m}"/>`;

function shared([a,b,c,d,object]) {
  return join([[a,b],[c,d]],([thread,stackName],i) => {
    const y = 380+i*310;
    return label(310,y,thread,400,lam) + box(545,y-91,420,182,stackName,lam) +
      arrow(1000,y,1240,485+i*100);
  }) + box(1270,375,480,320,object,luc);
}

function shapes(x,i,m) {
  if (i===2) return arrow(x-76,432,x+76);
  return hop(x-(i ? 89 : 36),396,72,72,{r:5,n:lam}) + (i ? dot(x+55,432,m) : '');
}

// Hai biến có thể trỏ cùng một đối tượng.
function refs([left, right, value, tip], shared) {
  return join([left,right], (v,i) => {
    const y = 370 + i*320;
    return box(260,y-96,390,192,v,lam) + arrow(680,y,1130,shared ? 480 + i*100 : y) +
      (shared && i ? '' : box(1160,(shared ? 530 : y)-115,500,230,value,luc));
  }) + note(tip);
}

function bars(data) {
  const rows = [];
  for (let i=0; i<data.length-1; i+=2) rows.push([data[i], data[i+1]]);
  // Hai phép đo 96M phải cùng thang để so trực tiếp giữa các slide.
  const max = rows[0][1].endsWith('M') ? 96 : Math.max(...rows.map(([,v])=>parseFloat(v)));
  const step=600/rows.length, h=Math.min(130,step*.64);
  return join(rows, ([name,value],i) => {
    const y = 208 + step*(i+.5), m = [lam,luc,nau,xam][i];
    return label(310,y,name,425,m,50) + hop(560,y-h/2,920,h,{n:M.nenXam}) +
      hop(560,y-h/2,920*parseFloat(value)/max,h,{n:m,r:12}) + label(1660,y,value,325,m,50);
  }) + note(data.at(-1));
}

// Chiều rộng mỗi đoạn tỉ lệ với số byte.
function memory([a,b,c,d,tip]) {
  const rows = [b,d].map(row => row.split('/'));
  const unit = 1280/Math.max(...rows.map(row => row.reduce((s,v) => s+parseFloat(v),0)));
  return join(rows,(row,i) => {
    let x = 460;
    const y = 376 + i*280;
    return label(260,y,[a,c][i],350) + join(row,part => {
      const w = unit*parseFloat(part), m = part.includes('header') ? lam : part.includes('pad') ? nau : luc;
      const svg = box(x,y-90,w-6,180,part,m);
      x += w;
      return svg;
    });
  }) + note(tip);
}

function stack([a,b,c,d,tip]) {
  return join([[a,b],[c,d]], ([op,values],i) => {
    const x = i ? 1350 : 570;
    return label(x,292,op,650,nau) +
      `<path d="M${x-238} 380 v380 h476 v-380" stroke="${xam}" fill="none" stroke-width="12"/>` +
      join(values.split('/'),(value,k) => box(x-214,580-176*k,428,156,value,i ? luc : lam));
  }) + arrow(870,566,1050) + note(tip);
}

function code([lines, tip]) {
  const rows = lines.split('\n');
  const w = Math.min(1740, Math.max(1120, ...rows.map(s => beRong(s,48,{mono:true})+100)));
  return lenh((1920-w)/2, 475-rows.length*42, w, rows, { c:48, h:84 }) + note(tip);
}

function list(items, final) {
  return nv(final ? 'cuongmini/mung' : 'cuongmini/viet', 390, 905, 535) +
    join(items, (s,i) => {
      const y = 580 + (i-(items.length-1)/2)*180;
      return so(i+1,795,y,52,[lam,nau,luc,xam][i]) +
        T(900,y,s,{c:54,w:910,a:'start',giua:true});
    });
}


const line = (x,y,s,w,m=xam,c=46) => T(x,y,s,{w,m,c,a:'start',giua:true});
const strip = (x,y,w,h,m) => hop(x,y,w,h,{n:m,r:14});
const mark = (x,y,w,h,s,m) => strip(x,y,w,h,m)+label(x+w/2,y+h/2,s,w-26,'white',46);

function table([tip,...rows]) {
  const height=554/rows.length;
  return join(rows,(row,i)=>{
    const [a,b,c]=row.split('/');
    const y=228+i*height;
    return strip(110,y,1700,height-8,i%2?M.nenXam:M.nenLam)+
      line(155,y+height/2,a,540,lam)+line(730,y+height/2,b,c?420:1010,xam,42)+
      (c?line(1210,y+height/2,c,540,luc,42):'');
  })+note(tip);
}

function time([tip,...events]){
  const step=1660/events.length;
  return ten(100,505,1810,505,{m:lam,day:10})+join(events,(s,i)=>{
    const [a,b]=s.split('/'),x=110+step*(i+.5),m=i===events.length-1?luc:lam;
    return dot(x,505,m)+label(x,352,a,step-20,m,48)+label(x,650,b,step-24,xam,42);
  })+note(tip);
}

function graph([tip,...rows],fork=false){
  const S=sodo();
  const nodes=join(rows,(s,i)=>{
    const [t,p]=s.split('/');
    return S.nut('n'+i,fork?(i?1410:475):360+i*600,fork&&i?340+(i-1)*310:500,t,
      {w:fork?680:475,h:212,c:46,cp:38,p,m:[lam,nau,luc][i]});
  });
  return nodes+S.day('n0','n1')+S.day(fork?'n0':'n1','n2')+note(tip);
}

function terminal([tip,...rows]){
  const h=Math.min(109,524/rows.length),y=490-rows.length*h/2;
  return hop(100,y-36,1720,h*rows.length+72,{n:M.toi})+
    join(rows,(s,i)=>{
      const [code,tag]=s.split(':::'),cy=y+h*(i+.5);
      return T(152,cy,code,{mono:true,dam:false,a:'start',giua:true,m:s.startsWith('java ')?'#ffd784':'#fff',w:tag?1160:1615,c:44,d:1})+
        (tag?mark(1360,cy-38,415,76,tag,luc):'');
    })+note(tip);
}

function parts([tip,...rows]){
  const w=1670/rows.length;
  return join(rows,(s,i)=>{
    const [k,v,p]=s.split('/'),x=125+w*i,m=[lam,nau,luc,xam,lam][i];
    return label(x+w/2,310,k,w-15,m,46)+mark(x,405,w-7,170,v,m)+label(x+w/2,680,p,w-20,xam,40);
  })+note(tip);
}

// Một khung cố định, từng bước chỉ đổi trạng thái của hàng đang xét.
function trace([tip,focus,...rows]){
  const k=Number(focus)-1;
  return join(rows,(r,i)=>{
    const [action,state,why]=r.split('/'),y=232+i*186,active=k===i,m=active?nau:i<k?luc:xam;
    return strip(115,y,1690,164,active?M.nenCam:i<k?M.nenLuc:M.nenXam)+
      so(i+1,190,y+82,44,m)+line(280,y+82,action,470,m)+
      (active?mark(780,y+25,410,114,state,m):label(985,y+82,i<k?state:'?',390,m,46))+
      line(1240,y+82,i<=k?why:'Waiting',520,m,40);
  })+note(tip);
}

function store([tip]){
  return label(492,280,'Before istore_3',675,lam)+label(1428,280,'After istore_3',675,luc)+
    join([false,true],(done,i)=>{
      const x=170+i*935;
      return box(x,355,650,162,done?'Local slot 3 holds 7':'Local slot 3 is empty',done?luc:lam)+
        box(x,609,650,162,done?'Stack is empty':'Stack holds 7',done?luc:lam);
    })+arrow(867,557,1060)+note(tip);
}
function frame([tip,step]){
  const i=+step,values=[['3'],['3','4'],['7']][i];
  const src=['int c = a + b;','return c * 2;'];
  return hop(104,220,787,552,{n:M.toi})+join(src,(s,j)=>line(160,282+j*66,s,650,'#ffd784',44))+
    join(['0: iload_1','1: iload_2','2: iadd','3: istore_3'],(s,j)=>{
      const y=460+j*83;
      return (j===i?strip(126,y-35,735,74,nau)+arrowLight(y):'')+line(265,y,s,550,'white',46);
    })+label(1360,250,'Locals: cong(3, 4)',850,lam,46)+
    join(['this','3','4','–'],(s,j)=>box(963+j*213,315,195,110,s,lam))+
    label(1380,500,'Operand stack',760,xam,46)+
    `<path d="M1110 545 v220 h540 v-220" stroke="${lam}" stroke-width="10" fill="none"/>`+
    join(values,(v,j)=>mark(1130,653-101*j,500,92,v,j===values.length-1?nau:lam))+note(tip);
}
const arrowLight=y=>ten(151,y,231,y,{m:M.trang,day:8});

function pool([tip]){
  const S=sodo();
  return label(345,285,'Constant pool',480,lam,46)+label(345,706,'invokevirtual #24',480,lam,44)+join(['#24 / Methodref','#8 / Class','#25 / NameAndType','#10 / Mau','#26 / cong','#27 / (II)I'],(s,i)=>{
    const [x,y]=[[340,505],[930,335],[930,640],[1540,295],[1540,495],[1540,695]][i];
    return S.nut(String(i),x,y,s,{w:465,h:145,c:44,m:i?i<3?nau:luc:lam});
  })+join([[0,1],[0,2],[1,3],[2,4],[2,5]],([a,b])=>S.day(String(a),String(b)))+note(tip);
}

function heap([tip,step]){
  const k=+step;
  return join(['Eden','Survivor','Old'],(t,i)=>{
    const x=133+i*600;
    return label(x+221,285,t,430,i===k?nau:lam,55)+
      hop(x,362,442,350,{v:i===k?nau:lam,n:i===k?M.nenCam:M.nenLam,day:i===k?10:4})+
      join(Array.from({length:6}),(_,j)=>{
        const X=x+21+(j%3)*136,Y=389+Math.floor(j/3)*157;
        return strip(X,Y,128,139,'white')+(j===1&&k===i?dot(X+64,Y+69,nau):'');
      })+(i?ten(x-130,525,x-28,525,{m:i===k?nau:M.nhat}):'');
  })+note(tip);
}

function tiers([tip,step]){
  const k=+step;
  return ten(130,762,1820,762,{day:7,m:xam})+join(['Interpreter','C1 · level 2','C2 · level 4'],(s,i)=>{
    const x=133+i*565,y=570-i*133;
    return strip(x,y,545,746-y,i===k?nau:i<k?lam:M.nenXam)+
      label(x+272,y+72,s,510,i<=k?'white':xam,47)+label(x+272,y-58,['First calls','315 ms','329 ms'][i],510,i===k?nau:xam,45)+
      (i ? label(x+272,y+164,i===1?'Limited counters':'Stronger optimization',510,i<=k?'white':xam,37) : '');
  })+note(tip);
}

function interview([first,second,miss]){
  return nv('reviewer/noi',335,887,475)+line(638,278,'Interview answer',1100,luc)+
    line(638,419,first,1120,xam,48)+line(638,556,second,1120,xam,48)+
    strip(598,694,1200,199,M.nenDo)+line(638,794,'Avoid: '+miss,1125,red,44);
}
function guess([q,...choices]){
  return nv('cuongmini/nghi',375,904,550)+label(1200,320,q,1160,xam,52)+
    join(choices,(s,i)=>box(665,452+i*165,1080,140,'ABC'[i]+'.  '+s,lam));
}

const draw = {
  path,cards,tree,cycle,arrays,pairs,memory,bars,stack,code,shared,bucket,store,table,time,graph,parts,terminal,trace,frame,pool,heap,tiers,interview,guess,
  fork: data=>graph(data,true),
  shapes: data=>path(data,shapes),
  mistake: data=>pairs(data,true),
  same: data=>refs(data,true),
  split: data=>refs(data,false),
  practice: items=>list(items,false),
  recap: items=>list(items,true),
};
export function lesson(key, title, pages) {
  const bai = key.slice(5).replace('-', '.');
  const deck = { key, code: 'JVC ' + bai, title, sub: 'Java Core' };
  const items = pages.map(([kind,t,...data], i) => {
    if (kind === 'cover') return bia(t,data[0],nv('cuongmini/chi',1490,905,630,{lat:true}));
    const body = draw[kind](data);
    return trang(t,`<g data-hinh="1">${body}</g>`,{ buoc: Math.min(5,Math.ceil(i*5/(pages.length-1))) });
  });
  const meta = { khoa:'Java Core', duong:'courses/java-core-chuyen-sau', chuong:bai[0]==='0'?'Sources':'JVM',
    bai, chang:['book-open','list','clock','users','flag'].map(icon => [icon]) };
  const hide = '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>';
  // Nới chữ ở phần khung cho riêng JVC và dời tên chương để chừa chỗ cho URL.
  const slides = lamBo(meta,items).map(s => ({...s,body:hide+s.body
    .replace('x="960" y="1053.0"', 'x="1390" y="1053.0"')
    .replace('x="68" y="27"', 'x="68" y="33"')
    .replace(/font-size="(25|30|36)"/g, 'font-size="44"')}));
  return {deck,slides};
}

function tree([tip,...names]){
  const S=sodo();
  return join(names,(name,i)=>{
    const level=i%3;
    return S.nut(String(i),i<3?565:1360,288+level*201,name,{w:540,h:124,m:i<3?lam:luc,c:48});
  })+join([[2,1],[1,0],[0,3],[1,4],[2,5]],([a,b])=>S.day(String(a),String(b)))+note(tip);
}
function cycle([tip,a,b,c,d]){
  const S=sodo();
  return S.nut('A',475,494,b,{w:530,h:210,p:a,c:49,cp:40,m:lam})+
    S.nut('B',1445,494,d,{w:530,h:210,p:c,c:49,cp:40,m:nau})+
    ten(760,438,1160,438,{m:red})+ten(1160,565,760,565,{m:red})+
    label(960,360,'Waits for B',410,red,44)+label(960,650,'Waits for A',410,red,44)+note(tip);
}
function arrays([tip]){
  return label(430,280,'int[3][3]',545,lam)+join([0,1,2],(_,i)=>{
    const y=387+i*145;
    return box(210,y-60,440,120,'Row '+i,lam)+arrow(680,y,1010)+
      join([0,1,2],(_,j)=>box(1040+j*199,y-60,184,120,'int',luc));
  })+label(1330,280,'Three separate arrays',720,luc,46)+note(tip);
}

function cards([tip]){
  return label(575,282,'Old array',700,lam)+
    join(Array.from({length:6}),(_,i)=>box(108+155*i,390,146,162,i===4?'Link':'',i===4?nau:lam))+
    ten(802,384,1360,372,{cong:90,day:10})+box(1380,274,425,196,'Young object',luc)+
    join(Array.from({length:6}),(_,i)=>strip(108+155*i,616,146,65,i===4?nau:M.nenXam))+
    label(800,745,'Dirty card',460,nau)+ten(801,556,801,610,{m:nau,day:7})+
    label(1510,638,'Write barrier marks the card',610,xam,44)+note(tip);
}
