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
const meanings=[
 ['HEAD','current position','vị trí hiện tại'],['index','staging area','vùng chờ'],['staging area','copy prepared for commit','bản chuẩn bị commit'],
 ['working tree','files on disk','bản làm việc trên đĩa'],['checkout','working copy','bản đang mở'],
 ['commit','saved snapshot','bản chụp đã lưu'],['branch','name pointing to a commit','nhánh'],['tree','snapshot directory listing','cây đường dẫn'],
 ['blob','stored file contents','dữ liệu tệp'],['diff','comparison of two versions','phần chênh lệch'],['patch','set of changes','bản vá'],
 ['hunk','group of nearby edits','khối sửa liền nhau'],['reflog','local record of reference moves','nhật ký di chuyển tham chiếu'],
 ['stash','saved unfinished edits','việc cất tạm'],['worktree','linked working directory','thư mục làm việc liên kết'],
 ['merge','join histories','nhập nhánh'],['rebase','replay commits on a new base','phát lại commit trên gốc mới'],
 ['revert','reverse a change in a new commit','đảo thay đổi bằng commit mới'],['reset','move the branch tip','dời đầu nhánh'],
 ['fast-forward','advance without a merge commit','tua thẳng'],['squash','combine changes','gộp thay đổi'],
 ['fixup','correction for an earlier commit','bản sửa để gộp'],['autosquash','automatic folding of corrections','tự gộp bản sửa'],
 ['cherry-pick','copy a chosen change','chép riêng một thay đổi'],['amend','replace the last commit','sửa commit cuối'],
 ['tag','fixed name for a version','thẻ phiên bản'],['hotfix','urgent release fix','bản vá nóng'],
 ['hook','event-triggered script','script chạy khi có sự kiện'],['pre-commit','before committing','trước khi commit'],
 ['pre-receive','before accepting a push','trước khi nhận lần đẩy'],['bare','repository without a working copy','kho không có bản làm việc'],
 ['upstream','source branch or repository','nhánh hoặc kho nguồn'],['remote','named repository','kho xa'],
 ['fetch','download updates','tải cập nhật'],['pull','fetch and integrate','tải rồi nhập'],['push','send updates','đẩy thay đổi'],
 ['fork','separate project copy','bản sao dự án riêng'],['PR','pull request','đề xuất nhập nhánh'],
 ['CI','automated checks','kiểm tra tự động'],['lint','source checks','kiểm tra mã nguồn'],['LFS','Large File Storage','lưu tệp lớn'],
 ['submodule','linked repository','kho con'],['gitlink','recorded submodule commit','mốc commit kho con'],
 ['sparse checkout','partial working copy','bản mở thưa'],['sign-off','contributor declaration','xác nhận đóng góp'],
 ['lease','expected remote tip','điều kiện về đầu nhánh xa'],['bisect','binary search through history','tìm lỗi bằng chia đôi lịch sử'],
 ['blame','line attribution','truy nguồn từng dòng'],['log','history listing','nhật ký'],['CRLF','Windows-style line ending','xuống dòng kiểu Windows'],
 ['LF','Unix-style line ending','xuống dòng kiểu Unix'],['XML','structured text with tags','văn bản có cấu trúc thẻ']
]
function explainTerms(phrase,seen,i,id){
 return phrase.replace(/[\p{L}\p{N}_./@-]+(?: checkout)?/gu,word=>{
   const key=word.replace(/\.$/,'').toLowerCase()
   if(key.endsWith(' checkout')&&key!=='sparse checkout')return word.replace(/checkout/,i?'checkout (bản đang mở)':'checkout (working copy)')
   const def=meanings.find(row=>row[0].toLowerCase()===key)
   if(!def||seen.has(key)||key==='patch'&&id.startsWith('10.1/')||key==='head'&&phrase.includes('HEAD^')||key==='reset'&&phrase.includes('bisect reset'))return word
   seen.add(key)
   const suffix=word.endsWith('.')?'.':''
   return word.slice(0,word.length-suffix.length)+' ('+def[i+1]+')'+suffix
 })
}
export function render(id,d,i){
 const row=entries.get(id)
 if(!row)return null
 const seen=new Set()
 const format=s=>esc(explainTerms(s.trim(),seen,i,id))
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
