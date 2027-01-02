import { ngaySau } from './tinh'

// Chỉ lấy một giá trị rõ ràng cho mỗi ô. Giữ nguyên đoạn mơ hồ để người viết sửa.
export function tachViec(chu:string,homNay:string){
  let title=chu.trim()
  function lay(re:RegExp,doc:(m:RegExpMatchArray)=>string){
    const ds=[...title.matchAll(re)]
    if(ds.length!==1)return ''
    const value=doc(ds[0])
    if(value)title=title.replace(ds[0][0],' ')
    return value
  }
  const ngay=lay(/(?<!\S)(hôm nay|ngày mai|mai|ngày mốt|mốt|thứ\s*[2-7]|chủ nhật|cn|today|tomorrow)(?=\s|,|$)/giu,m=>{
    const s=m[1].toLowerCase()
    if(/nay|today/.test(s))return homNay
    if(/mai|tomorrow/.test(s))return ngaySau(homNay,1)
    if(s.includes('mốt'))return ngaySau(homNay,2)
    const thu=Number(s.slice(-1))-1 || 0
    const cach=(thu-new Date(homNay).getUTCDay()+7)%7
    return cach?ngaySau(homNay,cach):''
  })
  const phut=lay(/(?<!\S)(\d{1,4})\s*(phút|p|tiếng|minutes?|min|hours?)(?=\s|,|$)/giu,m=>{
    const n=Number(m[1])*(/tiếng|hour/i.test(m[2])?60:1)
    return n>0 && n<=1440?String(n):''
  })
  const gio=lay(/(?<!\S)(?:lúc |at )?(\d{1,2})(?:h(\d{2})?|:(\d{2})| giờ|(?=\s*(?:am|pm)))(?:\s*(sáng|chiều|tối|am|pm))?(?=\s|,|$)/giu,m=>{
    let h=Number(m[1])
    const p=m[2]||m[3]||'00'
    if(+p>59 || h>23 || (m[4] && (h>12 || !h)))return ''
    if(m[4])h=h%12+(/am|sáng/i.test(m[4])?0:12)
    return String(h).padStart(2,'0')+':'+p
  })
  return {title:title.replace(/^[ ,]+|[ ,]+$/g,'').replace(/\s+/g,' '),ngay,gio,phut}
}
