import {q,m,o,lines,put,add,team,a,b,s,bs,files,save,pull,history,fetch,log,hub,push,head,stage,commit,start,main,diff,show,graph,fromB,fromA,report,merge,inA,branch,feature,receive,undo,verify,fail} from './_tinh-huong.mjs'
const paths='build/ nbproject/private/'
const bad=team(undefined,lines('mkdir -p a/build a/nbproject/private',put('a/build/bin','output'),put('a/nbproject/private/prefs','demo'),stage('build nbproject'),commit('Build'),push,pull))
const rule=put('a/.gitignore','build/\nnbproject/private/')
const stop=a('rm -r --cached '+paths)
const clean=lines(rule,stage('.gitignore'),stop,commit('Untrack'),push,pull)
const tracked=a('ls-files build nbproject/private')
const state=lines(files,a('status --ignored -s'),'cat a/build/bin a/nbproject/private/prefs')
const miss='git -C a add .gitignore~existing paths would vanish from the index|đường dẫn cũ sẽ rời vùng chờ~the files remained tracked|tệp vẫn được theo dõi'
const erase='git -C a rm -r build~only tracking would stop|chỉ dừng theo dõi~the working copy would also be removed|bản trên đĩa cũng sẽ bị xoá'
const reason='The cached removal leaves Rin’s files on disk.|Lệnh gỡ khỏi vùng chờ giữ tệp trên máy Rin.~The rule prevents new additions of those paths.|Quy tắc ngăn thêm lại các đường dẫn đó.'
const xml=names=>'<web-app>\n'+names.map(n=>'<servlet><servlet-name>'+n+'</servlet-name><servlet-class>demo.'+n+'</servlet-class></servlet>').join('\n')+'\n</web-app>'
const web=team(add('web.xml',xml([]),'Web'),lines(start('feat/book'),save('web.xml',xml(['Book']),'Book'),fromB('web.xml',xml(['Menu']),'Menu'),fetch,merge('origin/main')+' || test -f a/.git/MERGE_HEAD'))
const resolved=put('a/web.xml',xml(['Menu','Book']))
const lint=lines('xmllint --noout a/web.xml',"grep -o '<servlet-name>[^<]*' a/web.xml")
const checked=lines(s,lint,a('log -1 --format=%P'))
const complete='The parser accepts the combined XML.|Bộ phân tích chấp nhận XML đã ghép.~Both servlet names survive in the merge.|Cả hai tên servlet còn trong bản nhập.'
const side='git -C a restore --ours web.xml~both servlets would remain|cả hai servlet sẽ còn~Menu disappeared from the working file|Menu biến mất khỏi bản làm việc'
const early='git -C a commit -m Join~saving settled the index|lưu tệp đã xử lý vùng chờ~the conflict was still open|xung đột vẫn đang mở'
export default [[
 q(lines(bad,rule),lines(files,a('check-ignore -v --no-index build/bin')),tracked,'A rule that arrived late|Quy tắc đến muộn',
 'Rin added ignore rules after Teo found build files in his clone. She still sees the files in git ls-files and wants to know why.|Rin thêm quy tắc bỏ qua sau khi Teo thấy tệp dựng trong bản sao. Bạn ấy vẫn thấy tệp trong git ls-files và muốn biết nguyên nhân.',
 'Why are the paths still tracked?|Vì sao các đường dẫn vẫn được theo dõi?',
 'They were committed earlier.|Chúng đã được commit trước đó.~The rule matches only files.|Quy tắc chỉ khớp tệp.~The clone is on another branch.|Bản sao ở nhánh khác.~The paths are outside the repo.|Đường dẫn ở ngoài kho.',
 'Git keeps already tracked paths.|Git giữ đường dẫn đã theo dõi.~The rule matches build/bin.|Quy tắc khớp build/bin.~Both clones use main.|Cả hai bản sao dùng main.~The paths are inside a.|Đường dẫn nằm trong a.',
 'directory rules never matched files|quy tắc thư mục không khớp tệp~the rule matched build/bin|quy tắc khớp build/bin','changing branches would fix the rule|đổi nhánh sẽ sửa quy tắc~the files were tracked on main|tệp được theo dõi trên main','read'),
 q(lines(bad,rule),files,a('status -s'),'Keep the local build|Giữ bản dựng trên máy',
 'Rin added a rule and Teo still sees private preferences in the shared history. Rin wants to remove both directories from the next snapshot while retaining her local copies.|Rin thêm quy tắc nhưng Teo vẫn thấy cấu hình riêng trong lịch sử chung. Rin muốn bỏ cả hai thư mục khỏi bản chụp tiếp theo và giữ bản trên máy.',
 'Which command stages the removals in a?|Lệnh nào đưa các mục xoá vào vùng chờ ở a?',
 inA('rm -r --cached '+paths+'~add .gitignore~restore --staged build~ls-files build nbproject/private'),
 'The cached removal changes the index only.|Gỡ với --cached chỉ đổi vùng chờ.~Adding the rule alone keeps tracked files.|Chỉ thêm quy tắc vẫn giữ tệp đã theo dõi.~Restore resets the index from HEAD.|Restore trả vùng chờ về HEAD.~Listing paths makes no changes.|Liệt kê đường dẫn không thay đổi gì.',
 'the rule removed old entries|quy tắc sẽ gỡ mục cũ~both directories stayed tracked|cả hai thư mục vẫn được theo dõi','restoring would stop tracking|restore sẽ ngừng theo dõi~it restored the committed entries|lệnh trả lại mục đã commit'),
 q(lines(bad,clean),lines(files,history),a('log --oneline -- build/bin'),'Old output in history|Sản phẩm cũ trong lịch sử',
 'Teo pulled the cleanup and no longer sees build/bin. He wants to know whether the earlier Build commit is still accessible.|Teo kéo bản dọn dẹp và không còn thấy build/bin. Bạn ấy muốn biết còn truy cập được commit Build trước đó không.',
 'What will a path history query show?|Truy vấn lịch sử theo đường dẫn sẽ cho thấy gì?',
 'Build and Untrack|Build và Untrack~Only Untrack|Chỉ Untrack~Only Build|Chỉ Build~No commits|Không có commit',
 'The addition and removal both changed the path.|Cả lần thêm và gỡ đều đổi đường dẫn.~Untrack kept its parent.|Untrack giữ commit cha.~Build was followed by a deletion.|Sau Build có một lần xoá.~Ignore rules do not erase history.|Quy tắc bỏ qua không xoá lịch sử.',
 'the old entry was erased|mục cũ đã bị xoá~the parent still contained it|commit cha vẫn chứa mục đó','the removal did not count|lần gỡ không được tính~the cleanup changed that path|lần dọn dẹp đổi đường dẫn đó','predict'),
 m(bad,[rule,stage('.gitignore'),stop,commit('Untrack'),push,pull],lines(state,b('ls-files')),
 'Generated files in both clones|Tệp dựng ở hai bản sao','Teo pulled a commit and found Rin’s build and private settings. Rin wants to stop tracking both directories and keep her own files while Teo receives the cleanup.|Teo kéo một commit và thấy bản dựng cùng cấu hình riêng của Rin. Rin muốn ngừng theo dõi hai thư mục, giữ tệp trên máy mình và gửi bản dọn cho Teo.',
 'Ignore build/ and nbproject/private/ in a/.gitignore. Stage the rule. Remove both directories from a’s index only. Commit as Untrack. Push main from a. Pull in b with --ff-only.|Bỏ qua build/ và nbproject/private/ trong a/.gitignore. Chọn quy tắc. Gỡ hai thư mục khỏi riêng vùng chờ của a. Commit với tên Untrack. Đẩy main từ a. Kéo ở b với --ff-only.',reason,miss,erase),
 m(lines(bad,rule),[stage('.gitignore'),stop,diff,a('status --ignored -s')],lines(diff,'cat a/build/bin a/nbproject/private/prefs'),
 'A cleanup for review|Bản dọn để review','Rin wrote ignore rules and Teo asked to inspect the cleanup before a commit. She wants the rule and both removals staged while keeping the two files on disk.|Rin viết quy tắc bỏ qua và Teo muốn xem bản dọn trước khi commit. Rin muốn chọn quy tắc cùng hai mục xoá nhưng giữ hai tệp trên đĩa.',
 'Stage .gitignore in a. Remove build/ and nbproject/private/ from the index only. Inspect the staged paths. Check that the files are ignored.|Chọn .gitignore ở a. Gỡ build/ và nbproject/private/ khỏi riêng vùng chờ. Xem đường dẫn đã chọn. Kiểm tra các tệp được bỏ qua.',reason,miss,erase),
 o(bad,files,[rule,stage('.gitignore'),stop,diff,commit('Untrack'),push],lines(history,state),
 'A review before sending|Kiểm tra trước khi gửi','Rin spotted build/bin in main after Teo pulled. She wants to write the rule first, stage it, remove the tracked directories and review the staged diff before sharing.|Rin thấy build/bin trong main sau khi Teo kéo về. Bạn ấy muốn viết quy tắc trước, chọn quy tắc, gỡ hai thư mục đang theo dõi và xem phần đã chọn trước khi gửi.',
 'Which sequence follows that plan without deleting Rin’s local files?|Thứ tự nào làm đúng kế hoạch mà vẫn giữ tệp riêng của Rin?',reason,miss,erase)
],[
 q(web,lines(s,'cat a/web.xml'),a('ls-files -u'),'Two servlet blocks|Hai khối servlet',
 'Rin merged origin/main into feat/book and saw conflict markers in web.xml. She wants to identify the block from Teo’s main before editing.|Rin nhập origin/main vào feat/book và thấy dấu xung đột trong web.xml. Bạn ấy muốn xác định khối của Teo từ main trước khi sửa.',
 'Which servlet is incoming?|Servlet nào đến từ nhánh được nhập?',
 'Menu~Book~Both|Cả hai~Neither|Không cái nào',
 'Menu is below the separator in the incoming block.|Menu ở dưới dòng phân cách trong khối được nhập.~Book is the current version.|Book là bản hiện tại.~The blocks come from different branches.|Hai khối đến từ hai nhánh khác nhau.~There is an incoming change.|Có một thay đổi từ nhánh được nhập.',
 'the first block was incoming|khối đầu là bản được nhập~it belonged to HEAD|khối đó thuộc HEAD','both blocks came from main|cả hai khối đến từ main~Book was local|Book ở nhánh cục bộ','read'),
 q(lines(web,resolved),lines(a('status -s'),'cat a/web.xml'),lint,'The parser and Git|Bộ phân tích và Git',
 'Rin saved a combined web.xml and wants Teo to check the XML syntax on the same machine. Git still shows UU, so she wants a check that leaves the index untouched.|Rin lưu web.xml đã ghép và muốn Teo kiểm tra cú pháp XML trên cùng máy. Git vẫn báo UU nên bạn ấy muốn kiểm tra mà không đổi vùng chờ.',
 'Which command checks well-formed XML without printing the document?|Lệnh nào kiểm tra XML đúng cú pháp mà không in tài liệu?',
 'xmllint --noout a/web.xml~git -C a add web.xml~git -C a diff --check~cat a/web.xml',
 'The XML parser checks well-formedness.|Bộ phân tích XML kiểm tra cú pháp.~Add stages the file.|Add chọn tệp.~Diff checks whitespace and markers.|Diff kiểm tra khoảng trắng và dấu xung đột.~Cat just prints the file.|Cat chỉ in tệp.',
 'staging validated XML|chọn tệp sẽ kiểm tra XML~the index changed without a syntax check|vùng chờ đổi mà chưa kiểm cú pháp','Git parsed the XML|Git phân tích XML~diff checks different problems|diff kiểm tra lỗi khác'),
 q(web,lines(a('status -s'),a('show :3:web.xml')),a('show :2:web.xml'),'The third version|Bản thứ ba',
 'Teo asked Rin to check the two versions before choosing a resolution. Rin sees Menu in stage 3 and wants to inspect her original Book version without overwriting anything.|Teo nhờ Rin kiểm tra hai bản trước khi chọn cách giải quyết. Rin thấy Menu ở mục 3 và muốn xem bản Book của mình mà không ghi đè.',
 'Which command displays the current side of the conflict?|Lệnh nào hiển thị phía hiện tại của xung đột?',
 inA('show :2:web.xml~show :1:web.xml~show :3:web.xml~show origin/main:web.xml'),
 'Stage 2 represents the current side.|Mục 2 là phía hiện tại.~Stage 1 is the common base.|Mục 1 là gốc chung.~Stage 3 is incoming.|Mục 3 là phía được nhập.~Origin/main holds Menu.|Origin/main chứa Menu.',
 'the base included Book|gốc chứa Book~it had no servlet|gốc chưa có servlet','the incoming version belonged to Rin|bản được nhập là của Rin~it came from Teo|bản đó đến từ Teo'),
 m(web,[resolved,'xmllint --noout a/web.xml',stage('web.xml'),commit('Join')],checked,
 'The missing Book servlet|Thiếu servlet Book','Rin kept Teo’s version in an editor preview and noticed Book was missing. She wants the merge to retain Menu followed by Book under one web-app element.|Rin giữ bản Teo trong ô xem thử và thấy thiếu Book. Bạn ấy muốn lần nhập giữ Menu rồi Book dưới một phần tử web-app.',
 'Remove all markers in a/web.xml. Keep the Menu block first. Keep the Book block second. Validate the XML with xmllint --noout. Stage web.xml in a. Commit as Join.|Bỏ mọi dấu xung đột trong a/web.xml. Giữ khối Menu trước. Giữ khối Book sau. Kiểm tra XML với xmllint --noout. Chọn web.xml ở a. Commit với tên Join.',complete,side,early),
 m(web,[a('show :3:web.xml'),a('show :2:web.xml'),resolved,'xmllint --noout a/web.xml',stage('web.xml')],lines(a('status -s'),lint),
 'A review before the merge|Xem lại trước khi nhập','Rin sees markers after merging a week of changes from Teo. She wants to compare the two versions and stage valid XML with Menu before Book for a review.|Rin thấy dấu xung đột sau khi nhập cả tuần thay đổi của Teo. Bạn ấy muốn so hai bản rồi chọn XML hợp lệ có Menu trước Book để review.',
 'Inspect the incoming version in a. Inspect the current version in a. Replace the conflict with Menu then Book. Validate a/web.xml with xmllint. Stage web.xml without committing.|Xem bản được nhập trong a. Xem bản hiện tại trong a. Thay khối xung đột bằng Menu rồi Book. Kiểm tra a/web.xml với xmllint. Chọn web.xml và dừng trước commit.',complete,side,early),
 o(lines(web,resolved),a('status -s'),['xmllint --noout a/web.xml',stage('web.xml'),commit('Join'),a('push -u origin feat/book'),b('fetch origin')],lines(checked,b('show origin/feat/book:web.xml')),
 'A delayed review|Review bị chậm','Teo is waiting for a branch to review and Rin just saved both servlets. She wants to validate the XML before staging it and let Teo fetch the completed merge.|Teo đang đợi nhánh để review và Rin vừa lưu cả hai servlet. Bạn ấy muốn kiểm tra XML trước khi chọn tệp và để Teo tải commit nhập hoàn chỉnh.',
 'Which sequence checks, stages, commits, publishes and fetches the branch?|Thứ tự nào kiểm tra, chọn tệp, commit, gửi rồi tải nhánh về?',complete,side,early)
]]
