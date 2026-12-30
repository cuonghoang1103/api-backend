import {C,R,P,O,M,I,lines,base,branch,main,add,edit,log,status,graph,files,title,commit,put,server,remote,preview,local,peer,state,remoteLog} from './_ca.mjs'
const draft=lines(server,branch('mine'),add('guide','start','Add guide'),put('test','ok'))
const amend='git commit -q --amend --no-edit'
const stage='git add test'
const shared=lines(base,add('guide','start','Add guide'),local,put('test','ok'))
const privateTip=lines(server,branch('mine'),add('guide','start','Add guide'),'git push -qu origin mine')
const old='git branch before'
const hold=lines(status,graph,old,'git branch remote-copy origin/mine')
const rewrite='git commit -q --amend -m "Document setup"'
const lease='git push --force-with-lease=refs/heads/mine:$(git rev-parse remote-copy) origin mine'
const published=lines(privateTip,hold,rewrite)
const collision=lines(privateTip,hold,rewrite,'git clone -q hub.git peer','git -C peer switch -q mine','git -C peer config user.name "Rin Mav"','git -C peer config user.email rin@mav.example',put('peer/note','peer'),'git -C peer add note','git -C peer commit -qm "Peer note"','git -C peer push -q origin mine')
const rejected=lease+' 2>&1 || git status -sb'
const marker='DEMO_ONLY'
const secret=lines(base,add('settings',marker,'Add demo'),edit('settings','sample','Remove demo'))
const find='git log --oneline -SDEMO_ONLY --all'
const copies='git grep -l DEMO_ONLY $(git rev-list --all)'
const a=[
C(draft,lines(status,log),lines(stage,amend,files),'A forgotten test|Quên tệp kiểm thử~Add guide is private and test is untracked.|Add guide là commit riêng và test chưa theo dõi.~Which sequence keeps the subject and includes test?|Chuỗi nào giữ tiêu đề và thêm test?~Select the file first.|Chọn tệp trước.~Keep the message.|Giữ lời nhắn.',
'add test, amend --no-edit~amend --no-edit, add test~commit -a, amend~add test, new commit',
'Staging first includes the file in the replacement.|Chọn trước đưa tệp vào bản thay thế.~Late staging misses the commit.|Chọn muộn bỏ sót commit.~The shortcut skips untracked test.|Lối tắt bỏ qua test chưa theo dõi.~A new commit adds a separate entry.|Commit mới thêm mục riêng.',
'You amended first and left test outside history.|Bạn amend trước nên test ngoài lịch sử.~You used -a and missed the new path.|Bạn dùng -a nên thiếu đường dẫn mới.'),
P(lines(draft,old,stage),amend,'git log -1 --format="%h %s" before && git log -1 --format="%h %s" HEAD',
'The same subject twice|Cùng tiêu đề hai lần~The backup before holds Add guide. The index includes a new test.|Nhánh before giữ Add guide. Vùng chờ có test mới.~What changes after amend?|Điều gì đổi sau amend?~Separate text from content.|Tách chữ khỏi nội dung.~Check the staged file.|Kiểm tệp đã chọn.',
'ID only|Chỉ mã~Subject only|Chỉ tiêu đề~Both|Cả hai~Neither|Không gì',
'The new tree changes the ID.|Cây mới đổi mã.~The subject is preserved.|Tiêu đề được giữ.~No new message was supplied.|Không có lời nhắn mới.~The old commit lacks test.|Commit cũ thiếu test.',
'You equated equal subjects with equal IDs.|Bạn đồng nhất tiêu đề giống với mã giống.~You expected a new title and misread --no-edit.|Bạn chờ tiêu đề mới nên hiểu sai --no-edit.'),
O(draft,status,[old,stage,'git diff --cached --stat',amend],lines(graph,files),
'Protect a private tip|Giữ đầu riêng~The untracked test belongs to the unpublished guide.|test chưa theo dõi thuộc hướng dẫn chưa gửi.~Save before, stage test, preview the patch and amend in order.|Lưu before, chọn test, xem bản vá rồi amend theo thứ tự.~Keep the old ID.|Giữ mã cũ.~Verify the selection.|Kiểm phần đã chọn.',
'The saved branch protects the first version. The preview includes test before amend.|Nhánh lưu giữ bản đầu. Bản xem trước có test trước amend.',
'You saved after amend and lost the old reference.|Bạn lưu sau amend nên mất tham chiếu cũ.~You previewed before staging and missed test.|Bạn xem trước add nên thiếu test.'),
M(draft,[status,old,stage,amend],lines(graph,files,status),
'Complete the private guide|Hoàn thiện hướng dẫn riêng~The guide is unpublished and missing its test.|Hướng dẫn chưa gửi và thiếu kiểm thử.~Save the original as before. Include test in Add guide without editing the subject. Confirm the two snapshots.|Lưu bản gốc là before. Gộp test vào Add guide mà giữ tiêu đề. Xác nhận hai bản chụp.',
'The replacement includes test. The original remains on before.|Bản thay thế chứa test. Bản gốc còn trên before.',
'You created another commit and split the patch.|Bạn tạo commit mới nên tách bản vá.~You left test untracked and shipped an incomplete guide.|Bạn để test chưa theo dõi nên gửi hướng dẫn thiếu.'),
C(shared,lines(status,remoteLog),lines(stage,commit('Add test'),log),
'The guide is already shared|Hướng dẫn đã chia sẻ~A teammate pulled main before you found the missing test.|Đồng đội đã kéo main trước khi bạn thấy thiếu kiểm thử.~How should you publish the correction?|Bạn nên công bố bản sửa thế nào?~Preserve the old ID.|Giữ mã cũ.~Add a new entry.|Thêm mục mới.',
'New test commit|Commit kiểm thử mới~Amend main|Amend main~Reset main|Reset main~Replace the tag|Thay thẻ',
'The shared guide stays reachable.|Hướng dẫn chung vẫn truy cập được.~Amend changes its ID.|Amend đổi mã.~Reset moves the branch backwards.|Reset dời nhánh lùi.~A tag cannot attach the missing file.|Thẻ không thêm tệp thiếu.',
'You replaced a shared commit and diverged from the team.|Bạn thay commit chung nên rẽ lịch sử với nhóm.~You tagged the old version and still lacked test.|Bạn gắn thẻ bản cũ nên vẫn thiếu test.')]
const b=[
C(collision,lines(graph,remote),rejected,'Unexpected server tip|Đầu máy chủ bất ngờ~The branch was private until a peer published a note. Your saved remote-copy still names the old tip.|Nhánh từng riêng tới khi đồng đội gửi ghi chú. remote-copy vẫn chỉ đầu cũ.~What will the explicit lease do?|Điều kiện đẩy rõ mã sẽ làm gì?~Compare the IDs.|So các mã.~Look for another writer.|Tìm người ghi khác.',
'Refuse the update|Từ chối cập nhật~Replace the note|Thay ghi chú~Merge automatically|Tự nhập~Delete mine|Xoá mine',
'The expected ID differs from the server tip.|Mã dự kiến khác đầu máy chủ.~The lease protects the note.|Điều kiện đẩy bảo vệ ghi chú.~Push does not merge.|Push không nhập.~The branch remains present.|Nhánh vẫn còn.',
'You ignored the changed tip and risked losing the note.|Bạn bỏ qua đầu đã đổi nên có nguy cơ mất ghi chú.~You expected an automatic merge and skipped review.|Bạn chờ tự nhập nên bỏ qua duyệt.'),
C(collision,lines(rejected,remote),lines('git fetch origin','git log --oneline HEAD..origin/mine'),
'Someone else is writing|Người khác đang ghi~The server refused your rewrite with stale info.|Máy chủ từ chối lần viết lại vì stale info.~What is the next safe action?|Hành động an toàn tiếp theo là gì?~Inspect the remote change.|Xem thay đổi từ xa.~Treat mine as shared now.|Giờ coi mine là nhánh chung.',
'Fetch and inspect|Fetch và xem~Retry with a new lease|Thử với điều kiện mới~Amend again|Amend lại~Delete the remote tip|Xoá đầu từ xa',
'Fetch reveals Peer note without overwriting it.|Fetch cho thấy Peer note mà không ghi đè.~A fresh lease could accept the new tip as expected.|Điều kiện mới có thể coi đầu mới là dự kiến.~Amending does not integrate the note.|Amend không nhập ghi chú.~Deleting the tip would strand shared work.|Xoá đầu sẽ làm mất đường tới việc chung.',
'You refreshed the lease blindly and risked overwriting a peer.|Bạn đổi điều kiện mù quáng nên có thể ghi đè đồng đội.~You amended again and left the remote gap unresolved.|Bạn amend lại nên chênh lệch từ xa vẫn còn.'),
P(published,lease,'git --git-dir=hub.git log -1 --format=%s mine',
'One writer|Một người ghi~Only you own mine. The saved remote-copy still matches the server. The rewritten tip is Document setup.|Chỉ bạn sở hữu mine. remote-copy vẫn khớp máy chủ. Đầu viết lại là Document setup.~What will the server retain as its tip?|Máy chủ sẽ giữ đầu nào?~Inspect the expected ID.|Kiểm mã dự kiến.~Check the destination.|Kiểm đích.',
'Document setup~Add guide~Set port~Both subjects|Cả hai tiêu đề',
'The matching lease permits replacement.|Điều kiện khớp cho phép thay thế.~Add guide is the old tip.|Add guide là đầu cũ.~Set port is the parent.|Set port là cha.~One ref has one tip.|Một tham chiếu chỉ có một đầu.',
'You expected a normal merge and counted two tips.|Bạn tưởng merge thường nên tính hai đầu.~You confused the base with the branch tip.|Bạn nhầm gốc với đầu nhánh.'),
O(privateTip,graph,[status,remote,old,'git branch remote-copy origin/mine',rewrite,lease],lines(graph,remote),
'An explicit lease|Điều kiện rõ mã~Only you use mine and the server still matches origin/mine.|Chỉ bạn dùng mine và máy chủ còn khớp origin/mine.~Check status and remote heads, save before then remote-copy, amend the message and push with the saved expectation.|Kiểm trạng thái và đầu từ xa, lưu before rồi remote-copy, sửa lời nhắn và đẩy với mã đã lưu.~Keep both references.|Giữ hai tham chiếu.~Push last.|Đẩy cuối.',
'The expected ID is fixed before the rewrite. The local backup keeps the old tip.|Mã dự kiến được cố định trước viết lại. Nhánh dự phòng giữ đầu cũ.',
'You saved the expected tip after changing it and got a rejection.|Bạn lưu đầu dự kiến sau khi đổi nên bị từ chối.~You pushed before inspecting the server and missed the ownership check.|Bạn đẩy trước khi xem máy chủ nên bỏ bước kiểm quyền sở hữu.'),
M(privateTip,[status,graph,remote,old,'git branch remote-copy origin/mine',rewrite,lease],lines(graph,remote,'git --git-dir=hub.git log -1 --format=%s mine'),
'Private branch rehearsal|Diễn tập nhánh riêng~Mine belongs to you alone in a temporary bare repository.|Mine chỉ thuộc bạn trong kho bare tạm.~Compare remote and local tips. Save before and remote-copy. Rename the last commit Document setup and publish using an explicit lease.|So đầu từ xa và cục bộ. Lưu before và remote-copy. Đổi tên commit cuối thành Document setup rồi gửi với điều kiện rõ mã.',
'The saved reference pins the expected remote tip. The server accepts the matching update.|Tham chiếu đã lưu ghim đầu từ xa dự kiến. Máy chủ nhận cập nhật khớp.',
'You used a moving tracking name and risked missing a background fetch.|Bạn dùng tên theo dõi di động nên có thể bỏ sót fetch nền.~You tried a plain push and hit a non-fast-forward refusal.|Bạn đẩy thường nên bị từ chối vì không tua thẳng.')]
const c=[
R(secret,lines(log,'git show HEAD:settings'),find,'A demo value in history|Giá trị giả trong lịch sử~DEMO_ONLY stands for a value that was removed.|DEMO_ONLY đại diện giá trị đã gỡ.~Which query finds the introduction and removal?|Truy vấn nào tìm lần thêm và gỡ?~Search history.|Tìm lịch sử.~Track the occurrence count.|Theo dõi số lần xuất hiện.',
'git log -SDEMO_ONLY --all~git grep DEMO_ONLY~git status -s~git diff HEAD',
'The count changes twice.|Số lần thay đổi hai lần.~Grep searches current content by default.|Grep mặc định tìm bản hiện tại.~Status shows pending changes.|Status chỉ hiện thay đổi chờ.~Diff compares the current state.|Diff so trạng thái hiện tại.',
'You searched only the current tree and missed history.|Bạn chỉ tìm cây hiện tại nên thiếu lịch sử.~You trusted a clean status and missed the old value.|Bạn tin trạng thái sạch nên bỏ sót giá trị cũ.'),
C(secret,find,copies,'A real exposure|Lộ dữ liệu thật~The sample uses a harmless marker. In the incident a valid credential reached a shared server.|Mẫu dùng dấu giả vô hại. Trong sự cố, thông tin truy cập thật đã lên máy chủ chung.~Which action comes first?|Việc nào làm trước?~Consider existing copies.|Xét các bản sao.~Invalidate access.|Vô hiệu quyền.',
'Revoke the credential|Thu hồi thông tin~Delete the file|Xoá tệp~Rename the branch|Đổi tên nhánh~Add an ignore rule|Thêm quy tắc bỏ qua',
'Revocation invalidates copies.|Thu hồi vô hiệu bản sao.~Deleting leaves history.|Xoá vẫn còn lịch sử.~Renaming leaves objects.|Đổi tên vẫn còn đối tượng.~Ignoring only affects future additions.|Bỏ qua chỉ tác động lần thêm sau.',
'You deleted the file but left copies usable.|Bạn xoá tệp nhưng bản sao vẫn dùng được.~You added an ignore rule and missed old commits.|Bạn thêm quy tắc bỏ qua nên thiếu commit cũ.'),
O(secret,log,[find,copies,'git show HEAD:settings','git status -sb'],find,
'An evidence trail|Dấu vết bằng chứng~The marker was removed from settings.|Dấu giả đã được gỡ khỏi settings.~List count changes, locate historical paths, read the current file and verify status in order.|Liệt kê lần đổi số lượng, tìm đường dẫn cũ, đọc tệp hiện tại rồi kiểm trạng thái theo thứ tự.~Use -S first.|Dùng -S trước.~Verify the current copy last.|Kiểm bản hiện tại cuối.',
'The two changes bracket one matching snapshot. The current file contains sample.|Hai thay đổi bao quanh một bản chụp khớp. Tệp hiện tại chứa sample.',
'You checked only HEAD and missed the historical path.|Bạn chỉ kiểm HEAD nên bỏ sót đường dẫn cũ.~You searched only the latest diff and missed the introduction.|Bạn chỉ tìm diff cuối nên thiếu lần thêm.'),
M(secret,[find+' > changes',copies+' > paths'],lines('cat changes paths','git show HEAD:settings',status),
'Inventory without rewriting|Kiểm kê không viết lại~The team needs evidence for a coordinated cleanup.|Nhóm cần bằng chứng để phối hợp dọn dẹp.~Save count changes as changes. Save matching historical paths as paths. Leave shared history intact.|Lưu lần đổi số lượng vào changes. Lưu đường dẫn khớp trong lịch sử vào paths. Giữ lịch sử chung.',
'The log identifies both transitions. The path report isolates the snapshot containing the marker.|Nhật ký xác định hai lần chuyển. Báo cáo đường dẫn tách bản có dấu giả.',
'You searched only the current file and reported no matches.|Bạn chỉ tìm tệp hiện tại nên báo không khớp.~You changed shared history and invalidated team references.|Bạn đổi lịch sử chung nên làm mất hiệu lực tham chiếu nhóm.'),
I(secret,find,'An incident handoff|Bàn giao sự cố~The team removed the exposed setting yesterday.|Nhóm gỡ cấu hình bị lộ hôm qua.~What do you tell the incident lead?|Bạn báo gì cho người điều phối?~Separate access and cleanup.|Tách quyền truy cập khỏi dọn dẹp.~Consider copies.|Xét bản sao.',
'I would revoke the exposed credential first and confirm the replacement works. The two commits show that deleting a value from the current file leaves an older copy in history. I would inventory affected references without posting the value in chat. Any history cleanup needs coordination with the team, including a plan for existing clones and backups.|Tôi sẽ thu hồi thông tin bị lộ trước rồi xác nhận bản thay thế hoạt động. Hai commit cho thấy xoá giá trị trong tệp hiện tại vẫn để lại bản cũ trong lịch sử. Tôi kiểm kê tham chiếu bị ảnh hưởng và tránh đưa giá trị vào chat. Việc dọn lịch sử cần phối hợp với nhóm, kể cả kế hoạch cho bản sao và dự phòng.',
'Revoke first.|Thu hồi trước.~Find older copies.|Tìm bản cũ.~Coordinate cleanup.|Phối hợp dọn dẹp.','What if someone still has the old clone?|Nếu có người vẫn giữ bản sao cũ thì sao?',
'You shared the actual value in a report and extended exposure.|Bạn đưa giá trị thật vào báo cáo nên mở rộng phạm vi lộ.~You assumed deletion revoked access and left a live credential.|Bạn tưởng xoá là thu hồi nên thông tin vẫn có hiệu lực.')]
c.splice(2,0,C(lines(secret,'git branch archive HEAD^'),graph,copies,
'An overlooked branch|Nhánh bị bỏ sót~The current file is clean but a local archive still points at the demo marker.|Tệp hiện tại sạch nhưng nhánh archive vẫn trỏ tới dấu giả.~Which scope includes all named histories?|Phạm vi nào gồm mọi lịch sử có tên?~Look at both refs.|Xem hai tham chiếu.~Choose a revision set.|Chọn tập bản sửa.',
'git rev-list --all~git rev-list HEAD~git ls-files~git status -s',
'All includes histories reachable from every ref.|All gồm lịch sử truy cập được từ mọi tham chiếu.~HEAD follows the current branch only.|HEAD chỉ theo nhánh hiện tại.~Ls-files lists index paths.|Ls-files liệt kê đường dẫn vùng chờ.~Status shows pending changes.|Status hiện thay đổi đang chờ.',
'You inspected one branch and omitted other references.|Bạn xem một nhánh nên thiếu tham chiếu khác.~You listed paths without revisions and missed old copies.|Bạn liệt kê đường dẫn không kèm bản sửa nên thiếu bản cũ.'))
export default [a,b,c]
