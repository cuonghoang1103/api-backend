/**
 * Authentication — Progress Test 1 (Mục 0 → Chương 4).
 *
 * Đề tự soạn, bám sát `content/courses/authentication/s00-intro.mjs` …
 * `s04-jwt.mjs`. 30 câu trắc nghiệm + 2 câu lập trình làm ngay trong phòng thi.
 *
 * ⚠️ MỌI con số, mọi chuỗi băm, mọi độ dài và mọi mã lỗi trong đề này đều được
 * ĐO THẬT trên **Node.js v22.21.0** (macOS, darwin arm64, 10/09/2026), chỉ bằng
 * `node:crypto` và `node:http` — không gói ngoài nào, không gọi ra Internet,
 * không đụng `.env`, không đụng cơ sở dữ liệu. Mọi "khoá" trong đề hoặc sinh
 * tại chỗ bằng `generateKeyPairSync` rồi vứt đi, hoặc là chuỗi GIẢ ghi rõ là
 * giả. Không có khối PEM nào được in ra — đề chỉ mô tả bằng lời.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * ⚠️ SÁU CHỖ MÁY KHÁC GIÁO TRÌNH (đo lại 10/09/2026, đề THEO MÁY)
 * ────────────────────────────────────────────────────────────────────────────
 *
 * 1. Bài 2.2 gọi `crypto.scrypt(pw, salt, 64, { N: 2**15, r: 8, p: 1 })` mà
 *    KHÔNG đặt `maxmem`, rồi trình bày nó như một cấu hình chạy được. Trên
 *    Node 22 lệnh đó NÉM ngay:
 *        ERR_CRYPTO_INVALID_SCRYPT_PARAMS
 *        Invalid scrypt params: error:030000AC:digital envelope routines::
 *        memory limit exceeded
 *    Lý do: 128·N·r = 128 × 32768 × 8 = 33.554.432 byte = ĐÚNG 32 MiB, mà trần
 *    `maxmem` mặc định cũng đúng 32 MB. Thêm `maxmem: 64 * 1024 * 1024` thì
 *    chạy. Câu 11 hỏi đúng chỗ này và theo MÁY.
 *
 * 2. Bài 2.3 nói `Buffer.from('mật'.normalize('NFD'), 'utf8').length` là 8.
 *    Đo thật: **7**. (NFC là 5 byte / 3 code point, NFD là 7 byte / 5 code
 *    point — ba con số kia trong bài đều đúng, chỉ con số 8 là sai.) Câu 16
 *    in nguyên bốn số đo thật.
 *
 * 3. Bài 2.2 nói `'mật khẩu rất dài của tôi'` dài 33 byte UTF-8. Đo thật:
 *    **34** byte / 24 ký tự. Đề không hỏi con số ấy (câu 14 hỏi cơ chế), nhưng
 *    ghi lại ở đây để người sau khỏi đo lại.
 *
 * 4. Bài 1.2 gọi `Math.random().toString(36).slice(2)` là "chuỗi mười một ký
 *    tự", và chính ví dụ nó in ra — `k3f9a1x7bqz2` — dài **12**. Đo 200.000
 *    lượt trên Node 22: độ dài trải từ 7 tới 14, trong đó 11 ký tự chỉ chiếm
 *    70,6% (141.180 lượt), 10 ký tự 26,3%, 12 ký tự 2,4%. Câu 5 dùng đúng bảng
 *    đo này.
 *
 * 5. Bài 1.4 in `1b4f0e9851971998e732078544c96b36c3d01cedf7caa332359d6f1d835
 *    67014` là kết quả của `sha256('xin chao')`. Đo thật:
 *    `f9b197ffdaa45e4fb217f865fe3a2bd8efab8d0a3faf6eb8acb04564decd0b27`.
 *    Đề không hỏi giá trị băm của chuỗi đó.
 *
 * 6. Bài 2.1, khối `GROUP BY bam` được giới thiệu là một bảng băm SHA-256,
 *    nhưng hàng giữa — `e10adc3949ba59abbe56e057f20f883e…` — là **MD5 của
 *    '123456'**, không phải SHA-256 của gì cả; mà hàng đầu `8d969eef…` ĐÃ là
 *    SHA-256 của đúng chuỗi '123456'. Hàng ba `5e884898da28047151d0e56f8dc
 *    62927…` thì đúng: SHA-256 của 'password'. Nghĩa là bảng ấy có một hàng
 *    MD5 lọt vào giữa hai hàng SHA-256, và nó trùng mật khẩu với hàng đầu. Ý
 *    của bài (không muối thì mật khẩu giống nhau ra băm giống nhau) vẫn đúng;
 *    chỉ dữ liệu minh hoạ là sai. Câu 12 hỏi cơ chế, không hỏi dãy hex.
 *
 * Ngoài ra, bài 4.1 nói token mẫu dài 268 ký tự và in payload có khoá `role`.
 * Đo thật: token ấy dài **235** ký tự (36 + 154 + 43) và khoá là `vaiTro`.
 * Chỗ này đã ghi trong `AUTHENTICATION-FE.mjs`; đề PT1 đúc token của riêng nó.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * Cân vị trí đáp án (đếm bằng lệnh dưới đây):
 *     { '0': 7, '1': 8, '2': 8, '3': 7 }   → A 7 · B 8 · C 8 · D 7
 *
 *   node -e "import('./content/exams/AUTHENTICATION-PT1.mjs').then(m=>{const d={};m.default.exams[0].questions.filter(q=>!q.language).forEach(q=>q.correctIndexes.forEach(c=>d[c]=(d[c]||0)+1));console.log(d)})"
 * ────────────────────────────────────────────────────────────────────────────
 *
 * Hai câu lập trình đều CHẠY THẬT và khớp `expectedOutput` từng dòng; cả hai
 * đã chạy ba lượt rồi diff để chắc kết quả không phụ thuộc thời gian hay số
 * cổng. Câu 32 dựng máy chủ `node:http` thật và gọi chính nó bằng `fetch`, nên
 * nó **`closeAllConnections()` trước `close()`** — thiếu dòng đó thì tiến trình
 * treo vì `fetch` của Node giữ keep-alive.
 *
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/AUTHENTICATION-PT1.mjs --apply
 */
import { B, EX, code, c, RUBRIC_CODE, ptInstructions, mcq, codeQ } from './_lib/authentication-exam-kit.mjs';

