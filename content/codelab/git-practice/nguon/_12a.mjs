import {C,R,P,O,M,lines,base,add,edit,put,commit,branch,log,graph,status,state,server,remote,remoteLog,files,title} from './_ca.mjs'
const hook='hooks/pre-commit'
const script=put(hook,'#!/bin/sh\ngit diff --cached --check')
const setup=lines(base,'mkdir hooks',script,'git config core.hooksPath hooks')
const enable='chmod +x hooks/pre-commit'
const active=lines(setup,enable)
const bad=lines(put('api.txt','port=81   '),'git add api.txt')
const fail='git commit -qm "Tune port" 2>&1 || git status -s'
const clean=lines(put('api.txt','port=81'),'git add api.txt')
const check='git diff --cached --check'
const key='ssh-keygen -q -t ed25519 -N "" -f .git/demo-sign'
const format='git config gpg.format ssh'
const sign='git config user.signingkey "$PWD/.git/demo-sign"'
const trust='printf "mira@vell.example %s\\n" "$(cat .git/demo-sign.pub)" > .git/allowed'
const allow='git config gpg.ssh.allowedSignersFile "$PWD/.git/allowed"'
const config=lines(key,format,sign,trust,allow)
const signed='git commit -q -S --allow-empty -m "Signed note"'
const verdict='git log -2 --format="%G? %s"'
const verify='git verify-commit HEAD 2>/dev/null && git log -1 --format="%G? %GS"'
const hookPath='hub.git/hooks/pre-receive'
const rule=put(hookPath,'#!/bin/sh\nwhile read old new ref; do\n  if test "$ref" = refs/heads/main; then echo "Review required" >&2; exit 1; fi\ndone')
const protectedRepo=lines(server,rule,'chmod +x '+hookPath,add('guide','ok','Add guide'))
const push='git push origin main 2>&1 || git status -sb'
const a=[
R(lines(active,bad),lines(state,check+' || test $? -eq 2'),lines(fail,log),
'The patch fails locally|Bản vá trượt trên máy~The pre-commit hook runs git diff --cached --check.|Hook pre-commit chạy git diff --cached --check.~Why will the commit stop?|Vì sao commit dừng?~Check the staged line.|Kiểm dòng đã chọn.~Read the warning.|Đọc cảnh báo.',
'Trailing whitespace|Khoảng trắng cuối dòng~Missing author|Thiếu tác giả~Wrong branch|Sai nhánh~Untracked file|Tệp chưa theo dõi',
'The staged change has trailing whitespace.|Thay đổi đã chọn có khoảng trắng cuối dòng.~The earlier commit has an author.|Commit trước có tác giả.~The hook checks content.|Hook kiểm nội dung.~The file is staged.|Tệp đã vào vùng chờ.',
'You checked only unstaged edits and missed whitespace.|Bạn chỉ kiểm phần chưa chọn nên sót khoảng trắng.~You changed branch names and left the failure unresolved.|Bạn đổi tên nhánh nên lỗi vẫn còn.'),
C(lines(setup,bad),lines('git config core.hooksPath','test -x hooks/pre-commit || git ls-files --stage api.txt'),lines('git commit -qm "Tune port" 2>&1',title),
'An ignored hook|Hook bị bỏ qua~The script exists at the configured path but cannot execute.|Script có ở đường dẫn cấu hình nhưng không chạy được.~What is missing?|Thiếu gì?~Inspect the mode.|Kiểm chế độ.~Check the hook path.|Kiểm đường dẫn hook.',
'Executable permission|Quyền thực thi~A second branch|Nhánh thứ hai~A tag|Thẻ~A remote|Kho xa',
'Git needs an executable hook.|Git cần hook thực thi được.~Branch count is irrelevant.|Số nhánh không liên quan.~Tags do not activate hooks.|Thẻ không bật hook.~Pre-commit runs locally.|Pre-commit chạy cục bộ.',
'You assumed a script file was enough and accepted a bad patch.|Bạn tưởng có script là đủ nên nhận bản vá lỗi.~You changed the remote and left the hook inactive.|Bạn đổi kho xa nên hook vẫn tắt.'),
O(setup,state,[enable,bad,fail,clean,commit('Tune port')],lines(log,status),
'Test the gate|Thử chốt kiểm~The script is present but disabled.|Script đã có nhưng chưa bật.~Enable it, stage a bad edit, observe rejection, correct it and commit.|Bật script, chọn bản sửa lỗi, xem lần từ chối, sửa rồi commit.~Set execute permission first.|Đặt quyền thực thi trước.~Restage the corrected line.|Chọn lại dòng đã sửa.',
'The first attempt fails. Restaging the corrected line lets the second commit pass.|Lần đầu trượt. Chọn lại dòng đúng giúp commit sau đạt.',
'You enabled the hook late and accepted whitespace.|Bạn bật hook muộn nên nhận khoảng trắng.~You edited without restaging and retried the same bad patch.|Bạn sửa mà không add lại nên thử lại bản lỗi.'),
M(setup,[enable,bad,fail,clean,commit('Tune port')],lines(title,'git show HEAD:api.txt','git config core.hooksPath','test -x hooks/pre-commit && git status -sb'),
'Install a local check|Cài phép kiểm cục bộ~The script is ready but lacks execute permission.|Script đã có nhưng thiếu quyền chạy.~Enable the script. Test it with a trailing space. Commit the clean port 81 as Tune port.|Bật script. Thử với khoảng trắng cuối. Commit cổng 81 sạch với tên Tune port.',
'Only the clean patch enters history. The executable check confirms the hook remains active.|Chỉ bản vá sạch vào lịch sử. Phép kiểm quyền xác nhận hook còn hoạt động.',
'You staged the old version and got another rejection.|Bạn chọn bản cũ nên lại bị từ chối.~You disabled the hook and bypassed the demonstration.|Bạn tắt hook nên bỏ qua phép thử.'),
M(active,['git add hooks/pre-commit',commit('Share hook')],lines('git ls-tree HEAD hooks/pre-commit','git config core.hooksPath',status),
'Share a hook script|Chia sẻ script hook~A teammate wants the same check in a clone.|Đồng đội muốn cùng phép kiểm trong bản sao.~Commit the executable script as Share hook. Inspect its mode and the local path configuration.|Commit script thực thi với tên Share hook. Xem chế độ và cấu hình đường dẫn cục bộ.',
'The tracked file carries its executable bit. Each clone still needs core.hooksPath configured.|Tệp theo dõi giữ quyền chạy. Mỗi bản sao vẫn cần đặt core.hooksPath.',
'You kept the script only inside .git and teammates could not clone it.|Bạn chỉ để script trong .git nên đồng đội không nhận được.~You assumed local config travelled and left the clone unprotected.|Bạn tưởng cấu hình cục bộ đi cùng nên bản sao thiếu phép kiểm.')]
const b=[
R(lines(base,config,signed),verdict,verify,'One verified revision|Một bản đã xác minh~The lab generated a disposable SSH signing key and trusted its public half locally.|Bài tạo khoá ký SSH dùng một lần và tin phần công khai trên máy.~Which subject has a verified signature?|Tiêu đề nào có chữ ký đã xác minh?~Read the G marker.|Đọc dấu G.~Check the signer.|Kiểm người ký.',
'Signed note~Set port~Both subjects|Cả hai tiêu đề~Neither subject|Không tiêu đề nào',
'G marks a good trusted signature on Signed note.|G báo chữ ký hợp lệ được tin trên Signed note.~Set port has N.|Set port có N.~Only the second commit was signed.|Chỉ commit thứ hai được ký.~Local verification succeeds.|Xác minh cục bộ thành công.',
'You treated matching author names as signatures and counted both.|Bạn coi tên tác giả giống nhau là chữ ký nên tính cả hai.~You ignored G and missed the signed commit.|Bạn bỏ qua G nên sót commit đã ký.'),
P(lines(base,config,signed),'git commit -q --allow-empty -m "Unsigned note"',verdict,
'The next signature|Chữ ký tiếp theo~Signing was explicit for Signed note. Automatic signing is off.|Signed note được ký rõ ràng. Tự ký đang tắt.~Which codes appear newest first?|Mã nào hiện mới trước?',
'N then G|N rồi G~G then N|G rồi N~G then G|G rồi G~N then N|N rồi N',
'The new commit lacks -S.|Commit mới thiếu -S.~The older signed note remains valid.|Ghi chú cũ đã ký vẫn hợp lệ.~Configured keys alone do not enable automatic signing.|Chỉ cấu hình khoá chưa bật tự ký.~The first signature is still present.|Chữ ký đầu vẫn còn.',
'You assumed automatic signing and expected G twice.|Bạn tưởng tự ký nên chờ hai G.~You read in chronological order and reversed the codes.|Bạn đọc cũ trước nên đảo mã.'),
O(base,log,[key,lines(format,sign),trust,allow,signed,verify],verdict,
'Local verification chain|Chuỗi xác minh cục bộ~Use only a disposable key inside this repository.|Chỉ dùng khoá tạm trong kho này.~Generate a key, configure signing, write the public trust entry, register its path, sign and verify.|Tạo khoá, cấu hình ký, ghi mục tin cậy công khai, đăng ký đường dẫn, ký rồi xác minh.~Keep key material inside .git.|Giữ khoá trong .git.~Register the trust file before verifying.|Đăng ký tệp tin cậy trước xác minh.',
'The signature authenticates the new object. The allowed signers file identifies its trusted principal.|Chữ ký xác thực đối tượng mới. Tệp người ký xác định danh tính được tin.',
'You verified before signing and found an unsigned tip.|Bạn xác minh trước ký nên gặp đầu chưa ký.~You omitted the trust file and lost local verification.|Bạn bỏ tệp tin cậy nên không xác minh được trên máy.'),
M(base,[config,signed],lines(verify,verdict),
'Sign inside the sandbox|Ký trong kho mẫu~Use Git 2.34 or later with SSH signing support and ssh-keygen. The key is disposable and stays inside .git.|Dùng Git từ 2.34 có hỗ trợ ký SSH và ssh-keygen. Khoá dùng một lần nằm trong .git.~Generate the temporary key. Configure local signing and trust. Sign an empty Signed note commit and verify it.|Tạo khoá tạm. Cấu hình ký và tin cậy cục bộ. Ký commit rỗng Signed note rồi xác minh.',
'The fresh key changes the signed commit ID on every run. The check compares only verification status, signer and subjects.|Khoá mới làm mã commit đã ký đổi mỗi lần. Phép kiểm chỉ so trạng thái xác minh, người ký và tiêu đề.',
'You relied on user.name and produced an unsigned commit.|Bạn dựa vào user.name nên tạo commit chưa ký.~You omitted the public trust entry and verification failed.|Bạn thiếu mục công khai tin cậy nên xác minh thất bại.'),
M(lines(base,config),['git config commit.gpgsign true','git commit -q --allow-empty -m "Automatic note"'],lines(verify,verdict),
'Automatic signing in one repo|Tự ký trong một kho~The temporary SSH key and allowed signers are already configured.|Khoá SSH tạm và danh sách người ký đã cấu hình.~Enable automatic signing locally. Create an empty Automatic note without -S. Verify the new and old commits.|Bật tự ký cục bộ. Tạo commit rỗng Automatic note không dùng -S. Xác minh commit mới và cũ.',
'Automatic signing affects the new commit. Set port remains unsigned.|Tự ký tác động commit mới. Set port vẫn chưa ký.',
'You configured only the key and produced another unsigned commit.|Bạn chỉ cấu hình khoá nên lại tạo commit chưa ký.~You expected old history to change and misread N.|Bạn tưởng lịch sử cũ đổi nên đọc sai N.')]
b[1].hints=['Find the signing flag.|||Tìm cờ ký.','Read newest first.|||Đọc mới trước.']
const c=[
R(protectedRepo,lines(push,remoteLog),remote,'A refusal on the server|Máy chủ từ chối~The local bare repository protects main.|Kho bare cục bộ bảo vệ main.~Which check refused the update?|Phép kiểm nào từ chối cập nhật?~Read the rejection.|Đọc lỗi từ chối.~Identify its location.|Xác định nơi chạy.',
'Server pre-receive|pre-receive máy chủ~Local pre-commit|pre-commit cục bộ~Local lint|Lint cục bộ~Editor validation|Kiểm trình soạn thảo',
'The rejection names pre-receive.|Lỗi nêu pre-receive.~The local commit already exists.|Commit cục bộ đã có.~No lint job appears.|Không thấy tác vụ lint.~The editor is out of the push path.|Trình soạn thảo ngoài luồng đẩy.',
'You inspected a local hook and missed the server rule.|Bạn xem hook cục bộ nên thiếu quy tắc máy chủ.~You edited the message and still could not push main.|Bạn sửa lời nhắn nhưng vẫn không đẩy được main.'),
C(protectedRepo,lines(push,graph),lines(branch('review'),'git push -qu origin review',remote),
'Publish for review|Gửi để duyệt~The receiver blocks only main.|Bên nhận chỉ chặn main.~What should the developer publish?|Lập trình viên nên gửi gì?~Read the destination.|Đọc đích.~Use a separate review ref.|Dùng tham chiếu duyệt riêng.',
'A review branch|Nhánh duyệt~Main again|Lại main~A replacement main|main thay thế~A local tag only|Chỉ thẻ cục bộ',
'Review can advance under a separate ref.|review có thể tiến dưới tham chiếu riêng.~Retrying main meets the same rule.|Thử lại main gặp cùng quy tắc.~Replacing main remains forbidden.|Thay main vẫn bị cấm.~A local tag sends nothing.|Thẻ cục bộ không gửi gì.',
'You retried main and repeated the refusal.|Bạn thử lại main nên lặp lỗi.~You tagged locally and gave reviewers no branch.|Bạn gắn thẻ trên máy nên người duyệt thiếu nhánh.'),
O(protectedRepo,graph,[push,branch('review'),'git push -u origin review',remote],remote,
'Respect the protected ref|Tuân thủ tham chiếu bảo vệ~The new guide must be reviewed.|Hướng dẫn mới cần được duyệt.~Observe rejection, branch, publish review and inspect the server.|Xem lần từ chối, tách nhánh, gửi review rồi kiểm máy chủ.~Capture refusal first.|Ghi từ chối trước.~Check both heads.|Kiểm hai đầu.',
'The policy keeps main fixed. Review receives the new commit.|Chính sách giữ main cố định. review nhận commit mới.',
'You checked too early and missed review.|Bạn kiểm sớm nên thiếu review.~You pushed main again and got rejected.|Bạn đẩy main lần nữa nên bị từ chối.'),
M(server,[rule,'chmod +x '+hookPath,add('guide','ok','Add guide'),push],lines(remoteLog,log),
'Install a receive policy|Cài chính sách nhận~The temporary bare server initially accepts main.|Máy chủ bare tạm ban đầu nhận main.~Install an executable pre-receive hook that rejects direct updates to main. Commit Add guide locally. Demonstrate that the server stays at Set port.|Cài hook pre-receive thực thi được để từ chối cập nhật thẳng main. Commit Add guide cục bộ. Chứng minh máy chủ vẫn ở Set port.',
'The hook reads the target ref and returns failure for main. The server tip stays fixed.|Hook đọc tham chiếu đích và báo lỗi với main. Đầu máy chủ giữ nguyên.',
'You installed the hook on the client and left the server open.|Bạn cài hook ở máy khách nên máy chủ vẫn mở.~You forgot execute permission and the policy was ignored.|Bạn quên quyền chạy nên chính sách bị bỏ qua.'),
M(protectedRepo,[push,branch('review'),'git push -qu origin review'],lines(remote,remoteLog,'git --git-dir=hub.git log -1 --format=%s review'),
'Prove both outcomes|Chứng minh hai kết quả~The server rejects direct changes to main.|Máy chủ từ chối thay đổi thẳng main.~Attempt the local push to main. Publish the same commit on review. Compare both server tips.|Thử đẩy cục bộ tới main. Gửi cùng commit lên review. So hai đầu máy chủ.',
'The server rejects main and accepts review. Its main still contains only Set port.|Máy chủ từ chối main và nhận review. main máy chủ vẫn chỉ chứa Set port.',
'You inspected local branches alone and missed the server result.|Bạn chỉ xem nhánh cục bộ nên thiếu kết quả máy chủ.~You changed the policy and invalidated the comparison.|Bạn đổi chính sách nên phép so mất giá trị.')]
export default [a,b,c]
