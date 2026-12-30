import {q,m,o,lines,put,add,team,a,b,s,bs,files,save,pull,history,fetch,log,hub,push,head,stage,commit,start,main,diff,show,graph,fromB,fromA,report,merge,inA,branch,feature,receive,undo,verify,fail} from './_tinh-huong.mjs'
const release=team(add('limit','1','Initial limit'),lines(a('tag -a v1.0.0 -m Release'),a('push origin v1.0.0'),fromA('menu','Beta','Preview'),pull,b('fetch --tags')))
const fix=a('switch -c fix v1.0.0')
const patch=save('limit','2','Raise limit')
const fixed=lines(release,fix,patch)
const apply=a('cherry-pick -x fix')
const version=a('tag -a v1.0.1 -m Patch')
const ship=a('push origin v1.0.1')
const check=lines(hub('tag -l'),a('ls-tree -r --name-only v1.0.1'),a('show v1.0.1:limit'))
const tagError='git -C a switch -c fix main~main was the release|main là bản phát hành~the branch included Preview|nhánh chứa cả Preview'
const pushError='git -C a push origin main~the new tag would travel with main|thẻ mới sẽ đi cùng main~the tag still needed an explicit push|thẻ vẫn cần được đẩy riêng'
const releaseWhy='The fix starts from the released snapshot.|Bản vá bắt đầu từ bản đã phát hành.~The new tag points to the corrected limit without Preview.|Thẻ mới trỏ tới giới hạn đã sửa và không chứa Preview.'
const missing=team(undefined,lines(start('feat/map'),save('map','Lake','Map'),main,a('log -1 --oneline feat/map'),a('branch -D feat/map')))
const wrong=team(undefined,lines(a('config user.email test@vale.example'),save('note','Check','Note')))
const split=team(undefined,lines(fromB('menu','Home','Menu'),save('map','Lake','Map'),fetch))
const lost='git -C a log --all~it listed deleted branch tips|lệnh liệt kê đầu nhánh đã xoá~the unreferenced commit was missing|commit không còn tham chiếu bị bỏ sót'
const moved='git -C a branch feat/map~the old tip would be restored|đầu nhánh cũ sẽ trở lại~the branch pointed at main|nhánh trỏ tới main'
export default [[
 q(release,lines(log,a('ls-tree -r --name-only v1.0.0')),a('diff --name-only v1.0.0 main'),'A release without the preview|Bản phát hành chưa có bản thử',
 'Teo reported an incorrect limit in the submitted version. Rin sees a newer Preview commit and wants to start a hotfix without shipping it.|Teo báo sai giới hạn trong bản đã nộp. Rin thấy commit Preview mới hơn và muốn tạo bản vá nóng mà không đưa Preview vào.',
 'Which command starts the fix branch at the submitted snapshot?|Lệnh nào tạo nhánh fix tại bản đã nộp?',
 inA('switch -c fix v1.0.0~switch -c fix main~switch --detach v1.0.0~tag fix main'),
 'The release tag identifies the submitted commit.|Thẻ phát hành xác định commit đã nộp.~Main includes Preview.|Main chứa Preview.~Detach opens the snapshot without creating a branch.|Detach mở bản chụp mà không tạo nhánh.~Tag creates a tag at main.|Tag tạo thẻ tại main.',
 'main matched the submission|main khớp bản nộp~Preview came along|Preview đi kèm','a detached checkout was a branch|bản mở tách rời là nhánh~no branch named fix existed|chưa có nhánh fix'),
 q(fixed,log,a('diff --name-only v1.0.0 fix'),'A patch with no menu|Bản vá không có trình đơn',
 'Rin fixed the limit on fix and Teo asked if the patch includes the experimental menu. They want to compare the patch with the submitted tag.|Rin sửa giới hạn trên fix rồi Teo hỏi bản vá có chứa trình đơn thử nghiệm không. Hai bạn muốn so bản vá với thẻ đã nộp.',
 'Which path changed between v1.0.0 and fix?|Đường dẫn nào đổi giữa v1.0.0 và fix?',
 'limit~menu~README~limit and menu|limit và menu',
 'Raise limit changes limit.|Raise limit sửa limit.~The menu belongs to Preview on main.|Trình đơn thuộc Preview trên main.~No README was added.|Không có README được thêm.~The two lines diverged at the tag.|Hai hướng rẽ từ thẻ.',
 'the newest main was part of the patch|main mới nhất nằm trong bản vá~the patch started at the tag|bản vá bắt đầu từ thẻ','the project included a README|dự án có README~only limit was in the original snapshot|bản đầu chỉ có limit','read'),
 q(lines(fixed,main),log,a('log -1 --format=%s fix'),'The missing fix on main|Main chưa có bản sửa',
 'Teo tested main and still saw the old limit. Rin wants to copy the single fix commit to main and record its source hash in the message.|Teo thử main và vẫn thấy giới hạn cũ. Rin muốn chép riêng commit sửa sang main và ghi mã nguồn gốc trong lời nhắn.',
 'Which command does both?|Lệnh nào làm được cả hai?',
 inA('cherry-pick -x fix~cherry-pick fix~merge fix~tag v1.0.1 fix'),
 'The -x flag appends the source commit ID.|Cờ -x thêm mã commit nguồn.~Plain cherry-pick omits that line.|Cherry-pick thường bỏ dòng đó.~Merge joins histories.|Merge nối lịch sử.~Tag leaves main unchanged.|Tag giữ nguyên main.',
 'the source ID was automatic|mã nguồn tự được thêm~the message lacked the trailer|lời nhắn thiếu dòng nguồn','merge copied a single commit|merge chép riêng một commit~it joined both branches|lệnh nối hai nhánh'),
 m(release,[fix,patch,version,ship],check,'A corrected submission|Bản nộp đã sửa',
 'Rin opened the submitted snapshot and found limit set to 1. Teo needs a new tag on the local hub with limit set to 2 and no preview menu.|Rin mở bản đã nộp và thấy limit bằng 1. Teo cần thẻ mới trên kho chung cục bộ với limit bằng 2 và chưa có trình đơn thử nghiệm.',
 'Create fix from v1.0.0 in a. Write 2 to a/limit. Stage limit. Commit as Raise limit. Create annotated tag v1.0.1 with message Patch. Push that tag to origin.|Tạo fix từ v1.0.0 trong a. Ghi 2 vào a/limit. Chọn limit. Commit với tên Raise limit. Tạo thẻ chú thích v1.0.1 với lời nhắn Patch. Đẩy thẻ đó lên origin.',releaseWhy,tagError,pushError),
 m(lines(fixed,main),[apply,push,pull],lines(b('log -1 --format=%B'),'cat b/limit b/menu'),'The preview still fails|Bản thử vẫn lỗi',
 'Teo tested the preview and found the old limit. Rin already fixed it on fix and wants to apply that commit with provenance while keeping the preview menu.|Teo thử bản xem trước và thấy giới hạn cũ. Rin đã sửa trên fix và muốn áp dụng commit đó kèm nguồn gốc, đồng thời giữ trình đơn thử nghiệm.',
 'Cherry-pick fix with -x on main in a. Push main from a. Pull into b with --ff-only. Verify both the limit and the menu.|Chọn commit fix với -x trên main ở a. Đẩy main từ a. Kéo vào b với --ff-only. Kiểm tra cả giới hạn và trình đơn.',
 'The new commit records the source hash.|Commit mới ghi mã nguồn gốc.~The preview remains in b.|Bản thử vẫn có ở b.',
 'git -C a cherry-pick fix~the message would name the source|lời nhắn sẽ nêu nguồn~the source line was missing|thiếu dòng nguồn','git -C b fetch~the updated limit would appear|giới hạn mới sẽ hiện~the file remained unchanged|tệp giữ nguyên'),
 o(release,log,[fix,patch,version,ship,b('fetch --tags'),b('show v1.0.1:limit')],check,'A tag Teo cannot see|Thẻ Teo chưa thấy',
 'Teo saw a wrong limit in the released tag and asked Rin for a corrected version. Rin wants to patch the tag’s snapshot and let Teo read the new tag after fetching.|Teo thấy giới hạn sai trong thẻ phát hành và nhờ Rin sửa. Rin muốn vá bản chụp của thẻ rồi để Teo đọc thẻ mới sau khi tải về.',
 'Which sequence creates the fix, tags it and lets Teo read the new value?|Thứ tự nào tạo bản vá, gắn thẻ rồi để Teo đọc giá trị mới?',releaseWhy,tagError,pushError)
],[
 q(missing,lines(a('branch'),a('reflog -3')),a('show HEAD@{1}:map'),'The vanished map|Bản đồ biến mất',
 'Rin deleted feat/map before sending it to Teo. She sees no map on main and wants to recover the commit shown just before switching back.|Rin xoá feat/map trước khi gửi cho Teo. Bạn ấy không thấy bản đồ trên main và muốn cứu commit ngay trước lần chuyển về.',
 'Which command creates a branch at that commit?|Lệnh nào tạo nhánh tại commit đó?',
 inA('branch recovered HEAD@{1}~branch recovered HEAD~switch -c recovered main~fetch origin'),
 'The previous reflog position identifies Map.|Vị trí trước trong reflog xác định Map.~HEAD now points to main.|HEAD giờ trỏ tới main.~Starting at main repeats that mistake.|Tạo từ main cũng sai như vậy.~The server never received the branch.|Máy chủ chưa nhận nhánh.',
 'HEAD still held Map|HEAD còn giữ Map~it pointed at Start|nó trỏ tới Start','the main branch included Map|main chứa Map~the feature was never merged|tính năng chưa được nhập'),
 q(wrong,a('log -1 --format=%ae'),history,'A test address|Địa chỉ thử',
 'Rin noticed a test email on an unpublished commit. Teo has not received it, and Rin wants to correct the author after setting the right local address.|Rin thấy email thử trên commit chưa gửi. Teo chưa nhận commit đó nên Rin muốn sửa tác giả sau khi đặt lại địa chỉ cục bộ.',
 'Which command resets the author and keeps the subject?|Lệnh nào đặt lại tác giả và giữ tiêu đề?',
 inA('commit --amend --reset-author --no-edit~commit --amend --no-edit~config user.email rin@vale.example~commit --allow-empty -m Note'),
 'Reset-author uses the current identity.|Reset-author dùng danh tính hiện tại.~Plain amend keeps the old author.|Amend thường giữ tác giả cũ.~Configuration alone affects future commits.|Chỉ đổi cấu hình sẽ tác động commit sau.~An empty commit adds a second record.|Commit rỗng thêm một bản ghi.',
 'amend reset authorship automatically|amend tự đặt lại tác giả~the old author stayed|tác giả cũ vẫn còn','changing config fixed history|đổi cấu hình sửa lịch sử~existing commits kept their metadata|commit cũ giữ thông tin'),
 q(split,lines(s,log),a('rev-list --left-right --count HEAD...origin/main'),'Two new commits|Hai commit mới',
 'Rin tried to push Map after Teo sent Menu. She fetched and saw two tips, so she wants to know how the branches differ before integrating.|Rin thử đẩy Map sau khi Teo gửi Menu. Bạn ấy fetch rồi thấy hai đầu nhánh nên muốn biết hai bên lệch nhau thế nào trước khi nhập.',
 'How far ahead and behind is a relative to origin/main?|So với origin/main, a đi trước và sau bao nhiêu commit?',
 'One ahead and one behind|Trước một và sau một~Two ahead and none behind|Trước hai và sau không~None ahead and two behind|Trước không và sau hai~Both tips are identical|Hai đầu nhánh giống nhau',
 'Each side has one unique commit.|Mỗi bên có một commit riêng.~Menu is absent from a.|Menu chưa có ở a.~Map is absent from the hub.|Map chưa có ở kho chung.~The tips have different IDs.|Hai đầu nhánh có mã khác nhau.',
 'both changes were local|cả hai thay đổi đều ở máy~Menu was remote only|Menu chỉ ở kho xa','both changes were remote|cả hai thay đổi đều ở kho xa~Map was local only|Map chỉ ở máy','read'),
 m(missing,[a('reflog -3'),a('show HEAD@{1}:map'),a('branch recovered HEAD@{1}'),a('push origin recovered'),b('fetch origin')],lines(b('show origin/recovered:map'),s),
 'A branch gone before review|Nhánh mất trước review','Teo cannot find Rin’s map branch on the hub. Rin deleted it locally before pushing and wants to recover the last Map commit for review.|Teo không thấy nhánh bản đồ của Rin trên kho chung. Rin đã xoá nhánh trên máy trước khi đẩy và muốn cứu commit Map cuối để review.',
 'Read the last three entries in a’s reflog. Check the map in the entry before the switch. Create recovered there. Push recovered. Fetch in b.|Xem ba mục cuối của reflog ở a. Kiểm tra map tại mục trước lần chuyển nhánh. Tạo recovered tại đó. Đẩy recovered. Fetch ở b.',
 'The local reflog retains the earlier position.|Reflog cục bộ giữ vị trí trước đó.~A new branch makes the map reachable to Teo.|Nhánh mới giúp Teo truy cập bản đồ.',lost,moved),
 m(wrong,[a('config user.email rin@vale.example'),a('commit --amend --reset-author --no-edit'),push,pull],b('log -1 --format="%ae %s"'),
 'A correction before sharing|Sửa trước khi chia sẻ','Rin saw test@vale.example on her last commit while Teo was waiting for the note. She wants to fix the unpublished author and send the note with its original subject.|Rin thấy test@vale.example trên commit cuối khi Teo đang đợi ghi chú. Bạn ấy muốn sửa tác giả chưa công bố và gửi ghi chú với tiêu đề cũ.',
 'Set a’s local email to rin@vale.example. Amend the last commit with --reset-author and --no-edit. Push main from a. Pull into b with --ff-only.|Đặt email cục bộ của a thành rin@vale.example. Sửa commit cuối với --reset-author và --no-edit. Đẩy main từ a. Kéo vào b với --ff-only.',
 'Only the unpublished commit was replaced.|Chỉ commit chưa gửi được thay thế.~Teo sees the corrected author on Note.|Teo thấy tác giả đã sửa trên Note.',
 'git -C a config user.email rin@vale.example~the saved author would change|tác giả đã lưu sẽ đổi~the old email remained in Note|email cũ vẫn trong Note','git -C a commit --amend --no-edit~the author would update|tác giả sẽ cập nhật~the original author was retained|tác giả cũ được giữ'),
 o(split,s,[merge('origin/main'),push,pull,b('ls-files')],lines(report,b('ls-files')),
 'A rejected map|Bản đồ bị từ chối','Rin’s push was rejected because Teo already sent Menu. She fetched origin and wants to merge his work before sharing both files with him.|Lần đẩy của Rin bị từ chối vì Teo đã gửi Menu. Bạn ấy fetch origin rồi muốn nhập bài của Teo trước khi chia sẻ cả hai tệp.',
 'Which sequence merges in a, sends main and updates b before listing its files?|Thứ tự nào nhập ở a, gửi main rồi cập nhật b trước khi liệt kê tệp?',
 'The merge preserves both commits.|Lần nhập giữ cả hai commit.~Teo can fast-forward after Rin pushes.|Teo có thể tua thẳng sau khi Rin đẩy.',
 'git -C a push origin main~the hub would merge automatically|kho chung sẽ tự nhập~the update was rejected|lần cập nhật bị từ chối','git -C b pull --ff-only~the map was already on the hub|bản đồ đã lên kho chung~the map was still only in a|bản đồ vẫn chỉ có trong a')
],[
 m(release,[fix,patch,version,ship,main,apply,push,pull,b('fetch --tags')],lines(check,b('log -1 --format=%B'),'cat b/menu'),
 'A fix on two lines|Bản sửa trên hai dòng phát triển','Teo found a limit error in both the release and the preview. Rin wants to tag a patch based on the release, then carry just that fix to main while keeping the menu.|Teo thấy lỗi giới hạn ở cả bản phát hành và bản thử. Rin muốn gắn thẻ bản vá dựa trên bản phát hành rồi chuyển riêng bản sửa sang main và giữ trình đơn.',
 'Create fix from v1.0.0. Set a/limit to 2. Stage limit. Commit as Raise limit. Tag the fix as annotated v1.0.1 with message Patch. Push the tag. Return to main. Cherry-pick fix with -x. Push main. Pull into b with --ff-only. Fetch tags in b.|Tạo fix từ v1.0.0. Đặt a/limit thành 2. Chọn limit. Commit với tên Raise limit. Gắn thẻ chú thích v1.0.1 với lời nhắn Patch. Đẩy thẻ. Về main. Chọn commit fix với -x. Đẩy main. Kéo vào b với --ff-only. Tải thẻ ở b.',
 'The tag excludes the preview.|Thẻ không chứa bản thử.~Main keeps the menu and records the source of the fix.|Main giữ trình đơn và ghi nguồn bản sửa.',tagError,pushError)
]]
