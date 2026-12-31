import { bai, h, p, loi, soDo, mau, chay, link } from './_chung.mjs';

export const baiHoc = bai({
  lead: ["LabFlow’s API runs out of memory when several students upload images at once. The team wants browsers to send files directly to private storage. A reviewer asks what prevents one student from replacing another student’s work. You’ll design a short-lived upload grant, decide what the storage service can enforce and check what arrives before publishing it.", "API LabFlow hết bộ nhớ khi nhiều học viên cùng tải ảnh lên. Đội muốn trình duyệt gửi tệp thẳng vào kho riêng. Người duyệt hỏi điều gì ngăn một học viên ghi đè bài của người khác. Bạn sẽ thiết kế quyền tải lên ngắn hạn, xác định việc kho có thể thi hành và kiểm tra tệp nhận được trước khi công bố."],
  noiDung: [
    h("A ticket for one object", "Vé dành cho một đối tượng"),
    p("A presigned URL is a request that a server authorises in advance. Think of a warehouse ticket specifying one compartment, one operation and an expiry time. The browser gets the ticket and sends the bytes to storage. The application retains control over who receives a ticket while avoiding the cost of relaying every byte through its own process.", "URL ký trước (presigned URL) là yêu cầu được máy chủ cấp phép trước. Bạn hình dung một phiếu gửi đồ ghi đúng một ngăn, một thao tác và thời hạn. Trình duyệt nhận phiếu rồi gửi dữ liệu tới kho. Ứng dụng vẫn quyết định ai được nhận phiếu mà tránh phải chuyển tiếp từng byte qua tiến trình của mình."),
    soDo("A[Browser requests permission] --> B[API checks user and chooses key]\n  B --> C[Browser uploads to private storage]\n  C --> D[API verifies and publishes]", "A[Trình duyệt xin phép] --> B[API kiểm người dùng và chọn khoá]\n  B --> C[Trình duyệt tải vào kho riêng]\n  C --> D[API xác minh và công bố]"),
    p("The server can sign locally with credentials already available to it. Obtaining or refreshing those credentials may itself involve a network request. The storage service then checks the signed request against the authority of the signing identity. Anyone who obtains the URL may be able to use it during its lifetime, even without the application login that originally earned it.", "Máy chủ có thể ký cục bộ bằng thông tin xác thực đã có. Việc nhận hoặc làm mới thông tin ấy có thể cần yêu cầu mạng. Sau đó dịch vụ lưu trữ kiểm yêu cầu đã ký theo quyền của danh tính ký. Bất kỳ ai có URL đều có thể dùng trong thời hạn hiệu lực dù không có phiên đăng nhập ứng dụng từng giúp nhận URL."),
    h("Read the lifetime and the signed fields", "Đọc hạn dùng và trường đã ký"),
    p("With AWS Signature Version 4, the URL carries information about the signing algorithm and credential identifier. X-Amz-Date records the signing time and X-Amz-Expires gives the lifetime in seconds. X-Amz-SignedHeaders identifies headers covered by the signature. Keep the full URL out of logs and support tickets because its query string contains usable authorisation material.", "Với AWS Signature Version 4, URL mang thông tin về thuật toán ký và mã nhận diện thông tin xác thực. X-Amz-Date ghi thời điểm ký còn X-Amz-Expires cho biết hạn dùng tính bằng giây. X-Amz-SignedHeaders xác định các tiêu đề được chữ ký bao phủ. Bạn giữ URL đầy đủ ngoài log và phiếu hỗ trợ vì chuỗi truy vấn chứa thông tin cấp quyền có thể sử dụng được."),
    p("Suppose the API issues a ticket at 10:00:00 for 120 seconds and the signing session expires at 10:01:15. The earlier deadline wins, leaving only 75 seconds to start the request. A retry after expiry needs a fresh grant. Choose the lifetime from expected client behaviour and check the provider’s rules for a transfer already in progress.", "Giả sử API cấp vé lúc 10:00:00 với hạn 120 giây, còn phiên ký hết hạn lúc 10:01:15. Mốc sớm hơn quyết định nên chỉ còn 75 giây để bắt đầu yêu cầu. Thử lại sau khi hết hạn cần quyền mới. Bạn chọn thời hạn theo hành vi dự kiến của trình khách và kiểm quy tắc của nhà cung cấp cho lượt truyền đang diễn ra."),
    p("A presigned URL generally lacks a convenient individual revocation switch. Changing the signer’s permissions or revoking credentials can affect other requests too. Short expiry limits exposure, but a bearer may be able to repeat the operation before expiry. Design the publication step so a repeated upload cannot replace a verified image.", "URL ký trước thường không có công tắc tiện lợi để thu hồi riêng từng chiếc. Đổi quyền bên ký hoặc thu hồi thông tin xác thực cũng có thể ảnh hưởng yêu cầu khác. Hạn ngắn giảm thời gian lộ nhưng người giữ URL có thể lặp lại thao tác trước khi hết hạn. Bạn thiết kế bước công bố sao cho lượt tải lặp lại không thay được ảnh đã xác minh."),
    h("What can the signature enforce?", "Chữ ký thi hành được điều gì?"),
    p("Start with an allowlist of media types, such as JPEG, PNG and WebP. Reject a declared size outside the permitted range before signing. A request for a profile image should not authorise a multi-gigabyte upload. The limit below is an application choice of five mebibytes, which is 5,242,880 bytes.", "Bạn bắt đầu bằng danh sách loại nội dung được phép như JPEG, PNG và WebP. Trước khi ký, từ chối kích thước khai báo ngoài khoảng cho phép. Yêu cầu tải ảnh đại diện không nên cấp quyền tải tệp nhiều gigabyte. Giới hạn dưới đây do ứng dụng chọn là năm mebibyte, tức 5.242.880 byte."),
    p("For a signed PUT, verify that the intended headers actually appear in the signed header list and that the client sends matching values. In particular, browsers control Content-Length, so a server-side size check alone cannot guarantee a storage-side limit. Test the exact SDK, client and provider combination. Where supported, an S3 presigned POST policy can enforce a content-length range.", "Với PUT đã ký, bạn xác minh tiêu đề dự kiến thực sự nằm trong danh sách đã ký và trình khách gửi giá trị khớp. Đặc biệt, trình duyệt kiểm soát Content-Length nên riêng phép kiểm kích thước phía máy chủ chưa bảo đảm giới hạn ở kho. Bạn thử đúng tổ hợp thư viện, trình khách và nhà cung cấp. Nơi có hỗ trợ, chính sách POST ký trước của S3 có thể áp khoảng chiều dài nội dung."),
    p("A useful integration test sends a small approved image, then repeats the test with a changed signed header and with an expired grant. Record which component rejected each request. An application rejection before signing and a storage rejection after signing tell you about different controls. Use a harmless test object and clean it up afterwards.", "Phép thử tích hợp hữu ích là gửi ảnh nhỏ đã duyệt rồi thử lại với tiêu đề đã ký bị đổi và với quyền đã hết hạn. Bạn ghi thành phần nào từ chối từng yêu cầu. API từ chối trước khi ký và kho từ chối sau khi ký cho biết hai lớp kiểm soát khác nhau. Bạn dùng đối tượng thử vô hại rồi dọn sau khi xong."),
    p("For an R2 design using PUT, check the stored object’s actual size before accepting it and limit the rate of ticket issuance. If the system must prevent oversized transfers before they reach storage, choose a mechanism that enforces the limit during upload. A later rejection still leaves the cost of receiving and temporarily storing the data.", "Với thiết kế R2 dùng PUT, bạn kiểm kích thước thật của đối tượng trong kho trước khi nhận và giới hạn tần suất cấp vé. Nếu hệ thống bắt buộc chặn tệp quá lớn trước khi tới kho, bạn chọn cơ chế thi hành giới hạn ngay lúc tải. Từ chối về sau vẫn để lại chi phí nhận và lưu tạm dữ liệu."),
    loi("A developer signs the declared Content-Type and assumes the bytes must be a valid image. A file can carry an image label and contain unrelated material. Check the file signature, decode the image under resource limits and generate a fresh output before serving it.", "Có bạn ký Content-Type khai báo rồi tưởng dữ liệu chắc chắn là ảnh hợp lệ. Tệp có thể mang nhãn ảnh nhưng chứa nội dung khác. Bạn kiểm dấu hiệu định dạng đầu tệp, giải mã ảnh với giới hạn tài nguyên và tạo bản mới trước khi phục vụ."),
    h("Choose the object name on the server", "Chọn tên đối tượng ở máy chủ"),
    p("A browser can suggest a display filename, but the storage key belongs to the server. Derive the owner from the authenticated session and generate a fresh identifier, such as a random UUID. Use an extension from the approved type map. That way a caller cannot select an existing object belonging to another account.", "Trình duyệt có thể đề xuất tên để hiển thị, nhưng khoá lưu trữ do máy chủ quyết định. Bạn lấy chủ sở hữu từ phiên đã xác thực rồi sinh mã mới như UUID ngẫu nhiên. Phần mở rộng lấy từ bảng loại đã duyệt. Nhờ vậy bên gọi không thể chọn đối tượng hiện có thuộc tài khoản khác."),
    p("The following JSON represents an application record before the upload. The owner comes from the session and the pending key belongs to this one request. The type and length are expectations for later verification. The expiry controls the upload grant, while the pending state tells the application that the image is still unavailable for publication.", "JSON sau biểu diễn bản ghi ứng dụng trước khi tải. Chủ sở hữu lấy từ phiên và khoá chờ thuộc đúng yêu cầu này. Loại và chiều dài là giá trị dự kiến để kiểm về sau. Thời hạn kiểm soát quyền tải lên, còn trạng thái chờ cho ứng dụng biết ảnh chưa được công bố."),
    mau("json", "{\n  \"owner\":\"student-a\",\n  \"key\":\"pending/student-a/example-id.webp\",\n  \"type\":\"image/webp\",\n  \"bytes\":204800,\n  \"expiresIn\":120,\n  \"state\":\"pending\"\n}"),
    h("From pending to published", "Từ chờ duyệt tới công bố"),
    p("For an image feature like the one proposed for cuongthai.com, the browser checks the file early for useful feedback. The API repeats the checks, verifies the user and records a pending upload before issuing the URL. The signing role needs permission to write only to the pending area. A separate confirmation service reads from there and writes verified images to a different location.", "Với tính năng tải ảnh như thiết kế đề xuất cho cuongthai.com, trình duyệt kiểm tệp sớm để báo lỗi kịp thời. API kiểm lại, xác minh người dùng và ghi lượt tải đang chờ trước khi cấp URL. Vai trò ký chỉ cần quyền ghi vùng chờ. Dịch vụ xác nhận riêng đọc từ đó rồi ghi ảnh đã xác minh sang nơi khác."),
    p("At confirmation, check ownership again and process the exact bytes that passed validation. Re-encoding can remove embedded metadata such as EXIF location information. Serve the new image from a separate media origin with the correct content type and a nosniff header to discourage browser type guessing. Keep the original pending file private.", "Lúc xác nhận, bạn kiểm lại chủ sở hữu và xử lý đúng dữ liệu đã qua xác minh. Mã hoá lại ảnh có thể loại siêu dữ liệu nhúng như vị trí chụp trong EXIF. Bạn phục vụ ảnh mới từ nguồn media riêng với loại nội dung đúng và tiêu đề nosniff để hạn chế trình duyệt tự đoán loại. Tệp gốc đang chờ vẫn giữ riêng tư."),
    p("If the browser closes after uploading, the confirmation may never arrive. A lifecycle rule can expire abandoned objects under the pending prefix after a suitable interval. Reconcile the application records as well, and log the upload identifier, actor and outcome without storing the signed link.", "Nếu trình duyệt đóng sau khi tải, yêu cầu xác nhận có thể không bao giờ tới. Quy tắc vòng đời (lifecycle rule) có thể cho đối tượng bỏ dở dưới tiền tố chờ hết hạn sau khoảng phù hợp. Bạn đối soát cả bản ghi ứng dụng rồi ghi mã lượt tải, người thực hiện và kết quả mà không lưu đường dẫn đã ký."),
  ],
  may: true, phut: 30,
  viec: [
    ["Save as upload.js and run with Node. The script uses a fixed test identity and sequential fixture names so you can compare runs. It performs no signing or upload.", "Lưu thành upload.js rồi chạy bằng Node. Script dùng danh tính thử cố định và tên mẫu tuần tự để bạn so các lượt chạy. Script không ký hay tải tệp."],
    ["Add cases for one byte, exactly five mebibytes and a fractional size. Explain why a supplied key has no effect on the output.", "Thêm trường hợp một byte, đúng năm mebibyte và kích thước có phần lẻ. Bạn giải thích vì sao khoá gửi kèm không tác động đến kết quả."],
    ["Draw the confirmation path and mark where to check ownership, actual length and decoded image content. Decide how to handle a second confirmation for the same record.", "Vẽ đường xác nhận rồi đánh dấu nơi kiểm chủ sở hữu, chiều dài thật và nội dung ảnh đã giải mã. Bạn quyết định cách xử lý lần xác nhận thứ hai cho cùng bản ghi."],
  ],
  giai: [
    chay(`const requests = JSON.parse(
  '[' +
  '  {' +
  '    "type": "image/webp",' +
  '    "bytes": 204800,' +
  '    "key": "other/cover"' +
  '  },' +
  '  {' +
  '    "type": "image/svg+xml",' +
  '    "bytes": 900' +
  '  },' +
  '  {' +
  '    "type": "image/png",' +
  '    "bytes": 5242881' +
  '  },' +
  '  {' +
  '    "type": "image/jpeg",' +
  '    "bytes": 0' +
  '  }' +
  ']'
);
const extensions = new Map([
  ["image/webp","webp"], ["image/png","png"], ["image/jpeg","jpg"]
]);
const owner = "student-a";
for (const [index, request] of requests.entries()) {
  const extension = extensions.get(request.type);
  if (!extension) console.log("reject type");
  else if (!Number.isSafeInteger(request.bytes) || request.bytes < 1 ||
           request.bytes > 5 * 1024 * 1024) console.log("reject size");
  else console.log("pending/" + owner + "/test-" + index + "." + extension);
}`, "pending/student-a/test-0.webp\nreject type\nreject size\nreject size"),
    p("Only the WebP request passes. The two boundary sizes should pass and the fractional value should fail. In production, replace the fixture number with a fresh server-generated UUID. A repeated confirmation should return the existing verified result without publishing new bytes from the pending location.", "Chỉ yêu cầu WebP được qua. Hai kích thước ở biên phải qua còn giá trị lẻ phải bị từ chối. Khi dùng thật, bạn thay số thứ tự mẫu bằng UUID mới do máy chủ sinh. Xác nhận lặp lại nên trả kết quả đã kiểm trước đó mà không công bố dữ liệu mới từ vùng chờ."),
  ],
  tuKiem: [
    [["Which expiry matters?", "Hạn nào quyết định?"], ["The earlier of the grant and signing session deadlines limits use. A retry may therefore need a new URL sooner than expected.", "Mốc sớm hơn giữa hạn vé và hạn phiên ký giới hạn việc sử dụng. Vì vậy lần thử lại có thể cần URL mới sớm hơn dự kiến."]],
    [["Does a signed type prove image content?", "Loại đã ký có chứng minh nội dung ảnh?"], ["It binds the declared header. You still need to decode the stored bytes before publishing them.", "Chữ ký ràng buộc tiêu đề khai báo. Bạn vẫn cần giải mã dữ liệu trong kho trước khi công bố."]],
    [["Why use a pending prefix?", "Vì sao dùng tiền tố chờ?"], ["It separates unverified uploads from published images. It also gives a lifecycle rule a narrow cleanup target.", "Nó tách tệp chưa kiểm khỏi ảnh đã công bố. Quy tắc vòng đời cũng có đích dọn hẹp."]],
    [["Can a ticket be reused?", "Vé có thể dùng lại không?"], ["A valid link may allow repeated requests before expiry. Protect the verified copy from later changes to the pending object.", "Link hợp lệ có thể cho phép yêu cầu lặp lại trước khi hết hạn. Bạn bảo vệ bản đã kiểm khỏi thay đổi sau đó ở đối tượng chờ."]],
  ],
  phongVan: [
    [["Why upload directly?", "Vì sao tải thẳng?"], ["“I’d keep authentication and key selection in the API, but send the bytes straight to storage. That reduces load on the API while keeping the bucket private.”", "“Em giữ xác thực và chọn khoá ở API nhưng gửi dữ liệu thẳng tới kho. Cách ấy giảm tải API mà vẫn giữ bucket riêng tư.”"]],
    [["How would you enforce a size limit?", "Bạn thi hành giới hạn kích thước thế nào?"], ["“I’d verify what the storage service enforces with the actual browser. Where a signed upload policy supports a range I’d use it, and I’d still check the stored length before publication.”", "“Em kiểm kho thực sự thi hành được gì với trình duyệt đang dùng. Nơi chính sách tải lên đã ký hỗ trợ khoảng kích thước thì em dùng, rồi vẫn kiểm chiều dài trong kho trước khi công bố.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-3-3-ma-hoa", "3.3 — Encryption at rest and in transit: what it protects and what it does not", "3.3 — Mã hoá lúc lưu và lúc truyền: bảo vệ được gì và không bảo vệ được gì"),
  lien: [
    link("cloud-aws", "aws-2-4-presigned", "Presigned requests", "Yêu cầu ký trước"),
    link("cloud-aws", "aws-1-5-role-sts", "Temporary credentials", "Thông tin xác thực tạm"),
  ],
});