export default {
  course: { slug: 'authentication' },
  exams: [
    {
      kind: 'FE',
      code: 'PT1',
      source: 'SAMPLE',
      sortOrder: 1,
      title: B(
        'Progress Test 1 — Section 0 to Chapter 4 (credentials, passwords, sessions, JWT)',
        'Kiểm tra tiến độ 1 — Mục 0 đến Chương 4 (tín vật, mật khẩu, phiên, JWT)',
      ),
      description: B(
        'The first third of the Authentication course: the three gates hiding in the word "login", the primitives under every credential, password storage, server-side sessions and cookies, and JWT from the inside. 30 multiple-choice questions plus 2 coding questions you write here in the exam room.',
        'Một phần ba đầu của khoá Authentication: ba cái cổng trốn trong chữ "đăng nhập", những nguyên hàm nằm dưới mọi tín vật, cách cất mật khẩu, phiên phía máy chủ và cookie, và mổ JWT từ bên trong. 30 câu trắc nghiệm và 2 câu lập trình viết ngay trong phòng thi.',
      ),
      durationMinutes: 75,
      totalPoints: 10,
      passMark: 4,
      shuffleQuestions: false,
      shuffleOptions: false,
      isPublished: true,
      instructions: ptInstructions(1, '0–4'),
      questions: [
        // ── Mục 0 — Bài toán ────────────────────────────────────────────
        mcq({
          prompt: B(
            'A product already asks for a password. Which of these additions makes the login genuinely <b>two-factor</b>?',
            'Một sản phẩm đã bắt nhập mật khẩu. Thêm thứ nào sau đây thì cái đăng nhập mới THẬT SỰ là <b>hai yếu tố</b>?',
          ),
          options: [
            B(
              'A second password, asked on the next screen — two independent secrets are two factors',
              'Một mật khẩu thứ hai, hỏi ở màn hình kế tiếp — hai bí mật độc lập là hai yếu tố',
            ),
            B(
              'A security question, because only the account holder knows their mother\'s maiden name',
              'Một câu hỏi bảo mật, vì chỉ chủ tài khoản mới biết tên thời con gái của mẹ mình',
            ),
            B(
              'A six-digit code from an authenticator app on the user\'s phone',
              'Mã sáu chữ số từ ứng dụng xác thực trên điện thoại của người dùng',
            ),
            B(
              'A check that the request came from the same IP address as the last successful login',
              'Một phép kiểm rằng request đến từ đúng địa chỉ IP của lần đăng nhập thành công gần nhất',
            ),
          ],
          correct: 2,
          explanation: EX(
            'A factor is a <b>category</b> of proof, not an instance: know, have, are. Two passwords are two things you know, and one keylogger or one phishing page takes both. A security question is a password with a much smaller keyspace — guessable, public on social media, identical across every site that asks, and unchangeable after a breach, which is why NIST SP 800-63B forbids it as an authenticator. An IP address is a signal worth scoring on, never proof: carrier NAT puts thousands of phones behind one address, and a laptop moving from wifi to 4G changes address mid-session. The authenticator code is the only one that requires the attacker to have a different thing.',
            'Một YẾU TỐ là một <b>loại</b> bằng chứng, không phải một thể hiện: biết, có, là. Hai mật khẩu đều là thứ bạn BIẾT, và một cái keylogger hay một trang lừa đảo lấy được cả hai. Câu hỏi bảo mật là một mật khẩu với không gian khoá nhỏ hơn nhiều — đoán được, nằm công khai trên mạng xã hội, giống hệt nhau ở mọi trang có hỏi, và không đổi được sau khi rò rỉ; đó là lý do NIST SP 800-63B cấm hẳn nó. Địa chỉ IP là một tín hiệu để chấm rủi ro, không bao giờ là bằng chứng: NAT của nhà mạng nhét hàng nghìn điện thoại sau một địa chỉ, còn máy tính chuyển từ wifi sang 4G là đổi địa chỉ giữa chừng. Chỉ mã của ứng dụng xác thực mới bắt kẻ tấn công phải CÓ một thứ khác.',
          ),
        }),

        mcq({
          prompt: B(
            'The twenty-line login in Lesson 0.3 mints its session id like this. What exactly does that hand an attacker?' + code(
              "const session = await prisma.session.create({\n" +
              '  data: { id: String(Date.now()), userId: u.id },\n' +
              '});',
            ),
            'Cái đăng nhập hai mươi dòng ở bài 0.3 đúc mã phiên như sau. Nó trao chính xác cái gì cho kẻ tấn công?' + code(
              "const session = await prisma.session.create({\n" +
              '  data: { id: String(Date.now()), userId: u.id },\n' +
              '});',
            ),
          ),
          options: [
            B(
              'Nothing to exploit — the timestamp is unique per login, and uniqueness across active users is all a session id needs',
              'Chưa có gì để khai thác — dấu thời gian là duy nhất cho mỗi lượt đăng nhập, mà duy nhất là đủ với mã phiên',
            ),
            B(
              'A search space of a few thousand candidates: anyone who knows roughly when you logged in can guess it to the millisecond',
              'Một không gian dò chỉ vài nghìn ứng viên: ai biết bạn đăng nhập vào tầm nào thì đoán được tới từng mili-giây',
            ),
            B(
              'Only a collision bug: two users logging in during the same millisecond end up sharing the exact same session',
              'Chỉ là lỗi đụng độ: hai người đăng nhập trong cùng một mili-giây sẽ dùng chung đúng một phiên đó',
            ),
            B(
              'A timing side channel: comparing two timestamp strings with <code>===</code> stops at the first differing digit',
              'Một kênh rò thời gian: so hai dấu thời gian dạng chuỗi bằng <code>===</code> sẽ dừng ngay ở chữ số khác đầu tiên',
            ),
          ],
          correct: 1,
          explanation: EX(
            'A session id is a bearer credential: whoever holds it <em>is</em> you. <code>Date.now()</code> is public knowledge with about thirteen digits of which only the last few are unknown — post something, note the timestamp, and the login that followed it is inside a window a few thousand milliseconds wide. Collisions are a real but separate bug, and they are the smaller one. The rule from Lesson 1.2 is the fix: a CSPRNG and at least 128 bits, which is <code>randomBytes(16)</code> and costs nothing.',
            'Mã phiên là một tín vật mang theo: ai cầm nó thì người đó LÀ bạn. <code>Date.now()</code> là thứ ai cũng biết, mười ba chữ số mà chỉ vài chữ số cuối là ẩn — đăng một bài, ghi lại dấu thời gian, thì cú đăng nhập ngay sau đó nằm trong một cửa sổ rộng vài nghìn mili-giây. Đụng độ là một con lỗi thật nhưng khác chuyện, và nó là con nhỏ hơn. Luật ở bài 1.2 mới là cách sửa: dùng CSPRNG và tối thiểu 128 bit, tức <code>randomBytes(16)</code>, và nó chẳng tốn gì.',
          ),
        }),

        mcq({
          prompt: B(
            'The same twenty-line login sends its credential in a custom header, ' + c('x-session') + ', read back with ' + c("req.headers['x-session']") + '. Lesson 0.3 counts that as one of the six problems. Which problem is it?',
            'Cũng cái đăng nhập hai mươi dòng ấy gửi tín vật trong một header tự chế, ' + c('x-session') + ', đọc lại bằng ' + c("req.headers['x-session']") + '. Bài 0.3 đếm đó là một trong sáu vấn đề. Nó là vấn đề nào?',
          ),
          options: [
            B(
              'TLS only encrypts the request body and standard cookies, so a custom header like <code>x-session</code> travels across the network in the clear',
              'TLS chỉ mã hoá thân request và các cookie chuẩn, nên một header tự đặt như <code>x-session</code> vẫn đi trần trên đường mạng',
            ),
            B(
              'Modern browsers strip unrecognized <code>x-</code> headers on every request, so the session token never reaches the server',
              'Trình duyệt hiện đại tự cắt bỏ các header <code>x-</code> lạ trên mọi request, nên tín vật không bao giờ tới được máy chủ',
            ),
            B(
              'The browser will not send it automatically, so front-end code must hold it in JavaScript, where any XSS can read it',
              'Trình duyệt không tự gửi nó, nên mã front end phải giữ nó trong JavaScript — chỗ mà một lỗ XSS là đọc được',
            ),
            B(
              'A custom header cannot carry <code>HttpOnly</code> or <code>SameSite</code> flags, leaving every endpoint open to cross-site CSRF',
              'Header tự chế không gắn được cờ <code>HttpOnly</code> hay <code>SameSite</code>, khiến mọi endpoint đều hở trước lỗi CSRF',
            ),
          ],
          correct: 2,
          explanation: EX(
            'TLS covers the whole request including every header, so encryption is not the issue, and nothing strips <code>x-session</code>. The issue is where the value has to live: cookies are attached by the browser, a custom header is attached by your code, and code that attaches a header must be able to read the value — from <code>localStorage</code>, or from a variable. That is Chapter 4.5\'s trade-off in miniature. The mirror image is worth stating too: because the browser does <em>not</em> attach it automatically, a bearer header is immune to CSRF, which is the genuine advantage on the other side of the trade.',
            'TLS bọc cả request kể cả mọi header, nên chuyện mã hoá không phải vấn đề, và cũng chẳng ai cắt bỏ <code>x-session</code>. Vấn đề nằm ở chỗ giá trị ấy PHẢI sống ở đâu: cookie do trình duyệt tự đính, còn header tự chế thì do mã của bạn đính, mà mã muốn đính được thì phải ĐỌC được giá trị — từ <code>localStorage</code>, hoặc từ một biến. Đó chính là sự đánh đổi ở bài 4.5, thu nhỏ lại. Mặt gương cũng đáng nói: chính vì trình duyệt KHÔNG tự đính, một header mang tín vật miễn nhiễm với CSRF — đó là cái lợi thật nằm ở phía bên kia của sự đánh đổi.',
          ),
        }),

        // ── Chương 1 — Tín vật và nguyên hàm ────────────────────────────
        mcq({
          prompt: B(
            'A password reset link is built as ' + c('https://vidu.com/reset?token=abc123') + '. The token is 256 random bits, single use, and expires in fifteen minutes. Which statement about the remaining risk is correct?',
            'Một đường dẫn đặt lại mật khẩu được dựng thành ' + c('https://vidu.com/reset?token=abc123') + '. Token dài 256 bit ngẫu nhiên, dùng một lần, hết hạn sau mười lăm phút. Phát biểu nào về phần rủi ro CÒN LẠI là đúng?',
          ),
          options: [
            B(
              'Collisions remain possible: at 256 bits, two active users can still receive the same reset token within the same fifteen-minute window',
              'Vẫn còn nguy cơ đụng độ: ở mức 256 bit, hai người dùng cùng yêu cầu trong cửa sổ mười lăm phút vẫn có thể nhận trùng một token',
            ),
            B(
              '256 random bits and a fifteen-minute lifetime eliminate the risk: nothing can be guessed, and no leaked token lives long enough to abuse',
              '256 bit ngẫu nhiên cùng hạn mười lăm phút đã triệt tiêu rủi ro: không ai đoán nổi, và token lỡ lộ cũng hết hạn trước khi bị dùng',
            ),
            B(
              'HTTPS encrypts only the host and path, leaving the query string in plain text for any Wi-Fi router or ISP on the path to read',
              'HTTPS chỉ mã hoá tên miền và đường dẫn, bỏ mặc phần query string ở dạng trần cho mọi router Wi-Fi hay nhà mạng trên đường đi đọc được',
            ),
            B(
              'The query string leaks into browser history, <code>Referer</code> headers, server and proxy logs, and chat link-preview fetches',
              'Query string bị chép vào lịch sử trình duyệt, header <code>Referer</code>, log máy chủ hay proxy, và các lượt tải xem thử link',
            ),
          ],
          correct: 3,
          explanation: EX(
            'TLS does encrypt the whole URL on the wire, and at 128 bits the birthday bound already puts a collision around 2^64 tokens — roughly six hundred million years at a thousand a second. Neither is the problem. The problem is that a URL is <em>copied</em> by five systems you do not control — browser history, the <code>Referer</code> header sent to third-party scripts, access logs, proxy and CDN logs, and any chat app fetching a link preview — all of which log or replay it, and single use plus a short expiry is exactly the mitigation Chapter 6 builds: land on the page, consume the token into a POST immediately, and keep the window short so the link preview that already fetched it has spent it rather than leaked a live one.',
            'TLS có mã hoá toàn bộ URL trên đường dây, còn ở 128 bit thì cận sinh nhật đã đẩy khả năng đụng độ tới quanh 2^64 token — cỡ sáu trăm triệu năm nếu mỗi giây sinh một nghìn cái. Không cái nào trong hai cái đó là vấn đề. Vấn đề là một URL bị NĂM hệ thống bạn không kiểm soát SAO CHÉP lại — lịch sử trình duyệt, header <code>Referer</code> gửi tới mọi script bên thứ ba trên trang, log truy cập, log proxy và CDN, và cả ứng dụng chat tải trước khung xem thử — và hệ thống nào cũng ghi log hoặc gọi lại nó. Dùng-một-lần cộng hạn ngắn chính là biện pháp mà chương 6 dựng: vào tới trang là tiêu thụ token ngay bằng một POST, và giữ cửa sổ thật ngắn để cái khung xem thử vừa tải trước đó tiêu mất token chứ không rò ra một cái còn sống.',
          ),
        }),

        mcq({
          prompt: B(
            'Lesson 1.2 calls ' + c("Math.random().toString(36).slice(2)") + ' an "eleven-character string". Measured on Node 22 over 200,000 draws:' + code(
              '{"7":1,"8":41,"9":1438,"10":52525,"11":141180,"12":4719,"13":95,"14":1}\n' +
              '   length: 7  8    9     10     11      12    13  14',
            ) + 'What does the measurement change, and what does it not?',
            'Bài 1.2 gọi ' + c("Math.random().toString(36).slice(2)") + ' là "chuỗi mười một ký tự". Đo thật trên Node 22 với 200.000 lượt:' + code(
              '{"7":1,"8":41,"9":1438,"10":52525,"11":141180,"12":4719,"13":95,"14":1}\n' +
              '   độ dài: 7  8    9     10     11      12    13  14',
            ) + 'Phép đo thay đổi điều gì, và KHÔNG thay đổi điều gì?',
          ),
          options: [
            B(
              'Only the stated length is wrong — security stays zero regardless of length because <code>Math.random()</code> is not cryptographic',
              'Chỉ con số độ dài là sai — mức an toàn vẫn bằng không bất kể dài ngắn vì <code>Math.random()</code> không phải bộ sinh mật mã',
            ),
            B(
              'The varying length is the vulnerability: a shorter string carries fewer bits, so those sessions are the ones an attacker targets first',
              'Chính độ dài thay đổi mới là lỗ hổng: chuỗi ngắn hơn mang ít bit hơn, nên đúng những phiên đó là thứ kẻ tấn công nhắm trước',
            ),
            B(
              'Nothing changes: base-36 encodes about 5.17 bits per character, so an eleven-character string is 56.9 bits either way',
              'Không có gì đổi: cơ số 36 mã hoá khoảng 5,17 bit mỗi ký tự, nên chuỗi mười một ký tự vẫn là 56,9 bit',
            ),
            B(
              'The distribution proves the generator is biased, and that bias is what makes the internal state recoverable',
              'Phân bố này chứng minh bộ sinh bị lệch, và chính cái lệch đó làm khôi phục được trạng thái nội bộ',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The lengths differ because <code>toString(36)</code> prints a double\'s fractional part and drops trailing zeros; the very short draws are values that happened to land on a short expansion. That is a documentation error in the lesson, and the lesson\'s own example — <code>k3f9a1x7bqz2</code> — is twelve characters, not eleven. It changes nothing about the security, and that is the point of the question: the effective security is <b>zero</b> regardless of length, because V8\'s xorshift128+ is a deterministic sequence whose whole internal state is recoverable from a handful of consecutive outputs, and ECMA-262 §21.4.2.29 says outright that it "must not be used for cryptographic purposes". Counting characters is how people talk themselves into believing an id is strong.',
            'Độ dài lệch nhau vì <code>toString(36)</code> in phần thập phân của một số double rồi bỏ các số 0 ở đuôi; những lượt ngắn nhất là các giá trị tình cờ rơi vào khai triển ngắn. Đó là một lỗi tài liệu trong bài học, và chính ví dụ bài in ra — <code>k3f9a1x7bqz2</code> — dài mười hai ký tự chứ không phải mười một. Nó KHÔNG đổi gì về mặt an toàn, và đó mới là ý của câu hỏi: an toàn thực tế bằng <b>không</b> bất kể dài ngắn, vì xorshift128+ của V8 là một dãy tất định mà toàn bộ trạng thái nội bộ khôi phục được từ vài giá trị xuất liên tiếp, và ECMA-262 §21.4.2.29 nói thẳng rằng nó "không được dùng cho mục đích mật mã". Đi đếm ký tự chính là cách người ta tự thuyết phục mình rằng một cái mã là mạnh.',
          ),
        }),

        mcq({
          prompt: B(
            'A Stripe key was committed to a private repository three months ago. The developer runs ' + c('git rm --cached .env') + ' and commits the removal. What is the state of the secret?',
            'Một khoá Stripe đã bị commit vào một kho riêng tư ba tháng trước. Lập trình viên chạy ' + c('git rm --cached .env') + ' rồi commit lệnh xoá đó. Bí mật ấy giờ ở trạng thái nào?',
          ),
          options: [
            B(
              'Removed from the repo: the new commit drops <code>.env</code> from the tracked tree, and a private repo was never visible outside the team',
              'Đã xoá khỏi kho: commit mới gỡ <code>.env</code> khỏi cây theo dõi, mà kho riêng tư thì người ngoài nhóm xưa nay không đọc được',
            ),
            B(
              'Safe once <code>.env</code> is added to <code>.gitignore</code> and pushed, because Git strips ignored paths from past commits on the server',
              'An toàn sau khi thêm <code>.env</code> vào <code>.gitignore</code> rồi push, vì Git trên máy chủ sẽ tự lọc các đường dẫn bị bỏ qua khỏi lịch sử cũ',
            ),
            B(
              'Still exposed in Git history, and rewriting history cannot wipe clones or caches — only rotating the key at Stripe fixes it',
              'Vẫn lộ nguyên trong lịch sử Git, mà viết lại lịch sử cũng không xoá được bản clone hay cache — chỉ xoay khoá ở Stripe mới xong',
            ),
            B(
              'Still stored in old commits, but harmless once gone from <code>HEAD</code> because automated secret scanners only inspect the latest branch tip',
              'Vẫn còn trong các commit cũ nhưng vô hại khi đã gỡ khỏi <code>HEAD</code>, vì các máy quét bí mật tự động chỉ kiểm tra đúng đỉnh nhánh mới nhất',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Git keeps every version it ever saw. <code>git log --all -S"sk_live_" -- .env</code> finds the commit and <code>git show</code> prints the value; secret scanners look at history precisely because that is where secrets hide. Even <code>git filter-repo</code> only rewrites <em>your</em> copy — every clone, fork, CI cache and GitHub\'s dangling-commit view may still hold it. Treat the secret as public from the moment of the push: revoke it at the provider, issue a new one, and then add <code>gitleaks protect --staged</code> as a pre-commit hook with <code>gitleaks detect</code> in CI as the backstop for whoever skipped the hook.',
            'Git giữ lại mọi phiên bản nó từng thấy. <code>git log --all -S"sk_live_" -- .env</code> tìm ra đúng commit và <code>git show</code> in ra nguyên giá trị; máy quét bí mật soi lịch sử chính vì bí mật nấp ở đó. Ngay cả <code>git filter-repo</code> cũng chỉ viết lại BẢN CỦA BẠN — mọi bản clone, fork, cache CI và cả khung xem commit mồ côi của GitHub đều có thể còn giữ. Hãy coi bí mật ấy là công khai kể từ lúc push: thu hồi ở phía nhà cung cấp, phát khoá mới, rồi cắm <code>gitleaks protect --staged</code> làm hook trước commit và <code>gitleaks detect</code> trong CI làm lưới đỡ cho ai lỡ bỏ qua hook.',
          ),
        }),

        mcq({
          prompt: B(
            'This helper compares two secrets of unknown, possibly different, lengths. Why is the HMAC there rather than a plain <code>sha256</code>?' + code(
              "const sessionKey = randomBytes(32);   // per-process, never persisted\n\n" +
              'function equalsCT(a, b) {\n' +
              "  const ha = createHmac('sha256', sessionKey).update(a).digest();\n" +
              "  const hb = createHmac('sha256', sessionKey).update(b).digest();\n" +
              '  return timingSafeEqual(ha, hb);      // always 32 bytes\n' +
              '}',
            ),
            'Hàm phụ này so hai bí mật có độ dài chưa biết, và có thể khác nhau. Vì sao ở đây là HMAC chứ không phải <code>sha256</code> trần?' + code(
              "const sessionKey = randomBytes(32);   // mỗi tiến trình một khoá, không lưu\n\n" +
              'function equalsCT(a, b) {\n' +
              "  const ha = createHmac('sha256', sessionKey).update(a).digest();\n" +
              "  const hb = createHmac('sha256', sessionKey).update(b).digest();\n" +
              '  return timingSafeEqual(ha, hb);      // luôn 32 byte\n' +
              '}',
            ),
          ),
          options: [
            B(
              'HMAC is deliberately slower than plain SHA-256, and that extra latency is what masks timing differences during comparison',
              'HMAC cố tình chậm hơn SHA-256 trần, và chính độ trễ thêm đó mới che được chênh lệch thời gian lúc so sánh',
            ),
            B(
              'With a plain hash, an attacker can compute candidate digests offline and still probe them; an unknown process key blocks that',
              'Với băm trần, kẻ tấn công vẫn tự tính digest của ứng viên ngoại tuyến để dò; dùng khoá bí mật theo tiến trình là chặn được',
            ),
            B(
              'A plain <code>sha256</code> digest scales with the input length, so <code>timingSafeEqual</code> would still throw a length-mismatch error on uneven secrets',
              'Digest của <code>sha256</code> trần thay đổi kích thước theo độ dài dữ liệu đầu vào, nên <code>timingSafeEqual</code> vẫn ném lỗi khi hai bí mật lệch độ dài',
            ),
            B(
              'HMAC prevents length-extension attacks, which otherwise let an attacker forge a matching digest by appending bytes to an input',
              'HMAC chặn tấn công length extension, nơi kẻ tấn công có thể nối thêm byte vào cuối chuỗi đầu vào để tạo một digest khớp',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Both constructions produce exactly 32 bytes, so the length problem is solved either way — that is what the double-hash pattern buys, and it is why the wrapper never has to branch on length. The key is there for a different reason: a plain <code>sha256</code> is a public function, so an attacker who suspects a candidate can hash it themselves and go back to attacking the digest byte by byte. A random per-process key they cannot see makes both sides unpredictable, so the comparison reveals nothing beyond equality. Length extension is real (Lesson 1.4) but it is an attack on a homemade MAC, not on a comparison. And note what <code>timingSafeEqual</code> itself does: fed buffers of different lengths it throws <code>ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH</code>, which is exactly why the pattern normalises the length first.',
            'Cả hai cách đều cho ra đúng 32 byte, nên chuyện độ dài giải quyết xong ở cả hai đường — đó chính là thứ mẫu băm-hai-lần mua được, và là lý do hàm bọc không bao giờ phải rẽ nhánh theo độ dài. Cái khoá ở đó vì một lý do khác: <code>sha256</code> trần là một hàm công khai, nên kẻ tấn công nghi một ứng viên nào đó thì tự băm lấy rồi quay lại đánh vào digest từng byte một. Một khoá ngẫu nhiên riêng cho mỗi tiến trình mà họ không nhìn thấy làm cả hai vế trở nên không đoán được, nên phép so không tiết lộ gì ngoài chuyện bằng hay không. Length extension là chuyện có thật (bài 1.4) nhưng nó đánh vào một cái MAC tự chế, không đánh vào phép so sánh. Và để ý chính <code>timingSafeEqual</code>: đưa hai buffer khác độ dài thì nó NÉM <code>ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH</code> — đó đúng là lý do mẫu này chuẩn hoá độ dài trước.',
          ),
        }),

        mcq({
          prompt: B(
            'Sessions are stored as ' + c('tokenHash = sha256(token)') + ' and looked up by that column. Passwords in the same database are stored with Argon2id. Why is a fast hash correct in one case and catastrophic in the other?',
            'Phiên được cất dưới dạng ' + c('tokenHash = sha256(token)') + ' rồi tra cứu theo đúng cột đó. Mật khẩu trong cùng cơ sở dữ liệu ấy thì cất bằng Argon2id. Vì sao một hàm băm NHANH lại đúng ở ca này và thảm hoạ ở ca kia?',
          ),
          options: [
            B(
              'Because the session token is matched by a database index while the password is checked in application code, where timing leaks occur',
              'Vì token phiên được đối chiếu qua chỉ mục cơ sở dữ liệu còn mật khẩu lại so trong mã ứng dụng, nơi dễ bị rò rỉ thời gian',
            ),
            B(
              'Because session tokens expire quickly, so even if an attacker cracks a fast SHA-256 hash offline, the session is already dead',
              'Vì token phiên hết hạn nhanh, nên kể cả khi kẻ tấn công bẻ được băm SHA-256 ở ngoại tuyến thì phiên đó cũng đã hết hiệu lực',
            ),
            B(
              'Because a 256-bit CSPRNG token cannot be brute-forced, while human passwords are low-entropy and need slow hashing per guess',
              'Vì token 256 bit từ CSPRNG không thể dò cạn, còn mật khẩu người đặt có entropy thấp nên mỗi lần đoán phải thật đắt',
            ),
            B(
              'Because Argon2id embeds a per-record salt while plain <code>sha256</code> has none, leaving session hashes open to rainbow tables',
              'Vì Argon2id tự nhúng muối theo từng hàng còn <code>sha256</code> trần thì không, khiến các bản băm phiên dễ bị đánh bằng bảng cầu vồng',
            ),
          ],
          correct: 2,
          explanation: EX(
            'It is entirely about the input space. Cracking <code>sha256</code> of a 256-bit random token means searching 2^256 values, which no cost parameter improves on. Cracking <code>sha256</code> of a human password means running a wordlist at roughly twenty billion hashes a second on one GPU, which is where the whole of Chapter 2 comes from. A per-user salt on a session token would buy nothing, because there are no duplicates to hide and no rainbow table for random 32-byte values. The same reasoning is why the storage shape is worth it: a leaked backup then contains hashes rather than a list of live sessions, and there is no comparison left in your code for a later refactor to get wrong.',
            'Chuyện nằm trọn ở KHÔNG GIAN ĐẦU VÀO. Bẻ <code>sha256</code> của một token ngẫu nhiên 256 bit nghĩa là dò 2^256 giá trị, và không tham số chi phí nào cải thiện được điều đó. Bẻ <code>sha256</code> của một mật khẩu do người đặt nghĩa là quét một wordlist ở cỡ hai mươi tỉ phép băm mỗi giây trên MỘT cái GPU — cả chương 2 sinh ra từ đúng con số ấy. Bỏ muối cho token phiên chẳng mua được gì, vì làm gì có trùng lặp nào để giấu và cũng chẳng có bảng cầu vồng nào cho các giá trị 32 byte ngẫu nhiên. Cùng lối lập luận đó cho thấy vì sao hình dạng lưu trữ này đáng làm: một bản sao lưu rò ra thì chứa băm chứ không phải danh sách phiên còn sống, và trong mã của bạn không còn phép so sánh nào để một lần tái cấu trúc sau này làm hỏng.',
          ),
        }),

        mcq({
          prompt: B(
            'Four services — auth, api, worker and billing, the last one built by an outside contractor — all verify the same HS256 token with the same secret <code>S</code>. What is the concrete consequence, and what is the fix?',
            'Bốn dịch vụ — auth, api, worker và billing, cái cuối do một nhà thầu bên ngoài làm — đều kiểm cùng một token HS256 bằng cùng bí mật <code>S</code>. Hệ quả cụ thể là gì, và sửa thế nào?',
          ),
          options: [
            B(
              'Any of the four can forge admin tokens because HMAC uses one key to sign and verify; switch to asymmetric keys so only the issuer signs',
              'Bất kỳ bên nào trong bốn cũng giả được token admin vì HMAC dùng chung khoá ký-kiểm; hãy dùng khoá bất đối xứng để chỉ nơi phát được ký',
            ),
            B(
              'Nothing is wrong: every verifier needs <code>S</code> to check the HMAC, so sharing it with all four services is how HS256 works',
              'Chẳng có gì sai: mọi bên kiểm đều cần <code>S</code> để đối chiếu HMAC, nên chia sẻ nó cho cả bốn dịch vụ đúng là cách HS256 hoạt động',
            ),
            B(
              'Key wear is the risk: four services validating with one HS256 secret expose enough signatures to recover <code>S</code>, so each service needs its own copy',
              'Rủi ro là bào mòn khoá: bốn dịch vụ cùng dùng một bí mật HS256 sẽ để lộ đủ chữ ký để khôi phục <code>S</code>, nên mỗi dịch vụ cần một bản khoá riêng',
            ),
            B(
              'Cross-service replay is the risk, and the fix is giving each of the four services a distinct <code>aud</code> claim while keeping the shared HS256 secret',
              'Rủi ro là phát lại token giữa các dịch vụ, và cách sửa là cấp cho mỗi bên một giá trị <code>aud</code> riêng trong khi vẫn dùng chung bí mật HS256',
            ),
          ],
          correct: 0,
          explanation: EX(
            'HMAC is symmetric: the ability to verify <em>is</em> the ability to issue. That turns one vulnerability in any of the four into system-wide token forgery, and it hands the billing contractor the power to grant themselves admin. Nothing about the secret wears out. A distinct <code>aud</code> per service is a genuinely good idea from Lesson 4.3 and it stops replay <em>between</em> services, but it does not stop a key holder minting a token with whatever <code>aud</code> they like. The structural fix is asymmetric: the issuer signs with a private key, everyone else verifies with the public key published at a JWKS URL, and verification then needs no secret at all. HS256 stays correct in exactly one case — a single process that both signs and verifies.',
            'HMAC là đối xứng: khả năng KIỂM chính LÀ khả năng PHÁT. Điều đó biến một lỗ hổng ở bất kỳ cái nào trong bốn thành giả mạo token toàn hệ thống, và trao cho nhà thầu billing quyền tự cấp mình vai admin. Còn khoá thì chẳng bao giờ "mòn" cả. Cho mỗi dịch vụ một <code>aud</code> riêng là ý hay thật, đúng bài 4.3, và nó chặn được phát lại GIỮA các dịch vụ — nhưng nó không chặn nổi một người đang cầm khoá đúc ra token với <code>aud</code> tuỳ thích. Cách sửa về mặt cấu trúc là bất đối xứng: nơi phát hành ký bằng khoá riêng, mọi bên còn lại kiểm bằng khoá công đăng ở một địa chỉ JWKS, và lúc đó việc kiểm không cần một bí mật nào. HS256 chỉ còn đúng ở đúng một ca: một tiến trình vừa ký vừa kiểm.',
          ),
        }),

        mcq({
          prompt: B(
            'A team adds a redaction list to its logger — <code>req.headers.cookie</code>, <code>req.headers.authorization</code>, <code>req.body.password</code> — and considers logging solved. Which reading is right?',
            'Một nhóm thêm danh sách che vào bộ ghi log — <code>req.headers.cookie</code>, <code>req.headers.authorization</code>, <code>req.body.password</code> — rồi coi như xong chuyện log. Cách hiểu nào đúng?',
          ),
          options: [
            B(
              'Solved: those three paths hold every HTTP credential, and the logger applies the redaction rules globally so no call site can leak secrets',
              'Xong thật: ba đường dẫn đó chứa mọi tín vật trong request HTTP, và bộ ghi log áp quy tắc che toàn cục nên không chỗ gọi nào lộ bí mật',
            ),
            B(
              'Harmful: redacting those paths rewrites every log entry and strips the values needed to correlate two requests from one user session during an incident',
              'Có hại: che các đường dẫn ấy làm viết lại mọi dòng log và xoá mất giá trị để nối hai request của cùng một phiên khi điều tra sự cố',
            ),
            B(
              'Unnecessary: log files sit on disks that only operations staff can read, and that team already has direct database access to the same credentials',
              'Thừa thãi: file log nằm trên đĩa chỉ đội vận hành đọc được, mà đội đó vốn đã có quyền tra trực tiếp cơ sở dữ liệu chứa cùng tín vật',
            ),
            B(
              'Right mechanism, wrong direction — a deny-list misses renamed fields or whole error objects; an allow-list of safe fields fails closed instead',
              'Đúng cơ chế nhưng ngược chiều — danh sách cấm dễ sót trường đổi tên hay cả object lỗi; chỉ danh sách cho phép mới hỏng theo hướng đóng',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Redacting at the logger rather than at each call site is exactly right — the mistake is the direction. A deny-list has to enumerate every name a credential might arrive under, in every language the team writes in, forever. The sneakiest source is not a field you forgot but a whole object you passed: serialising an axios error serialises <code>err.config.headers</code> with the <code>Authorization</code> of the failed request in it. And a log line is not a file on one disk — it is replicated into the log aggregator, the long-term archive, tomorrow\'s backup and the compliance store nobody can delete from, which is why "we removed the log line" removes nothing. Log an explicit allow-list and never hand the logger a whole request, response or error object.',
            'Che ở tầng bộ ghi log thay vì ở từng chỗ gọi là hoàn toàn đúng — sai là ở CHIỀU. Một danh sách cấm buộc phải kể tên mọi cái tên mà một tín vật có thể mang, trong mọi ngôn ngữ mà nhóm gõ, mãi mãi. Nguồn hiểm nhất không phải một trường bạn quên mà là cả một object bạn ném vào: tuần tự hoá một lỗi của axios là tuần tự hoá luôn <code>err.config.headers</code>, trong đó có header <code>Authorization</code> của chính request vừa hỏng. Và một dòng log không phải một file trên một cái đĩa — nó được nhân ra công cụ gom log, kho lưu trữ dài hạn, bản sao lưu ngày mai và kho tuân thủ mà không ai xoá nổi; nên "chúng tôi gỡ dòng log đó rồi" chẳng gỡ được gì. Hãy ghi log theo danh sách CHO PHÉP tường minh, và đừng bao giờ đưa cả object request, response hay error cho bộ ghi log.',
          ),
        }),

        // ── Chương 2 — Mật khẩu ─────────────────────────────────────────
        mcq({
          prompt: B(
            'Lesson 2.2 presents this call as a working scrypt configuration. Run on Node v22.21.0, what happens?' + code(
              "const bam = await scryptAsync(password, salt, 64, { N: 2 ** 15, r: 8, p: 1 });",
            ),
            'Bài 2.2 trình bày lời gọi này như một cấu hình scrypt chạy được. Chạy trên Node v22.21.0 thì điều gì xảy ra?' + code(
              "const bam = await scryptAsync(password, salt, 64, { N: 2 ** 15, r: 8, p: 1 });",
            ),
          ),
          options: [
            B(
              'It returns a 64-byte key, but a weak one: <code>p: 1</code> disables the parallelism scrypt needs to be memory-hard',
              'Nó trả về khoá 64 byte, nhưng là khoá yếu: <code>p: 1</code> tắt mất phần song song mà scrypt cần để trở nên khó về bộ nhớ',
            ),
            B(
              'It throws <code>ERR_CRYPTO_INVALID_SCRYPT_PARAMS</code> — 128·N·r alone hits the 32 MiB default <code>maxmem</code> ceiling',
              'Nó ném <code>ERR_CRYPTO_INVALID_SCRYPT_PARAMS</code> — riêng 128·N·r đã chạm trần <code>maxmem</code> mặc định 32 MiB của Node',
            ),
            B(
              'It succeeds by silently lowering <code>N</code> to <code>16384</code> whenever the requested buffer hits the default memory limit',
              'Nó vẫn chạy bằng cách âm thầm hạ <code>N</code> xuống <code>16384</code> mỗi khi bộ đệm yêu cầu chạm trần bộ nhớ mặc định',
            ),
            B(
              'It hangs: <code>scrypt</code> without a callback never resolves, which is why the lesson wraps it in <code>promisify</code>',
              'Nó treo: <code>scrypt</code> không có callback thì không bao giờ resolve, và đó là lý do bài học bọc nó bằng <code>promisify</code>',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Measured, not read: <code>128 * 32768 * 8 = 33,554,432</code> bytes (exactly 32 MiB), and Node\'s default <code>maxmem</code> is also 32 MiB (<code>32 * 1024 * 1024</code>). Because OpenSSL needs a small extra overhead — <code>128 * r * (N + p + 2)</code> bytes — the call exceeds the default ceiling and refuses with <code>error:030000AC:digital envelope routines::memory limit exceeded</code>. Adding <code>maxmem: 64 * 1024 * 1024</code> makes the same call succeed; <code>N: 16384</code> also succeeds under the default. Nothing falls back silently, and <code>p: 1</code> is a perfectly normal choice. This is a good habit to take from the whole chapter: parameters copied from a page are a hypothesis, and the way you find out is by running them on the machine that will run production.',
            'Đo thật chứ không đọc suông: <code>128 * 32768 * 8 = 33.554.432</code> byte (đúng 32 MiB), mà <code>maxmem</code> mặc định của Node cũng là 32 MiB (<code>32 * 1024 * 1024</code>). Vì OpenSSL cần thêm một phần đệm nhỏ — <code>128 * r * (N + p + 2)</code> byte — nên lời gọi vượt trần mặc định và bị từ chối với <code>error:030000AC:digital envelope routines::memory limit exceeded</code>. Thêm <code>maxmem: 64 * 1024 * 1024</code> thì đúng lời gọi ấy chạy; <code>N: 16384</code> cũng chạy với trần mặc định. Không có chuyện tự lùi âm thầm, còn <code>p: 1</code> là lựa chọn hết sức bình thường. Đây là thói quen đáng mang theo từ cả chương: tham số chép từ một trang nào đó chỉ là một GIẢ THUYẾT, và cách biết đúng sai là chạy nó trên đúng cái máy sẽ chạy production.',
          ),
        }),

        mcq({
          prompt: B(
            'A codebase generates one salt at startup and reuses it for every user, reasoning that the salt is not a secret anyway. What is the effect?',
            'Một kho mã sinh MỘT cái muối lúc khởi động rồi dùng lại cho mọi người dùng, với lý lẽ rằng muối vốn có phải bí mật đâu. Hệ quả là gì?',
          ),
          options: [
            B(
              'It is fine: a salt is public by design, so generating one value per deployment gives each stored hash the same protection as per-user salts',
              'Không sao: muối vốn công khai theo thiết kế, nên sinh một giá trị cho cả lần triển khai vẫn bảo vệ từng chuỗi băm ngang với muối riêng từng người',
            ),
            B(
              'It cuts attack cost in half: the attacker avoids per-user salts, yet must still re-hash every wordlist candidate once per password algorithm',
              'Nó chỉ giảm một nửa chi phí tấn công: kẻ tấn công tránh được muối riêng, nhưng vẫn phải băm lại từng ứng viên theo mỗi thuật toán mật khẩu',
            ),
            B(
              'It breaks login verification: two users with the same password produce the same hash and collide on the primary key',
              'Nó làm hỏng đăng nhập: hai người cùng mật khẩu sẽ ra băm giống nhau và đụng độ ngay ở khoá chính của bảng',
            ),
            B(
              'It defeats per-user salting: one wordlist pass with that salt cracks the whole table, and identical passwords still produce identical hashes',
              'Nó làm hỏng mục đích của muối: một lượt quét wordlist với muối đó bẻ được cả bảng, và mật khẩu giống nhau vẫn ra băm giống nhau',
            ),
          ],
          correct: 3,
          explanation: EX(
            'A salt\'s job is uniqueness <em>per record</em>, which stops both precomputed tables and cross-account cracking. A single application-wide salt stops generic precomputed tables made before the breach, but still fails the two main defenses once your database leaks: the attacker hashes a wordlist once with <em>your</em> salt to crack the entire table in one pass, and <code>GROUP BY hash</code> shows them which four thousand rows share a password so one success is four thousand accounts. Nothing collides on the primary key, and this is not a fifty-percent improvement. Modern password hashes generate and embed a per-record salt for you, which is one more reason not to build this by hand.',
            'Việc của muối là duy nhất <em>theo từng bản ghi</em>, qua đó chặn cả bảng tính sẵn lẫn tấn công gom nhiều tài khoản. Một cái muối dùng chung cho cả ứng dụng có chặn được bảng tính sẵn chung lập từ trước vụ rò rỉ, nhưng vẫn thua ở hai lớp phòng thủ chính khi cơ sở dữ liệu lộ ra: kẻ tấn công băm wordlist một lần với ĐÚNG cái muối của bạn để bẻ trọn bảng trong một lượt, và <code>GROUP BY hash</code> chỉ cho họ thấy bốn nghìn hàng nào đang chung mật khẩu — bẻ trúng một cái là được bốn nghìn tài khoản. Chẳng có gì đụng độ ở khoá chính cả, và đây cũng không phải cải thiện năm mươi phần trăm. Các hàm băm mật khẩu hiện đại tự sinh và tự nhúng muối theo từng bản ghi, thêm một lý do đừng tự tay dựng lại.',
          ),
        }),

        mcq({
          prompt: B(
            'Argon2id is tuned to <code>memoryCost: 65536</code> (64 MiB) on a container with a 2 GB limit. The login endpoint has no rate limit. An attacker sends failed logins as fast as they can. What have you built?',
            'Argon2id được chỉnh <code>memoryCost: 65536</code> (64 MiB) trên một container giới hạn 2 GB. Endpoint đăng nhập chưa có giới hạn tần suất. Kẻ tấn công bắn các lượt đăng nhập SAI nhanh hết mức. Bạn vừa dựng ra cái gì?',
          ),
          options: [
            B(
              'Nothing to worry about: Node\'s default four-thread libuv pool bounds memory to four hashes, so a login flood cannot disrupt other users',
              'Không có gì đáng lo: thread pool bốn luồng mặc định của libuv chặn RAM ở bốn phép băm, nên bão đăng nhập không ảnh hưởng người dùng khác',
            ),
            B(
              'A properly hardened login: the attacker also pays 64 MiB per failed guess, so the memory cost stays symmetric on both sides',
              'Một endpoint đăng nhập đã được làm cứng: kẻ tấn công cũng tốn 64 MiB mỗi lần đoán sai, nên chi phí bộ nhớ là đối xứng',
            ),
            B(
              'A gradual memory leak: Argon2id keeps each failed hash\'s working buffer allocated on the heap until the Node process restarts',
              'Một lỗi rò bộ nhớ dần dần: Argon2id giữ lại vùng đệm làm việc của mỗi phép băm thất bại trên heap cho tới khi tiến trình khởi động lại',
            ),
            B(
              'A denial-of-service amplifier: cheap requests tie up 64 MiB and CPU per worker, saturating the pool and stalling real logins',
              'Một bộ khuếch đại DoS: request rẻ tiền chiếm 64 MiB và CPU ở mỗi luồng, làm nghẽn cứng thread pool và treo các lượt đăng nhập thật',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The asymmetry you wanted — you hash once per login, the attacker hashes billions — reverses on an unauthenticated endpoint with no limit. The attacker spends one cheap HTTP request; your server spends heavy CPU and 64 MiB per active hash. On Node\'s default four-thread libuv pool, active memory stays bounded near <code>4 × 64 MiB = 256 MiB</code> rather than immediately exhausting 2 GB, yet "nothing to worry about" is still completely wrong: four concurrent attack hashes saturate the entire pool, queueing every real login and starving every other libuv-backed <code>fs</code>, <code>dns</code>, or <code>crypto</code> call in the process. And if you raise <code>UV_THREADPOOL_SIZE</code> or run multiple worker processes in that 2 GB container without capping concurrent hashes, <code>64 MiB × activeWorkers</code> blows past the container limit and triggers the OOM killer too. Nothing leaks. Three defences are required: rate-limit per account <em>and</em> per IP (Chapter 11), cap concurrent hashing with a small semaphore, and size <code>memoryCost × maxConcurrent</code> to fit the container with room to spare.',
            'Cái bất đối xứng mà bạn muốn — bạn băm một lần mỗi lượt đăng nhập, kẻ tấn công băm hàng tỉ lần — bị lật ngược ở một endpoint không cần xác thực và không có giới hạn. Kẻ tấn công tốn một request HTTP rẻ tiền; máy chủ của bạn tốn CPU nặng và 64 MiB cho mỗi phép băm đang chạy. Với thread pool libuv mặc định bốn luồng của Node, lượng RAM đang chạy dừng quanh <code>4 × 64 MiB = 256 MiB</code> chứ chưa cạn ngay 2 GB, nhưng nói "không có gì đáng lo" vẫn hoàn toàn sai: bốn phép băm tấn công đồng thời làm nghẽn cứng cả thread pool, xếp hàng mọi lượt đăng nhập thật và làm đói mọi lời gọi <code>fs</code>, <code>dns</code> hay <code>crypto</code> khác trong tiến trình. Còn nếu nâng <code>UV_THREADPOOL_SIZE</code> hoặc chạy nhiều tiến trình worker trong container 2 GB đó mà không chặn số phép băm đồng thời, <code>64 MiB × số luồng chạy</code> sẽ vượt trần RAM và gọi OOM killer tới giết tiến trình. Chẳng có chỗ nào rò rỉ cả. Cần đủ ba lớp: giới hạn tần suất theo tài khoản VÀ theo IP (chương 11), chặn số phép băm đồng thời bằng một semaphore nhỏ, và tính <code>memoryCost × maxConcurrent</code> sao cho lọt trần bộ nhớ của container còn dư chỗ.',
          ),
        }),

        mcq({
          prompt: B(
            'A team cannot compile a native module, so they swap <code>bcrypt</code> for the pure-JavaScript <code>bcryptjs</code>. Because it runs slower, they lower the cost factor from 12 to 9 to keep comfortable headroom inside their 250 ms budget. What did that trade?',
            'Một nhóm không biên dịch được mô-đun native nên đổi <code>bcrypt</code> sang <code>bcryptjs</code> thuần JavaScript. Vì nó chạy chậm hơn, họ hạ cost từ 12 xuống 9 để còn dư biên thoải mái trong ngân sách 250 ms. Họ vừa đánh đổi cái gì?',
          ),
          options: [
            B(
              'Nothing of consequence: both libraries emit the exact same <code>$2b$</code> hash format, so existing and new hashes stay equally strong',
              'Chẳng đánh đổi gì đáng kể: cả hai thư viện cùng xuất định dạng <code>$2b$</code>, nên độ mạnh của băm cũ lẫn băm mới đều giữ nguyên',
            ),
            B(
              'Latency for memory hardness: the pure-JS port allocates less RAM per hash, which is the main defense against GPU password cracking',
              'Độ trễ lấy độ khó bộ nhớ: bản thuần JS cấp phát ít RAM hơn mỗi lượt băm, mà RAM mới là lớp chính làm cùn các dàn GPU dò mật khẩu',
            ),
            B(
              'Slower hashing for the server and cheaper cracking for the attacker, since dropping cost from 12 to 9 cuts their work eightfold',
              'Băm chậm hơn cho máy chủ mà rẻ hơn cho kẻ tấn công, vì hạ cost từ 12 xuống 9 giảm công sức dò của họ đi tám lần',
            ),
            B(
              'Speed for full UTF-8 support: the pure-JS port removes bcrypt\'s 72-byte truncation limit and hashes passwords of any length',
              'Tốc độ lấy UTF-8 đầy đủ: bản thuần JS bỏ giới hạn cắt cụt 72 byte và băm được mật khẩu dài tuỳ ý',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The libraries are interchangeable at the format level, and the 72-byte limit is a property of bcrypt itself rather than of any implementation, so neither of those changes. What changed is the only number the attacker sees. Cost is a power of two: 12 to 9 divides the work per guess by eight, and the attacker runs on a GPU where the slow JavaScript never enters the picture. Slower for you, eight times cheaper for them — the exact inversion of what a password hash is for. If a native module is genuinely impossible, <code>crypto.scrypt</code> is built into Node, is memory-hard, and needs nothing compiled.',
            'Hai thư viện thay thế được cho nhau ở mức định dạng, còn giới hạn 72 byte là tính chất của chính bcrypt chứ không phải của một bản cài đặt nào, nên cả hai thứ đó đều không đổi. Thứ ĐÃ đổi là con số duy nhất mà kẻ tấn công nhìn thấy. Cost là luỹ thừa của hai: từ 12 xuống 9 là chia công sức mỗi lần đoán cho tám, mà kẻ tấn công thì chạy trên GPU, nơi cái JavaScript chậm chạp kia không hề bước vào. Chậm hơn cho bạn, rẻ đi tám lần cho họ — đúng nghĩa lật ngược mục đích của một hàm băm mật khẩu. Nếu quả thật không cách nào có mô-đun native, thì <code>crypto.scrypt</code> nằm sẵn trong Node, khó về bộ nhớ, và chẳng phải biên dịch gì.',
          ),
        }),

        mcq({
          prompt: B(
            'A stored password hash looks like this. The team also keeps <code>algorithm</code>, <code>memoryCost</code> and <code>timeCost</code> in three extra columns "so we know how it was hashed". What is wrong with the extra columns?' + code(
              '$argon2id$v=19$m=65536,t=3,p=4$c29tZXNhbHQ$RdescudvJCsgt3ub+b+dWRWJTmaaJObG',
            ),
            'Một chuỗi băm mật khẩu đã lưu trông như dưới đây. Nhóm còn giữ thêm ba cột <code>algorithm</code>, <code>memoryCost</code> và <code>timeCost</code> "để biết nó đã băm bằng gì". Ba cột thêm ấy sai ở đâu?' + code(
              '$argon2id$v=19$m=65536,t=3,p=4$c29tZXNhbHQ$RdescudvJCsgt3ub+b+dWRWJTmaaJObG',
            ),
          ),
          options: [
            B(
              'They duplicate metadata already in the hash string and can drift out of sync, breaking a self-describing single column',
              'Chúng lặp lại thông số vốn đã có trong chuỗi băm và dễ trôi lệch, làm hỏng lợi ích của một cột tự mô tả duy nhất',
            ),
            B(
              'They expose the algorithm and cost parameters in plain columns to anyone who dumps the table, whereas the encoded string hides them',
              'Chúng phơi bày thuật toán và tham số chi phí ra cột rõ cho kẻ đọc được bảng, trong khi chuỗi mã hoá cố tình che giấu chúng',
            ),
            B(
              'They store the wrong unit: <code>m=65536</code> counts memory blocks rather than kibibytes, so integer columns misreport real RAM usage',
              'Chúng lưu sai đơn vị: <code>m=65536</code> là số khối bộ nhớ chứ không phải kibibyte, nên cột số nguyên ghi sai lượng RAM thật',
            ),
            B(
              'They are only redundant for Argon2id; bcrypt and scrypt formats do not embed parameters, so the extra columns remain necessary',
              'Chúng chỉ thừa với Argon2id; băm bcrypt và scrypt không tự nhúng tham số nên vẫn phải giữ thêm ba cột này',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Every field is already inside the string: <code>argon2id</code>, <code>v=19</code>, <code>m</code>, <code>t</code>, <code>p</code>, the base64 salt and the digest. That self-description lets one column hold last year\'s hashes and this year\'s at once. A bcrypt hash is the same idea — <code>$2b$12$</code> names the variant and the cost, with the next twenty-two characters the salt. Duplicating that into columns creates two sources of truth that can disagree after any partial migration, and the row then verifies against one set of parameters while your code believes another. The parameters are not secret and hiding them buys nothing: an attacker holding the database already knows how expensive each guess is going to be. The self-describing string is precisely what makes <code>needsRehash</code> possible — read the parameters out of the row, compare them with today\'s configuration, and re-store the hash on the next successful login, which is the only moment you hold the plaintext.',
            'Mọi trường đều đã nằm trong chính chuỗi ấy: <code>argon2id</code>, <code>v=19</code>, <code>m</code>, <code>t</code>, <code>p</code>, muối dạng base64 và phần băm. Chính khả năng tự mô tả đó cho phép MỘT cột chứa song song cả băm năm ngoái lẫn băm năm nay. Băm bcrypt cũng cùng ý tưởng — <code>$2b$12$</code> nói rõ biến thể và cost, hai mươi hai ký tự tiếp theo là muối. Chép lại chỗ đó ra thành cột là tạo ra HAI nguồn sự thật có thể cãi nhau sau bất kỳ cuộc chuyển đổi dở dang nào, và rồi cái hàng đó xác minh theo một bộ tham số trong khi mã của bạn tin vào một bộ khác. Tham số không phải bí mật, giấu đi cũng chẳng mua được gì: kẻ đang cầm cơ sở dữ liệu thì biết thừa mỗi lần đoán sẽ đắt cỡ nào. Chính khả năng tự mô tả ấy làm cho <code>needsRehash</code> khả thi — đọc tham số ra từ chính hàng đó, so với cấu hình hôm nay, rồi ghi lại băm mới ở lần đăng nhập thành công kế tiếp, khoảnh khắc duy nhất bạn còn cầm bản rõ.',
          ),
        }),

        mcq({
          prompt: B(
            'The same Vietnamese password typed on a Mac and on a phone can be two different byte strings. Measured on Node v22.21.0:' + code(
              "'mật'.normalize('NFC').length                          // 3 code points\n" +
              "'mật'.normalize('NFD').length                          // 5 code points\n" +
              "Buffer.from('mật'.normalize('NFC'), 'utf8').length     // 5 bytes\n" +
              "Buffer.from('mật'.normalize('NFD'), 'utf8').length     // 7 bytes",
            ) + 'What is the correct handling?',
            'Cùng một mật khẩu tiếng Việt gõ trên máy Mac và trên điện thoại có thể là hai chuỗi byte khác nhau. Đo thật trên Node v22.21.0:' + code(
              "'mật'.normalize('NFC').length                          // 3 code point\n" +
              "'mật'.normalize('NFD').length                          // 5 code point\n" +
              "Buffer.from('mật'.normalize('NFC'), 'utf8').length     // 5 byte\n" +
              "Buffer.from('mật'.normalize('NFD'), 'utf8').length     // 7 byte",
            ) + 'Cách xử lý đúng là gì?',
          ),
          options: [
            B(
              'Strip Vietnamese diacritics before hashing so every keyboard and OS always yields identical ASCII bytes',
              'Bỏ hết dấu tiếng Việt trước khi băm để mọi bàn phím và hệ điều hành luôn ra cùng một chuỗi byte ASCII',
            ),
            B(
              'Lowercase and trim whitespace on both signup and login, which clears keyboard encoding differences too',
              'Chuyển chữ thường và cắt khoảng trắng ở cả đăng ký lẫn đăng nhập để xoá luôn khác biệt mã hoá bàn phím',
            ),
            B(
              'Save the UTF-8 byte length beside the hash and try both NFC and NFD at login whenever the lengths differ',
              'Lưu độ dài byte UTF-8 cạnh chuỗi băm rồi thử cả hai dạng NFC và NFD lúc đăng nhập khi độ dài lệch nhau',
            ),
            B(
              'Run <code>normalize(\'NFKC\')</code> in one shared helper on both paths, without stripping accents or changing case',
              'Gọi <code>normalize(\'NFKC\')</code> trong một hàm dùng chung cho cả hai đường, không bỏ dấu hay đổi chữ hoa thường',
            ),
          ],
          correct: 3,
          explanation: EX(
            'macOS tends to hand you NFD and Windows and Android tend to hand you NFC, so without normalisation the same person with the same password logs in on one device and fails on the other. NIST SP 800-63B recommends NFKC explicitly — it canonicalises composed/decomposed forms as well as compatibility equivalents (such as ligatures or fullwidth letters) — and putting it in a single helper guarantees the two call sites never drift apart. Everything else on the list destroys entropy or invents a second code path: stripping diacritics throws away information the user chose, lowercasing removes about a third of a typical password\'s entropy, and a space is a legal password character. Note that the lesson prints the NFD byte length as 8; measured on Node 22 it is 7.',
            'macOS hay đưa NFD còn Windows và Android hay đưa NFC, nên không chuẩn hoá thì cùng một người với cùng một mật khẩu sẽ đăng nhập được trên máy này và trượt trên máy kia. NIST SP 800-63B khuyến nghị thẳng NFKC — phép này gộp các dạng tổ hợp/phân rã lẫn các ký tự tương thích (như chữ ghép hay ký tự toàn chiều rộng) — và đặt nó trong MỘT hàm phụ để hai chỗ gọi không bao giờ trôi lệch nhau. Mọi thứ còn lại trong danh sách đều phá entropy hoặc đẻ thêm một nhánh mã: bỏ dấu là vứt đi thông tin người dùng đã chọn, chuyển thường là bốc mất chừng một phần ba entropy của một mật khẩu điển hình, còn dấu cách là một ký tự mật khẩu hợp lệ. Lưu ý bài học in độ dài byte của dạng NFD là 8; đo trên Node 22 thì nó là 7.',
          ),
        }),

        mcq({
          prompt: B(
            'Registration checks the chosen password against Have I Been Pwned without sending it anywhere. Measured:' + code(
              "sha1('password') = 5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8\n" +
              'GET https://api.pwnedpasswords.com/range/5BAA6\n' +
              '  -> 1E4C9B93F3F0682250B6CF8331B7EE68FD8:10382543',
            ) + 'Which reading of this design is correct?',
            'Bước đăng ký đối chiếu mật khẩu vừa chọn với Have I Been Pwned mà không gửi nó đi đâu. Đo thật:' + code(
              "sha1('password') = 5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8\n" +
              'GET https://api.pwnedpasswords.com/range/5BAA6\n' +
              '  -> 1E4C9B93F3F0682250B6CF8331B7EE68FD8:10382543',
            ) + 'Cách hiểu nào về thiết kế này là đúng?',
          ),
          options: [
            B(
              'Only the five-character prefix leaves your server, so HIBP never sees the password; SHA-1 is fine here because it is only a lookup index',
              'Chỉ năm ký tự đầu rời khỏi máy chủ nên HIBP không biết mật khẩu là gì; SHA-1 dùng tốt ở đây vì nó chỉ là chỉ mục tra cứu',
            ),
            B(
              'The five-character prefix is a salted digest that the server cannot reverse, which makes the lookup safe even though a full SHA-1 hash is reversible',
              'Tiền tố năm ký tự là một digest đã trộn muối nên máy chủ không đảo ngược được, giúp tra cứu an toàn dù băm SHA-1 đầy đủ thì đảo được',
            ),
            B(
              'Because SHA-1 has known collision attacks, you must repeat the breach check with SHA-256 before accepting the password',
              'Vì SHA-1 đã có tấn công đụng độ, ứng dụng phải chạy thêm một lượt kiểm tra bằng SHA-256 trước khi chấp nhận mật khẩu',
            ),
            B(
              'Every login must block synchronously on HIBP and reject sign-ins whenever the API times out, to catch newly breached passwords',
              'Mọi lần đăng nhập phải chờ đồng bộ HIBP và chặn đăng nhập nếu API quá giờ, để kịp bắt những mật khẩu mới bị lộ',
            ),
          ],
          correct: 0,
          explanation: EX(
            'This is k-anonymity: the client sends <code>5BAA6</code>, receives every suffix sharing that prefix (about 850 suffixes per bucket), and does the final comparison locally, so the range endpoint sees a bucket rather than a question. <code>Add-Padding: true</code> hides the response size as well, which would otherwise be a weak signal. SHA-1\'s collision weakness is irrelevant because nothing here depends on collision resistance — the digest is a lookup key into a published dataset, and the password itself is still stored with Argon2id. Run the check on registration and password change (or at most asynchronously after login to warn the user); blocking every login synchronously and failing closed on a third-party timeout puts an external outage straight onto your hottest path. Fail open with a short timeout so an HIBP outage never locks users out.',
            'Đây là k-ẩn danh: client gửi <code>5BAA6</code>, nhận về mọi hậu tố chung tiền tố đó (khoảng 850 hậu tố mỗi nhóm), rồi tự so nốt ở máy mình, nên endpoint kia chỉ thấy một cái RỔ chứ không thấy một câu hỏi. <code>Add-Padding: true</code> giấu luôn kích thước phản hồi, thứ nếu không sẽ là một tín hiệu yếu. Chuyện SHA-1 yếu về đụng độ không liên quan gì ở đây, vì chẳng có gì trong cơ chế này dựa vào khả năng chống đụng độ — cái digest chỉ là khoá tra cứu vào một tập dữ liệu đã công bố, còn bản thân mật khẩu vẫn cất bằng Argon2id. Hãy đặt phép kiểm ở lúc đăng ký và lúc đổi mật khẩu (hoặc cùng lắm chạy bất đồng bộ sau đăng nhập để cảnh báo người dùng); chặn đồng bộ mọi lượt đăng nhập và hỏng theo hướng đóng khi API quá giờ sẽ đẩy ngay sự cố của bên thứ ba lên đường nóng nhất của bạn. Hãy hỏng theo hướng MỞ với timeout ngắn để sự cố từ HIBP không bao giờ khoá người dùng ở ngoài.',
          ),
        }),

        // ── Chương 3 — Phiên và cookie ──────────────────────────────────
        mcq({
          prompt: B(
            'The session lookup writes <code>activeAt</code> only when the stored value is more than five minutes old. Why not simply write it on every request?' + code(
              'if (now.getTime() - session.activeAt.getTime() > 5 * 60 * 1000) {\n' +
              '  await prisma.session.update({ where: { id: session.id }, data: { activeAt: now } });\n' +
              '}',
            ),
            'Phép tra cứu phiên chỉ ghi <code>activeAt</code> khi giá trị đã lưu cũ hơn năm phút. Sao không ghi luôn ở mọi request?' + code(
              'if (now.getTime() - session.activeAt.getTime() > 5 * 60 * 1000) {\n' +
              '  await prisma.session.update({ where: { id: session.id }, data: { activeAt: now } });\n' +
              '}',
            ),
          ),
          options: [
            B(
              'Because updating <code>activeAt</code> on every request keeps pushing the idle timer forward and defeats idle expiration completely',
              'Vì cập nhật <code>activeAt</code> ở mọi request sẽ liên tục đẩy mốc nghỉ về trước và làm mất hẳn tác dụng của hạn nghỉ',
            ),
            B(
              'Because updating on every request turns every read into a database write; a five-minute threshold cuts almost all of those writes',
              'Vì ghi ở mọi request sẽ biến mọi lượt đọc thành lệnh ghi cơ sở dữ liệu; ngưỡng năm phút bỏ được phần lớn số lệnh ghi đó',
            ),
            B(
              'Because parallel requests from the same browser tab would deadlock when trying to update the same session row at the exact same moment',
              'Vì các request song song từ cùng một tab trình duyệt sẽ khoá chết nhau khi cùng cập nhật một hàng phiên vào cùng một thời điểm',
            ),
            B(
              'Because <code>activeAt</code> also controls the absolute session limit, so updating it too often would let a session outlive thirty days',
              'Vì <code>activeAt</code> cũng quyết định luôn trần phiên tuyệt đối, nên dời nó quá thường xuyên sẽ kéo phiên vượt quá ba mươi ngày',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Sliding the idle window is the intended behaviour, not the problem — that is what idle expiry means, and it is bounded by <code>absoluteExpiresAt</code>, which is a separate column that never moves no matter how active the session is. The cost being avoided is purely throughput: a session read is a cheap indexed lookup, but turning every read into a read plus a write — across every image, API call and poll — turns the busiest table in the application into the busiest write path. The five-minute threshold removes roughly 99% of those writes, and five minutes of slack on a two-hour idle deadline is a rounding error. Rows do not deadlock on independent updates either.',
            'Đẩy cửa sổ nghỉ trôi tới chính là hành vi MONG MUỐN chứ không phải vấn đề — hạn nghỉ nghĩa là như vậy, và nó bị chặn bởi <code>absoluteExpiresAt</code>, một cột riêng không bao giờ xê dịch dù phiên hoạt động tới đâu. Cái chi phí đang tránh thuần tuý là thông lượng: đọc một phiên là một lượt tra chỉ mục rẻ tiền, nhưng biến mỗi lượt đọc thành đọc-cộng-ghi — tính cả từng cái ảnh, từng lời gọi API và từng lần hỏi thăm — là biến cái bảng bận nhất ứng dụng thành đường ghi bận nhất. Ngưỡng năm phút bỏ đi chừng 99% số lệnh ghi đó, và năm phút xê xích trên một hạn nghỉ hai tiếng chỉ là sai số làm tròn. Các hàng độc lập cũng không khoá chết nhau khi cập nhật.',
          ),
        }),

        mcq({
          prompt: B(
            'An application behind Nginx sets its session cookie with <code>secure: true</code>. In production, HTTPS is terminated at Nginx and the app is reached over plain HTTP inside the network. Which configuration line decides whether Express believes the request was secure?',
            'Một ứng dụng nằm sau Nginx đặt cookie phiên với <code>secure: true</code>. Trên production, HTTPS kết thúc ở Nginx còn ứng dụng thì được gọi qua HTTP trần bên trong mạng. Dòng cấu hình nào quyết định việc Express có tin rằng request đó là an toàn hay không?',
          ),
          options: [
            B(
              '<code>app.set(\'trust proxy\', 1)</code> — without it Express ignores <code>X-Forwarded-Proto</code>, so a correct HTTPS deployment believes it is on HTTP',
              '<code>app.set(\'trust proxy\', 1)</code> — thiếu nó thì Express bỏ qua <code>X-Forwarded-Proto</code> và nghĩ request HTTPS đó là HTTP',
            ),
            B(
              '<code>secure: process.env.NODE_ENV === \'production\'</code> — the flag has to be conditional, because <code>Secure</code> cookies cannot be set over the internal HTTP hop',
              '<code>secure: process.env.NODE_ENV === \'production\'</code> — cờ này buộc phải có điều kiện, vì cookie <code>Secure</code> không đặt được qua chặng HTTP nội bộ',
            ),
            B(
              '<code>sameSite: \'none\'</code> — a proxy makes the request cross-site, so <code>Lax</code> would drop the cookie',
              '<code>sameSite: \'none\'</code> — có proxy thì request thành xuyên trang, nên <code>Lax</code> sẽ làm rớt cookie',
            ),
            B(
              'None of them: the browser decides from the address bar, so the application\'s view of the protocol never matters',
              'Chẳng dòng nào cả: trình duyệt quyết định theo thanh địa chỉ, nên chuyện ứng dụng nghĩ gì về giao thức không bao giờ quan trọng',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The browser really does decide from its own address bar, so a <code>Secure</code> cookie set on an HTTPS page works regardless. But the application still has its own opinion of the protocol, and that opinion drives redirects to HTTPS, the <code>secure</code> guard in some session middlewares, and anything that logs or branches on <code>req.secure</code>. Express derives it from <code>X-Forwarded-Proto</code> only when <code>trust proxy</code> is configured. The conditional flag is the trap this replaces: writing <code>secure: NODE_ENV === \'production\'</code> is how <code>secure: false</code> eventually ships, and it is unnecessary because modern browsers treat <code>http://localhost</code> as a trustworthy origin and accept <code>Secure</code> cookies there. Add HSTS as well, so a plain-HTTP request to your domain never gets the chance to start.',
            'Trình duyệt đúng là quyết định theo thanh địa chỉ của chính nó, nên một cookie <code>Secure</code> đặt trên trang HTTPS thì vẫn chạy. Nhưng ứng dụng vẫn có ý kiến riêng về giao thức, và cái ý kiến ấy điều khiển việc chuyển hướng sang HTTPS, cái chốt <code>secure</code> trong vài middleware phiên, và mọi chỗ ghi log hay rẽ nhánh theo <code>req.secure</code>. Express chỉ suy ra nó từ <code>X-Forwarded-Proto</code> khi đã bật <code>trust proxy</code>. Cái cờ có điều kiện chính là cái bẫy mà dòng này thay thế: viết <code>secure: NODE_ENV === \'production\'</code> là con đường để rồi <code>secure: false</code> lên tới production, mà lại không cần thiết, vì trình duyệt hiện đại coi <code>http://localhost</code> là origin đáng tin và vẫn nhận cookie <code>Secure</code> ở đó. Thêm cả HSTS nữa, để một request HTTP trần tới tên miền của bạn không bao giờ có cơ hội bắt đầu.',
          ),
        }),

        mcq({
          prompt: B(
            'A product runs on <code>app.vidu.com</code>, with a WordPress blog on <code>blog.vidu.com</code> and a status page on <code>status.vidu.com</code> operated by a vendor. The session cookie is set with <code>Domain=vidu.com</code> "so it works everywhere". What has that decided?',
            'Một sản phẩm chạy ở <code>app.vidu.com</code>, blog WordPress ở <code>blog.vidu.com</code>, và trang trạng thái ở <code>status.vidu.com</code> do một nhà cung cấp bên ngoài vận hành. Cookie phiên đặt kèm <code>Domain=vidu.com</code> "cho nó chạy khắp nơi". Quyết định đó dẫn tới điều gì?',
          ),
          options: [
            B(
              'Nothing risky at all: <code>SameSite=Lax</code> still blocks cookies on requests between different hosts, isolating the blog from the main app',
              'Chẳng có gì rủi ro: <code>SameSite=Lax</code> vẫn chặn cookie giữa các host khác nhau, nên blog vẫn bị cách ly hoàn toàn khỏi ứng dụng chính',
            ),
            B(
              'Only extra bandwidth: the browser now sends that session cookie to three hosts instead of one',
              'Chỉ tốn thêm chút băng thông: trình duyệt giờ phải gửi cookie phiên đó tới cả ba host thay vì một',
            ),
            B(
              'Every subdomain now gets the cookie, so a blog XSS or subdomain takeover exposes the app; omit <code>Domain</code> to stay host-only',
              'Mọi tên miền con đều nhận được cookie, nên XSS ở blog hay chiếm tên miền con là lộ phiên; bỏ <code>Domain</code> để giữ riêng một host',
            ),
            B(
              'It is the only way to share sessions across hosts, and adding <code>Path=/admin</code> is enough to keep the cookie isolated from the blog',
              'Đó là cách duy nhất để dùng chung phiên xuyên host, và thêm <code>Path=/admin</code> là đủ để giữ cookie tách hẳn khỏi trang blog',
            ),
          ],
          correct: 2,
          explanation: EX(
            '<code>SameSite</code> works on the registrable domain, so <code>blog.vidu.com</code> and <code>app.vidu.com</code> are the <em>same site</em> and it does nothing between them — this is exactly the case it does not cover. Because the cookie now goes to every subdomain, a single XSS on the blog or a subdomain takeover on an abandoned CNAME can steal sessions for the whole product. <code>Path</code> is not a security boundary either: any page on the origin can read a path-scoped cookie by creating an iframe at that path, because the same-origin policy does not separate paths. Omitting <code>Domain</code> makes the cookie host-only, which is both the safest option and the one you get by typing nothing. If sharing really is required, put everything untrusted — the blog, the docs, user-generated content — on a completely different registrable domain rather than on a subdomain, and use the <code>__Host-</code> prefix so a subdomain cannot even write a cookie of that name.',
            '<code>SameSite</code> làm việc theo tên miền đăng ký được, nên <code>blog.vidu.com</code> và <code>app.vidu.com</code> là CÙNG MỘT SITE và nó chẳng làm gì giữa hai bên — đây đúng là ca mà nó không che. Vì cookie giờ được gửi tới mọi tên miền con, chỉ một lỗ XSS trên blog hoặc một cú chiếm tên miền con trên bản ghi CNAME bỏ hoang là đánh cắp được phiên của cả sản phẩm chính. <code>Path</code> cũng không phải ranh giới bảo mật: bất kỳ trang nào cùng origin đều đọc được cookie giới hạn theo path bằng cách dựng một iframe ở đúng path đó, vì chính sách cùng nguồn không tách theo path. Bỏ hẳn <code>Domain</code> làm cookie chỉ thuộc về đúng host, vừa là lựa chọn an toàn nhất vừa là thứ bạn có được bằng cách không gõ gì. Nếu thật sự cần dùng chung, hãy đẩy mọi thứ không đáng tin — blog, tài liệu, nội dung người dùng đăng — sang một tên miền đăng ký được HOÀN TOÀN KHÁC chứ đừng để ở tên miền con, và dùng tiền tố <code>__Host-</code> để một tên miền con thậm chí không ghi nổi một cookie cùng tên.',
          ),
        }),

        mcq({
          prompt: B(
            'Sign-out calls <code>res.clearCookie(\'__Host-session\')</code> and returns 200. The user is still logged in on the next request. Which two things are wrong?',
            'Nút đăng xuất gọi <code>res.clearCookie(\'__Host-session\')</code> rồi trả 200. Request kế tiếp người dùng vẫn đang đăng nhập. Hai chỗ sai là gì?',
          ),
          options: [
            B(
              'The <code>__Host-</code> prefix locks a cookie until it expires, and the browser only removes it when the server issues a replacement cookie under a new name',
              'Tiền tố <code>__Host-</code> khoá cookie cho tới khi hết hạn, và trình duyệt chỉ xoá nó khi máy chủ phát một cookie thay thế mang tên khác',
            ),
            B(
              'The response is missing <code>Cache-Control: no-store</code> so proxies cache the session, and the cookie must be cleared with <code>maxAge: 0</code> instead of <code>clearCookie</code>',
              'Phản hồi thiếu <code>Cache-Control: no-store</code> nên proxy lưu đệm phiên, và phải xoá cookie bằng <code>maxAge: 0</code> thay vì <code>clearCookie</code>',
            ),
            B(
              'Sign-out must be a GET so the browser applies <code>Set-Cookie</code>, and the status must be 204 because a response body makes some browsers ignore cookie updates',
              'Đăng xuất phải là GET để trình duyệt áp <code>Set-Cookie</code>, và mã phải là 204 vì phản hồi có thân sẽ khiến vài trình duyệt bỏ qua việc đổi cookie',
            ),
            B(
              'Without <code>secure: true</code>, browsers reject the <code>__Host-</code> <code>Set-Cookie</code> header, and the session row in the database was never revoked',
              'Thiếu <code>secure: true</code> khiến trình duyệt từ chối hẳn header <code>Set-Cookie</code> của cookie <code>__Host-</code>, và hàng phiên trong DB chưa bị thu hồi',
            ),
          ],
          correct: 3,
          explanation: EX(
            'A cookie prefixed with <code>__Host-</code> must carry <code>Secure</code> (plus <code>Path=/</code> and no <code>Domain</code>) on <em>every</em> <code>Set-Cookie</code> header, including the one that expires it. Express\'s <code>res.clearCookie</code> already defaults <code>path</code> to <code>\'/\'</code>, but omits <code>Secure</code> unless you pass <code>secure: true</code> — so the browser rejects the header outright and leaves the live cookie untouched. (For cookies with a custom <code>path</code> or <code>domain</code>, omitting those matching keys also fails to clear the original cookie; <code>SameSite</code> is not part of a cookie\'s storage key.) The second half matters even more: clearing a cookie only asks the browser to drop it. The session token itself stays valid until the database row is revoked, so anyone who copied it on a shared machine keeps working. Revoke the row, and pass the matching options when clearing the cookie.',
            'Một cookie mang tiền tố <code>__Host-</code> bắt buộc phải có <code>Secure</code> (cùng <code>Path=/</code> và không có <code>Domain</code>) ở MỌI header <code>Set-Cookie</code>, kể cả header dùng để xoá nó. Hàm <code>res.clearCookie</code> của Express vốn đã mặc định <code>path: \'/\'</code>, nhưng bỏ thiếu <code>Secure</code> nếu bạn không truyền <code>secure: true</code> — khiến trình duyệt từ chối hẳn header đó và giữ nguyên cookie đang sống. (Với các cookie có <code>path</code> hay <code>domain</code> riêng, truyền lệch các khoá đó cũng không xoá được cookie cũ; còn <code>SameSite</code> không thuộc khoá định danh cookie.) Nửa thứ hai còn quan trọng hơn: xoá cookie chỉ là lời đề nghị trình duyệt thôi gửi tín vật. Bản thân tín vật phiên vẫn còn hiệu lực cho tới khi hàng trong cơ sở dữ liệu bị thu hồi, nên ai đã kịp sao chép nó trên máy dùng chung vẫn dùng tiếp bình thường. Hãy thu hồi hàng phiên, và truyền đủ tuỳ chọn khớp lúc xoá cookie.',
          ),
        }),

        mcq({
          prompt: B(
            'A CSRF middleware allows every mutating request whose <code>Sec-Fetch-Site</code> is <code>same-origin</code> or <code>none</code>, and blocks <code>same-site</code> and <code>cross-site</code>. Why can this header be trusted, and what does <code>none</code> mean?',
            'Một middleware chống CSRF cho qua mọi request có thay đổi trạng thái mà <code>Sec-Fetch-Site</code> là <code>same-origin</code> hoặc <code>none</code>, và chặn <code>same-site</code> cùng <code>cross-site</code>. Vì sao header này tin được, và <code>none</code> nghĩa là gì?',
          ),
          options: [
            B(
              'The browser signs it with a per-session TLS key so scripts cannot tamper with it, and <code>none</code> means the browser could not identify the origin',
              'Trình duyệt ký nó bằng khoá TLS theo từng phiên để script không sửa được, còn <code>none</code> nghĩa là trình duyệt không xác định được nguồn',
            ),
            B(
              'Browsers forbid page JavaScript from setting <code>Sec-</code> headers, and <code>none</code> means user-initiated navigation like a typed URL or bookmark',
              'Trình duyệt cấm JavaScript đặt header <code>Sec-</code>, còn <code>none</code> nghĩa là người dùng tự mở trang như gõ URL hay bấm dấu trang',
            ),
            B(
              'The browser checks it against the <code>Origin</code> header before sending, and <code>none</code> means the request carried no session cookies',
              'Trình duyệt đối chiếu nó với header <code>Origin</code> trước khi gửi, còn <code>none</code> nghĩa là request không kèm theo cookie phiên nào',
            ),
            B(
              'It cannot be trusted because <code>curl</code> can send any header value, so <code>none</code> just marks non-browser clients and only a CSRF token helps',
              'Không tin được vì <code>curl</code> gửi giá trị nào cũng xong, nên <code>none</code> chỉ đánh dấu client ngoài trình duyệt và chỉ token CSRF mới giúp',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The header is set by the browser and lives in the forbidden-header-name list, so no script on the page can forge it — that is what makes it stronger than <code>Referer</code>, which a referrer policy can suppress. <code>none</code> is the user typing an address or following a bookmark, which is exactly the case that must stay allowed. And it covers the case <code>SameSite=Lax</code> does not: a request from <code>blog.vidu.com</code> is <em>same-site</em>, so the cookie is sent, and only this check blocks it. The <code>curl</code> objection misses the shape of the attack: CSRF is about a credential the browser attaches automatically, and <code>curl</code> has no session cookie to attach. Decide deliberately what "no header at all" should mean for your API — native apps and server-to-server callers should be on a bearer token and exempt.',
            'Header này do TRÌNH DUYỆT đặt và nằm trong danh sách tên header bị cấm, nên không script nào trên trang giả mạo được — đó là chỗ nó mạnh hơn <code>Referer</code>, thứ mà một chính sách referrer có thể dập tắt. <code>none</code> là lúc người dùng tự gõ địa chỉ hoặc bấm dấu trang, đúng cái ca bắt buộc phải cho qua. Và nó che được ca mà <code>SameSite=Lax</code> không che: một request từ <code>blog.vidu.com</code> là CÙNG SITE nên cookie vẫn được gửi, và chỉ phép kiểm này mới chặn nổi. Lý lẽ "curl gửi gì chẳng được" thì trượt mất hình dạng của cú tấn công: CSRF nói về một tín vật mà TRÌNH DUYỆT tự đính vào, còn <code>curl</code> thì làm gì có cookie phiên nào để đính. Hãy quyết định có chủ đích rằng "không có header nào" nghĩa là gì với API của bạn — ứng dụng native và các bên gọi máy-tới-máy nên dùng bearer token và được miễn.',
          ),
        }),

        mcq({
          prompt: B(
            'A double-submit CSRF guard generates a random value, puts it in a cookie on <code>app.vidu.com</code>, and accepts a form POST when the <code>_csrf</code> body field equals the cookie. An attacker controls <code>cu.vidu.com</code>, an abandoned subdomain. What happens, and what fixes it?',
            'Một lớp chống CSRF kiểu gửi-đôi sinh một giá trị ngẫu nhiên, đặt vào cookie trên <code>app.vidu.com</code>, và cho qua một form POST khi trường <code>_csrf</code> trong thân bằng đúng cookie đó. Kẻ tấn công đang kiểm soát <code>cu.vidu.com</code>, một tên miền con bỏ hoang. Chuyện gì xảy ra, và sửa thế nào?',
          ),
          options: [
            B(
              'Nothing happens: the same-origin policy stops <code>cu.vidu.com</code> from reading the victim\'s cookie, so no extra fix is needed',
              'Chẳng sao cả: chính sách cùng nguồn chặn <code>cu.vidu.com</code> đọc cookie nạn nhân nên hai bên không khớp được',
            ),
            B(
              'The subdomain plants its own cookie for <code>vidu.com</code> and submits that value in the form; bind the token to the session id with an HMAC',
              'Tên miền con tự đặt cookie cho <code>vidu.com</code> rồi gửi đúng giá trị đó trong form; hãy gắn token với mã phiên bằng chữ ký HMAC',
            ),
            B(
              'The guard fails open whenever a cross-site form omits <code>_csrf</code>, so the fix is explicitly rejecting requests with a missing field',
              'Lớp chắn hỏng theo hướng mở mỗi khi form xuyên trang bỏ trống <code>_csrf</code>, nên cách sửa là từ chối mọi request thiếu trường này',
            ),
            B(
              'Comparing the form field and cookie with <code>===</code> leaks the token one byte at a time over the network, so the fix is switching to <code>timingSafeEqual</code>',
              'Phép so cookie và trường form bằng <code>===</code> làm rò token từng byte qua thời gian phản hồi, nên cách sửa là đổi sang <code>timingSafeEqual</code>',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The attacker does not need to read anything. A subdomain can set cookies for the parent domain (<code>Domain=vidu.com</code>, and even use a more specific <code>Path</code> to take precedence over a host-only cookie), then auto-submit a plain HTML form POST to <code>app.vidu.com</code> with the same value in <code>_csrf</code> — no CORS preflight is needed, and because both hosts are same-site, the victim\'s <code>SameSite=Lax</code> session cookie goes along too. The guard compares two attacker-chosen strings and accepts the request. Signing the token as <code>HMAC(csrfKey, sessionId + "." + random)</code> and verifying the signature against the <em>current</em> session breaks it, because the attacker cannot compute a signature for the victim\'s session id. Timing is not the weakness here (the value is echoed back by the client, not guessed) and rejecting a missing field was already happening. Note the cheaper order from the lesson: <code>SameSite=Lax</code> with the <code>__Host-</code> prefix first, then the <code>Sec-Fetch-Site</code> check, and a signed token only when you are embedded cross-site, on a different origin, or stuck with an untrusted subdomain.',
            'Kẻ tấn công đâu cần đọc gì. Một tên miền con GHI được cookie cho tên miền cha (<code>Domain=vidu.com</code>, thậm chí đặt <code>Path</code> hẹp hơn để đứng trước cookie theo host), rồi tự gửi một form POST HTML bình thường tới <code>app.vidu.com</code> mang đúng giá trị ấy trong <code>_csrf</code> — không cần preflight CORS, và vì hai host cùng site nên cookie phiên <code>SameSite=Lax</code> của nạn nhân cũng đi kèm luôn. Lớp chắn đem so hai chuỗi do chính kẻ tấn công chọn và cho qua. Ký token thành <code>HMAC(khoaCsrf, maPhien + "." + ngauNhien)</code> rồi kiểm chữ ký với ĐÚNG phiên hiện tại là phá được, vì kẻ tấn công không tính nổi chữ ký cho mã phiên của nạn nhân. Thời gian không phải chỗ yếu ở đây (giá trị do chính client dội lại chứ có phải đoán đâu), còn chuyện từ chối khi thiếu trường thì vốn đã làm rồi. Để ý thứ tự rẻ tiền hơn mà bài học đưa ra: <code>SameSite=Lax</code> kèm tiền tố <code>__Host-</code> trước, rồi tới phép kiểm <code>Sec-Fetch-Site</code>, và chỉ dùng token có ký khi bạn bị nhúng xuyên trang, ở một origin khác, hoặc kẹt với một tên miền con không đáng tin.',
          ),
        }),

        mcq({
          prompt: B(
            'A team moves sessions out of PostgreSQL and into an encrypted cookie, arguing that it removes a lookup and scales with no shared state. Six months later they are asked for a working "sign out of all devices". What is the honest position?',
            'Một nhóm chuyển phiên khỏi PostgreSQL và nhét vào một cookie đã mã hoá, với lý lẽ rằng nó bỏ được một lượt tra cứu và mở rộng được mà không cần trạng thái dùng chung. Sáu tháng sau họ bị yêu cầu làm "đăng xuất khỏi mọi thiết bị" chạy thật. Cách nhìn trung thực là gì?',
          ),
          options: [
            B(
              'Add a Redis denylist for revoked session ids and you keep stateless scaling, paying only for one small Redis entry per logged-out user',
              'Thêm danh sách chặn trên Redis cho các mã phiên đã thu hồi là giữ được kiểu mở rộng phi trạng thái, chỉ tốn một khoá nhỏ mỗi người',
            ),
            B(
              'Re-encrypt the session cookie on every response with a new timestamp so any older copies on other devices immediately fail to decrypt',
              'Mã hoá lại cookie phiên ở mỗi phản hồi kèm dấu thời gian mới để mọi bản sao cũ trên các thiết bị khác lập tức không giải mã được nữa',
            ),
            B(
              'Instant revocation breaks statelessness: you must check a shared store on every request, bringing back the lookup you removed',
              'Thu hồi tức thì làm mất tính phi trạng thái: phải tra một kho chung ở mọi request, mang lại đúng lượt tra vừa bỏ',
            ),
            B(
              'There is no real trade-off: a 4096-byte cookie has plenty of space for a revocation list, letting the cookie invalidate older copies',
              'Vốn không có đánh đổi gì: cookie 4096 byte thừa chỗ chứa danh sách thu hồi, cho phép cookie tự vô hiệu hoá các bản sao cũ',
            ),
          ],
          correct: 2,
          explanation: EX(
            'A cookie session decrypts and states who you are until <code>expiresAt</code> passes; nothing on the server can withdraw that, and re-encrypting on every response only affects the copy in the honest user\'s browser, not the copy the attacker took. Every workaround — a denylist, a version counter, a "sessions changed at" timestamp — is a store you consult on every request, which is precisely the lookup the design existed to remove, and now you have it without the device list, the audit trail or the ability to ask any question about who was logged in when. The 4096-byte budget is shared with every other cookie on the origin and the whole thing is uploaded on every request, so it is a ceiling, not spare room. The lesson is to decide up front: if instant revocation is a requirement, this option is already excluded.',
            'Một phiên nằm trong cookie sẽ giải mã ra và khai báo bạn là ai cho tới khi <code>expiresAt</code> trôi qua; không thứ gì phía máy chủ rút lại được điều đó, còn mã hoá lại ở mỗi phản hồi thì chỉ tác động tới bản nằm trong trình duyệt của người dùng thật thà, không đụng gì tới bản kẻ tấn công đã cầm. Mọi cách chữa cháy — danh sách chặn, số phiên bản, một dấu thời gian "phiên đã đổi lúc" — đều là một cái kho phải HỎI ở mọi request, tức đúng cái lượt tra cứu mà thiết kế này sinh ra để bỏ đi, và giờ bạn có nó mà không kèm danh sách thiết bị, không kèm dấu vết kiểm toán, cũng không trả lời nổi câu hỏi nào về việc ai đã đăng nhập lúc nào. Ngân sách 4096 byte thì dùng chung với mọi cookie khác của origin đó, và cả cục ấy được tải lên ở MỌI request, nên nó là cái TRẦN chứ không phải chỗ trống. Bài học là quyết cho xong từ đầu: nếu thu hồi tức thì là một yêu cầu, thì lựa chọn này đã bị loại từ trước.',
          ),
        }),

        // ── Chương 4 — JWT ──────────────────────────────────────────────
        mcq({
          prompt: B(
            'A verifier parses the JWT into an object, re-serialises the header and payload with <code>JSON.stringify</code>, and recomputes the HMAC over the result. Every token it issued itself verifies; tokens minted by a second service fail. Why?',
            'Một bộ kiểm phân tích JWT thành object, tuần tự hoá lại header và payload bằng <code>JSON.stringify</code>, rồi tính lại HMAC trên kết quả đó. Mọi token do chính nó phát đều kiểm qua; token do một dịch vụ thứ hai đúc ra thì trượt. Vì sao?',
          ),
          options: [
            B(
              'The two services disagree on the secret, which only shows up on tokens that crossed the boundary',
              'Hai dịch vụ bất đồng về bí mật, và điều đó chỉ lộ ra ở những token đi qua ranh giới',
            ),
            B(
              'The second service computes the HMAC before adding the <code>iat</code> timestamp, so its payload has one extra field at verification time',
              'Dịch vụ thứ hai tính HMAC trước khi gắn dấu thời gian <code>iat</code>, khiến payload của nó có thêm một trường lúc mang đi kiểm',
            ),
            B(
              'The signature covers the exact received <code>header.payload</code> string; re-serializing can change key order or whitespace',
              'Chữ ký phủ lên đúng chuỗi <code>header.payload</code> đã nhận; tuần tự hoá lại có thể làm đổi thứ tự khoá hoặc khoảng trắng',
            ),
            B(
              'The second service encodes with standard base64 while the verifier decodes base64url, and Node throws on the trailing padding characters',
              'Dịch vụ thứ hai mã hoá bằng base64 chuẩn còn bộ kiểm giải mã base64url, và Node ném lỗi với các ký tự đệm ở cuối chuỗi',
            ),
          ],
          correct: 2,
          explanation: EX(
            'JWS signs bytes, not objects. The verifier must HMAC the two received segments exactly as they arrived, then decode — this is the same rule as webhook signatures in Lesson 1.3, and it is why the ordering is verify first, parse second. A round trip through <code>JSON.parse</code> and <code>JSON.stringify</code> is not identity: key order follows insertion, spacing is normalised, and numbers are reformatted. The self-issued tokens pass only because the same code produced them. Two details worth knowing while you are here: a shared secret would fail on <em>every</em> such token, not selectively; and Node\'s decoder is lenient in both directions — <code>Buffer.from(x, \'base64url\')</code> happily accepts padded standard base64, and <code>\'base64\'</code> accepts base64url, so a hand-rolled parser will not catch an encoder that emits the wrong alphabet. A strict RFC 7515 parser will, and the tokens will break in a URL.',
            'JWS ký lên BYTE, không ký lên object. Bộ kiểm phải HMAC đúng hai đoạn đã nhận, y nguyên như lúc chúng tới, rồi mới giải mã — cùng đúng cái luật của chữ ký webhook ở bài 1.3, và đó là lý do thứ tự phải là kiểm trước, phân tích sau. Một vòng qua <code>JSON.parse</code> rồi <code>JSON.stringify</code> không phải phép đồng nhất: thứ tự khoá đi theo thứ tự chèn, khoảng trắng bị chuẩn hoá, số bị định dạng lại. Những token tự phát chỉ qua được vì cùng một đoạn mã sinh ra chúng. Hai chi tiết đáng biết luôn: nếu lệch bí mật thì MỌI token loại đó đều trượt chứ không trượt có chọn lọc; và bộ giải mã của Node dễ dãi cả hai chiều — <code>Buffer.from(x, \'base64url\')</code> nhận luôn base64 chuẩn có đệm, còn <code>\'base64\'</code> thì nhận base64url, nên một bộ phân tích tự viết sẽ KHÔNG bắt được một bộ mã hoá dùng sai bảng chữ. Một bộ phân tích chặt theo RFC 7515 thì bắt được, và token ấy sẽ vỡ khi nằm trong URL.',
          ),
        }),

        mcq({
          prompt: B(
            'A JWT session cookie has grown as claims were added "to save a lookup": permissions, a display name, a feature-flag map. Users on one browser report that they simply cannot log in — no error, the login call returns 200. What is the most likely cause?',
            'Một cookie phiên dạng JWT phình ra vì các claim được thêm dần "cho đỡ phải tra cứu": danh sách quyền, tên hiển thị, một bản đồ cờ tính năng. Người dùng trên một trình duyệt báo là họ đơn giản không đăng nhập được — không lỗi gì cả, lời gọi đăng nhập trả về 200. Nguyên nhân khả dĩ nhất là gì?',
          ),
          options: [
            B(
              'The token exceeded the 4096-byte cookie limit, so the browser silently drops it instead of storing it',
              'Token vượt trần 4096 byte của cookie, nên trình duyệt lặng lẽ từ chối lưu và phiên không được giữ',
            ),
            B(
              'The token passed the signature size limit, so the HMAC is truncated and verification fails on the next request',
              'Token vượt giới hạn kích thước chữ ký, nên HMAC bị cắt cụt và phép kiểm ở request kế tiếp bị trượt',
            ),
            B(
              'The feature-flag map contains a value that breaks JSON parsing after base64url decoding',
              'Bản đồ cờ tính năng chứa một giá trị làm hỏng việc phân tích JSON sau khi giải mã base64url',
            ),
            B(
              'The browser is enforcing <code>SameSite=Lax</code>, which drops cookies above a size threshold on cross-site navigation',
              'Trình duyệt đang áp <code>SameSite=Lax</code>, thứ làm rớt các cookie vượt một ngưỡng kích thước khi điều hướng xuyên trang',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Around 4 KB the cookie stops being set at all, with no error anywhere — the login response is a perfectly good 200, and the failure appears one request later as "not logged in". If the token travels in a header instead you meet your proxy\'s header limit, often 8 KB, in exactly the same silent way. Signatures do not truncate, and nothing about <code>SameSite</code> depends on size. The structural fix is the rule from Lesson 4.1: put an <b>id</b> in the token and look the rest up. Note that the size is paid on every single request — a 900-character token across forty requests on one page is about 35 KB of upload per page view, against 1.7 KB for a 43-character session id, and on a mobile connection that is a number the user feels.',
            'Quanh mốc 4 KB thì cookie thôi hẳn không được đặt nữa, mà chẳng có lỗi ở đâu cả — phản hồi đăng nhập vẫn là một mã 200 đẹp đẽ, và chỗ hỏng hiện ra ở request sau đó dưới dạng "chưa đăng nhập". Nếu token đi trong header thì bạn đụng trần header của proxy, thường 8 KB, và cũng lặng lẽ đúng như vậy. Chữ ký thì không bị cắt cụt, còn <code>SameSite</code> chẳng liên quan gì tới kích thước. Cách sửa về mặt cấu trúc là luật ở bài 4.1: nhét MỘT CÁI ID vào token rồi tra phần còn lại. Để ý rằng cái kích thước ấy phải trả ở MỌI request — một token 900 ký tự nhân bốn mươi request của một trang là khoảng 35 KB tải lên cho mỗi lượt xem trang, so với 1,7 KB của một mã phiên 43 ký tự; trên mạng di động thì đó là con số người dùng cảm nhận được.',
          ),
        }),

        mcq({
          prompt: B(
            'A verifier picks its key from the token\'s <code>kid</code>. Two variants are proposed. Which is safe, and why?' + code(
              '1:  const pem = fs.readFileSync(`/etc/keys/${kid}.pem`);\n' +
              '    if (!pem) throw new Error("kid khong biet");\n\n' +
              '2:  const key = KEYS.get(kid);          // a fixed Map, exact-match only\n' +
              '    if (!key) throw new Error("kid khong biet");',
            ),
            'Một bộ kiểm chọn khoá theo <code>kid</code> nằm trong token. Có hai biến thể được đề xuất. Cái nào an toàn, và vì sao?' + code(
              '1:  const pem = fs.readFileSync(`/etc/keys/${kid}.pem`);\n' +
              '    if (!pem) throw new Error("kid khong biet");\n\n' +
              '2:  const key = KEYS.get(kid);          // một Map cố định, chỉ khớp chính xác\n' +
              '    if (!key) throw new Error("kid khong biet");',
            ),
          ),
          options: [
            B(
              'Variant 1, because reading from disk picks up rotated keys without a redeploy, and the check rejects unknown <code>kid</code> values',
              'Biến thể 1, vì đọc từ đĩa giúp nhận khoá xoay mới mà không cần deploy lại, còn phép kiểm đã chặn mọi <code>kid</code> lạ',
            ),
            B(
              'Variant 2, because <code>kid</code> is attacker-controlled: Variant 1 lets <code>../</code> traversal load unintended <code>.pem</code> files from disk',
              'Biến thể 2, vì <code>kid</code> do kẻ tấn công kiểm soát: biến thể 1 cho phép <code>../</code> nạp nhầm file <code>.pem</code> ngoài thư mục khoá',
            ),
            B(
              'Both are safe once <code>algorithms: [\'RS256\']</code> is pinned, because locking the algorithm makes the key lookup path irrelevant',
              'Cả hai đều an toàn khi ghim <code>algorithms: [\'RS256\']</code>, vì ghim thuật toán rồi thì nguồn khoá chẳng đáng ngại',
            ),
            B(
              'Neither: a verifier should never select keys from token headers, so the only safe setup is one global key with no <code>kid</code>',
              'Chẳng cái nào: bộ kiểm không được chọn khoá theo header token, nên chỉ một khoá duy nhất không <code>kid</code> mới an toàn',
            ),
          ],
          correct: 1,
          explanation: EX(
            '<code>kid</code> names <em>which</em> key, and that is a legitimate and necessary design — it is what makes rotation with two live keys possible. What makes it dangerous is that the value arrives from the network, so it is untrusted user input: never interpolate it into a filesystem path, a SQL query or a template string. In Variant 1, a <code>kid</code> containing <code>../</code> can escape <code>/etc/keys/</code> and load any other <code>.pem</code> file on disk (such as a known certificate, a test key, or another service\'s key); if there were no fixed <code>.pem</code> suffix, pointing to <code>/dev/null</code> would even yield an empty buffer for HMAC. Pinning <code>algorithms</code> stops algorithm confusion, not loading the wrong key file. Using a fixed <code>Map</code> (avoiding plain-object prototype keys like <code>toString</code>) ensures only allow-listed keys can ever be selected. One more rule from the same lesson: an unknown <code>kid</code> is a rejected token — falling back to a default key turns "which key signed this" into "any key I have will do".',
            '<code>kid</code> nói rằng khoá NÀO, và đó là một thiết kế chính đáng và cần thiết — chính nó làm cho việc xoay khoá với hai khoá cùng sống trở nên khả thi. Thứ làm nó nguy hiểm là giá trị ấy đi vào TỪ MẠNG, nên nó là đầu vào không đáng tin: đừng bao giờ nối nó vào đường dẫn file, câu SQL hay chuỗi mẫu. Ở biến thể 1, một <code>kid</code> chứa <code>../</code> có thể thoát khỏi <code>/etc/keys/</code> và nạp bất kỳ file <code>.pem</code> nào khác trên đĩa (như một chứng chỉ công khai, khoá thử nghiệm hay khoá của dịch vụ khác); nếu không có đuôi <code>.pem</code> cố định, trỏ tới <code>/dev/null</code> thậm chí còn trả về buffer rỗng để tự ký HMAC. Ghim <code>algorithms</code> chỉ chặn lẫn lộn thuật toán, không ngăn được việc nạp nhầm file khoá. Dùng một <code>Map</code> cố định (tránh luôn các khoá prototype như <code>toString</code> của object thường) bảo đảm chỉ các khoá nằm trong danh sách cho phép mới được chọn. Thêm một luật nữa từ cùng bài học: <code>kid</code> lạ là token BỊ TỪ CHỐI — lùi về một khoá mặc định là biến "khoá nào đã ký cái này" thành "khoá nào tôi có cũng được".',
          ),
        }),

        mcq({
          prompt: B(
            'A middleware runs before authentication, calls <code>jwt.decode(token)</code>, attaches <code>sub</code> to <code>req.userId</code>, and writes it to the audit log. The route handler afterwards calls <code>jwt.verify</code> properly. Is the middleware a problem?',
            'Một middleware chạy TRƯỚC phần xác thực, gọi <code>jwt.decode(token)</code>, gắn <code>sub</code> vào <code>req.userId</code> rồi ghi vào nhật ký kiểm toán. Handler của route phía sau thì gọi <code>jwt.verify</code> đàng hoàng. Middleware đó có phải là vấn đề không?',
          ),
          options: [
            B(
              'No: <code>decode</code> never grants route access, and since <code>jwt.verify</code> still runs in the handler, a forged token causes no real harm',
              'Không: <code>decode</code> không cấp quyền vào route, và vì <code>jwt.verify</code> vẫn chạy ở handler sau nên token giả không gây hại đáng kể',
            ),
            B(
              'No, as long as the middleware also checks <code>exp</code>, which is the only check <code>decode</code> omits',
              'Không, miễn là middleware kiểm thêm <code>exp</code>, đúng bước xác thực duy nhất mà <code>decode</code> bỏ qua',
            ),
            B(
              'Yes, but only because <code>decode</code> throws an uncaught error on malformed base64 and crashes the server before the route handler runs',
              'Có, nhưng chỉ vì <code>decode</code> ném lỗi chưa bắt trên chuỗi base64 hỏng và làm sập máy chủ trước khi route handler kịp chạy',
            ),
            B(
              'Yes: <code>decode</code> skips signature checks, letting senders forge audit logs and leaving unverified data on <code>req</code>',
              'Có: <code>decode</code> bỏ qua bước kiểm chữ ký, khiến người gửi giả được nhật ký kiểm toán và để dữ liệu chưa kiểm trên <code>req</code>',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The middleware does not grant access, and if the log line were the end of it the damage would be bounded — but a forged identity in an audit log is exactly the thing an audit log exists to prevent, and Chapter 11 depends on those lines being trustworthy. The larger risk is drift: a value on <code>req</code> that came from an unverified token gets used later for rate-limit keys, cache keys, tenant selection or metrics, and none of those call sites can tell it was never checked. <code>decode</code> exists for tooling; every use of it in a request path is a decision to trust unverified input, and the audit from Lesson 4.2 is to grep for it and read every result. If the log needs an id, log it <em>after</em> verification, or log nothing.',
            'Middleware này không cấp quyền cho ai, và nếu câu chuyện dừng ở một dòng log thì thiệt hại còn giới hạn — nhưng một danh tính giả mạo nằm trong nhật ký kiểm toán đúng là thứ mà nhật ký kiểm toán sinh ra để ngăn, và cả chương 11 dựa vào việc những dòng ấy đáng tin. Rủi ro lớn hơn là sự trôi dạt: một giá trị gắn lên <code>req</code> mà đi ra từ token CHƯA kiểm rồi sẽ được dùng làm khoá giới hạn tần suất, khoá cache, chỗ chọn tenant hay số liệu thống kê, và không chỗ gọi nào trong số đó nhận ra rằng nó chưa từng được kiểm. <code>decode</code> sinh ra cho công cụ; mọi lần dùng nó trên đường đi của một request là một quyết định tin vào đầu vào chưa kiểm, và phép soát ở bài 4.2 là grep nó ra rồi đọc từng kết quả. Nếu log cần một cái mã, hãy ghi nó SAU khi kiểm, hoặc không ghi gì.',
          ),
        }),

        mcq({
          prompt: B(
            'Access tokens live fifteen minutes, and verification intermittently rejects valid tokens a minute early with <code>JWTExpired</code>. Someone proposes raising <code>clockTolerance</code> from 5 seconds to 5 minutes. What is the effect, and what is the right fix?',
            'Access token sống mười lăm phút, và bộ kiểm thỉnh thoảng từ chối các token hợp lệ sớm một phút với lỗi <code>JWTExpired</code>. Có người đề xuất nâng <code>clockTolerance</code> từ 5 giây lên 5 phút. Hệ quả là gì, và cách sửa đúng là gì?',
          ),
          options: [
            B(
              'It extends every expired token by five minutes for all users; fix the server clock drift with NTP instead of masking it',
              'Nó kéo dài mọi token đã hết hạn thêm năm phút cho tất cả người dùng; hãy sửa lệch đồng hồ bằng NTP thay vì che đi',
            ),
            B(
              'It has no security impact: <code>clockTolerance</code> only relaxes <code>nbf</code> checks for early tokens and never extends the <code>exp</code> deadline',
              'Nó không ảnh hưởng an toàn: <code>clockTolerance</code> chỉ nới phép kiểm <code>nbf</code> cho token tới sớm chứ không bao giờ nới hạn <code>exp</code>',
            ),
            B(
              'It solves the problem safely: a token only five minutes past <code>exp</code> was issued recently, so raising the tolerance is the proper fix',
              'Nó chữa lỗi một cách an toàn: token mới quá hạn <code>exp</code> năm phút vẫn vừa phát gần đây, nên tăng dung sai là cách sửa đúng',
            ),
            B(
              'It breaks deterministic checks: the tolerance shifts <code>iat</code> on each node, so you must also restart every verifier together to sync them',
              'Nó làm phép kiểm mất tính tất định: dung sai làm lệch <code>iat</code> ở từng máy, nên còn phải khởi động lại mọi bộ kiểm cùng lúc',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Tolerance widens the window on both sides of every time-based claim, <code>exp</code> included, for everyone. Turning a fifteen-minute token into a twenty-minute one is not a small change: the fifteen minutes was a deliberate choice about how long a stolen token keeps working, and this quietly renegotiates it. Servers drift by milliseconds when NTP works and by minutes when it does not, so single-digit seconds absorbs normal skew and anything larger is a symptom to investigate — <code>timedatectl status</code> and a working time client fix the cause, and they fix other things too. The related habit from the same lesson is to reject rather than repair: a missing <code>aud</code>, an unparseable <code>exp</code>, an unknown <code>iss</code> are all one identical 401, never "well, the signature was valid".',
            'Dung sai nới cửa sổ ra CẢ HAI PHÍA của mọi claim theo thời gian, kể cả <code>exp</code>, cho tất cả mọi người. Biến một token mười lăm phút thành hai mươi phút không phải thay đổi nhỏ: con số mười lăm phút là một lựa chọn có chủ đích về việc một token bị cắp còn dùng được bao lâu, và cái này âm thầm đàm phán lại nó. Máy chủ lệch nhau vài mili-giây khi NTP chạy đúng và lệch vài phút khi nó hỏng, nên dung sai một chữ số giây là đủ nuốt độ lệch bình thường, còn lớn hơn thế là một triệu chứng phải đi điều tra — <code>timedatectl status</code> và một dịch vụ đồng bộ giờ chạy đúng mới sửa được nguyên nhân, mà chúng còn sửa cả những thứ khác. Thói quen anh em cũng nằm trong bài đó: hãy TỪ CHỐI chứ đừng vá víu — thiếu <code>aud</code>, <code>exp</code> không phân tích được, <code>iss</code> lạ, tất cả đều là một mã 401 y hệt nhau, không bao giờ là "thì chữ ký vẫn hợp lệ mà".',
          ),
        }),

        mcq({
          prompt: B(
            'A single-page app on <code>app.vidu.com</code> calls an API on <code>api.khac.com</code> with a <code>Bearer</code> access token instead of cookies. The chosen design keeps the short-lived access token in a JavaScript variable and the refresh token in an <code>HttpOnly</code> cookie on <code>app.vidu.com</code>\'s auth endpoint. What does that actually buy?',
            'Một ứng dụng một trang ở <code>app.vidu.com</code> gọi API ở <code>api.khac.com</code> bằng access token <code>Bearer</code> thay vì cookie. Thiết kế được chọn là giữ access token ngắn hạn trong một biến JavaScript còn refresh token trong cookie <code>HttpOnly</code> ở endpoint xác thực trên <code>app.vidu.com</code>. Cách đó THẬT SỰ mua được gì?',
          ),
          options: [
            B(
              'Nothing meaningful: any access token reachable by JavaScript carries the same XSS risk as <code>localStorage</code>, just with extra moving parts',
              'Chẳng mua được gì: access token nào JavaScript đọc được cũng rủi ro XSS y hệt <code>localStorage</code>, chỉ thêm vài bước rườm rà',
            ),
            B(
              'Limited XSS blast radius: scripts can use the short-lived token while the tab is open, but cannot steal the refresh cookie',
              'Giới hạn phạm vi thiệt hại khi dính XSS: script chỉ dùng được token ngắn hạn lúc tab mở, không lấy cắp nổi cookie refresh',
            ),
            B(
              'Full CSRF immunity: because the refresh cookie is <code>HttpOnly</code>, the browser will not attach it to forged cross-site requests',
              'Miễn nhiễm hoàn toàn với CSRF: vì cookie refresh có cờ <code>HttpOnly</code>, trình duyệt sẽ không đính nó vào request xuyên trang giả mạo',
            ),
            B(
              'No refresh call needed on reload: an in-memory JavaScript variable survives page reloads while an <code>HttpOnly</code> cookie is cleared',
              'Không cần gọi refresh lúc tải lại trang: biến JavaScript trong bộ nhớ sống qua lượt tải lại còn cookie <code>HttpOnly</code> thì bị xoá',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The distinction is exfiltration versus proxying. A token in <code>localStorage</code> leaves in one <code>fetch</code> and then works from the attacker\'s machine, at leisure, outside your rate limits and anomaly detection, until it expires. An in-memory token can be used by a script while the page is open and dies with the tab; the refresh token, which is the long-lived half, is never reachable by JavaScript at all. CSRF is not removed — the refresh call sends a cookie, so that endpoint needs the Chapter 3 defences. And it is the variable that does <em>not</em> survive a reload, which is exactly why the refresh endpoint exists: on page load the access token is <code>null</code>, one call restores it, and the user sees nothing. Keep that retry to exactly once and share a single in-flight promise across concurrent callers, or ten simultaneous 401s become ten refreshes.',
            'Khác biệt nằm ở chỗ MANG ĐI được hay chỉ NHỜ MÁY NẠN NHÂN LÀM HỘ. Một token trong <code>localStorage</code> ra đi trong một lời gọi <code>fetch</code> rồi hoạt động ngay trên máy kẻ tấn công, thong thả, nằm ngoài mọi giới hạn tần suất và mọi phép dò bất thường của bạn, cho tới khi nó hết hạn. Một token nằm trong bộ nhớ thì script dùng được trong lúc trang còn mở và chết theo cái tab; còn refresh token, tức nửa sống dài, thì JavaScript không bao giờ với tới. CSRF KHÔNG bị xoá bỏ — lời gọi refresh có gửi cookie, nên đúng endpoint đó cần các lớp phòng thủ ở chương 3. Và chính cái BIẾN mới là thứ không sống qua lượt tải lại, đó đúng là lý do endpoint refresh tồn tại: lúc trang nạp, access token bằng <code>null</code>, một lời gọi là có lại, người dùng không thấy gì. Hãy giữ cho lượt thử lại đó đúng MỘT lần và cho mọi bên gọi cùng chờ chung một promise đang bay, nếu không thì mười cái 401 đồng thời sẽ thành mười lượt refresh.',
          ),
        }),

        // ── 2 câu lập trình ─────────────────────────────────────────────
        codeQ({
          points: 5,
          prompt: B(
            "<p><b>Q31 — A session cookie, and the guard around it (sections 0, 1 and 3).</b> The starter block gives you a real <code>node:http</code> server, a deterministic token source, a fake clock in milliseconds, an in-memory <code>SESSIONS</code> map and one allowed origin. Write six functions.</p><ul><li><code>issueSession(userId)</code> — mint a token with <code>nextToken()</code> and store the row under <b>sha256 of the token</b>, never the token itself. The row carries <code>createdAt</code>, <code>activeAt</code>, <code>absoluteExpiresAt</code> (now + <code>ABSOLUTE_MS</code>) and <code>revokedAt: null</code>. Return the raw token; it is returned exactly once.</li><li><code>sessionCookie(token)</code> — the full <code>Set-Cookie</code> value: the name <code>__Host-session</code>, then <code>Path=/</code>, <code>HttpOnly</code>, <code>Secure</code>, <code>SameSite=Lax</code> and <code>Max-Age</code> in <b>seconds</b>, in that order.</li><li><code>readCookie(header, name)</code> — pull one cookie out of a <code>Cookie</code> header that holds several, matching the name <b>exactly</b>. Return <code>null</code> when the header is missing or the name is not there.</li><li><code>resolveSession(token)</code> — look the row up by hash and return it only when it is not revoked, is before <code>absoluteExpiresAt</code>, and has been active within <code>IDLE_MS</code>. On success slide <code>activeAt</code> to <code>NOW</code>. Otherwise <code>null</code>.</li><li><code>revoke(token)</code> — stamp <code>revokedAt</code> on a live row, and do nothing to a row that is already revoked or does not exist.</li><li><code>crossSiteVerdict(req)</code> — return <code>\"allow\"</code> or <code>\"block\"</code>. <code>GET</code>, <code>HEAD</code> and <code>OPTIONS</code> are always allowed. Otherwise, if <code>sec-fetch-site</code> is present, allow only <code>same-origin</code> and <code>none</code>; if it is absent, fall back to the <code>Origin</code> header against <code>ALLOWED_ORIGINS</code>, and block when there is no <code>Origin</code> either.</li></ul><p>The handler below is given: it revokes the presented session on login and issues a brand-new one, because privilege is never raised in place. Keep the fixtures and the harness exactly as they are, and do not install anything.</p><p>The harness calls the server with <code>fetch</code>, so it must <b>close every keep-alive connection before closing the server</b> — that line is already written for you, and removing it hangs the process.</p>",
            "<p><b>Câu 31 — Một cookie phiên, và lớp chắn quanh nó (mục 0, chương 1 và 3).</b> Khối đề cho sẵn một máy chủ <code>node:http</code> thật, một nguồn token tất định, một đồng hồ giả tính bằng mili-giây, bảng <code>SESSIONS</code> trong bộ nhớ và một origin được phép. Hãy viết sáu hàm.</p><ul><li><code>issueSession(userId)</code> — đúc token bằng <code>nextToken()</code> rồi cất hàng dữ liệu dưới khoá là <b>sha256 CỦA token</b>, không bao giờ là chính token. Hàng đó mang <code>createdAt</code>, <code>activeAt</code>, <code>absoluteExpiresAt</code> (hiện tại + <code>ABSOLUTE_MS</code>) và <code>revokedAt: null</code>. Trả về token thô; nó chỉ được trả về đúng một lần.</li><li><code>sessionCookie(token)</code> — trọn giá trị <code>Set-Cookie</code>: tên <code>__Host-session</code>, rồi <code>Path=/</code>, <code>HttpOnly</code>, <code>Secure</code>, <code>SameSite=Lax</code> và <code>Max-Age</code> tính bằng <b>giây</b>, theo đúng thứ tự đó.</li><li><code>readCookie(header, name)</code> — lấy ra một cookie từ một header <code>Cookie</code> đang chứa nhiều cái, khớp tên <b>chính xác</b>. Trả <code>null</code> khi thiếu header hoặc không có tên đó.</li><li><code>resolveSession(token)</code> — tra hàng theo băm và chỉ trả về khi nó chưa bị thu hồi, còn trước <code>absoluteExpiresAt</code>, và có hoạt động trong vòng <code>IDLE_MS</code>. Thành công thì đẩy <code>activeAt</code> tới <code>NOW</code>. Không thì trả <code>null</code>.</li><li><code>revoke(token)</code> — đóng dấu <code>revokedAt</code> lên một hàng còn sống, và không đụng gì tới hàng đã thu hồi hoặc không tồn tại.</li><li><code>crossSiteVerdict(req)</code> — trả về <code>\"allow\"</code> hoặc <code>\"block\"</code>. <code>GET</code>, <code>HEAD</code> và <code>OPTIONS</code> luôn được cho qua. Ngoài ra, nếu có <code>sec-fetch-site</code> thì chỉ cho qua <code>same-origin</code> và <code>none</code>; nếu không có thì lùi về header <code>Origin</code> đối chiếu với <code>ALLOWED_ORIGINS</code>, và chặn khi cũng chẳng có <code>Origin</code>.</li></ul><p>Phần handler bên dưới là đề cho sẵn: khi đăng nhập nó thu hồi phiên đang được trình ra rồi phát một phiên hoàn toàn mới, vì đặc quyền không bao giờ được nâng tại chỗ. Giữ nguyên phần dữ liệu cho sẵn và phần khung chạy, và không cài thêm thư viện nào.</p><p>Khung chạy gọi máy chủ bằng <code>fetch</code>, nên nó phải <b>đóng mọi kết nối keep-alive trước khi đóng máy chủ</b> — dòng đó đã viết sẵn cho bạn, gỡ nó ra là tiến trình treo.</p>",
          ),
          language: 'javascript',
          starterCode: "// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n'use strict';\nconst http = require('node:http');\nconst crypto = require('node:crypto');\n\n// Nguồn token TẤT ĐỊNH — trên production đây phải là crypto.randomBytes(32).\nlet n = 0;\nconst nextToken = () => 'tk_' + String(++n).padStart(2, '0') + '_KHONG_PHAI_TOKEN_THAT';\n\n// Đồng hồ giả, tính bằng mili-giây.\nlet NOW = 1_800_000_000_000;\nconst IDLE_MS = 2 * 60 * 60 * 1000;\nconst ABSOLUTE_MS = 30 * 24 * 60 * 60 * 1000;\n\n// Bảng phiên trong bộ nhớ, khoá là sha256 CỦA token — không phải token.\nconst SESSIONS = new Map();\nconst sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');\n\nconst ALLOWED_ORIGINS = new Set(['https://vidu.com']);\n\n// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n\nfunction issueSession(userId) {\n  // TODO\n}\n\nfunction sessionCookie(token) {\n  // TODO\n}\n\nfunction readCookie(header, name) {\n  // TODO\n}\n\nfunction resolveSession(token) {\n  // TODO\n}\n\nfunction revoke(token) {\n  // TODO\n}\n\nfunction crossSiteVerdict(req) {\n  // TODO\n}\n\n// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\nconst json = (res, code, body, extra) => {\n  const h = { 'content-type': 'application/json' };\n  if (extra) h['set-cookie'] = extra;\n  res.writeHead(code, h);\n  res.end(JSON.stringify(body));\n};\n\nconst server = http.createServer((req, res) => {\n  const url = req.url.split('?')[0];\n  const presented = readCookie(req.headers.cookie, '__Host-session');\n\n  if (crossSiteVerdict(req) === 'block') return json(res, 403, { error: 'cross-site' });\n\n  if (url === '/login' && req.method === 'POST') {\n    revoke(presented);\n    const token = issueSession('u_1');\n    return json(res, 200, { ok: true }, sessionCookie(token));\n  }\n  if (url === '/me' && req.method === 'GET') {\n    const s = resolveSession(presented);\n    return s ? json(res, 200, { user: s.userId }) : json(res, 401, { error: 'no session' });\n  }\n  if (url === '/change-email' && req.method === 'POST') {\n    const s = resolveSession(presented);\n    return s ? json(res, 200, { changed: true }) : json(res, 401, { error: 'no session' });\n  }\n  return json(res, 404, { error: 'not found' });\n});\n\nconst P = (label, v) => console.log(label.padEnd(38) + v);\n\nasync function main() {\n  await new Promise((r) => server.listen(0, '127.0.0.1', r));\n  const base = 'http://127.0.0.1:' + server.address().port;\n  const call = async (path, opt) => {\n    const r = await fetch(base + path, opt);\n    const body = await r.json();\n    return { status: r.status, body, cookies: r.headers.getSetCookie() };\n  };\n\n  console.log('== login issues a cookie ==');\n  const a = await call('/login', { method: 'POST', headers: { 'sec-fetch-site': 'same-origin' } });\n  P('status', a.status);\n  P('set-cookie', a.cookies[0]);\n  const token1 = a.cookies[0].split(';')[0].split('=')[1];\n  P('nothing in the table is the token', ![...SESSIONS.keys()].includes(token1));\n\n  console.log('== the cookie works, and only the right name ==');\n  P('GET /me with the cookie', (await call('/me', { headers: { cookie: 'theme=dark; __Host-session=' + token1 } })).status);\n  P('GET /me with the wrong name', (await call('/me', { headers: { cookie: '__Host-sess=' + token1 } })).status);\n  P('GET /me with no cookie', (await call('/me')).status);\n\n  console.log('== login replaces the session, never raises it ==');\n  const b = await call('/login', { method: 'POST', headers: { 'sec-fetch-site': 'same-origin', cookie: '__Host-session=' + token1 } });\n  const token2 = b.cookies[0].split(';')[0].split('=')[1];\n  P('a different token', token1 !== token2);\n  P('the planted one now answers', (await call('/me', { headers: { cookie: '__Host-session=' + token1 } })).status);\n  P('the new one answers', (await call('/me', { headers: { cookie: '__Host-session=' + token2 } })).status);\n\n  console.log('== the cross-site guard ==');\n  const post = (h) => call('/change-email', { method: 'POST', headers: Object.assign({ cookie: '__Host-session=' + token2 }, h) });\n  P('sec-fetch-site: same-origin', (await post({ 'sec-fetch-site': 'same-origin' })).status);\n  P('sec-fetch-site: none', (await post({ 'sec-fetch-site': 'none' })).status);\n  P('sec-fetch-site: same-site', (await post({ 'sec-fetch-site': 'same-site' })).status);\n  P('sec-fetch-site: cross-site', (await post({ 'sec-fetch-site': 'cross-site' })).status);\n  P('no sec-fetch-site, origin ours', (await post({ origin: 'https://vidu.com' })).status);\n  P('no sec-fetch-site, origin evil', (await post({ origin: 'https://evil.example' })).status);\n  P('no sec-fetch-site, no origin', (await post({})).status);\n  P('GET is never blocked', (await call('/me', { headers: { 'sec-fetch-site': 'cross-site', cookie: '__Host-session=' + token2 } })).status);\n\n  console.log('== the two expiries ==');\n  NOW += 3 * 60 * 60 * 1000;\n  P('after 3h idle', (await call('/me', { headers: { cookie: '__Host-session=' + token2 } })).status);\n  const token3 = (await call('/login', { method: 'POST', headers: { 'sec-fetch-site': 'same-origin' } })).cookies[0].split(';')[0].split('=')[1];\n  for (let i = 0; i < 40; i++) { NOW += 60 * 60 * 1000; await call('/me', { headers: { cookie: '__Host-session=' + token3 } }); }\n  P('kept warm for 40 more hours', (await call('/me', { headers: { cookie: '__Host-session=' + token3 } })).status);\n  NOW += ABSOLUTE_MS;\n  P('past the absolute ceiling', (await call('/me', { headers: { cookie: '__Host-session=' + token3 } })).status);\n\n  // fetch của Node giữ keep-alive: KHÔNG đóng hết kết nối thì tiến trình treo.\n  server.closeAllConnections();\n  await new Promise((r) => server.close(r));\n  console.log('server closed');\n}\nmain();\n",
          expectedOutput: "== login issues a cookie ==\nstatus                                200\nset-cookie                            __Host-session=tk_01_KHONG_PHAI_TOKEN_THAT; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000\nnothing in the table is the token     true\n== the cookie works, and only the right name ==\nGET /me with the cookie               200\nGET /me with the wrong name           401\nGET /me with no cookie                401\n== login replaces the session, never raises it ==\na different token                     true\nthe planted one now answers           401\nthe new one answers                   200\n== the cross-site guard ==\nsec-fetch-site: same-origin           200\nsec-fetch-site: none                  200\nsec-fetch-site: same-site             403\nsec-fetch-site: cross-site            403\nno sec-fetch-site, origin ours        200\nno sec-fetch-site, origin evil        403\nno sec-fetch-site, no origin          403\nGET is never blocked                  200\n== the two expiries ==\nafter 3h idle                         401\nkept warm for 40 more hours           200\npast the absolute ceiling             401\nserver closed",
          sampleSolution: "function issueSession(userId) {\n  const token = nextToken();\n  SESSIONS.set(sha256(token), {\n    userId,\n    createdAt: NOW,\n    activeAt: NOW,\n    absoluteExpiresAt: NOW + ABSOLUTE_MS,\n    revokedAt: null,\n  });\n  return token;\n}\n\nfunction sessionCookie(token) {\n  return '__Host-session=' + token\n    + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + Math.floor(ABSOLUTE_MS / 1000);\n}\n\nfunction readCookie(header, name) {\n  if (typeof header !== 'string' || header === '') return null;\n  for (const part of header.split(';')) {\n    const i = part.indexOf('=');\n    if (i < 0) continue;\n    if (part.slice(0, i).trim() === name) return part.slice(i + 1).trim();\n  }\n  return null;\n}\n\nfunction resolveSession(token) {\n  if (!token) return null;\n  const row = SESSIONS.get(sha256(token));\n  if (!row) return null;\n  if (row.revokedAt !== null) return null;\n  if (NOW >= row.absoluteExpiresAt) return null;\n  if (NOW - row.activeAt >= IDLE_MS) return null;\n  row.activeAt = NOW;\n  return row;\n}\n\nfunction revoke(token) {\n  const row = token ? SESSIONS.get(sha256(token)) : null;\n  if (row && row.revokedAt === null) row.revokedAt = NOW;\n}\n\nfunction crossSiteVerdict(req) {\n  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return 'allow';\n  const site = req.headers['sec-fetch-site'];\n  if (typeof site === 'string' && site !== '') {\n    return (site === 'same-origin' || site === 'none') ? 'allow' : 'block';\n  }\n  const origin = req.headers.origin;\n  if (typeof origin !== 'string' || origin === '') return 'block';\n  return ALLOWED_ORIGINS.has(origin) ? 'allow' : 'block';\n}\n",
        }),

        codeQ({
          points: 5,
          prompt: B(
            "<p><b>Q32 — Minting a token, and auditing what went into it (chapters 1 and 4).</b> The starter block gives you a clearly fake secret, a <code>kid</code>, the issuer and audience, a clock in <b>seconds</b>, a deterministic <code>jti</code> source, and a <code>verify()</code> that is already written — it pins the algorithm, matches the <code>kid</code>, compares the signature with <code>timingSafeEqual</code> and checks the claims. Your job is the issuing half. Write four functions.</p><ul><li><code>b64url(obj)</code> — JSON, then base64url: the URL-safe alphabet, and <b>no padding</b>.</li><li><code>seconds(duration)</code> — turn <code>\"30s\"</code>, <code>\"15m\"</code>, <code>\"24h\"</code>, <code>\"7d\"</code> into a whole number of seconds. Anything else returns <code>null</code>; the point of a duration string is that <code>exp</code> is never computed by hand.</li><li><code>mint(claims, ttl)</code> — build the header <code>{ alg: \"HS256\", typ: \"JWT\", kid: KID }</code>, add <code>iss</code>, <code>aud</code>, <code>iat</code>, <code>exp</code> and a fresh <code>jti</code> to the caller’s claims, sign <code>header.payload</code> with HMAC-SHA256, and return <code>{ token }</code>. On a duration the parser refuses, return <code>{ error: \"bad duration\" }</code> and mint nothing.</li><li><code>auditPayload(payload)</code> — return the list of problems, in this order: one <code>private-claim:&lt;name&gt;</code> for each name in <code>PRIVATE_CLAIMS</code> that is present, then <code>no-exp</code> when <code>exp</code> is missing or <code>exp-in-milliseconds</code> when it is a number above <code>1e11</code>, then one <code>unnamespaced:&lt;name&gt;</code> for every claim that is neither registered nor a URI, then <code>too-big</code> when the serialised payload passes <code>COOKIE_BUDGET</code>. An empty list means the payload is clean.</li></ul><p>Keep the fixtures and the harness exactly as they are, and do not install anything. Note what the harness proves: two calls with the same input must not produce the same token, and the token must contain no <code>+</code>, no <code>/</code> and no <code>=</code>.</p>",
            "<p><b>Câu 32 — Đúc một token, và soát lại thứ vừa nhét vào nó (chương 1 và 4).</b> Khối đề cho sẵn một bí mật ghi rõ là GIẢ, một <code>kid</code>, tên nơi phát hành và tên bên nhận, một đồng hồ tính bằng <b>giây</b>, một nguồn <code>jti</code> tất định, và một hàm <code>verify()</code> đã viết sẵn — nó ghim thuật toán, khớp <code>kid</code>, so chữ ký bằng <code>timingSafeEqual</code> và kiểm các claim. Việc của bạn là nửa PHÁT HÀNH. Hãy viết bốn hàm.</p><ul><li><code>b64url(obj)</code> — JSON rồi base64url: bảng chữ an toàn cho URL, và <b>không có ký tự đệm</b>.</li><li><code>seconds(duration)</code> — đổi <code>\"30s\"</code>, <code>\"15m\"</code>, <code>\"24h\"</code>, <code>\"7d\"</code> thành số giây nguyên. Thứ khác trả <code>null</code>; ý nghĩa của một chuỗi thời lượng chính là để <code>exp</code> không bao giờ phải tính bằng tay.</li><li><code>mint(claims, ttl)</code> — dựng header <code>{ alg: \"HS256\", typ: \"JWT\", kid: KID }</code>, thêm <code>iss</code>, <code>aud</code>, <code>iat</code>, <code>exp</code> và một <code>jti</code> mới vào phần claim người gọi đưa, ký <code>header.payload</code> bằng HMAC-SHA256, rồi trả <code>{ token }</code>. Với một thời lượng mà bộ phân tích từ chối thì trả <code>{ error: \"bad duration\" }</code> và không đúc gì cả.</li><li><code>auditPayload(payload)</code> — trả về danh sách vấn đề, theo đúng thứ tự này: mỗi tên có mặt trong <code>PRIVATE_CLAIMS</code> cho ra một <code>private-claim:&lt;tên&gt;</code>, rồi <code>no-exp</code> khi thiếu <code>exp</code> hoặc <code>exp-in-milliseconds</code> khi nó là số lớn hơn <code>1e11</code>, rồi mỗi claim không phải claim đã đăng ký và cũng không phải URI cho ra một <code>unnamespaced:&lt;tên&gt;</code>, cuối cùng là <code>too-big</code> khi payload tuần tự hoá ra vượt <code>COOKIE_BUDGET</code>. Danh sách rỗng nghĩa là payload sạch.</li></ul><p>Giữ nguyên phần dữ liệu cho sẵn và phần khung chạy, và không cài thêm thư viện nào. Để ý thứ khung chạy chứng minh: hai lời gọi cùng đầu vào KHÔNG được ra cùng một token, và trong token không được có <code>+</code>, không có <code>/</code>, không có <code>=</code>.</p>",
          ),
          language: 'javascript',
          starterCode: "// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n'use strict';\nconst crypto = require('node:crypto');\n\n// Bí mật GIẢ, chỉ tồn tại trong bài thi. Trên production nó phải là 32 byte\n// từ CSPRNG và nằm trong biến môi trường, không bao giờ trong mã nguồn.\nconst SECRET = 'BI-MAT-GIA-CUA-DE-THI-khong-dung-o-dau-khac';\nconst KID = '2026-08';\nconst ISS = 'https://vidu.com';\nconst AUD = 'vidu-api';\n\n// Đồng hồ giả: giây, không phải mili-giây.\nconst IAT = 1_800_000_000;\n\n// Nguồn jti tất định. Trên production: crypto.randomUUID().\nlet n = 0;\nconst nextJti = () => 'jti_' + String(++n).padStart(2, '0');\n\n// Những khoá KHÔNG được phép nằm trong payload của một token ai cũng đọc được.\nconst PRIVATE_CLAIMS = ['email', 'phone', 'address', 'nationalId', 'password'];\n// Claim đã đăng ký trong RFC 7519 — mọi tên KHÁC phải mang tiền tố URI.\nconst REGISTERED = ['iss', 'sub', 'aud', 'exp', 'nbf', 'iat', 'jti'];\nconst COOKIE_BUDGET = 4096;\n\n// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n\nfunction b64url(obj) {\n  // TODO\n}\n\nfunction seconds(duration) {\n  // TODO\n}\n\nfunction mint(claims, ttl) {\n  // TODO\n}\n\nfunction auditPayload(payload) {\n  // TODO\n}\n\n// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n// Bộ kiểm CHO SẴN: ghim thuật toán, so chữ ký hằng thời gian, kiểm exp.\nfunction verify(token, now) {\n  const parts = String(token).split('.');\n  if (parts.length !== 3) return 'malformed';\n  const [h, p, s] = parts;\n  let header;\n  try { header = JSON.parse(Buffer.from(h, 'base64url').toString('utf8')); } catch { return 'malformed'; }\n  if (header.alg !== 'HS256') return 'alg not allowed';\n  if (header.kid !== KID) return 'unknown kid';\n  const expected = crypto.createHmac('sha256', SECRET).update(h + '.' + p).digest();\n  const got = Buffer.from(s, 'base64url');\n  if (got.length !== expected.length || !crypto.timingSafeEqual(got, expected)) return 'bad signature';\n  const payload = JSON.parse(Buffer.from(p, 'base64url').toString('utf8'));\n  if (typeof payload.exp !== 'number') return 'no exp';\n  if (now >= payload.exp) return 'expired';\n  if (payload.iss !== ISS) return 'wrong issuer';\n  if (payload.aud !== AUD) return 'wrong audience';\n  return 'ACCEPT sub=' + payload.sub;\n}\n\nconst P = (label, v) => console.log(String(label).padEnd(34) + v);\n\nconsole.log('== durations ==');\nfor (const d of ['30s', '15m', '24h', '7d', '15', '15 phút', 'PT15M', '']) {\n  P(JSON.stringify(d), seconds(d));\n}\n\nconsole.log('== one minted token ==');\nconst first = mint({ sub: 'u_1', 'https://vidu.com/role': 'USER' }, '15m');\nconsole.log(first.token);\nconst seg = first.token.split('.');\nP('segments', seg.length);\nP('header', Buffer.from(seg[0], 'base64url').toString('utf8'));\nP('payload', Buffer.from(seg[1], 'base64url').toString('utf8'));\nP('padding or + or / present', /[+/=]/.test(first.token));\nP('verify at iat', verify(first.token, IAT));\nP('verify one second before exp', verify(first.token, IAT + 899));\nP('verify at exp', verify(first.token, IAT + 900));\n\nconsole.log('== a second token is not the first ==');\nconst second = mint({ sub: 'u_1', 'https://vidu.com/role': 'USER' }, '15m');\nP('same input, same token', second.token === first.token);\nP('jti differs', JSON.parse(Buffer.from(second.token.split('.')[1], 'base64url').toString()).jti);\n\nconsole.log('== ttl the library refuses ==');\nP('mint(..., \"15\")', JSON.stringify(mint({ sub: 'u_1' }, '15')));\n\nconsole.log('== audit ==');\nconst CASES = [\n  { sub: 'u_1', iss: ISS, aud: AUD, iat: IAT, exp: IAT + 900, jti: 'jti_x' },\n  { sub: 'u_1', exp: (IAT + 900) * 1000 },\n  { sub: 'u_1', iat: IAT },\n  { sub: 'u_1', exp: IAT + 900, email: 'an@vidu.com', phone: '09xx' },\n  { sub: 'u_1', exp: IAT + 900, role: 'ADMIN', tenant: 't_1' },\n  { sub: 'u_1', exp: IAT + 900, 'https://vidu.com/role': 'ADMIN' },\n  { sub: 'u_1', exp: IAT + 900, 'https://vidu.com/perms': 'x'.repeat(5000) },\n];\nfor (const c of CASES) {\n  const shown = JSON.stringify(c).length > 46 ? JSON.stringify(c).slice(0, 43) + '...' : JSON.stringify(c);\n  console.log(shown.padEnd(50) + (auditPayload(c).join(' ') || 'clean'));\n}\n",
          expectedOutput: "== durations ==\n\"30s\"                             30\n\"15m\"                             900\n\"24h\"                             86400\n\"7d\"                              604800\n\"15\"                              null\n\"15 phút\"                         null\n\"PT15M\"                           null\n\"\"                                null\n== one minted token ==\neyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IjIwMjYtMDgifQ.eyJzdWIiOiJ1XzEiLCJodHRwczovL3ZpZHUuY29tL3JvbGUiOiJVU0VSIiwiaXNzIjoiaHR0cHM6Ly92aWR1LmNvbSIsImF1ZCI6InZpZHUtYXBpIiwiaWF0IjoxODAwMDAwMDAwLCJleHAiOjE4MDAwMDA5MDAsImp0aSI6Imp0aV8wMSJ9.BPEtTcinnarYTEQUsabluK7UAno6R-kfNMVHGHjI8pY\nsegments                          3\nheader                            {\"alg\":\"HS256\",\"typ\":\"JWT\",\"kid\":\"2026-08\"}\npayload                           {\"sub\":\"u_1\",\"https://vidu.com/role\":\"USER\",\"iss\":\"https://vidu.com\",\"aud\":\"vidu-api\",\"iat\":1800000000,\"exp\":1800000900,\"jti\":\"jti_01\"}\npadding or + or / present         false\nverify at iat                     ACCEPT sub=u_1\nverify one second before exp      ACCEPT sub=u_1\nverify at exp                     expired\n== a second token is not the first ==\nsame input, same token            false\njti differs                       jti_02\n== ttl the library refuses ==\nmint(..., \"15\")                   {\"error\":\"bad duration\"}\n== audit ==\n{\"sub\":\"u_1\",\"iss\":\"https://vidu.com\",\"aud\"...    clean\n{\"sub\":\"u_1\",\"exp\":1800000900000}                 exp-in-milliseconds\n{\"sub\":\"u_1\",\"iat\":1800000000}                    no-exp\n{\"sub\":\"u_1\",\"exp\":1800000900,\"email\":\"an@v...    private-claim:email private-claim:phone\n{\"sub\":\"u_1\",\"exp\":1800000900,\"role\":\"ADMIN...    unnamespaced:role unnamespaced:tenant\n{\"sub\":\"u_1\",\"exp\":1800000900,\"https://vidu...    clean\n{\"sub\":\"u_1\",\"exp\":1800000900,\"https://vidu...    too-big",
          sampleSolution: "function b64url(obj) {\n  return Buffer.from(JSON.stringify(obj), 'utf8').toString('base64url');\n}\n\nfunction seconds(duration) {\n  const m = /^(\\d+)(s|m|h|d)$/.exec(String(duration));\n  if (!m) return null;\n  const unit = { s: 1, m: 60, h: 3600, d: 86400 }[m[2]];\n  return Number(m[1]) * unit;\n}\n\nfunction mint(claims, ttl) {\n  const ttlSeconds = seconds(ttl);\n  if (ttlSeconds === null) return { error: 'bad duration' };\n  const header = { alg: 'HS256', typ: 'JWT', kid: KID };\n  const payload = Object.assign({}, claims, {\n    iss: ISS,\n    aud: AUD,\n    iat: IAT,\n    exp: IAT + ttlSeconds,\n    jti: nextJti(),\n  });\n  const signingInput = b64url(header) + '.' + b64url(payload);\n  const sig = crypto.createHmac('sha256', SECRET).update(signingInput).digest('base64url');\n  return { token: signingInput + '.' + sig };\n}\n\nfunction auditPayload(payload) {\n  const problems = [];\n  for (const name of PRIVATE_CLAIMS) {\n    if (Object.prototype.hasOwnProperty.call(payload, name)) problems.push('private-claim:' + name);\n  }\n  if (!Object.prototype.hasOwnProperty.call(payload, 'exp')) problems.push('no-exp');\n  else if (typeof payload.exp === 'number' && payload.exp > 1e11) problems.push('exp-in-milliseconds');\n  for (const name of Object.keys(payload)) {\n    if (REGISTERED.includes(name)) continue;\n    if (PRIVATE_CLAIMS.includes(name)) continue;\n    if (!name.includes('://')) problems.push('unnamespaced:' + name);\n  }\n  if (Buffer.byteLength(JSON.stringify(payload), 'utf8') > COOKIE_BUDGET) problems.push('too-big');\n  return problems;\n}\n",
        }),
      ],
    },
  ],
};
