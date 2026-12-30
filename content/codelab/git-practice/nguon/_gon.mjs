import {pick,arrange,work,talk,lines,read,predict,incident} from './_de.mjs'
// Mỗi hàng nêu riêng bằng chứng, hướng dẫn và lỗi. Dấu ~ tách câu, | tách hai ngôn ngữ.
export function deck(repo,story,...rows) {
 return rows.map(([title,show,ask,items,check,why,errors,hints,extra],i)=>{
   if(Array.isArray(ask)) [ask,items,check]=[check,ask,items]
   const text=[title,extra?.story || story,ask,...hints.split('~')].join('~')
   const start=extra?.repo ?? repo
   if(i===2) return arrange(start,show,items,check,text,why,errors)
   if(i===3) return work(text,start,lines(...items),check,why,errors)
   if(i===5) return talk(start,show,text,why,items,check,errors)
   return pick([read,predict,,,incident][i],start,show,check,text,Array.isArray(items)?items:items.split('~'),why,errors)
 })
}
