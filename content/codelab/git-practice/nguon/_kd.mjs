import {readFileSync} from 'node:fs'
import {relative,Q,M,O,recorded,lines,put,add,team,a,b,s,bs,files,save,pull,history} from './_nhom.mjs'
import {base,branch,server} from './_ca.mjs'
const source=readFileSync(new URL('../../../courses/git/s17-nhom-tu-so-0.mjs',import.meta.url),'utf8')
function lessonLog(re){
 const line=source.match(re)[0].replaceAll('hailong-demo','vale').replaceAll('prj301-nhom','harbor').replaceAll('khoa-cu','lio-old')
 return line
}
const folder=lines(base,'mkdir Code','git clone -q . Code/harbor')
const identity=lines(base,'export GIT_CONFIG_GLOBAL="$lab/global.cfg"','git config --local --unset user.name','git config --local --unset user.email')
const rules=put('.gitignore','build/\ndist/\nnbproject/private/\ndb.properties')
const local=lines(base,'mkdir -p build nbproject/private',put('db.properties','mode=demo'),put('build/log','ok'),put('nbproject/private/prefs','demo'))
const branchRepo=lines(server,branch('nt-34-dang-nhap'))
const card=lines(base,branch('nt-21-trang-chu'),add('home','Index','NT-21 Home'))
const day=team(undefined,lines(b('switch -c nt-40-trang-chu'),save('home','Draft','Home','b'),save('menu','Home','Menu'),a('push origin main')))
export default [[
 M(folder,['git --version','cd Code/harbor','git status -sb'],relative('git rev-parse --show-toplevel'),
 'The right terminal|Đúng cửa sổ lệnh','Rin opened Git Bash on Windows and Teo opened Terminal on Mac. They found a folder called Code/harbor inside the lab and want to confirm Git is installed and that they opened the clone.|Rin mở Git Bash trên Windows còn Teo mở Terminal trên Mac. Hai bạn thấy thư mục Code/harbor trong kho mẫu và muốn xác nhận Git đã cài và đang mở đúng bản sao.',
 'Run git --version. Enter Code/harbor. Read the branch status. Confirm the root ends in Code/harbor.|Chạy git --version. Vào Code/harbor. Xem trạng thái nhánh. Kiểm tra đường dẫn gốc kết thúc bằng Code/harbor.',
 'The version command checks the executable.|Lệnh phiên bản kiểm tra chương trình Git.~The root path identifies the opened clone.|Đường dẫn gốc xác định bản sao đang mở.',
 ['git status~the parent was the clone|thư mục cha là bản sao cần tìm~the outer lab was also a repository|kho mẫu bên ngoài cũng là kho Git','git --version~it would identify the project|lệnh sẽ chỉ ra dự án~it only reported the version|lệnh chỉ báo phiên bản'])
],[
 M(identity,['git config --global user.name "Teo Lume"','git config --global user.email teo@lume.example','git config --global core.autocrlf input'],
 'git config --global --list','A Mac identity|Danh tính trên Mac','Teo opened a new Mac terminal and found no default author in the isolated lab. He wants his own name, email and the input setting for line endings.|Teo mở Terminal trên Mac và thấy kho mẫu riêng chưa có tác giả mặc định. Bạn ấy muốn đặt tên, email và chế độ input cho xuống dòng.',
 'Set the global name to Teo Lume. Set the global email to teo@lume.example. Set global core.autocrlf to input.|Đặt tên toàn cục là Teo Lume. Đặt email toàn cục là teo@lume.example. Đặt core.autocrlf toàn cục thành input.',
 'The lab redirects global settings to its own file.|Kho mẫu chuyển cấu hình toàn cục vào tệp riêng.~Input normalizes CRLF on addition without converting LF on checkout.|Input chuẩn hoá CRLF khi thêm mà không đổi LF khi checkout.',
 ['git config user.name Teo~all repositories would inherit the name|mọi kho sẽ nhận tên này~it set only a local name|lệnh chỉ đặt tên cục bộ','git config --global core.autocrlf true~it matched the Mac setting|giá trị này đúng cho Mac~it can convert LF to CRLF on checkout|lệnh có thể đổi LF sang CRLF khi checkout'])
 ,
 Q(lines(identity,'git config --global core.autocrlf true'),'git config --show-origin core.autocrlf','git config --global core.autocrlf',
 'Two settings on Windows|Hai cấu hình trên Windows','Rin followed the Windows setup instructions in Git Bash and set core.autocrlf to true globally. She still sees false in this lab and wants to find the setting that overrides it.|Rin làm theo hướng dẫn Windows trong Git Bash và đặt core.autocrlf toàn cục thành true. Bạn ấy vẫn thấy false trong kho mẫu nên muốn tìm cấu hình ghi đè.',
 'Which command shows the effective value and its source?|Lệnh nào hiện giá trị đang dùng và nguồn của nó?',
 'git config --show-origin core.autocrlf~git config --global core.autocrlf~git config --system core.autocrlf~git config --list',
 'Show-origin identifies the effective local value.|Show-origin chỉ ra giá trị cục bộ đang dùng.~Global reads only the default.|Global chỉ đọc mặc định.~System settings are disabled here.|Cấu hình hệ thống bị tắt ở đây.~List alone omits the source path.|Chỉ dùng list sẽ thiếu đường dẫn nguồn.',
 ['the global value was effective everywhere|giá trị toàn cục có hiệu lực ở mọi nơi~the local value took priority|giá trị cục bộ được ưu tiên','the override came from the system|cấu hình ghi đè đến từ hệ thống~the lab disabled system settings|kho mẫu tắt cấu hình hệ thống'],'read')
],[
 recorded(Q(base,'','git config user.email','A remembered login|Tài khoản được nhớ','Lio tried to push from a shared Windows computer and got a 403. He wants to understand the recorded lesson log before checking the account in Credential Manager.|Lio thử đẩy từ máy Windows dùng chung và gặp lỗi 403. Bạn ấy muốn hiểu log trong bài trước khi kiểm tra tài khoản ở Credential Manager.',
 'Which account did the server reject?|Máy chủ từ chối tài khoản nào?',
 'lio-old~vale~harbor~mira',
 'The name after denied to is lio-old.|Tên sau denied to là lio-old.~Vale owns the repository in this example.|Vale là chủ kho trong ví dụ.~Harbor is the repository name.|Harbor là tên kho.~The local author setting is separate from login.|Tác giả cục bộ tách biệt với đăng nhập.',
 ['git config user.name vale~it would select the login account|lệnh sẽ chọn tài khoản đăng nhập~vale was the repository owner|vale là chủ kho','git remote -v~it would prove who signed in|lệnh sẽ cho biết ai đăng nhập~the repository name revealed no login|tên kho không cho biết tài khoản đăng nhập'],'read'),lessonLog(/remote: Permission to [^\n]+\nfatal: unable to access [^<]+/))
],[
 M(local,[rules,put('db.properties.example','mode=demo'),'git add .gitignore db.properties.example','git commit -m Template'],lines('git ls-files','git status --ignored -s'),
 'A clean first upload|Lần gửi đầu gọn gàng','Mia opened the group project and saw build outputs and personal settings in Git status. She wants to share a sample configuration while keeping the local files out of the first group commit.|Mia mở dự án nhóm và thấy tệp dựng cùng cấu hình cá nhân trong Git status. Bạn ấy muốn chia sẻ mẫu cấu hình và giữ tệp riêng ngoài commit đầu của nhóm.',
 'Ignore build/, dist/, nbproject/private/ and db.properties in .gitignore. Write mode=demo to db.properties.example. Stage the rule and template. Commit them.|Ghi quy tắc bỏ qua build/, dist/, nbproject/private/ và db.properties vào .gitignore. Ghi mode=demo vào db.properties.example. Chọn quy tắc và mẫu. Commit hai tệp.',
 'The template stays tracked.|Tệp mẫu được theo dõi.~The ignored list shows the private paths.|Danh sách bỏ qua hiện các đường dẫn riêng.',
 ['git add .~Git would recognize private paths|Git sẽ tự biết tệp riêng~without rules the files entered the index|thiếu quy tắc thì tệp vào vùng chờ','git add db.properties~the sample would be shared|tệp mẫu sẽ được chia sẻ~the command targeted the local file|lệnh nhắm tệp riêng'])
],[
 recorded(Q(server,'','git remote -v','The missing invitation|Lời mời chưa nhận','Rin got an invitation to a private project but has not accepted it. She confirmed that the repository URL is correct and that she is using the invited account. She sees the same error as in the recorded lesson log and wants to gain access before trying to clone again.|Rin nhận lời mời vào dự án riêng nhưng chưa chấp nhận. Bạn ấy đã kiểm tra URL của kho và đang dùng đúng tài khoản được mời. Rin gặp lỗi như trong log bài học và muốn có quyền truy cập trước khi thử clone lại.',
 'What should she do first?|Bạn ấy nên làm gì trước?',
 'Accept the invitation on the invited account.|Nhận lời mời bằng tài khoản được mời.~Rename her local branch.|Đổi tên nhánh cục bộ.~Change the author email.|Đổi email tác giả.~Create an empty local repository.|Tạo kho rỗng trên máy.',
 'The invitation grants access once accepted.|Lời mời cấp quyền sau khi được nhận.~Branch names do not affect access.|Tên nhánh không ảnh hưởng quyền.~Author email only labels commits.|Email tác giả chỉ ghi danh tính commit.~An empty repository grants no access.|Kho rỗng không cấp quyền.',
 ['git branch -m main~renaming would grant access|đổi tên sẽ cấp quyền~the invitation was still pending|lời mời vẫn chờ','git config user.email rin@vale.example~the email was the login|email là tài khoản đăng nhập~the change only affected authorship|thay đổi chỉ ảnh hưởng tác giả'],'read'),lessonLog(/remote: Repository not found\./))
],[
 M(lines(server,'mkdir archive',put('archive/api.txt','port=80')),['git clone hub.git harbor','git -C harbor status -sb'],lines(relative('git -C harbor remote -v'),'git -C harbor log -1 --oneline'),
 'The ZIP copy|Bản tải ZIP','Teo extracted a ZIP into archive and saw the source file but no Git history. He wants a separate harbor folder with history and an origin pointing to the local hub.|Teo giải nén ZIP vào archive và thấy mã nguồn nhưng không có lịch sử Git. Bạn ấy muốn thư mục harbor riêng có lịch sử và origin trỏ tới kho chung cục bộ.',
 'Clone hub.git into harbor. Inspect the status inside harbor. Check its remote and last commit.|Clone hub.git vào harbor. Xem trạng thái trong harbor. Kiểm tra kho xa và commit cuối.',
 'Clone transfers history and sets origin.|Clone lấy lịch sử và đặt origin.~The archive directory stays separate.|Thư mục archive vẫn riêng.',
 ['git init archive~history would return|lịch sử sẽ trở lại~the new repository had no commits|kho mới chưa có commit','git log~it would inspect harbor|lệnh sẽ xem harbor~it read the outer repository|lệnh đọc kho bên ngoài']),
 O(server,'git remote -v',['git clone hub.git harbor','cd harbor','git remote get-url origin','git log -1 --oneline'],'git status -sb',
 'A first clone in Git Bash|Bản sao đầu tiên trong Git Bash','Mia opened Git Bash on Windows and found only the local hub. She wants a clone named harbor and wants to read its origin URL before checking the latest commit.|Mia mở Git Bash trên Windows và chỉ thấy kho chung cục bộ. Bạn ấy muốn bản sao tên harbor rồi xem URL của origin trước khi kiểm tra commit mới nhất.','Which sequence opens the clone and checks its origin before reading its history?|Thứ tự nào mở bản sao rồi kiểm tra origin trước khi đọc lịch sử?',
 'Clone creates harbor with a remote named origin.|Clone tạo harbor có kho xa tên origin.~Changing directory makes the next commands inspect the new copy.|Đổi thư mục giúp các lệnh sau xem bản sao mới.',
 ['git log~it would inspect the clone|lệnh sẽ xem bản sao~it read the outer repository|lệnh đọc kho bên ngoài','cd harbor~the folder already existed|thư mục đã có~the clone had not been created|bản sao chưa được tạo'])
],[
 recorded(Q(branchRepo,'','git branch -vv','The first push|Lần đẩy đầu','Mia created nt-34-dang-nhap and tried a plain push. She wants to use the recorded lesson log to set tracking on the first push.|Mia tạo nt-34-dang-nhap rồi thử push không tham số. Bạn ấy muốn dựa vào log bài học để đặt theo dõi ngay lần đẩy đầu.',
 'Which command sends this branch and sets tracking?|Lệnh nào gửi nhánh này và đặt theo dõi?',
 'git push -u origin nt-34-dang-nhap~git push origin nt-34-dang-nhap~git pull origin nt-34-dang-nhap~git push -u origin main',
 'The -u flag sets the upstream on success.|Cờ -u đặt nhánh theo dõi khi thành công.~Plain push with a ref does not request tracking.|Push chỉ nêu nhánh không yêu cầu đặt theo dõi.~Pull downloads changes.|Pull tải thay đổi về.~Main is another branch.|Main là nhánh khác.',
 ['the branch name implied tracking|tên nhánh tự đặt theo dõi~no tracking was requested|lệnh chưa yêu cầu đặt theo dõi','pull would publish the branch|pull sẽ công bố nhánh~the command tried to download it|lệnh thử tải nhánh về'],'read'),lessonLog(/fatal: The current branch nt-34-dang-nhap has no upstream branch\./)),
 O(server,'git branch -vv',[branch('nt-34-dang-nhap'),put('login','Draft'),'git add login','git commit -m "NT-34 login"','git push -u origin nt-34-dang-nhap'],'git branch -vv',
 'A first card on Mac|Thẻ đầu tiên trên Mac','Teo opened Terminal on Mac and saw only main. He wants to start a branch for NT-34 before writing login, then publish the commit with tracking.|Teo mở Terminal trên Mac và chỉ thấy main. Bạn ấy muốn tạo nhánh cho NT-34 trước khi viết login rồi gửi commit kèm theo dõi.','Which sequence creates the branch before editing and sets tracking on the first push?|Thứ tự nào tạo nhánh trước khi sửa và đặt theo dõi ở lần đẩy đầu?',
 'The commit belongs to nt-34-dang-nhap.|Commit nằm trên nt-34-dang-nhap.~The tracking entry names the matching branch on origin.|Mục theo dõi nêu nhánh tương ứng ở origin.',
 ['git commit -m "NT-34 login"~the new file was staged automatically|tệp mới tự được chọn~Git skipped the untracked file|Git bỏ qua tệp chưa theo dõi','git push origin main~the card branch would be published|nhánh thẻ sẽ được gửi~the command targeted main|lệnh nhắm main'])
],[
 M(team(undefined,lines(save('menu','Home','Menu'),a('push origin main'))),[pull,b('status -sb')],lines(bs,'cat b/menu'),
 'A missing menu|Thiếu trình đơn','Teo opened the project in NetBeans and saw no menu after Rin pushed it. His clone b is on clean main and he wants to bring it up to date before refreshing the editor.|Teo mở dự án trong NetBeans và chưa thấy trình đơn Rin vừa đẩy. Bản sao b của Teo đang ở main sạch và bạn ấy muốn cập nhật trước khi làm mới trình soạn thảo.',
 'Pull into b with --ff-only. Check that main is clean. Verify that b/menu contains Home.|Kéo vào b với --ff-only. Kiểm tra main sạch. Xác nhận b/menu chứa Home.',
 'The pull advances b to the shared commit.|Pull đưa b tới commit chung.~The menu now exists on disk.|Trình đơn giờ có trên đĩa.',
 ['git -C b fetch~the file would appear|tệp sẽ xuất hiện~only tracking refs moved|chỉ tham chiếu theo dõi di chuyển','git -C a pull~both clones would update|cả hai bản sao sẽ cập nhật~b stayed behind|b vẫn ở sau']),
 O(day,bs,[b('switch main'),pull,b('switch nt-40-trang-chu'),b('merge --no-edit main')],lines(bs,b('ls-files')),
 'The menu in a draft|Trình đơn trong bản nháp','Teo opened his home page branch in b and saw no menu after Rin pushed it. He wants to update local main first and then bring it into his draft branch.|Teo mở nhánh trang chủ trong b và chưa thấy trình đơn Rin vừa đẩy. Bạn ấy muốn cập nhật main cục bộ trước rồi nhập nó vào nhánh đang làm.','Which sequence leaves Teo on nt-40-trang-chu with both files?|Thứ tự nào để Teo ở nt-40-trang-chu với cả hai tệp?',
 'The pull updates local main with Menu.|Pull cập nhật main cục bộ với Menu.~Merging main into the feature preserves Home.|Nhập main vào nhánh tính năng giữ Home.',
 ['git -C b pull --ff-only~the feature tracked main|nhánh tính năng theo dõi main~the feature had no upstream|nhánh tính năng chưa có nhánh theo dõi','git -C b merge main~main already had Menu|main đã có Menu~local main was still stale|main cục bộ vẫn cũ'])
],[
 M(lines(base,'git branch -m master'),['git branch --show-current','git branch -m main'],'git branch --show-current',
 'A different default name|Tên mặc định khác','Lio tried to switch to main and got an invalid reference error. The local project has one branch called master and no remote, so he wants to rename that branch.|Lio thử chuyển sang main và gặp lỗi tham chiếu không hợp lệ. Dự án cục bộ chỉ có nhánh master và chưa có kho xa nên bạn ấy muốn đổi tên nhánh đó.',
 'Inspect the current branch name. Rename the current branch to main. Confirm the new name.|Xem tên nhánh hiện tại. Đổi tên nhánh hiện tại thành main. Xác nhận tên mới.',
 'Renaming keeps the existing history.|Đổi tên giữ lịch sử hiện có.~The current branch is now main.|Nhánh hiện tại giờ là main.',
 ['git switch main~Git would create it|Git sẽ tạo nhánh~the name was missing|tên đó chưa tồn tại','git switch -c main~master would disappear|master sẽ biến mất~both names remained|cả hai tên vẫn còn'])
],[
 recorded(Q(card,'','git log --oneline -i --grep=nt-21','A linked card|Thẻ được liên kết','Rin searched the recorded lesson log for NT-21. She sees a merge and a regular commit and wants to explain why the merge matches the card key.|Rin tìm NT-21 trong log đã ghi ở bài học. Bạn ấy thấy một commit nhập nhánh và một commit thường nên muốn giải thích vì sao lần nhập cũng khớp mã thẻ.',
 'Where does the merge message contain the key?|Mã thẻ nằm ở đâu trong lời nhắn nhập nhánh?',
 'In the branch name|Trong tên nhánh~In the PR number|Trong số PR~In the hash|Trong mã băm~In the owner name|Trong tên chủ kho',
 'The branch contains nt-21.|Tên nhánh chứa nt-21.~The PR number is 2.|Số PR là 2.~The hash is a1999ac.|Mã băm là a1999ac.~The owner is vale.|Tên chủ kho là vale.',
 ['git log --grep=2~the PR number was the card number|số PR là số thẻ~the PR was numbered 2|PR có số 2','git log --grep=a1999ac~the hash encoded the card|mã băm chứa mã thẻ~the key occurred in the message|mã thẻ nằm trong lời nhắn'],'read'),lessonLog(/a1999ac Merge pull request #2 from [^\n]+\n5f8fa56 [^<]+/))
],[
 M(team(),[save('plan','Demo','Plan'),a('push origin main'),pull],lines(s,bs,history,'cat b/plan'),
 'Day zero on two laptops|Ngày đầu trên hai máy','Rin and Teo have cloned the same bare repository for a rehearsal. Teo sees only the initial README and wants to verify that Rin can send a plan and he can receive it.|Rin và Teo đã clone cùng một kho bare để tập thử. Teo chỉ thấy README ban đầu và muốn kiểm tra Rin gửi được kế hoạch và mình nhận được.',
 'Write Demo to a/plan. Stage plan in a. Commit it as Plan. Push main from a to the local hub. Pull into b with --ff-only. Verify both branches are clean.|Ghi Demo vào a/plan. Chọn plan trong a. Commit với tiêu đề Plan. Đẩy main từ a lên kho chung cục bộ. Kéo vào b với --ff-only. Kiểm tra hai nhánh sạch.',
 'The bare repository records Plan.|Kho bare ghi nhận Plan.~Both clones now share the commit.|Hai bản sao giờ cùng có commit đó.',
 ['git -C a commit -m Plan~Teo would see the commit|Teo sẽ thấy commit~the commit stayed in a|commit vẫn ở a','git -C b fetch~the working copy would update|bản làm việc sẽ cập nhật~the file was still absent|tệp vẫn chưa có'])
]]
