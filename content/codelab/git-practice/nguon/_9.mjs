import {R,P,C,O,M,lines,base,add,edit,put,commit,branch,main,graph,log,status,files,title,tag} from './_ca.mjs'
const head='cat .git/HEAD'
const inspect=lines(head,'git rev-parse HEAD','git ls-files --stage')
const pack='git gc --quiet'
const stats='git count-objects -v | grep -E "^(count|in-pack|packs):"'
const pinned=lines(base,tag)
const renamed=lines(base,'git mv api.txt config','git commit -qm "Rename config"')
const objects=lines('git cat-file -t HEAD','git cat-file -t HEAD^{tree}','git cat-file -t HEAD:api.txt','git cat-file -t v1.0.0')
const audit=lines('git fsck --full','git log -1 --format="%h %s"',stats)
const two=lines(base,edit('api.txt','port=81','Update port'))
const a=[
R(base,inspect,'git symbolic-ref HEAD','A symbolic reference|Tham chiếu ký hiệu~The team opened a fresh main.|Nhóm vừa mở main mới.~What does HEAD name directly?|HEAD trực tiếp chỉ gì?~Read the ref line.|Đọc dòng ref.~Compare it with the hash.|So với mã.',
'refs/heads/main~api.txt~The index|Vùng chờ~A tree ID|Mã cây','HEAD names main through a symbolic reference.|HEAD chỉ main qua tham chiếu ký hiệu.~api.txt is a tracked path.|api.txt là đường dẫn đã theo dõi.~The index stores staged entries.|Vùng chờ lưu mục đã chọn.~The tree belongs to the commit.|Cây thuộc commit.',
'You treated HEAD as a file path and read the wrong object.|Bạn coi HEAD là đường dẫn tệp nên đọc sai đối tượng.~You confused the index hash with the branch tip.|Bạn nhầm mã vùng chờ với đầu nhánh.'),
P(base,'git switch --detach HEAD',head,'A direct reference|Tham chiếu trực tiếp~HEAD starts on main with one commit.|HEAD bắt đầu ở main có một commit.~What does .git/HEAD contain next?|.git/HEAD chứa gì sau đó?~Check the switch mode.|Kiểm chế độ chuyển.~Distinguish a name and an ID.|Phân biệt tên và mã.',
'Commit hash|Mã commit~Branch name|Tên nhánh~Blob hash|Mã blob~Empty file|Tệp trống','Detached HEAD points directly to the commit.|HEAD tách rời chỉ thẳng commit.~The branch name stays in refs.|Tên nhánh vẫn trong refs.~A blob represents file content.|Blob biểu diễn nội dung tệp.~HEAD still has a target.|HEAD vẫn có đích.',
'You expected a branch name and missed detachment.|Bạn chờ tên nhánh nên bỏ sót trạng thái tách rời.~You mistook the file ID for a commit.|Bạn nhầm mã tệp với commit.'),
O(base,graph,[head,'git switch --detach HEAD','git rev-parse HEAD','git switch main'],inspect,
'Trace a checkout|Lần theo bản mở~The team needs to compare symbolic and direct references.|Nhóm cần so tham chiếu ký hiệu và trực tiếp.~Read HEAD on main, detach, print the commit hash and return.|Đọc HEAD trên main, tách, in mã commit rồi quay về.~Read the name first.|Đọc tên trước.~Return last.|Về cuối.',
'The switch changes how HEAD points. Both states identify the same snapshot.|Lần chuyển đổi cách HEAD trỏ. Hai trạng thái chỉ cùng bản chụp.',
'You returned early and missed the detached state.|Bạn về sớm nên bỏ sót trạng thái tách.~You used the indirect name as a hash.|Bạn dùng tên gián tiếp như mã.'),
M(base,[head,'git rev-parse --git-dir','git ls-files --stage','git show :api.txt'],inspect,
'Inspect the index|Xem vùng chờ~A teammate wants the staged object behind api.txt.|Đồng đội cần đối tượng đã chọn của api.txt.~Locate the Git directory. Inspect HEAD and the index entry. Compare the staged bytes with the committed file.|Tìm thư mục Git. Xem HEAD và mục vùng chờ. So dữ liệu đã chọn với tệp đã commit.',
'The index records the blob ID, mode and path. HEAD points to the branch.|Vùng chờ ghi mã blob, chế độ và đường dẫn. HEAD trỏ tới nhánh.',
'You read the binary index as text and got unreadable data.|Bạn đọc vùng chờ nhị phân như văn bản nên dữ liệu khó đọc.~You used the commit hash as the blob ID.|Bạn dùng mã commit làm mã blob.'),
M(base,['git pack-refs --all','git show-ref --heads'],lines('git show-ref --heads',head),
'Packed references|Tham chiếu đã gói~The loose main file may disappear after packing.|Tệp main rời có thể biến mất sau khi gói.~Pack the references. Verify that main is still resolvable without reading a loose file.|Gói tham chiếu. Xác minh vẫn tra được main mà không đọc tệp rời.',
'The ref remains accessible through show-ref. HEAD continues to name main.|Tham chiếu vẫn truy cập được qua show-ref. HEAD tiếp tục chỉ main.',
'You depended on a loose file and reported a missing branch.|Bạn phụ thuộc tệp rời nên báo thiếu nhánh.~You edited the reference file and risked breaking the checkout.|Bạn sửa tệp tham chiếu nên có thể làm hỏng bản mở.')]
const b=[
R(pinned,objects,'git cat-file -t v1.0.0^{}','A tag and its target|Thẻ và đích~An annotated release points at the current commit.|Thẻ phát hành chú thích trỏ commit hiện tại.~Which object holds the file bytes?|Đối tượng nào giữ dữ liệu tệp?~Inspect the third command.|Xem lệnh thứ ba.~Separate name and bytes.|Tách tên với dữ liệu.',
'blob~tree~tag~commit','A blob holds file content.|Blob giữ nội dung tệp.~The tree maps names.|Cây ánh xạ tên.~A tag points to another object.|Thẻ trỏ đối tượng khác.~A commit records a tree and metadata.|Commit ghi cây và siêu dữ liệu.',
'You read a tree as file content and got directory entries.|Bạn đọc cây như nội dung nên nhận mục thư mục.~You treated the tag as a file and missed its target.|Bạn coi thẻ là tệp nên bỏ qua đích.'),
P(renamed,lines('git rev-parse HEAD^:api.txt','git rev-parse HEAD:config'),lines('git ls-tree HEAD^','git ls-tree HEAD'),
'A pure rename|Chỉ đổi tên~The file was renamed without an edit.|Tệp đổi tên mà không sửa nội dung.~How do the two IDs compare?|Hai mã so với nhau thế nào?~Check the bytes.|Kiểm dữ liệu.~Locate the names.|Tìm nơi lưu tên.',
'Equal blob IDs|Mã blob giống nhau~Different blob IDs|Mã blob khác nhau~Two tree IDs|Hai mã cây~Two commit IDs|Hai mã commit',
'Identical bytes reuse one blob.|Dữ liệu giống nhau dùng chung blob.~Changing the name changes the tree.|Đổi tên làm đổi cây.~The path selects a file.|Đường dẫn chọn tệp.~The revision alone would select a commit.|Chỉ bản sửa mới chọn commit.',
'You included the name in the blob and predicted different IDs.|Bạn tính tên vào blob nên đoán mã khác.~You selected HEAD instead of HEAD:config and got a commit.|Bạn chọn HEAD thay vì HEAD:config nên nhận commit.'),
O(base,log,[put('api.txt','port=81'),'git add api.txt','git write-tree',commit('Update port')],lines('git rev-parse HEAD^{tree}',title),
'The staged tree|Cây từ vùng chờ~The port must become 81.|Cổng cần đổi thành 81.~Edit, stage, print the tree ID and commit in order.|Sửa, chọn, in mã cây rồi commit theo thứ tự.~Prepare the index.|Chuẩn bị vùng chờ.~Inspect before committing.|Xem trước commit.',
'Write-tree reads the prepared index. The resulting commit references that tree.|Write-tree đọc vùng chờ đã chuẩn bị. Commit kết quả tham chiếu cây đó.',
'You wrote the tree before staging and captured 80.|Bạn ghi cây trước add nên chụp 80.~You committed too early and skipped the preview.|Bạn commit sớm nên bỏ qua xem trước.'),
M(pinned,[objects,'git cat-file -p v1.0.0'],lines(objects,'git cat-file -p HEAD^{tree}'),
'Identify four objects|Nhận diện bốn đối tượng~The release has one configuration file.|Bản phát hành có một tệp cấu hình.~Print the types of HEAD, its tree, api.txt and v1.0.0 in order. Inspect the tag target and the tree listing.|In kiểu HEAD, cây, api.txt và v1.0.0 theo thứ tự. Xem đích thẻ và danh sách cây.',
'The tag names the commit. The tree maps api.txt to its blob.|Thẻ chỉ commit. Cây ánh xạ api.txt tới blob.',
'You dereferenced the tag before checking its type and got commit.|Bạn đi tới đích thẻ trước kiểm kiểu nên nhận commit.~You read HEAD alone and missed the file object.|Bạn chỉ đọc HEAD nên thiếu đối tượng tệp.'),
M(renamed,['git ls-tree HEAD^','git ls-tree HEAD','git diff --name-status HEAD^ HEAD'],lines('git rev-parse HEAD^:api.txt','git rev-parse HEAD:config','git diff --name-status HEAD^ HEAD'),
'Verify a rename|Xác minh đổi tên~A reviewer suspects an edit during the rename.|Người duyệt nghi có sửa khi đổi tên.~Compare both trees. Confirm the blob IDs match and obtain the rename score.|So hai cây. Xác nhận mã blob khớp và lấy điểm đổi tên.',
'The paths differ but the blob IDs match. The rename score confirms complete similarity.|Đường dẫn khác nhưng mã blob khớp. Điểm đổi tên xác nhận giống hoàn toàn.',
'You compared commit IDs and inferred a content edit.|Bạn so mã commit nên suy ra có sửa nội dung.~You inspected only the new path and missed the old ID.|Bạn chỉ xem đường dẫn mới nên thiếu mã cũ.')]
const c=[
R(two,stats,'git rev-list --objects --all','Loose objects|Đối tượng rời~The small repository has two commits and no tags.|Kho nhỏ có hai commit và không có thẻ.~What does count measure?|count đo gì?~Read count-objects.|Đọc count-objects.~Compare with the commit count.|So số commit.',
'Loose objects|Đối tượng rời~Commits|Commit~Branches|Nhánh~Packed files|Tệp gói','Count reports loose objects.|Count báo đối tượng rời.~Each commit also references a tree and blob.|Mỗi commit còn chỉ cây và blob.~Branch count is separate.|Số nhánh riêng.~Packs has its own field.|Packs có trường riêng.',
'You counted objects as commits and overstated the history.|Bạn tính đối tượng như commit nên báo dư lịch sử.~You read count as pack count and missed loose storage.|Bạn đọc count như số gói nên bỏ sót kho rời.'),
P(two,pack,stats,'After maintenance|Sau bảo trì~Six loose objects are reachable in this fresh repository.|Sáu đối tượng rời truy cập được trong kho mới.~Which result should you expect here?|Bạn chờ kết quả nào ở đây?~Preserve reachable objects.|Giữ đối tượng truy cập được.~Read the in-pack field.|Đọc trường in-pack.',
'0 loose, 6 packed|0 rời, 6 đã gói~6 loose, 0 packed|6 rời, 0 đã gói~0 loose, 0 packed|0 rời, 0 đã gói~6 loose, 6 packed|6 rời, 6 đã gói',
'The two snapshots remain reachable in packed form.|Hai bản chụp vẫn truy cập được ở dạng gói.~The original loose copies are removed.|Các bản rời gốc được dọn.~Reachable objects survive.|Đối tượng còn truy cập được vẫn tồn tại.~Git avoids keeping redundant loose copies here.|Git tránh giữ bản rời dư ở đây.',
'You treated packing as deletion and predicted missing history.|Bạn coi gói là xoá nên đoán mất lịch sử.~You counted each object twice and overstated storage.|Bạn đếm mỗi đối tượng hai lần nên báo dư dung lượng.'),
O(two,log,[stats,'git branch snapshot',pack,'git fsck --full'],audit,
'Inspect maintenance|Kiểm bảo trì~A local team needs a before-and-after record.|Nhóm cần ghi nhận trước và sau bảo trì.~Count loose objects, save snapshot, pack and run the health check.|Đếm đối tượng rời, lưu snapshot, gói rồi kiểm sức khoẻ.~Save the tip first.|Giữ đầu trước.~Check integrity last.|Kiểm toàn vẹn cuối.',
'The backup preserves a reference. The health check runs after packing.|Nhánh dự phòng giữ tham chiếu. Phép kiểm sức khoẻ chạy sau gói.',
'You counted after packing and lost the baseline.|Bạn đếm sau gói nên mất mốc gốc.~You checked integrity before maintenance and missed the final state.|Bạn kiểm trước bảo trì nên thiếu trạng thái cuối.'),
M(two,[stats,'git branch snapshot',pack,'git fsck --full'],lines(audit,'git show HEAD^:api.txt'),
'Prove the old version survived|Chứng minh bản cũ còn nguyên~The team wants to compact a small repository.|Nhóm muốn gói kho nhỏ.~Inspect object counts and save snapshot. Run standard garbage collection. Check integrity and read the parent file.|Xem số đối tượng và lưu snapshot. Chạy dọn rác chuẩn. Kiểm toàn vẹn rồi đọc tệp ở cha.',
'Packing changes storage. The parent still yields port 80.|Gói đổi nơi lưu. Cha vẫn trả cổng 80.',
'You checked only the tip and missed the older snapshot.|Bạn chỉ kiểm đầu nên bỏ sót bản cũ.~You equated fewer loose objects with lost commits.|Bạn coi ít đối tượng rời là mất commit.'),
M(two,[pack,'git verify-pack -v .git/objects/pack/*.idx | grep -E " (commit|tree|blob) "'],lines(stats,'git verify-pack -v .git/objects/pack/*.idx | grep -E " (commit|tree|blob) " | cut -d" " -f2 | sort | uniq -c'),
'Inspect a pack index|Xem chỉ mục gói~Two versions of the port are reachable.|Hai bản cổng vẫn truy cập được.~Pack the repository. Use verify-pack on the index to count each object type.|Gói kho. Dùng verify-pack trên chỉ mục để đếm từng kiểu đối tượng.',
'The index lists two blobs, two trees and two commits. No tag was created.|Chỉ mục có hai blob, hai cây và hai commit. Chưa tạo thẻ.',
'You passed the pack data instead of the index and missed the expected listing.|Bạn đưa dữ liệu gói thay vì chỉ mục nên thiếu danh sách cần xem.~You counted summary rows and overstated object totals.|Bạn đếm dòng tổng kết nên báo dư số đối tượng.')]
c.splice(2,0,C(lines(two,pack),stats,lines('git show HEAD^:api.txt',log),
'An apparently empty object store|Kho đối tượng tưởng trống~After maintenance count is zero and the old setting is needed.|Sau bảo trì count bằng không và cần cấu hình cũ.~Which lookup reads the older version?|Phép tra nào đọc bản cũ?~Check in-pack.|Kiểm in-pack.~Select the parent.|Chọn cha.',
'git show HEAD^:api.txt~git show HEAD:api.txt~git status -sb~git ls-files',
'The parent still holds port 80.|Cha vẫn giữ cổng 80.~HEAD contains 81.|HEAD chứa 81.~Status reports working state.|Status báo trạng thái đang làm.~Ls-files lists paths.|Ls-files liệt kê đường dẫn.',
'You interpreted count zero as data loss and missed the pack.|Bạn hiểu count bằng không là mất dữ liệu nên bỏ qua gói.~You inspected HEAD and read the new value.|Bạn xem HEAD nên đọc giá trị mới.'))
export default [a,b,c]
