import {C,R,P,O,M,I,lines,base,add,edit,put,log,graph,branch,main,state,status,commit,files,preview,server,remote,remoteLog,stale} from './_ca.mjs'
import {conflict} from './_kho.mjs'
const detached=lines(base,'git switch -q --detach HEAD',add('fix','ok','Repair login'))
const lost=lines(base,branch('feature'),add('guide','ready','Add guide'),main,graph,'git branch -D feature')
const trail='git reflog -4 --format="%gd %gs"'
const dropped=lines(base,put('api.txt','port=82'),'git stash push -qm "draft port"','git stash drop')
const dangling='git fsck --no-reflogs | grep "^dangling commit "'
const hash='$(git fsck --no-reflogs | awk \'$1=="dangling" && $2=="commit"{print $3}\')'
const restore='git stash store -m "Recovered port" '+hash
const edited=lines(base,edit('api.txt','port=90','Wrong port'))
const shared=lines(edited,'export GIT_ALLOW_PROTOCOL=file','git init -q --bare -b main hub.git','git remote add origin hub.git','git push -qu origin main')
const note=lines(server,add('draft','local','Draft'),put('probe','test'))
const before='git log --oneline origin/main..HEAD'
const inspect='git diff --name-status origin/main HEAD'
const mixed=lines(server,add('guide','ready','Add guide'),put('test','ok'))
const risky=lines(server,branch('docs'),add('guide','ready','Add guide'),add('trace.log','debug','Add trace'))
const ci=lines(server,add('notes','updated','Update notes'),put('api.txt','port=81'))
const a=[
C(detached,lines(status,graph),lines('git branch rescue',main,graph),
'The login fix has no branch|Bản sửa đăng nhập không có nhánh~The student sees HEAD (no branch) immediately after committing Repair login.|Sinh viên thấy HEAD (no branch) ngay sau khi commit Repair login.~What protects the fix before leaving?|Thao tác nào giữ bản sửa trước khi rời đi?~Locate HEAD.|Xác định HEAD.~Give it a name.|Đặt tên cho nó.',
'git branch rescue~git switch main~git branch rescue main~git stash push',
'Rescue names the current commit.|rescue đặt tên commit hiện tại.~Switching first loses its visible name.|Chuyển trước làm mất tên thấy được.~Main is the earlier tip.|main là đầu trước đó.~Stash handles pending edits.|Stash xử lý sửa đổi chờ.',
'You switched away first and lost the visible pointer.|Bạn chuyển trước nên mất con trỏ thấy được.~You saved main and missed Repair login.|Bạn lưu main nên thiếu Repair login.'),
C(lost,lines(graph,trail),lines('git branch recovered HEAD@{1}','git show recovered:guide'),
'The guide vanished from the branch list|Hướng dẫn biến mất khỏi danh sách nhánh~A teammate deleted feature just after switching to main.|Đồng đội xoá feature ngay sau khi về main.~Which entry recreates the missing tip?|Mục nào khôi phục đầu đã mất?~Read the switch record.|Đọc bản ghi chuyển nhánh.~Find Add guide.|Tìm Add guide.',
'HEAD@{1}~HEAD@{0}~HEAD@{2}~HEAD@{3}',
'One names the guide commit.|Mục một chỉ commit hướng dẫn.~Zero is the switch destination.|Mục không là đích chuyển.~Two records creating feature.|Mục hai ghi lần tạo feature.~Three is the base.|Mục ba là gốc.',
'You selected the switch destination and recovered main.|Bạn chọn đích chuyển nên cứu main.~You used the initial entry and missed the guide.|Bạn dùng mục gốc nên thiếu hướng dẫn.'),
C(conflict,lines(state,'cat api.txt'),lines('git merge --abort',status,'cat api.txt'),
'The proxy file has two ports|Tệp proxy có hai cổng~The merge started clean. The team wants to abandon it before any resolution edits.|Merge bắt đầu khi sạch. Nhóm muốn bỏ lần nhập trước khi sửa để giải xung đột.~How can the team return to the pre-merge version?|Nhóm về bản trước merge thế nào?~Check the active operation.|Kiểm thao tác đang chạy.~Use its abort path.|Dùng cách huỷ của thao tác đó.',
'git merge --abort~git rebase --abort~git add api.txt~git commit --no-edit',
'Abort restores the clean pre-merge checkout.|Huỷ khôi phục bản sạch trước merge.~No rebase is active.|Không có rebase đang chạy.~Add would stage the markers.|Add sẽ chọn cả dấu.~Commit cannot complete with unresolved entries.|Commit không hoàn tất khi còn mục chưa giải.',
'You staged the markers and hid the conflict from status.|Bạn add dấu nên trạng thái che xung đột.~You aborted a rebase and left the merge active.|Bạn huỷ rebase nên merge vẫn hoạt động.'),
C(shared,lines(log,remoteLog),lines('git revert --no-edit HEAD','git show HEAD:api.txt'),
'Clients fail after a shared update|Máy khách lỗi sau cập nhật chung~A published change set port 90. Colleagues already pulled it.|Thay đổi đã gửi đặt cổng 90. Đồng đội đã kéo về.~What is the safest correction on main?|Cách sửa an toàn nhất trên main là gì?~Check the published ID.|Kiểm mã đã công bố.~Preserve the shared history.|Giữ lịch sử chung.',
'git revert HEAD~git commit --amend~git reset --soft HEAD^~git restore api.txt',
'Revert adds a correction.|Revert thêm bản sửa.~Amend replaces a shared object.|Amend thay đối tượng chung.~Reset rewinds the branch.|Reset lùi nhánh.~Restore reads the current index.|Restore đọc vùng chờ hiện tại.',
'You amended the shared commit and split the histories.|Bạn amend commit chung nên tách lịch sử.~You restored from the index and kept 90.|Bạn lấy từ vùng chờ nên vẫn giữ 90.'),
O(lines(edited,preview,'git reset --mixed HEAD^'),lines(status,trail),[trail,'git show ORIG_HEAD:api.txt','git branch rescue ORIG_HEAD','git show rescue:api.txt'],graph,
'The last change disappeared|Thay đổi cuối biến mất~The developer sees Set port at the tip and a modified file. A backup was made before a local mixed reset.|Lập trình viên thấy Set port ở đầu và một tệp đã sửa. Đã lưu dự phòng trước lần reset mixed cục bộ.~Inspect the movement log, verify ORIG_HEAD, create rescue and read its saved port.|Xem nhật ký di chuyển, xác minh ORIG_HEAD, tạo rescue rồi đọc cổng đã lưu.~Identify the previous tip.|Xác định đầu trước.~Verify before naming it.|Xác minh trước khi đặt tên.',
'ORIG_HEAD identifies Wrong port here. Rescue keeps that commit while the local edit stays on disk.|ORIG_HEAD chỉ Wrong port ở đây. rescue giữ commit đó trong khi lần sửa vẫn trên đĩa.',
'You selected current HEAD and saved 80 instead.|Bạn chọn HEAD hiện tại nên lưu 80.~You changed the working file and lost the pending edit.|Bạn đổi tệp đang làm nên mất lần sửa chờ.'),
M(dropped,[dangling,'git show '+hash+':api.txt',restore,'git stash apply'],lines('git stash list','cat api.txt',state),
'The stash list is empty|Danh sách stash trống~A teammate dropped the only stash containing port 82. The fresh exercise has exactly one dangling commit.|Đồng đội bỏ stash duy nhất chứa cổng 82. Kho mẫu mới có đúng một commit không còn tham chiếu.~Locate the dangling commit. Inspect its file before restoring the stash entry. Apply it while retaining the entry.|Tìm commit không còn tham chiếu. Xem tệp trước khi khôi phục mục stash. Áp dụng nhưng giữ mục.',
'The dropped stash object survives locally. Storing the verified ID gives it a new reference.|Đối tượng stash đã bỏ còn trên máy. Lưu mã đã xác minh cấp tham chiếu mới.',
'You searched only stash list and missed the object.|Bạn chỉ tìm danh sách stash nên bỏ sót đối tượng.~You applied an unverified ID and risked restoring unrelated edits.|Bạn áp dụng mã chưa kiểm nên có thể lấy nhầm sửa đổi.'),
M(lines(base,add('guide','ready','Add guide'),put('probe','test')),[status,graph,'git stash push -u -m "pending probe"','git switch -c docs','git branch -f main HEAD^','git stash apply'],lines(graph,status,'cat probe','git stash list'),
'The guide landed on main|Hướng dẫn vào nhầm main~The unpublished guide commit is on main and an untracked probe is still open.|Commit hướng dẫn chưa công bố nằm trên main và probe chưa theo dõi vẫn đang mở.~Inspect the state. Save the probe in a stash. Preserve Add guide on docs, return inactive main to Set port and recover the probe without dropping the stash.|Xem trạng thái. Cất probe vào stash. Giữ Add guide trên docs, đưa main không hoạt động về Set port rồi lấy probe mà không bỏ stash.',
'Docs protects the commit before main moves. The stash retains a copy of probe.|docs giữ commit trước khi dời main. Stash còn bản probe.',
'You omitted -u and left the probe unsaved.|Bạn bỏ -u nên probe chưa lưu.~You moved main before protecting the guide and lost its named reference.|Bạn dời main trước khi giữ hướng dẫn nên mất tên tham chiếu.'),
I(shared,remoteLog,'A shared incident|Sự cố trên nhánh chung~Requests failed immediately after a teammate pulled main.|Yêu cầu lỗi ngay sau khi đồng đội kéo main.~How do you stop the regression safely?|Bạn chặn lỗi hồi quy an toàn thế nào?~Check release state.|Kiểm bản phát hành.~Separate code and runtime.|Tách mã với lúc chạy.',
'I would first identify the deployed revision and inspect the patch that changed the port. Because the team already pulled this commit, I would keep the shared history and create a revert. I would check that the port returns to 80, run the connectivity test and send the correction through review. I would also confirm which version actually reached the service.|Tôi xác định bản đã triển khai và xem bản vá đổi cổng trước. Vì nhóm đã kéo commit này, tôi giữ lịch sử chung và tạo revert. Tôi kiểm cổng trở về 80, chạy thử kết nối rồi gửi bản sửa qua duyệt. Tôi cũng xác nhận phiên bản nào thực sự tới dịch vụ.',
'Identify the live version.|Xác định bản đang chạy.~Keep shared history.|Giữ lịch sử chung.~Verify the fix.|Xác minh bản sửa.','What if the deployment has an override?|Nếu cấu hình triển khai có ghi đè thì sao?',
'You assumed a push deployed the fix and missed the live version.|Bạn tưởng push đã triển khai nên bỏ sót bản đang chạy.~You rewrote main and disrupted existing clones.|Bạn viết lại main nên ảnh hưởng bản sao hiện có.')]
const b=[
C(mixed,lines(before,state),inspect,
'The test is missing from review|Thiếu kiểm thử khi duyệt~The reviewer received Add guide but cannot find test.|Người duyệt nhận Add guide nhưng không thấy test.~Which evidence explains the omission?|Bằng chứng nào giải thích phần thiếu?~Read the short status.|Đọc trạng thái ngắn.~Compare outgoing commits.|So commit sắp gửi.',
'Untracked test|test chưa theo dõi~Deleted guide|guide đã xoá~A rejected push|Push bị từ chối~A missing tag|Thiếu thẻ',
'The question marks show test is outside history.|Hai dấu hỏi cho thấy test ngoài lịch sử.~Guide is already committed.|guide đã commit.~The output shows no rejection.|Đầu ra không hiện lỗi đẩy.~Tags do not select files.|Thẻ không chọn tệp.',
'You pushed again and still omitted test.|Bạn đẩy lại nên vẫn thiếu test.~You checked only the log and overlooked untracked work.|Bạn chỉ xem lịch sử nên bỏ sót tệp chưa theo dõi.'),
C(risky,lines(before,inspect),lines('git show HEAD:trace.log',graph),
'Debug output in review|Dữ liệu gỡ lỗi trong lượt duyệt~The reviewer sees an extra trace.log in a documentation proposal.|Người duyệt thấy thêm trace.log trong đề xuất tài liệu.~Which commit introduced it?|Commit nào đưa tệp vào?~Check the outgoing range.|Kiểm khoảng sắp gửi.~Inspect the added path.|Xem đường dẫn thêm.',
'Add trace~Add guide~Set port~Both feature commits|Cả hai commit tính năng',
'Add trace introduced the log.|Add trace đưa log vào.~Add guide created documentation.|Add guide tạo tài liệu.~Set port predates the branch.|Set port có trước nhánh.~Only the second feature commit touches trace.log.|Chỉ commit tính năng thứ hai đụng trace.log.',
'You blamed the guide commit and targeted the wrong patch.|Bạn quy lỗi commit hướng dẫn nên nhắm sai bản vá.~You looked at main only and missed the feature log.|Bạn chỉ xem main nên bỏ sót log tính năng.'),
C(ci,lines(before,inspect,state),'git diff -- api.txt',
'One port change stayed behind|Một lần đổi cổng bị bỏ lại~The release report lists notes but the editor shows port 81.|Báo cáo phát hành có notes nhưng trình soạn thảo hiện cổng 81.~Which change is still outside the outgoing commits?|Thay đổi nào vẫn ngoài các commit sắp gửi?~Read the right column.|Đọc cột phải.~Check the working patch.|Kiểm bản vá đang làm.',
'api.txt~notes~Set port~Both files|Cả hai tệp',
'The port edit is unstaged.|Lần sửa cổng ngoài vùng chờ.~Notes already has a commit.|notes đã có commit.~Set port belongs to the base.|Set port thuộc gốc.~Only one working edit remains.|Chỉ còn một lần sửa đang làm.',
'You assumed the editor reflected the release and missed the pending port.|Bạn tưởng trình soạn thảo phản ánh bản phát hành nên thiếu cổng đang chờ.~You counted notes twice and reported the wrong scope.|Bạn đếm notes hai lần nên báo sai phạm vi.'),
C(stale,lines(status,remoteLog),lines('git fetch origin','git log --oneline HEAD..origin/main'),
'The team sees different versions|Nhóm thấy hai phiên bản~A teammate sees Set zone on the local server. Your status reports no incoming commits.|Đồng đội thấy Set zone trên máy chủ cục bộ. Status của bạn không báo commit mới.~What should you refresh?|Cần cập nhật gì?~Identify the cached copy.|Xác định bản lưu cục bộ.~Inspect before integration.|Xem trước nhập.',
'git fetch origin~git status -sb~git log main~git branch local',
'Fetch updates origin/main.|Fetch cập nhật origin/main.~Status uses the current cache.|Status dùng bản lưu hiện tại.~Local log shows only main.|Log cục bộ chỉ hiện main.~A new branch keeps the same base.|Nhánh mới giữ gốc cũ.',
'You trusted the cached status and missed Set zone.|Bạn tin status lưu cục bộ nên sót Set zone.~You created a branch from stale main and inherited the gap.|Bạn tách từ main cũ nên thừa hưởng khoảng thiếu.'),
O(note,lines(status,graph),['git fetch origin',before,inspect,'git diff --check origin/main HEAD','git status -sb'],lines(before,inspect),
'An incomplete delivery|Bàn giao thiếu~The team cannot tell whether probe is included.|Nhóm không biết probe có được gửi kèm không.~Refresh, list outgoing commits, inspect changed paths, check the committed patch and finally inspect uncommitted work.|Cập nhật, liệt kê commit sắp gửi, xem đường dẫn đổi, kiểm bản vá đã commit rồi xem việc chưa commit.~Keep the review read-only.|Giữ lượt duyệt chỉ đọc.~Finish with status.|Kết thúc bằng status.',
'Draft is outgoing. Probe remains untracked and outside the proposed patch.|Draft sắp gửi. probe chưa theo dõi và ngoài bản vá đề xuất.',
'You checked only the committed diff and overlooked probe.|Bạn chỉ kiểm diff đã commit nên sót probe.~You skipped fetch and trusted a stale base.|Bạn bỏ fetch nên tin gốc cũ.'),
M(risky,['git fetch origin',before,inspect,'git diff --check origin/main HEAD','git revert --no-edit HEAD'],lines(before,inspect,graph,status),
'An unwanted log file|Tệp log ngoài ý muốn~A colleague already uses the docs branch. Trace output must be removed without rewriting the branch.|Đồng đội đã dùng nhánh docs. Cần gỡ log mà không viết lại nhánh.~Inspect outgoing work. Reverse Add trace with a new commit. Verify that the proposed files include only guide.|Xem việc sắp gửi. Đảo Add trace bằng commit mới. Xác minh tệp đề xuất chỉ gồm guide.',
'The reversal keeps the two original commits. The endpoint diff contains only the guide.|Lần đảo giữ hai commit gốc. Diff hai đầu chỉ chứa hướng dẫn.',
'You amended the shared tip and broke the reviewer’s reference.|Bạn amend đầu chung nên làm hỏng tham chiếu người duyệt.~You deleted the file without committing and left it in the proposed snapshot.|Bạn xoá tệp chưa commit nên nó vẫn ở bản đề xuất.'),
M(lines(server,put('api.txt','port=82'),'git add api.txt',put('probe','draft')),['git status -sb','git diff --cached','git worktree add -q -b urgent room main',put('room/notice','urgent'),'git -C room add notice','git -C room commit -qm "Add notice"'],lines(graph,state,'git show :api.txt','git show urgent:notice'),
'An urgent request interrupts a draft|Việc khẩn chen vào bản nháp~The developer has staged a port edit and has an untracked probe.|Lập trình viên đã chọn lần sửa cổng và có probe chưa theo dõi.~Inspect the draft. Open room on a new urgent branch from main. Commit only notice containing urgent as Add notice there. Preserve the original index.|Xem bản nháp. Mở room trên nhánh urgent mới từ main. Chỉ commit notice chứa urgent với tên Add notice ở đó. Giữ vùng chờ gốc.',
'The separate checkout commits notice alone. The original index retains port 82.|Bản mở riêng chỉ commit notice. Vùng chờ gốc giữ cổng 82.',
'You staged everything in the original directory and mixed tasks.|Bạn add mọi thứ ở thư mục gốc nên trộn việc.~You committed from main and exposed the draft.|Bạn commit từ main nên đưa bản nháp vào lịch sử.'),
I(ci,lines(before,inspect,state),'A release mismatch|Lệch bản phát hành~The editor and delivery report disagree about the port.|Trình soạn thảo và báo cáo bàn giao không khớp cổng.~How would you investigate before sending anything?|Bạn điều tra thế nào trước khi gửi?~Inspect outgoing history.|Xem lịch sử sắp gửi.~Compare the working tree.|So thư mục làm việc.',
'I would refresh the tracking reference and read the outgoing commits. The range contains Update notes, while the status shows an additional edit to api.txt. I would inspect that working diff to confirm the port and ask whether it belongs to the release. If approved I would commit it separately, run the checks and review the exact proposed patch before sending it.|Tôi cập nhật tham chiếu theo dõi và đọc commit sắp gửi. Khoảng có Update notes, còn trạng thái báo thêm lần sửa api.txt. Tôi xem diff đang làm để xác nhận cổng rồi hỏi nó có thuộc bản phát hành không. Nếu được duyệt tôi commit riêng, chạy các phép kiểm và duyệt đúng bản vá đề xuất trước khi gửi.',
'Refresh the base.|Cập nhật gốc.~Locate the pending edit.|Tìm lần sửa chờ.~Verify the outgoing patch.|Xác minh bản vá sắp gửi.','What if the change belongs to another ticket?|Nếu thay đổi thuộc phiếu khác thì sao?',
'You pushed the existing history and omitted the intended fix.|Bạn đẩy lịch sử hiện có nên thiếu bản sửa cần gửi.~You staged everything and mixed unrelated work.|Bạn chọn hết nên trộn việc ngoài phạm vi.')]
export default [a,b]
