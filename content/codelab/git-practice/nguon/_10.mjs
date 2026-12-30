import {R,P,C,M,O,lines,base,add,edit,put,branch,main,commit,graph,log,status,files,localOnly} from './_ca.mjs'
const wt='git worktree add -q -b patch room'
const room=lines(base,wt)
const view=lines('git worktree list --porcelain | grep "^branch "','git branch --show-current','git -C room branch --show-current')
const work=lines(room,put('api.txt','port=82'),'git add api.txt')
const other='git -C room commit -qam "Fix port"'
const lib=lines(base,localOnly,'git init -q -b main lib','git -C lib config user.name "Rin Mav"','git -C lib config user.email rin@mav.example',put('lib/guide','hello'),'git -C lib add guide','git -C lib commit -qm "Add guide"')
const sub='git -c protocol.file.allow=always submodule add -q ./lib vendor'
const pin='git ls-files --stage vendor'
const linked=lines(lib,sub,commit('Pin guide'))
const clone=lines(linked,'git clone -q . reader')
const fill='git -C reader -c protocol.file.allow=always submodule update --init -q'
const mono=lines('mkdir api ui',add('api/port','80','API'),add('ui/label','ok','UI'))
const sparse='git sparse-checkout set api'
const viewMono=lines('git ls-files','git sparse-checkout list','test ! -e ui/label','git show HEAD:ui/label')
const attrs=put('.gitattributes','*.psd filter=lfs diff=lfs merge=lfs -text')
const asset=lines('dd if=/dev/zero of=logo.psd bs=1024 count=1024 2>/dev/null',attrs)
const pointer='if git lfs version >/dev/null 2>&1; then git lfs pointer --file=logo.psd > pointer; else printf "version https://git-lfs.github.com/spec/v1\\noid sha256:%s\\nsize %s\\n" "$(shasum -a 256 logo.psd | cut -d" " -f1)" "$(wc -c < logo.psd | tr -d " ")" > pointer; fi'
const lfsCheck=lines('git check-attr filter -- logo.psd','wc -c < logo.psd','git cat-file -s HEAD:logo.psd','git show HEAD:logo.psd')
const a=[
R(work,lines('git diff --cached --name-only','git -C room status -sb',view),'git -C room show :api.txt',
'Two indexes|Hai vùng chờ~Main has staged a port edit. Room is the second checkout.|main đã chọn lần sửa cổng. room là bản mở thứ hai.~What does room have staged?|room đã chọn gì?~Read the room status.|Đọc trạng thái room.~Compare its index.|So vùng chờ của nó.',
'Nothing|Không gì~Port 82|Cổng 82~Both copies|Cả hai bản~A new branch commit|Commit nhánh mới',
'Room has its own clean index.|room có vùng chờ riêng sạch.~82 is staged on main.|82 được chọn trên main.~The two copies are independent.|Hai bản độc lập.~Creating a checkout adds no commit.|Tạo bản mở không thêm commit.',
'You assumed shared staging and expected 82 in room.|Bạn tưởng dùng chung vùng chờ nên chờ 82 trong room.~You treated the new branch as a commit and misread the graph.|Bạn coi nhánh mới là commit nên đọc sai đồ thị.'),
C(room,lines(view,"git worktree add third main 2>&1 | sed 's/ at .*$/ at [lab]/'"),view,
'The second checkout is refused|Bản mở thứ hai bị từ chối~Main is still open in the original directory.|main vẫn mở ở thư mục đầu.~How can you create a third editable checkout safely?|Làm sao tạo bản mở thứ ba để sửa an toàn?~Check active branches.|Kiểm nhánh đang mở.~Use a fresh name.|Dùng tên mới.',
'Create a new branch|Tạo nhánh mới~Reuse main|Dùng lại main~Reuse patch|Dùng lại patch~Remove the index|Gỡ vùng chờ',
'An unused branch avoids duplicate checkout.|Nhánh chưa dùng tránh mở trùng.~Main is occupied.|main đang dùng.~Patch is already in room.|patch đã ở room.~Deleting an index would not free a branch.|Gỡ vùng chờ không giải phóng nhánh.',
'You reused main and Git refused the checkout.|Bạn dùng lại main nên Git từ chối.~You removed local metadata and risked losing staged work.|Bạn gỡ siêu dữ liệu cục bộ nên có nguy cơ mất việc đã chọn.'),
O(base,log,[wt,put('room/api.txt','port=81'),other,'git show patch:api.txt'],graph,
'A parallel fix|Bản sửa song song~A fix must stay away from main.|Bản sửa cần tách khỏi main.~Create room, edit its port, commit from room and inspect patch.|Tạo room, sửa cổng ở đó, commit từ room rồi xem patch.~Use git -C.|Dùng git -C.~Read the named branch.|Đọc nhánh theo tên.',
'Only patch advances. The other checkout can already read its commit.|Chỉ patch tiến. Bản mở kia đã đọc được commit đó.',
'You edited in the root and left room clean.|Bạn sửa ở gốc nên room vẫn sạch.~You inspected patch before committing and saw 80.|Bạn xem patch trước commit nên thấy 80.'),
M(base,[wt,put('room/api.txt','port=81'),other],lines(view,'git show patch:api.txt','git show main:api.txt'),
'Keep main untouched|Giữ main nguyên vẹn~A teammate needs a patch while main stays at 80.|Đồng đội cần bản vá khi main vẫn ở 80.~Create room on patch. Commit port 81 there as Fix port. Compare the two branches.|Tạo room trên patch. Commit cổng 81 ở đó với tên Fix port. So hai nhánh.',
'Room owns the new commit. Both branch IDs are visible from the root.|room có commit mới. Cả hai mã nhánh thấy được từ gốc.',
'You staged api.txt in main and changed the wrong index.|Bạn add api.txt trên main nên đổi sai vùng chờ.~You switched main instead of opening room and lost parallel access.|Bạn chuyển main thay vì mở room nên mất khả năng làm song song.'),
M(room,['git -C room status -sb','git worktree remove room'],lines('git worktree list --porcelain | grep "^branch "','git branch --list patch'),
'Retire a checkout|Dọn bản mở~Room is clean and patch is still needed.|room sạch và vẫn cần patch.~Inspect room. Remove only the checkout. Verify patch remains.|Kiểm room. Chỉ gỡ bản mở. Xác minh patch còn.',
'Worktree removal releases the directory. The branch still exists.|Gỡ worktree giải phóng thư mục. Nhánh vẫn còn.',
'You deleted the directory directly and left stale metadata.|Bạn xoá thẳng thư mục nên còn siêu dữ liệu cũ.~You deleted patch and lost its name.|Bạn xoá patch nên mất tên nhánh.')]
const b=[
R(linked,pin,'git ls-tree HEAD vendor',
'A library pin|Mốc thư viện~The parent tracks vendor as a submodule.|Kho cha theo dõi vendor dưới dạng submodule.~What does mode 160000 store?|Chế độ 160000 lưu gì?~Inspect the mode.|Xem chế độ.~Compare the object type.|So kiểu đối tượng.',
'A commit ID|Mã commit~A file blob|Blob tệp~A directory tree|Cây thư mục~An archive|Tệp nén',
'The gitlink pins a library commit.|Gitlink ghim một commit thư viện.~A regular file uses a blob.|Tệp thường dùng blob.~A subtree has ordinary directory entries.|Cây con có mục thư mục thường.~The library bytes are separate.|Dữ liệu thư viện nằm riêng.',
'You counted vendor as a regular directory and missed its pin.|Bạn coi vendor là thư mục thường nên thiếu mốc ghim.~You expected the parent to contain library files.|Bạn tưởng kho cha chứa các tệp thư viện.'),
C(clone,'git -C reader submodule status',lines(fill,'cat reader/vendor/guide'),
'Empty vendor|vendor trống~A plain clone shows a leading minus before the library ID.|Bản clone thường hiện dấu trừ trước mã thư viện.~Which operation fills the pinned version?|Thao tác nào lấy đúng bản đã ghim?~Read the prefix.|Đọc tiền tố.~Initialize the submodule.|Khởi tạo kho con.',
'git submodule update --init~git fetch --recurse-submodules~git add --all vendor~git pull --ff-only origin main',
'Update initializes the missing checkout at the pin.|Update khởi tạo bản thiếu theo mốc ghim.~Fetch does not initialize an empty submodule.|Fetch không khởi tạo kho con trống.~Add stages a path.|Add chọn đường dẫn.~Pull integrates parent history.|Pull nhập lịch sử cha.',
'You fetched the parent and vendor stayed empty.|Bạn fetch kho cha nên vendor vẫn trống.~You staged vendor instead of initializing it.|Bạn add vendor thay vì khởi tạo.'),
O(lib,log,[sub,pin,commit('Pin guide'),'git ls-tree HEAD vendor'],lines(files,pin),
'Record the library|Ghi thư viện~The library is local and contains guide.|Thư viện cục bộ chứa guide.~Add vendor, inspect the staged pin, commit and verify the tree.|Thêm vendor, kiểm mốc đã chọn, commit rồi xem cây.~Use the local file protocol.|Dùng giao thức tệp cục bộ.~Inspect before committing.|Xem trước commit.',
'Submodule add stages a gitlink and .gitmodules. The commit records both.|Submodule add chọn gitlink và .gitmodules. Commit ghi cả hai.',
'You inspected before adding and saw no pin.|Bạn kiểm trước add nên không thấy mốc.~You omitted the commit and left the dependency unpublished.|Bạn bỏ commit nên phụ thuộc chưa được ghi.'),
M(clone,['git -C reader submodule status',fill],lines('git -C reader submodule status','cat reader/vendor/guide','git -C reader ls-files --stage vendor'),
'Initialize a local clone|Khởi tạo bản sao cục bộ~The reader clone lacks library content.|Bản reader thiếu nội dung thư viện.~Inspect reader. Initialize its submodule at the recorded commit using the local file transport. Verify guide.|Xem reader. Khởi tạo kho con tại commit đã ghi bằng giao thức tệp cục bộ. Xác minh guide.',
'The checkout matches the stored ID. The guide contains hello.|Bản mở khớp mã đã lưu. guide chứa hello.',
'You updated the parent instead and left the library empty.|Bạn cập nhật kho cha nên thư viện vẫn trống.~You chose the latest library tip and risked a version mismatch.|Bạn chọn đầu mới nhất nên có thể lệch phiên bản.'),
M(linked,[put('lib/guide','revised'),'git -C lib commit -qam "Revise guide"','git -C vendor fetch -q origin','git -C vendor switch -q --detach origin/main','git add vendor',commit('Update pin')],lines(pin,'git diff --submodule=short HEAD^ HEAD','cat vendor/guide'),
'Advance a pin|Dời mốc ghim~A new revision of the local library is ready.|Bản mới của thư viện cục bộ đã sẵn sàng.~Change lib/guide to revised and commit in lib. Fetch and select that revision in vendor. Commit the new pin as Update pin.|Đổi lib/guide thành revised rồi commit ở lib. Fetch và chọn bản ấy trong vendor. Commit mốc mới với tên Update pin.',
'Vendor moves first. The parent records the new gitlink after staging.|vendor tiến trước. Kho cha ghi gitlink mới sau add.',
'You updated vendor alone and kept the old pin in the parent.|Bạn chỉ cập nhật vendor nên kho cha giữ mốc cũ.~You edited the library without committing and fetch missed the change.|Bạn sửa thư viện chưa commit nên fetch bỏ sót thay đổi.')]
const c=[
R(lines(mono,sparse),viewMono,'git ls-files -t',
'An absent package|Gói vắng mặt~The sparse checkout includes only api.|Bản mở thưa chỉ gồm api.~Why can Git still read ui/label?|Vì sao Git vẫn đọc được ui/label?~Compare disk and history.|So đĩa và lịch sử.~Read the tracked list.|Đọc danh sách theo dõi.',
'History retains it.|Lịch sử giữ tệp.~A new clone appeared.|Có bản sao mới.~It is untracked.|Tệp chưa theo dõi.~The file was deleted.|Tệp đã bị xoá.',
'Sparse checkout limits the working copy.|Bản mở thưa giới hạn bản làm việc.~No second clone is involved.|Không có bản sao thứ hai.~The path remains tracked.|Đường dẫn vẫn được theo dõi.~The stored snapshot has the file.|Bản chụp đã lưu có tệp.',
'You equated absence on disk with deletion and misreported history.|Bạn coi thiếu trên đĩa là xoá nên báo sai lịch sử.~You looked only on disk and missed the UI package.|Bạn chỉ xem đĩa nên bỏ sót gói UI.'),
C(lines(asset,pointer),'cat pointer',lines('wc -c < pointer','wc -c < logo.psd'),
'A text asset|Tài nguyên dạng chữ~A teammate received a three-line LFS pointer instead of the asset. This local exercise generates a pointer from a zero-filled sample.|Đồng đội nhận con trỏ LFS ba dòng thay vì tài nguyên. Bài cục bộ tạo con trỏ từ mẫu toàn số không.~What does size identify?|size chỉ gì?~Read the final line.|Đọc dòng cuối.~Compare the two file sizes.|So kích thước hai tệp.',
'Original bytes|Số byte bản gốc~Pointer bytes|Số byte con trỏ~Commit count|Số commit~Branch count|Số nhánh',
'The size field describes the original asset.|Trường size mô tả tài nguyên gốc.~The pointer is much smaller.|Con trỏ nhỏ hơn nhiều.~History length is unrelated.|Độ dài lịch sử không liên quan.~Branches are separate refs.|Nhánh là tham chiếu riêng.',
'You counted the pointer as the asset and underestimated its size.|Bạn tính con trỏ như tài nguyên nên báo thiếu kích thước.~You treated the ID as a commit and searched the wrong database.|Bạn coi mã là commit nên tìm sai kho.'),
O(mono,files,[sparse,'git sparse-checkout list','git show HEAD:ui/label','git sparse-checkout disable'],lines('git ls-files','cat ui/label'),
'Restore the full checkout|Mở lại toàn bộ~The API developer wants to inspect UI without loading it initially.|Người sửa API muốn xem UI mà chưa mở ra đĩa.~Select api, list the selection, read UI from history and restore all paths.|Chọn api, liệt kê lựa chọn, đọc UI từ lịch sử rồi mở lại mọi đường dẫn.~Keep UI outside the checkout initially.|Ban đầu để UI ngoài bản mở.~Disable sparsity last.|Tắt chế độ thưa cuối.',
'The historical lookup works before restoring all files. Disabling sparsity brings UI back to disk.|Tra lịch sử được trước khi mở lại mọi tệp. Tắt chế độ thưa đưa UI về đĩa.',
'You read the missing disk path and got an error.|Bạn đọc đường dẫn thiếu trên đĩa nên gặp lỗi.~You disabled sparsity before the lookup and missed the test.|Bạn tắt chế độ thưa trước khi tra nên bỏ phép thử.'),
M(mono,[sparse,'git ls-files -t'],viewMono,
'API-only workspace|Thư mục chỉ có API~The repository has two packages.|Kho có hai gói.~Keep only api on disk. Confirm ui/label remains in history. Record both tracked paths.|Chỉ giữ api trên đĩa. Xác nhận ui/label còn trong lịch sử. Ghi cả hai đường dẫn được theo dõi.',
'Both entries remain tracked. The sparse selection hides ui on disk.|Cả hai mục còn được theo dõi. Lựa chọn thưa ẩn ui trên đĩa.',
'You removed the UI package and changed the project.|Bạn gỡ gói UI nên đổi dự án.~You used only a file listing and missed the index.|Bạn chỉ liệt kê tệp nên thiếu vùng chờ.'),
M(asset,[pointer,'git hash-object -w pointer > .git/pointer-id','git add .gitattributes','git update-index --add --cacheinfo 100644,$(cat .git/pointer-id),logo.psd',commit('Store pointer')],lfsCheck,
'Local pointer demonstration|Minh hoạ con trỏ cục bộ~This lab stores a pointer using Git plumbing. If Git LFS is available, generate it with git lfs pointer. Otherwise use the checksum fallback in the solution. No LFS server is involved.|Bài lưu con trỏ bằng lệnh Git cấp thấp. Nếu có Git LFS, tạo bằng git lfs pointer. Nếu thiếu, dùng cách tính tổng kiểm trong lời giải. Không dùng máy chủ LFS.~Generate the pointer for logo.psd. Stage the attributes and pointer without replacing the original disk file. Commit and compare byte counts.|Tạo con trỏ cho logo.psd. Chọn thuộc tính và con trỏ mà giữ tệp gốc trên đĩa. Commit rồi so số byte.',
'The staged blob is a pointer to the original bytes. The fallback illustrates the format without providing LFS transfer or checkout.|Blob đã chọn là con trỏ tới dữ liệu gốc. Cách dự phòng minh hoạ định dạng, không cung cấp truyền tải hay mở tệp LFS.',
'You staged the original without a filter and stored the full asset.|Bạn add bản gốc khi thiếu bộ lọc nên lưu toàn bộ tài nguyên.~You counted only the pointer and missed the disk size.|Bạn chỉ đếm con trỏ nên thiếu kích thước trên đĩa.')]
c.splice(2,0,C(lines(mono,sparse),lines('git ls-files -t','git sparse-checkout list'),'git show HEAD:ui/label',
'An import fails on disk|Lỗi nhập tệp trên đĩa~The build cannot find ui/label under the sparse selection. The API and UI are both needed.|Build không tìm được ui/label với lựa chọn thưa. Cần cả API và UI.~Which command expands the selection?|Lệnh nào mở rộng lựa chọn?~Read the configured paths.|Đọc đường dẫn đã chọn.~Keep api visible.|Giữ api hiện diện.',
'git sparse-checkout add ui~git sparse-checkout set ui~git fetch origin~git add ui/label',
'Add extends the selection.|Add mở rộng lựa chọn.~Set replaces api here.|Set thay api trong trường hợp này.~Fetch cannot change the selection.|Fetch không đổi lựa chọn.~The path is already tracked.|Đường dẫn đã được theo dõi.',
'You replaced the selection and hid api.|Bạn thay lựa chọn nên ẩn api.~You staged an already tracked path and missed the checkout rule.|Bạn add đường dẫn đã theo dõi nên bỏ sót quy tắc mở tệp.'))
export default [a,b,c]
