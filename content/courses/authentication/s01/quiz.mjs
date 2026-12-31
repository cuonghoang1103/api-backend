/**
 * Authentication · Chương 1 · Quiz (10 câu tình huống trên LabFlow ID, số đo của chương). Slug giữ: auth-1-6-quiz.
 * Đáp án rải: A ×2 (câu 3, 7) · B ×3 (1, 5, 9) · C ×2 (2, 8) · D ×3 (4, 6, 10).
 */
export default {
  title: '1.6 — Quiz: credentials and primitives|||1.6 — Quiz: tín vật và nguyên hàm',
  slug: 'auth-1-6-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu tình huống trên LabFlow ID về Chương 1: tín vật kiểu bearer, Referer, Math.random đoán được, sai lệch modulo, phép đo nói dối, webhook trên thân gốc, lưu digest, khoá HMAC dùng chung, length extension, log lỗi axios — có giải thích từng câu.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Check</span>
<h2>Chapter 1 check</h2>
<p class="lead">Ten scenarios from LabFlow ID, with the numbers you measured in this chapter. Every explanation says why the right answer is right and why the most tempting wrong one is wrong.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say what “bearer” means for lifetime, scope and revocation.</li>
<li>I can generate a token from the CSPRNG and say how many bits it carries.</li>
<li>I can compare secrets without leaking timing — or avoid comparing by looking up a digest.</li>
<li>I can choose between a hash, an HMAC and a signature, and say why encryption is not integrity.</li>
<li>I can name four places a secret leaks with no attacker involved.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Kiểm tra</span>
<h2>Kiểm tra Chương 1</h2>
<p class="lead">Mười tình huống từ LabFlow ID, dùng đúng những con số bạn đã đo trong chương. Câu nào cũng giải thích vì sao đáp án đúng là đúng, và vì sao phương án sai hấp dẫn nhất lại sai.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được "bearer" nghĩa là gì với tuổi thọ, phạm vi và thu hồi.</li>
<li>Tôi sinh được token từ CSPRNG và nói được nó mang bao nhiêu bit.</li>
<li>Tôi so được bí mật mà không rò thời gian — hoặc tránh so bằng cách tra digest.</li>
<li>Tôi chọn được giữa băm, HMAC và chữ ký, và nói được vì sao mã hoá không phải toàn vẹn.</li>
<li>Tôi kể được bốn chỗ bí mật rò ra mà chẳng cần kẻ tấn công nào.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'An’s LabFlow ID session token is copied (from a screenshot of her terminal) and used from Bình’s laptop with a different browser. What does the server do?|||Token phiên LabFlow ID của An bị chép (từ một ảnh chụp terminal) và dùng trên laptop của Bình với trình duyệt khác. Máy chủ làm gì?',
        options: [
          'It rejects the token because the browser and IP address have changed|||Máy chủ từ chối token vì trình duyệt và địa chỉ IP đã đổi',
          'It accepts the token as An\'s identity|||Máy chủ nhận token là danh tính của An',
          'It answers as Bình, because Bình is the one sending the request|||Trả lời như với Bình, vì Bình là người gửi request',
          'It locks An’s account after detecting two devices|||Khoá tài khoản của An sau khi phát hiện hai thiết bị',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: In lesson 1.1 the copied token returned {"you":"An"} from 127.0.0.1 with a Firefox User-Agent; only one extra character produced a 401. Rejecting on IP/User-Agent is tempting but nothing in v0.1 does it, and as a rule it breaks real users (4G, NAT) without stopping a careful thief.|||VI: Ở bài 1.1, token bị chép vẫn trả {"you":"An"} từ 127.0.0.1 với User-Agent Firefox; chỉ khi thêm một ký tự mới ra 401. Từ chối theo IP/User-Agent nghe hấp dẫn nhưng v0.1 không hề làm thế, và nói chung nó làm khổ người dùng thật (4G, NAT) mà không chặn được kẻ trộm cẩn thận.',
      },
      {
        question: 'The reset page http://localhost:4800/reset?token=lfid_reset_… loads an analytics pixel from another origin. No Referrer-Policy is set. In Chromium 156, what Referer does the analytics server receive?|||Trang đặt lại http://localhost:4800/reset?token=lfid_reset_… tải một pixel thống kê từ origin khác. Không đặt Referrer-Policy. Trong Chromium 156, máy chủ thống kê nhận Referer gì?',
        options: [
          'The full reset URL including the query string with the token|||URL đặt lại đầy đủ gồm query string chứa token',
          'No Referer at all|||Không có Referer nào',
          'The origin http://localhost:4800/|||Origin http://localhost:4800/',
          'Only the token, without the path|||Chỉ token, không có đường dẫn',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured in lesson 1.1: default (strict-origin-when-cross-origin) sent only the origin to the third party, while /static/app.js got the full URL and the access log recorded it. The “full URL” answer was the old default; it is still what you get with no-referrer-when-downgrade or unsafe-url, so do not put tokens in URLs.|||VI: Đo ở bài 1.1: mặc định (strict-origin-when-cross-origin) chỉ gửi origin sang bên thứ ba, còn /static/app.js nhận URL đầy đủ và access log ghi lại nó. Đáp án "URL đầy đủ" là mặc định cũ; bạn vẫn gặp nó khi đặt no-referrer-when-downgrade hay unsafe-url, nên đừng đặt token trong URL.',
      },
      {
        question: 'In lesson 1.2, how many raw Math.random() outputs did the demonstration use before the predictions matched?|||Trong bài 1.2, ví dụ dùng bao nhiêu kết quả thô của Math.random() trước khi dự đoán khớp?',
        options: [
          'Four consecutive raw outputs from the generator in the demo|||Bốn kết quả thô liên tiếp từ bộ sinh trong ví dụ',
          'About 2^52 outputs because each number carries 52 random bits|||Khoảng 2^52 kết quả vì mỗi số mang 52 bit ngẫu nhiên',
          'It cannot be predicted without the --random-seed flag|||Không đoán được nếu không có cờ --random-seed',
          'One output is enough, because Math.random is just Date.now()|||Một giá trị là đủ, vì Math.random chỉ là Date.now()',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: The lesson observed five matching predictions after four outputs in its particular runtime. Math.random() is unsuitable for reset tokens. Use a cryptographically secure random source instead.|||VI: Trong môi trường chạy của bài, sau bốn kết quả đầu, cả năm lần dự đoán đều khớp. Math.random() không phù hợp để tạo token đặt lại mật khẩu. Bạn dùng bộ sinh số ngẫu nhiên an toàn cho mật mã.',
      },
      {
        question: 'A 6-digit one-time code is built as six times randomBytes(1)[0] % 10. What is wrong?|||Một mã một lần 6 chữ số được dựng bằng sáu lần randomBytes(1)[0] % 10. Sai ở đâu?',
        options: [
          'The distribution stays uniform because the bytes come from a secure generator|||Phân bố vẫn đều vì các byte đến từ bộ sinh an toàn',
          'It is too slow; use Math.random for codes|||Quá chậm; với mã thì dùng Math.random',
          'A byte has only 8 bits, so the code has 8 bits of entropy|||Một byte chỉ có 8 bit, nên mã chỉ có 8 bit entropy',
          'Some digits occur more often because 256 is not divisible by 10|||Một số chữ số xuất hiện nhiều hơn vì 256 không chia hết cho 10',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Lesson 1.2 counted a million draws: digits 0–5 between 100,371 and 101,778, digits 6–9 between 97,115 and 98,386; randomInt stayed near 100,000 everywhere. “Any arithmetic stays uniform” is the trap, % on a range that does not divide 256 is not uniform. (The code still has about 20 bits; attempt limits matter more, Chapter 7.)|||VI: Bài 1.2 đếm một triệu lần rút: chữ số 0–5 từ 100.371 tới 101.778, 6–9 từ 97.115 tới 98.386; randomInt quanh 100.000 ở mọi chữ số. "Phép tính gì cũng vẫn đều" chính là cái bẫy, % trên một khoảng không chia hết 256 thì không đều. (Mã vẫn có khoảng 20 bit; giới hạn lượt thử quan trọng hơn, Chương 7.)',
      },
      {
        question: 'Your benchmark prints 0.99 ns for === at every position of a 64-character token. What is the right conclusion?|||Phép đo của bạn in 0,99 ns cho === ở mọi vị trí của token 64 ký tự. Kết luận đúng là gì?',
        options: [
          'V8 compares strings in constant time so timingSafeEqual is redundant|||V8 so sánh chuỗi trong thời gian cố định nên timingSafeEqual thừa',
          'The JIT could remove the comparison because the result was unused|||JIT có thể bỏ phép so sánh vì kết quả không được dùng',
          'The CPU cannot measure comparisons of strings shorter than a kilobyte|||CPU không đo được phép so sánh chuỗi ngắn hơn một kilobyte',
          'The clock cannot measure any duration under one microsecond|||Đồng hồ không đo được khoảng thời gian dưới một micro giây',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: With 8 rotating copies and every result counted, the same machine showed 4.61 → 6.56 ns over 64 characters and 4.61 → 38.05 ns over 1,024. “=== is constant-time” is exactly what the lying benchmark tempts you to believe; hrtime is fine because each sample covers a million comparisons.|||VI: Xoay 8 bản sao và đếm mọi kết quả thì cùng máy đó cho 4,61 → 6,56 ns trên 64 ký tự và 4,61 → 38,05 ns trên 1.024. "=== chạy hằng thời gian" đúng là điều phép đo nói dối dụ bạn tin; hrtime đủ chính xác vì mỗi mẫu gồm một triệu phép so.',
      },
      {
        question: 'LabFlow API’s webhook receiver runs express.json() and then verifies the HMAC over JSON.stringify(req.body). Honest requests from LabFlow ID fail with BAD_SIGNATURE. Why?|||Bên nhận webhook của LabFlow API chạy express.json() rồi kiểm HMAC trên JSON.stringify(req.body). Request trung thực từ LabFlow ID vẫn trượt BAD_SIGNATURE. Vì sao?',
        options: [
          'The two services must use different secrets because the parsed JSON matches|||Hai service dùng secret khác nhau vì JSON sau khi đọc khớp nhau',
          'The signature comparison fails because timingSafeEqual rejects hex data|||Phép so chữ ký lỗi vì timingSafeEqual từ chối dữ liệu hex',
          'The timestamp is older than 300 seconds|||Dấu thời gian cũ hơn 300 giây',
          'Serialising the parsed body changes the bytes covered by the signature|||Chuyển body đã đọc về chuỗi làm đổi các byte được ký',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: In lesson 1.3 the same secret and timestamp gave BAD_SIGNATURE on /hooks/parsed and OK on /hooks/raw. A wrong secret is the usual first guess, but the raw receiver proves the secret is right. An old timestamp would say TOO_OLD, not BAD_SIGNATURE.|||VI: Ở bài 1.3 cùng bí mật và dấu thời gian cho BAD_SIGNATURE ở /hooks/parsed và OK ở /hooks/raw. Sai bí mật là phỏng đoán đầu tiên quen thuộc, nhưng bên nhận raw chứng minh bí mật đúng. Dấu thời gian cũ sẽ báo TOO_OLD chứ không phải BAD_SIGNATURE.',
      },
      {
        question: 'How does LabFlow ID store random session tokens for direct lookup without retaining a usable credential in data/db.json?|||LabFlow ID lưu token phiên ngẫu nhiên thế nào để tra cứu trực tiếp mà không giữ thông tin đăng nhập dùng được trong data/db.json?',
        options: [
          'Store a digest and look up the presented token by its SHA-256 digest|||Lưu mã băm rồi tra token gửi lên theo mã băm SHA-256',
          'Store the raw token in an encoded form and look it up by that value|||Lưu token gốc dưới dạng mã hoá có thể đảo rồi tra cứu theo giá trị đó',
          'Store the tokens in plain text but compare them with timingSafeEqual|||Lưu token dạng thô nhưng so bằng timingSafeEqual',
          'Store the raw tokens in a separate sessions table and restrict access to the table|||Lưu token gốc trong bảng sessions riêng rồi hạn chế quyền đọc bảng',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: v0.1 keeps only "digest": "00ce0da2…"; a digest cannot be presented as a session and there is no comparison of secrets left. Plain text + timingSafeEqual fixes timing but not the leaked file. Encryption needs a key on the same server (and CTR is malleable, lesson 1.4). argon2id is pointless for 256 random bits and slow on every request.|||VI: v0.1 chỉ giữ "digest": "00ce0da2…"; digest không trình ra như phiên được và không còn phép so bí mật nào. Lưu thô + timingSafeEqual sửa được chuyện thời gian nhưng không cứu được tệp bị lộ. Mã hoá cần khoá nằm ngay trên máy chủ đó (và CTR sửa được, bài 1.4). argon2id là thừa với 256 bit ngẫu nhiên và chậm ở mọi request.',
      },
      {
        question: 'LabFlow ID signs tokens with HMAC-SHA256, and the billing service gets the same key so it can verify them. What is the real risk?|||LabFlow ID ký token bằng HMAC-SHA256, và dịch vụ billing nhận cùng khoá để kiểm. Rủi ro thật là gì?',
        options: [
          'Billing can recover user passwords because the tokens use a shared key|||Billing có thể lấy lại mật khẩu vì token dùng khoá chung',
          'Billing will verify tokens more slowly than LabFlow ID|||Billing sẽ kiểm token chậm hơn LabFlow ID',
          'Billing can issue tokens with the same secret it uses to verify them|||Billing có thể cấp token bằng cùng secret dùng để xác minh',
          'There is no risk as long as the key is 32 random bytes|||Không rủi ro gì miễn khoá có 32 byte ngẫu nhiên',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Lesson 1.4: the token made by billing “checks out → true … role: LAB_MANAGER”; with Ed25519 billing could verify but signing with the public key threw ERR_CRYPTO_INVALID_KEY_OBJECT_TYPE. The problem is who holds the power to issue, not the strength of HMAC, a 32-byte key does not change who holds it.|||VI: Bài 1.4: token do billing tạo "checks out → true … role: LAB_MANAGER"; với Ed25519 billing kiểm được nhưng ký bằng khoá công khai thì ném ERR_CRYPTO_INVALID_KEY_OBJECT_TYPE. Vấn đề là ai nắm quyền phát token, không phải độ mạnh của HMAC, khoá 32 byte không đổi được việc ai đang cầm nó.',
      },
      {
        question: 'Why does the lesson reject SHA-256 with a secret prefix as a message authentication scheme?|||Vì sao bài học loại cách dùng SHA-256 với tiền tố bí mật để xác thực thông điệp?',
        options: [
          'It fails because the tag must contain the original secret|||Cách này lỗi vì mã xác thực phải chứa secret gốc',
          'It lacks the message authentication guarantees of HMAC|||Cách này thiếu bảo đảm xác thực thông điệp của HMAC',
          'It fails because SHA-256 accepts only fixed-length messages|||Cách này lỗi vì SHA-256 chỉ nhận thông điệp dài cố định',
          'It fails because the same message gets a random tag each time|||Cách này lỗi vì cùng thông điệp cho mã ngẫu nhiên mỗi lần',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: The lesson compared a plain prefixed digest with HMAC. The prefixed digest accepted a modified message in the demo, while HMAC rejected it. Use HMAC for shared-key message authentication (1.4).|||VI: Bài học so sánh mã băm có tiền tố bí mật với HMAC. Trong ví dụ, cách dùng tiền tố chấp nhận thông điệp bị sửa, còn HMAC từ chối. Bạn dùng HMAC để xác thực thông điệp bằng khoá chung (1.4).',
      },
      {
        question: 'A call to a partner API fails and the code runs logger.error({ err }, "payment API failed") with pino. What ended up in the 9,771-byte log line?|||Một lời gọi tới API đối tác thất bại và mã chạy logger.error({ err }, "payment API failed") bằng pino. Dòng log 9.771 byte chứa gì?',
        options: [
          'Only the message "Request failed with status code 500"|||Chỉ câu "Request failed with status code 500"',
          'The request headers appeared with the Authorization value masked by pino|||Header của request có giá trị Authorization đã được pino che',
          'The response body of the partner, nothing about the request|||Thân phản hồi của đối tác, không có gì về request',
          'The partner key appeared five times|||Khoá đối tác xuất hiện năm lần',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Lesson 1.5 counted pk_demo_partner_key_000 five times in that line. pino redacts only the paths you configure, there is no default, which is why the deny-list approach fails and the safe line logs an explicit allow-list: status, code, error.|||VI: Bài 1.5 đếm được pk_demo_partner_key_000 xuất hiện năm lần trong dòng đó. pino chỉ che những đường dẫn bạn cấu hình, không có mặc định nào, nên deny-list thất bại và dòng an toàn log một allow-list rõ ràng: status, code, error.',
      },
    ],
  },
};
