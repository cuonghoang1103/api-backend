export default `
Hai con dấu
Nga đánh số từng lượt kiểm tại quầy. Một biên nhận có hai ô dấu nhưng đôi khi hai số khác nhau. Nga muốn hiểu lần nào bộ đếm tăng.|Nga numbers checks at a desk. A receipt has two stamps that sometimes differ. She wants to trace the counter.
Bạn lần theo hai tham số từ trái sang phải rồi xét lượt gọi tiếp theo.|Trace both parameters left to right, then the next request.
Bạn tìm chỗ bỏ qua cache của yêu cầu.|Find which parameter bypasses the request cache.
Same trả hai số 1 vì dùng chung kết quả. New nhận 1 rồi 2 vì lần sau gọi lại. Nhóm cuối đã gọi same một lần nên nhận hai số 2.|Same returns two ones by sharing a result. New returns 1 then 2 by calling again. The last group already called same, so it gets two twos.
Nếu Nga tưởng hai dấu luôn độc lập, cô sẽ đếm dư lượt kiểm trên biên nhận.|Assuming independent stamps makes Nga overcount checks.
Bạn nên xem phạm vi cache trước khi dùng chung kết quả cho nhiều hàm.|Check cache scope before sharing results across handlers.
Bạn đếm mỗi tham số một lần. Hai tham số có thể dùng chung kết quả.|You count each parameter separately. They can share one result.
Bạn nghĩ cache tồn tại mãi. Nó kết thúc cùng yêu cầu.|You expect permanent caching. It ends with the request.

Tìm khung tranh
Hùng bán khung tranh qua hai màn hình, một để đo kích thước và một để báo giá. Khi khách nhập mã lạ, hai màn hình báo lỗi khác nhau. Hùng muốn chỉ sửa phép tra cứu ở một nơi.|Hung sells frames through two screens for size and price. Unknown codes give different errors. He wants one shared lookup.
Bạn tìm phần chung của hai lượt tra.|Find what both lookups share.
Bạn xem Depends cần hàm tra hay kết quả trả về.|Decide whether Depends needs the function or its result.
FastAPI lấy code từ đường dẫn và gọi find qua Depends, cơ chế cấp dữ liệu cho hàm xử lý. Mã lạ dừng ở 404. Mã đúng đưa dòng kho tới size hoặc cost.|FastAPI passes the path code to find through Depends. Missing codes stop with 404. A matching row reaches size or cost.
Nếu gọi find ngay khi khai đường, mã khách chưa có. Cả hai màn hình có thể mất kết nối vì app không khởi động.|Calling find at registration leaves it without a code. The app may fail to start for both screens.
Bạn nên thử thay find trong bài kiểm để chắc hai đường dùng cùng nguồn.|Override find in a test to confirm both routes use it.
Bạn thêm ngoặc vì muốn gọi hàm. FastAPI cần nhận chính hàm đó.|You add brackets to call find. FastAPI needs the callable itself.
Bạn dùng mã A từ lần thử. Khách hỏi B phải nhận dòng B.|You reuse sample A. A request for B needs its own row.

Mẻ bánh mới
Phương quản lý lò bánh và quầy đóng hộp. Một mẻ có hai nhãn nhưng số trên hộp đôi khi lệch số trên lò. Phương cần hai nơi dùng cùng số cho từng phiếu.|Phuong runs an oven and a packing desk. The box number sometimes differs from the oven label. Each ticket needs one shared batch number.
Bạn vẽ đường đi từ ticket tới bộ đếm.|Trace the dependencies from ticket to the counter.
Bạn tìm điểm chung của hai nhánh.|Locate the shared leaf of both branches.
FastAPI giải các dependency, tức hàm cấp dữ liệu, cho oven và box. Cả hai xin batch nên bộ đếm tăng một lần. Ticket nhận hai số giống nhau.|FastAPI resolves the dependencies for oven and box. Both request batch, so the counter advances once. Ticket gets matching numbers.
Nếu một nhánh tự gọi batch, hộp sẽ mang số khác lò. Nhân viên khó tìm lại mẻ khi có lỗi.|A direct batch call gives the box a different number. Staff cannot trace the batch reliably.
Bạn nên thử hai phiếu liên tiếp để chắc số chỉ dùng chung trong một lượt.|Try consecutive tickets to confirm sharing ends with each request.
Bạn gọi batch trực tiếp để lấy số mới. Lệnh đó bỏ qua cache.|You call batch directly. That bypasses the cache.
Bạn tắt cache để tránh số cũ. Lượt mới vốn đã lấy số mới.|You disable caching to avoid stale values. Each request already gets a fresh number.

Cửa phụ bỏ ngỏ
Long quản lý xưởng và chỉ cho nhân viên xem tồn kho. Đường phụ tùng mới mở lại nhận cả khách ngoài. Long muốn khóa chung cả nhóm để đường thêm sau cũng được bảo vệ.|Long manages a workshop. A new parts route admits visitors. He wants a shared check that also protects future routes.
Bạn xem hai đường được ghép vào ứng dụng qua đâu.|Find where the two routes join the app.
Bạn tìm cách chạy phép kiểm trước mọi hàm trong nhóm.|Find how to run a check before every handler in the group.
Router chạy dependency kiểm thẻ trước khi gọi tools hoặc parts. Header là thông tin đi kèm yêu cầu. Thẻ sai dừng ở 401, còn /docs nằm ngoài nhóm.|The router runs the badge dependency before tools or parts. The header carries the badge. Bad cards stop with 401 and /docs stays outside.
Bản cũ bỏ phép kiểm chung nên người ngoài xem được số phụ tùng. Sửa riêng một đường vẫn để hở đường kia.|The old router has no shared check. Protecting only one route leaves the other open.
Thẻ màu chỉ là dữ liệu giả để luyện. Khi đi làm, bạn cần xác minh danh tính trước khi tin header.|The colour is a training example. Verify identity before trusting a header in production.
Bạn chỉ khóa đường vừa thêm. Các đường khác vẫn cần bảo vệ.|You lock only the new path. Other routes also need protection.
Bạn bắt buộc header ngay khi đọc. Thẻ thiếu sẽ nhận 422 thay vì 401.|You require the header at parsing time. Missing cards get 422 instead of 401.

Chìa khóa chưa trả
Tú phụ trách phòng rửa ảnh và giao chìa khóa cho mỗi lượt lấy phim. Sau vài lần tra mã lạ, chìa khóa không còn đủ. Tú muốn đọc nhật ký để tìm lượt làm mất chìa.|Tu lends keys at a photo lab. After several failed lookups, keys run out. He needs to trace each log.
Bạn theo key tới yield, đọc film rồi quay lại xem key chạy tiếp ở đâu.|Follow key to yield, read film, then trace what happens on return.
Bạn tìm chỗ dọn dẹp khi có lỗi.|Look for cleanup on failure.
Lượt 1 ghi open rồi close. Lượt 0 chỉ ghi open vì lỗi ngắt hàm tại yield. Nhóm cuối gọi 0 rồi 1 nên ghi open, open, close.|Call 1 logs open then close. Call 0 logs only open because the error interrupts yield. Calling 0 then 1 logs open, open, close.
Nếu Tú chỉ thử mã đúng, mọi chìa đều được trả. Khi khách gõ nhầm, người sau phải chờ chìa khóa.|Valid codes return every key. A typo can leave the next customer waiting.
Bạn nên thử một lượt lỗi rồi một lượt thành công trên cùng phiên ứng dụng.|Try a failure followed by success in the same app.
Bạn nghĩ dòng sau yield luôn chạy. Lỗi có thể ngắt nó.|You expect the line after yield to run. An exception can interrupt it.
Bạn chỉ ghi lượt cuối. Nhật ký giữ cả lượt trước trong nhóm.|You record only the last call. The log retains earlier entries in the group.

Kính hiển vi dùng chung
Bảo trực phòng thí nghiệm có một kính hiển vi. Người trước nhập sai mã mẫu rồi đi về, người sau không lấy được kính. Bảo cần ghi nhận cả lúc mượn và trả.|Bao runs a lab with one microscope. A bad sample lookup left the next worker without it. He needs a record of borrowing and release.
Bạn xác định thời điểm nhận và trả kính.|Identify when the microscope is acquired and released.
Bạn tìm khối luôn chạy khi hàm xử lý ném lỗi.|Find a block that runs even on an exception.
Borrow ghi open rồi dùng yield để cấp kính cho sample. Khi hàm kết thúc hoặc ném lỗi, finally ghi close. Lỗi vẫn đi tới FastAPI.|Borrow logs open and yields to sample. On return or failure, finally logs close. The error still reaches FastAPI.
Nếu chỉ đóng sau lượt thành công, mẫu sai làm kính bị giữ. Người tiếp theo không thể bắt đầu.|Closing only on success leaves the microscope busy after a bad sample. The next worker cannot start.
Bạn nên đếm cả lượt mở lẫn đóng sau nhiều lỗi liên tiếp.|Count opens and closes after repeated failures.
Bạn đặt close ngay sau yield. Khi lỗi, dòng đó có thể bị bỏ qua.|You put close after yield. An exception may skip it.
Bạn bắt lỗi để dọn kính rồi bỏ qua. Người gọi sẽ mất câu trả lời 404.|You swallow the error during cleanup. The caller loses the 404.

Chuông đóng cửa
Đào ghi sổ khách vào phòng tranh. Hệ thống gửi xác nhận trước khi sổ được đóng, khiến nhân viên kiểm tra quá sớm. Đào cần thấy đúng thứ tự trong nhật ký.|Dao keeps a gallery register. Confirmation arrives before the book closes. She needs the log to show the correct order.
Bạn tìm lúc hàm xử lý kết thúc và lúc câu trả lời được gửi.|Locate handler completion and response delivery.
Bạn xem phạm vi của dependency quyết định lúc đóng sổ thế nào.|Check how dependency scope controls cleanup.
Register ghi open rồi entry ghi visit và hẹn tác vụ nền. Phạm vi function đóng sổ trước khi gửi. Tác vụ nền ghi sent sau đó.|Register logs open. Entry records visit and schedules background work. Function scope closes the book before sending. The task then logs sent.
Nếu dùng phạm vi mặc định, nhân viên thấy xác nhận trước khi sổ đóng. Thứ tự nhật ký sẽ đảo hai bước cuối.|Default scope puts confirmation before cleanup. The last two log entries switch places.
Bạn nên thử với tác vụ nền thật để phân biệt lúc trả khỏi hàm và lúc gửi xong.|Use a real background task to distinguish returning from sending.
Bạn nghĩ yield luôn đóng ngay khi hàm trả về. Phạm vi mặc định kéo dài hơn.|You expect immediate cleanup. Default scope lasts longer.
Bạn gọi sent ngay trong hàm. Dòng đó sẽ ghi quá sớm.|You call sent inline. That logs too early.

Biên nhận sai
Quầy thu tiền của một bảo tàng gửi khách dòng chữ “đã lưu” ngay khi bấm nút. Hôm kho dữ liệu mất kết nối, khách vẫn nhận dòng chữ đó, còn sổ thì trống. Người viết trước đã bọc lệnh lưu lại để trang không bao giờ hiện lỗi. Bạn hãy sửa để quầy chỉ báo thành công khi đã lưu thật.|A museum till tells visitors their sale was saved. When storage went offline, customers still got receipts and the ledger stayed empty. The old handler hides save errors. Fix it so success means the sale was saved.
Khi commit ném lỗi, lỗi đó dừng lại ở dòng nào?|Where does the error stop when commit fails?
FastAPI biết cách đổi HTTPException thành câu trả lời, miễn là lỗi ra được khỏi hàm của bạn.|FastAPI can turn HTTPException into a reply if the error leaves your handler.
Yêu cầu tới thì session ghi open rồi đưa hàm lưu cho save. Save gọi hàm đó trước. Lưu hỏng thì HTTPException bay ra ngay tại đây, FastAPI đổi nó thành câu 503. Cuối cùng khối finally ghi close, dù vừa rồi có lỗi hay không.|Session logs open and hands the writer to save. Save calls it first. A failed write raises HTTPException and FastAPI sends 503. Finally logs close either way.
Bản cũ bắt lỗi rồi bỏ qua, nên dòng return ngay dưới vẫn chạy. Trang không báo lỗi thật, nhưng khách cầm biên nhận của một lượt bán không hề có trong sổ.|The old code catches and drops the error. The next return still runs. The customer gets a receipt for a sale missing from the ledger.
Có người còn dời lệnh lưu xuống sau yield cho gọn. Chỗ đó cũng quá muộn, vì câu 200 đã được quyết định rồi. Gặp mã như vậy, cứ hỏi một câu. Lệnh lưu hỏng ở đây thì bên gọi có biết không?|Some developers move the save after yield. With default request scope the 200 has already gone out. Ask whether a failed write here would reach the caller.
Bạn giữ try, chỉ thêm một dòng ghi lỗi vào log vì tưởng thế là đủ. Thật ra khách vẫn nhận câu 200.|You keep the catch and log the error. The visitor still gets 200.
Bạn bỏ finally vì lượt chạy thử vẫn ghi close. Thật ra dòng ấy chỉ chạy khi mọi thứ suôn sẻ.|You drop finally after a successful test. Cleanup then runs only on success.

Thẻ vào phòng thu
Khôi trông phòng thu và cấp hai loại thẻ. Người có thẻ A được vào phòng nhưng chỉ người có thẻ B được chỉnh bản phối. Khôi muốn biết màn hình nên báo gì với từng người.|Khoi runs a recording studio. Pass A allows entry but only B can mix audio. He wants the screen to explain each refusal.
Bạn theo person trước rồi mới đọc điều kiện trong mix.|Trace person before checking mix.
Bạn phân biệt thẻ chưa biết với thẻ đã nhận diện nhưng thiếu quyền.|Separate unknown passes from known passes with limited rights.
Lượt thiếu thẻ dừng ở person với 401. Thẻ A qua bước nhận diện nhưng mix trả 403. Thẻ B qua cả hai bước và nhận 200.|No pass stops at person with 401. A passes identification but mix gives 403. B passes both and gets 200.
Nếu màn hình coi mọi lỗi là thiếu thẻ, người có thẻ A sẽ quẹt lại mãi mà vẫn không được chỉnh.|If every error means a missing pass, A holders will keep swiping without gaining access.
Bạn nên thử đủ người lạ, người thiếu quyền và người được phép trên mỗi đường riêng tư.|Test unknown, denied and allowed users on each private route.
Bạn trả 403 cho người chưa có thẻ. Hệ thống chưa biết họ là ai.|You choose 403 without a pass. Identity is still unknown.
Bạn nghĩ thẻ hợp lệ cho mọi quyền. Mix còn kiểm loại thẻ.|You assume a valid pass grants all rights. Mix checks the pass type.

Thẻ nhân viên
Yến quản lý quầy thư viện. Khi nhân viên quẹt thẻ, màn hình cần hiện đúng tên để người trực biết mình đang dùng tài khoản nào. Thẻ lạ và thẻ thiếu phải nhận cùng lời báo.|Yen manages a library desk. Staff need to see whose account is active. Unknown and missing cards should get the same reply.
Bạn tìm nơi chuyển mã thẻ thành tên người.|Find where the card becomes a person's name.
Bạn để hàm kiểm nhận được cả tình huống thiếu header.|Let the check handle a missing header too.
FastAPI đọc X-Card từ header, thông tin kèm yêu cầu. Person tra bảng thẻ rồi cấp tên cho me qua Depends. Không nhận diện được thì dừng ở 401.|FastAPI reads X-Card from the header. Person looks up the card and supplies the name through Depends. Unknown identities stop at 401.
Nếu bắt buộc header ngay lúc đọc, máy quẹt hỏng sẽ nhận 422. Màn hình chờ 401 để nhắc nhân viên quẹt lại.|A required header produces 422 when the reader fails. The screen expects 401 to ask for another swipe.
Thẻ trong bài là dữ liệu giả. Hệ thống thật cần xác minh thẻ trước khi dùng tên.|These are sample cards. A real system must verify the credential before trusting the name.
Bạn nghĩ thiếu header cũng vào person. Khai bắt buộc sẽ chặn trước.|You expect missing headers to reach person. Required headers fail earlier.
Bạn dùng tên mẫu Hoa cho mọi người. Thẻ B phải hiện Kim.|You reuse Hoa for every visitor. Card B should show Kim.

Lịch trực bếp
Bếp trưởng Phú công bố lịch trực mỗi chiều. Phụ bếp cần xem lịch để chuẩn bị nhưng không được phát lịch mới. Phú muốn dùng chung một cách kiểm quyền cho cả hai thao tác.|Phu publishes the kitchen schedule each afternoon. Helpers can read it but cannot publish. Both operations need a common permission check.
Bạn tách phần nhận diện khỏi danh sách vai được phép.|Separate identity from allowed roles.
Bạn xem hàm nào chạy lúc khai đường và hàm nào chạy theo yêu cầu.|Distinguish registration time from request time.
Allow tạo hàm kiểm cho từng tập vai. Khi có yêu cầu, role nhận diện người gọi rồi hàm kiểm so vai với tập đã chọn. Người đủ quyền nhận tên vai.|Allow builds a check for each set of roles. Role identifies the caller, then the check compares the role with the allowed set. Success returns the role.
Nếu dùng cùng danh sách cho cả hai thao tác, phụ bếp có thể phát lịch chưa duyệt. Cả ca sẽ nhận nhầm thông báo.|Using the same list for both operations lets helpers publish an unapproved schedule. The whole shift gets the wrong notice.
Bạn nên thử cùng một thẻ với cả GET và POST.|Try the same badge on both GET and POST.
Bạn nghĩ nhận diện là đủ. Quyền còn tùy thao tác.|You stop at identification. Permission depends on the operation.
Bạn chỉ cho chef đọc vì họ quản lý lịch. Helper cũng cần xem.|You restrict reading to the chef. Helpers need access too.

Bản thu riêng
Ca sĩ Thư mở bản thu của mình trong phòng thu. Khi đổi số trên địa chỉ, cô nghe được bản của người khác. Thư muốn phần mềm giữ kín cả việc bản thu đó có tồn tại hay không.|Thu opens her recording at a studio. Changing the number reveals another singer's work. The app must also hide whether that recording exists.
Bạn theo danh tính đã nhận diện đến dòng dữ liệu tương ứng.|Follow the caller's identity to the stored row.
Bạn so câu trả lời khi thiếu mã và khi sai chủ.|Compare missing and foreign records.
User nhận diện thẻ trước. Track kiểm mã và chủ sở hữu rồi chỉ trả tên bài cho đúng người. Mã lạ và sai chủ đều nhận cùng 404.|User identifies the caller. Track checks the number and owner, then returns the \`title\` only to its owner. Missing and foreign records get the same 404.
Bản cũ chỉ kiểm mã có thật. Thư đổi địa chỉ là thấy tên bài chưa công bố của người khác.|The old handler only checks existence. A changed address reveals another singer's unreleased title.
Bạn nên thử từng người với cả bản thu của mình và của người khác.|Test each user against both their own and someone else's recording.
Bạn tin đăng nhập là đủ. Mỗi bản thu còn có chủ riêng.|You trust login alone. Each recording has an owner.
Bạn trả 403 cho sai chủ để rõ nghĩa. Mã đó tiết lộ bản thu có thật.|You use 403 for clarity. It reveals the recording exists.

Cân ở quầy tái chế
Hà kiểm tra phần mềm cân tại trạm tái chế. Cô muốn thử số đo giả mà không đổi thiết bị đang dùng. Sau bài kiểm, quầy phải đọc lại số đo ban đầu.|Ha tests the recycling scale software. She wants a fake reading without changing hardware. Afterwards the original reading must return.
Bạn theo các thay đổi trong dependency_overrides trước mỗi lượt đọc.|Trace changes to dependency_overrides before each call.
Bạn xem FastAPI dùng hàm nào làm khóa khi tìm bản thay thế.|Find the callable used as the lookup key.
Lượt đầu scale trả 8. Lượt hai dùng hàm thay thế nên nhận 3. Lượt cuối xóa ghi đè trước khi gọi nên lại nhận 8.|The first call reads 8. The override gives 3 on the second. Clearing it before the last call restores 8.
Nếu Hà quên dọn ghi đè, bài kiểm tiếp theo có thể báo sai cân dù thiết bị vẫn ổn.|A leftover override can make the next test report a faulty scale.
Bạn nên dọn phần thay thế ngay cả khi bài kiểm thất bại.|Clean up overrides even when a test fails.
Bạn nghĩ thay hàm không tác động đường đã đăng ký. FastAPI tra ghi đè mỗi lượt.|You expect registration to freeze the function. FastAPI checks overrides per call.
Bạn nghĩ clear xóa luôn hàm gốc. Nó chỉ xóa bản thay thế.|You expect clear to remove the original. It removes the override only.

Cổng có giới hạn
Vân bán vé vào vườn hoa. Mỗi thẻ cho phép hai lượt, nhưng khách đi cùng nhau có thẻ riêng. Vân muốn cổng báo số lượt còn lại sau mỗi lần quẹt.|Van sells garden passes. Each card allows two entries. The gate must show the balance separately for each visitor.
Bạn xem bộ đếm nên sống bao lâu và thuộc về ai.|Decide how long counters live and who owns them.
Bạn tách cấu hình khi tạo đối tượng khỏi phép kiểm khi gọi nó.|Separate setup from the per-call check.
FastAPI gọi đối tượng gate như một hàm. Nó đọc thẻ từ header, kiểm lượt đã dùng rồi tăng bộ đếm riêng. Lượt thứ ba nhận 429.|FastAPI calls gate like a function. It reads the card, checks usage and increments its own count. The third attempt gets 429.
Nếu dùng một bộ đếm chung, người thứ hai có thể bị chặn dù chưa quẹt thẻ lần nào.|A shared counter can block a second visitor before their first entry.
Bạn nên nhớ bộ đếm trong bộ nhớ chỉ thuộc một tiến trình. Nhiều máy cần kho chung.|In-memory counters belong to one process. Several servers need shared storage.
Bạn cộng mọi lượt vì chỉ có một cổng. Mỗi thẻ có hạn mức riêng.|You count all entries because there is one gate. Each card has its own limit.
Bạn chặn khi đã vượt hai lượt. Lượt thứ ba phải bị chặn trước khi tăng.|You block only after exceeding two. The third attempt must fail before incrementing.

Mở cửa đài quan sát
Hiền trực đài quan sát vào ban đêm. Kính thiên văn cần mở một lần khi ca bắt đầu và đóng sau khi khách cuối cùng rời đi. Hiền muốn xem nhật ký qua hai lượt khách.|Hien runs an observatory at night. The telescope should open once at startup and close after the last visitor. She needs a log of two visits.
Bạn xem sự kiện nào thuộc cả ứng dụng và sự kiện nào thuộc từng lượt.|Separate application events from request events.
Bạn tìm phần chạy trước và sau yield của lifespan.|Find what runs before and after the lifespan yield.
Lifespan quản lý thời gian ứng dụng phục vụ. Khi khởi động, nó ghi open. Mỗi view ghi một lượt, rồi lúc dừng ứng dụng mới ghi close.|Lifespan covers the serving period. Startup logs open, each view logs a visit and shutdown logs close.
Nếu mở kính trong từng yêu cầu, Hiền sẽ thấy máy đóng mở liên tục giữa hai lượt khách.|Opening per request would cycle the telescope between visitors.
Bạn nên dùng khối with của TestClient để thử cả khởi động lẫn dừng.|Use the TestClient context to exercise startup and shutdown.
Bạn viết hàm vòng đời rồi nghĩ FastAPI tự tìm thấy. App cần được gắn hàm đó.|You define lifecycle code and expect automatic discovery. Attach it to the app.
Bạn ghi close ngay sau lượt xem. Kính còn phục vụ khách sau.|You close after a visit. The telescope still serves later visitors.

Đồng hồ không nghe bài kiểm
Nam kiểm tra giờ đóng cửa hồ bơi. Anh đặt đồng hồ giả thành 19 giờ nhưng màn hình vẫn báo mở. Nam muốn bài kiểm đổi được giờ mà không phải chờ tới tối.|Nam tests pool closing time. His fake clock says 19 but the display still shows open. He needs to test without waiting until evening.
Bạn xem đồng hồ được đọc lúc nạp tệp hay lúc có khách.|Find whether the clock runs at import or on request.
Bạn xem FastAPI có cơ hội thay hàm clock trước khi gọi không.|Check whether FastAPI can replace clock before calling it.
FastAPI tìm clock qua Depends, cơ chế cấp giá trị cho hàm. Pool nhận giờ của lượt hiện tại rồi so với 18. Bài kiểm có thể thay nguồn giờ.|FastAPI resolves clock through Depends. Pool compares the supplied hour with 18. A test can replace the clock.
Bản cũ gọi clock lúc khai hàm nên giữ nguyên 12 giờ. Nam đổi đồng hồ giả vẫn thấy hồ mở.|The old default calls clock at definition time and keeps noon. Changing the fake clock has no effect.
Bạn nên thử ngay trước và đúng giờ đóng cửa để bắt lỗi lệch một giờ.|Test just before and exactly at closing time.
Bạn gọi clock trong giá trị mặc định vì nghĩ mỗi lượt sẽ gọi lại. Python tính mặc định một lần.|You call clock in the default. Python evaluates it once.
Bạn cho phép đúng 18 giờ vì chưa qua giờ đóng. Hồ đóng từ 18 giờ.|You allow 18 because it is not later. The pool closes at 18.

Quầy phục trang
Hương nhận trả phục trang sau buổi diễn. Một nghệ sĩ có thể tra nhầm đồ của bạn diễn, còn nhân viên đôi khi bấm trả hai lần. Hương cần kiểm chủ sở hữu và trả phiên làm việc kể cả khi từ chối.|Huong handles costumes after a show. Performers may look up another person's item and staff may return one twice. She needs ownership checks and reliable cleanup.
Bạn vẽ thứ tự nhận diện, mở phiên, tra đồ và cập nhật.|Map identification, session opening, lookup and update.
Bạn xem hai đường có thể dùng chung phép kiểm chủ sở hữu ở đâu.|Find where both routes can share an ownership check.
Person kiểm thẻ trước khi session mở phiên. Find dùng kho do store cấp để tra mã và chủ. View trả tên, còn \`give_back\` kiểm đã trả chưa. Cuối cùng phiên được đóng.|Person checks the card before session opens. Find checks the code and owner in the injected store. View returns the name and \`give_back\` checks the return flag. The session closes.
Nếu chỉ kiểm chủ khi xem, nghệ sĩ vẫn có thể trả nhầm đồ của người khác. Kho sẽ báo món đồ đã về dù nó còn ở sân khấu.|Checking ownership only on reads lets performers return another person's item. The inventory then shows a false return.
Bạn nên thay kho trong bài kiểm để thử cả hai đường với cùng dữ liệu mới.|Override the store and test both routes with new records.
Bạn chỉ kiểm mã có tồn tại. Món đồ còn phải đúng chủ.|You check existence alone. Ownership matters too.
Bạn gọi store trực tiếp để lấy kho. Bài kiểm không thay được nguồn này.|You call store directly. Tests cannot replace that source.

Chuyển sách giữa kệ
Thủ thư Oanh chuyển sách từ kệ A sang B theo từng nhóm. Nếu thiếu một mã hoặc kho từ chối lưu, Oanh cần cả nhóm giữ nguyên vị trí. Người đọc chỉ được xem danh sách kệ.|Oanh moves books from shelf A to B in batches. A missing code or failed write must leave the whole batch untouched. Readers can only view the shelves.
Bạn theo dữ liệu từ lúc kiểm quyền tới khi báo đã chuyển.|Trace the batch from permission checks to confirmation.
Bạn tìm chỗ tạo bản mới trước khi gọi hàm lưu.|Find where to build a copy before calling the writer.
Sau khi kiểm vai, session cấp hàm lưu cho move. Move kiểm mọi mã, tạo bản mới rồi lưu. Thành công mới trả số mã khác nhau và giờ. Phiên luôn được đóng khi đã mở.|After the role check, session supplies a writer. Move validates all codes, builds a copy and saves it. Success returns the distinct count and hour. Open sessions always close.
Nếu sửa kho trước khi lưu, Oanh nhận 503 nhưng danh sách đã đổi. Người đọc sẽ đi tìm sách sai kệ.|Changing stock before saving leaves a changed list after 503. Readers may look on the wrong shelf.
Bạn nên giả lập lỗi lưu rồi đọc lại danh sách bằng đường công khai.|Simulate a failed write and read the public list again.
Bạn cập nhật từng cuốn ngay khi tìm thấy. Mã sai cuối nhóm sẽ làm thay đổi dở dang.|You update books as you find them. A late failure leaves a partial move.
Bạn đếm số phần tử gửi lên. Một mã lặp chỉ tính một lần.|You count submitted entries. Repeated codes count once.
`;
