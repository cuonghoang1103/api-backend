import {readFileSync,existsSync} from 'node:fs'
import {esc,c} from '../../authentication-practice/nguon/_auth.mjs'

// Mỗi đề có hai đoạn do người soạn viết. Dòng lệnh lấy trực tiếp từ lời giải gốc.
const entries=new Map()
for(let ch=1;ch<=18;ch++){
 const url=new URL('_giai-'+ch+'.txt',import.meta.url)
 if(!existsSync(url)) continue
 const rows=readFileSync(url,'utf8').trim().split('\n')
 for(let i=0;i<rows.length;i+=3){
   const id=rows[i]
   if(entries.has(id)||!rows[i+2])throw Error(id)
   entries.set(id,[rows[i+1],rows[i+2]])
 }
}
export const edited=id=>entries.has(id)
export function render(id,d,i){
 const row=entries.get(id)
 if(!row)return null
 const format=s=>esc(s.trim())
 const parts=row[i].split(';')
 if(!d.solve){
   if(parts.length!==1)throw Error(id)
   return '<p>'+format(parts[0])+'</p>'
 }
 const commands=[...new Set(d.solve.split('\n'))]
 const first=parts.shift()
 const last=parts.pop()
 if(parts.length!==commands.length||!first||!last)throw Error(id+' · '+parts.length+' / '+commands.length)
 const steps=commands.map((cmd,n)=>'<li>'+c(cmd)+' '+format(parts[n])+'</li>')
 return '<p>'+format(first)+'</p><ol>\n'+steps.join('\n')+'\n</ol><p>'+format(last)+'</p>'
}

// Bản chữ trơn cho tệp answers.md: mỗi ý một dòng.
export const plain=(id,i)=>entries.get(id)?.[i].split(';').map(s=>s.trim()).join('\n')
