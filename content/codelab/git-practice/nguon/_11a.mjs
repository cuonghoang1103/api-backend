import {C,R,P,M,O,I,lines,base,add,put,commit,branch,log,status,graph,files,title} from './_ca.mjs'
import chapter from '../../../courses/git/s11-nen-tang-github.mjs'
const original=chapter.lessons.find(l=>l.slug==='git-moc-12').content
const excerpt=(task,part)=>{
 const output=[...original.matchAll(/<div class="out">([^]*?)<\/div>/g)].map(m=>m[1].replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>')).find(x=>x.includes(part))
 if(!output) throw new Error(part)
 return {...task,excerpt:output}
}
const ticket=lines(base,branch('fix/cart'),add('fee','15000','Add fee'))
const close='git commit -q -m "Fix cart" -m "Closes #12"'
const body='git log -1 --format=%B'
const bug=put('issue.md','Cart total goes negative\nSteps: set quantity to -1\nExpected: reject quantity\nActual: negative total')
const ci=lines('mkdir scripts src',put('src/cart.js','export const total = 0;\nconsole.log("debug")'),
 put('scripts/lint.sh','if grep -n "console.log" src/*.js; then echo "lint: remove console.log"; exit 1; fi\necho "lint: ok"'),
 put('scripts/build.sh','mkdir -p dist && cat src/*.js > dist/app.js'),
 put('.gitignore','dist/'),'git add src scripts .gitignore',commit('Add checks'))
const lint='sh scripts/lint.sh'
const fix=put('src/cart.js','export const total = 0;')
const test=lines(lint,'sh scripts/build.sh','cat dist/app.js')
const report=put('SECURITY.md','Report privately to the maintainers.\nInclude affected version and reproduction steps.')
const info=lines(base,add('policy','private reports','Set policy'))
const a=[
excerpt(R(ticket,graph,log,'A linked ticket|Phiếu liên kết~Read the recorded log from milestone 12. The commit is on a feature branch awaiting review.|Đọc log có sẵn ở mốc 12. Commit nằm trên nhánh tính năng đang chờ duyệt.~Which ticket is targeted for closure on merge to the default branch?|Phiếu nào được yêu cầu đóng khi nhập vào nhánh mặc định?~Read the body.|Đọc phần thân.~Find the issue number.|Tìm số phiếu.',
'#12~#21~#412~#431','The body names #12.|Phần thân nêu #12.~21 reverses the digits.|21 đảo chữ số.~412 is a separate CLI example.|412 là ví dụ CLI khác.~431 is a pull request example.|431 là ví dụ pull request.',
'You used a PR number and linked the wrong record.|Bạn dùng số PR nên liên kết nhầm.~You reversed the digits and targeted another issue.|Bạn đảo số nên nhắm phiếu khác.'),'b7b0aaa'),
C(ticket,log,files,'An empty report|Báo cáo trống~A teammate reports only “cart broken” and supplies no reproduction steps.|Đồng đội chỉ báo “giỏ hàng hỏng” và thiếu bước tái hiện.~What would help a developer reproduce it?|Điều gì giúp lập trình viên tái hiện?~Ask for input.|Hỏi đầu vào.~Compare expected and actual outcomes.|So kết quả mong đợi và thực tế.',
'Steps and outcomes|Bước và kết quả~A longer title|Tiêu đề dài hơn~A milestone alone|Chỉ mốc dự án~More labels|Thêm nhãn',
'Steps expose the failing input.|Các bước cho thấy đầu vào gây lỗi.~A longer title may still omit it.|Tiêu đề dài vẫn có thể thiếu đầu vào.~A milestone tracks timing.|Mốc theo dõi thời hạn.~Labels route work.|Nhãn điều phối việc.',
'You assigned a label and left the failure unreproducible.|Bạn gán nhãn nên lỗi vẫn chưa tái hiện được.~You omitted the expected outcome and left the requirement unclear.|Bạn bỏ kết quả mong đợi nên yêu cầu mơ hồ.'),
O(base,log,[branch('fix/cart'),put('fee','15000'),'git add fee',close,body],lines(body,graph),
'Prepare a linked fix|Chuẩn bị bản sửa liên kết~The team plans a proposal for ticket 12.|Nhóm chuẩn bị đề xuất cho phiếu 12.~Open fix/cart, write fee, stage it, commit with the closing text and inspect the message.|Mở fix/cart, ghi fee, chọn tệp, commit kèm câu đóng phiếu rồi kiểm lời nhắn.~Keep main unchanged.|Giữ main nguyên vẹn.~Read the full body.|Đọc đủ phần thân.',
'The commit body contains Closes #12. Local Git records the text only.|Phần thân có Closes #12. Git cục bộ chỉ ghi văn bản.',
'You read the subject alone and missed the closing text.|Bạn chỉ đọc tiêu đề nên bỏ sót câu đóng phiếu.~You committed on main and bypassed review.|Bạn commit trên main nên bỏ qua duyệt.'),
M(base,[bug,'git add issue.md',commit('Describe cart bug')],lines('git show HEAD:issue.md',status),
'Write a reproducible issue|Viết phiếu tái hiện được~Quantity -1 makes the total negative instead of being rejected.|Số lượng -1 khiến tổng âm thay vì bị từ chối.~Write issue.md with symptom, steps, expected behaviour and actual result. Commit it locally as Describe cart bug.|Viết issue.md gồm triệu chứng, bước, hành vi mong đợi và kết quả thật. Commit cục bộ với tên Describe cart bug.',
'The report gives the exact input and two outcomes. No issue is submitted.|Báo cáo có đầu vào cụ thể và hai kết quả. Không gửi phiếu thật.',
'You omitted -1 and left the trigger unclear.|Bạn bỏ -1 nên nguyên nhân kích hoạt mơ hồ.~You wrote only a title and missed the expected result.|Bạn chỉ ghi tiêu đề nên thiếu kết quả mong đợi.'),
I(ticket,graph,'A useful ticket|Phiếu hữu ích~A developer has only a chat message about a negative total.|Lập trình viên chỉ có tin nhắn báo tổng âm.~How would you turn this into trackable work?|Bạn biến việc này thành nhiệm vụ theo dõi được thế nào?~Capture the input.|Ghi đầu vào.~Link the fix.|Liên kết bản sửa.',
'I would give the issue a symptom-based title and write down the smallest input that reproduces it. I would include the expected and actual totals, then label the issue by area, type and priority. I would link the feature branch and the review to that record. After merging into the default branch I would check the issue and board status instead of assuming the automation ran.|Tôi đặt tiêu đề theo triệu chứng và ghi đầu vào nhỏ nhất tái hiện lỗi. Tôi nêu tổng mong đợi và tổng thực tế rồi gắn nhãn theo khu vực, loại và ưu tiên. Tôi liên kết nhánh tính năng và lượt duyệt với phiếu. Sau khi nhập vào nhánh mặc định tôi kiểm trạng thái phiếu và bảng việc thay vì đoán tự động hoá đã chạy.',
'Name the symptom.|Nêu triệu chứng.~Include reproduction steps.|Ghi bước tái hiện.~Verify the link.|Xác minh liên kết.','What if the board card stays open?|Nếu thẻ trên bảng vẫn mở thì sao?',
'You wrote a vague report and delayed reproduction.|Bạn ghi báo cáo mơ hồ nên chậm tái hiện.~You assumed the card moved and missed a broken automation.|Bạn tưởng thẻ đã chuyển nên bỏ sót tự động hoá lỗi.')]
const b=[
excerpt(R(ci,log,lint+' || test $? -eq 1','A failed check|Phép kiểm trượt~Read the recorded local CI log from milestone 12. No hosted job is launched.|Đọc log CI cục bộ có sẵn ở mốc 12. Không chạy tác vụ trên máy chủ.~Which line triggered the first failure?|Dòng nào kích hoạt lỗi đầu tiên?~Read the failing step.|Đọc bước lỗi.~Find the line number.|Tìm số dòng.',
'console.log on line 2|console.log dòng 2~The export on line 1|Lệnh export dòng 1~The build output|Đầu ra build~The branch name|Tên nhánh',
'The lint step flags debug output on line 2.|Bước lint báo đầu ra gỡ lỗi ở dòng 2.~The export is allowed.|Lệnh export được phép.~The build follows the successful lint.|Build theo sau lint đạt.~The branch name is unrelated.|Tên nhánh không liên quan.',
'You blamed the build and missed the failing lint.|Bạn quy lỗi build nên bỏ sót lint trượt.~You removed the export and kept the debug line.|Bạn xoá export nên vẫn còn dòng gỡ lỗi.'),'lint: remove console.log\nexit code: 1'),
P(ci,lint+' && sh scripts/build.sh || git status -sb','test ! -e dist/app.js && git ls-files src',
'The skipped step|Bước bị bỏ qua~The lint script exits 1 on console.log. No dist directory exists yet.|Script lint trả 1 khi gặp console.log. Chưa có thư mục dist.~What happens to the build?|Bước build sẽ thế nào?~Read the connector.|Đọc toán tử nối.~Track the exit code.|Theo dõi mã thoát.',
'Skipped|Bỏ qua~Build succeeds|Build đạt~Build runs twice|Build chạy hai lần~Build deletes source|Build xoá mã nguồn',
'The failing command stops the && chain.|Lệnh trượt dừng chuỗi &&.~The script never reaches build.|Script không tới build.~There is no retry.|Không có thử lại.~The source stays tracked.|Mã nguồn vẫn được theo dõi.',
'You ignored the exit code and expected a bundle.|Bạn bỏ mã thoát nên chờ có gói.~You assumed the fallback builds the app and missed the status command.|Bạn tưởng nhánh dự phòng dựng ứng dụng nên bỏ lệnh status.'),
O(ci,log,[lint+' || test $? -eq 1',fix,lint,'sh scripts/build.sh'],lines('cat dist/app.js',status),
'Local CI rehearsal|Diễn tập CI cục bộ~The team wants to reproduce the red step and then check the fix.|Nhóm muốn tái hiện bước đỏ rồi kiểm bản sửa.~Reproduce the failure, remove debug output, rerun lint and build.|Tái hiện lỗi, bỏ chữ gỡ lỗi, chạy lại lint và build.~Capture the failure first.|Ghi lỗi trước.~Build last.|Build cuối.',
'The first lint finds debug output. The corrected source passes and builds.|Lint đầu thấy chữ gỡ lỗi. Mã sửa đạt và dựng được.',
'You edited too early and lost the reproduction.|Bạn sửa sớm nên mất bước tái hiện.~You built first and bundled the debug statement.|Bạn build trước nên gói cả lệnh gỡ lỗi.'),
M(ci,[fix,test,'git add src/cart.js',commit('Remove debug')],lines(test,status),
'Repeat both checks|Lặp cả hai phép kiểm~The local scripts implement the lesson’s lint and build steps.|Script cục bộ thực hiện bước lint và build của bài học.~Remove the debug line. Run both scripts. Commit the source as Remove debug while leaving dist ignored.|Bỏ dòng gỡ lỗi. Chạy hai script. Commit mã nguồn với tên Remove debug và giữ dist bị bỏ qua.',
'Lint passes and dist contains the corrected export. Only the source is committed.|Lint đạt và dist chứa lệnh export đã sửa. Chỉ mã nguồn được commit.',
'You tracked dist and included generated output.|Bạn theo dõi dist nên kèm đầu ra sinh tự động.~You skipped lint and missed a possible regression.|Bạn bỏ lint nên có thể thiếu lỗi hồi quy.'),
M(ci,['git diff -- src/cart.js',fix,lint+' > lint.log','sh scripts/build.sh','wc -c < dist/app.js > bytes'],lines('cat lint.log bytes',status),
'Record build evidence|Ghi bằng chứng dựng~The reviewer needs a local report.|Người duyệt cần báo cáo cục bộ.~Remove the debug line. Save successful lint output as lint.log. Build and record the bundle size in bytes.|Bỏ dòng gỡ lỗi. Lưu kết quả lint đạt vào lint.log. Dựng và ghi kích thước gói vào bytes.',
'The report records the output of the same local checks. It makes no claim about a hosted run.|Báo cáo ghi kết quả phép kiểm cục bộ. Nó không khẳng định đã chạy trên máy chủ.',
'You measured before building and found no bundle.|Bạn đo trước khi dựng nên chưa có gói.~You saved failed lint output and reported an invalid pass.|Bạn lưu lint trượt nên báo đạt sai.')]
const c=[
C(info,'git show HEAD:policy',log,'A vulnerability report|Báo cáo lỗ hổng~A researcher asks how to share an unpublished vulnerability.|Người nghiên cứu hỏi cách chia sẻ lỗ hổng chưa công bố.~Which route fits the policy?|Đường nào hợp chính sách?~Read policy.|Đọc policy.~Limit disclosure.|Hạn chế tiết lộ.',
'Private report|Báo cáo riêng~Public issue|Phiếu công khai~Public discussion|Thảo luận công khai~Open changelog|Nhật ký công khai',
'The policy requests private reports.|Chính sách yêu cầu báo riêng.~Issues can expose details.|Phiếu có thể lộ chi tiết.~Public discussion spreads the report.|Thảo luận công khai lan truyền báo cáo.~A changelog is for published changes.|Nhật ký dành cho thay đổi đã công bố.',
'You opened a public issue and exposed details.|Bạn mở phiếu công khai nên lộ chi tiết.~You posted reproduction steps before coordination.|Bạn đăng bước tái hiện trước phối hợp.'),
R(lines(info,add('deps','library=1.1','Record dependency')),'git show HEAD:deps',log,
'A dependency alert|Cảnh báo phụ thuộc~The lesson distinguishes alerts, security updates and scheduled updates. A fictional advisory affects library 1.1.|Bài học phân biệt cảnh báo, cập nhật bảo mật và cập nhật định kỳ. Thông báo giả định ảnh hưởng library 1.1.~Which feature opens a patch proposal for a known fix?|Tính năng nào mở đề xuất vá khi đã có bản sửa?~Separate detection and updates.|Tách phát hiện và cập nhật.~Look for security updates.|Tìm cập nhật bảo mật.',
'Security updates|Cập nhật bảo mật~Alerts alone|Chỉ cảnh báo~Push protection|Chặn khi đẩy~Secret scanning|Quét bí mật',
'Security updates propose a fixed dependency.|Cập nhật bảo mật đề xuất phụ thuộc đã vá.~Alerts notify maintainers.|Cảnh báo báo cho người quản lý.~Push protection checks sensitive material.|Chặn khi đẩy kiểm dữ liệu nhạy cảm.~Secret scanning looks for credentials.|Quét bí mật tìm thông tin truy cập.',
'You treated an alert as a merged fix and left 1.1 active.|Bạn coi cảnh báo là bản vá đã nhập nên 1.1 vẫn dùng.~You enabled scanning and missed the dependency update.|Bạn bật quét nên bỏ sót cập nhật phụ thuộc.'),
O(info,log,[report,'git add SECURITY.md','git diff --cached -- SECURITY.md',commit('Document reporting')],files,
'A reporting route|Đường báo cáo~The repository needs explicit private instructions.|Kho cần hướng dẫn báo riêng rõ ràng.~Write the policy, stage it, inspect the proposed patch and commit.|Ghi chính sách, chọn tệp, xem bản vá rồi commit.~Use SECURITY.md.|Dùng SECURITY.md.~Review before saving.|Duyệt trước khi lưu.',
'The staged patch documents the private route. The new file is tracked.|Bản vá đã chọn ghi đường báo riêng. Tệp mới được theo dõi.',
'You reviewed before staging and saw no patch.|Bạn duyệt trước add nên không thấy bản vá.~You committed a private report instead of guidance and exposed details.|Bạn commit báo cáo riêng thay vì hướng dẫn nên lộ chi tiết.'),
M(info,[report,'git add SECURITY.md',commit('Document reporting')],lines('git show HEAD:SECURITY.md',status),
'Write SECURITY.md|Viết SECURITY.md~The maintainers need a private reporting route.|Người quản lý cần đường báo riêng.~Document private reporting and request an affected version and reproduction steps. Commit as Document reporting.|Ghi hướng dẫn báo riêng, yêu cầu bản bị ảnh hưởng và bước tái hiện. Commit với tên Document reporting.',
'The file documents a process. It does not configure a hosted policy.|Tệp ghi quy trình. Nó không cấu hình chính sách máy chủ.',
'You asked for public reports and risked disclosure.|Bạn yêu cầu báo công khai nên có nguy cơ lộ.~You omitted the affected version and made triage harder.|Bạn bỏ phiên bản bị ảnh hưởng nên khó phân loại.'),
I(info,'git show HEAD:policy','A private disclosure|Báo cáo riêng~A collaborator has found a vulnerability.|Cộng tác viên tìm thấy lỗ hổng.~How would you handle the report?|Bạn xử lý báo cáo thế nào?~Consider access.|Xét quyền truy cập.~Plan verification.|Lập kế hoạch xác minh.',
'I would direct the reporter to the private channel described by the policy. I would ask for an affected version and minimal reproduction steps, keeping sensitive information out of public issues. I would limit access to the people investigating the report, test the fix and agree on a disclosure plan before publishing details. If a credential had leaked, revocation would come first.|Tôi hướng người báo tới kênh riêng theo chính sách. Tôi hỏi phiên bản bị ảnh hưởng và các bước tái hiện tối thiểu, giữ thông tin nhạy cảm khỏi phiếu công khai. Tôi giới hạn quyền xem cho người điều tra, thử bản sửa rồi thống nhất kế hoạch công bố trước khi đưa chi tiết ra ngoài. Nếu lộ thông tin truy cập, việc đầu tiên là thu hồi.',
'Use a private route.|Dùng đường riêng.~Collect evidence.|Thu thập bằng chứng.~Coordinate disclosure.|Phối hợp công bố.','What belongs in a public advisory?|Thông báo công khai nên có gì?',
'You copied the report into a public ticket and exposed details.|Bạn chép báo cáo vào phiếu công khai nên lộ chi tiết.~You skipped verification and could not confirm a fix.|Bạn bỏ xác minh nên không thể xác nhận bản sửa.')]
b.splice(2,0,C(ci,lint+' || test $? -eq 1',lines(fix,lint),
'The same check fails twice|Phép kiểm trượt hai lần~The team sees the same local check fail after a retry.|Nhóm thấy phép kiểm cục bộ vẫn trượt sau khi thử lại.~Which change addresses the recorded failure?|Thay đổi nào xử lý lỗi đã ghi?~Locate the offending line.|Tìm dòng gây lỗi.~Keep the exported value.|Giữ giá trị xuất.',
'Remove debug output|Bỏ chữ gỡ lỗi~Rename the job|Đổi tên tác vụ~Clear the cache|Xoá bộ nhớ đệm~Repeat the build|Lặp build',
'Removing console.log satisfies the script.|Bỏ console.log thoả script.~Renaming does not edit the file.|Đổi tên không sửa tệp.~The failure is independent of cache.|Lỗi độc lập bộ nhớ đệm.~Building does not repair lint.|Build không sửa lint.',
'You cleared a cache and left the offending line intact.|Bạn dọn bộ nhớ đệm nên dòng lỗi vẫn còn.~You renamed the job and kept the same failing command.|Bạn đổi tên tác vụ nên lệnh lỗi vẫn còn.'))
export default [a,b,c]
