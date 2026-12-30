import {q,m,o,lines,put,add,team,a,b,s,bs,files,save,pull,history,fetch,log,hub,push,head,stage,commit,start,main,diff,show,graph,fromB,fromA,report,merge,inA,branch,feature,receive,undo,verify,fail,safe} from './_tinh-huong.mjs'
const blocked=team(undefined,lines(start('feat/home'),put('a/README','Draft'),fromB('README','Menu','Menu')))
const reject=team(undefined,lines(fromB('menu','Home','Menu'),save('search','Find','Search')))
const stale=lines(reject,fetch)
const wrong=team(undefined,save('search','Find','Search'))
const sent=lines(wrong,push,pull)
const moved=lines(s,a('log --oneline origin/main..HEAD'),start('feat/search'))
const restore=a('branch -f main origin/main')
const publish=a('push -u origin feat/search')
const proof=lines(a('branch -vv'),hub('branch'),b('ls-files'))
const safeWhy='The new branch preserves Search before main moves.|Nhánh mới giữ Search trước khi main di chuyển.~Only the local main pointer moves back.|Chỉ con trỏ main cục bộ lùi lại.'
const kept='git -C a switch main~the work would move to a feature|bài sẽ chuyển sang nhánh tính năng~the commit remained on main|commit vẫn ở main'
const staleError='git -C a push origin main~the hub would combine both changes|kho chung sẽ tự ghép hai thay đổi~the push was rejected|lần đẩy bị từ chối'
const pullError='git -C a pull --ff-only~the branches could fast-forward|hai nhánh có thể tua thẳng~both sides had unique commits|mỗi bên có commit riêng'
const rolled='The revert adds a new commit to shared main.|Revert thêm commit mới trên main chung.~Teo can pull the new history normally.|Teo có thể kéo lịch sử mới như thường.'
export default [[
 q(blocked,lines(s,a('diff'),history),a('branch --show-current'),'The wrong destination|Nhầm nơi nhận',
 'Rin is editing README on feat/home and Teo just pushed Menu to main. She wants to know where a pull of origin main would try to integrate that change.|Rin đang sửa README trên feat/home và Teo vừa đẩy Menu lên main. Bạn ấy muốn biết pull từ origin main sẽ thử nhập thay đổi vào đâu.',
 'Which branch receives the integration attempt?|Nhánh nào nhận thao tác nhập?',
 'feat/home~main~origin/main~Teo’s main|Main của Teo',
 'Pull integrates into the checked-out branch.|Pull nhập vào nhánh đang mở.~Local main stays put.|Main cục bộ đứng yên.~Origin/main tracks the hub.|Origin/main theo dõi kho chung.~The pull does not edit b.|Pull không sửa b.',
 'the remote branch named the destination|tên nhánh xa chỉ đích~the current branch was the destination|nhánh hiện tại mới là đích','a tracking ref was a working branch|tham chiếu theo dõi là nhánh làm việc~Git tried to integrate into feat/home|Git thử nhập vào feat/home','predict'),
 q(reject,fail(push),history,'A rejected push|Lần đẩy bị từ chối',
 'Rin tried to send Search and saw a rejection after Teo pushed Menu. She wants to inspect the shared changes without touching her files.|Rin thử gửi Search và thấy bị từ chối sau khi Teo đẩy Menu. Bạn ấy muốn xem thay đổi chung mà chưa động vào tệp.',
 'Which command downloads the new refs without integrating them?|Lệnh nào tải tham chiếu mới mà chưa nhập?',
 inA('fetch origin~pull origin main~push origin main~merge origin/main'),
 'Fetch refreshes origin/main only.|Fetch cập nhật origin/main mà chưa nhập.~Pull also tries integration.|Pull còn thử nhập.~A retry still lacks Menu.|Thử đẩy lại vẫn thiếu Menu.~Merging a stale ref misses the new commit.|Nhập tham chiếu cũ sẽ bỏ sót commit mới.',
 'pull was read-only for the checkout|pull chỉ đọc bản mở~it tried to integrate Menu|lệnh thử nhập Menu','a retry would include Menu|thử lại sẽ có Menu~the history still diverged|lịch sử vẫn phân kỳ'),
 q(stale,lines(s,log),a('log --oneline origin/main..HEAD'),'The missing local commit|Commit riêng chưa lên kho',
 'Teo sees Menu on the hub but cannot find Rin’s Search. Rin fetched and wants to list only the commits she still needs to publish.|Teo thấy Menu trên kho chung nhưng không tìm thấy Search của Rin. Rin đã fetch và muốn liệt kê riêng commit chưa gửi.',
 'Which range lists the local-only commits?|Khoảng nào liệt kê commit chỉ có trên máy?',
 'origin/main..HEAD~HEAD..origin/main~HEAD...origin/main~HEAD^..origin/main',
 'The right side includes Search.|Phía phải chứa Search.~The reverse range includes Menu.|Khoảng ngược chứa Menu.~Three dots include both sides.|Ba dấu chấm lấy cả hai phía.~The last range ends at the remote tip.|Khoảng cuối kết thúc ở đầu nhánh xa.',
 'the range started with the desired commits|khoảng bắt đầu bằng commit cần tìm~the right side supplied Menu|phía phải đưa ra Menu','three dots filtered local work|ba dấu chấm lọc việc riêng~both unique commits appeared|cả hai commit riêng đều hiện','read'),
 m(blocked,[a('stash push -m Draft -- README'),main,receive,a('switch feat/home'),a('stash show -p')],lines(s,a('stash list'),show('README'),a('show main:README')),
 'An unfinished draft|Bản nháp chưa xong','Rin tried to pull while editing README and Git blocked the update. She wants to keep the draft in a stash, update main from Teo and return to feat/home without applying the draft yet.|Rin thử pull khi đang sửa README và Git chặn cập nhật. Bạn ấy muốn cất bản nháp, cập nhật main từ Teo rồi về feat/home mà chưa lấy bản nháp ra.',
 'Stash README in a with message Draft. Switch to main in a. Pull with --ff-only. Return to feat/home. Inspect the saved patch.|Cất README ở a với lời nhắn Draft. Chuyển sang main ở a. Kéo với --ff-only. Về feat/home. Xem bản sửa đã cất.',
 'The stash retains Draft.|Stash giữ Draft.~Main contains Menu while the feature remains clean.|Main chứa Menu còn nhánh tính năng sạch.',
 'git -C a pull origin main~it would update local main from the feature|lệnh sẽ cập nhật main từ nhánh tính năng~the attempt targeted the feature|thao tác nhắm nhánh tính năng','git -C a stash pop~the draft would stay saved|bản nháp vẫn được cất~a successful pop removed the stash entry|pop thành công sẽ bỏ mục đã cất'),
 m(reject,[fetch,log,merge('origin/main'),push,pull],lines(report,b('ls-files')),
 'A second push attempt|Lần đẩy thứ hai','Rin saw a rejected push after Teo sent Menu. She wants to inspect both histories, join them locally and let Teo pull the result.|Rin thấy push bị từ chối sau khi Teo gửi Menu. Bạn ấy muốn xem cả hai lịch sử, nhập trên máy rồi để Teo kéo kết quả.',
 'Fetch origin in a. Inspect the graph. Merge origin/main into a’s main. Push main. Pull in b with --ff-only.|Fetch origin ở a. Xem đồ thị. Nhập origin/main vào main của a. Đẩy main. Kéo ở b với --ff-only.',
 'The merge preserves Search and Menu.|Lần nhập giữ Search và Menu.~Both clones now have the same tip.|Cả hai bản sao giờ có cùng đầu nhánh.',staleError,pullError),
 o(reject,fail(push),[fetch,log,merge('origin/main'),push,pull],lines(report,b('ls-files')),
 'An unseen remote tip|Đầu nhánh xa chưa thấy','Rin got a rejected push and her tracking branch is stale. She wants to fetch, inspect the updated graph and combine both commits before sending them to Teo.|Rin bị từ chối khi đẩy và nhánh theo dõi đã cũ. Bạn ấy muốn fetch, xem đồ thị mới rồi ghép cả hai commit trước khi gửi cho Teo.',
 'Which sequence ends with Teo updating b?|Thứ tự nào kết thúc bằng việc Teo cập nhật b?',
 'Fetching first exposes Menu.|Fetch trước giúp thấy Menu.~The merge makes the push a fast-forward.|Lần nhập giúp lần đẩy tua thẳng.',staleError,pullError)
],[
 q(wrong,lines(s,log),history,'A private commit on main|Commit riêng trên main',
 'Rin committed Search on main instead of a feature branch. Teo still sees Start on the hub and Rin wants to make a branch at Search before moving anything.|Rin commit Search trên main thay vì nhánh tính năng. Teo vẫn thấy Start trên kho chung và Rin muốn tạo nhánh tại Search trước khi dời gì khác.',
 'Which command adds a branch at the current commit without switching?|Lệnh nào thêm nhánh ở commit hiện tại mà không chuyển nhánh?',
 inA('branch feat/search~branch feat/search origin/main~switch -c feat/search~tag feat/search'),
 'Branch defaults to the current commit.|Branch mặc định dùng commit hiện tại.~Origin/main points to Start.|Origin/main trỏ tới Start.~Switch changes the current branch.|Switch đổi nhánh đang mở.~Tag creates a different kind of ref.|Tag tạo loại tham chiếu khác.',
 'origin/main held Search|origin/main chứa Search~it still pointed to Start|nó vẫn trỏ tới Start','switch only created a name|switch chỉ tạo tên~it also changed the current branch|lệnh còn đổi nhánh hiện tại'),
 q(sent,lines(s,bs,history),report,'A shared mistake|Lỗi đã chia sẻ',
 'Teo pulled Search before Rin noticed it was on main. Rin wants to undo that single change without rewriting shared history.|Teo kéo Search trước khi Rin phát hiện bài nằm trên main. Rin muốn đảo riêng thay đổi đó mà không viết lại lịch sử chung.',
 'Which command creates the corrective commit in a?|Lệnh nào tạo commit sửa lỗi ở a?',
 inA('revert --no-edit HEAD~restore search~branch feat/search~commit --allow-empty -m Undo'),
 'Revert records the inverse change.|Revert ghi thay đổi ngược.~Restore reads the current index.|Restore đọc vùng chờ hiện tại.~A new branch leaves main unchanged.|Nhánh mới giữ nguyên main.~An empty commit changes no files.|Commit rỗng không đổi tệp.',
 'restore would undo the commit|restore sẽ đảo commit~it restored the current version|lệnh trả bản hiện tại','branch creation would remove Search|tạo nhánh sẽ gỡ Search~main still contained it|main vẫn chứa Search'),
 q(lines(wrong,moved),lines(a('branch -vv'),history),a('branch --points-at HEAD'),'A branch still ahead|Nhánh vẫn đi trước',
 'Rin switched to feat/search after committing on main. She wants to know whether that switch alone fixed local main before Teo pulls.|Rin chuyển sang feat/search sau khi commit trên main. Bạn ấy muốn biết chỉ chuyển nhánh đã sửa main cục bộ chưa trước khi Teo kéo.',
 'Which names currently point at Search?|Tên nào đang trỏ tới Search?',
 'main and feat/search|main và feat/search~Only feat/search|Chỉ feat/search~Only origin/main|Chỉ origin/main~main and origin/main|main và origin/main',
 'Both local branches point to Search.|Cả hai nhánh cục bộ trỏ tới Search.~Switch did not move main.|Switch không dời main.~Origin/main still points to Start.|Origin/main vẫn trỏ tới Start.~No push moved the remote tip.|Chưa có lần đẩy dời đầu nhánh xa.',
 'the switch removed Search from main|chuyển nhánh gỡ Search khỏi main~both names shared the same tip|hai tên có cùng đầu nhánh','the tracking branch moved with main|nhánh theo dõi di chuyển cùng main~the hub still had Start|kho chung vẫn có Start','read'),
 m(wrong,[moved,restore,publish,b('fetch origin')],proof,
 'Move an unpublished search|Dời bài tìm kiếm chưa gửi','Rin saw main ahead by one after committing Search. Teo has not received the commit and Rin wants to preserve it on feat/search before aligning local main with the hub.|Rin thấy main đi trước một commit sau khi làm Search. Teo chưa nhận commit nên Rin muốn giữ nó ở feat/search trước khi đưa main cục bộ về khớp kho chung.',
 'Inspect status in a. Check commits ahead of origin/main. Create and switch to feat/search at Search. Move local main to origin/main with git branch -f. Publish feat/search with tracking. Fetch in b.|Xem trạng thái ở a. Kiểm tra commit đi trước origin/main. Tạo và chuyển sang feat/search tại Search. Dời main cục bộ về origin/main bằng git branch -f. Gửi feat/search kèm theo dõi. Fetch ở b.',safeWhy,kept,staleError),
 m(sent,[branch('saved'),undo,push,pull],lines(history,b('ls-files'),a('show saved:search')),
 'A correction for everyone|Bản sửa cho cả nhóm','Teo already pulled the accidental Search commit and his main now contains search. Rin wants a local reference to the work and a correction that both teammates can pull.|Teo đã kéo commit Search nhầm và main của bạn ấy có search. Rin muốn giữ tham chiếu cục bộ đến bài làm và tạo bản sửa cả nhóm kéo được.',
 'Create saved at the current commit in a. Revert HEAD in a without editing the message. Push main. Pull in b with --ff-only.|Tạo saved ở commit hiện tại trong a. Revert HEAD ở a và giữ lời nhắn mặc định. Đẩy main. Kéo ở b với --ff-only.',rolled,
 'git -C a branch saved~it would undo Search|lệnh sẽ đảo Search~it only kept a reference|lệnh chỉ giữ tham chiếu','git -C a restore search~the file would disappear|tệp sẽ biến mất~the tracked copy remained|bản được theo dõi vẫn còn'),
 o(wrong,lines(s,history),[a('log --oneline origin/main..HEAD'),start('feat/search'),restore,publish,b('fetch origin')],proof,
 'A safe local move|Dời nhánh cục bộ an toàn','Rin noticed Search on main before anyone pulled it. She wants to inspect the unpublished commit, save it on a feature branch, align main and then let Teo fetch the feature.|Rin thấy Search trên main trước khi ai kéo về. Bạn ấy muốn xem commit chưa gửi, giữ nó trên nhánh tính năng, đưa main về khớp kho chung rồi để Teo tải nhánh tính năng.',
 'Which sequence keeps the work before moving local main?|Thứ tự nào giữ bài trước khi dời main cục bộ?',safeWhy,kept,staleError)
]]
