import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {lessons} from './nguon/_ds.mjs'

const ref='4a5b467ee'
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
function project(e,old,d,id,sample){
 const {problemHtml,problemHtmlVi,inputSpec,outputSpec,mistakesJson,solutionExplanationHtml,solutionExplanationHtmlVi,...fixed}=structuredClone(e)
 const blocks=html=>html.match(/<pre>[\s\S]*?<\/pre>/g)??[]
 fixed.codeBlocks=[problemHtml,problemHtmlVi,solutionExplanationHtml,solutionExplanationHtmlVi].map(blocks)
 fixed.mistakeFields=mistakesJson.map(({loi,...other})=>other)
 const rewriteStory=Number(id.split('.')[0])<14
 if(!rewriteStory)fixed.inputSpec=inputSpec
 if(!rewriteStory||d.kind!=='manual')fixed.outputSpec=outputSpec
 if(d.kind==='manual')return fixed
 if(d.kind==='interview'){
   const ans=fixed.solutionCodeJson[0]
   const suffix='\n'+[...d.rubric,d.follow].join('\n')+'\n'
   if(!ans.code.endsWith(suffix))diffs.push(id+'.rubric')
   ans.code=ans.code.slice(-suffix.length)
   return fixed
 }
 const question=fixed.testsJson.cauHoi[0]
 if(question.giaiThich)question.giaiThich=blocks(question.giaiThich)
 const starter=fixed.starterCodeJson[0]
 if(rewriteStory){
   const prefix=inputSpec+'\n'
   if(!starter.code.startsWith(prefix))diffs.push(id+'.story')
   starter.code=starter.code.slice(prefix.length)
 }
 const answer=fixed.solutionCodeJson[0]
 const prefix=(d.solve??d.options[0])+'\n'
 const tail=(d.check+'\n'+sample.result).replace(/[ \t]+$/gm,'').trimEnd()+'\n'
 if(!answer.code.startsWith(prefix)||!answer.code.endsWith(tail))diffs.push(id+'.answer')
 answer.code=answer.code.slice(0,prefix.length)+answer.code.slice(-tail.length)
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
 const convert=(payload,old)=>({...payload,exercises:payload.exercises.map((e,i)=>project(e,old,m.tasks[i],m.number+'/'+(i+1),samples[slug+'/'+(i+1)]))})
 compare(convert(old,true),convert(current,false),slug)
 count+=current.exercises.length
}
console.log(count+' đề · '+diffs.length+' trường ngoài phần chữ khác '+ref)
if(diffs.length){console.log(diffs.slice(0,12));process.exitCode=1}
