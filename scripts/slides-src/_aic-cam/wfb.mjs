import { lesson as sec } from './sec.mjs';
import { T, M, hop, ten } from './khuon.mjs';

const label = (x,y,s,w,c=46,m=M.xam) => T(x,y,s,{w,c,m,giua:true});
const line = (x,y,u,v,m=M.lam) => `<path d="M${x} ${y} L${u} ${v}" stroke="${m}" stroke-width="6"/>`;

function frame([title,...stages]) {
  const width=1600/stages.length;
  return label(960,253,title,1610,50,M.lam)+line(171,489,1750,489)+stages.map((s,i)=>{
    const [stage,detail]=s.split('|'),x=160+width*(i+.5),m=i===stages.length-1?M.nau:M.lam;
    return label(x,391,stage,width-20,47,m)+hop(x-18,471,36,36,{n:m})+
      label(x,625,detail,width-22,43);
  }).join('')+ten(1680,489,1770,489,{m:M.lam});
}
function heap([title,...points]) {
  const xs=[335,945,1555],ys=[630,365,630];
  return label(960,220,title,1610,44,M.lam)+line(170,658,1750,658,M.nhat)+
    line(xs[0],ys[0],xs[1],ys[1])+line(xs[1],ys[1],xs[2],ys[2],M.luc)+
    points.map((s,i)=>{
      const [name,value]=s.split('|'),x=xs[i],y=ys[i],m=i===1?M.nau:M.luc;
      return hop(x-18,y-18,36,36,{n:m})+label(x,y-63,value,375,51,m)+label(x,733,name,524,44);
    }).join('');
}
function cursor([title,first,second,state,output]) {
  const pos=Number(state),x=493+pos*467;
  return label(960,250,title,1600,49,M.lam)+[first,second,'End'].map((s,i)=>{
    const cx=493+i*467;
    return hop(cx-190,352,380,164,{n:i===pos?'#fff0de':'#edf3fa',v:i===pos?M.nau:M.lam})+
      label(cx,431,s,345,58,i===pos?M.nau:M.lam);
  }).join('')+ten(x,620,x,530)+label(960,717,output,1600,52,M.nau);
}

function measure([before,after]) {
  const cols=[520,1320];
  const rows=[before,after].map(raw=>{
    const [name,heap,nodes,listeners]=raw.split(/\s{2,}(?=heap|DOM nodes|listeners)/);
    return [name,heap,nodes,listeners].map(x=>x.replace(/ +/g,' '));
  });
  return rows.map((fields,i)=>{
    const x=cols[i],color=i?M.luc:M.nau;
    return hop(x-373,226,746,558,{v:color,n:'#f6f9fc'})+
      hop(x-373,226,746,131,{n:color})+label(x,292,fields[0],706,43,'white')+
      fields.slice(1).map((v,n)=>label(x,438+n*131,v,690,51,n===0?color:M.xam)).join('');
  }).join('');
}

// Keep SEC's visual vocabulary, then replace its course-specific furniture.
export function courseLesson(key,title,pages,course,slug,chapter) {
  const number=key.split('-').slice(1).join('.');
  const custom={frame,heap,cursor,measure};
  const grid=pages.map(([kind,t,cap,...args])=>custom[kind]?
    ['trail',t,cap,'A','B','C','D']:[kind,t,cap,...args]);
  const {slides}=sec('sec-00-1',title,grid);
  return {deck:{key,title,code:key.startsWith('wf')?'WF '+number:'LX '+number,sub:course},
    slides:slides.map((s,i)=>{
      const [kind,t,cap,...args]=pages[i];
      const appendix=key.startsWith("lx-17-");
      const footer=T(42,1044,'cuongthai.com/courses/'+slug,{a:'start',c:36,w:appendix?606:705,d:1,giua:true,m:'#ffe9d6'})+
        T(1012,1044,course,{w:557,c:34,d:1,giua:true,m:'white'})+
        T(1568,1044,chapter,{w:510,c:34,d:1,giua:true,m:'white'})+
        T(1856,1057,i+1,{c:39,m:'white'});
      let body=s.body.replace(/(<rect y="1008"[^>]+\/>).*?<\/svg>/s,'$1'+footer+'</svg>')
        .replaceAll('Web Security · Lesson 0.1',course+' · '+'Lesson '+number)
        .replaceAll('Lesson 0.1','Lesson '+number).replaceAll('Linux & Bash ·','Linux &amp; Bash ·');
      if(kind==='review') {
        const heading = key.startsWith('wf') ? 'Checklist' : key==='lx-20-3' ? 'Port review' :
          key==='lx-17-2'||key==='lx-20-6' ? 'Handover' : 'Checklist';
        body=body.replace('>Pull request</text>','>'+heading+'</text>');
      }
      if(['editor','patch','delta'].includes(kind)) {
        body=body.replace(/<g data-sec-code="1">.*?<\/g>/gs, block =>
          block.replace(/<text [^>]*>\d+<\/text>/g, row => row.includes('font-family=') ? row : ''));
      }
      if(custom[kind]) body=body.replace(/<g data-hinh="1">.*?<\/g><rect y="994"/s,
        '<g data-hinh="1">'+custom[kind](args)+label(960,879,cap,1680,48,M.nau)+'</g><rect y="994"');
      if(/undefined|NaN|\[object|Web Security|Java Core|Lesson 0\.1/.test(body)||!body.includes(footer))throw Error(key+' '+(i+1));
      return {...s,body,t,kind};
    })};
}
export function lesson(key,title,pages) {
  return courseLesson(key,title,pages,'Web Programming Foundations','web-foundations','Browser and JavaScript');
}
