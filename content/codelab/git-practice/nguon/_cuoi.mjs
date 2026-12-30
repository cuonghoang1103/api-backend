import course from '../../../courses/git.mjs'
import tools from './_cong-cu.mjs'
import start from './_kd.mjs'
import project from './_du-an.mjs'
import rescue from './_tai-nan.mjs'

export const last = [15,16,17,1,18].flatMap((index,k)=>{
 const chapter = [14,15,16,17,18][k]
 const groups = [tools[0],tools[1],project,start,rescue][k]
 return course.sections[index].lessons.filter(l=>['LESSON','EXERCISE'].includes(l.type)).map((l,j)=>{
   const number = chapter+'.'+(j+1)
   const lab = l.type==='EXERCISE'
   const topic = l.title.split('|||')[0].replace(/^.*? — /,'')
   const ten = number+' '+(chapter===17 ? 'KĐ.'+(j+1)+' ' : '')+topic
   return {slug:l.slug,number,lab,topic,ten,tasks:groups[j]}
 })
})
