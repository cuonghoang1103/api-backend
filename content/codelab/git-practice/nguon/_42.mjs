import {deck} from './_gon.mjs'
import {base,lines,edit,log,short,staged,status,commit,graph} from './_de.mjs'
const r=lines(base,edit('api.txt','port=90','Move port'))
const save=lines(status,log,'git branch saved')
const soft='git reset --soft HEAD^'
const mixed='git reset --mixed HEAD^'
const preview=lines('git show HEAD:api.txt','git show :api.txt','cat api.txt',short)
export default deck(r,'Private main has two commits. Set port recorded 80 and Move port recorded 90. The tree is clean.|main riêng có hai commit. Set port ghi 80 và Move port ghi 90. Thư mục sạch.',
['A staged rollback|Lùi nhánh, giữ vùng chờ',lines(log,staged,short),'Which command moves HEAD back while keeping the patch ready to commit?|Lệnh nào lùi HEAD mà giữ bản vá sẵn sàng commit?',
 [soft,mixed,'git restore --staged api.txt','git revert HEAD'],lines(save,soft,preview),
 'Soft reset moves only the branch. The index still has 90, so Git reports a staged modification against 80.|Reset soft chỉ dời nhánh. Vùng chờ vẫn có 90 nên Git báo thay đổi đã chọn so với 80.~Mixed also replaces the index, leaving the edit unstaged.|Mixed còn thay vùng chờ, để lần sửa ngoài vùng chờ.~Restoring the index cannot move HEAD.|Khôi phục vùng chờ không dời HEAD.~Revert adds a third commit rather than moving back.|Revert thêm commit thứ ba thay vì lùi nhánh.',
 'You used mixed and lost the staged selection.|Bạn dùng mixed nên mất phần đã chọn.~You reverted and added a commit instead of reopening the patch.|Bạn revert nên thêm commit thay vì mở lại bản vá.',
 'Which copies must retain 90?|Bản nào phải giữ 90?~Look for the shallowest reset.|Tìm chế độ reset tác động ít nhất.'],
['The default reset|Reset mặc định','git reset HEAD^','What do HEAD, the index and disk hold in that order?|HEAD, vùng chờ và đĩa lần lượt giữ gì?',
 ['80, 80, 90','80, 90, 90','80, 80, 80','90, 80, 90'],preview,
 'With a commit target and no mode, reset defaults to mixed. HEAD and the index return to 80.|Với đích là commit và không chỉ chế độ, reset mặc định dùng mixed. HEAD và vùng chờ về 80.~Keeping 90 staged would require soft mode.|Giữ 90 trong vùng chờ cần chế độ soft.~Disk retains 90 because mixed leaves working files alone.|Đĩa giữ 90 vì mixed không đổi tệp đang làm.~The parent target moves HEAD, so it cannot stay at 90.|Đích là cha nên HEAD không thể ở lại 90.',
 'You assumed reset meant soft and predicted a staged change.|Bạn tưởng reset là soft nên đoán có thay đổi trong vùng chờ.~You assumed all three copies changed and overlooked 90 on disk.|Bạn tưởng cả ba bản đổi nên bỏ sót 90 trên đĩa.',
 'Identify the default mode.|Xác định chế độ mặc định.~Check which copy is untouched.|Kiểm bản nào không bị tác động.'],
['A single replacement|Một commit thay thế',log,'Inspect the original commits, save a branch, reopen the last change and commit it as Tune API.|Xem commit gốc, lưu nhánh, mở lại thay đổi cuối rồi commit với tên Tune API.',
 [log,'git branch saved',soft,commit('Tune API')],graph,
 'The log identifies the tip to protect. The branch saved keeps Move port reachable after the reset.|Nhật ký xác định đầu cần giữ. Nhánh saved giữ Move port sau reset.~Soft reset leaves the port change in the index. The replacement commit has the same file content and a clearer subject.|Reset soft giữ lần đổi cổng trong vùng chờ. Commit thay thế có cùng nội dung tệp và tiêu đề rõ hơn.',
 'You saved the branch late and pointed it at Set port.|Bạn lưu nhánh muộn nên trỏ vào Set port.~You committed before reopening the patch and had no staged changes.|Bạn commit trước lúc mở bản vá nên không có thay đổi đã chọn.',
 'Keep the old tip before moving HEAD.|Giữ đầu cũ trước khi dời HEAD.~Use a mode that preserves staging.|Dùng chế độ giữ vùng chờ.'],
['Split a mixed ticket|Tách phiếu gộp',null,[save,mixed,'git add api.txt',commit('Move port'),'git add guide',commit('Add guide')],lines('git log -2 --format=%s --name-only',status),
 'Save the original as saved. Undo the tip with mixed reset. Commit api.txt then guide separately as Move port and Add guide.|Lưu bản gốc tên saved. Lùi đầu bằng reset mixed. Commit riêng api.txt và guide với tên Move port và Add guide.',
 'The original ticket contains two paths. Mixed reset returns both to the working directory as pending changes.|Phiếu gốc có hai đường dẫn. Reset mixed trả cả hai về thư mục làm việc dưới dạng thay đổi chờ xử lý.~Adding api.txt alone isolates the port commit. The new guide stays untracked until the second add.|Chỉ add api.txt tách riêng commit cổng. guide mới chưa được theo dõi tới lần add thứ hai.',
 'You staged both files together and recreated the mixed ticket.|Bạn chọn cả hai tệp nên tạo lại phiếu gộp.~You used commit -a alone and missed the new guide.|Bạn chỉ dùng commit -a nên thiếu guide mới.',
 'Check the old tip and keep a reference.|Kiểm đầu cũ và giữ tham chiếu.~Select each path separately.|Chọn riêng từng đường dẫn.',
 {repo:lines(base,"printf 'port=90\\n' > api.txt", "printf 'start\\n' > guide",'git add api.txt guide',commit('Mixed ticket')),story:'One unpublished commit combines a port change and a new guide.|Một commit chưa công bố gộp lần đổi cổng và hướng dẫn mới.'}],
['A staged patch after reset|Bản vá trong vùng chờ sau reset',lines(short,staged),'How can you unstage the port without moving HEAD again?|Làm sao gỡ cổng khỏi vùng chờ mà không dời HEAD nữa?',
 ['git restore --staged api.txt','git restore api.txt','git reset --soft HEAD','git add api.txt'],lines('git restore --staged api.txt',preview),
 'The left M means 90 is staged against 80. Restore with --staged updates only that entry.|M bên trái cho thấy 90 đã chọn so với 80. Restore có --staged chỉ cập nhật mục đó.~Plain restore reads the index and retains 90 on disk.|Restore thường đọc vùng chờ và giữ 90 trên đĩa.~Soft reset at HEAD leaves the index untouched.|Reset soft tại HEAD giữ nguyên vùng chờ.~Adding the same file would keep it staged.|Add cùng tệp vẫn giữ nó trong vùng chờ.',
 'You restored the disk copy and left the patch staged.|Bạn khôi phục bản trên đĩa nên bản vá vẫn trong vùng chờ.~You ran soft reset again and left the index unchanged.|Bạn reset soft lần nữa nên vùng chờ giữ nguyên.',
 'Read the left column.|Đọc cột trái.~Choose the index as destination.|Chọn vùng chờ làm đích.',{repo:lines(r,save,soft),story:'You already ran a soft reset and saved the original tip.|Bạn đã reset soft và lưu đầu cũ.'}],
['Three reset modes|Ba chế độ reset',log,'How would you explain soft and mixed to a teammate splitting this commit?|Bạn giải thích soft và mixed thế nào cho đồng đội đang tách commit?',
 ['Describe the branch move.|Mô tả lần dời nhánh.','Distinguish the index states.|Phân biệt trạng thái vùng chờ.','Protect the original tip.|Giữ đầu gốc.'],
 'What would happen to an unrelated staged file?|Tệp khác đã vào vùng chờ sẽ ra sao?',
 'I would first check that Move port is private, inspect the status and keep a branch at the original tip. Both modes can move main back to Set port. Soft keeps 90 staged, so I can commit the patch again immediately. Mixed puts 80 back in the index but leaves 90 on disk. I would choose mixed when I need to select the changes separately.|Tôi sẽ kiểm Move port là commit riêng, xem trạng thái và giữ một nhánh ở đầu gốc. Cả hai chế độ đều có thể đưa main về Set port. Soft giữ 90 trong vùng chờ nên tôi có thể commit lại ngay. Mixed đưa 80 về vùng chờ nhưng để 90 trên đĩa. Tôi chọn mixed khi cần chọn riêng từng thay đổi.',
 'You omitted the backup and made recovery harder.|Bạn bỏ nhánh dự phòng nên cứu lại khó hơn.~You treated mixed as a disk overwrite and predicted 80 everywhere.|Bạn coi mixed là ghi đè đĩa nên đoán cả ba bản đều là 80.',
 'Track the three copies.|Theo dõi ba bản.~Choose a mode for selecting paths again.|Chọn chế độ để chọn lại đường dẫn.']
)
