import { bai, code } from './s03-bai.mjs';

const example = `
UPDATE booking_contact
SET wrapped_key = $1, key_version = $2, revision = revision + 1
WHERE booking_id = $3 AND key_version = $4 AND revision = $5
RETURNING booking_id;
`;

export default bai({
  title: "7.2 — Encryption in transit and at rest: TLS, disks, buckets, columns and key management|||7.2 — Mã hoá khi truyền và khi lưu: TLS, đĩa, bucket, cột dữ liệu và quản lý khoá",
  slug: 'vhl-7-2-ma-hoa',
  description: "Chọn lớp mã hoá theo nơi có thể lộ dữ liệu. Dùng AES-256-GCM để bọc khoá, đổi khoá bọc và kiểm tra tính toàn vẹn của bản ghi.",
  file: 'ma-hoa.mjs',
  output: `
read_after_rotation true
changed_byte rejected true
wrong_row rejected true
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">An engineer restores a database dump for a rehearsal. The production disk was encrypted, yet the restored contact column is readable on the test machine. The disk did exactly what the team asked it to do. The team had expected the protection to travel with the export.</p>
<p>You will decide where encryption belongs, explain which copies it protects and rotate a wrapping key without rewriting every booking. You will also check that a changed byte or ciphertext copied to another booking is rejected.</p>
<h3>Follow the plaintext</h3>
<p>A browser sends a booking to a gateway over TLS. The gateway reads the request and opens a second connection to the application. If the second connection is plain HTTP, the first protected connection ends at the gateway. Draw each hop and mark where plaintext is available.</p>
<pre><code class="language-text">Browser → TLS → gateway → TLS → app → TLS → database
                 reads it        reads it      stores ciphertext
                                  ↓
                          key service over TLS</code></pre>
<p>TLS protects the connection in transit. Check the identity of the peer as well as the presence of encryption. For internal calls, test that a client refuses a certificate for the wrong service. A connection that accepts any certificate gives the operator too little evidence about the destination.</p>
<p>A disk encrypted at rest protects a copy of the storage medium under the assumed key controls. A running database can still read its files. A logical export made by that database can contain plaintext. Object storage encryption similarly protects stored objects while an authorised download may return readable data.</p>
<h3>When the field needs its own protection</h3>
<p>For a contact field, the application can encrypt the value before sending it to the database. A dump now carries the encrypted value. A person who can read the dump still needs access to the key service to recover the contact. An application identity with both permissions can still read it, so restrict and monitor that identity.</p>
<p>Article 12 of Vietnam's Law 91/2025/QH15 treats encrypted personal data as personal data. The organisation chooses suitable encryption and decryption for its processing, subject to special rules where applicable. Encryption does not remove the need to control access and retention.</p>
<p>Updated 31 December 2026. This is background for engineers and does not replace legal advice. Search by document number in the <a href="https://vbpl.moj.gov.vn/">national legal database</a>.</p>
<p>A field encrypted with a fresh random nonce will no longer support an ordinary search for a fragment of the address. Decide whether the search is really needed. If only the sender needs the address, a delivery reference may be enough for everyone else.</p>
<h3>An envelope for each record</h3>
<p>Imagine sealing a document in a small box and locking the box key in a cabinet. The document key is the data encryption key, or DEK. The cabinet key is the key encryption key, or KEK. In a managed key service, often called a KMS, the application can request wrapping and unwrapping without taking the cabinet key home.</p>
<p>Keep the encrypted data, wrapped key, algorithm, key version and the values needed for verification together. Keep the master key outside the database. In the lab the keys live in one process so you can see the steps. A production service needs a separate boundary around the master key.</p>
<p>AES-256-GCM provides encryption and an authentication tag. The nonce, called an IV in the code, must be unique for each use of a given key. The additional authenticated data, or AAD, binds the ciphertext to the booking and field. The recipient must supply the same context when it opens the record.</p>
<h3>Rotate and check the envelope</h3>
<p>The Node script creates fresh keys and a synthetic address. It encrypts the address with a data key, wraps that key under version one and opens the envelope. It then wraps the same data key under version two. The original encrypted body is left alone.</p>
<p>Save the code as <code>ma-hoa.mjs</code> and run the command below.</p>
<!-- lab -->
<p>The first line confirms that the new envelope opens the original body. The second confirms that the changed copy was rejected. The last check uses the unchanged body with a different booking context. It also fails. The values inside the envelope vary on every run. The checks should remain true.</p>
<p>The code releases the decrypted result only after final verification succeeds. In a streaming implementation, take care that a caller cannot use partial output before the authentication tag has been checked. The test changes a copy of the synthetic record and never touches another system.</p>
<h3>Putting it into a real system</h3>
<p>The following SQL is an example of the conditional update used by a rotation worker. The application has already asked the key service to unwrap the old data key and wrap it with the new key. It supplies the new envelope as a parameter. The database receives no plaintext key.</p>
<!-- real -->
<p>The version check protects a concurrent update. If no row returns, reread the record before deciding whether to retry. Keep the record revision separate from the key version so an edit to the address cannot be overwritten by a worker holding an old copy.</p>
<p>If a million records need rewrapping and the worker handles 200 per second, the job takes 5,000 seconds, or eighty-three minutes and twenty seconds at that rate. Measure key service latency and retries. Confirm that old backups remain readable under the approved recovery policy before retiring the old key.</p>
<p>A useful rotation rehearsal starts with a copy of an old envelope and a newly written one. Give the reader the same access it will have after the change. Verify both results and check that the original ciphertext is unchanged. If the key service is unavailable, record the error and leave the old envelope in place rather than storing a partially updated record.</p>
<h3>Common mistakes</h3>
<p>A team stores the key in the same backup as the encrypted fields so recovery will be easier. Anyone with that backup can now open both. Test recovery with a separately protected key path and record who can authorise it.</p>
<p>Another team switches the writer to a new version and immediately destroys the old key. A reader that encounters an old envelope can no longer open it. Deploy readers that understand both versions first. Count remaining old records and test restoration before retirement.</p>
<h3>When volume grows tenfold</h3>
<p>A remote key service call per row can make a large export slow and expensive. Avoid decrypting fields that the export does not need. If you cache unwrapped keys, define a short lifetime and a narrow scope. Check the effect of revocation and measure how many requests reach the key service during a restart.</p>
<h3>Abuse and defence</h3>
<p>A compromised worker with broad decryption rights can expose many records. Limit each service to its purpose and log the identity, key reference and result of each sensitive operation. Avoid recording the plaintext. Test that the reporting role cannot request decryption of contact fields.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> Which pieces change when the wrapping key is rotated in the lab?</p>
<details><summary>See the result</summary><p>The wrapping key, envelope and version change. The data key and encrypted body stay the same. The first output line verifies the old body with the new envelope.</p></details>
<p><strong>Advanced.</strong> Add a test that changes one byte of a copied authentication tag.</p>
<details><summary>One solution</summary><p>Copy body.tag into a new Buffer, change its first byte and pass a record containing that copy to open with the original context. The result should be rejected. Leave the original tag intact for comparison.</p></details>
<p><strong>LabFlow.</strong> Choose a contact field and draw the path from the browser to the backup. Mark every plaintext boundary. Define who can unwrap the key and how you would verify recovery after rotation.</p>
<h3>Check your understanding</h3>
<p>1. Which layer protects the internal connection? A. Disk encryption. B. TLS on that hop. C. A backup policy.</p>
<details><summary>Answer</summary><p>B protects the connection. A protects stored media and C governs copies.</p></details>
<p>2. Which key encrypts the contact itself? A. The service name. B. The wrapping key. C. The data key.</p>
<details><summary>Answer</summary><p>C encrypts the body. B protects the data key. A is an identifier.</p></details>
<p>3. Why bind the booking ID to the record? A. To detect a wrong context. B. To shorten the ciphertext. C. To remove the key.</p>
<details><summary>Answer</summary><p>A explains the third test. B and C are not functions of authenticated context.</p></details>
<p>4. When can the old key be retired? A. As soon as a new key exists. B. After checking all required copies. C. Before testing restoration.</p>
<details><summary>Answer</summary><p>B protects recovery. A and C can strand old data.</p></details>
<h3>At an interview</h3>
<p><strong>“The disk is encrypted. Why encrypt a column?”</strong></p>
<p>“I'd ask who can read a logical export. If the dump must travel without contact details being readable, I'd encrypt the field before it reaches the database and keep the key service separate.”</p>
<p><strong>“How do you rotate without downtime?”</strong></p>
<p>“I'd make readers understand both versions, change new writes and rewrap old keys in batches. I'd verify old backups and count remaining envelopes before retiring the old key.”</p>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-3-bi-mat">Lesson 7.3</a> the application needs a safe way to prove its identity to that key service.</p>
`,
  vi: `
<p class="lead">Một kỹ sư phục hồi tệp sao lưu để diễn tập. Đĩa hệ thống thật đã mã hoá mà cột liên hệ vẫn đọc được trên máy thử. Đĩa làm đúng việc được giao. Cả đội tưởng lớp bảo vệ ấy sẽ đi theo tệp xuất.</p>
<p>Bạn sẽ chọn nơi đặt lớp mã hoá, giải thích bản nào được bảo vệ và xoay khoá bọc mà không phải ghi lại mọi lượt đặt. Bạn cũng sẽ thử đổi một byte và chép bản mã sang lượt đặt khác để thấy phép kiểm từ chối.</p>
<h3>Lần theo chỗ có bản rõ</h3>
<p>Trình duyệt gửi lượt đặt tới cổng qua TLS. Cổng đọc yêu cầu rồi mở kết nối thứ hai tới ứng dụng. Nếu đoạn sau dùng HTTP thường, kết nối được bảo vệ đầu tiên đã kết thúc ở cổng. Vẽ từng chặng và đánh dấu nơi có bản rõ.</p>
<pre><code class="language-text">Trình duyệt → TLS → cổng → TLS → ứng dụng → TLS → CSDL
                    đọc được       đọc được      lưu bản mã
                                     ↓
                              dịch vụ khoá qua TLS</code></pre>
<p>TLS bảo vệ kết nối khi truyền. Bạn cần kiểm danh tính đầu bên kia cùng với việc mã hoá. Với cuộc gọi nội bộ, thử xem bên gọi có từ chối chứng thư của dịch vụ khác không. Chấp nhận mọi chứng thư thì khó biết dữ liệu thực sự đi đâu.</p>
<p>Mã hoá đĩa khi lưu bảo vệ bản sao thiết bị lưu trữ trong điều kiện khoá được kiểm soát. Cơ sở dữ liệu đang chạy vẫn đọc được tệp. Bản xuất logic do nó tạo có thể chứa bản rõ. Với kho đối tượng cũng vậy, dữ liệu lưu được mã hoá nhưng người có quyền tải có thể nhận bản đọc được.</p>
<h3>Khi một trường cần lớp bảo vệ riêng</h3>
<p>Với trường liên hệ, ứng dụng có thể mã hoá trước khi gửi xuống cơ sở dữ liệu. Tệp sao lưu giờ mang bản mã. Người đọc tệp còn cần quyền tới dịch vụ khoá để lấy lại địa chỉ. Danh tính ứng dụng có cả hai quyền vẫn đọc được, nên bạn phải giới hạn và theo dõi danh tính ấy.</p>
<p>Điều 12 Luật 91/2025/QH15 quy định dữ liệu cá nhân đã mã hoá vẫn là dữ liệu cá nhân. Tổ chức chọn cách mã hoá và giải mã phù hợp với hoạt động xử lý, có tính đến quy định riêng nếu áp dụng. Mã hoá xong vẫn cần kiểm quyền và thời hạn lưu.</p>
<p>Cập nhật ngày 31/12/2026. Đây là kiến thức nền cho người làm kỹ thuật, không thay cho tư vấn của luật sư. Tra số hiệu văn bản trên <a href="https://vbpl.moj.gov.vn/">Cơ sở dữ liệu quốc gia về văn bản pháp luật</a>.</p>
<p>Trường mã hoá với giá trị ngẫu nhiên mới mỗi lần sẽ khó tìm một đoạn địa chỉ bằng truy vấn thông thường. Hỏi xem có thật sự cần tính năng ấy không. Nếu chỉ bên gửi cần địa chỉ, những người khác có thể dùng mã gửi thư.</p>
<h3>Một phong bì cho mỗi bản ghi</h3>
<p>Hình dung bạn khoá tài liệu trong hộp nhỏ rồi cất chìa hộp vào tủ. Chìa hộp là khoá mã hoá dữ liệu (data encryption key, DEK). Chìa tủ là khoá bọc khoá (key encryption key, KEK). Với dịch vụ quản lý khoá (KMS), ứng dụng có thể yêu cầu bọc và mở mà không mang chìa tủ về.</p>
<p>Giữ bản mã, khoá đã bọc, thuật toán, phiên bản khoá và các giá trị cần để kiểm tra cùng nhau. Giữ khoá chính bên ngoài cơ sở dữ liệu. Trong lab, khoá nằm trong một tiến trình để bạn thấy các bước. Dịch vụ thật cần ranh giới riêng bảo vệ khoá chính.</p>
<p>AES-256-GCM vừa mã hoá vừa tạo thẻ xác thực. Giá trị dùng một lần (nonce), gọi là IV trong mã, phải duy nhất với mỗi lần dùng cùng khoá. Dữ liệu xác thực bổ sung (AAD) gắn bản mã với lượt đặt và trường cụ thể. Bên nhận phải cung cấp đúng ngữ cảnh khi mở.</p>
<h3>Xoay và kiểm phong bì</h3>
<p>Mã Node tạo các khoá mới và địa chỉ giả. Nó mã hoá địa chỉ bằng khoá dữ liệu, bọc khoá ấy bằng bản một rồi mở ra. Sau đó mã bọc lại cùng khoá dữ liệu bằng bản hai. Phần nội dung đã mã hoá vẫn nguyên.</p>
<p>Lưu mã thành <code>ma-hoa.mjs</code> rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Dòng đầu xác nhận phong bì mới mở được nội dung cũ. Dòng hai cho biết bản sao bị đổi đã bị từ chối. Phép kiểm cuối dùng nội dung nguyên vẹn với ngữ cảnh lượt đặt khác, cũng thất bại. Giá trị trong phong bì thay đổi mỗi lần chạy, còn các phép kiểm đều phải đúng.</p>
<p>Mã chỉ trả kết quả giải mã sau khi kiểm xong. Nếu xử lý theo luồng, chú ý đừng cho bên gọi dùng phần đã giải mã trước lúc kiểm thẻ xác thực. Bài thử chỉ sửa bản sao của dữ liệu giả.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Câu SQL dưới đây minh hoạ cách worker xoay khoá cập nhật có điều kiện. Ứng dụng đã yêu cầu dịch vụ khoá mở khoá dữ liệu cũ và bọc lại bằng khoá mới. Nó truyền phong bì mới làm tham số. Cơ sở dữ liệu không nhận khoá dạng rõ.</p>
<!-- real -->
<p>Kiểm phiên bản để tránh đè thay đổi đồng thời. Không có dòng trả về thì đọc lại trước khi quyết định thử tiếp. Tách phiên bản bản ghi khỏi phiên bản khoá để worker cầm bản cũ không ghi đè địa chỉ vừa sửa.</p>
<p>Một triệu bản ghi cần bọc lại, mỗi giây làm được 200 thì mất 5.000 giây, tức tám mươi ba phút hai mươi giây. Đo độ trễ dịch vụ khoá và số lần thử lại. Trước khi cho khoá cũ nghỉ, kiểm bản sao lưu cũ còn đọc được theo chính sách phục hồi đã duyệt.</p>
<p>Buổi diễn tập nên có một phong bì cũ và một bản vừa ghi. Cho bên đọc đúng quyền sẽ có sau khi đổi. Kiểm cả hai kết quả và so xem bản mã gốc còn nguyên không. Nếu dịch vụ khoá mất liên lạc, ghi lỗi và giữ phong bì cũ, tránh lưu bản cập nhật dở.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội cất khoá cùng tệp sao lưu với các trường mã hoá để dễ cứu. Ai có tệp ấy giờ mở được cả hai. Thử phục hồi qua đường lấy khoá được bảo vệ riêng và ghi ai có quyền duyệt.</p>
<p>Đội khác chuyển bên ghi sang bản mới rồi huỷ khoá cũ ngay. Bên đọc gặp phong bì cũ sẽ không mở được. Triển khai bên đọc hiểu cả hai phiên bản trước. Đếm bản ghi cũ còn lại và thử phục hồi trước khi ngừng dùng khoá.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Mỗi dòng gọi dịch vụ khoá qua mạng một lần có thể làm tệp xuất lớn rất chậm và tốn tiền. Tránh giải mã trường không cần cho bản xuất. Nếu giữ khoá đã mở trong bộ đệm, đặt hạn ngắn và phạm vi hẹp. Kiểm tác dụng khi thu hồi và đo lượng gọi dịch vụ khoá lúc khởi động lại.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Worker bị chiếm quyền mà được giải mã rộng có thể làm lộ nhiều bản ghi. Giới hạn dịch vụ theo mục đích. Ghi danh tính, mã khoá và kết quả thao tác nhạy cảm, tránh ghi bản rõ. Thử xem vai làm báo cáo có yêu cầu giải mã trường liên hệ được không.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Xoay khoá bọc trong lab thì phần nào thay đổi?</p>
<details><summary>Xem kết quả</summary><p>Khoá bọc, phong bì và số phiên bản thay đổi. Khoá dữ liệu và nội dung mã hoá giữ nguyên. Dòng đầu kiểm nội dung cũ với phong bì mới.</p></details>
<p><strong>Nâng cao.</strong> Thêm phép thử đổi một byte ở bản sao thẻ xác thực.</p>
<details><summary>Xem cách làm</summary><p>Chép body.tag sang Buffer mới, đổi byte đầu rồi truyền bản ghi có bản sao ấy vào open với ngữ cảnh cũ. Kết quả phải bị từ chối. Giữ thẻ gốc để so.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn trường liên hệ và vẽ đường đi từ trình duyệt tới bản sao lưu. Đánh dấu chỗ có bản rõ, ai được mở khoá và cách kiểm phục hồi sau xoay.</p>
<h3>Tự kiểm tra</h3>
<p>1. Lớp nào bảo vệ kết nối nội bộ? A. Mã hoá đĩa. B. TLS ở đoạn ấy. C. Chính sách sao lưu.</p>
<details><summary>Đáp án</summary><p>B bảo vệ kết nối. A bảo vệ nơi lưu, C quản lý bản sao.</p></details>
<p>2. Khoá nào mã hoá địa chỉ? A. Tên dịch vụ. B. Khoá bọc. C. Khoá dữ liệu.</p>
<details><summary>Đáp án</summary><p>C mã hoá nội dung. B bảo vệ khoá dữ liệu. A chỉ là tên.</p></details>
<p>3. Vì sao gắn mã lượt đặt vào bản ghi? A. Phát hiện sai ngữ cảnh. B. Rút ngắn bản mã. C. Bỏ khoá.</p>
<details><summary>Đáp án</summary><p>A giải thích phép kiểm thứ ba. B và C không phải tác dụng của ngữ cảnh xác thực.</p></details>
<p>4. Bao giờ ngừng dùng khoá cũ? A. Ngay khi có khoá mới. B. Sau khi kiểm các bản cần giữ. C. Trước khi thử phục hồi.</p>
<details><summary>Đáp án</summary><p>B bảo vệ khả năng phục hồi. A và C có thể làm dữ liệu cũ không đọc được.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Đĩa đã mã hoá, vì sao còn mã hoá cột?”</strong></p>
<p>“Em sẽ hỏi ai đọc được tệp xuất logic. Nếu tệp cần đi nhiều nơi mà địa chỉ phải được giữ kín, em mã hoá trước khi ghi xuống cơ sở dữ liệu và tách dịch vụ khoá.”</p>
<p><strong>“Xoay khoá không gián đoạn thế nào?”</strong></p>
<p>“Em cho bên đọc hiểu hai phiên bản, đổi lượt ghi mới rồi bọc lại khoá cũ theo lô. Em thử bản sao lưu cũ và đếm phong bì còn lại trước khi cho khoá nghỉ.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-3-bi-mat">Bài 7.3</a>, ứng dụng cần cách xác minh danh tính với dịch vụ khoá.</p>
`,
});
