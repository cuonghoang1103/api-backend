#!/usr/bin/env node
/**
 * Đo nét chữ và màu của mọi trang đề ảnh: phương án đúng hay in ĐẬM, đáp án hay tô xanh/đỏ mà OCR bỏ sót. Chạy tiếp được.
 *   node scripts/exam-de-anh/quet-net.mjs --ocr <tệp.jsonl …> --ra quet.jsonl     # tải ảnh qua CDN, khoảng 1 giờ
 * Mỗi dòng: { k: "MÃ|ĐỀ|trang", W, H, net: [[nhãn, x, y, rộng, cao, độ dày nét, điểm tối nhất]], mau: [[y, x đầu, x cuối, số điểm, số điểm đỏ]], dai?: { hop, chu } }
 */
import fs from 'node:fs';

import sharp from 'sharp';

import { docOcr, dsDeAnh } from './_kho.mjs';
import { timDai } from './_vung-xoa.mjs';

sharp.concurrency(1);
sharp.cache(false);

const A=process.argv;
const RA=A[A.indexOf('--ra')+1];
const ocr=docOcr(A);

const url=Object.fromEntries((await dsDeAnh()).flatMap(d=>d.anh.map((u,i)=>[`${d.ma}|${d.code}|${i+1}`,u])));

const xong=new Set(fs.existsSync(RA)?fs.readFileSync(RA,'utf8').split('\n').filter(Boolean).map(l=>JSON.parse(l).k):[]);

let q=Object.keys(url).filter(k=>!xong.has(k));
if(A.includes('--chi'))q=JSON.parse(fs.readFileSync(A[A.indexOf('--chi')+1],'utf8'));

const xet=async(k)=>{const o=ocr.get(k);
const r=await fetch(url[k]);
if(!r.ok)throw new Error(r.status);
const {data:d,info}=await sharp(Buffer.from(await r.arrayBuffer())).flatten({background:'#fff'}).removeAlpha().raw().toBuffer({resolveWithObject:true});

const W=info.width,H=info.height;
const at=(x,y)=>(y*W+x)*3;

const nhan=(o?.t??[]).flatMap(([y,x,s,w,h])=>{const m=/^[(\[]?([A-Ha-hА-Яа-я])\s?[.):,]/.exec(s);
return m?[{l:m[1],y,x,w:w??200,h:h??Math.round(W*.022),s}]:[]});

const net=nhan.map(n=>{
 const x0=Math.max(1,n.x-2),x1=Math.min(W-2,n.x+n.w+2),y0=Math.max(1,n.y-2),y1=Math.min(H-2,n.y+n.h+2);
const g=(x,y)=>{const i=at(x,y);
return d[i]*.3+d[i+1]*.59+d[i+2]*.11};
let min=255;
for(let y=y0;
y<y1;
y++)for(let x=x0;
x<x1;
x++)min=Math.min(min,g(x,y));
const ng=(min+250)/2;
let a=0,p=0;
for(let y=y0;
y<y1;
y++)for(let x=x0;
x<x1;
x++)if(g(x,y)<ng){a++;
if(g(x-1,y)>=ng)p++;
if(g(x+1,y)>=ng)p++;
if(g(x,y-1)>=ng)p++;
if(g(x,y+1)>=ng)p++}
return [n.l,n.x,n.y,n.w,n.h,+(p?2*a/p:0).toFixed(3),Math.round(min)]});

// chữ/khối màu xanh lá hoặc đỏ đậm: hộp bao theo dải 2% chiều cao
const mau=[];
const buoc=Math.max(1,Math.round(H*.01));
for(let y=0;
y<H;
y+=buoc){let c=0,a=W,b=0,dd=0;
for(let yy=y;
yy<Math.min(H,y+buoc);
yy++)for(let x=0;
x<W;
x++){const i=at(x,yy),R=d[i],G=d[i+1],B=d[i+2];
const xanh=G-R>60&&G-B>18&&G<200,doo=R-G>90&&R-B>90;
if(xanh||doo){c++;
if(doo)dd++;
if(x<a)a=x;
if(x>b)b=x}}if(c>6)mau.push([y,a,b,c,dd])}
const dai=timDai(d,W,H);
return {k,W,H,net,mau,...(dai?{dai}:{})}};

let loi=0;
const out=fs.createWriteStream(RA,{flags:'a'});
await Promise.all(Array.from({length:10},async()=>{while(q.length){const k=q.shift();
try{const x=await xet(k);
out.write(JSON.stringify(x)+'\n')}catch(e){loi++;
if(loi<5)console.log(k,e.message)}}}));
out.end();
console.log('xong, lỗi',loi);

