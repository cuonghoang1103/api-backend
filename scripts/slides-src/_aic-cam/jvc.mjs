// Bố cục riêng của Java Core. Giữ nguyên khuôn cam dùng chung.
import { M, T, nv, hop, ten, so, nen, lenh, bia, trang, lamBo, beRong } from './khuon.mjs';

const { lam, nau, luc, do: red, xam } = M;
const label = (x, y, text, w, m = xam, c = 56) => T(x, y, text, { w, m, c, giua: true });
const box = (x, y, w, h, text, m) =>
  hop(x, y, w, h, { n: nen(m), v: m }) + label(x + w/2, y + h/2, text, w - 48, m);
const note = text => label(960, 864, text, 1660, nau);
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

function chain([app,platform,root,tip]) {
  return join([app,platform,root],(name,i) => {
    const x = 135+i*595, y = 655-i*200;
    return box(x,y,460,142,name,[lam,nau,luc][i]) +
      (i ? arrow(x-175,y+168,x+5,y+57) : '');
  }) + note(tip);
}

function shared([a,b,c,d,object]) {
  return join([[a,b],[c,d]],([thread,stackName],i) => {
    const y = 380+i*310;
    return label(310,y,thread,400,lam) + box(545,y-91,420,182,stackName,lam) +
      arrow(1000,y,1240,485+i*100);
  }) + box(1270,375,480,320,object,luc);
}

function regions(x,i,m) {
  // Hai ô biểu diễn vùng nguồn và vùng đích. Chỉ chuyển các đối tượng còn sống.
  return hop(x-182,380,148,104,{v:m,n:M.trang}) + hop(x+34,380,148,104,{v:m,n:M.trang}) +
    (i===1 ? arrow(x-58,432,x+82) : '') + dot(x+(i ? 112 : -112),432,luc);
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

function bars([a,b,c,d,tip]) {
  const max = b.endsWith("M") ? 96 : Math.max(parseFloat(b),parseFloat(d));
  return join([[a,b],[c,d]], ([name,value],i) => {
    const y = 358 + i*300, m = i ? luc : lam;
    return label(310,y,name,425,m) + hop(560,y-65,920,130,{n:M.nenXam}) +
      hop(560,y-65,920*parseFloat(value)/max,130,{n:m,r:12}) + label(1660,y,value,325,m);
  }) + note(tip);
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

const draw = {
  path, pairs, memory, bars, stack, code,
  chain, shared, bucket,
  regions: data => path(data,regions),
  shapes: data => path(data,shapes),
  mistake: data => pairs(data,true),
  same: data => refs(data,true),
  split: data => refs(data,false),
  guess: ([q,a,b]) => nv('cuongmini/nghi',385,905,565) + label(1220,330,q,1120,xam,62) +
    box(725,490,990,168,a,lam) + box(725,710,990,168,b,nau),
  interview: ([q,answer]) => nv('reviewer/noi',365,900,500) + label(1200,385,q,1080,xam,64) +
    box(680,600,1050,258,answer,luc),
  practice: items => list(items,false),
  recap: items => list(items,true),
};

export function lesson(key, title, pages) {
  const bai = key.slice(5).replace('-', '.');
  const deck = { key, code: 'JVC ' + bai, title, sub: 'Java Core' };
  const items = pages.map(([kind,t,...data], i) => {
    if (kind === 'cover') return bia(t,data[0],nv('cuongmini/chi',1490,905,630,{lat:true}));
    const body = draw[kind](data);
    return trang(t,`<g data-hinh="1">${body}</g>`,{ buoc: Math.min(5,Math.ceil(i/3)) });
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
