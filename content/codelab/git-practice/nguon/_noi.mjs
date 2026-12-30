const speech = {
'1.1': [
'Suppose I press Commit right now. Walk me through the two diffs.|Nếu tôi bấm Commit ngay, bạn giải thích hai bản diff này thế nào?',
'I would start with the file as it was last committed, then follow the two edits in the order they reached Git.|Tôi bắt đầu từ tệp ở lần commit trước rồi lần theo hai lần sửa theo thứ tự Git nhận chúng.',
'If the team wants 82 instead, I would add api.txt again and inspect the staged diff before committing. That final check should show a direct change from 80 to 82.|Nếu nhóm muốn 82, tôi sẽ add lại api.txt rồi xem diff vùng chờ trước khi commit. Phép kiểm cuối phải cho thấy đổi trực tiếp từ 80 thành 82.',
'Explain how to include 82.|Nêu cách đưa 82 vào commit.',
'What would the plain diff show after that second add?|Sau lần add thứ hai, diff thường sẽ hiện gì?'],
'1.2':[
'I see two names in this log. Who deserves credit for the patch?|Tôi thấy hai tên trong log. Ai được ghi công cho bản vá?',
'I read the names in the order requested by the format string. The first field reports who wrote the change and the second records who put it into this history.|Tôi đọc tên theo thứ tự trong chuỗi định dạng. Trường đầu cho biết ai viết thay đổi, trường sau ghi ai đưa thay đổi vào lịch sử này.',
'For example, I can apply a patch from a teammate under my own account while preserving their authorship. I would check both fields before assigning credit.|Chẳng hạn tôi có thể áp dụng bản vá của đồng đội bằng tài khoản của mình mà vẫn giữ tên tác giả. Tôi sẽ kiểm cả hai trường trước khi ghi công.',
'Describe a case where the roles differ.|Nêu một trường hợp hai vai trò khác nhau.',
'Would a later rebase necessarily change the author?|Rebase sau đó có nhất thiết đổi tác giả không?'],
'1.3':[
'My diff is empty. Can I safely tell the reviewer the test is included?|Diff của tôi trống. Tôi có thể báo người duyệt rằng đã có kiểm thử chưa?',
'I would check the short status before making that claim. The left column shows what is ready to commit and the question marks identify a file Git has yet to track.|Tôi sẽ xem trạng thái ngắn trước khi kết luận. Cột trái cho biết phần sẵn sàng commit và hai dấu hỏi chỉ tệp Git chưa theo dõi.',
'To ship the test with the change, I would add test explicitly and check both names with git diff --cached --name-only. Then I can review the content of each file.|Để gửi kèm kiểm thử, tôi sẽ add rõ tệp test rồi kiểm cả hai tên bằng git diff --cached --name-only. Sau đó tôi có thể duyệt nội dung từng tệp.',
'Give a check for both paths.|Nêu phép kiểm cả hai đường dẫn.',
'Would commit -am include the new test before you add it?|commit -am có lấy test mới trước khi bạn add không?'],
'1.4':[
'You are handing this fix to someone on call. How does the message help them?|Bạn bàn giao bản sửa này cho người trực ca. Lời nhắn giúp họ thế nào?',
'I would read the message in three parts. The type fix tells me this corrects a defect, and the name in parentheses identifies the component to investigate.|Tôi đọc lời nhắn thành ba phần. Loại fix cho biết đây là bản sửa lỗi, còn tên trong ngoặc chỉ thành phần cần điều tra.',
'That reason helps the next developer avoid casually switching back to 80. I would still inspect the patch to confirm which port actually replaced it.|Lý do ấy giúp người sửa sau tránh tuỳ tiện chuyển lại cổng 80. Tôi vẫn sẽ xem bản vá để xác nhận cổng nào thực sự thay thế.',
'Explain why the reason matters to a later edit.|Giải thích vì sao lý do quan trọng khi sửa sau này.',
'What could you learn from the patch alone?|Chỉ xem bản vá thì bạn biết được gì?'],
'1.5':[
'Why does Git keep reporting my log even though I added an ignore rule?|Vì sao Git cứ báo tệp log của tôi dù tôi đã thêm quy tắc bỏ qua?',
'I would compare the two names in status with the tracked list. The M means a known path changed, while the exclamation marks identify a file covered by the rule.|Tôi sẽ so hai tên trong trạng thái với danh sách theo dõi. Chữ M báo đường dẫn đã biết có thay đổi, còn hai dấu chấm than chỉ tệp khớp quy tắc.',
'Afterwards I would confirm the file still exists locally and check that both logs are ignored. Older commits can still contain the original log.|Sau đó tôi sẽ xác nhận tệp vẫn tồn tại trên máy và kiểm cả hai log đều bị bỏ qua. Commit cũ vẫn có thể chứa log ban đầu.',
'Check the local copy and the ignore rule.|Kiểm bản cục bộ và quy tắc bỏ qua.',
'Would this remove the log from older commits?|Thao tác này có xoá log khỏi commit cũ không?'],
'2.1':[
'I need to know what would come in and what would go out. How do you read these ranges?|Tôi cần biết việc nào sẽ nhận về và việc nào sẽ gửi đi. Bạn đọc các khoảng này thế nào?',
'I start on the right and follow the parent links. Then I cross out every commit that I can also reach from the name on the left.|Tôi bắt đầu bên phải rồi lần theo các liên kết tới cha. Sau đó tôi gạch bỏ từng commit mà tôi cũng tới được từ tên bên trái.',
'The graph shows the fork at Set port. That is why reversing the endpoints changes the result even though the two branches share the same starting point.|Đồ thị cho thấy điểm tách ở Set port. Vì vậy đảo hai đầu làm đổi kết quả dù hai nhánh có cùng điểm xuất phát.',
'Explain how the right endpoint determines the result.|Giải thích đầu phải quyết định kết quả ra sao.',
'What would three dots select in git log?|Ba dấu chấm trong git log sẽ chọn gì?'],
'2.2':[
'Can you check the old port without interrupting my work on main?|Bạn kiểm cổng cũ mà không làm gián đoạn công việc trên main được không?',
'I would use git show with the tag, a colon and the path. That asks Git for the file in the version marked v1, even if the current file contains a later setting.|Tôi dùng git show với thẻ, dấu hai chấm và đường dẫn. Cách này yêu cầu Git lấy tệp ở bản đánh dấu v1 dù tệp hiện tại chứa cấu hình mới hơn.',
'I would compare that output with cat api.txt if we needed the current value too. The status line confirms we are still on main.|Nếu cần cả giá trị hiện tại, tôi sẽ so kết quả với cat api.txt. Dòng trạng thái xác nhận chúng ta vẫn ở main.',
'Give a way to compare the current value.|Nêu cách so với giá trị hiện tại.',
'What would git show v1 display without the path?|git show v1 sẽ hiện gì khi thiếu đường dẫn?'],
'2.3':[
'Why did my search for CAP miss the commit that raised the limit?|Vì sao lần tìm CAP của tôi bỏ sót commit tăng giới hạn?',
'I would compare the old and new line before choosing a search option. The file starts with CAP=2 and the edit replaces it with CAP=4. The name itself appears once on each side.|Tôi sẽ so dòng cũ và mới trước khi chọn tuỳ chọn tìm. Tệp bắt đầu với CAP=2 rồi đổi thành CAP=4. Tên này xuất hiện một lần ở mỗi phía.',
'For the first appearance I would use -S because the count went from zero to one. For edits to the setting I would use -G and inspect the patches.|Để tìm lần xuất hiện đầu, tôi dùng -S vì số lần tăng từ không lên một. Với các lần sửa cấu hình, tôi dùng -G rồi xem bản vá.',
'Choose a search for the introduction.|Chọn cách tìm lần xuất hiện đầu.',
'Would -S4 find the numeric change in this file?|Trong tệp này, -S4 có tìm ra lần đổi số không?'],
'2.4':[
'The same revision passed once and failed once. What would you do before continuing?|Cùng bản này đạt một lần và trượt một lần. Bạn làm gì trước khi tiếp tục?',
'A single unreliable verdict can send the search into the wrong half of the history. I would repeat the check under fixed conditions and confirm that the known good and bad versions behave consistently.|Một kết luận thiếu tin cậy có thể hướng cuộc tìm kiếm sang nửa sai của lịch sử. Tôi sẽ lặp phép kiểm trong điều kiện cố định và xác nhận hai mốc tốt, lỗi cho kết quả ổn định.',
'For a build failure that prevents the test from running, I would return 125 and keep a record of the skipped revision.|Nếu bản dựng hỏng khiến kiểm thử không chạy được, tôi sẽ trả mã 125 và ghi lại bản đã bỏ qua.',
'Validate the two endpoints.|Xác minh hai mốc.',
'What if the skipped revision is next to the first failure?|Nếu bản bị bỏ qua nằm cạnh lần lỗi đầu thì sao?'],
'2.5':[
'The worker is slow. What would you tell the next engineer taking this ticket?|Tiến trình chạy chậm. Bạn sẽ bàn giao gì cho kỹ sư nhận phiếu tiếp theo?',
'The patch shows a tenfold increase in the waiting time. A later commit indented that line, which explains why an ordinary blame query can point to the wrong change.|Bản vá cho thấy thời gian chờ tăng mười lần. Commit sau thụt lề dòng ấy, nên truy vấn blame thường có thể chỉ nhầm thay đổi.',
'I would also check the deployed revision and its effective setting before claiming that the repository explains the live incident.|Tôi cũng sẽ xác minh bản đã triển khai và cấu hình thực tế trước khi kết luận lịch sử trong kho giải thích được sự cố đang diễn ra.',
'Separate repository evidence from runtime evidence.|Tách bằng chứng trong kho khỏi bằng chứng lúc chạy.',
'How would you test the effect of a runtime override?|Bạn kiểm tác động của cấu hình ghi đè lúc chạy thế nào?'],
'3.1':[
'I created docs. Why do I still see only one working folder?|Tôi tạo docs rồi. Vì sao vẫn chỉ thấy một thư mục làm việc?',
'Git created another name for the same commit. I can confirm that by comparing the short hashes next to docs and main in the branch listing.|Git tạo thêm một tên cho cùng commit. Tôi xác nhận bằng cách so mã ngắn cạnh docs và main trong danh sách nhánh.',
'If I commit now, main advances and docs stays behind. To put the next edit on docs, I would switch to it first and check the star again.|Nếu commit bây giờ, main tiến lên còn docs ở lại. Để ghi lần sửa tới trên docs, tôi sẽ chuyển sang nó trước rồi kiểm lại dấu sao.',
'Predict which branch advances next.|Dự đoán nhánh nào sẽ tiến tiếp.',
'How would you create and switch in one command?|Bạn tạo và chuyển nhánh bằng một lệnh thế nào?'],
'3.2':[
'Git merged these changes cleanly. Would you approve the release now?|Git đã nhập hai thay đổi sạch sẽ. Bạn sẽ duyệt phát hành ngay chứ?',
'The two parent IDs tell me that the merge retained both histories. The file list shows the zone and limit settings together, which is what I needed from the merge.|Hai mã cha cho biết lần hợp nhất giữ cả hai lịch sử. Danh sách tệp hiện cấu hình vùng và giới hạn cùng nhau, đúng phần tôi cần khi nhập.',
'For example, I would send requests from the east zone up to the quota and then one more. I want to see the extra request rejected for the right reason.|Chẳng hạn tôi sẽ gửi yêu cầu từ vùng east tới đúng giới hạn rồi gửi thêm một lần. Tôi muốn thấy yêu cầu vượt mức bị từ chối đúng lý do.',
'Use both paths as evidence.|Dùng cả hai đường dẫn làm bằng chứng.',
'What would you check if the last request succeeded?|Nếu yêu cầu cuối vẫn thành công, bạn kiểm gì?'],
'3.3':[
'The conflict is staged. What would you do before handing the branch back?|Xung đột đã được đưa vào vùng chờ. Bạn làm gì trước khi bàn giao nhánh?',
'The status shows a staged modification and MERGE_HEAD still identifies the incoming TLS commit. I would inspect the proposed change from 8080 to 8443 and run git diff --cached --check.|Trạng thái cho thấy bản sửa đã vào vùng chờ và MERGE_HEAD vẫn chỉ commit TLS đang nhập. Tôi sẽ xem thay đổi từ 8080 sang 8443 rồi chạy git diff --cached --check.',
'After the commit I would inspect its two parents and confirm the working directory is clean. That gives the next developer a clear record of the resolution.|Sau commit tôi sẽ kiểm hai cha và xác nhận thư mục làm việc sạch. Như vậy người sửa tiếp có bản ghi rõ ràng về cách giải.',
'Name the check for staged markers.|Nêu phép kiểm dấu trong vùng chờ.',
'Why might plain git diff --check miss a marker here?|Vì sao git diff --check thường có thể bỏ sót dấu ở đây?'],
'3.4':[
'My teammate already built on rate. How should we bring in the latest main?|Đồng đội đã làm tiếp trên rate. Ta nên nhận main mới nhất thế nào?',
'I would first confirm that rate is the checked-out branch and that the working directory is clean. The graph shows that main added the zone while rate added the limit.|Tôi sẽ xác nhận trước rằng đang mở rate và thư mục làm việc sạch. Đồ thị cho thấy main thêm vùng còn rate thêm giới hạn.',
'After merging I would verify both settings and run the integration checks. The team can keep working from the original feature commit without reconciling a rewritten branch.|Sau khi nhập tôi sẽ xác minh cả hai cấu hình rồi chạy kiểm thử tích hợp. Nhóm có thể làm tiếp từ commit tính năng gốc mà không cần xử lý nhánh đã viết lại.',
'Describe one verification after merging.|Mô tả một phép xác minh sau khi nhập.',
'What changes if rate is private and unpublished?|Nếu rate là nhánh riêng chưa công bố thì điều gì thay đổi?'],
'3.5':[
'Can you tidy these commits for review while keeping the test separate?|Bạn dọn các commit này để duyệt mà vẫn giữ kiểm thử riêng được không?',
'I would save a backup branch first. The log is newest first, whereas the interactive list starts with the oldest commit. The correction belongs with the page even though the test came between them.|Tôi sẽ lưu nhánh dự phòng trước. Nhật ký hiện mới trước, còn danh sách tương tác bắt đầu từ commit cũ nhất. Bản sửa thuộc về trang dù kiểm thử nằm giữa.',
'Afterwards I would check that the first snapshot already contains ready and the second still adds the test.|Sau đó tôi sẽ kiểm bản chụp đầu đã chứa ready và bản thứ hai vẫn thêm kiểm thử.',
'Verify the first snapshot and the separate test.|Xác minh bản đầu và kiểm thử riêng.',
'How would you retry if you folded the wrong commits?|Nếu gộp nhầm commit, bạn sẽ làm lại thế nào?']
}
export function speak(d,number) {
  const [ask,first,last,point,follow] = speech[number].map(s=>s.replace('|','|||'))
  d.ask=ask
  d.answer=[0,1].map(i=>[first,d.answer,last].map(s=>s.split('|||')[i]).join(' ')).join('|||')
  d.rubric.push(point)
  d.follow=follow
  d.why=[d.answer]
}
