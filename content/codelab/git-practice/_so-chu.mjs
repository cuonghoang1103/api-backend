import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {lessons} from './nguon/_ds.mjs'

const ref='0f85a45d5'
const root='content/codelab/git-practice/'
const read=(name,old)=>old ? execFileSync('git',['show',ref+':'+root+name],{encoding:'utf8'}) :
 readFileSync(new URL(name,import.meta.url),'utf8')
const track=JSON.parse(read('_track.json',true))
const diffs=[]
let count=0
function compare(a,b,path){
 if(a===b)return
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)){
   for(const key of new Set([...Object.keys(a),...Object.keys(b)])) compare(a[key],b[key],path+'.'+key)
 }else diffs.push(path)
}
function project(e){
 const {solutionExplanationHtml,solutionExplanationHtmlVi,...fixed}=e
 const compareBlock=html=>{
   const at=html.search(/<p>(?:Check against the sample repository|Đối chiếu trên kho mẫu)<\/p>/)
   if(at>=0)return html.slice(at)
   return html.slice(html.indexOf('<ol>'))
 }
 fixed.sampleBlocks=[solutionExplanationHtml,solutionExplanationHtmlVi].map(compareBlock)
 return fixed
}
compare(track,JSON.parse(read('_track.json',false)),'track')
const samples={}
for(const name of ['_mau.json','_mau-7-13.json','_mau-cuoi.json']){
 compare(read('nguon/'+name,true),read('nguon/'+name,false),name)
 Object.assign(samples,JSON.parse(read('nguon/'+name,true)).data)
}
for(const [index,{slug}] of track.modules.entries()){
 const name=track.slug+'__'+slug+'.json'
 const [old,current]=[true,false].map(f=>JSON.parse(read(name,f)))
 const m=lessons[index]
 if(m.slug!==slug)diffs.push(slug+'.module')
 const convert=payload=>({...payload,exercises:payload.exercises.map(project)})
 compare(convert(old,true),convert(current,false),slug)
 count+=current.exercises.length
}
console.log(count+' đề · '+diffs.length+' trường ngoài phần chữ khác '+ref)
if(diffs.length){console.log(diffs.slice(0,12));process.exitCode=1}
