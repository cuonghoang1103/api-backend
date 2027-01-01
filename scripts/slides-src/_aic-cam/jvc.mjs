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
      return T(152,cy,code,{mono:true,dam:false,a:'start',giua:true,m:s.startsWith('java ')?'#ffd784':'#fff',w:tag?1160:1615,c:code.length>65?35:tag&&code.length>=50?36.5:44,d:1})+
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

const draw = { commandRoute,mockClock,lruState,queueState,sampleStack,cacheLine,retention,owners,readings,layers,carrier,waitLoop,
  treeify,diBeans,txRows,casValue,moveBin,keysTree,recency,splitBin,binChain,binTree,arrayEdit,slots,movedKey,path,cards,tree,cycle,arrays,pairs,memory,bars,stack,code,shared,bucket,store,table,time,graph,parts,terminal,trace,frame,pool,heap,tiers,interview,guess,
  fork: data=>graph(data,true),
  shapes: data=>path(data,shapes),
  mistake: data=>pairs(data,true),
  same: data=>refs(data,true),
  split: data=>refs(data,false),
  practice: items=>list(items,false),
  recap: items=>list(items,true),
};
export function lesson(key, title, pages) {
  const bai = key.slice(4).replace(/^0/, '').replace('-', '.');
  const deck = { key, code: 'JVC ' + bai, title, sub: 'Java Core' };
  const items = pages.map(([kind,t,...data], i) => {
    if (kind === 'cover') return bia(t,data[0],nv('cuongmini/chi',1490,905,630,{lat:true}));
    const body = draw[kind](data);
    return trang(t,`<g data-hinh="1">${body}</g>`,{ buoc: Math.min(5,Math.ceil(i*5/(pages.length-1))) });
  });
  const meta = { khoa:'Java Core', duong:'courses/java-core-chuyen-sau', chuong:{0:'Sources',1:'JVM',2:'Data types',3:'Collections',4:'Generics',5:'I/O',6:'Streams',7:'Versions',8:'Threads',9:'Concurrency',10:'Concurrency',11:'Patterns',12:'Performance',13:'Interviews',14:'CTCache'}[bai.split('.')[0]],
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

// Một dãy ô theo chỉ số. Dấu * đánh dấu ô đang thay đổi, dấu - là ô trống.
function slots([tip,...rows]) {
  return join(rows,(r,i)=>{
    const [name,...cells]=r.split('/'), y=505+(i-(rows.length-1)/2)*184, w=1250/cells.length;
    return line(108,y,name,395,lam,44)+join(cells,(s,j)=>{
      const x=542+j*w,active=s.startsWith('*');
      return active?mark(x,y-68,w-10,136,s.slice(1),nau):box(x,y-68,w-10,136,s==='-'?'':s,s==='-'?M.nhat:lam);
    });
  })+note(tip);
}

function movedKey([tip,step]){
  const k=+step;
  return label(960,263,k?'Key: role=admin, active=true':'Key: role=admin',1500,k===1?nau:lam,48)+
    join(Array.from({length:16}),(_,i)=>{
      const x=105+i*107;
      return label(x+47,386,i,100,xam,36)+(i===5||k===2&&i===12?mark(x,438,95,115,i===5?'K':'?',i===5?lam:nau):strip(x,438,95,115,M.nenXam));
    })+ten(687,566,687,643,{m:lam})+box(248,658,870,120,'Stored hash 835862677',lam)+
    (k===2?ten(1436,566,1436,643)+box(1160,658,590,120,'Find: −940409748',nau):'')+note(tip);
}

function arrayEdit([tip,step]){
  const k=+step, data=[['A','B','C','D','E'],['A','C','D','E'],['A','X','C','D','E']][k];
  return label(960,280,['Original list','After remove(1)','After add(1, "X")'][k],1300,nau,54)+
    join(Array.from({length:8}),(_,j)=>{
      const x=125+j*210;
      return label(x+94,402,j,185,xam,38)+
        (j===1?mark(x,464,190,159,data[j],nau):box(x,464,190,159,data[j]??'null',data[j]?lam:M.nhat));
    })+label(960,728,'Size '+data.length+'   ·   Capacity 8',1180,lam,48)+note(tip);
}

// Bảng là mảng đầu ngăn. Các nút tiếp theo nằm ngoài mảng.
function binChain([tip,head,index,action,...keys]){
  return label(960,253,head,1570,lam,49)+join(Array.from({length:16}),(_,i)=>{
    const x=111+i*107;
    return label(x+46,350,i,100,xam,38)+(i===+index?mark(x,399,93,101,'•',nau):strip(x,399,93,101,M.nenXam));
  })+ten(157+107*index,507,424,620,{day:8,m:nau})+
    join(keys,(s,i)=>{
      const x=328+i*260;
      return (i?ten(x-65,692,x-10,692,{day:8,m:lam}):'')+
        (s.startsWith('*')?mark(x,632,186,120,s.slice(1),nau):box(x,632,186,120,s,lam));
    })+label(1425,690,action,670,luc,44)+note(tip);
}

function splitBin([tip,step]){
  const k=+step,keys=['5','21','37','53','69','101'];
  return join(['16 slots','hash & 16','32 · bin 5','32 · bin 21'],(s,i)=>{
    const y=279+i*147;
    return line(120,y,s,320,i===k?nau:lam,45)+join(keys,(v,j)=>{
      const hi=j===1||j===3,x=445+j*230;
      const on=i<=k&&(i<2||hi===(i===3)),val=i===1?(hi?'16':'0'):v;
      return on?mark(x,y-53,175,106,val,i===k?nau:hi?luc:lam):strip(x,y-53,175,106,M.nenXam);
    });
  })+note(tip);
}

function binTree([tip,head,root,left,right,foot]){
  const S=sodo();
  return label(960,249,head,1560,nau,47)+
    S.nut('root',960,401,root,{w:550,h:125,m:lam,c:48})+
    S.nut('left',503,650,left,{w:674,h:122,m:luc,c:46})+
    S.nut('right',1417,650,right,{w:674,h:122,m:red,c:46})+
    S.day('root','left')+S.day('root','right')+label(960,774,foot,1600,xam,42)+note(tip);
}

function recency([tip,step]){
  const k=+step,seq=['ABC','BCA','CAB','ABD'][k];
  return label(960,271,['Insert A, B and C','Read A','Update B','Insert D and drop C'][k],1400,nau,53)+
    join([...seq],(key,i)=>{
      const x=262+i*537;
      return (i===2?mark:box)(x,430,326,190,key,i===2?nau:lam)+
        (i?ten(x-190,482,x-22,482,{m:lam})+ten(x-22,563,x-190,563,{m:luc}):'');
    })+label(426,728,'Head · least recent',605,lam,44)+label(1500,728,'Tail · most recent',605,nau,44)+note(tip);
}

// Dùng đúng vị trí nút trong hai ví dụ của bài 3.3.
function keysTree([tip,kind]){
  const heap=kind==='heap',S=sodo();
  const nodes=heap?[[10,944,283],[30,546,482],[20,1342,482],[50,303,700],[90,789,700],[80,1099,700],[70,1585,700]]:
    [[2,708,268],[1,403,426],[4,1013,426],[3,751,579],[6,1275,579],[5,1054,732],[7,1496,732]];
  const edges=join([1,2,3,4,5,6],i=>{
    const [,x,y]=nodes[heap?Math.floor((i-1)/2):[0,0,0,2,2,4,4][i]], [,u,v]=nodes[i];
    return `<path d="M${x} ${y} L${u} ${v}" stroke="${lam}" stroke-width="8"/>`;
  });
  return edges+join(nodes,([v,x,y],i)=>S.nut('n'+i,x,y,String(v),{w:181,h:99,c:47,m:heap?i?lam:nau:[4,5,7].includes(v)?red:xam}))+
    (heap?label(385,271,'Smallest first',445,nau,43)+label(1530,271,'Parent ≤ child',500,lam,43):
      label(1455,266,'Red nodes have black children',648,red,42)+label(400,694,'Equal black counts on all paths',541,xam,44))+note(tip);
}

// Phóng to ngăn 1 trong lúc transfer, dùng các khoá của thí nghiệm giữ nút đầu.
function moveBin([tip,step]){
  const k=+step;
  const row=(y,name,n,keys)=>line(111,y,name,339,lam,44)+
    join(Array.from({length:n}),(_,i)=>strip(482+i*24,y-39,21,78,i===1?nau:M.nenXam))+
    ten(517,y+46,938,y+60,{day:6,m:nau,cong:-46})+join(keys,(s,i)=>{
      const x=923+292*i;
      return (i?ten(x-98,y,x-9,y,{m:lam}):'')+
        (s==='MOVED'?mark(x,y-56,266,112,s,nau):box(x,y-56,179,112,s,lam));
    });
  return row(277,'Old table',16,k>1?['MOVED']:['1','17','33'])+
    label(1330,410,['One chain in bin 1','Split on hash & 16','ForwardingNode · hash −1','get(17) follows nextTable'][k],1470,nau,47)+
    join(['1','17'],(s,i)=>{
      const y=552+i*174;
      return line(111,y,'New bin '+s,360,lam,45)+join(i?['17']:['1','33'],(v,j)=>{
        const x=965+j*339;
        return !k?strip(x,y-60,242,120,M.nenXam):(j?ten(x-85,y,x-8,y,{m:lam}):'')+
          (k===1||k===3&&i?mark:box)(x,y-60,242,120,v,k===1||k===3&&i?nau:luc);
      });
    })+(k>1?ten(1003,343,687,533,{m:nau,cong:-115})+box(449,553,390,130,'nextTable',lam)+
      ten(853,590,949,552,{m:lam,day:7})+ten(853,651,949,726,{m:k===3?nau:lam,day:7}):'')+note(tip);
}

function casValue([tip,step]){
  const k=+step;
  return label(964,265,'VarHandle · int field',1000,lam,49)+
    hop(667,384,586,309,{n:M.nenXam,v:lam})+label(960,465,'Current value',515,xam,44)+
    mark(755,525,410,119,k?'7':'6',k===1?nau:lam)+
    join(['6 → 7','6 → 8'],(s,i)=>{
      const x=i?1376:112,on=k===i+1,m=on?i?red:luc:xam;
      return label(x+218,361,'Expected → new',485,m,41)+
        (on?mark:box)(x,444,436,169,s,m)+label(x+218,703,k>i?i?'Rejected':'Accepted':'Pending',460,m,46)+
        (on?ten(i?1352:570,529,i?1270:650,529,{m,day:9}):'');
    })+note(tip);
}

function diBeans([tip]){
  const S=sodo();
  return S.nut('repo',380,335,'RepoRam',{w:475,h:140,m:lam,c:46})+
    S.nut('mail',380,657,'MailSender',{w:475,h:140,m:lam,c:46})+
    S.nut('service',976,496,'DiemService',{w:469,h:169,m:nau,c:47})+
    S.nut('report',1572,496,'BaoCao',{w:430,h:169,m:luc,c:47})+
    S.day('repo','service')+S.day('mail','service')+S.day('service','report')+
    label(1300,280,'Dependencies are built first',964,nau,47)+
    label(1300,718,'Repeat request · same instance',965,lam,45)+note(tip);
}

function txRows([tip,step]){
  const k=+step;
  return label(465,268,'Proxy',590,lam,49)+label(1390,268,'Real object',710,luc,49)+
    box(160,347,604,138,'ghiHaiLan()',lam)+ten(785,416,1078,416,{m:lam})+
    box(1103,347,604,138,'ghiHaiLan()',luc)+
    join(['binh=5','chi=−1'],(s,i)=>{
      const y=536+i*144;
      return (k>i?ten(1401,y-(i?26:46),1401,y-6,{m:luc,day:6})+
        (k===i+1?mark:box)(1096,y,610,114,'this.ghi() · '+s,k===i+1?nau:luc):
        strip(1096,y,610,114,M.nenXam));
    })+label(472,586,'No transaction started',694,red,43)+
    label(472,722,['Rows · empty','Rows · binh=5','Rows · binh=5, chi=−1'][k],766,nau,47)+note(tip);
}

// Giữ cùng mã băm suốt bốn lượt put. Cây cuối chỉ biểu diễn hình dạng, không suy đoán thứ tự khoá.
function treeify([tip,hash=7]){
  return join(['Put 8','Put 9','Put 10','Put 11'],(s,i)=>{
    const y=282+i*145,n=[16,32,64,64][i],m=i===3?nau:lam;
    const table=join(Array.from({length:n}),(_,j)=>
      hop(405+j%16*31,y-13*n/16+Math.floor(j/16)*26,26,21,{r:3,v:j===(hash&(n-1))?nau:lam,n:j===(hash&(n-1))?nau:M.nenLam,day:2}));
    const nodes=[[1390,638],[1250,680],[1530,680],[1180,723],[1320,723],[1460,723],[1600,723],[1130,770],[1230,770],[1550,770],[1650,770]];
    const tree=join(nodes,([x,v],j)=>{
      if(!j)return '';
      const [a,b]=nodes[[0,0,0,1,1,2,2,3,3,6,6][j]];
      return `<path d="M${x} ${v} L${a} ${b}" stroke="${xam}" stroke-width="7"/>`;
    })+join(nodes,([x,v],j)=>`<circle cx="${x}" cy="${v}" r="17" fill="${j>6?red:xam}"/>`);
    const chain=join(Array.from({length:i+8}),(_,j)=>{
      const x=1105+j*63;
      return (j?`<path d="M${x-27} ${y} h30" stroke="${lam}" stroke-width="7"/>`:'')+
        hop(x,y-29,42,58,{r:8,n:j===i+7?nau:lam});
    });
    return line(103,y,s,168,m,44)+table+ten(934,y,1053,y,{m,day:8})+(i===3?tree:chain)+
      label(1780,y,i===3?'Tree':'List',188,m,44)+label(323,y,n+' slots',148,m,35);
  })+note(tip);
}

// Tên rút gọn theo hướng di chuyển. Hậu tố lấy từ hai địa chỉ trong cùng một dump.
function waitLoop([tip,step]){
  const n=+step
  return join(['HN to HCM','HCM to HN'],(s,i)=>{
    const x=156+i*1000
    return box(x,251,606,138,s,lam)+ten(x+303,399,x+303,625,{m:luc})+
      label(x+122,513,'Holds',231,luc,44)+mark(x,643,606,129,i?'Lock …0d28':'Lock …0ca0',luc)
  })+join(['Waits for …0d28','Waits for …0ca0'].slice(0,n),(s,i)=>{
    const m=i===n-1?nau:red
    return ten(i?1140:778,414,i?778:1140,620,{m,day:11,cong:i?-130:130})+
      label(960,i?720:309,s,380,m,40)
  })+note(tip)
}

function carrier([tip,step]){
  const k=+step
  return label(960,262,'Virtual thread 32',1050,lam,53)+
    join(['Carrier worker-1','Heap · StackChunk','Carrier worker-5'],(s,i)=>{
      const x=124+i*600
      return label(x+230,388,s,560,i===k?nau:lam,45)+
        hop(x,450,460,321,{n:i===k?M.nenCam:M.nenXam,v:i===k?nau:M.nhat})+
        (k===i?join(['Java frames',i===1?'Saved':'Running'],(v,j)=>mark(x+34,485+j*135,392,110,v,j?nau:lam)):
          label(x+230,610,i===1?'No parked stack':'Available',397,xam,42))+
        (i&&k===i?ten(x-125,610,x-15,610,{m:nau}):'')
    })+note(tip)
}

function layers([tip,step,...names]){
  return join(names,(s,i)=>{
    const m=i===+step?nau:lam,x=178+i*106,y=226+i*122,w=1920-2*x
    return hop(x,y,w,569-i*146,{n:nen(m),v:m,r:24})+
      (i===+step?mark(x+35,y+18,w-70,92,s,m):label(960,y+64,s,w-88,m,47))
  })+note(tip)
}

// Mỗi cột là một lượt đo. Thang độ dài độc lập theo hàng vì đơn vị có thể khác nhau.
function readings([tip,step,columns,...rows]){
  const k=Number(step)-1,cols=columns.split('/'),w=1280/cols.length,h=450/rows.length
  return join(cols,(s,j)=>label(513+w*(j+.5),275,s,w-34,j===k?nau:lam,46))+
    join(rows,(row,i)=>{
      const [name,...values]=row.split('/'), y=335+i*h,max=Math.max(...values.map(parseFloat))
      return line(112,y+h*.39,name,378,xam,44)+join(values,(v,j)=>{
        const x=514+w*j, m=j===k?nau:lam
        return strip(x,y,w-21,h-10,nen(m))+label(x+(w-21)/2,y+h*.36,v,w-46,m,46)+
          hop(x+18,y+h*.70,Math.max(1,(w-57)*parseFloat(v)/max),13,{n:m,r:6})
      })
    })+note(tip)
}

function owners([tip,step]){
  const k=+step
  return label(960,272,'Monitor 0x000000701fd338d8',1500,lam,49)+
    join(['req-6','req-2','req-4'],(s,i)=>{
      const x=145+560*i, m=i===k?nau:lam
      return label(x+250,393,'Dump '+(i+1),430,m,46)+
        (i===k?mark:box)(x,465,500,124,'Owner · '+s,m)+
        join([0,1,2,3,4],(_,j)=>dot(x+58+j*96,679,m))+
        label(x+250,770,'Five waiting',466,m,42)
    })+note(tip)
}

// Đồ thị của 06-retained.java. Nhánh report vẫn giữ config sau khi bỏ cache.
function retention([tip,step]){
  const k=Number(step),S=sodo()
  const nodes=[
    [260,490,'GC root'],[692,360,'cache · 48'],[692,700,'report · 24'],
    [1156,271,'entryA · 32'],[1156,481,'entryB · 32'],[1156,700,'config · 5000'],
    [1621,271,'bytesA · 10000'],[1621,481,'bytesB · 20000']
  ]
  const lost=[1,3,4,6,7]
  return join(nodes,([x,y,t],i)=>{
    const m=k===2&&lost.includes(i)?M.nhat:k===1&&i===1?nau:k===2||i===5?luc:lam
    return S.nut(String(i),x,y,t,{w:365,h:114,c:45,m})
  })+join([[0,1],[0,2],[1,3],[1,4],[2,5],[3,6],[4,7],[4,5]],([a,b])=>
    k===2&&(lost.includes(a)||lost.includes(b))?'':S.day(String(a),String(b)))+
    label(526,224,'Sizes in bytes',541,xam,39)+label(1621,699,['Both paths live','Remove cache','30112 freed'][k],403,nau,44)+note(tip)
}

// Hai lõi có bản sao của cùng dòng. Khi A được ghi, cả bản sao bên phải mất hiệu lực.
function cacheLine([tip]){
  const S=sodo()
  return S.nut('left',478,290,'Core A writes A',{w:614,h:111,c:48,m:lam})+
    S.nut('right',1442,290,'Core B needs B',{w:614,h:111,c:48,m:red})+
    join([lam,red],(m,i)=>{
      const x=156+i*964
      return hop(x,415,644,192,{n:nen(m),v:m})+
        join(['A','B'],(s,j)=> (j===i?mark:box)(x+26+j*306,443,286,136,'Field '+s,m))+
        label(x+322,713,i?'Whole copy invalid':'Updated line',688,m,48)
    })+ten(827,517,1093,517,{m:red,day:10})+
    label(960,438,'Invalidates',295,red,40)+note(tip)
}

// Một mẫu có đủ các khung gọi, không suy ra tần suất của khung cha từ một mẫu.
function sampleStack([tip,...frames]){
  return join(frames,(frame,i)=>{
    const [method,n]=frame.split('/'),y=223+i*94,m=i===0?nau:i===frames.length-1?luc:lam
    return strip(466,y,1272,84,nen(m))+line(512,y+42,method,888,m,44)+
      label(1540,y+42,'Line '+n,267,m,44)
  })+label(277,270,'Leaf',280,nau,46)+ten(277,341,277,625,{m:lam,day:10})+
    label(277,731,'Caller',280,luc,46)+note(tip)
}

// Bài 13.4 đặt nút mới dùng ở đầu, ngược chiều duyệt của LinkedHashMap.
function lruState([tip,step]){
  const k=+step,keys=[[2,1],[1,2],[3,1],[1,3]][k]
  return label(960,253,['put(2,20)','get(1)','put(3,30)','put(1,11)'][k],650,nau,53)+
    line(120,398,'HashMap index',440,lam,47)+
    join(keys,(v,i)=>{
      const x=721+514*i,m=i?lam:nau
      return box(x-171,332,342,110,'Key '+v,m)+ten(x,455,x,550,{m})+
        mark(x-171,566,342,128,v+' = '+(v===1&&k===3?11:v*10),m)+
        label(x,756,i?'Least recent':'Most recent',445,m,44)
    })+join([283,978,1494],(x,i)=>{
      const left=[477,907,1421][i],right=[535,1048,1507][i]
      return ten(left,602,right,602,{m:lam,day:7})+ten(right,661,left,661,{m:luc,day:7})
    })+box(147,565,317,130,'Head',lam)+box(1520,565,282,130,'Tail',lam)+note(tip)
}
function queueState([tip,step]){
  const k=+step,states=[['Waiting','Waiting'],['Ready','Ready'],['Took job-1','Ready'],['Took job-1','Wait again']][k]
  return label(960,262,'Bounded queue · capacity 1',1040,lam,49)+
    box(708,343,504,147,k===1?'job-1':'Empty',k===1?nau:lam)+
    join(states,(s,i)=>{
      const x=202+i*886,m=k===3&&i||k===2&&!i?nau:lam
      return mark(x,590,625,125,'c'+(i+1)+' · '+s,m)+
        label(x+313,774,s==='Ready'?'Needs the lock':s==='Took job-1'?'Signals notFull':'Awaits notEmpty',582,m,41)
    })+note(tip)
}

function mockClock([tip,step]){
  const times=[0,5,20,32,47,55,60]
  const names=['Intro','A','B','C','D','E']
  return join(names,(s,i)=>{
    const x=120+28*times[i],w=28*(times[i+1]-times[i]),m=i===+step?nau:lam
    return label(x,302,String(times[i]),120,m,46)+
      (i===+step?mark:box)(x,375,w-4,124,s,m)+
      (i===5?label(1800,302,'60',120,lam,46):'')
  })+label(960,608,['Project introduction','JVM and collections','Concurrency','Live coding','Incident story','Candidate questions'][step],1410,nau,56)+
    label(960,733,['90 seconds to introduce yourself','Four questions · 30 points','Three questions · 25 points','Hit counter · 25 points','STAR · 15 points','Closing · 5 points'][step],1380,lam,48)+note(tip)
}

// Cùng đường đi cho một lệnh. Hàng dưới giữ dữ liệu để đối chiếu từng tầng.
function commandRoute([tip,step,...stages]){
  const S=sodo()
  return join(stages,(row,i)=>{
    const [name,verb,value]=row.split('/'),x=300+i*440,m=i===+step?nau:lam
    return S.nut('stage'+i,x,378,name,{w:355,h:212,c:46,cp:36,p:verb,m})+
      ten(x,500,x,595,{m,day:8})+(i===+step?mark:box)(x-183,614,366,150,value,m)
  })+join(stages.slice(1),(_,i)=>S.day('stage'+i,'stage'+(i+1)))+note(tip)
}
