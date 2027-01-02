// Spring Boot và Testing — cùng khung cam, thêm màn hình HTTP và Postman.
import { M, T, nv, hop, bia, trang, lamBo, beRong } from './khuon.mjs';
import { documentViews, studyViews, worksheet } from './dm5.mjs';

const {lam:blue,nau:orange,xam:ink,luc:green}=M;
const white='#fff', light='#eff3f7';
const rect=(x,y,w,h,n,v)=>hop(x,y,w,h,{n,v,r:10});
const label=(x,y,s,w,m=ink,c=44,a='start')=>{
  if(beRong(s,34,{dam:true})>w)throw Error('Long label: '+s);
  return T(x,y,s,{a,c,w,m,giua:true});
};

// Các dòng giữ nguyên vị trí qua mỗi lần đi tiếp.
function stack([step,name,...lines]){
  const dy=470/lines.length;
  return rect(128,220,1664,576,light)+rect(128,220,1664,94,blue)+
    label(170,267,name,1570,white,46)+lines.map((s,i)=>{
      const [layer,op]=s.split('→'),y=319+i*dy,on=i===+step-1;
      return rect(149,y,1622,dy-5,on?M.nenCam:white,on?orange:undefined)+
        label(186,y+dy/2,layer,490,on?orange:blue)+
        label(712,y+dy/2,op,1012,on?orange:ink);
    }).join('');
}

// Bản vẽ minh họa, không phụ thuộc ảnh hay giao diện của ứng dụng.
function post([tab,url,request,status,...output]){
  const [method,...path]=url.split(' ');
  return rect(95,215,1730,592,white,'#bcc8d4')+rect(96,216,292,590,light)+
    label(127,272,'Postman',234,orange,46)+label(126,370,'Collections',238,ink,36)+
    rect(110,421,262,80,M.nenCam)+label(130,461,'▾ LabFlow',219,blue,38)+
    label(137,548,method,206,green,36)+label(136,645,'Environment',232,ink,34)+
    label(137,705,'local',203,blue,38)+label(430,263,'LabFlow Lite API   /   Request',840,ink,39)+
    rect(420,310,1190,83,white,'#b6c2cd')+label(442,351,method,176,green,40)+
    label(631,351,path.join(' '),936,ink,40)+rect(1626,309,169,86,blue)+
    label(1710,351,'Send',143,white,40,'middle')+
    label(433,449,tab,384,orange,40)+label(852,449,['Params','Auth','Headers','Body','Scripts'].filter(t=>t!==tab).join('     '),892,ink,35)+
    rect(420,493,1375,82,light)+label(450,534,request,1302,ink,42)+
    label(431,629,'Response',450,blue,39)+label(1200,630,status,571,status.startsWith('2')?green:orange,40)+
    rect(420,674,1375,110,'#172d44')+output.map((s,i)=>label(450,output.length===1?730:704+50*i,s,1310,white,40)).join('');
}

const views={...documentViews,stack,post};
const names={'03':'Request flow','05':'File uploads','08':'Soft delete','09':'Audit history','12':'React integration','14':'Email delivery','21':'SPA and API','10b':'Postman and Newman'};
export function lesson(key,title,pages){
  const [prefix,ch,index]=key.split('-'),test=prefix==='tst';
  const course=test?'Testing':'Spring Boot',path=test?'testing':'spring-boot';
  const bai=ch.replace(/^0/,'').toUpperCase()+'.'+index;
  const name=names[ch];
  const meta={khoa:course,duong:'courses/'+path,chuong:name,bai,chang:[['book-open'],['list'],['flag']]};
  const items=pages.map(([kind,t,note,...args],i)=>{
    if(kind==='cover')return bia(t,note,nv('cuongmini/chi',1490,905,630,{lat:true}));
    const body=kind==='practice'?worksheet(note,args):studyViews[kind]?studyViews[kind]([note,...args]):
      views[kind](args)+label(960,889,note,1650,orange,46,'middle');
    return trang(t,'<g data-hinh="1">'+body+'</g>',{buoc:Math.ceil(i*3/(pages.length-1))});
  });
  const slides=lamBo(meta,items).map((s,i)=>{
    const footer=label(44,1044,'cuongthai.com/courses/'+path,689,'#ffe9d6',36)+
      label(906,1044,course,310,white,36,'middle')+label(1432,1044,name,662,white,36,'middle')+
      T(1855,1057,i+1,{c:39,m:white});
    const body='<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>'+
      s.body.replace(/(<rect y="1008"[^>]+\/>).*?<\/svg>/s,'$1'+footer+'</svg>')
      .replace(/font-size="(25|30)"/g,'font-size="42"');
    if(!body.includes(footer)||/undefined|NaN|\[object/.test(body))throw Error(key+' '+(i+1));
    return {...s,body,kind:pages[i][0]};
  });
  return {deck:{key,title,code:prefix.toUpperCase()+' '+bai,sub:course},slides};
}
