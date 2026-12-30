import {deck} from './_gon.mjs'
import {lines,base,edit,log,local,status,remoteLog,graph,branch,main,add} from './_de.mjs'
const r=lines(base,edit('api.txt','port=90','Raise port'),local)
const undo='git revert --no-edit HEAD'
const view=lines(log,'git show HEAD:api.txt')
const merge=lines(base,branch('rate'),add('limit','3','Set quota'),main,add('zone','east','Set zone'),'git merge -qm "Join rate" rate')
export default deck(r,'The shared main in the local bare repository hub.git contains Raise port. It changed 80 to 90.|main chung trong kho bare cục bộ hub.git chứa Raise port. Commit này đổi 80 thành 90.',
['A public mistake|Sai sót đã công bố',lines(log,remoteLog),'Which command undoes the value and preserves shared history?|Lệnh nào hoàn tác giá trị và giữ lịch sử chung?',
 [undo,'git reset --soft HEAD^','git restore api.txt','git commit --amend'],lines(undo,view),
 'Both logs contain Raise port. Revert creates a new inverse patch that restores 80.|Cả hai nhật ký chứa Raise port. Revert tạo bản vá ngược mới đưa về 80.~A soft reset moves the local tip away from the shared commit.|Reset soft dời đầu cục bộ khỏi commit chung.~Restore reads the current index containing 90.|Restore đọc vùng chờ đang chứa 90.~Amending would replace the published commit.|Amend sẽ thay commit đã công bố.',
 'You amended a shared commit and changed its identity.|Bạn amend commit chung nên đổi mã của nó.~You restored from the index and retained 90.|Bạn khôi phục từ vùng chờ nên vẫn giữ 90.',
 'Compare the two logs.|So hai nhật ký.~Keep the original ID reachable.|Giữ khả năng truy cập mã gốc.'],
['History after revert|Lịch sử sau revert',undo,'How many local commits remain and which port is active?|Còn bao nhiêu commit cục bộ và cổng nào đang dùng?',
 ['3, 80','2, 80','3, 90','1, 80'],view,
 'Revert applies the inverse of Raise port. Its new commit changes 90 back to 80.|Revert áp dụng phần ngược của Raise port. Commit mới đổi 90 về 80.~Two entries would omit the new reversal.|Hai mục sẽ thiếu lần đảo mới.~Keeping 90 would miss the inverse edit.|Giữ 90 sẽ bỏ qua lần sửa ngược.~One entry would mean losing both later commits.|Một mục sẽ làm mất cả hai commit sau.',
 'You counted only distinct port values and missed the third commit.|Bạn chỉ đếm giá trị cổng khác nhau nên thiếu commit thứ ba.~You expected the old patch to stay active and reported 90.|Bạn tưởng bản vá cũ vẫn có hiệu lực nên báo 90.',
 'Count the starting commits.|Đếm commit ban đầu.~Read the inverse change.|Đọc thay đổi ngược.'],
['Verify before publishing|Xác minh trước khi gửi',log,'Inspect the bad patch, revert it, verify 80 locally and then update the local server.|Xem bản vá lỗi, revert, xác minh 80 trên máy rồi cập nhật máy chủ cục bộ.',
 ['git show HEAD -- api.txt',undo,'git show HEAD:api.txt','git push origin main'],remoteLog,
 'The first show exposes the change to 90. Revert adds an inverse commit.|Lệnh show đầu cho thấy lần đổi sang 90. Revert thêm commit ngược.~The file check confirms 80 before publication. The local server can advance normally because the old tip remains an ancestor.|Phép kiểm tệp xác nhận 80 trước khi gửi. Máy chủ cục bộ có thể tiến bình thường vì đầu cũ vẫn là tổ tiên.',
 'You pushed before reverting and left the server at 90.|Bạn đẩy trước revert nên máy chủ vẫn ở 90.~You inspected the patch too late and saw the reversal instead.|Bạn xem bản vá quá muộn nên chỉ thấy lần đảo.',
 'Read the old patch first.|Đọc bản vá cũ trước.~Check the file before updating hub.git.|Kiểm tệp trước khi cập nhật hub.git.'],
['Revert an integration|Hoàn tác lần nhập',null,[graph,'git log -1 --format="%p"','git revert -m 1 --no-edit HEAD'],lines(graph,'git ls-tree --name-only HEAD',status),
 'Undo Join rate while retaining zone and the merge history. Keep the first parent as the reference.|Hoàn tác Join rate nhưng giữ zone và lịch sử nhập. Dùng cha thứ nhất làm mốc.',
 'The first parent contains zone and the second contains limit. Choosing parent one reverses the changes introduced relative to the receiving side.|Cha thứ nhất chứa zone, cha thứ hai có limit. Chọn cha thứ nhất đảo phần thêm so với phía nhận.~The new tree retains zone and api.txt. The merge still appears below the reversal in the graph.|Cây mới giữ zone và api.txt. Commit nhập vẫn hiện dưới lần đảo trong đồ thị.',
 'You omitted -m and Git could not select a parent.|Bạn bỏ -m nên Git không chọn được cha.~You chose parent two and removed the zone change.|Bạn chọn cha thứ hai nên bỏ thay đổi zone.',
 'Inspect the parent order.|Kiểm thứ tự cha.~Keep the receiving side.|Giữ phía nhận.',{repo:merge,story:'main merged rate after adding zone independently.|main nhập rate sau khi thêm zone độc lập.'}],
['The same branch comes back|Nhập lại cùng nhánh',lines(graph,'git branch --merged main'),'Why does merging rate again fail to restore limit?|Vì sao nhập lại rate không đưa limit trở lại?',
 ['Its tip is already an ancestor.|Đầu đã là tổ tiên.','The merge lost both parents.|Merge mất cả hai cha.','The branch was deleted.|Nhánh đã bị xoá.','The index is still conflicted.|Vùng chờ còn xung đột.'],lines('git merge rate','git ls-tree --name-only HEAD'),
 'Revert changed the snapshot while preserving the merge ancestry. Git can already reach rate from main.|Revert đổi bản chụp nhưng giữ quan hệ tổ tiên. Git đã đi được từ main tới rate.~The graph still has both parent edges.|Đồ thị vẫn có hai cạnh tới cha.~The merged list includes rate by name.|Danh sách nhánh đã nhập có tên rate.~A completed reversal leaves no unresolved entries here.|Lần đảo hoàn thành không để mục chưa giải ở đây.',
 'You repeated the merge and expected the reverted file back.|Bạn lặp merge nên chờ tệp đã hoàn tác trở lại.~You treated a revert as deleting history and misread the graph.|Bạn coi revert như xoá lịch sử nên đọc sai đồ thị.',
 'Trace the second parent.|Lần theo cha thứ hai.~Separate ancestry from content.|Tách quan hệ tổ tiên khỏi nội dung.',{repo:lines(merge,'git revert -m 1 --no-edit HEAD'),story:'The team reverted Join rate. The rate branch has no new work.|Nhóm đã revert Join rate. Nhánh rate chưa có việc mới.'}],
['Undo with a team watching|Hoàn tác khi nhóm đang dùng',lines(log,remoteLog),'A colleague has pulled this mistake. How do you fix it?|Đồng đội đã kéo bản lỗi này về. Bạn sửa thế nào?',
 ['Preserve the shared commit.|Giữ commit chung.','Explain the inverse patch.|Giải thích bản vá ngược.','Verify the result.|Xác minh kết quả.'],'What if the change also sent an email?|Nếu thay đổi còn gửi thư thì sao?',
 'I would keep Raise port in the history because my colleague already has it. I would revert that commit and inspect the inverse patch, which should change 90 back to 80. Then I would test the service and send the new commit through our usual review process. The shared branch can advance normally and my colleague can pull the correction without replacing their local history.|Tôi giữ Raise port trong lịch sử vì đồng đội đã có commit ấy. Tôi sẽ revert commit đó và kiểm bản vá ngược, dự kiến đổi 90 về 80. Sau đó tôi kiểm thử dịch vụ và gửi commit mới theo quy trình duyệt của nhóm. Nhánh chung có thể tiến bình thường và đồng đội kéo bản sửa mà không cần thay lịch sử cục bộ.',
 'You rewrote the published tip and created diverging histories.|Bạn viết lại đầu đã công bố nên tạo lịch sử rẽ nhánh.~You skipped the file check and missed a wrong reversal.|Bạn bỏ kiểm tệp nên không phát hiện lần đảo sai.',
 'Check who has the old commit.|Kiểm ai đã có commit cũ.~Explain how the branch advances.|Giải thích nhánh tiến thế nào.']
)
