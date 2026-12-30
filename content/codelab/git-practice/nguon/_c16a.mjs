import {q,m,o,lines,put,add,team,a,b,s,bs,files,save,pull,history,fetch,log,hub,push,head,stage,commit,start,main,diff,show,graph,fromB,fromA,report,merge,inA} from './_tinh-huong.mjs'
const ignore=put('a/.gitignore','build/\n*.local')
const skeleton=team(undefined,lines('mkdir a/build',put('a/build/bin','demo'),put('a/db.local','demo'),put('a/db.example','mode=dev')))
const ready=lines(skeleton,ignore,stage('.gitignore db.example'),commit('Template'),push)
const branch=team(undefined,lines(start('feat/book'),save('book','Draft','Book'),fromB('menu','Home','Menu'),fetch))
const conflict=lines(branch,save('README','Book','Book link'),b('checkout -q main'),fromB('README','Menu','Menu link'),fetch,merge('origin/main')+' || test -f a/.git/MERGE_HEAD')
const both=put('a/README','Book\nMenu')
const keep='The merge commit has two parents.|Commit nhập nhánh có hai cha.~The file now contains both links.|Tệp giờ có cả hai liên kết.'
const early='git -C a commit~saving had resolved the conflict|lưu tệp đã giải quyết xung đột~Git still had unmerged entries|Git vẫn còn mục xung đột'
const wrong='git -C a merge --abort~it would keep the resolution|lệnh sẽ giữ bản giải quyết~it cancelled the merge|lệnh huỷ lần nhập'
export default [[
 q(skeleton,a('status -s'),files,'Build files on day zero|Tệp dựng ngày đầu',
 'Rin built the group project in a and saw build/ and db.local among the new paths. She wants to share only the sample configuration with Teo.|Rin dựng dự án nhóm trong a rồi thấy build/ và db.local trong các đường dẫn mới. Bạn ấy chỉ muốn chia sẻ mẫu cấu hình với Teo.',
 'Which paths should she stage for the template commit?|Bạn ấy nên chọn đường dẫn nào cho commit mẫu?',
 inA('add db.example~add .~add db.local~add build/'),
 'The example contains a safe sample.|Tệp mẫu chứa cấu hình minh hoạ.~The dot selects all new paths here.|Dấu chấm chọn mọi đường dẫn mới ở đây.~The local file belongs on one laptop.|Tệp cục bộ thuộc một máy.~Build contains generated output.|Build chứa sản phẩm dựng.',
 'Git would skip generated files|Git sẽ bỏ qua tệp dựng~no rules existed|chưa có quy tắc','the local file was the template|tệp riêng là mẫu~it entered the index instead of db.example|tệp riêng vào vùng chờ thay cho db.example'),
 q(ready,lines(a('status --ignored -s'),files),history,'An absent file|Tệp vắng mặt',
 'Teo pulled the first group commit and could not find db.local. Rin showed him the ignored paths in a so he could decide which file to copy.|Teo kéo commit đầu của nhóm nhưng không thấy db.local. Rin cho bạn ấy xem các đường dẫn bị bỏ qua ở a để chọn tệp làm mẫu.',
 'Which tracked file supplies the example?|Tệp nào đang được theo dõi và chứa mẫu?',
 'db.example~db.local~build/bin~README',
 'The tracked list includes db.example.|Danh sách theo dõi có db.example.~The local file is ignored.|Tệp riêng bị bỏ qua.~The binary is ignored too.|Tệp dựng cũng bị bỏ qua.~README contains the starter text.|README chứa nội dung khởi đầu.',
 'it was shared|tệp đã được chia sẻ~it was ignored|tệp bị bỏ qua','the build was a template|bản dựng là mẫu~the build directory stayed local|thư mục dựng chỉ nằm trên máy','read'),
 q(ready,lines(bs,history),b('ls-files'),'Two different lists|Hai danh sách khác nhau',
 'Rin pushed the template and Teo still sees only README in b. He wants to update his clean main from the shared repository.|Rin đã đẩy mẫu nhưng Teo chỉ thấy README trong b. Bạn ấy muốn cập nhật main sạch từ kho chung.',
 'Which command updates his files without a merge commit?|Lệnh nào cập nhật tệp của Teo mà không tạo commit nhập nhánh?',
 'git -C b pull --ff-only~git -C b fetch origin~git -C a pull --ff-only~git -C b push origin main',
 'A fast-forward pull updates b.|Pull tua thẳng cập nhật b.~Fetch leaves the working tree alone.|Fetch giữ nguyên bản làm việc.~A pull in a targets Rin’s clone.|Pull trong a nhắm bản của Rin.~Push goes in the other direction.|Push truyền theo chiều ngược.',
 'fetch copied the files|fetch chép tệp~it only moved tracking refs|lệnh chỉ dời tham chiếu theo dõi','the command affected both clones|lệnh tác động cả hai bản sao~only a was updated|chỉ a được cập nhật','predict'),
 m(skeleton,[ignore,stage('.gitignore db.example'),commit('Template'),push,pull],lines(b('ls-files'),a('status --ignored -s')),
 'A missing rule|Thiếu quy tắc',
 'Rin saw personal files in the first status report. Teo needs a sample in b, so Rin wants to share the ignore rules and example together.|Rin thấy tệp riêng trong báo cáo trạng thái đầu tiên. Teo cần mẫu trong b nên Rin muốn gửi cả quy tắc bỏ qua và tệp mẫu.',
 'Ignore build/ and *.local in a/.gitignore. Stage the rule and db.example in a. Commit as Template. Push a’s main. Pull into b with --ff-only.|Bỏ qua build/ và *.local trong a/.gitignore. Chọn quy tắc và db.example trong a. Commit với tên Template. Đẩy main của a. Kéo vào b với --ff-only.',
 'The rule hides both local paths.|Quy tắc ẩn cả hai đường dẫn riêng.~Teo receives the example and rule.|Teo nhận mẫu và quy tắc.',
 'git -C a add .~the paths were already ignored|đường dẫn đã bị bỏ qua~the rule was missing|quy tắc chưa có','git -C b fetch~the template would appear|mẫu sẽ xuất hiện~the checkout was unchanged|bản mở vẫn như cũ'),
 m(ready,[pull,b('switch -c docs'),put('b/notes','Review first'),b('add notes'),b('commit -m Rules'),b('push -u origin docs')],lines(b('status -sb'),hub('branch')),
 'Rules on main|Quy tắc trên main',
 'Teo almost edited main directly when he noticed the team had no review notes. He wants a separate docs branch based on the latest shared main.|Teo suýt sửa thẳng main khi thấy nhóm chưa có ghi chú review. Bạn ấy muốn nhánh docs riêng dựa trên main mới nhất của nhóm.',
 'Update main in b with --ff-only. Create and switch to docs in b. Write Review first to b/notes. Stage notes in b. Commit as Rules. Push docs with tracking.|Cập nhật main trong b với --ff-only. Tạo và chuyển sang docs trong b. Ghi Review first vào b/notes. Chọn notes trong b. Commit với tên Rules. Đẩy docs kèm theo dõi.',
 'The notes are on docs.|Ghi chú nằm trên docs.~The hub now has a separate review branch.|Kho chung giờ có nhánh review riêng.',
 'git -C b switch -c docs~the latest main was already local|main mới nhất đã có trên máy~the branch started behind|nhánh bắt đầu từ bản cũ','git -C b push origin main~it would send docs|lệnh sẽ gửi docs~it targeted main|lệnh nhắm main'),
 o(ready,bs,[pull,b('switch -c review'),put('b/check','ok'),b('add check'),b('commit -m Check'),b('push -u origin review')],lines(b('status -sb'),hub('branch')),
 'An outdated base|Gốc nhánh đã cũ','Teo noticed his clone still lacks the template. He wants to update main first and then publish a review branch with a new check file.|Teo thấy bản sao của mình còn thiếu mẫu. Bạn ấy muốn cập nhật main trước rồi công bố nhánh review có tệp check mới.',
 'Which sequence updates main before branching and publishes the commit?|Thứ tự nào cập nhật main trước khi tách nhánh rồi gửi commit?',
 'Pull updates the base before the switch.|Pull cập nhật gốc trước khi chuyển nhánh.~The last push sets tracking for review.|Lần đẩy cuối đặt theo dõi cho review.',
 'git -C b add check~the file was present|tệp đã có~the path did not yet exist|đường dẫn chưa tồn tại','git -C b commit -m Check~Git would pick up the new file|Git sẽ tự lấy tệp mới~the path was untracked|đường dẫn chưa được theo dõi')
],[
 q(branch,lines(s,log),a('log --oneline HEAD..origin/main'),'A sprint gap|Khoảng trống trong sprint',
 'Rin fetched after Teo added a menu. She sees two lines of development and wants to know which commit is on origin/main alone.|Rin fetch sau khi Teo thêm trình đơn. Bạn ấy thấy hai hướng phát triển và muốn biết commit nào chỉ có ở origin/main.',
 'Which subject appears in HEAD..origin/main?|Tiêu đề nào xuất hiện trong HEAD..origin/main?',
 'Menu~Book~Start~Book and Menu|Book và Menu',
 'Menu is reachable only from origin/main.|Menu chỉ đi tới được từ origin/main.~Book is on the current branch.|Book ở nhánh hiện tại.~Start is shared.|Start là gốc chung.~The range excludes the current history.|Khoảng này loại lịch sử hiện tại.',
 'the range started by including HEAD|khoảng này lấy cả HEAD~it excluded Book|khoảng này loại Book','the common base counted|gốc chung được tính~both tips reached Start|cả hai đầu nhánh đều tới Start','read'),
 q(conflict,a('status -s'),a('ls-files -u'),'The same line|Cùng một dòng',
 'Rin replaced the first line of README in her book branch while Teo changed it on main. When she merged origin/main into feat/book, Git stopped and printed UU beside README. She wants to explain the status to Teo before opening the file.|Rin thay dòng đầu README trên nhánh sách trong lúc Teo sửa dòng này trên main. Khi Rin nhập origin/main vào feat/book, Git dừng và in UU bên cạnh README. Bạn ấy muốn giải thích trạng thái với Teo trước khi mở tệp.',
 'What does UU mean here?|UU ở đây có nghĩa gì?',
 'Both sides modified README.|Hai phía đều sửa README.~Both sides deleted README.|Hai phía đều xoá README.~The file is untracked.|Tệp chưa được theo dõi.~The merge is committed.|Lần nhập đã commit.',
 'UU marks a conflict between edits.|UU đánh dấu xung đột giữa hai bản sửa.~A double deletion has another status.|Xoá ở cả hai phía có mã khác.~Untracked paths use two question marks.|Tệp chưa theo dõi dùng hai dấu hỏi.~The merge has stopped before committing.|Lần nhập dừng trước commit.',
 'the file was deleted|tệp đã bị xoá~both versions were still available|cả hai phiên bản vẫn còn','UU meant untracked|UU nghĩa là chưa theo dõi~the file had multiple index entries|tệp có nhiều mục trong vùng chờ'),
 q(lines(conflict,both),a('status -s'),a('diff --name-only --diff-filter=U'),'A saved resolution|Bản giải quyết đã lưu',
 'Rin saved both links in README and the editor shows no conflict markers. Git still reports UU, so she wants to mark this file resolved without committing yet.|Rin lưu cả hai liên kết trong README và trình soạn thảo không còn dấu xung đột. Git vẫn báo UU nên bạn ấy muốn đánh dấu tệp đã xử lý mà chưa commit.',
 'Which command records the resolution?|Lệnh nào ghi nhận bản giải quyết?',
 inA('add README~commit -m Links~merge --continue~status -sb'),
 'Add replaces the conflict entries with the saved file.|Add thay các mục xung đột bằng tệp đã lưu.~Commit requires a resolved index.|Commit cần vùng chờ đã giải quyết.~Continue tries to complete the merge.|Continue thử kết thúc lần nhập.~Status only reports the state.|Status chỉ báo trạng thái.',
 'saving was enough|lưu đã đủ~the conflict remained in the index|xung đột vẫn ở vùng chờ','continue would stage the file|continue sẽ chọn tệp~the merge still needed a resolution|lần nhập vẫn cần bản giải quyết'),
 m(branch,[merge('origin/main'),a('push -u origin feat/book'),b('fetch origin')],lines(s,b('branch -r'),a('ls-files')),
 'A missing menu on the feature|Thiếu trình đơn trên nhánh tính năng','Rin saw that her book page had no menu after Teo pushed his work. She wants to integrate his change and send the feature branch for review.|Rin thấy trang sách thiếu trình đơn sau khi Teo đẩy bài. Bạn ấy muốn nhập thay đổi của Teo và gửi nhánh tính năng để review.',
 'Merge origin/main into feat/book in a. Push feat/book with tracking. Fetch in b. Check that a contains menu and book.|Nhập origin/main vào feat/book trong a. Đẩy feat/book kèm theo dõi. Fetch ở b. Kiểm tra a có menu và book.',
 'The feature now includes both files.|Nhánh tính năng giờ có cả hai tệp.~Teo can see the published branch.|Teo thấy nhánh đã gửi.',
 'git -C a fetch~it would update the feature files|lệnh sẽ cập nhật tệp tính năng~the feature stayed unchanged|nhánh tính năng giữ nguyên','git -C a push origin main~it would publish the feature|lệnh sẽ gửi tính năng~the target was main|đích là main'),
 m(conflict,[both,stage('README'),commit('Links')],lines(s,show('README'),a('log -1 --format=%P')),
 'Two links in one file|Hai liên kết trong một tệp','Rin and Teo both replaced the first line of README. Rin sees conflict markers in a and wants to keep Book followed by Menu on separate lines.|Rin và Teo cùng thay dòng đầu của README. Rin thấy dấu xung đột trong a và muốn giữ Book rồi Menu trên hai dòng riêng.',
 'Replace a/README with Book and Menu on separate lines in that order. Stage README in a. Commit the merge as Links.|Thay a/README bằng Book rồi Menu trên hai dòng riêng. Chọn README trong a. Commit lần nhập với tên Links.',keep,early,wrong),
 o(lines(conflict,both),a('status -s'),[stage('README'),commit('Links'),a('push -u origin feat/book'),b('fetch origin'),b('show origin/feat/book:README')],lines(b('show origin/feat/book:README'),s),
 'A review blocked by UU|Review bị chặn bởi UU','Teo cannot review the feature because Rin’s merge stopped. Rin saved both links and wants Teo to see the finished merge in his tracking branch.|Teo chưa review được vì lần nhập của Rin bị dừng. Rin đã lưu hai liên kết và muốn Teo thấy commit nhập hoàn chỉnh trên nhánh theo dõi.',
 'Which sequence records the file, sends the branch and lets Teo fetch and read it?|Thứ tự nào ghi nhận tệp, gửi nhánh rồi để Teo tải và đọc bản mới?',keep,early,wrong)
]]
