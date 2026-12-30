import {scenes} from './_ke-chuyen.mjs'
import {groups} from './_ke-nhom.mjs'
import {later} from './_ke-sau.mjs'
import {detail} from './_ke-them.mjs'
import {stepsFor} from './_buoc.mjs'
import {focus} from './_ly.mjs'
import {more} from './_ly-sau.mjs'
import {describe} from './_lenh.mjs'
import {mistakes} from './_loi.mjs'
import {evidence} from './_doi-chieu.mjs'
import {outputs} from './_doi-chieu-sau.mjs'
import {sequence} from './_noi-y.mjs'
import {endings} from './_noi-cuoi.mjs'
import {polished} from './_sua-van.mjs'
import {labs} from './_moc-van.mjs'
import {spoken} from './_tra-loi.mjs'
const texts={...scenes,...groups,...later}
const facts={...focus,...more,...sequence,...endings}
const pair=s=>s.replace('|','|||')
const side=(s,i)=>s.split('|||')[i]??s
const size=t=>t.trim().split(/\s+/).length
const lower=s=>s.replace(/^[A-ZÀ-Ỹ](?=[a-zà-ỹ])/u,c=>c.toLowerCase())
const join=(a,b)=>a.split('|').map((s,i)=>s+' '+b.split('|')[i]).join('|')
const added = {
'1.3/2':'She used an option that automatically takes changes to tracked files when committing, and she needs to know whether that includes a newly created path.|Bạn ấy dùng tuỳ chọn tự lấy thay đổi của tệp đang theo dõi khi commit và cần xác định nó có lấy cả đường dẫn vừa tạo không.',
'1.5/1':'The file contains output from the first run, and the worker appended new output after the rule was committed. She wants future runs to stay out of her next patch.|Tệp chứa kết quả lần chạy đầu và tiến trình đã ghi thêm kết quả sau khi commit quy tắc. Rin muốn các lần chạy sau không lẫn vào bản vá kế tiếp.',
'2.1/2':'The review covers the introduction of the service, so she needs the subject that matches both the message search and the file path rather than the most recent edit alone.|Lượt duyệt xét lúc dịch vụ mới ra đời nên bạn ấy cần tiêu đề khớp cả phần tìm lời nhắn và đường dẫn tệp, thay vì chỉ xem bản sửa mới nhất.',
'2.2/2':'The release engineer asked for the two values in the order Git prints them. Teo wants to give an answer without replacing the working file or changing the active branch.|Người phụ trách phát hành yêu cầu báo hai giá trị theo thứ tự Git in ra. Teo muốn trả lời mà không thay tệp đang làm hay đổi nhánh hiện tại.',
'2.3/2':'The two commits both touched the line, but the search below checks the number of occurrences of a string. Rin wants to know whether changing the number alone is enough to match the search.|Cả hai commit đều sửa dòng đó nhưng lệnh bên dưới đếm số lần xuất hiện của chuỗi. Rin muốn biết chỉ đổi con số đã đủ để khớp điều kiện tìm kiếm chưa.',
'2.3/5':'The reviewer needs to know which earlier changes led to the current limit. Rin wants one query that starts at the current path and continues through the rename into the older history.|Người duyệt cần biết thay đổi nào dẫn đến giới hạn hiện tại. Rin muốn dùng một truy vấn bắt đầu ở đường dẫn hiện tại rồi lần qua lần đổi tên để xem lịch sử cũ.',
'2.5/2':'The incident report needs the commit that changed the actual delay. Rin wants to know if the last edit of the line is enough to identify that change when a formatting pass came later.|Báo cáo sự cố cần commit đã đổi thời gian chờ thực tế. Rin muốn biết lần sửa cuối của dòng có đủ để tìm ra thay đổi ấy khi sau đó còn một lượt định dạng không.',
'8.1/2':'He can still inspect the original through the saved branch. The reviewer wants to know whether keeping the subject also keeps the original commit ID after the test is included.|Bạn ấy vẫn có thể xem bản gốc qua nhánh đã lưu. Người duyệt muốn biết giữ tiêu đề có giúp giữ cả mã commit cũ sau khi đưa kiểm thử vào không.',
'8.1/3':'She wants to inspect exactly what will be included in the replacement before running amend. The original subject must stay unchanged so the review still refers to Add guide.|Bạn ấy muốn xem chính xác nội dung sẽ vào bản thay thế trước khi chạy amend. Tiêu đề gốc phải giữ nguyên để người duyệt vẫn nhận ra Add guide.',
'9.2/3':'The reviewer asked how to prove that the staged file and the commit refer to the same tree. Teo wants to record the tree ID before the commit and compare it with the result afterward.|Người duyệt hỏi cách chứng minh tệp đã chọn và commit cùng trỏ tới một cây. Teo muốn ghi mã cây trước khi commit rồi so với kết quả sau đó.',
'11.1/2':'The message gives no input value, sequence of actions or observed result. Teo wants to send the author a concrete request for the evidence needed to turn the message into a useful ticket.|Tin nhắn thiếu giá trị đầu vào, trình tự thao tác và kết quả quan sát. Teo muốn hỏi người báo lỗi những thông tin cần thiết để lập phiếu mà người khác có thể tự kiểm tra.',
'11.2/2':'The build is configured to run only if the first command succeeds. Teo wants to know whether the missing output means the build itself failed or the runner never reached it.|Bản dựng chỉ chạy khi lệnh đầu thành công. Teo muốn biết thiếu sản phẩm dựng là do bước dựng bị lỗi hay chương trình chưa chạy đến bước đó.',
'11.3/1':'The researcher asks where to send the technical details before a patch is ready. Teo wants to point to the channel named in the project policy and keep the report within the responsible team.|Người nghiên cứu hỏi nên gửi chi tiết kỹ thuật ở đâu trước khi có bản vá. Teo muốn chỉ đúng kênh trong chính sách dự án và giữ báo cáo trong nhóm phụ trách.',
'12.2/2':'The earlier signature was created with an explicit option, and the next commit uses the default settings. Teo wants to interpret the status codes in the same order as the log lists the subjects.|Chữ ký trước được tạo bằng tuỳ chọn chỉ định rõ, còn commit kế tiếp dùng cấu hình mặc định. Teo muốn đọc mã trạng thái theo đúng thứ tự tiêu đề trong log.'
}
const swaps = {
 '9.1/2':'Teo switched from main to a detached checkout at its only commit. He wants to see what Git writes to .git/HEAD.|Teo chuyển từ main sang bản mở tách rời tại commit duy nhất. Bạn ấy muốn xem Git ghi gì vào .git/HEAD.',
 '9.1/3':'Mia read the symbolic reference in HEAD. She wants to compare it with the direct reference before returning to main.|Mia đọc tham chiếu ký hiệu trong HEAD. Bạn ấy muốn so với tham chiếu trực tiếp trước khi về main.',
 '9.1/4':'Rin staged a new port for api.txt and wants to see which object Git selected. She needs to compare that entry with the previous commit.|Rin chọn cổng mới cho api.txt và muốn biết Git đã chọn đối tượng nào. Bạn ấy cần so mục đó với commit trước.',
 '9.1/5':'Teo packed the branch references and could no longer find a separate file for main. He wants to check that Git can still resolve the name.|Teo gói tham chiếu nhánh rồi không còn thấy tệp riêng cho main. Bạn ấy muốn xác nhận Git vẫn tra được tên này.',
 '9.2/2':'Rin renamed a file without editing its contents. She wants to check whether Git needs a new object for the data.|Rin đổi tên tệp mà không sửa nội dung. Bạn ấy muốn biết Git có cần tạo đối tượng mới cho dữ liệu không.',
 '9.2/3':'Teo changed the port to 81 and wants to inspect the tree Git will record. He needs to prepare the index before creating the commit.|Teo đổi cổng thành 81 và muốn xem cây Git sẽ ghi. Bạn ấy cần chuẩn bị vùng chờ trước khi tạo commit.',
 '9.2/5':'Mia saw a rename in a patch and suspects the author changed the file too. She wants to check the two object IDs and the rename score.|Mia thấy một lần đổi tên trong bản vá và nghi tác giả đã sửa cả nội dung. Bạn ấy muốn kiểm tra hai mã đối tượng và điểm đổi tên.',
 '9.3/2':'Teo counted six reachable loose objects in a fresh repository. He wants to predict the counts after packing them.|Teo đếm được sáu đối tượng rời còn truy cập được trong kho mới. Bạn ấy muốn dự đoán số lượng sau khi gói.',
 '9.3/3':'Rin ran maintenance and saw count drop to zero. She needs to read the old port configuration and wants to know whether it survived.|Rin chạy bảo trì và thấy count về không. Bạn ấy cần đọc cấu hình cổng cũ và muốn biết bản đó còn không.',
 '9.3/4':'Mia noticed the repository was ready for maintenance. Her team wants to record the object counts before and after packing.|Mia thấy kho đã đến lúc bảo trì. Nhóm muốn ghi số đối tượng trước và sau khi gói.',
 '9.3/6':'Teo checked both port values and found them accessible. He wants to count each object type inside the pack.|Teo kiểm tra cả hai giá trị cổng và thấy đều đọc được. Bạn ấy muốn đếm từng loại đối tượng trong gói.',
 '10.1/1':'Rin staged a port edit on main and opened room as a second checkout. She wants to know whether that edit is also staged there.|Rin chọn bản sửa cổng trên main rồi mở room làm bản thứ hai. Bạn ấy muốn biết bản sửa có được chọn ở đó không.',
 '10.1/2':'Teo tried to open main again while it was active in the first directory. Git refused, so he wants a third editable checkout.|Teo thử mở lại main khi nhánh đang hoạt động trong thư mục đầu. Git từ chối nên bạn ấy muốn tạo bản mở thứ ba để sửa.',
 '10.1/3':'Mia got a request for a port fix while a teammate was using main. She wants to work in room on a separate branch.|Mia nhận yêu cầu sửa cổng khi đồng đội đang dùng main. Bạn ấy muốn làm trong room trên nhánh riêng.',
 '10.1/4':'Rin opened main and found port 80 in the service configuration. Her colleague needs a fix for port 81 while main stays at 80.|Rin mở main và thấy cổng 80 trong cấu hình dịch vụ. Đồng nghiệp cần bản sửa sang 81 trong khi main vẫn giữ 80.',
 '10.1/5':'Teo finished his fix in room and confirmed that the checkout was clean. He wants to remove the directory but keep patch.|Teo làm xong bản sửa trong room và thấy bản mở đã sạch. Bạn ấy muốn gỡ thư mục mà giữ patch.',
 '10.2/2':'Rin cloned the project and saw a minus sign before the library ID. She wants to retrieve the exact pinned version.|Rin clone dự án và thấy dấu trừ trước mã thư viện. Bạn ấy muốn lấy đúng phiên bản đã ghim.',
 '10.2/3':'Teo inspected the local library and found guide. He wants to add the library under vendor and record the selected revision.|Teo xem thư viện cục bộ và thấy guide. Bạn ấy muốn thêm thư viện dưới tên vendor rồi ghi lại bản đã chọn.',
 '10.2/4':'Rin opened reader and found the library directory empty. She wants to initialize it using the local file transport and verify the guide.|Rin mở reader và thấy thư mục thư viện trống. Bạn ấy muốn khởi tạo bằng giao thức tệp cục bộ rồi kiểm tra hướng dẫn.',
 '10.2/5':'Teo opened the local library to revise guide. He wants the parent repository to point to the new commit rather than the old pin.|Teo mở thư viện cục bộ để sửa guide. Bạn ấy muốn kho cha trỏ tới commit mới thay cho mốc cũ.',
 '10.3/1':'Rin limited her checkout to api and found ui/label missing on disk. She wants to understand why Git can still read that path.|Rin giới hạn bản mở ở api và thấy ui/label vắng trên đĩa. Bạn ấy muốn hiểu vì sao Git vẫn đọc được đường dẫn đó.',
 '10.3/3':'Teo ran a build from a sparse checkout and the build could not find ui/label. He wants both API and UI on disk.|Teo chạy dựng từ bản mở thưa và chương trình không tìm thấy ui/label. Bạn ấy muốn có cả API và UI trên đĩa.',
 '10.3/4':'Mia selected api for a small checkout. She wants to read the UI file from history before restoring all paths to disk.|Mia chọn api cho bản mở gọn. Bạn ấy muốn đọc tệp UI từ lịch sử trước khi đưa mọi đường dẫn về đĩa.',
 '11.1/2':'Teo received a message saying the cart was broken. He wants to ask for enough information to reproduce the problem.|Teo nhận tin nhắn báo giỏ hàng hỏng. Bạn ấy muốn hỏi thêm dữ kiện để tái hiện lỗi.',
 '11.1/3':'Mia opened ticket 12 and prepared a proposed cart fix. She wants to link the commit to the issue and inspect the message locally.|Mia mở phiếu 12 và chuẩn bị bản sửa giỏ hàng. Bạn ấy muốn liên kết commit với phiếu rồi xem lời nhắn trên máy.',
 '11.1/4':'Rin entered -1 as the cart quantity and saw a negative total. She expected the input to be rejected and wants a reproducible report.|Rin nhập số lượng -1 và thấy tổng tiền âm. Bạn ấy mong hệ thống từ chối dữ liệu này và muốn ghi báo cáo có thể tái hiện.',
 '11.2/2':'Teo ran lint and saw exit code 1 when it encountered console.log. There is no dist directory yet, and he wants to predict what happens to the build.|Teo chạy lint và thấy mã thoát 1 khi gặp console.log. Thư mục dist chưa có nên bạn ấy muốn đoán bước dựng sẽ ra sao.',
 '11.2/3':'Mia retried the local check and got the same failure. She wants to fix the source that caused the error.|Mia thử lại phép kiểm cục bộ và vẫn gặp lỗi cũ. Bạn ấy muốn sửa nguồn gây lỗi.',
 '11.3/2':'Mia opened a dependency alert for a hypothetical affected package. She wants to identify the feature that can propose a patch when one is available.|Mia mở cảnh báo về gói phụ thuộc giả định bị ảnh hưởng. Bạn ấy muốn xác định tính năng có thể đề xuất bản vá khi có bản sửa.',
 '12.1/2':'Teo placed a script at the configured hook path and tried to commit. The script did not run, so he wants to check what is missing.|Teo đặt script vào đường dẫn hook đã cấu hình rồi thử commit. Script không chạy nên bạn ấy muốn tìm phần còn thiếu.',
 '12.1/5':'Mia tested a local hook and a teammate asked for the same check. She wants to share the executable script and inspect the local path setting.|Mia thử hook cục bộ rồi có bạn xin dùng cùng phép kiểm. Bạn ấy muốn chia sẻ script thực thi và kiểm tra cấu hình đường dẫn trên máy.',
 '12.2/2':'Teo signed Signed note explicitly while automatic signing was off. He wants to predict the status codes after creating the next commit.|Teo ký riêng Signed note khi đang tắt tự ký. Bạn ấy muốn đoán mã trạng thái sau khi tạo commit tiếp theo.',
 '12.2/5':'Mia configured a temporary SSH key and a trusted signer list. She wants to try automatic signing and compare the two most recent commits.|Mia cấu hình khoá SSH tạm và danh sách người ký được tin cậy. Bạn ấy muốn thử tự ký rồi so hai commit gần nhất.',
 '12.3/4':'Rin checked the temporary bare server and found that it accepts main. She wants to install a rule that rejects direct updates and test it with a guide.|Rin kiểm tra máy chủ bare tạm và thấy nó nhận main. Bạn ấy muốn cài quy tắc từ chối cập nhật trực tiếp rồi thử với tệp hướng dẫn.'
}
export function rewrite(m,d,i){
 const id=m.number+'/'+(i+1)
 const chapter=Number(m.number.split('.')[0])
 const old=chapter<14
 if(old){
   const scene=texts[m.number].split('\n')
   const text=detail[id]&& !/^(Rin|Mia|Teo) /.test(detail[id])?join(scene[0],detail[id]):detail[id]??swaps[id]??scene[i]??scene[0]
   d.story=pair(added[id]?join(text,added[id]):text)
   if(d.kind==='manual') d.ask=stepsFor(id,d.ask)
   d.mistakes=mistakes(d,id)
 }
 d.prose=(sample)=>[0,1].map(lang=>answer(d,id,m.number,sample,lang)).join('|||')
}
function answer(d,id,number,sample,i){
 if(labs[id]||polished[id])return side(pair(labs[id]??polished[id]),i)
 const why=d.why.map(s=>side(s,i)).join(' ')
 const detail=side(pair(facts[id]??facts[number]??''),i)
 if(d.kind==='interview'){
   const opening=side(pair(spoken[id]),i)
   if(size(opening+' '+why)<=130)return opening+' '+why
   if(id==='8.3/6')return why+(i?' Tôi sẽ báo thời điểm thu hồi và người chịu trách nhiệm kiểm tra.':' I would also report when the credential was revoked and who will verify the cleanup.')
   if(id==='13.1/8')return why+(i?' Tôi sẽ báo nhóm mã commit mới để mọi người đối chiếu.':' I will give the team the new commit ID so everyone can verify the same correction.')
   return why
 }
 if(d.solve)return walk(d,id,why,detail,sample,i)
 const short=why.split(/(?<=\.) /)
 const extra=detail && size(why)<61?detail+' ':''
 let body=extra+why
 if(id==='1.1/1'||id==='1.1/2')body=detail+' '+short.slice(2).join(' ')
 if(id==='1.4/5')body=detail
 if(id==='16.4/2')body=detail+' '+short.slice(1).join(' ')
 return finish(body,d,sample,i)
}
function walk(d,id,why,detail,sample,i){
 const cmds=d.solve.split('\n')
 const proof=side(pair(evidence[id]??outputs[id]??''),i)
 const order=d.kind==='order'
 if(order && detail){
   const fact=why.split(/(?<=\.) /)
   const more=detail+' '+why
   if(size(more)>130)return detail+' '+fact.slice(0,3).join(' ')
   if(size(more)>=60)return more
   if(id==='16.3/6')return detail+' '+why+ (i?' Teo xem giá trị 2 trong bản đã gắn thẻ.':' Teo reads the value 2 from the tagged snapshot after fetching it.')
 }
 const lines=cmds.map(cmd=>describe(cmd)[i])
 if(order&&detail){
   const extra=detail+' '+why+' '+lines.at(-1)
   if(size(extra)>=60&&size(extra)<=130)return extra
 }
 const length=size(lines.join(' '))+size(proof)
 const short=length>117||cmds.length>10
 const steps=lines.map((s,k)=>{
   const before=cmds[k-1]??''
   const here=cmds[k]
   if(short)return compact(here,s,i)
   if(here.includes('commit')&&before.includes('add '))return (i?'Sau khi chọn tệp, ':'Once the file is staged, ')+lower(s)
   if(here.includes('push')&&before.includes('commit'))return (i?'Khi đã có commit mới, ':'Once the new commit exists, ')+lower(s)
   if(here.startsWith('git ')&&here.includes('add ')&&before.startsWith('printf '))return (i?'Dùng git add để ':'Use git add to ')+lower(s)
   return s
 })
 const body=steps.join(' ')
 if(proof){
   let result=body+' '+proof
   if(size(result)<60&&detail)result=detail+' '+result
   if(id==='1.6/1')result+=i?' Tiêu đề cuối ghi việc bổ sung tài liệu.':' The last subject identifies the documentation change, separate from the two switch changes.'
   if(id==='1.3/4')result+=i?' Hai khối sửa (hunk) cách nhau đủ xa để Git cho bạn chọn riêng.':'The two hunks are far enough apart to select independently in the patch prompt.'
   if(size(result)<60)result+=' '+why.split(/(?<=\.) /).slice(0,2).join(' ')
   if(id==='7.4/1')result+=i?' Thẻ cần chỉ tới chính bản phát hành.':' The tag should identify that same release commit on the server.'
   if(id==='14.4/4')result+=i?' Thay đổi này đi cùng tệp khi đồng đội kéo commit.':' The change travels with the file when teammates pull this commit.'
   return result
 }
 return finish(detail+' '+body+' '+why,d,sample,i)
}
function compact(cmd,line,i){
 const parts=cmd.replace(/^git -C \S+ /,'git ').split(' ')
 const verb=parts[0]==='git'?parts[1]:parts[0]
 const tail=parts.at(-1).replaceAll('"','')
 const word=(en,vi)=>i?vi:en
 if(verb==='printf'&&cmd.includes('proxy=8080'))return word('Keep both ports.','Giữ cả hai cổng.')
 if(verb==='printf'&&cmd.includes('Menu')&&cmd.includes('Cart'))return word('Keep Menu then Cart.','Giữ Menu rồi Cart.')
 if(verb==='printf')return word('Write ','Ghi ')+tail+'.'
 if(verb==='add')return word('Stage ','Chọn ')+parts.slice(2).join(' ').replace('-- ','')+'.'
 if(verb==='commit'&&cmd.includes('fixup!'))return word('Mark the fixup.','Đánh dấu fixup.')
 if(verb==='commit'&&cmd.includes(' -S'))return word('Sign the guide commit.','Ký commit hướng dẫn.')
 if(verb==='commit')return word('Commit the patch.','Commit bản vá.')
 if(verb==='switch'&&cmd.includes('-c '))return word('Start ','Tạo ')+parts[parts.indexOf('-c')+1]+'.'
 if(verb==='switch')return word('Switch to ','Chuyển sang ')+tail+'.'
 if(verb==='branch'&&parts[2]==='-f')return word('Align local main.','Dời main cục bộ.')
 if(verb==='branch')return word('Save ','Giữ ')+parts[2]+'.'
 if(verb==='log')return word('Check history.','Xem lịch sử.')
 if(verb==='diff')return word('Check the patch.','Kiểm tra bản vá.')
 if(verb==='status')return word('Inspect status.','Xem trạng thái.')
 if(verb==='merge'&&parts[2]==='--squash')return word('Prepare the combined patch for review.','Chuẩn bị bản vá gộp để duyệt.')
 if(verb==='merge'&&parts[2]==='--ff-only')return word('Fast-forward to ','Tua thẳng tới ')+tail+'.'
 if(verb==='merge'&&parts[2]==='--abort')return word('Abort the merge.','Huỷ lần nhập.')
 if(verb==='merge')return word('Merge ','Nhập ')+(cmd.includes('MERGE_HEAD')?parts[2]==='--no-edit'?parts[3]:parts[2]:tail)+'.'
 if(verb==='show')return word('Read ','Đọc ')+tail+'.'
 if(verb==='push')return word('Send ','Gửi ')+tail+'.'
 if(verb==='fetch')return word('Fetch updates.','Tải cập nhật.')
 if(verb==='config')return word('Configure ','Cấu hình ')+parts[2]+'.'
 if(verb==='rm')return word('Untrack ','Bỏ theo dõi ')+tail+'.'
 if(verb==='cat')return word('Read ','Đọc ')+tail+'.'
 if(verb==='rebase'||verb==='GIT_SEQUENCE_EDITOR=true')return word('Fold the fixup.','Gộp fixup.')
 if(verb==='bisect')return word('Bisect ','Bisect ')+parts[2]+'.'
 if(verb==='tag')return word('Tag the release.','Gắn thẻ phát hành.')
 if(verb==='gc')return word('Pack objects.','Gói đối tượng.')
 if(verb==='fsck')return word('Check integrity.','Kiểm toàn vẹn.')
 if(verb==='cat-file')return word('Inspect ','Xem ')+tail+'.'
 if(verb==='count-objects')return word('Count objects.','Đếm đối tượng.')
 if(verb==='ssh-keygen')return word('Generate a temporary key.','Tạo khoá tạm.')
 return line
}
function finish(text,d,sample,i){
 let body=text.trim()
 if(size(body)<60){
   const value=sample.result?.split('\n').find(s=>s.trim()&&s.length<65)
   if(value)body+=' '+(i?'Bạn có thể đối chiếu trực tiếp với dòng '+value+' trong kết quả của lệnh bên dưới.':'You can check this against the line '+value+' in the output of the command below.')
 }
 return body
}
