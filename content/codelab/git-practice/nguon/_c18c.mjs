import {q,m,o,lines,put,add,team,a,b,s,bs,files,save,pull,history,fetch,log,hub,push,head,stage,commit,start,main,diff,show,graph,fromB,fromA,report,merge,inA,branch,feature,receive,undo,verify,fail,safe,publish} from './_tinh-huong.mjs'
const guard=lines(put('hub.git/hooks/pre-receive','#!/bin/sh\nwhile read old new ref; do\n  if test "$ref" = refs/heads/main; then echo "Review required" >&2; exit 1; fi\ndone'),'chmod +x hub.git/hooks/pre-receive')
const guarded=team(undefined,lines(guard,save('footer','Help','Footer')))
const routes=team(add('routes','/home Home','Routes'),lines(fromA('routes','/home Home\n/home Other','Duplicate'),pull))
const test="awk '{print $1}' a/routes | sort | uniq -d"
const fix=put('a/routes','/home Home\n/help Other')
const send=a('push -u origin feat/footer')
const proof=lines(hub('branch'),a('branch -vv'),history)
const hint='git -C a push origin main~the server would accept a second try|máy chủ sẽ nhận lần thử thứ hai~the hook still blocked main|hook vẫn chặn main'
const note='git -C a branch feat/footer~Teo would see the branch|Teo sẽ thấy nhánh~the name existed only in a|tên chỉ tồn tại trong a'
const repair='git -C a add routes~the duplicate would disappear|mục trùng sẽ biến mất~staging preserved the duplicate|vùng chờ giữ mục trùng'
const review='The local hook rejects direct updates to main.|Hook cục bộ từ chối cập nhật trực tiếp main.~Teo can inspect the published feature before integration.|Teo có thể xem tính năng đã gửi trước khi nhập.'
const repaired='The two handlers now use distinct paths.|Hai trình xử lý giờ dùng đường dẫn khác nhau.~The new commit preserves the shared history.|Commit mới giữ lịch sử chung.'
const bad=team(undefined,lines(publish('feat/report','report','Broken','Report'),pull))
const rev=a('revert -m 1 --no-edit HEAD')
const undone=lines(bad,rev,push,pull)
const check=lines(history,b('ls-files'))
const inspect=a('log -1 --format="%s %P"')
const revertWhy='Parent one is the previous main.|Cha thứ nhất là main trước khi nhập.~Revert records a new commit and keeps both parents reachable.|Revert tạo commit mới và giữ đường tới cả hai cha.'
const error='git -C a revert HEAD~Git would infer the mainline|Git sẽ tự đoán cha chính~the merge required a parent number|commit nhập cần số thứ tự cha'
const other='git -C a revert -m 2 HEAD~the second parent was main|cha thứ hai là main~it was the feature tip|đó là đầu nhánh tính năng'
export default [[
 q(routes,lines('cat a/routes',test),history,'Two handlers for one URL|Hai bộ xử lý cùng URL',
 'Rin merged her route change without review and Teo got an error when opening the home page. He inspected the route table to find the duplicated path.|Rin nhập thay đổi định tuyến mà chưa review và Teo gặp lỗi khi mở trang chủ. Bạn ấy xem bảng định tuyến để tìm đường dẫn bị trùng.',
 'Which path should the team investigate?|Nhóm cần kiểm tra đường dẫn nào?',
 '/home~/help~/other~/index',
 'Two entries use /home.|Hai mục cùng dùng /home.~There is no /help entry yet.|Chưa có mục /help.~Other is a handler name.|Other là tên bộ xử lý.~The table has no /index route.|Bảng không có tuyến /index.',
 'the new path was already registered|đường dẫn mới đã đăng ký~only /home appeared|chỉ /home xuất hiện','the handler name was the URL|tên bộ xử lý là URL~the URL was in the first column|URL ở cột đầu','read'),
 q(guarded,fail(push),history,'A server-side refusal|Máy chủ từ chối',
 'Rin tried to push Footer straight to main and saw Review required. Teo wants to identify the local server check that blocked the update.|Rin thử đẩy thẳng Footer lên main và thấy Review required. Teo muốn xác định phép kiểm trên máy chủ cục bộ đã chặn cập nhật.',
 'Which file contains the rule on the bare hub?|Tệp nào chứa quy tắc trên kho bare?',
 'hub.git/hooks/pre-receive~a/.git/hooks/pre-commit~a/.gitignore~b/.git/config',
 'The hub runs pre-receive before accepting refs.|Kho chung chạy pre-receive trước khi nhận tham chiếu.~Pre-commit runs before a local commit.|Pre-commit chạy trước commit cục bộ.~Ignore rules affect file selection.|Quy tắc bỏ qua tác động việc chọn tệp.~Teo’s settings cannot reject Rin’s push.|Cấu hình của Teo không chặn được lần đẩy của Rin.',
 'the local commit hook rejected the push|hook commit trên máy từ chối push~the commit had already succeeded|commit đã thành công','ignore rules restricted branches|quy tắc bỏ qua hạn chế nhánh~they only affected paths|chúng chỉ tác động đường dẫn'),
 q(lines(guarded,start('feat/footer')),lines(s,history),hub('branch'),'A route to review|Đường tới review',
 'Rin made feat/footer at the rejected commit and Teo cannot see it yet. She wants to publish that branch with tracking for review.|Rin tạo feat/footer tại commit bị từ chối và Teo chưa thấy nhánh. Bạn ấy muốn gửi nhánh đó kèm theo dõi để review.',
 'Which command fits the hub rule?|Lệnh nào đúng quy tắc kho chung?',
 inA('push -u origin feat/footer~push origin main~fetch origin~push origin feat/footer'),
 'The feature push sets tracking.|Lần đẩy tính năng đặt theo dõi.~The hook blocks main.|Hook chặn main.~Fetch downloads refs.|Fetch tải tham chiếu về.~Plain push omits the tracking request.|Push thường thiếu yêu cầu theo dõi.',
 'main would accept this commit now|main giờ sẽ nhận commit~the rule still applied|quy tắc vẫn áp dụng','fetch published the branch|fetch công bố nhánh~the server received no update|máy chủ không nhận cập nhật'),
 m(routes,[test,fix,stage('routes'),commit('Separate routes'),push,pull],lines('cat b/routes',history),
 'An urgent route repair|Sửa gấp đường dẫn','Teo opened /home and saw two handlers registered for the same URL. Rin wants to keep Home on /home and move Other to /help in a new shared commit.|Teo mở /home và thấy hai bộ xử lý đăng ký cùng URL. Rin muốn giữ Home ở /home và chuyển Other sang /help trong commit chung mới.',
 'List duplicate URLs in a/routes. Change the second entry to /help Other. Stage routes. Commit as Separate routes. Push main from a. Pull in b with --ff-only.|Liệt kê URL trùng trong a/routes. Đổi mục thứ hai thành /help Other. Chọn routes. Commit với tên Separate routes. Đẩy main từ a. Kéo ở b với --ff-only.',repaired,repair,
 'git -C a revert HEAD~both handlers would survive|cả hai bộ xử lý sẽ còn~the second entry would be removed|mục thứ hai sẽ bị gỡ'),
 m(guarded,[start('feat/footer'),send,b('fetch origin'),b('show origin/feat/footer:footer')],proof,
 'A second pair of eyes|Thêm người xem bài','Rin’s direct push was blocked by the review hook. Teo wants to read the proposed footer from his clone while shared main stays at Start.|Lần đẩy thẳng của Rin bị hook review chặn. Teo muốn đọc chân trang đề xuất từ bản sao của mình trong khi main chung vẫn ở Start.',
 'Create feat/footer at the current commit in a. Push the feature with tracking. Fetch in b. Read footer from origin/feat/footer in b.|Tạo feat/footer tại commit hiện tại trong a. Đẩy nhánh tính năng kèm theo dõi. Fetch ở b. Đọc footer từ origin/feat/footer trong b.',review,hint,note),
 o(guarded,fail(push),[a('log --oneline origin/main..HEAD'),start('feat/footer'),send,b('fetch origin'),b('show origin/feat/footer:footer')],proof,
 'A rejected shortcut|Đường tắt bị chặn','Rin saw the hook reject her shortcut and wants to inspect the unpublished commit before branching. Teo wants to fetch the proposal and read its footer for review.|Rin thấy hook chặn đường tắt và muốn xem commit chưa gửi trước khi tách nhánh. Teo muốn tải đề xuất rồi đọc chân trang để review.',
 'Which sequence follows the review process?|Thứ tự nào thực hiện đúng quy trình review?',review,hint,note)
],[
 q(bad,lines(inspect,log),a('log -1 --format=%s HEAD^1'),'The mainline parent|Commit cha chính',
 'Teo pulled a broken report merge and Rin wants to keep the old main when reverting. She inspected the two parents of the merge in a.|Teo kéo lần nhập báo cáo bị lỗi và Rin muốn giữ main cũ khi hoàn tác. Bạn ấy đã xem hai commit cha của lần nhập trong a.',
 'Which parent represents main before the merge?|Cha nào đại diện cho main trước khi nhập?',
 'HEAD^1~HEAD^2~HEAD~feat/report',
 'The first parent was the checked-out main.|Cha đầu là main đang mở lúc nhập.~The second parent was Report.|Cha thứ hai là Report.~HEAD is the merge itself.|HEAD là chính commit nhập.~The feature points to Report.|Nhánh tính năng trỏ tới Report.',
 'the feature parent was the base|cha phía tính năng là gốc~that parent contained the broken report|cha đó chứa báo cáo lỗi','HEAD was the old main|HEAD là main cũ~HEAD already included the merge|HEAD đã có lần nhập','read'),
 q(bad,lines(inspect,history),a('ls-tree -r --name-only HEAD^1'),'A broken merge on the hub|Lần nhập hỏng trên kho chung',
 'Rin confirmed that the first parent is the last good main. Teo already pulled the merge, so they want a new commit that reverses the feature.|Rin xác nhận cha thứ nhất là main còn tốt cuối cùng. Teo đã kéo bản nhập nên nhóm muốn tạo commit mới đảo thay đổi tính năng.',
 'Which command should Rin use on clean main?|Rin nên dùng lệnh nào trên main sạch?',
 inA('revert -m 1 --no-edit HEAD~revert -m 2 --no-edit HEAD~revert --no-edit HEAD~merge feat/report'),
 'The first parent supplies the baseline.|Cha thứ nhất cung cấp bản gốc.~Parent two keeps the feature side.|Cha thứ hai giữ phía tính năng.~Reverting a merge needs a mainline.|Đảo commit nhập cần chọn cha chính.~Merging again cannot undo the feature.|Nhập lại không đảo tính năng.',
 'parent two was the previous main|cha thứ hai là main trước đó~it was the feature tip|đó là đầu nhánh tính năng','Git would choose the mainline|Git sẽ chọn cha chính~it required a parent number|lệnh cần số thứ tự cha'),
 q(undone,lines(log,files),merge('feat/report'),'An empty second merge|Lần nhập lại không có thay đổi',
 'Rin reverted the report merge and Teo asked her to merge the unchanged branch again. The report file is missing and she wants to predict the result.|Rin đảo lần nhập báo cáo rồi Teo nhờ nhập lại nhánh chưa sửa. Tệp report đang thiếu và Rin muốn đoán kết quả.',
 'What does Git report when merging feat/report again?|Git báo gì khi nhập lại feat/report?',
 'Already up to date.~A new merge commit|Một commit nhập mới~A conflict in report|Xung đột trong report~A restored file|Tệp được khôi phục',
 'Report remains an ancestor of main.|Report vẫn là tổ tiên của main.~No new commit needs integration.|Không có commit mới cần nhập.~There is no new competing edit.|Không có bản sửa mới cạnh tranh.~The revert removed the file from the snapshot only.|Revert chỉ bỏ tệp khỏi bản chụp.',
 'revert removed the old merge|revert xoá lần nhập cũ~the merge remained in history|lần nhập vẫn còn trong lịch sử','the missing file forced a conflict|tệp thiếu sẽ gây xung đột~the branch was already an ancestor|nhánh đã là tổ tiên','predict'),
 m(bad,[inspect,rev,push,pull],check,
 'A failed report after pull|Báo cáo lỗi sau khi kéo','Teo pulled main and saw the broken report. Rin wants to check the parents and undo the merge on shared main while retaining its history.|Teo kéo main và thấy báo cáo lỗi. Rin muốn kiểm tra các cha rồi đảo lần nhập trên main chung mà vẫn giữ lịch sử.',
 'Inspect the merge parents in a. Revert the merge with parent one as mainline. Push the new commit. Pull in b with --ff-only.|Xem các cha của commit nhập ở a. Đảo lần nhập với cha thứ nhất làm gốc. Đẩy commit mới. Kéo ở b với --ff-only.',revertWhy,error,other),
 m(undone,[undo,put('a/report','Ready'),stage('report'),commit('Repair'),push,pull],lines(history,'cat b/report'),
 'A corrected report|Báo cáo đã sửa','Rin reverted the broken merge and the team now wants the report back. Teo approved a correction, so Rin wants to reverse the revert locally and fix the file before sharing either commit.|Rin đảo lần nhập hỏng và nhóm giờ muốn lấy lại báo cáo. Teo đã duyệt bản sửa nên Rin muốn đảo commit hoàn tác trên máy rồi sửa tệp trước khi chia sẻ cả hai commit.',
 'Revert the latest revert in a. Write Ready to a/report. Stage report. Commit as Repair. Push both commits on main. Pull in b with --ff-only.|Đảo commit hoàn tác cuối ở a. Ghi Ready vào a/report. Chọn report. Commit với tên Repair. Đẩy cả hai commit lên main. Kéo ở b với --ff-only.',
 'Reverting the revert restores the file.|Đảo commit hoàn tác khôi phục tệp.~Repair provides the corrected content.|Repair cung cấp nội dung đã sửa.',
 'git -C a merge feat/report~the file would return|tệp sẽ trở lại~the branch was already merged|nhánh đã được nhập','git -C a revert -m 1 HEAD~the latest commit was a merge|commit cuối là commit nhập~the revert had one parent|commit hoàn tác chỉ có một cha'),
 o(bad,lines(s,history),[inspect,rev,push,pull,b('ls-files')],check,
 'The shared rollback|Hoàn tác trên nhánh chung','Teo sees a broken report in b and Rin sees the same merge in a. They want to inspect its parents, reverse it on main and verify the result in b.|Teo thấy báo cáo lỗi ở b và Rin thấy cùng lần nhập ở a. Hai bạn muốn kiểm tra cha, đảo lần nhập trên main rồi kiểm tra kết quả ở b.',
 'Which sequence ends with Teo listing the updated files?|Thứ tự nào kết thúc bằng việc Teo liệt kê các tệp đã cập nhật?',revertWhy,error,other)
]]
