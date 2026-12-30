import {readFileSync} from 'node:fs'
import {lessons} from './nguon/_ds.mjs'
import {edited} from './nguon/_giai.mjs'
const counts=new Map()
const report=[]
for(const m of lessons){
 const file=new URL('git-practice__'+m.slug+'.json',import.meta.url)
 const {exercises}=JSON.parse(readFileSync(file))
 for(const [n,e] of exercises.entries()){
   const id=m.number+'/'+(n+1)
   if(!edited(id))continue
   report.push(id)
   for(const h of [e.solutionExplanationHtml,e.solutionExplanationHtmlVi]){
     const html=h.replace(/<pre>[\s\S]*?<\/pre>/g,'').split(/<p>(?:Đối chiếu trên kho mẫu|Check against the sample repository)<\/p>/)[0]
     const text=html.replace(/<code>[\s\S]*?<\/code>/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
     const sentences=text.split(/(?<=[.!?])\s+/)
     if(e.gradeKind==='choice'&&(sentences.length<3||sentences.length>5)) throw Error(id+' · '+sentences.length+' câu')
     for(const s of new Set(sentences)){
       if(!counts.has(s))counts.set(s,[])
       counts.get(s).push(id)
     }
   }
 }
}
const repeated=[...counts].filter(([,ids])=>ids.length>3)
console.log(report.length+' đề · '+repeated.length+' câu lặp quá 3 đề')
for(const [s,ids] of repeated)console.log(s,ids.join(' '))
if(repeated.length)process.exitCode=1
