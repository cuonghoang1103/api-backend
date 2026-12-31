/**
 * 6.6 — Kiểm tra Chương 6 (soạn 24/11/2026, agent mgo). 10 câu, mỗi câu dựa trên một output chạy thật của Bài 6.1–6.5.
 * Phân bố đáp án: A ×2 (3, 7) · B ×3 (1, 5, 10) · C ×3 (2, 6, 9) · D ×2 (4, 8).
 */
export default {
  title: '6.6 — Chapter 6 quiz|||6.6 — Kiểm tra Chương 6',
  slug: 'mgo-6-6-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười tình huống từ Chương 6: bộ đếm 4 tiến trình và xung đột ghi tự thử lại, giỏ hàng đọc–tính–ghi mất món, updateMany bị ngắt rồi chạy lại cộng hai lần, hai transaction ghi cùng tài liệu, callback chạy hàng trăm lần, quên session, giới hạn 60 giây, wtimeout nghĩa là "không biết", rollback sau chuyển dự phòng, read concern majority và session nhân quả.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Quiz</span>
<h2>Chapter 6 check: transactions and consistency</h2>
<p class="lead">Ten situations, each based on output you ran in Lessons 6.1–6.5. These are the bugs that lose money and orders in production — and the questions senior engineers ask in interviews. Read every explanation, including for questions you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>For any write, I can say whether it touches one document or several, and what a crash in the middle leaves behind.</li>
<li>I can implement optimistic locking and an idempotent batch job.</li>
<li>I can write a transaction with every operation on the session, and I know what withTransaction retries.</li>
<li>I can explain why a w: 1 write can disappear after a failover, and what a write concern timeout means.</li>
<li>I can choose read concern and read preference for a screen, and explain causal consistency.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Kiểm tra</span>
<h2>Kiểm Chương 6: transaction và tính nhất quán</h2>
<p class="lead">Mười tình huống, mỗi câu dựa trên một output bạn đã chạy ở Bài 6.1–6.5. Đây là những lỗi làm mất tiền và mất đơn ở production — và cũng là câu hỏi các kỹ sư lâu năm đặt khi phỏng vấn. Hãy đọc mọi lời giải thích, kể cả câu bạn làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Với mọi lệnh ghi, tôi nói được nó chạm một hay nhiều tài liệu, và một sự cố ở giữa để lại gì.</li>
<li>Tôi cài được khoá lạc quan và một tác vụ lô idempotent.</li>
<li>Tôi viết được transaction với mọi thao tác mang session, và biết withTransaction thử lại cái gì.</li>
<li>Tôi giải thích được vì sao một lần ghi w: 1 có thể biến mất sau chuyển dự phòng, và hết thời gian chờ write concern nghĩa là gì.</li>
<li>Tôi chọn được read concern và read preference cho một màn hình, và giải thích được nhất quán nhân quả.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 720,
    questions: [
      {
        question: 'In the lab, four processes increment n from zero 2,000 times each with $inc. What did the count and writeConflicts show?|||Trong lab, bốn tiến trình dùng $inc tăng n từ 0, mỗi bên 2.000 lần. Số đếm và writeConflicts cho thấy gì?',
        options: [
          'Fewer than 8,000 because increments are lost|||Dưới 8.000 vì mất lượt tăng',
          '8,000 with conflicts retried internally|||8.000 với xung đột được thử lại nội bộ',
          '8,000 with no possible write conflicts|||8.000 vì không thể có xung đột ghi',
          'Fewer than 8,000 because every conflict fails|||Dưới 8.000 vì mọi xung đột đều gây lỗi',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: A single update on a single document is atomic, and outside a transaction WiredTiger retries write conflicts internally — the client never sees them. The lab measured n = 8,000 while metrics.operation.writeConflicts rose by thousands: correct, but a hot document is a queue.|||VI: Một lệnh cập nhật trên một tài liệu là nguyên tử, và ngoài transaction WiredTiger tự chạy lại các xung đột ghi — client không bao giờ thấy. Lab đo được n = 8.000 trong khi metrics.operation.writeConflicts tăng hàng nghìn: đúng, nhưng tài liệu nóng là một hàng đợi.',
      },
      {
        question: 'Four processes each add 50 items to a cart by findOne → compute the new items and total in JavaScript → updateOne({ _id }, { $set: { items, tong } }). The cart ends with fewer than 200 items. What is the standard fix when the rule must stay in application code?|||Bốn tiến trình, mỗi tiến trình thêm 50 món vào giỏ bằng findOne → tính items và tổng mới bằng JavaScript → updateOne({ _id }, { $set: { items, tong } }). Cuối cùng giỏ có ít hơn 200 món. Cách sửa chuẩn khi luật phải nằm ở mã ứng dụng là gì?',
        options: [
          'Use $set with majority write concern for every update|||Dùng $set với write concern majority cho mỗi update',
          'Read with majority read concern before computing the total|||Đọc với read concern majority trước khi tính tổng',
          'Match the version read, increment it and retry on mismatch|||Lọc theo phiên bản đã đọc rồi tăng, thử lại nếu lệch',
          'Add a unique index on the item code|||Thêm index unique cho mã hàng',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: The blind write-back overwrites items added by others between the read and the write (lost update). With a version in the filter, a stale write matches nothing; the versioned cart in the lab ended with exactly 200 items and v = 200 after a few retries per process. Write and read concerns do not help: this is about concurrency on one primary.|||VI: Lần ghi lại mù quáng đè mất món người khác vừa thêm giữa lúc đọc và lúc ghi (lost update). Có phiên bản trong bộ lọc thì lần ghi đã cũ không khớp gì; giỏ có phiên bản trong lab kết thúc đúng 200 món và v = 200 sau vài lần thử lại mỗi tiến trình. Write/read concern không giúp gì: đây là chuyện đồng thời trên một primary.',
      },
      {
        question: 'A job increments diem on 300,000 students using updateMany outside a transaction. It times out twice with MaxTimeMSExpired. What state is possible?|||Job tăng diem của 300.000 sinh viên bằng updateMany ngoài transaction. Job hết hạn hai lần với MaxTimeMSExpired. Trạng thái nào có thể xảy ra?',
        options: [
          'Some students may have gained zero, one or two points|||Có sinh viên có thể được cộng 0, 1 hoặc 2 điểm',
          'All students keep their original scores after rollback|||Mọi sinh viên giữ điểm gốc sau rollback',
          'Every student gains exactly one point after retry|||Mỗi sinh viên được cộng đúng một điểm sau khi thử lại',
          'Only the second attempt can change any scores|||Chỉ lần thử thứ hai có thể đổi điểm',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Each document is updated atomically but the command is not: interrupted, it leaves the documents it already changed. $inc is not idempotent, so the rerun gave some students a second point (the lab showed diem 2). The fix — updateMany({ dot: { $ne: "cong-T11" } }, { $inc, $set: { dot: "cong-T11" } }) in a loop — ended with exactly 300,000 students at 1 point.|||VI: Từng tài liệu được sửa nguyên tử nhưng cả lệnh thì không: bị ngắt, nó để lại các tài liệu đã sửa. $inc không idempotent, nên lần chạy lại cho một số học sinh thêm điểm thứ hai (lab cho thấy diem 2). Cách sửa — updateMany({ dot: { $ne: "cong-T11" } }, { $inc, $set: { dot: "cong-T11" } }) trong vòng lặp — kết thúc với đúng 300.000 học sinh 1 điểm.',
      },
      {
        question: 'In the lab, transaction 1 has updated A without committing. What happens when transaction 2 updates A?|||Trong lab, transaction 1 đã cập nhật A nhưng chưa commit. Transaction 2 cập nhật A thì sao?',
        options: [
          'Transaction 2 waits until transaction 1 commits|||Transaction 2 chờ đến khi transaction 1 commit',
          'Both transactions succeed and the last commit wins|||Cả hai transaction thành công và commit cuối thắng',
          'Transaction 1 aborts so transaction 2 can proceed|||Transaction 1 bị huỷ để transaction 2 chạy tiếp',
          'Transaction 2 gets a write conflict and must retry|||Transaction 2 gặp xung đột ghi và phải thử lại',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: In MongoDB the first writer wins: the second transaction gets WriteConflict at once, with the error label telling the driver the whole transaction may be retried. A plain write outside any transaction, by contrast, waits — the lab\'s ordinary update waited until its own 1.5 s limit expired.|||VI: Trong MongoDB người ghi trước thắng: transaction thứ hai nhận WriteConflict ngay, kèm nhãn lỗi báo cho driver rằng có thể chạy lại cả transaction. Ngược lại, một lệnh ghi thường ngoài transaction thì chờ — lệnh cập nhật thường trong lab đã chờ tới hết giới hạn 1,5 giây của nó.',
      },
      {
        question: '40 concurrent orders through session.withTransaction: 30 committed, 10 out of stock — and the callback counter shows several hundred runs. What is the real risk this number reveals?|||40 đơn đồng thời qua session.withTransaction: 30 đơn commit, 10 hết hàng — và bộ đếm callback cho thấy vài trăm lần chạy. Con số này làm lộ rủi ro thật nào?',
        options: [
          'Every callback run commits a separate order|||Mỗi lần chạy callback commit một đơn riêng',
          'External side effects in the callback can repeat|||Tác động bên ngoài trong callback có thể lặp lại',
          'Every failed callback permanently reduces stock|||Mỗi callback thất bại đều làm giảm tồn kho vĩnh viễn',
          'The driver skips all stock checks on retry|||Driver bỏ mọi kiểm tra tồn kho khi thử lại',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Each conflict aborts the losing transaction and withTransaction runs the callback again; database effects are discarded on abort, so the data was exactly right (30 orders, stock 0/0). Effects outside the database are not discarded — nine retries means nine emails.|||VI: Mỗi xung đột huỷ transaction thua và withTransaction chạy lại callback; tác dụng trong database bị bỏ khi huỷ, nên dữ liệu đúng tuyệt đối (30 đơn, kho 0/0). Tác dụng ngoài database thì không bị bỏ — chín lần thử lại là chín email.',
      },
      {
        question: 'With implicit session propagation disabled, only the wallet update receives { session }. The journal insert succeeds and the transaction aborts. What remains?|||Khi tắt truyền session ngầm, chỉ update ví nhận { session }. Insert nhật ký thành công rồi transaction abort. Còn gì?',
        options: [
          'Neither change survives the abort|||Không thay đổi nào còn sau abort',
          'Both changes survive the abort|||Cả hai thay đổi còn sau abort',
          'Only the journal entry remains|||Chỉ còn dòng nhật ký',
          'Only the wallet update remains|||Chỉ còn cập nhật ví',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Without { session } an operation is not part of the transaction; nothing warns you. The lab showed wallet 100,000 with a journal line saying −50,000 — books that do not match. Worse, an operation without the session that touches a document the transaction wrote waits for the transaction and hangs (MaxTimeMSExpired in the lab).|||VI: Không có { session } thì thao tác không thuộc transaction; không có gì cảnh báo bạn. Lab cho thấy ví 100.000 trong khi nhật ký ghi −50.000 — sổ sách không khớp. Tệ hơn, một thao tác không session chạm tài liệu mà transaction đã ghi sẽ chờ transaction và treo (MaxTimeMSExpired trong lab).',
      },
      {
        question: 'In the lab, an 8-second external call delays commit past the 3-second transaction lifetime. What did commit return?|||Trong lab, gọi API ngoài mất 8 giây làm commit vượt hạn transaction 3 giây. Commit trả gì?',
        options: [
          'NoSuchTransaction because the server aborted it|||NoSuchTransaction vì server đã huỷ',
          'Success because the limit applies only to reads|||Thành công vì giới hạn chỉ áp dụng cho đọc',
          'Success with a warning in the server log|||Thành công kèm cảnh báo trong log server',
          'WriteConcernFailed because the API timed out|||WriteConcernFailed vì API quá hạn',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: A background task aborts transactions older than transactionLifetimeLimitSeconds to protect the cache; the later commit finds no transaction (NoSuchTransaction, labelled TransientTransactionError) and the write never happened. External calls, user confirmations and slow file loops do not belong inside a transaction.|||VI: Một tác vụ nền huỷ các transaction già hơn transactionLifetimeLimitSeconds để bảo vệ cache; lệnh commit sau đó không tìm thấy transaction (NoSuchTransaction, nhãn TransientTransactionError) và lần ghi chưa từng xảy ra. Gọi bên ngoài, chờ người dùng xác nhận, vòng lặp đọc tệp chậm không thuộc về bên trong transaction.',
      },
      {
        question: 'The secondaries cannot replicate. insertOne({ _id: "D-MAJ" }, { writeConcern: { w: "majority", wtimeout: 2000 } }) returns WriteConcernFailed. What is the correct interpretation?|||Các secondary không nhân bản được. insertOne({ _id: "D-MAJ" }, { writeConcern: { w: "majority", wtimeout: 2000 } }) trả về WriteConcernFailed. Cách hiểu đúng là gì?',
        options: [
          'The primary rejected the insert before writing anything|||Primary từ chối insert trước khi ghi dữ liệu',
          'The primary rolled back the write at the timeout|||Primary rollback lượt ghi ngay khi hết hạn',
          'The majority confirmed the write despite the timeout|||Đa số đã xác nhận lượt ghi dù hết hạn',
          'The write may lack majority confirmation|||Lượt ghi có thể chưa đủ xác nhận majority',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: wtimeout only means "not enough confirmations in time". The lab\'s primary held D-MAJ right after the error; after the failover D-MAJ was among the rolled-back documents. Treating it as failed creates duplicates, treating it as saved may lose data; an idempotency key handles both outcomes.|||VI: wtimeout chỉ có nghĩa "không đủ xác nhận kịp lúc". Primary trong lab đang giữ D-MAJ ngay sau lỗi; sau chuyển dự phòng D-MAJ nằm trong số tài liệu bị rollback. Coi là thất bại thì sinh bản trùng, coi là đã lưu thì có thể mất dữ liệu; một idempotency key xử lý được cả hai kết quả.',
      },
      {
        question: 'What did the old primary’s rollback file contain in the failover lab?|||File rollback của primary cũ chứa gì trong lab failover?',
        options: [
          'Only writes acknowledged by the new primary|||Chỉ lượt ghi được primary mới xác nhận',
          'All writes made since the previous checkpoint|||Mọi lượt ghi từ checkpoint trước',
          'Writes absent from the new majority|||Lượt ghi thiếu ở đa số mới',
          'Only writes with majority acknowledgement|||Chỉ lượt ghi đã được đa số xác nhận',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: The old primary undid every write that the majority side did not have: D-W1-1, D-W1-2, D-W1-3 (acknowledged with w: 1) and D-MAJ (timed out). The cluster kept D0 and D-MOI. Majority-acknowledged writes are on a majority, so every possible new primary has them.|||VI: Primary cũ hoàn tác mọi lần ghi mà phía đa số không có: D-W1-1, D-W1-2, D-W1-3 (đã xác nhận với w: 1) và D-MAJ (hết giờ chờ). Cụm giữ D0 và D-MOI. Lần ghi được xác nhận majority nằm trên đa số, nên mọi primary mới có thể có đều có nó.',
      },
      {
        question: 'Replication is stopped. On the primary, local returns price 200 but majority returns 100; a read from a secondary inside a causally consistent session that just wrote 300 times out instead of returning 100. Why?|||Nhân bản đang dừng. Trên primary, local trả giá 200 còn majority trả 100; một lần đọc từ secondary trong session nhân quả vừa ghi 300 thì hết giờ thay vì trả 100. Vì sao?',
        options: [
          'Majority reads always see the newest value on the primary|||Đọc majority luôn thấy giá trị mới nhất trên primary',
          'Majority reads see committed data and causal reads wait for the last write|||Đọc majority thấy dữ liệu đã commit, đọc causal chờ lượt ghi cuối',
          'Causal reads always return the secondary’s current local value|||Đọc causal luôn trả giá trị local hiện tại của secondary',
          'Causal sessions require linearizable reads on every member|||Phiên causal yêu cầu đọc linearizable trên mọi thành viên',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: 200 exists only on the primary and would be rolled back by a failover, so majority returns 100. The causal session carries the cluster time of its write; the secondary has not reached it and waits (afterClusterTime) — once replication resumed, the same pattern read 301 from a secondary immediately. Without a session the secondary answered 100 at once, with no error.|||VI: 200 chỉ có trên primary và sẽ bị rollback nếu chuyển dự phòng, nên majority trả 100. Session nhân quả mang thời điểm cụm của lần ghi; secondary chưa tới đó nên chờ (afterClusterTime) — khi nhân bản chạy lại, cùng cách đó đọc được 301 từ secondary ngay. Không có session thì secondary trả 100 tức thì, không lỗi gì.',
      },
    ],
  },
};
