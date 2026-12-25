/**
 * Authentication — Progress Test 3 (Chương 9 → Chương 12).
 *
 * Đề tự soạn, bám sát `content/courses/authentication/s09-phan-quyen.mjs` …
 * `s12-chan-doan.mjs`. 30 câu trắc nghiệm + 2 câu lập trình làm ngay trong
 * phòng thi.
 *
 * ⚠️ MỌI con số trong đề này đều ĐO THẬT trên **Node.js v22.21.0** (macOS,
 * darwin arm64, 10/09/2026), bằng `node:crypto` và bằng chính các lệnh grep
 * mà giáo trình dùng, chạy trên chính kho mã này. Không gói ngoài, không gọi
 * ra Internet, không đọc `.env`, không đụng cơ sở dữ liệu. Mọi khoá và mọi
 * token trong đề là giá trị GIẢ ghi rõ là giả; không in khối khoá riêng nào.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * ⚠️ NĂM CHỖ MÁY KHÁC GIÁO TRÌNH — đề THEO MÁY
 * ────────────────────────────────────────────────────────────────────────────
 *
 * 1. Bài 12.2 kết luận "cửa sổ ±1 bước dùng được với độ lệch từ −60s tới
 *    +59s". Đo thật: khoảng chấp nhận PHỤ THUỘC vị trí của T trong bước.
 *        T mod 30 =  0  →  −30s … +59s
 *        T mod 30 =  1  →  −31s … +58s
 *        T mod 30 = 15  →  −45s … +44s
 *        T mod 30 = 29  →  −59s … +30s
 *    Giao của tất cả, tức khoảng BẢO ĐẢM cho mọi thời điểm, chỉ là
 *    **−30s … +29s**. Câu 29 hỏi theo phép đo này chứ không theo con số −60.
 *    (Bảng đo trong chính bài 12.2 cũng chỉ đúng cho MỘT giá trị T cụ thể:
 *    nó ghi −45s là "từ chối", còn ở T mod 30 = 15 thì −45s được CHẤP NHẬN.)
 *
 * 2. Bài 9.1 đếm được 939 endpoint trong 73 tệp route. Đếm lại hôm nay bằng
 *    đúng lệnh ấy: **979 endpoint** trong **77 tệp**, trong đó 22 tệp có một
 *    dòng `router.use(`. Kho mã lớn lên, con số đi theo — và đó chính là điều
 *    bài học nói: một con số như vậy phải ĐO LẠI chứ không chép lại. Câu 1
 *    dùng số đo hôm nay.
 *
 * 3. Bài 12.4 chạy năm lệnh grep tìm dấu hiệu đỏ và in ra 0 · 7 · 4 · 2 · 10.
 *    Chạy lại hôm nay trên cùng kho mã: **0 · 7 · 4 · 2 · 7**. Bốn con số đầu
 *    khớp từng cái; con số thứ năm (bí mật có giá trị mặc định dự phòng) nay
 *    là 7. Kết luận của bài không đổi. Câu 31 hỏi cách ĐỌC kết quả grep.
 *
 * 4. Bài 11.1 đo 155 biến môi trường được đọc trong `src/`, 135 biến khai
 *    trong `.env.example`, 84 biến đọc mà không khai. Đo lại hôm nay:
 *    **161 · 136 · 89**. Khoảng lệch rộng ra, đúng như bài học dự đoán khi
 *    danh sách được gõ tay thay vì sinh ra từ mã. Câu 18 dùng số đo hôm nay.
 *
 * 5. Bài 10.3 đếm 897 gói trong `package-lock.json` của backend và 1.159 của
 *    frontend, tổng 2.056. Đo lại bằng `Object.keys(packages).length`:
 *    **898 · 1.160 · tổng 2.058** — chênh đúng hai, vì bảng `packages` có
 *    thêm mục gốc `""` cho chính dự án. Số trong `package.json` thì khớp tuyệt
 *    đối: backend 73 + 21, frontend 85 + 11. Câu 14 hỏi cơ chế, không hỏi số.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * Cân vị trí đáp án (đếm bằng lệnh dưới đây):
 *     { '0': 7, '1': 8, '2': 8, '3': 7 }   → A 7 · B 8 · C 8 · D 7
 *
 *   node -e "import('./content/exams/AUTHENTICATION-PT3.mjs').then(m=>{const d={};m.default.exams[0].questions.filter(q=>!q.language).forEach(q=>q.correctIndexes.forEach(c=>d[c]=(d[c]||0)+1));console.log(d)})"
 * ────────────────────────────────────────────────────────────────────────────
 *
 * Hai câu lập trình đều CHẠY THẬT và khớp `expectedOutput` từng dòng; cả hai
 * đã chạy ba lượt rồi diff. Câu 31 bắn năm request ĐỒNG THỜI bằng
 * `Promise.all` vào cùng một mã khôi phục — cuộc đua đó là nội dung của câu
 * hỏi, và kết quả vẫn tất định vì đồng hồ, dữ liệu và thứ tự đều cho sẵn.
 *
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/AUTHENTICATION-PT3.mjs --apply
 */
import { B, EX, code, c, RUBRIC_CODE, ptInstructions, mcq, codeQ } from './_lib/authentication-exam-kit.mjs';

export default {
  course: { slug: 'authentication' },
  exams: [
    {
      kind: 'FE',
      code: 'PT3',
      source: 'SAMPLE',
      sortOrder: 3,
      title: B(
        'Progress Test 3 — Chapters 9 to 12 (authorization, the attacks, running it, diagnosis)',
        'Kiểm tra tiến độ 3 — Chương 9 đến 12 (phân quyền, các cú tấn công, vận hành, chẩn đoán)',
      ),
      description: B(
        'The last third of the Authentication course: who may do what, the attacks that succeed against correct code, the operational half that decides whether correct code stays correct, and the four questions that find an authentication bug in five minutes. 30 multiple-choice questions plus 2 coding questions you write here in the exam room.',
        'Một phần ba cuối của khoá Authentication: ai được làm gì, những cú tấn công thành công trước cả mã nguồn đúng, nửa vận hành quyết định việc mã đúng có còn đúng sau một năm, và bốn câu hỏi tìm ra một con lỗi xác thực trong năm phút. 30 câu trắc nghiệm và 2 câu lập trình viết ngay trong phòng thi.',
      ),
      durationMinutes: 75,
      totalPoints: 10,
      passMark: 4,
      shuffleQuestions: false,
      shuffleOptions: false,
      isPublished: true,
      instructions: ptInstructions(3, '9–12'),
      questions: [
        // ── Chương 9 — Mô hình phân quyền ───────────────────────────────
        mcq({
          prompt: B(
            'Counted on this very repository today: <b>979</b> endpoints across <b>77</b> route files, with <b>22</b> of those files carrying a <code>router.use(</code> line. Some endpoints declare a guard inline, some inherit one from the file, and some have neither. What is the actual problem with that shape?',
            'Đếm thật trên chính kho mã này hôm nay: <b>979</b> endpoint nằm trong <b>77</b> tệp route, trong đó <b>22</b> tệp có một dòng <code>router.use(</code>. Có endpoint khai lớp chắn ngay tại chỗ, có cái thừa hưởng từ cả tệp, và có cái không có gì cả. Vấn đề THẬT của hình dạng đó là gì?',
          ),
          options: [
            B(
              'The route count itself is the flaw: exposing nearly a thousand endpoints widens the attack surface, so consolidating them into fewer handlers fixes the gap',
              'Chính số lượng route mới là lỗ hổng: phơi gần một nghìn endpoint làm rộng bề mặt tấn công, nên gộp chúng vào ít handler hơn sẽ vá được khoảng trống',
            ),
            B(
              'An unmarked endpoint looks identical whether it is public on purpose or forgotten, so nothing in the build or tests can distinguish the two',
              'Một endpoint không đánh dấu trông giống hệt nhau dù cố ý công khai hay bị quên, nên cả bản build lẫn bộ kiểm thử đều không phân biệt được',
            ),
            B(
              'Inline middleware runs after file-level <code>router.use(</code> guards, so routes carrying both run two auth checks and the second result overwrites the first',
              'Middleware tại chỗ chạy sau lớp chắn <code>router.use(</code> của tệp, nên route mang cả hai sẽ kiểm quyền hai lượt và kết quả lượt sau ghi đè lượt trước',
            ),
            B(
              'A file-level <code>router.use(</code> guard skips routes declared above it, so all 22 files with that line silently leave their top handlers exposed',
              'Lớp chắn <code>router.use(</code> cấp tệp bỏ qua các route khai trước nó, nên cả 22 tệp có dòng đó đều âm thầm để hở các handler nằm ở phần đầu',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Most of the unguarded endpoints in a repository like this are public on purpose — a course listing, a blog post — and that is fine. What is not fine is that finding out requires reading each one, because "no marking" and "deliberately open" look identical. The fix is not more discipline across a growing number; it is making the public case explicit, so an endpoint with no declared policy fails to compile or fails a startup assertion, and a public one carries a written reason a reviewer can disagree with. Note the numbers themselves moved since the lesson measured them — 939 endpoints in 73 files then, 979 in 77 now — which is exactly why a figure like this has to be re-measured rather than quoted. (Ordering does matter for <code>router.use</code>, so routes above it really are unguarded; that is a separate, narrower bug and not what makes the shape dangerous.)',
            'Phần lớn các endpoint không có lớp chắn trong một kho như thế này là CỐ Ý công khai — danh sách khoá học, một bài blog — và như vậy là đúng. Thứ không ổn là muốn biết điều đó thì phải đọc từng đường một, vì "không đánh dấu gì" và "cố tình mở" trông giống hệt nhau. Cách sửa không phải là kỷ luật nhiều hơn trên một con số đang lớn dần; mà là làm cho trường hợp CÔNG KHAI trở nên tường minh, để một endpoint không khai chính sách thì không biên dịch được hoặc chết ở một phép khẳng định lúc khởi động, còn một endpoint công khai thì mang theo một lý do bằng chữ để người review có thể phản bác. Để ý bản thân các con số đã dịch chuyển từ lúc bài học đo — khi ấy 939 endpoint trong 73 tệp, giờ là 979 trong 77 — và đó đúng là lý do một con số như vậy phải ĐO LẠI chứ không phải chép lại. (Thứ tự khai báo có ảnh hưởng thật với <code>router.use</code>, nên route nằm trên nó đúng là không được chắn; đó là một con lỗi riêng và hẹp hơn, không phải thứ làm cho hình dạng này nguy hiểm.)',
          ),
        }),

        mcq({
          prompt: B(
            'A team replaces sequential integer ids with UUIDs everywhere, on the grounds that an attacker can no longer guess another user\'s invoice id. What does that change?',
            'Một nhóm thay toàn bộ mã số tuần tự bằng UUID, với lý lẽ rằng kẻ tấn công không đoán nổi mã hoá đơn của người khác nữa. Việc đó thay đổi được gì?',
          ),
          options: [
            B(
              'It worsens the bug, because a UUID string cannot be parsed into a strict numeric type and therefore reaches the database query without input validation',
              'Nó làm lỗ hổng nặng hơn, vì chuỗi UUID không ép sang kiểu số nghiêm ngặt được nên đi thẳng vào câu truy vấn cơ sở dữ liệu mà không qua kiểm đầu vào',
            ),
            B(
              'It closes the vulnerability, because an unguessable UUID acts as a capability token that replaces an ownership check',
              'Nó bịt được lỗ hổng, vì một UUID không đoán nổi đóng vai trò tín vật năng lực thay cho phép kiểm quyền sở hữu',
            ),
            B(
              'It makes guessing ids harder without fixing the flaw: UUIDs still leak in URLs, exports, and logs, so the missing ownership check remains',
              'Nó làm việc đoán mã khó hơn chứ không sửa lỗ hổng: UUID vẫn lộ qua URL, bản xuất và log, nên lỗi thiếu kiểm quyền sở hữu vẫn còn nguyên',
            ),
            B(
              'It has no security effect at all, because the database compares integer keys and UUID strings the same way and exposes both to identical brute-force scans',
              'Nó chẳng có tác dụng bảo mật gì, vì cơ sở dữ liệu so sánh khoá số nguyên và chuỗi UUID y như nhau nên cả hai đều dễ bị quét vét cạn ngang nhau',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Random identifiers are a real mitigation and are worth having — they remove the version of the attack that needs no work at all, which is incrementing a number in a URL. They are not the control, because the flaw is that the query does not ask who owns the row, and an id is not a secret: it appears in a link someone pasted into a chat, in a CSV export, in the <code>Referer</code> sent to a third-party script, and in the screenshot attached to a support ticket. An "unguessable URL" is a legitimate design for an unlisted document, but the moment you rely on it, it is a bearer credential with all four consequences from Chapter 1. The control is <code>where: { id, userId }</code> — ownership inside the query, so no later refactor can drop it — answering 404 rather than 403 so the endpoint does not confirm which ids exist.',
            'Định danh ngẫu nhiên là một biện pháp giảm nhẹ có thật và đáng có — nó xoá đi phiên bản tấn công chẳng tốn công gì, tức là tăng một con số trong URL. Nhưng nó không phải LỚP KIỂM SOÁT, vì khiếm khuyết nằm ở chỗ câu truy vấn không hỏi ai sở hữu hàng đó, mà một cái mã thì không phải bí mật: nó xuất hiện trong một đường dẫn ai đó dán vào khung chat, trong một bản xuất CSV, trong header <code>Referer</code> gửi tới một script bên thứ ba, và trong tấm ảnh chụp màn hình đính kèm một phiếu hỗ trợ. "URL không đoán nổi" là một thiết kế chính đáng cho một tài liệu không niêm yết, nhưng khoảnh khắc bạn DỰA vào nó thì nó là một tín vật mang theo, kèm đủ bốn hệ quả ở chương 1. Lớp kiểm soát là <code>where: { id, userId }</code> — quyền sở hữu nằm TRONG câu truy vấn, để không lần tái cấu trúc nào sau này bỏ sót nó — và trả về 404 chứ không phải 403, để endpoint không xác nhận mã nào có thật.',
          ),
        }),

        mcq({
          prompt: B(
            'A user-role join table is declared with <code>@@id([userId, roleId])</code> rather than its own primary key. What does that composite key buy?',
            'Bảng nối người dùng với vai trò được khai bằng <code>@@id([userId, roleId])</code> thay vì có khoá chính riêng. Cặp khoá ghép ấy mua được gì?',
          ),
          options: [
            B(
              'It restricts each user to holding a single role at a time, which simplifies the authorization model and keeps admin UIs unambiguous',
              'Nó giới hạn mỗi người chỉ giữ một vai trò tại một thời điểm, giúp mô hình phân quyền gọn hơn và giao diện quản trị khỏi nhầm lẫn',
            ),
            B(
              'It shrinks the table by dropping the surrogate primary key column, which is critical because role lookups run on every incoming request',
              'Nó thu nhỏ kích thước bảng nhờ bỏ cột khoá chính riêng, yếu tố quyết định vì phép tra vai trò phải chạy trên mọi request đi vào',
            ),
            B(
              'It blocks duplicate grants in the database, so retried inserts stay idempotent and a revoke cannot leave a second copy behind',
              'Nó chặn cấp trùng ngay ở cơ sở dữ liệu, nên lệnh chèn thử lại vẫn vô hại và lệnh thu hồi không để sót bản sao thứ hai',
            ),
            B(
              'It forces code to check roles by name, because a composite key cannot be joined cleanly to a permission table',
              'Nó buộc mã kiểm vai trò theo tên, vì một khoá ghép không join gọn được sang bảng quyền',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The join table is what makes the relationship many-to-many in the first place — one person is an editor of one thing and an admin of another, and a single <code>role</code> column forces someone to choose, with the workaround always being a new combined role. The composite key adds the guarantee on top: the same pair cannot be inserted twice, so a duplicated request is harmless and a revoke that deletes "the" row cannot leave a second copy behind granting the same access. Size is irrelevant at this scale. And joining is unaffected — permissions hang off the role, which is the point of stage three, and code should ask about a permission rather than naming a role.',
            'Chính cái bảng nối mới là thứ làm cho quan hệ trở thành nhiều-nhiều — một người vừa là biên tập viên của thứ này vừa là quản trị của thứ kia, còn một cột <code>role</code> đơn lẻ thì buộc ai đó phải chọn, và cách chữa cháy bao giờ cũng là đẻ ra một vai trò ghép mới. Khoá ghép thêm vào đó một BẢO ĐẢM: cùng một cặp không chèn được hai lần, nên một request bị lặp là vô hại, và một lệnh thu hồi xoá "cái" hàng đó không thể để sót một bản sao thứ hai vẫn đang cấp đúng quyền ấy. Kích thước thì chẳng đáng kể ở quy mô này. Còn chuyện join thì không bị ảnh hưởng — quyền treo vào vai trò, đó chính là ý nghĩa của giai đoạn ba, và mã nên hỏi về QUYỀN thay vì gọi tên vai trò.',
          ),
        }),

        mcq({
          prompt: B(
            'To save a database round trip, a team puts the user\'s role list into the access token at login. Access tokens live fifteen minutes and refresh tokens thirty days. What did that cost?',
            'Để tiết kiệm một lượt gọi cơ sở dữ liệu, một nhóm nhét danh sách vai trò của người dùng vào access token lúc đăng nhập. Access token sống mười lăm phút, refresh token ba mươi ngày. Cái giá phải trả là gì?',
          ),
          options: [
            B(
              'No security cost at all: the JWT signature prevents tampering, so the embedded role list remains as authoritative as the live database row it came from',
              'Không tốn gì về bảo mật: chữ ký JWT ngăn việc giả mạo, nên danh sách vai trò nhúng bên trong vẫn đáng tin ngang với hàng dữ liệu hiện thời ở cơ sở dữ liệu',
            ),
            B(
              'Only header overhead: adding a list of roles inflates the bearer token by a few hundred bytes on every request and risks hitting proxy header size limits',
              'Chỉ tốn dung lượng header: thêm danh sách vai trò làm bearer token phình ra vài trăm byte trên mọi request và dễ chạm giới hạn kích thước header của proxy',
            ),
            B(
              'Only a delay until the next login, because signing in again automatically forces all existing sessions to pick up the new role list',
              'Chỉ trễ tới lần đăng nhập kế tiếp, vì đăng nhập lại sẽ tự động ép mọi phiên đang tồn tại nhận danh sách vai trò mới',
            ),
            B(
              'A cache with no invalidation: revoked roles stay active until the access token expires, or for all thirty days if copied forward at refresh',
              'Một cache không có đường vô hiệu hoá: vai trò bị thu hồi vẫn có hiệu lực tới khi access token hết hạn, hoặc đủ ba mươi ngày nếu chép tiếp lúc refresh',
            ),
          ],
          correct: 3,
          explanation: EX(
            'A signature proves the issuer wrote those claims; it says nothing about whether they are still true. Permissions inside a token are a cache, and the one thing this cache does not have is an invalidation path — which is Chapter 5\'s revocation problem arriving in authorization clothes. The severity depends entirely on where the claims are refreshed: minted at every refresh, the staleness is bounded by the access lifetime, and that is the honest fifteen-minute window; minted once at login and copied forward, a demoted administrator stays an administrator for a month. A permission lookup is normally one indexed join and cheap enough to do per request — measure before optimising. When it genuinely is not, cache the computed set in Redis with a TTL of seconds and delete the key on any role change, so the stale window is one you chose.',
            'Chữ ký chứng minh rằng nơi phát hành đã viết ra những claim đó; nó không nói gì về việc chúng CÒN đúng hay không. Quyền nằm bên trong một token là một cái CACHE, và thứ duy nhất cái cache này không có là đường vô hiệu hoá — đúng bài toán thu hồi ở chương 5, khoác áo phân quyền. Mức độ nghiêm trọng phụ thuộc hoàn toàn vào chỗ các claim được làm mới: nếu đúc lại ở MỖI lượt refresh thì độ cũ bị chặn bởi vòng đời access token, và đó là cửa sổ mười lăm phút trung thực; nếu đúc một lần lúc đăng nhập rồi chép tiếp thì một quản trị viên vừa bị hạ quyền vẫn là quản trị viên suốt một tháng. Một lượt tra quyền bình thường chỉ là một phép join có chỉ mục và đủ rẻ để chạy mỗi request — hãy đo trước khi tối ưu. Khi nó thật sự không rẻ, hãy cache tập quyền đã tính trong Redis với TTL vài giây và xoá khoá đó ở mọi lần đổi vai trò, để cửa sổ dữ liệu cũ là cửa sổ do bạn chọn.',
          ),
        }),

        mcq({
          prompt: B(
            'An authorization rule is written as a function of subject, action, object and context — ownership, department, document state, time of day. It is correct and readable. Which two things does that shape make hard?',
            'Một luật phân quyền được viết thành hàm của chủ thể, hành động, đối tượng và bối cảnh — quyền sở hữu, phòng ban, trạng thái tài liệu, giờ trong ngày. Nó đúng và dễ đọc. Hình dạng đó làm HAI việc nào trở nên khó?',
          ),
          options: [
            B(
              'Reverse lookup ("who can edit this?") and SQL list filtering — the rule runs forward in app code, so the database cannot apply it',
              'Truy vấn ngược ("ai sửa được tài liệu này?") và lọc danh sách bằng SQL — luật chạy xuôi trong mã ứng dụng nên cơ sở dữ liệu không lọc hộ được',
            ),
            B(
              'Expressing ownership and time-of-day checks — both require a graph of stored tuples that a stateless authorization function cannot evaluate',
              'Diễn đạt quyền sở hữu và giới hạn giờ trong ngày — cả hai đòi hỏi đồ thị bộ ba lưu sẵn mà một hàm phân quyền không trạng thái không tính được',
            ),
            B(
              'Audit logging and result caching — attribute rules cannot emit a structured decision reason and their outputs cannot be cached per request',
              'Ghi nhật ký kiểm toán và cache kết quả — luật theo thuộc tính không xuất ra lý do quyết định có cấu trúc và kết quả không cache theo request được',
            ),
            B(
              'Default-deny behavior and returning 404 — an attribute predicate only returns a boolean, so callers cannot hide missing objects cleanly',
              'Từ chối theo mặc định và trả về 404 — một vị từ thuộc tính chỉ trả về đúng hoặc sai nên nơi gọi không giấu được sự tồn tại của đối tượng',
            ),
          ],
          correct: 0,
          explanation: EX(
            'An attribute rule takes a specific pair and returns allow or deny, which is exactly what a request needs and exactly the wrong shape for the two questions a product also asks. "Who can edit document 42?" means evaluating the rule against every user, which is why systems built this way rarely have a good sharing dialog. "Show me the documents I can edit" means fetching and filtering in application code — fine for ten rows, unacceptable for a hundred thousand, because the condition never reaches SQL. Ownership and time are precisely what this model expresses well. Reasons and caching are available too. The two hard parts are the reverse query and the list filter, and they are worth checking before committing to a model — relationships stored as tuples answer both directions from the same data, which is what makes them the right shape for per-object access.',
            'Một luật theo thuộc tính nhận một cặp cụ thể rồi trả về cho phép hay từ chối, đúng thứ một request cần và đúng hình dạng SAI cho hai câu hỏi mà sản phẩm cũng đặt ra. "Ai sửa được tài liệu 42?" nghĩa là chạy luật ấy với MỌI người dùng, và đó là lý do các hệ thống dựng theo lối này hiếm khi có một hộp thoại chia sẻ tử tế. "Cho tôi xem những tài liệu tôi sửa được" nghĩa là nạp về rồi lọc trong mã ứng dụng — ổn với mười hàng, không chấp nhận được với một trăm nghìn, vì điều kiện chẳng bao giờ xuống tới SQL. Quyền sở hữu và thời gian thì chính là thứ mô hình này diễn đạt tốt. Lý do và cache cũng có được. Hai chỗ khó là câu truy vấn ngược và phép lọc danh sách, và đáng kiểm tra trước khi chốt mô hình — quan hệ lưu dạng bộ ba trả lời được CẢ HAI chiều từ cùng một dữ liệu, và đó là thứ khiến chúng đúng hình dạng cho quyền truy cập theo từng đối tượng.',
          ),
        }),

        mcq({
          prompt: B(
            'A relationship-based check walks the graph from an object upwards: owner, then container, then container of container. It is instant on the ten fixtures in the test suite. What happens on a real workspace, and what does a real implementation add?',
            'Một phép kiểm dựa trên quan hệ đi ngược cây từ đối tượng lên: chủ sở hữu, rồi vật chứa, rồi vật chứa của vật chứa. Trên mười bộ dữ liệu mẫu trong bộ kiểm thử nó chạy tức thì. Trên một không gian làm việc thật thì sao, và một bản cài đặt thật phải thêm gì?',
          ),
          options: [
            B(
              'It stays fast because workspace hierarchies stay shallow in practice; adding a unique index on the tuple table is enough to keep lookups bounded',
              'Nó vẫn nhanh vì cây thư mục ngoài thực tế vốn nông; chỉ cần thêm một chỉ mục duy nhất trên bảng bộ ba là đủ giữ lượt tra trong tầm kiểm soát',
            ),
            B(
              'It slows down only for workspace admins who belong to every container, so short-circuiting the admin role before walking the graph solves the problem',
              'Nó chỉ chậm với quản trị viên vì họ thuộc mọi vật chứa, nên rẽ tắt cho vai quản trị trước khi đi ngược đồ thị là giải quyết xong bài toán',
            ),
            B(
              'It returns false allows because a graph walk cannot model explicit denials, so adding a negative deny tuple fixes the real failure mode',
              'Nó cho phép nhầm vì phép đi đồ thị không biểu diễn được lệnh cấm tường minh, nên thêm một bộ ba từ chối sẽ sửa đúng lỗi cốt lõi',
            ),
            B(
              'It turns into one query per edge and infinite recursion on cycles, requiring a visited set, depth cap, batched lookups, and versioned caching',
              'Nó thành một truy vấn mỗi cạnh và đệ quy vô hạn khi gặp vòng, nên cần tập đã-thăm, trần độ sâu, tra gộp lô và cache theo phiên bản',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Nested folders, group memberships and groups containing groups turn one authorization decision into hundreds of small lookups, and that runs on every request rather than once. Cycles are not hypothetical either — an import script that sets a parent without checking creates one, and the naive walk never returns. The list is what a production implementation carries: a visited set for cycles, a depth limit as the backstop, batched queries instead of one per edge, and a cache invalidated by a version rather than by a timer. That is precisely why Zanzibar exists as a service rather than as a library, and why adopting this model usually means adopting an implementation. A tuple table with an index on both directions and a hand-written walk with a depth limit is a legitimate choice for shallow hierarchies — just know that you are choosing it.',
            'Thư mục lồng nhau, tư cách thành viên nhóm, và nhóm chứa nhóm biến MỘT quyết định phân quyền thành hàng trăm lượt tra nhỏ, và chúng chạy ở MỌI request chứ không phải một lần. Vòng lặp cũng chẳng phải chuyện giả định — một script nhập dữ liệu đặt vật chứa cha mà không kiểm là tạo ra ngay, và phép đi ngây thơ sẽ không bao giờ quay về. Cái danh sách kia chính là thứ một bản cài đặt production phải mang theo: một tập đã-thăm để chặn vòng, một trần độ sâu làm lưới đỡ, các truy vấn gộp lô thay vì mỗi cạnh một câu, và một cache vô hiệu hoá theo PHIÊN BẢN chứ không theo đồng hồ. Đó đúng là lý do Zanzibar tồn tại dưới dạng một DỊCH VỤ chứ không phải một thư viện, và là lý do chọn mô hình này thường có nghĩa là chọn một bản cài đặt có sẵn. Một bảng bộ ba với chỉ mục cả hai chiều cộng một phép đi tự viết kèm trần độ sâu là lựa chọn chính đáng cho cây phân cấp nông — chỉ cần biết rằng mình đang CHỌN nó.',
          ),
        }),

        mcq({
          prompt: B(
            'In a multi-tenant product, which missing tenant filter is easiest to overlook in code review while still leaking cross-tenant business data, and why?',
            'Trong một sản phẩm nhiều tenant, phép lọc tenant bị thiếu ở chỗ nào dễ lọt qua khâu review nhất mà vẫn làm lộ dữ liệu kinh doanh xuyên tenant, và vì sao?',
          ),
          options: [
            B(
              'A detail endpoint fetching one row by primary key, because single-row lookups rarely draw review attention and expose an entire tenant catalog',
              'Một endpoint chi tiết nạp một hàng theo khoá chính, vì truy vấn một hàng ít được để ý khi review và làm lộ toàn bộ danh mục của tenant khác',
            ),
            B(
              'An aggregate like a count or chart, because it leaks other tenants\' totals without returning raw rows and rarely looks security-sensitive in review',
              'Một phép tổng hợp như đếm hay biểu đồ, vì nó lộ số liệu của tenant khác mà không trả về hàng thô nào và hiếm khi bị coi là nhạy cảm lúc review',
            ),
            B(
              'A write endpoint using <code>UPDATE</code> without a tenant clause, because reviewers focus on reads and assume mutations stay scoped to the caller',
              'Một đường ghi dùng <code>UPDATE</code> thiếu điều kiện tenant, vì người review chỉ để ý lệnh đọc và mặc định lệnh ghi tự gói gọn trong phạm vi người gọi',
            ),
            B(
              'The login query itself, because authentication runs before the tenant is established and therefore can never include a tenant filter',
              'Chính câu truy vấn đăng nhập, vì bước xác thực chạy trước khi xác định được tenant nên không thể gắn bộ lọc tenant nào',
            ),
          ],
          correct: 1,
          explanation: EX(
            'An unfiltered <code>UPDATE</code> can be even worse for data integrity, and a detail lookup by primary key is a direct cross-tenant breach — which is exactly why reviewers actively check mutations and detail endpoints. An aggregate is the one that slips past review most easily while still leaking real business data: a chart of overdue invoices across every tenant puts competitors\' totals on a dashboard, yet returns no raw user rows and rarely looks security-sensitive in a diff. The same property makes the whole class hard — nothing marks a missing filter as wrong: no type error, no lint rule, no runtime failure, and a test suite with one tenant cannot detect it, because with one tenant the filtered and unfiltered results are identical. Seed a second tenant whose rows must never appear in any assertion. Then add the layers: the tenant comes from the session and never from a request parameter, a data layer injects the filter so handlers cannot forget, and row-level security in the database is the last word — it also covers the background job, the export and the console session, which is where these queries actually live.',
            'Một lệnh <code>UPDATE</code> thiếu lọc thậm chí có thể tệ hơn về toàn vẹn dữ liệu, còn truy vấn chi tiết theo khoá chính là lỗ hổng xuyên tenant trực tiếp — và chính vì vậy người review thường soi kỹ các đường ghi và endpoint chi tiết. Phép tổng hợp là thứ dễ lọt qua khâu review nhất mà vẫn làm lộ dữ liệu kinh doanh thật: một biểu đồ hoá đơn quá hạn gộp mọi tenant đưa số liệu của đối thủ lên bảng điều khiển, nhưng lại không trả về hàng người dùng thô nào nên hiếm khi trông nhạy cảm trong bản diff. Cũng chính tính chất đó làm cả lớp lỗi này khó bắt — không có gì đánh dấu một bộ lọc thiếu là sai: không lỗi kiểu, không luật lint, không hỏng lúc chạy, và một bộ kiểm thử chỉ có MỘT tenant thì không phát hiện nổi, vì với một tenant thì kết quả có lọc và không lọc giống hệt nhau. Hãy gieo sẵn một tenant thứ hai mà dữ liệu của nó không được phép xuất hiện trong bất kỳ phép khẳng định nào. Rồi thêm các lớp: tenant lấy từ PHIÊN chứ không bao giờ từ tham số request, một tầng dữ liệu tự chèn bộ lọc để handler không quên nổi, và bảo mật theo hàng trong cơ sở dữ liệu là tiếng nói cuối cùng — nó phủ cả việc chạy nền, bản xuất dữ liệu và phiên gõ lệnh, đúng những chỗ mà các truy vấn kiểu này thật sự sinh sống.',
          ),
        }),

        mcq({
          prompt: B(
            'Row-level security is enabled on a multi-tenant table (4 rows total, 2 per tenant) with a correct <code>tenant_id</code> policy, and the app sets its tenant variable on pooled connections. Yet queries run as the migration role (table owner or superuser) still return all 4 rows, and pooled requests risk leaking tenant state. What are the two structural fixes?',
            'Bảo mật theo hàng đã bật trên một bảng nhiều tenant (tổng 4 hàng, mỗi tenant 2 hàng) với chính sách <code>tenant_id</code> viết đúng, và ứng dụng đặt biến tenant trên các kết nối từ bể. Nhưng truy vấn chạy bằng vai migration (chủ bảng hoặc siêu người dùng) vẫn trả cả 4 hàng, còn kết nối trong bể có nguy cơ rò trạng thái tenant. Hai cách sửa về mặt cấu trúc là gì?',
          ),
          options: [
            B(
              'Grant the application role <code>BYPASSRLS</code> explicitly, and set the tenant variable with a plain <code>SET</code> so the scope persists across pooled queries',
              'Cấp tường minh <code>BYPASSRLS</code> cho vai ứng dụng, và đặt biến tenant bằng <code>SET</code> thường để phạm vi của nó giữ nguyên qua các truy vấn trong bể',
            ),
            B(
              'Connect as a non-superuser, non-owner role with <code>FORCE ROW LEVEL SECURITY</code>, and scope the tenant variable via <code>SET LOCAL</code> in a transaction',
              'Chạy bằng vai không phải siêu người dùng hay chủ bảng kèm <code>FORCE ROW LEVEL SECURITY</code>, và đặt biến tenant bằng <code>SET LOCAL</code> trong giao dịch',
            ),
            B(
              'Move the tenant predicate from <code>USING</code> to <code>WITH CHECK</code>, because <code>USING</code> only guards writes while <code>WITH CHECK</code> enforces tenant isolation on reads',
              'Chuyển điều kiện tenant từ <code>USING</code> sang <code>WITH CHECK</code>, vì <code>USING</code> chỉ chặn lệnh ghi còn <code>WITH CHECK</code> mới cô lập tenant khi đọc',
            ),
            B(
              'Keep the role and schema unchanged: table owners and superusers always bypass RLS for admin work, so normal application queries stay unaffected',
              'Giữ nguyên vai và cấu trúc bảng: chủ bảng và siêu người dùng vốn bỏ qua RLS cho việc quản trị, nên các truy vấn ứng dụng thông thường không bị ảnh hưởng',
            ),
          ],
          correct: 1,
          explanation: EX(
            'In PostgreSQL, enabling RLS alone still lets both the table owner and any superuser (or <code>BYPASSRLS</code> role) bypass policies and read all 4 rows. Most projects hit this trap by connecting the app as the migration role, so the policy is enabled, correct, and enforcing nothing. The first structural fix is role and policy enforcement: connect as a dedicated non-superuser, non-owner role, and enable <code>FORCE ROW LEVEL SECURITY</code> so even the table owner cannot bypass it (nothing overrides a superuser, so the app simply must not be one). The second structural fix covers connection pooling: a plain <code>SET</code> persists on the session after the request ends, so the next request borrowing that connection inherits someone else\'s tenant; <code>SET LOCAL</code> scopes the variable to the current transaction and resets automatically. <code>USING</code> is the read clause and <code>WITH CHECK</code> stops an <code>INSERT</code> or <code>UPDATE</code> writing into another tenant, so you want both. Verify it in CI by connecting as the app role with the variable unset and asserting every tenant-scoped table returns zero rows.',
            'Trong PostgreSQL, chỉ bật RLS mà chưa ép thì cả chủ bảng lẫn siêu người dùng (hoặc vai có <code>BYPASSRLS</code>) đều mặc định bỏ qua chính sách và đọc được cả 4 hàng. Phần lớn dự án dính bẫy này vì cho ứng dụng kết nối bằng vai migration, nên chính sách đã bật, viết đúng, nhưng không thi hành gì cả. Cách sửa cấu trúc thứ nhất là tách vai và siết thi hành: chạy ứng dụng bằng vai riêng không phải siêu người dùng hay chủ bảng, đồng thời bật <code>FORCE ROW LEVEL SECURITY</code> để ngay cả chủ bảng cũng không vượt qua được (siêu người dùng thì không gì chặn nổi, nên ứng dụng tuyệt đối không được là siêu người dùng). Cách sửa cấu trúc thứ hai xử lý bể kết nối: lệnh <code>SET</code> thường còn lưu lại trên kết nối sau khi request kết thúc, khiến request kế tiếp mượn lại kết nối đó thừa hưởng tenant của người khác; <code>SET LOCAL</code> giới hạn phạm vi trong giao dịch hiện tại và tự đặt lại khi xong. <code>USING</code> là mệnh đề cho lệnh đọc còn <code>WITH CHECK</code> chặn <code>INSERT</code> hay <code>UPDATE</code> ghi sang tenant khác, nên bạn cần cả hai. Hãy kiểm trong CI bằng cách kết nối với vai ứng dụng khi chưa đặt biến và khẳng định mọi bảng có tenant đều trả về 0 hàng.',
          ),
        }),

        // ── Chương 10 — Các cú tấn công ─────────────────────────────────
        mcq({
          prompt: B(
            'A login endpoint locks an account permanently after five failed attempts, releasing it only through support. During a credential-stuffing campaign using breach lists that try multiple passwords per email across waves, what happens?',
            'Một endpoint đăng nhập khoá VĨNH VIỄN tài khoản sau năm lần sai, chỉ mở lại qua bộ phận hỗ trợ. Trong một chiến dịch nhồi tín vật dùng các danh sách rò rỉ thử nhiều mật khẩu cho mỗi email qua nhiều đợt, chuyện gì xảy ra?',
          ),
          options: [
            B(
              'The defense works as intended: five guesses per account stops brute-force cracking cold, so the stuffing run ends with almost no compromised accounts',
              'Cơ chế khoá chạy đúng thiết kế: năm lần đoán mỗi tài khoản chặn đứng trò dò mật khẩu, nên đợt nhồi kết thúc mà gần như không chiếm được tài khoản nào',
            ),
            B(
              'The counter tracks the wrong axis: stuffing runs come from a small pool of fixed IPs, so blocking per IP stops the attack without locking users',
              'Bộ đếm đặt sai trục: các đợt nhồi xuất phát từ một nhóm nhỏ IP cố định, nên chặn theo IP mới dập được cuộc tấn công mà không khoá người dùng',
            ),
            B(
              'Little changes, because credential-stuffing lists hold only one password per email and rarely reach five failed attempts',
              'Chẳng đổi mấy, vì danh sách nhồi chỉ lưu một mật khẩu cho mỗi email nên hiếm khi chạm tới mốc năm lần sai',
            ),
            B(
              'Many real users get locked out at once, turning the defense into a denial-of-service tool anyone can trigger with an email',
              'Hàng loạt người dùng thật bị khoá cùng lúc, biến cơ chế phòng thủ thành công cụ từ chối dịch vụ mà ai biết email cũng kích hoạt được',
            ),
          ],
          correct: 3,
          explanation: EX(
            'A permanent lock is a denial-of-service tool you hand to the attacker: it converts "somebody guessed wrong" into "this account is now unusable until a human intervenes", and a multi-wave or multi-password stuffing campaign trips it across many real users at once. Counting per account is the right axis — the attacker rotates addresses for pennies and cannot rotate the target — but the response must be a rolling window that expires on its own, with exponential backoff (two seconds, four, eight, capped) and a reset on a correct sign-in, so a real user who mistyped once never notices. Reserve a real lock for accounts where you have positive evidence of compromise, and there the correct response is a forced reset rather than a wall. Aggregated breach lists routinely carry multiple leaked passwords per email, and because a permanent counter never expires, repeated waves push accounts over five failures even when each list only tries a couple of passwords.',
            'Khoá vĩnh viễn là một công cụ từ chối dịch vụ mà bạn tự tay trao cho kẻ tấn công: nó biến "có người đoán sai" thành "tài khoản này không dùng được cho tới khi có người can thiệp", và một chiến dịch nhồi nhiều đợt hoặc thử nhiều mật khẩu mỗi email sẽ kích hoạt nó trên hàng loạt người dùng thật cùng lúc. Đếm theo TÀI KHOẢN là đúng trục — kẻ tấn công đổi địa chỉ IP rẻ như bèo và không đổi được cái đích — nhưng phản ứng phải là một cửa sổ trượt tự hết hạn, kèm lùi theo cấp số nhân (hai giây, bốn, tám, chặn trần) và đặt lại khi đăng nhập đúng, để một người dùng thật lỡ gõ sai một lần chẳng nhận ra gì. Hãy để dành việc khoá thật cho những tài khoản mà bạn có bằng chứng RÕ RÀNG là đã bị chiếm, và ở đó phản ứng đúng là ép đặt lại mật khẩu chứ không phải dựng một bức tường. Các danh sách gộp từ nhiều vụ rò rỉ thường mang nhiều mật khẩu cho mỗi email, và vì bộ đếm vĩnh viễn không bao giờ tự đặt lại, nhiều đợt nhồi cộng dồn sẽ đẩy tài khoản vượt mốc năm lần sai.',
          ),
        }),

        mcq({
          prompt: B(
            'You want one alert that reliably fires on a credential-stuffing run and stays quiet on a busy Monday morning. Which signal, and why that one?',
            'Bạn muốn MỘT cảnh báo nổ đáng tin khi có đợt nhồi tín vật và im lặng vào một sáng thứ Hai đông khách. Chọn tín hiệu nào, và vì sao là cái đó?',
          ),
          options: [
            B(
              'Total failed logins per hour set above last month\'s peak, so a sudden credential-stuffing spike stands out cleanly from normal Monday traffic',
              'Tổng lượt đăng nhập hỏng mỗi giờ đặt trên đỉnh tháng trước, để đợt tăng đột biến do nhồi tín vật tách hẳn khỏi giờ cao điểm sáng thứ Hai',
            ),
            B(
              'Distinct IP addresses hitting login per hour, because residential botnets multiply unique client addresses far beyond normal user traffic',
              'Số địa chỉ IP khác nhau gọi màn đăng nhập mỗi giờ, vì mạng botnet dân cư đẩy số IP tăng vượt xa lượng người dùng thường',
            ),
            B(
              'The failed-login ratio over fifteen minutes, because normal failure rates stay steady across busy and quiet hours, so one threshold always works',
              'Tỉ lệ đăng nhập hỏng trong mười lăm phút, vì tỉ lệ sai thông thường ổn định dù đông hay vắng, nên một ngưỡng duy nhất chạy đúng mọi khung giờ',
            ),
            B(
              'Successful logins from new countries, because failed attempts cost nothing and real account damage only begins once a login succeeds',
              'Số lượt đăng nhập thành công từ quốc gia mới, vì lượt hỏng không gây hại và thiệt hại thật chỉ bắt đầu khi đăng nhập trót lọt',
            ),
          ],
          correct: 2,
          explanation: EX(
            'A count moves with your traffic and with the working week, so a threshold tuned to Monday is deaf on Sunday and a threshold tuned to Sunday screams every Monday — which is how an alert channel gets muted. A ratio is stable across both, and a stuffing run pushes it past ninety percent because almost every pair is wrong. Distinct addresses is a useful dashboard number and a poor alert: a normal morning has plenty. Successful logins from new countries genuinely matter and are on the six-signal list, but as a slower ticket rather than the primary detector, because the volume is low and noisy. Two more cheap detectors from the same lesson deserve a place beside it: distinct accounts attempted per address, and addresses attempted per account — neither shows up in a per-IP rate limiter\'s counters at all.',
            'Một con ĐẾM trôi theo lưu lượng và theo ngày trong tuần, nên ngưỡng chỉnh cho thứ Hai thì điếc vào Chủ nhật, còn ngưỡng chỉnh cho Chủ nhật thì gào lên mỗi thứ Hai — đó chính là cách một kênh cảnh báo bị tắt tiếng. Một TỈ LỆ thì ổn định ở cả hai, và một đợt nhồi đẩy nó vượt chín mươi phần trăm vì gần như cặp nào cũng sai. Số địa chỉ khác nhau là một con số hay để lên bảng điều khiển và là một cảnh báo dở: một buổi sáng bình thường đã có rất nhiều. Đăng nhập thành công từ quốc gia mới thật sự quan trọng và nằm trong danh sách sáu tín hiệu, nhưng ở dạng một phiếu việc chậm hơn chứ không phải cảm biến chính, vì lượng ít và nhiễu. Hai cảm biến rẻ nữa cùng bài học xứng đáng đứng cạnh nó: số tài khoản KHÁC NHAU bị thử từ một địa chỉ, và số địa chỉ thử vào một tài khoản — cả hai đều không hề xuất hiện trong bộ đếm của một bộ giới hạn theo IP.',
          ),
        }),

        mcq({
          prompt: B(
            'A team adds a CAPTCHA to every login to stop credential stuffing. What is the honest assessment?',
            'Một nhóm thêm CAPTCHA vào mọi lượt đăng nhập để chặn nhồi tín vật. Đánh giá trung thực là gì?',
          ),
          options: [
            B(
              'It adds zero value in any configuration and should be removed from login endpoints entirely, because even basic scripts bypass challenges automatically',
              'Nó vô dụng ở mọi cấu hình và nên gỡ hoàn toàn khỏi màn đăng nhập, vì ngay cả các script sơ khai nhất cũng tự vượt qua thử thách dễ dàng',
            ),
            B(
              'It provides complete protection against stuffing, because automated replay tools cannot pass a human-verification test without tripping server blocks',
              'Nó bảo vệ trọn vẹn trước nhồi tín vật, vì công cụ thử tự động không vượt nổi phép kiểm tra người thật mà không kích hoạt chặn ở máy chủ',
            ),
            B(
              'It blocks naive scripts, but cheap solving services let serious runs push through while every legitimate user pays the friction',
              'Nó chặn được các script thô sơ, nhưng dịch vụ giải hộ giá rẻ giúp đợt tấn công lớn đi qua trong khi mọi người dùng thật chịu ma sát',
            ),
            B(
              'It duplicates per-account rate limiting, so the challenge should replace the limiter rather than sit ahead of it',
              'Nó trùng chức năng với giới hạn theo tài khoản, nên hãy dùng thử thách thay cho bộ giới hạn thay vì đặt trước nó',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The economics decide it. Human-backed solving services price a challenge in fractions of a cent, so a run against a million pairs absorbs the cost without noticing — while the tax lands on every legitimate sign-in, disproportionately on people using assistive technology or a slow connection. That does not make it worthless: the long tail of unsophisticated scripts really does stop. Deploy it triggered by risk signals rather than on every login, prefer a modern invisible challenge, and never let it be the only thing between a stuffing list and your accounts. The three measures that actually move the numbers are elsewhere and cost about a day between them: check new passwords against a breach corpus, push a second factor, and count failures per account rather than per address.',
            'Bài toán kinh tế quyết định. Các dịch vụ giải hộ có người thật đứng sau tính mỗi lượt vài phần nghìn xu, nên một đợt tấn công vào một triệu cặp nuốt chi phí ấy mà không thấy gì — trong khi khoản thuế đó rơi lên MỌI lượt đăng nhập chính đáng, và rơi nặng hơn lên người dùng công nghệ trợ giúp hay đường truyền chậm. Điều đó không làm nó vô giá trị: cái đuôi dài các script thô sơ thật sự dừng lại. Hãy bật nó theo TÍN HIỆU RỦI RO chứ không phải ở mọi lượt đăng nhập, ưu tiên loại thử thách vô hình hiện đại, và đừng bao giờ để nó là thứ duy nhất nằm giữa một danh sách nhồi và các tài khoản của bạn. Ba biện pháp thật sự làm chuyển con số thì nằm chỗ khác và cộng lại tốn chừng một ngày: đối chiếu mật khẩu mới với kho dữ liệu rò rỉ, đẩy mạnh yếu tố thứ hai, và đếm số lần sai theo tài khoản thay vì theo địa chỉ.',
          ),
        }),

        mcq({
          prompt: B(
            'Measured with IDNA: ' + c('cuongthái.com') + ' encodes to <code>xn--cuongthi-fza.com</code>, ' + c('cuongthai.com.dang-nhap.co') + ' belongs to <code>dang-nhap.co</code>, and a Greek omicron in ' + c('cuοngthai') + ' produces another punycode label (<code>xn--cungthai-0dg</code>) usable on permissive TLDs or subdomains. Any lookalike host an attacker controls can obtain a valid TLS certificate within seconds. What follows for user-facing advice?',
            'Đo thật bằng IDNA: ' + c('cuongthái.com') + ' mã hoá thành <code>xn--cuongthi-fza.com</code>, ' + c('cuongthai.com.dang-nhap.co') + ' thuộc về <code>dang-nhap.co</code>, còn chữ omicron Hy Lạp trong ' + c('cuοngthai') + ' tạo ra nhãn punycode khác (<code>xn--cungthai-0dg</code>) dùng được trên các TLD thoáng hoặc tên miền phụ. Bất kỳ host na ná nào kẻ tấn công kiểm soát được đều xin được chứng chỉ TLS hợp lệ trong vài giây. Suy ra điều gì cho lời khuyên dành cho người dùng?',
          ),
          options: [
            B(
              '"Check the padlock" helps attackers since phishing sites get TLS; only the registrable domain counts, best verified mechanically by a credential',
              '"Nhìn ổ khoá" giúp kẻ tấn công vì trang giả cũng có TLS; chỉ tên miền đăng ký được mới đáng tin, tốt nhất do tín vật tự kiểm bằng máy',
            ),
            B(
              '"Check the padlock" still protects users, because certificate authorities reject issuance requests for domains that imitate a registered trademark',
              '"Nhìn ổ khoá" vẫn bảo vệ được người dùng, vì tổ chức cấp chứng chỉ sẽ từ chối cấp TLS cho những tên miền bắt chước nhãn hiệu đã đăng ký trước',
            ),
            B(
              'Modern browsers always display raw punycode for internationalized domains and suspicious subdomains, so reading the address bar exposes the spoof',
              'Trình duyệt hiện đại luôn hiện dạng punycode thô cho tên miền quốc tế hoá và tên miền phụ đáng ngờ, nên nhìn thanh địa chỉ là thấy trò lừa',
            ),
            B(
              'Certificate Transparency already closes this gap by blocking CAs from issuing certificates for confusable lookalike hosts',
              'Minh bạch chứng chỉ đã bịt được khe hở này bằng cách chặn CA cấp chứng chỉ cho những tên miền na ná dễ gây nhầm lẫn',
            ),
          ],
          correct: 0,
          explanation: EX(
            'A padlock means the connection is encrypted and nothing else, and a generation of advice trained people to read it as "this is the real site" — so the one cue users were taught to trust is now present on both sides. Registry rules like Verisign\'s <code>.com</code> IDN policy do block mixed-script registrations (such as mixing Latin and Greek in a <code>.com</code> label), and browsers apply heuristic punycode rules, yet single-script IDNs, permissive TLDs, and lookalike subdomains like <code>cuongthai.com.dang-nhap.co</code> (which has no unusual characters at all) still register cleanly and get valid TLS certificates. Certificate transparency does not prevent issuance; it publishes it, which makes it a very good <em>detection</em> feed — filter it for names resembling yours and you find the phishing site the day it is set up, often before the campaign starts. The durable answer is the one from Chapter 7: the browser writes the origin into the signed data, so the comparison happens mechanically, every time, and the user is never asked to make the judgment.',
            'Cái ổ khoá nghĩa là kết nối được mã hoá, và chỉ có thế; cả một thế hệ lời khuyên đã dạy người ta đọc nó thành "đây là trang thật" — nên cái tín hiệu duy nhất người dùng được dạy để tin giờ hiện ra ở CẢ HAI phía. Quy tắc của nhà đăng ký như chính sách IDN của <code>.com</code> đúng là chặn tên miền trộn nhiều hệ chữ (như trộn Latinh với Hy Lạp ngay ở nhãn <code>.com</code>), và trình duyệt cũng áp quy tắc phỏng đoán cho punycode, nhưng các tên miền IDN một hệ chữ, các TLD thoáng, và tên miền phụ na ná như <code>cuongthai.com.dang-nhap.co</code> (không hề chứa ký tự lạ nào) vẫn đăng ký bình thường và xin được chứng chỉ TLS hợp lệ. Minh bạch chứng chỉ không NGĂN việc cấp; nó CÔNG BỐ việc cấp, và điều đó làm nó thành một nguồn PHÁT HIỆN rất tốt — lọc nó theo những cái tên na ná tên bạn thì tìm ra trang lừa đảo ngay ngày nó được dựng, thường là trước khi chiến dịch bắt đầu. Câu trả lời bền vững là câu ở chương 7: trình duyệt tự ghi origin vào khối dữ liệu được ký, nên phép so sánh diễn ra bằng máy, mọi lần, và người dùng không bao giờ bị hỏi để phán đoán.',
          ),
        }),

        mcq({
          prompt: B(
            'In a push-approval model with a 2% accidental-tap rate, 1 prompt gives an attacker a 2.0% chance, 10 prompts 18.3%, and 100 prompts 86.7%. With two-digit number matching and a 3-wrong-entry limit, the attacker\'s chance caps at 2.97% even if they try to send 100 prompts. What does number matching actually change?',
            'Trong mô hình phê duyệt bằng thông báo đẩy với tỉ lệ bấm nhầm 2%, 1 lần nhắc cho kẻ tấn công 2,0% cơ hội, 10 lần là 18,3%, và 100 lần là 86,7%. Với khớp số hai chữ số kèm giới hạn 3 lần nhập sai, xác suất của kẻ tấn công bị chặn ở 2,97% dù chúng định gửi 100 lần. Khớp số THẬT SỰ thay đổi điều gì?',
          ),
          options: [
            B(
              'It adds a server-side cooldown between prompts, stretching those hundred requests over hours so the user notices the flood and contacts support',
              'Nó chèn thời gian chờ ở máy chủ giữa các lần nhắc, kéo dài một trăm lượt đó qua nhiều giờ để người dùng kịp nhận ra và báo bộ phận hỗ trợ',
            ),
            B(
              'It replaces a blind approve button with a code shown only on the sign-in screen, leaving only a 1-in-100 guess capped by the wrong-entry limit',
              'Nó thay nút đồng ý mù quáng bằng con số chỉ hiện trên màn hình đăng nhập, chỉ còn lại cú đoán 1-phần-100 bị chặn bởi giới hạn nhập sai',
            ),
            B(
              'It forces the user to read the prompt more carefully, which drops the accidental-tap rate from 2% to well below 1% across all hundred attempts',
              'Nó buộc người dùng đọc kỹ lời nhắc hơn, nhờ đó hạ tỉ lệ bấm nhầm từ 2% xuống hẳn dưới 1% trên suốt cả một trăm lượt đẩy thông báo',
            ),
            B(
              'It moves the check from possession to knowledge, turning the push prompt into a memorized factor that resists fatigue',
              'Nó chuyển yếu tố từ "thứ bạn có" sang "thứ bạn biết", biến lời nhắc đẩy thành yếu tố ghi nhớ vốn chống được mệt mỏi',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Plain push approval asks a person to decide something they have no information about, at whatever hour the attacker chooses, for free and as many times as they like — and these numbers show any defense framed as "users should not approve unexpected prompts" losing that argument at scale. Number matching removes the blind approval button: the user must enter a code shown only on the active sign-in screen, which they never saw during an attack. The residual 2.97% is a 1-in-100 random guess capped at three tries (<code>1 − 0.99^3 = 2.97%</code>), so sending more prompts cannot keep raising the odds. Two things belong beside it: cap pending approvals per account per hour, and treat a burst of prompts as a security event, because a push storm means somebody already has the password.',
            'Phê duyệt đẩy trơn bắt một con người quyết định thứ họ không có mẩu thông tin nào về nó, vào bất cứ giờ nào kẻ tấn công chọn, miễn phí và bao nhiêu lần tuỳ thích — và các con số đó cho thấy mọi lớp phòng thủ diễn đạt kiểu "người dùng không nên chấp nhận lời nhắc bất ngờ" đều thua cuộc tranh luận ấy khi lên quy mô. Khớp số XOÁ BỎ cái nút đồng ý mù quáng: người dùng phải nhập con số chỉ hiện trên màn hình đăng nhập đang mở, thứ họ không hề thấy khi bị tấn công. Phần dư 2,97% là cú đoán ngẫu nhiên 1-phần-100 bị chặn ở ba lần thử (<code>1 − 0,99^3 = 2,97%</code>), nên gửi thêm lời nhắc cũng không đẩy xác suất lên nữa. Có hai thứ nữa phải đứng cạnh: chặn số lời nhắc đang chờ theo tài khoản mỗi giờ, và coi một tràng lời nhắc là một SỰ KIỆN AN NINH, vì một cơn bão thông báo đẩy nghĩa là ai đó đã có mật khẩu rồi.',
          ),
        }),

        mcq({
          prompt: B(
            'Measured on this repository: 73 backend dependencies plus 21 dev, 85 frontend plus 11, and roughly 2,058 packages across both lockfiles. What is the security statement that follows?',
            'Đo trên chính kho mã này: 73 gói phụ thuộc backend cộng 21 gói dev, 85 gói frontend cộng 11, và khoảng 2.058 gói trong cả hai lockfile. Phát biểu về an toàn suy ra từ đó là gì?',
          ),
          options: [
            B(
              'The package count itself is the risk: a tree this large cannot be audited manually, so shrinking it under an arbitrary cap solves the exposure',
              'Chính số lượng gói mới là rủi ro: một cây lớn thế này không rà thủ công nổi, nên cắt giảm nó xuống dưới một ngưỡng cố định là xử lý xong',
            ),
            B(
              'Only direct dependencies listed in <code>package.json</code> pose a risk, because transitive packages cannot execute code unless you import them',
              'Chỉ các gói trực tiếp khai trong <code>package.json</code> mới gây rủi ro, vì gói bắc cầu không chạy được mã nếu bạn không trực tiếp import',
            ),
            B(
              'Any bundled frontend package has stored-XSS power where it loads, and any runtime backend package can read <code>process.env</code> (keys, DB URLs)',
              'Gói frontend được đóng gói có quyền ngang XSS lưu trữ nơi nó tải, còn gói backend lúc chạy đọc được <code>process.env</code> (khoá, địa chỉ DB)',
            ),
            B(
              'Lockfiles neutralize the risk, because pinning exact versions and hashes keeps compromised packages from reaching production',
              'Lockfile triệt tiêu rủi ro, vì ghim đúng phiên bản và mã băm sẽ chặn các gói bị chiếm không bao giờ tới được production',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The count is context; the statement is about capability. A compromised frontend package that ships in your bundle does not need a vulnerability in your code — you installed and shipped it, so it runs with your origin\'s full authority on every page that loads that bundle. A runtime backend package is worse, because it runs with the server process\'s privileges and can read <code>process.env</code>, where Chapter 4\'s signing key and Chapter 11\'s secrets live. Dev and build-only packages do not run in the browser or production process, yet they still execute on developer and CI machines (and transitive packages can run <code>postinstall</code> scripts at install time). A lockfile pins what you get, which is genuinely valuable for reproducibility and for noticing a new transitive appearing in a routine update — it does not vouch for the contents. The defenses are unglamorous: pin, scan in CI, be suspicious of a single-maintainer package with no releases for two years, and treat install scripts as code you chose to run.',
            'Con số chỉ là bối cảnh; phát biểu nằm ở NĂNG LỰC. Một gói frontend bị chiếm có mặt trong gói phát hành không cần một lỗ hổng nào trong mã của bạn — chính bạn cài và phát hành nó, nên nó chạy với toàn bộ thẩm quyền của origin bạn trên mọi trang tải gói đó. Một gói backend lúc chạy còn tệ hơn, vì nó chạy với đặc quyền của tiến trình máy chủ và đọc được <code>process.env</code>, nơi khoá ký ở chương 4 và các bí mật ở chương 11 đang nằm. Gói dev hay chỉ dùng lúc build tuy không chạy trên trình duyệt hay tiến trình production, nhưng vẫn chạy mã trên máy lập trình viên và máy CI (còn gói bắc cầu có thể chạy script <code>postinstall</code> ngay lúc cài). Lockfile ghim lại thứ bạn nhận được, điều đó thật sự có giá trị cho tính tái lập và cho việc nhận ra một gói bắc cầu MỚI xuất hiện trong một lần cập nhật thường lệ — nhưng nó không bảo lãnh cho nội dung. Các lớp phòng thủ đều không hào nhoáng: ghim, quét trong CI, dè chừng những gói một người duy trì và hai năm không phát hành, và coi script cài đặt là mã mà bạn ĐÃ CHỌN để chạy.',
          ),
        }),

        mcq({
          prompt: B(
            'A stored XSS fires on a page whose session lives in an <code>HttpOnly</code> cookie, and the account is protected by a passkey. What can the attacker do?',
            'Một lỗ XSS lưu trữ phát tác trên một trang có phiên nằm trong cookie <code>HttpOnly</code>, và tài khoản thì được bảo vệ bằng passkey. Kẻ tấn công làm được gì?',
          ),
          options: [
            B(
              'Nothing meaningful: <code>HttpOnly</code> hides the cookie from JavaScript and the passkey blocks step-up auth, leaving the script with no usable session',
              'Chẳng làm được gì đáng kể: <code>HttpOnly</code> giấu cookie khỏi JavaScript còn passkey chặn xác thực lại, khiến script không dùng được phiên đang mở',
            ),
            B(
              'Silently register a new attacker passkey in the background, because WebAuthn registration skips user presence checks once a valid session exists',
              'Âm thầm đăng ký một passkey mới của kẻ tấn công ở nền, vì quy trình đăng ký WebAuthn bỏ qua bước kiểm tra sự hiện diện khi đã có sẵn phiên hợp lệ',
            ),
            B(
              'Exfiltrate the raw cookie value to an external server, because <code>HttpOnly</code> only blocks <code>document.cookie</code> and not <code>fetch</code> with <code>credentials: \'include\'</code>',
              'Đánh cắp giá trị cookie thô gửi ra máy chủ ngoài, vì <code>HttpOnly</code> chỉ chặn <code>document.cookie</code> chứ không chặn lời gọi <code>fetch</code> kèm <code>credentials: \'include\'</code>',
            ),
            B(
              'Act as the user while the page stays open, because the browser still sends the cookie on script requests and login already happened',
              'Hành động với tư cách người dùng khi trang còn mở, vì trình duyệt vẫn đính cookie vào request của script còn bước đăng nhập đã qua rồi',
            ),
          ],
          correct: 3,
          explanation: EX(
            '<code>HttpOnly</code> stops the token being <em>read</em>; it does not stop it being <em>used</em>. A script on your origin can call your own endpoints with <code>credentials: \'include\'</code> and the browser attaches the cookie automatically — but the response comes back into the page, not to the attacker, so they are proxying through the victim\'s browser rather than carrying a credential away. That is a large improvement over <code>localStorage</code>, where one line exfiltrates a token that then works from the attacker\'s machine, at leisure, outside your rate limits and anomaly detection, until it expires. And passkeys protect the moment of authentication, which is why Chapter 5 is not made redundant by Chapter 7: one prevents a fake login, the other ends a real session that fell into the wrong hands. WebAuthn registration requires a user gesture, and step-up re-authentication before adding a factor is what keeps this from becoming permanent.',
            '<code>HttpOnly</code> chặn việc ĐỌC token; nó không chặn việc DÙNG token. Một script trên origin của bạn gọi được chính các endpoint của bạn với <code>credentials: \'include\'</code> và trình duyệt tự đính cookie vào — nhưng phản hồi quay về TRANG chứ không về tay kẻ tấn công, nên chúng đang nhờ trình duyệt nạn nhân làm hộ chứ không mang được tín vật đi. Đó là một cải thiện lớn so với <code>localStorage</code>, nơi một dòng là mang được token đi rồi nó chạy ngay trên máy kẻ tấn công, thong thả, nằm ngoài mọi giới hạn tần suất và phép dò bất thường của bạn, cho tới khi hết hạn. Còn passkey bảo vệ KHOẢNH KHẮC xác thực, và đó là lý do chương 5 không bị chương 7 làm cho thừa: một cái ngăn một lượt đăng nhập giả, cái kia kết thúc một phiên THẬT đã rơi vào tay sai. Việc đăng ký WebAuthn đòi một cử chỉ của người dùng, và xác thực lại trước khi thêm một yếu tố mới là thứ giữ cho chuyện này không trở thành vĩnh viễn.',
          ),
        }),

        mcq({
          prompt: B(
            'A recovery-code handler reads the row, hashes the new password, then marks the code used. It passes every test. Five concurrent requests with the same code all succeed. What is the fix, and how do you test it?',
            'Một handler mã khôi phục đọc hàng dữ liệu, băm mật khẩu mới, rồi mới đóng dấu mã là đã dùng. Nó qua mọi bài kiểm thử. Năm request đồng thời với cùng một mã đều thành công. Sửa thế nào, và kiểm thế nào?',
          ),
          options: [
            B(
              'Put <code>used: false</code> inside <code>updateMany</code> and proceed only when the affected count is one; verify the race with <code>Promise.all</code> instead of a sequential loop',
              'Đưa điều kiện <code>used: false</code> vào trong <code>updateMany</code> và chỉ đi tiếp khi số hàng đổi bằng một; kiểm cuộc đua bằng <code>Promise.all</code> thay vì lặp tuần tự',
            ),
            B(
              'Hash the new password before reading the row, so the slow operation no longer sits inside the window between check and update',
              'Chuyển phép băm mật khẩu mới lên trước lệnh đọc, để thao tác chậm không còn nằm trong khoảng hở giữa bước kiểm và bước ghi',
            ),
            B(
              'Raise transaction isolation to <code>SERIALIZABLE</code>, which queues the five concurrent requests cleanly without changing the handler code',
              'Nâng mức cô lập giao dịch lên <code>SERIALIZABLE</code>, để năm request đồng thời tự xếp hàng gọn gàng mà không cần đổi mã handler',
            ),
            B(
              'Wrap the handler in an in-process mutex, which guarantees single-use redemption even when the app runs across multiple instances',
              'Bọc handler bằng một khoá loại trừ trong tiến trình, bảo đảm mã chỉ dùng một lần ngay cả khi ứng dụng chạy nhiều instance',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The pattern to look for is read, await, decide: any handler that loads a row, awaits something slow, and then acts on what it read has this bug — and an authentication flow does all three, because hashing a password, sending mail and calling an API are each slow enough to lose the race. A conditional write lets the database decide the winner: exactly one caller sees a count of one, everybody else sees zero and gets the same refusal. It needs no coordination service and it works across processes, which an in-process mutex does not. Raising the isolation level can turn the race into a serialisation error you then have to retry — more machinery for the same outcome, and it does not remove the read-then-write shape. And the test is the other half of the answer: five sequential calls pass and five concurrent ones fail, so write the concurrent version for every single-use flow — refresh rotation, reset redemption, the TOTP step advance, invitation acceptance and the registration insert.',
            'Khuôn mẫu cần tìm là ĐỌC, AWAIT, QUYẾT ĐỊNH: bất kỳ handler nào nạp một hàng, chờ một thứ gì đó chậm, rồi hành động dựa trên thứ vừa đọc đều dính con lỗi này — mà một luồng xác thực thì làm cả ba, vì băm mật khẩu, gửi thư và gọi API đều đủ chậm để thua cuộc đua. Một lệnh ghi CÓ ĐIỀU KIỆN để cơ sở dữ liệu chọn người thắng: đúng một bên gọi thấy số hàng bằng một, mọi bên còn lại thấy không và nhận cùng một lời từ chối. Nó không cần dịch vụ điều phối nào và chạy được xuyên tiến trình, thứ mà một khoá trong-tiến-trình thì không. Nâng mức cô lập có thể biến cuộc đua thành một lỗi tuần tự hoá mà bạn lại phải thử lại — thêm máy móc cho cùng một kết quả, và nó không xoá bỏ được hình dạng đọc-rồi-ghi. Và phép KIỂM là nửa còn lại của câu trả lời: năm lời gọi tuần tự thì qua còn năm lời gọi đồng thời thì trượt, nên hãy viết bản đồng thời cho MỌI luồng dùng-một-lần — xoay vòng refresh, dùng token đặt lại, tiến bước TOTP, chấp nhận lời mời, và lệnh chèn lúc đăng ký.',
          ),
        }),

        // ── Chương 11 — Vận hành ────────────────────────────────────────
        mcq({
          prompt: B(
            'A service reads its signing key as ' + c("process.env.JWT_SECRET ?? 'dev-secret'") + '. Production has never set the variable. What is the state of the system, and what is the fix?',
            'Một dịch vụ đọc khoá ký của nó bằng ' + c("process.env.JWT_SECRET ?? 'dev-secret'") + '. Production thì chưa bao giờ đặt biến đó. Hệ thống đang ở trạng thái nào, và sửa thế nào?',
          ),
          options: [
            B(
              'Degraded but contained: a short fallback string weakens HMAC entropy without allowing direct forgery, so replacing it with a longer default is enough',
              'Suy giảm nhưng còn kiểm soát được: chuỗi dự phòng ngắn làm yếu độ khó băm chứ chưa cho giả mạo trực tiếp, nên đổi sang mặc định dài hơn là đủ',
            ),
            B(
              'Healthy in monitoring: tokens use a git-committed secret; validate required env vars at startup with no defaults so deploys fail fast',
              'Xanh trên giám sát: token đang ký bằng chuỗi nằm trong git; hãy kiểm biến bắt buộc lúc khởi động không mặc định để deploy hỏng ngay',
            ),
            B(
              'Broken loudly: the signing library throws on the first auth request when a fallback string is used, catching the misconfiguration in staging before prod',
              'Hỏng ầm ĩ: thư viện ký sẽ ném lỗi ngay ở request xác thực đầu tiên khi gặp chuỗi dự phòng, giúp phát hiện sai cấu hình từ staging trước khi lên prod',
            ),
            B(
              'Safe in practice: Node ignores nullish fallback strings once <code>NODE_ENV</code> is set to production, forcing the app onto its prod key path',
              'Thực tế thì an toàn: Node bỏ qua chuỗi dự phòng khi <code>NODE_ENV</code> đặt là production, buộc ứng dụng đi theo đường nạp khoá riêng của prod',
            ),
          ],
          correct: 1,
          explanation: EX(
            'A default value is the most common way a development secret reaches production, and it is dangerous precisely because it removes the symptom: nothing throws, no request fails, and the deploy is green while every token is signed with a string anybody can read in the repository. Nothing in the expression gates on the environment. The fix is a schema parsed at module load — required, minimum length, no defaults — so the process refuses to start and the deploy fails in two minutes rather than the security model failing silently for a year. Put the public URL in that required set too, because a missing one is how a reset link falls back to the <code>Host</code> header. And once the secret has been in a repository, rotate it: deleting it from the working tree leaves it in the history, in every clone and in every CI cache.',
            'Một giá trị mặc định là cách phổ biến nhất để một bí mật của môi trường phát triển đi tới production, và nó nguy hiểm chính vì nó XOÁ MẤT triệu chứng: không gì ném lỗi, không request nào hỏng, lượt deploy thì xanh, trong khi mọi token đang được ký bằng một chuỗi ai cũng đọc được trong kho mã. Trong biểu thức ấy chẳng có gì rẽ theo môi trường cả. Cách sửa là một lược đồ phân tích ngay lúc nạp mô-đun — bắt buộc, có độ dài tối thiểu, không giá trị mặc định — để tiến trình từ chối khởi động và lượt deploy hỏng trong hai phút, thay vì mô hình an toàn hỏng lặng lẽ suốt một năm. Hãy đặt cả địa chỉ công khai vào tập bắt buộc đó, vì thiếu nó chính là cách một đường dẫn đặt lại mật khẩu lùi về header <code>Host</code>. Và một khi bí mật đã từng nằm trong kho mã thì hãy XOAY nó: xoá khỏi cây làm việc vẫn để nó lại trong lịch sử, trong mọi bản clone và trong mọi cache của CI.',
          ),
        }),

        mcq({
          prompt: B(
            'Measured on this repository today: <b>161</b> environment variables read in <code>src/</code>, <b>136</b> declared in <code>.env.example</code>, <b>89</b> read but never declared. The lesson measured 155, 135 and 84. What is the finding?',
            'Đo trên chính kho mã này hôm nay: <b>161</b> biến môi trường được đọc trong <code>src/</code>, <b>136</b> biến khai trong <code>.env.example</code>, <b>89</b> biến đọc mà chưa từng khai. Bài học đo được 155, 135 và 84. Phát hiện ở đây là gì?',
          ),
          options: [
            B(
              'An active leak of eighty-nine unmanaged secrets, since any variable omitted from <code>.env.example</code> lacks an owner, an audit trail, and a rotation schedule',
              'Một vụ lộ tám mươi chín bí mật không ai quản, vì mọi biến vắng mặt trong <code>.env.example</code> đều thiếu chủ sở hữu, dấu vết kiểm toán và lịch xoay khoá',
            ),
            B(
              'A runtime config failure: the app reads eighty-nine nonexistent environment variables, causing those code paths to silently execute broken fallback branches',
              'Một lỗi cấu hình lúc chạy: ứng dụng đọc tám mươi chín biến môi trường không tồn tại, khiến ngần ấy nhánh mã âm thầm chạy vào các đường dự phòng sai lệch',
            ),
            B(
              'Noise with nothing to act on: a six-variable shift sits inside normal grep variance, so re-running the scan next quarter is enough to track it',
              'Nhiễu không cần xử lý: mức nhích sáu biến nằm trong sai số thường gặp của phép đo grep, nên chạy lại vào quý sau để đối chiếu là đủ',
            ),
            B(
              'Widening inventory drift, not a proven leak: setup and key rotation lose a reliable variable list — generate <code>.env.example</code> from code and diff it in CI',
              'Trôi dạt danh mục ngày càng rộng chứ chưa phải vụ lộ: cài đặt và xoay khoá mất danh sách chuẩn — sinh <code>.env.example</code> từ mã và so trong CI',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Reading an undeclared variable is not automatically a bug or a leak — the raw counts alone do not prove any secret is exposed, and in practice many undeclared variables turn out to be routine config like timeouts, model names, and feature flags with defaults. The real cost is informational and it compounds: a new engineer cannot tell what can be configured, and the person rotating a key has no authoritative inventory of where secrets are read, which is the one document rotation actually needs. The gap grew from 84 to 89 between the lesson and this exam, which is what a hand-maintained list does. Generate the declaration from the source, diff it in CI, and separate configuration from secrets so the whole file is not treated with the care of its least sensitive line.',
            'Đọc một biến chưa khai không mặc nhiên là lỗi hay rò rỉ — chỉ riêng ba con số đo chưa chứng minh có bí mật nào bị lộ, và thực tế nhiều biến chưa khai thường là cấu hình thông thường như thời gian chờ, tên model hay cờ tính năng có giá trị mặc định. Cái giá thật nằm ở thông tin và nó dồn lại: một kỹ sư mới không biết mình chỉnh được những gì, còn người đi xoay khoá thì không có danh mục chính thức nào về những chỗ đọc bí mật — đúng tài liệu duy nhất mà việc xoay khoá cần. Khoảng cách đã nới từ 84 lên 89 giữa bài học và đề thi này, và đó là thứ một danh sách gõ tay luôn làm. Hãy SINH bản khai từ mã nguồn, so sánh nó trong CI, và tách cấu hình khỏi bí mật để cả tệp không bị đối xử theo mức cẩn trọng của dòng ít nhạy cảm nhất trong nó.',
          ),
        }),

        mcq({
          prompt: B(
            'A rolling deploy starts signing tokens with a new key while some instances still hold only the old verifying set. Measured: a freshly minted, perfectly valid token is rejected. What is the symptom operators see, and what is the correct order?',
            'Một lượt deploy cuốn chiếu bắt đầu ký token bằng khoá mới trong khi vài instance vẫn chỉ giữ chùm khoá kiểm cũ. Đo thật: một token vừa đúc, hoàn toàn hợp lệ, bị TỪ CHỐI. Người vận hành thấy triệu chứng gì, và thứ tự đúng là gì?',
          ),
          options: [
            B(
              'Only fresh logins break during the deploy, because previously issued sessions keep verifying against the old key until their expiry passes',
              'Chỉ các lượt đăng nhập mới bị hỏng trong lúc deploy, vì những phiên đã cấp trước đó vẫn xác minh bằng khoá cũ cho tới khi tự hết hạn',
            ),
            B(
              'Every request fails across the whole fleet at once, because the verifying keyring is shared global state that the first updated instance overwrites',
              'Mọi request hỏng đồng loạt trên toàn cụm máy chủ, vì chùm khoá kiểm là trạng thái toàn cục dùng chung và bị instance cập nhật đầu tiên ghi đè ngay',
            ),
            B(
              'Valid requests fail intermittently on old instances with an unknown key id; publish, finish rollout, flip signing, wait max TTL, then retire',
              'Request hợp lệ hỏng chập chờn trên instance cũ vì mã khoá lạ; hãy công bố, cuốn chiếu xong, đổi khoá ký, chờ hết TTL dài nhất, rồi mới rút',
            ),
            B(
              'Nothing breaks in practice: a verifier encountering an unknown <code>kid</code> falls back to its default key, so rotation phases are only a convention',
              'Chẳng có gì hỏng ngoài thực tế: bộ kiểm gặp <code>kid</code> lạ sẽ lùi về khoá mặc định của nó, nên các bước xoay khoá chỉ là quy ước mềm',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The intermittent, instance-dependent failure is the signature of this mistake and it is what makes it confusing: the token is genuine, the key is real, and whether it works depends on which pod answered. Publish, sign, wait, retire — four words in one order, and both ways of getting it wrong produce the same symptom of a valid token being rejected. Retiring early is the same outage arriving from the other end. Keep the two settings genuinely separate: a set of key ids that verify, and exactly one that signs. Falling back to a default key when the key id is unknown is not a safety net, it is the mistake — it turns "which key signed this" into "any key I have will do". Alert on unknown-key-id rejections; it is the one metric that tells you a rotation is going wrong while it is still recoverable.',
            'Cái kiểu hỏng chập chờn và phụ thuộc instance chính là chữ ký của sai lầm này, và đó là thứ làm nó rối: token là thật, khoá là thật, còn chuyện nó chạy hay không thì tuỳ pod nào vừa trả lời. CÔNG BỐ, KÝ, CHỜ, RÚT — bốn chữ theo một thứ tự, và cả hai kiểu làm sai đều cho ra cùng một triệu chứng là một token hợp lệ bị từ chối. Rút sớm chính là cùng cú sập ấy đi vào từ đầu bên kia. Hãy giữ hai cấu hình thật sự tách rời: một TẬP mã khoá dùng để kiểm, và đúng MỘT mã khoá dùng để ký. Lùi về một khoá mặc định khi gặp mã khoá lạ không phải là lưới an toàn, nó chính là sai lầm — nó biến "khoá nào đã ký cái này" thành "khoá nào tôi có cũng được". Hãy cảnh báo trên số lượt từ chối vì mã khoá lạ; đó là chỉ số duy nhất báo cho bạn biết một lượt xoay khoá đang hỏng khi nó còn cứu được.',
          ),
        }),

        mcq({
          prompt: B(
            'A per-IP login rate limiter uses an in-memory counter in each application instance, and the service runs six instances behind a load balancer with <code>trust proxy</code> unset. Name both defects.',
            'Một bộ giới hạn tần suất đăng nhập theo IP dùng bộ đếm trong bộ nhớ ở mỗi instance ứng dụng, và dịch vụ chạy sáu instance sau một bộ cân bằng tải với <code>trust proxy</code> chưa bật. Nêu cả hai khiếm khuyết.',
          ),
          options: [
            B(
              'Local counters reset on every deploy, and the load balancer already enforces its own login rate limit, so the two ceilings multiply unpredictably',
              'Bộ đếm cục bộ mất sạch ở mỗi lượt deploy, còn bộ cân bằng tải vốn đã tự giới hạn tần suất đăng nhập nên hai trần chặn nhân chồng lên nhau',
            ),
            B(
              'Six local counters multiply the limit by six and reset on deploy; without <code>trust proxy</code>, all clients share the load balancer\'s IP bucket',
              'Sáu bộ đếm cục bộ nhân giới hạn lên sáu lần và mất khi deploy; thiếu <code>trust proxy</code> khiến mọi client dùng chung rổ IP của bộ cân bằng tải',
            ),
            B(
              'In-memory counters are not atomic across concurrent requests, and <code>trust proxy</code> only controls HTTPS scheme detection rather than client IPs',
              'Bộ đếm trong bộ nhớ không nguyên tử trước các request đồng thời, còn <code>trust proxy</code> chỉ quyết định nhận diện HTTPS chứ không sửa IP của client',
            ),
            B(
              'Nothing is wrong with the store itself; the only defect is the axis, because a login limiter should count against the account rather than the IP',
              'Chỗ lưu trữ không có lỗi cấu trúc; khiếm khuyết duy nhất là trục đếm, vì bộ giới hạn đăng nhập phải đếm theo tài khoản chứ không theo IP',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Six independent counters mean a configured limit of ten is a real limit of sixty, and it silently resets whenever you deploy — the same lesson as the session store in Chapter 3, and the fix is the same: one shared store with an atomic increment. The second defect is the opposite failure: Express reports the proxy\'s address until <code>trust proxy</code> is configured, so every user shares one bucket and the limiter is effectively global, throttling real traffic while measuring nothing useful. Set it to the exact number of proxies you have — setting it to <code>true</code> lets a client forge <code>X-Forwarded-For</code> and pick their own bucket, which is a third way to get this wrong. The axis point is correct and important, and it is a separate decision from the store: count login failures against the account, keep a much looser per-IP ceiling as a backstop against raw flooding, and never let the two be the same number.',
            'Sáu bộ đếm độc lập nghĩa là một giới hạn cấu hình mười thật ra là sáu mươi, và nó âm thầm đặt lại mỗi lần bạn deploy — đúng bài học của kho lưu phiên ở chương 3, và cách sửa cũng vậy: MỘT kho dùng chung với lệnh tăng nguyên tử. Khiếm khuyết thứ hai là kiểu hỏng ngược lại: Express báo địa chỉ của proxy cho tới khi bật <code>trust proxy</code>, nên mọi người dùng chung một cái rổ và bộ giới hạn hoá ra là giới hạn toàn cục, bóp cổ lưu lượng thật mà chẳng đo được gì hữu ích. Hãy đặt nó bằng ĐÚNG số proxy bạn thật sự có — đặt thành <code>true</code> là cho phép client giả mạo <code>X-Forwarded-For</code> và tự chọn rổ của mình, tức là cách làm sai thứ ba. Ý về TRỤC đếm thì đúng và quan trọng, nhưng đó là một quyết định riêng, tách khỏi chuyện kho lưu: đếm số lần đăng nhập hỏng theo tài khoản, giữ một trần theo IP lỏng hơn nhiều làm lưới đỡ chống ngập thô, và đừng bao giờ để hai con số ấy bằng nhau.',
          ),
        }),

        mcq({
          prompt: B(
            'Which response does a login rate limiter owe a client, and which information must it withhold?' + code(
              'HTTP/1.1 429 Too Many Requests\n' +
              'Retry-After: 8\n' +
              '{"error":"Qua nhieu yeu cau. Hay thu lai sau."}',
            ),
            'Một bộ giới hạn tần suất ở màn đăng nhập nợ client phản hồi nào, và phải GIỮ LẠI thông tin nào?' + code(
              'HTTP/1.1 429 Too Many Requests\n' +
              'Retry-After: 8\n' +
              '{"error":"Qua nhieu yeu cau. Hay thu lai sau."}',
            ),
          ),
          options: [
            B(
              'Send <code>Retry-After</code> so well-behaved clients back off, while withholding <code>X-RateLimit-*</code> caps, remaining counts, and the counted axis',
              'Gửi <code>Retry-After</code> để client tử tế lùi lại, nhưng giấu trần <code>X-RateLimit-*</code>, số lượt còn lại và trục đang dùng để đếm',
            ),
            B(
              'Send full <code>X-RateLimit-Limit</code> and <code>X-RateLimit-Remaining</code> headers, because publishing the exact quota is what keeps clients from retrying blindly',
              'Gửi đầy đủ <code>X-RateLimit-Limit</code> và <code>X-RateLimit-Remaining</code>, vì công bố chính xác hạn mức mới là thứ giúp client không thử lại mù quáng',
            ),
            B(
              'Return only the bare 429 status code with no timing headers, since even a backoff hint lets an attacker schedule requests right below the threshold',
              'Chỉ trả mã 429 trần mà không kèm header thời gian nào, vì ngay cả gợi ý chờ cũng giúp kẻ tấn công căn lịch gửi request sát dưới ngưỡng',
            ),
            B(
              'Return HTTP 503 instead of 429, so automated clients treat the throttle as a brief server outage and apply their own built-in exponential backoff',
              'Trả mã HTTP 503 thay cho 429, để các client tự động coi đó là sự cố máy chủ ngắn hạn và tự áp dụng cơ chế lùi theo cấp số nhân sẵn có',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Without <code>Retry-After</code> a mobile app retries immediately and turns one rejection into a loop that looks exactly like an attack, so the header is worth sending even to a caller you do not trust — it changes behaviour and it makes your graphs readable. The headers you withhold are the ones that describe the policy: on a documented public API <code>X-RateLimit-*</code> is genuinely right, and on a login endpoint it hands an attacker the exact shape of the limit to tune against. A 503 misrepresents the situation and invites retry behaviour you do not control. Two more things belong in the same design: back off exponentially and reset on success, so a real user who mistyped once never reaches the second step; and rate-limit the expensive path separately, because a hundred concurrent password hashes saturate the CPU and take the service down without a single successful authentication.',
            'Thiếu <code>Retry-After</code> thì một ứng dụng di động thử lại ngay lập tức và biến một lượt từ chối thành một vòng lặp trông y hệt một cú tấn công, nên cái header ấy đáng gửi ngay cả cho một bên gọi mà bạn không tin — nó đổi hành vi và nó làm cho biểu đồ của bạn đọc được. Những header phải giữ lại là những cái MÔ TẢ chính sách: trên một API công khai có tài liệu thì <code>X-RateLimit-*</code> hoàn toàn đúng, còn trên một endpoint đăng nhập thì nó trao cho kẻ tấn công đúng hình dạng của cái ngưỡng để mà chỉnh cho khớp. Trả 503 là mô tả sai tình huống và mời gọi kiểu thử lại mà bạn không kiểm soát. Hai thứ nữa thuộc về cùng thiết kế này: lùi theo cấp số nhân và đặt lại khi thành công, để một người dùng thật lỡ gõ sai một lần không bao giờ chạm tới bậc thứ hai; và giới hạn RIÊNG cho đường tốn kém, vì một trăm phép băm mật khẩu đồng thời sẽ ngốn sạch CPU và làm sập dịch vụ mà không cần một lượt xác thực thành công nào.',
          ),
        }),

        mcq({
          prompt: B(
            'An audit table stores, per row, a hash of its own content combined with the previous row\'s hash. Editing a middle row breaks its hash check, and deleting it breaks the link to the next row. What does that buy, and what does it not?',
            'Một bảng kiểm toán lưu ở mỗi hàng chuỗi băm của nội dung hàng đó ghép với chuỗi băm hàng trước. Sửa một hàng giữa làm hỏng phép kiểm tại hàng đó, còn xoá nó làm đứt mắt xích tới hàng kế tiếp. Nó mua được gì, và KHÔNG mua được gì?',
          ),
          options: [
            B(
              'It stops an attacker with database access from altering or deleting past entries, giving the audit table the tamper-proof guarantee investigations need',
              'Nó ngăn kẻ đã có quyền cơ sở dữ liệu sửa hay xoá bản ghi cũ, đem lại tính chất chống can thiệp tuyệt đối mà các cuộc điều tra đòi hỏi',
            ),
            B(
              'It primarily guarantees strict event ordering across concurrent writers, while the cryptographic hashes are just a byproduct of sequential row numbering',
              'Nó chủ yếu bảo đảm thứ tự sự kiện nghiêm ngặt khi nhiều tiến trình cùng ghi, còn mấy chuỗi băm mật mã chỉ là hệ quả phụ của việc đánh số thứ tự',
            ),
            B(
              'It replaces database access control on the audit table, because any tampering gets detected later anyway, so full write privileges remain safe with a verifier job',
              'Nó thay thế được kiểm soát truy cập trên bảng kiểm toán, vì đằng nào can thiệp cũng bị phát hiện sau, nên ứng dụng giữ toàn quyền ghi vẫn an toàn nhờ việc kiểm chuỗi',
            ),
            B(
              'It makes edits or mid-chain deletions detectable when verified, not impossible — a DB writer can still truncate, wipe, or recompute an unanchored chain',
              'Nó giúp phát hiện sửa lẻ hay xoá giữa chuỗi khi có kiểm định kỳ, chứ không ngăn hẳn — kẻ có quyền ghi DB vẫn xoá đuôi, xoá bảng hay tính lại chuỗi chưa neo',
            ),
          ],
          correct: 3,
          explanation: EX(
            'A hash chain is tamper-<em>evident</em>, not tamper-proof, and only up to its trust boundary: casual edits or mid-chain deletions break verification from that row onward, but without an external anchor an attacker with full DB write access can truncate the latest rows, wipe the table, or rewrite a row and recompute every hash after it. And the evidence only exists if someone checks it, so a scheduled job must walk the chain and alert on the first mismatch — a chain nobody verifies proves nothing. Two controls make it hold up under pressure: anchor the latest head hash daily to a separate system with different credentials (catching both tail truncation and history rewrites), and grant the application <code>INSERT</code> and <code>SELECT</code> only, with no <code>UPDATE</code> or <code>DELETE</code>. Access control is not replaced by the chain; it is what makes the chain worth having.',
            'Một chuỗi băm là thứ làm cho can thiệp LỘ RA, không phải làm cho can thiệp bất khả, và chỉ trong ranh giới tin cậy của nó: sửa lẻ hay xoá hàng giữa làm hỏng phép kiểm từ điểm đó trở đi, nhưng nếu không có điểm neo bên ngoài thì kẻ có toàn quyền ghi DB vẫn có thể cắt đuôi các hàng mới nhất, xoá sạch bảng, hoặc sửa một hàng rồi tính lại toàn bộ chuỗi băm phía sau. Bằng chứng cũng chỉ tồn tại nếu có lịch kiểm định kỳ đi hết chuỗi và báo động ở chỗ lệch đầu tiên — một chuỗi không ai kiểm thì chẳng chứng minh điều gì. Có hai lớp làm nó vững trước kẻ có quyền DB: neo chuỗi băm đầu chuỗi mới nhất mỗi ngày sang một hệ thống riêng dùng bộ đăng nhập khác (bắt được cả việc cắt đuôi lẫn viết lại lịch sử), và chỉ cấp cho ứng dụng quyền <code>INSERT</code> với <code>SELECT</code>, không <code>UPDATE</code> và không <code>DELETE</code>. Kiểm soát truy cập không bị chuỗi băm thay thế; nó chính là thứ làm cho chuỗi băm đáng có.',
          ),
        }),

        mcq({
          prompt: B(
            'Granting a role commits successfully, and the audit insert that records it fails immediately afterwards. Why is that specific ordering the dangerous one, and what is the fix?',
            'Lệnh cấp một vai trò commit thành công, rồi ngay sau đó lệnh chèn bản ghi kiểm toán cho việc ấy thất bại. Vì sao đúng thứ tự ấy mới là thứ tự nguy hiểm, và sửa thế nào?',
          ),
          options: [
            B(
              'The mismatch hides a real privilege escalation; write the audit event inside the same transaction, or record it first as pending and settle it afterward',
              'Sự lệch ấy che giấu đúng một cú leo thang đặc quyền; hãy ghi sự kiện kiểm toán trong cùng giao dịch, hoặc ghi trước ở trạng thái treo rồi chốt lại sau',
            ),
            B(
              'The failed insert breaks the audit hash chain with a missing sequence link, causing every later verification run to fail across the whole log',
              'Lệnh chèn hỏng làm đứt chuỗi băm kiểm toán bằng một mắt xích thiếu, khiến mọi lần kiểm tra chuỗi về sau đều báo hỏng trên toàn bộ nhật ký',
            ),
            B(
              'The handler lacks a compensating rollback that revokes the grant when logging fails, and adding that catch-block cleanup eliminates the gap',
              'Handler thiếu bước quay lui bù đắp để thu hồi vai trò khi ghi log hỏng, và thêm đoạn dọn dẹp trong nhánh bắt lỗi sẽ xoá hẳn khoảng trống',
            ),
            B(
              'That ordering is actually the safer one: logging an event whose grant failed is much worse because it falsely accuses someone of an action',
              'Thứ tự đó thật ra an toàn hơn: ghi nhận một sự kiện khi lệnh cấp đã trượt mới tệ hơn nhiều vì nó buộc tội oan ai đó đã thao tác',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Both mismatches are bad and they are not symmetric. An audit event with no corresponding change is a puzzle somebody has to resolve; a change with no audit event is a hole, and it is a hole in exactly the direction an attacker wants — the grant happened, and nothing records who did it. One transaction makes the two atomic, so a failure rolls both back and the state is consistent either way; that is the fix, not an after-the-fact compensating rollback, which is itself another operation that can fail. When the log genuinely lives in another system, write it first marked pending and settle it after, so the worst case is the harmless direction. The chain is unaffected by a missing event — it links the rows that exist — which is a reminder that tamper evidence and completeness are two different properties, and only the transaction gives you the second.',
            'Cả hai kiểu lệch đều tệ, và chúng KHÔNG đối xứng. Một sự kiện kiểm toán không có thay đổi tương ứng là một câu đố ai đó phải gỡ; còn một thay đổi không có sự kiện kiểm toán là một LỖ HỔNG, và nó thủng đúng theo hướng mà kẻ tấn công mong muốn — việc cấp quyền đã xảy ra, và chẳng có gì ghi lại ai đã làm. Một giao dịch làm hai thứ trở nên nguyên tử, nên hỏng thì cả hai cùng quay lui và trạng thái nhất quán ở cả hai đường; ĐÓ mới là cách sửa, chứ không phải một phép quay lui bù đắp sau đó, thứ mà bản thân nó cũng là một thao tác có thể hỏng. Khi nhật ký thật sự nằm ở một hệ thống khác thì hãy ghi TRƯỚC ở trạng thái treo rồi chốt lại sau, để trường hợp xấu nhất rơi vào hướng vô hại. Chuỗi băm không bị ảnh hưởng bởi một sự kiện thiếu — nó nối các hàng ĐANG CÓ — và đó là lời nhắc rằng "lộ dấu can thiệp" và "đầy đủ" là hai tính chất khác nhau, mà chỉ giao dịch mới cho bạn cái thứ hai.',
          ),
        }),

        mcq({
          prompt: B(
            'A team turns on twenty authentication alerts. Three months later nobody reads the channel. Which pair of alerts should have been switched on first, and what makes an alert worth switching on at all?',
            'Một nhóm bật hai mươi cảnh báo về xác thực. Ba tháng sau chẳng ai đọc cái kênh ấy nữa. Cặp cảnh báo nào lẽ ra phải bật trước, và điều gì làm cho một cảnh báo đáng được bật?',
          ),
          options: [
            B(
              'Refresh-token reuse and the login failure ratio — each backed by a real baseline threshold, a named owner, and a linked runbook, or kept on a dashboard',
              'Tái dùng refresh token và tỉ lệ đăng nhập hỏng — mỗi cảnh báo phải có ngưỡng từ dữ liệu nền, người chịu trách nhiệm và runbook, không thì để lên dashboard',
            ),
            B(
              'Per-user failed logins and per-user password resets, because incident investigations start with one account and need an immediate alert per affected user',
              'Số lượt đăng nhập hỏng và đặt lại mật khẩu theo từng người, vì điều tra sự cố luôn bắt đầu từ một tài khoản nên cần báo động ngay cho từng người bị ảnh hưởng',
            ),
            B(
              'CPU and memory saturation on the auth service, because every attack from Chapter 10 shows up as infrastructure load before it looks like a security event',
              'Mức ngốn CPU và bộ nhớ trên dịch vụ xác thực, vì mọi cú tấn công ở chương 10 đều lộ thành tải hạ tầng trước khi hiện ra thành sự kiện an ninh',
            ),
            B(
              'All twenty alerts from day one, routing the noisy rules into a separate low-priority channel so nothing is lost and responders can review them later',
              'Bật cả hai mươi cảnh báo từ ngày đầu, đẩy các luật ồn sang một kênh ưu tiên thấp riêng để khỏi mất tín hiệu và đội trực xem lại khi rảnh',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The cost of a false positive is not the interruption, it is the next real alert being dismissed by reflex — so six alerts that fire correctly beat sixty that mostly do not, and twenty on day one is how a channel gets muted by month three. The two to start with cover the two attacks that will actually reach you: reuse detection is the closest thing to proof of a stolen token in the whole course and should be flat zero once the client is correct, and the failure ratio catches a stuffing run without moving with your traffic. Per-user alerting produces thousands of pages and finds nothing — one person failing five logins is a typo; aggregate first and let the per-user detail live in the audit log where an investigation can find it. Reuse detection is the deliberate exception, because a single occurrence is meaningful. And routing noise to a quieter channel does not fix a noisy alert, it just moves the place nobody looks. Every alert you turn on also needs a threshold grounded in a couple of weeks of your own baseline data, a named owner, and a linked runbook — otherwise it belongs on a dashboard.',
            'Cái giá của một báo động giả không phải là lần bị làm phiền, mà là lần báo động THẬT kế tiếp bị gạt đi theo phản xạ — nên sáu cảnh báo nổ đúng hơn hẳn sáu mươi cái phần lớn nổ sai, và bật hai mươi cái ngay ngày đầu chính là cách một cái kênh bị tắt tiếng vào tháng thứ ba. Hai cái nên bắt đầu phủ đúng hai cú tấn công sẽ thật sự tìm tới bạn: phát hiện tái dùng là thứ gần với BẰNG CHỨNG của một token bị cắp nhất trong cả khoá học và phải phẳng lì ở số không khi client đã đúng, còn tỉ lệ hỏng thì bắt được một đợt nhồi mà không trôi theo lưu lượng. Cảnh báo theo từng người dùng đẻ ra hàng nghìn lần gọi dậy và chẳng tìm ra gì — một người sai năm lần đăng nhập là gõ nhầm; hãy tổng hợp trước rồi để phần chi tiết theo từng người sống trong nhật ký kiểm toán, nơi một cuộc điều tra tìm thấy nó. Phát hiện tái dùng là ngoại lệ CÓ CHỦ ĐÍCH, vì chỉ một lần xảy ra đã có ý nghĩa. Còn đẩy tiếng ồn sang một kênh im hơn thì không sửa được một cảnh báo ồn, nó chỉ dời chỗ mà không ai nhìn tới. Mọi cảnh báo được bật cũng cần một ngưỡng rút từ khoảng hai tuần dữ liệu nền của chính bạn, một người chủ có tên và một runbook đi kèm — nếu không thì nó thuộc về bảng điều khiển.',
          ),
        }),

        // ── Chương 12 — Chẩn đoán ───────────────────────────────────────
        mcq({
          prompt: B(
            'Four reports arrive: everybody is locked out; one named person is locked out; everyone in one workspace is locked out; and a handful of people are logged out at random all day. Which mapping is right?',
            'Bốn báo cáo cùng tới: tất cả mọi người không vào được; đúng một người tên tuổi cụ thể không vào được; mọi người trong MỘT không gian làm việc không vào được; và lác đác vài người bị đăng xuất ngẫu nhiên suốt cả ngày. Ánh xạ nào đúng?',
          ),
          options: [
            B(
              'Everybody points to a browser update; one person to a mistyped password; a workspace to database lag; random to unstable user networks',
              'Tất cả trỏ vào bản cập nhật trình duyệt; một người vào mật khẩu gõ nhầm; một nhóm vào độ trễ cơ sở dữ liệu; ngẫu nhiên vào mạng người dùng chập chờn',
            ),
            B(
              'Everybody points to your last deploy; one person to their user row and audit log; a workspace to a shared attribute; random to a race or partial rollout',
              'Tất cả trỏ vào lần deploy gần nhất; một người vào hàng dữ liệu và log kiểm toán của họ; một nhóm vào thuộc tính dùng chung; ngẫu nhiên vào cuộc đua hay cuốn chiếu dở',
            ),
            B(
              'All four share one failure class, so population size tells you nothing and raw server logs are the only reliable starting point',
              'Cả bốn đều cùng một lớp nguyên nhân, nên quy mô người bị ảnh hưởng chẳng nói lên gì và log thô trên máy chủ là điểm bắt đầu duy nhất',
            ),
            B(
              'Everybody points to an expired certificate, while the other three all trace back to cookie attribute bugs from Chapter 3',
              'Tất cả trỏ vào một chứng chỉ đã hết hạn, còn ba báo cáo kia đều bắt nguồn từ lỗi thuộc tính cookie đã học ở chương 3',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The population affected is the cheapest question you can ask and it halves the search space immediately. Nothing but a change you made affects every user at the same moment — the last deploy, the last configuration edit, the last dependency bump, in that order, and a recent key rotation moves to the front of that list. One person is a row: locked, unverified, sessions revoked by a password change, an enrolled factor they do not have — four columns and one audit query answer it faster than any hypothesis. A group means finding the shared attribute rather than guessing at a cause: one tenant, one identity provider, one client version, one rate-limit bucket. And "random, a few people, all day" has exactly two shapes — a race that only appears under parallel requests, or a rolling deploy where instances disagree — and neither reproduces with a single sequential attempt. A certificate expiring is a real cause of the first shape, but it is one candidate rather than the mapping.',
            'Tập người bị ảnh hưởng là câu hỏi rẻ nhất bạn có thể đặt ra và nó cắt đôi không gian tìm kiếm ngay lập tức. Không gì ngoài một thay đổi do chính bạn làm mới tác động tới MỌI người cùng một khoảnh khắc — lượt deploy gần nhất, lần sửa cấu hình gần nhất, lần nâng gói gần nhất, theo đúng thứ tự đó, và nếu vừa có xoay khoá thì nó nhảy lên đầu danh sách. Một người là một HÀNG dữ liệu: bị khoá, chưa xác minh email, phiên bị thu hồi bởi một lần đổi mật khẩu, một yếu tố đã đăng ký mà họ không có — bốn cột và một câu truy vấn kiểm toán trả lời nhanh hơn mọi giả thuyết. Một nhóm nghĩa là đi TÌM thuộc tính dùng chung chứ không phải đoán nguyên nhân: một tenant, một nhà cung cấp danh tính, một phiên bản client, một cái rổ giới hạn tần suất. Còn "ngẫu nhiên, vài người, suốt ngày" thì có đúng hai hình dạng — một cuộc đua chỉ hiện ra dưới các request song song, hoặc một lượt cuốn chiếu mà các instance bất đồng với nhau — và cả hai đều không tái hiện được bằng một lần thử tuần tự. Chứng chỉ hết hạn đúng là một nguyên nhân có thật của hình dạng thứ nhất, nhưng nó là MỘT ứng viên chứ không phải cái ánh xạ.',
          ),
        }),

        mcq({
          prompt: B(
            'Sign-in works from <code>curl</code> and fails in the browser. The server logs show a clean 200 with a <code>Set-Cookie</code> header. Where is the bug, and why do the logs not show it?',
            'Đăng nhập chạy được bằng <code>curl</code> và hỏng trên trình duyệt. Log máy chủ hiện một mã 200 sạch sẽ kèm header <code>Set-Cookie</code>. Con lỗi nằm ở đâu, và vì sao log không cho thấy nó?',
          ),
          options: [
            B(
              'In CORS: the browser blocks reading the response, preventing the cookie from entering the jar, so adding the origin to the allow-list fixes login without touching cookie flags',
              'Ở CORS: trình duyệt chặn đọc phản hồi khiến cookie không vào được kho lưu, nên thêm origin vào danh sách cho phép là đăng nhập chạy lại mà không cần sửa cờ cookie',
            ),
            B(
              'In the credential check: <code>curl</code> sends form-encoded fields while the browser sends JSON, hitting a different parser path that fails silently',
              'Ở phép kiểm tín vật: <code>curl</code> gửi dữ liệu dạng form còn trình duyệt gửi JSON, đi vào một nhánh phân tích khác bị hỏng âm thầm',
            ),
            B(
              'In the cookie attributes: a flag clashed with browser policy (<code>Secure</code>, <code>SameSite</code>, or <code>Domain</code>), so the browser drops it and logs see an unauthenticated hit',
              'Ở thuộc tính cookie: cờ đụng chính sách trình duyệt (<code>Secure</code>, <code>SameSite</code>, <code>Domain</code>), nên trình duyệt bỏ qua và log chỉ thấy request chưa đăng nhập',
            ),
            B(
              'In the session store: <code>curl</code> and the browser hit different app instances behind the load balancer, and only the first instance holds the session',
              'Ở kho lưu phiên: <code>curl</code> và trình duyệt rơi vào hai instance khác nhau sau bộ cân bằng tải, và chỉ instance đầu tiên giữ phiên đó',
            ),
          ],
          correct: 2,
          explanation: EX(
            '<code>curl</code> is a browser with none of the policies, so "works there, fails here" locates the bug in a policy rather than in your credential handling — and none of it appears in server logs, because a request arriving without a cookie is indistinguishable from a request that never had one. Read the <code>Set-Cookie</code> header literally and check it against where the page is actually running (for example, <code>Secure</code> on an http origin, <code>SameSite=Strict</code> after a cross-site redirect, or a mismatched <code>Domain</code>). Reproduce the whole thing with a cookie jar (<code>-c</code> writes, <code>-b</code> sends) and look at the stored line: domain, host-only flag, path, secure flag, expiry. And run the control case — call the endpoint with no cookie at all, because if it answers 200 you have found something more interesting than the reported bug. Instance affinity is a real cause of a different shape (random logouts for a few users, all day) and it would not produce a consistent browser-only failure.',
            '<code>curl</code> là một trình duyệt không mang theo chính sách nào, nên "chạy ở đây, hỏng ở kia" định vị con lỗi vào một CHÍNH SÁCH chứ không phải vào phần xử lý tín vật của bạn — và chẳng có gì trong đó hiện ra ở log máy chủ, vì một request tới mà không mang cookie thì không phân biệt được với một request vốn chưa từng có cookie. Hãy đọc header <code>Set-Cookie</code> theo đúng từng chữ và đối chiếu với chỗ trang đang thật sự chạy (chẳng hạn <code>Secure</code> trên origin http, <code>SameSite=Strict</code> sau một cú chuyển hướng xuyên trang, hay <code>Domain</code> không khớp). Tái hiện trọn quy trình bằng một kho cookie (<code>-c</code> để ghi, <code>-b</code> để gửi) rồi nhìn vào dòng đã lưu: domain, cờ chỉ-thuộc-host, path, cờ secure, hạn dùng. Và chạy cả ca đối chứng — gọi endpoint đó mà KHÔNG kèm cookie nào, vì nếu nó trả 200 thì bạn vừa tìm ra một thứ thú vị hơn cái lỗi được báo. Chuyện dính instance là nguyên nhân có thật của một hình dạng khác (vài người bị đăng xuất ngẫu nhiên suốt ngày) và nó sẽ không tạo ra một kiểu hỏng nhất quán chỉ-trên-trình-duyệt.',
          ),
        }),

        mcq({
          prompt: B(
            'A report says sessions "stop working after about a day". Nobody deployed anything. What is the fastest way to turn that sentence into a diagnosis?',
            'Một báo cáo nói rằng các phiên "ngừng chạy sau khoảng một ngày". Chẳng ai deploy gì cả. Cách nhanh nhất để biến câu đó thành một chẩn đoán là gì?',
          ),
          options: [
            B(
              'Reproduce it by keeping a test session open for a full day in staging, because only direct observation can settle a timing report reliably',
              'Tái hiện bằng cách mở sẵn một phiên thử suốt trọn một ngày ở staging, vì chỉ quan sát trực tiếp mới đủ cơ sở kết luận một báo cáo về thời gian',
            ),
            B(
              'Search the audit log for logout events around that timestamp, because a scheduled cleanup job is the only thing that kills sessions without a deploy',
              'Tìm trong nhật ký kiểm toán các sự kiện đăng xuất quanh mốc giờ đó, vì tác vụ dọn dẹp theo lịch là thứ duy nhất cắt phiên mà không cần deploy',
            ),
            B(
              'Pin down the exact elapsed time and match it against every configured TTL — access token, cookie <code>Max-Age</code>, refresh token, or certificate',
              'Hỏi rõ khoảng thời gian chính xác rồi đối chiếu với mọi TTL đã cấu hình — access token, <code>Max-Age</code> của cookie, refresh token hay chứng chỉ',
            ),
            B(
              'Inspect server clock drift first, because failing after roughly a day is the classic symptom of NTP drift slowly crossing a token expiration window',
              'Kiểm độ trôi đồng hồ máy chủ trước tiên, vì hỏng sau khoảng một ngày là dấu hiệu kinh điển của NTP trôi dần qua cửa sổ hết hạn của một token',
            ),
          ],
          correct: 2,
          explanation: EX(
            'A consistent interval is the single most informative thing in an authentication report, because everything in this system that ends on its own ends on a configured number — and you wrote all of those numbers down. Matching the reported interval against the list (fifteen minutes is an access token, one or seven days is a cookie <code>Max-Age</code>, thirty days is a refresh token or remembered device, ninety days is a certificate) usually identifies the subsystem before you open an editor, and it converts a vague sentence into "the cookie outlives the token inside it", which is a specific bug with a specific fix. Waiting a day to reproduce is the slowest possible route to information you already have. The audit log is worth reading and it will not show a logout, because nothing logged the user out: the credential simply aged past a number. And server clock drift produces shape 6 — every MFA code from every user rejected at once — not a clean per-user interval. Ask two more things while you are there: when did it last work, and does it reproduce with <code>curl</code> right now.',
            'Một khoảng thời gian ĐỀU ĐẶN là thứ nhiều thông tin nhất trong một báo cáo về xác thực, vì mọi thứ trong hệ này tự kết thúc đều kết thúc theo một CON SỐ đã cấu hình — và chính bạn đã ghi hết những con số ấy ra. Đối chiếu khoảng thời gian được báo với danh sách đó (mười lăm phút là access token, một hay bảy ngày là <code>Max-Age</code> của cookie, ba mươi ngày là refresh token hay thiết bị được nhớ, chín mươi ngày là một chứng chỉ) thường chỉ ra đúng phân hệ trước cả khi bạn mở trình soạn thảo, và nó biến một câu nói mơ hồ thành "cái cookie sống lâu hơn cái token nằm trong nó", một con lỗi cụ thể với một cách sửa cụ thể. Chờ một ngày để tái hiện là con đường chậm nhất có thể để tới một thông tin bạn đã có sẵn. Nhật ký kiểm toán thì đáng đọc, và nó sẽ KHÔNG hiện ra một sự kiện đăng xuất nào, vì có ai đăng xuất người dùng đâu: cái tín vật đơn giản là già quá một con số. Còn đồng hồ máy chủ trôi thì tạo ra hình dạng số 6 — mọi mã MFA của mọi người bị từ chối cùng lúc — chứ không phải một khoảng thời gian gọn ghẽ theo từng người. Tiện thể hãy hỏi thêm hai điều: lần cuối nó còn chạy là khi nào, và ngay bây giờ nó có tái hiện bằng <code>curl</code> không.',
          ),
        }),

        mcq({
          prompt: B(
            'Measured on a live implementation with a one-step drift window: at <code>T mod 30 = 0</code> the server accepts a client that is −30s to +59s out; at <code>T mod 30 = 29</code> it accepts −59s to +30s. One user\'s codes are rejected every time, and nobody else is affected. What is the diagnosis?',
            'Đo trên một bản cài đặt thật với cửa sổ trôi một bước: ở <code>T mod 30 = 0</code> máy chủ chấp nhận một client lệch từ −30s tới +59s; ở <code>T mod 30 = 29</code> thì chấp nhận từ −59s tới +30s. Mã của MỘT người dùng bị từ chối lần nào cũng vậy, và không ai khác bị ảnh hưởng. Chẩn đoán là gì?',
          ),
          options: [
            B(
              'Their device clock is at least 60s off (outside the −59s to +59s outer envelope), so codes never land in the server\'s ±1-step window',
              'Đồng hồ thiết bị của họ lệch từ 60s trở lên (ngoài biên −59s tới +59s), nên mã không bao giờ rơi vào cửa sổ ±1 bước của máy chủ',
            ),
            B(
              'The server decodes TOTP secrets as hex while authenticator apps read them as base32, so codes never match for this account until they re-enroll',
              'Máy chủ giải mã bí mật TOTP theo dạng hex trong khi ứng dụng xác thực đọc theo base32, nên mã không khớp với tài khoản này cho tới khi đăng ký lại',
            ),
            B(
              'The server is configured to verify with SHA-256 while standard authenticator apps default to SHA-1, causing every six-digit code to diverge',
              'Máy chủ cấu hình xác minh bằng SHA-256 trong khi các ứng dụng xác thực chuẩn mặc định dùng SHA-1, làm mọi mã sáu chữ số đều lệch hẳn',
            ),
            B(
              'The replay guard is rejecting them, because once a TOTP code succeeds it locks out later codes from that account',
              'Chốt chặn phát lại đang từ chối họ, vì một khi mã TOTP đã thành công thì nó khoá luôn các mã về sau của tài khoản đó',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The population is the diagnosis. An encoding mismatch or a hash-algorithm mismatch fails for <em>everyone</em>, from the very first enrollment — so if anybody has ever completed enrollment successfully, it is neither, and the fastest confirmation is to check your implementation against the RFC 6238 test vectors. A server clock that drifted fails for everyone <em>suddenly</em>. One user failing every time points to their device clock, and the fix is to have them enable automatic time — while you log the observed step offset so support can read the drift instead of guessing. Notice the two boundaries of a ±1-step (30s) window: the intersection guaranteed to work at every <code>T mod 30</code> is <b>−30s to +30s</b>; drift between 31s and 59s fails <em>intermittently</em> depending on where <code>T</code> sits in the 30-second step (for instance, a 45s offset still succeeds half the time); and rejecting <em>every</em> time means their clock is off by at least 60s (outside the −59s to +59s outer envelope). The replay guard produces a different, specific symptom — a code that works once and then fails for that same step, usually because the client submitted the form twice.',
            'Tập người bị ảnh hưởng chính là chẩn đoán. Lệch cách mã hoá hay lệch thuật toán băm thì hỏng với TẤT CẢ mọi người, ngay từ lượt đăng ký đầu tiên — nên nếu đã từng có ai đăng ký thành công thì không phải hai cái đó, và cách xác nhận nhanh nhất là đối chiếu bản cài đặt của bạn với các vector kiểm thử của RFC 6238. Một đồng hồ máy chủ bị trôi thì hỏng với tất cả mọi người và hỏng ĐỘT NGỘT. Một người hỏng lần nào cũng vậy trỏ thẳng vào đồng hồ THIẾT BỊ của họ, và cách sửa là bảo họ bật đồng bộ giờ tự động — còn bạn thì ghi lại độ lệch bước quan sát được để bộ phận hỗ trợ đọc ra con số thay vì ngồi đoán. Để ý hai ranh giới của cửa sổ ±1 bước (mỗi bước 30s): phần giao bảo đảm luôn chạy ở mọi <code>T mod 30</code> là <b>−30s tới +30s</b>; lệch từ 31s tới 59s sẽ hỏng <em>chập chờn</em> tuỳ vị trí của <code>T</code> trong bước 30 giây (chẳng hạn lệch 45s vẫn khớp ở nửa số giây); còn bị từ chối <em>lần nào cũng vậy</em> nghĩa là đồng hồ lệch từ 60s trở lên (ngoài biên −59s tới +59s). Chốt chặn phát lại tạo ra một triệu chứng khác và rất đặc trưng — một mã chạy được một lần rồi hỏng ở đúng bước đó, thường vì client gửi biểu mẫu hai lần.',
          ),
        }),

        mcq({
          prompt: B(
            'During an incident you need to know what is inside a production access token. Which approach is correct?' + code(
              'node -e "console.log(Buffer.from(process.env.TOKEN.split(\'.\')[1], \'base64url\').toString())"\n' +
              'node -e "console.log(new Date(1756000900 * 1000).toISOString())"',
            ),
            'Trong lúc xử lý sự cố bạn cần biết bên trong một access token của production có gì. Cách làm nào đúng?' + code(
              'node -e "console.log(Buffer.from(process.env.TOKEN.split(\'.\')[1], \'base64url\').toString())"\n' +
              'node -e "console.log(new Date(1756000900 * 1000).toISOString())"',
            ),
          ),
          options: [
            B(
              'Paste the token into a trusted online JWT decoder site, which parses the claims faster and lets you inspect the signature status immediately',
              'Dán token vào một trang giải mã JWT trực tuyến quen thuộc, vừa phân tích các claim nhanh hơn vừa xem được ngay trạng thái chữ ký',
            ),
            B(
              'Decode it locally and convert <code>exp</code> to an ISO timestamp, keeping in mind that decoding reads claims without verifying validity',
              'Giải mã tại chỗ rồi đổi <code>exp</code> sang chuỗi ISO, và nhớ rằng giải mã chỉ đọc phần tự xưng chứ chưa xác minh tính hợp lệ',
            ),
            B(
              'Pull it straight from the application logs, which is why request middleware should log the full <code>Authorization</code> header on auth routes',
              'Đọc thẳng từ log ứng dụng, vì thế middleware ghi request nên lưu lại đầy đủ header <code>Authorization</code> trên các route xác thực',
            ),
            B(
              'Copy the production signing key into a local verification script first, because an unverified JWT payload cannot be trusted during triage',
              'Chép khoá ký production vào một script xác minh cục bộ trước, vì payload chưa qua kiểm chữ ký thì không dùng được khi chẩn đoán sự cố',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Two shell commands do the job locally, and this matters because pasting a live token into a decoder site is the single most common way a working session credential leaves an organisation during an incident — the site is convenient and it receives the credential. Converting <code>exp</code> is not pedantry: comparing Unix timestamps by eye is how people conclude a token is valid when it expired a year ago, and printing both times as ISO strings makes the answer something nobody can disagree with. Keep the distinction clear — this reads the claims; whether the signature is good needs the key and the full set of checks. Logging the <code>Authorization</code> header is the failure this whole chapter warns about, and pulling a production signing key onto a laptop to satisfy curiosity creates a second incident: the header, the <code>kid</code> and the claims are almost always enough.',
            'Hai lệnh shell làm xong việc ngay tại chỗ, và điều này quan trọng vì dán một token còn sống vào một trang giải mã là cách phổ biến nhất để một tín vật phiên đang hoạt động rời khỏi tổ chức trong lúc xử lý sự cố — trang đó tiện lợi, và nó NHẬN được cái tín vật ấy. Đổi <code>exp</code> ra chuỗi ISO không phải là chuyện câu nệ: so mấy con dấu thời gian Unix bằng mắt chính là cách người ta kết luận một token còn hạn trong khi nó đã hết hạn từ năm ngoái, còn in cả hai mốc ra dạng ISO thì biến câu trả lời thành thứ không ai cãi được. Hãy giữ rõ sự phân biệt — việc này ĐỌC các claim; còn chữ ký có tốt không thì cần cái khoá và cả bộ phép kiểm. Ghi log header <code>Authorization</code> chính là cái hỏng mà cả chương này cảnh báo, còn kéo một khoá ký production về máy cá nhân chỉ để thoả trí tò mò là tạo ra một sự cố thứ hai: header, trường <code>kid</code> và các claim gần như luôn là đủ.',
          ),
        }),

        mcq({
          prompt: B(
            'Five red-flag greps run against this repository today return <b>0</b> uses of a decode helper, <b>7</b> unpinned <code>jwt.verify</code> calls, <b>4</b> mass-assignment sites, <b>2</b> Host-header URLs and <b>7</b> secrets with a fallback default. How should that be written up?',
            'Năm lệnh grep tìm dấu hiệu đỏ chạy trên kho mã này hôm nay trả về <b>0</b> chỗ dùng hàm decode, <b>7</b> lời gọi <code>jwt.verify</code> không ghim thuật toán, <b>4</b> chỗ gán hàng loạt, <b>2</b> chỗ dựng URL từ header Host, và <b>7</b> bí mật có giá trị mặc định dự phòng. Nên viết kết quả đó ra sao?',
          ),
          options: [
            B(
              'As twenty findings, since each hit is an instance of a documented vulnerability class from this course and grouping them would hide how much of the codebase is affected',
              'Thành hai mươi phát hiện, vì mỗi lượt khớp là một thể hiện của một lớp lỗ hổng đã có tài liệu trong khoá học này, và gộp chúng lại sẽ che mất mức độ lan rộng trong kho mã',
            ),
            B(
              'Not at all until each hit is confirmed exploitable, since an unconfirmed count is noise that damages the review\'s credibility and invites the team to argue about the tooling',
              'Chưa viết gì cho tới khi từng lượt khớp được chứng minh khai thác được, vì con số chưa xác nhận là nhiễu, làm hỏng uy tín bản rà soát và dễ gây tranh cãi công cụ',
            ),
            B(
              'As one finding, because the five patterns are symptoms of the same root cause — nobody wrote the rules down — and should be reported together as a single process finding',
              'Thành MỘT phát hiện, vì năm khuôn mẫu ấy đều là triệu chứng của cùng một nguyên nhân gốc — chẳng ai ghi các luật ra giấy — và nên báo cáo chung thành một phát hiện về quy trình',
            ),
            B(
              'As five raw counts paired with separate human conclusions: grep only flags candidates to triage, some hits may be benign, and the zero is worth recording too',
              'Thành năm con số đo kèm năm kết luận rà soát riêng: grep chỉ lọc ứng viên cần phân loại, có lượt khớp vô hại, và con số không cũng đáng ghi nhận',
            ),
          ],
          correct: 3,
          explanation: EX(
            'A grep tells you where to spend the next four hours; it does not tell you what is wrong. Reporting the raw hits as findings produces a document that reads as if everything is broken and gets dismissed; suppressing them until each is proven exploitable produces nothing at all and takes a week. Report what you measured and what you concluded, separately, so a reader can check both. For instance, several of the fallback hits may just be one key read through a chain of variable names, which is deliberate, while unpinned <code>jwt.verify</code> calls should be triaged against the library, version, and key type (modern versions like <code>jsonwebtoken</code> v9 block <code>alg: "none"</code> and RSA/HMAC confusion, yet explicitly pinning <code>algorithms</code> remains a worthwhile hardening fix). The zero matters as much as the sevens — "no decode helper anywhere in the request path" is a real property of this codebase and worth recording, because a review that lists only problems is not a description of the system. Then order the work: things that are exploitable now and cheap to fix go first; structural gaps go on a quarterly list; and deliberate decisions get written down so nobody re-litigates them in six months.',
            'Một lệnh grep cho bạn biết nên tiêu bốn giờ tới ở đâu; nó không cho biết cái gì đang sai. Báo cáo các lượt khớp thô như những phát hiện sẽ cho ra một tài liệu đọc như thể mọi thứ đều hỏng, và rồi bị gạt đi; còn giấu chúng lại cho tới khi từng cái được chứng minh là khai thác được thì chẳng cho ra gì và tốn một tuần. Hãy báo cáo thứ bạn ĐO được và thứ bạn KẾT LUẬN, tách bạch, để người đọc kiểm được cả hai. Chẳng hạn, vài lượt khớp ở nhóm dự phòng có thể chỉ là một cái khoá đọc qua chuỗi tên biến có chủ đích, còn các lời gọi <code>jwt.verify</code> không ghim thuật toán cần được phân loại theo thư viện, phiên bản và loại khoá (các bản mới như <code>jsonwebtoken</code> v9 đã chặn <code>alg: "none"</code> và lỗi nhầm RSA/HMAC, nhưng ghim tường minh <code>algorithms</code> vẫn là bước gia cố nên làm). Con số không quan trọng ngang mấy con số bảy — "không có chỗ nào dùng hàm decode trên đường đi của request" là một tính chất có thật của kho mã này và đáng ghi lại, vì một bản rà soát chỉ liệt kê vấn đề thì không phải là một mô tả về hệ thống. Rồi hãy sắp thứ tự công việc: những thứ khai thác được ngay và sửa rẻ đi trước; những khoảng trống về cấu trúc vào danh sách của quý; còn các quyết định CÓ CHỦ ĐÍCH thì ghi ra giấy để sáu tháng nữa không ai đem ra cãi lại.',
          ),
        }),

        // ── 2 câu lập trình ─────────────────────────────────────────────
        codeQ({
          points: 5,
          prompt: B(
            "<p><b>Q31 — Two bugs that need no broken cryptography (chapters 9 and 10).</b> The starter block gives you a tiny database whose only write is <code>db.updateMany(table, where, data)</code> — the condition lives <b>inside</b> the write and it returns the number of rows it changed — plus a deliberately slow password hash, one user row, one unused recovery code, and the list <code>EDITABLE</code>. Write four functions.</p><ul><li><code>pickEditable(body)</code> — return an object containing only the keys named in <code>EDITABLE</code> that are actually present. Anything that is not a plain object yields <code>{}</code>.</li><li><code>rejectedFields(body)</code> — the keys that were sent and refused, sorted. This is what turns silent stripping into something a reviewer and a client can both see.</li><li><code>updateProfile(userId, body)</code> — apply only the editable fields and return <code>{ ok, changed, refused }</code>, with <code>changed</code> sorted. When nothing editable was sent, return <code>{ ok: false, reason: \"nothing to update\", refused }</code> and write nothing. <code>role</code>, <code>tenantId</code>, <code>passwordHash</code> and <code>emailVerifiedAt</code> must be unreachable through this path — an allow-list, never a deny-list.</li><li><code>redeemRecoveryCode(userId, hash, newPassword)</code> — consume the code with a <b>conditional write</b>: the condition <code>{ userId, hash, used: false }</code> goes inside <code>updateMany</code>, and only the caller that sees a count of one proceeds to hash the new password and store it. Everybody else returns <code>{ ok: false, reason: \"invalid or used\" }</code> — the same answer for a spent code, a code that never existed and the right code presented by the wrong user.</li></ul><p>The harness fires five requests at the same recovery code with <code>Promise.all</code>. That race is the question: a version that reads the row, awaits the hash and then marks the code used passes a sequential test and lets all five through here.</p>",
            "<p><b>Câu 31 — Hai con lỗi chẳng cần phá vỡ mật mã nào (chương 9 và 10).</b> Khối đề cho sẵn một cơ sở dữ liệu tí hon mà lệnh ghi DUY NHẤT là <code>db.updateMany(bảng, where, data)</code> — điều kiện nằm <b>bên trong</b> lệnh ghi và nó trả về số hàng đã đổi — cộng thêm một phép băm mật khẩu cố ý làm chậm, một hàng người dùng, một mã khôi phục chưa dùng, và danh sách <code>EDITABLE</code>. Hãy viết bốn hàm.</p><ul><li><code>pickEditable(body)</code> — trả về một object chỉ chứa những khoá có tên trong <code>EDITABLE</code> và thật sự có mặt. Thứ gì không phải object thường thì cho ra <code>{}</code>.</li><li><code>rejectedFields(body)</code> — những khoá được gửi lên và bị từ chối, sắp xếp tăng dần. Đây là thứ biến việc lặng lẽ vứt bỏ thành thứ mà cả người review lẫn client đều nhìn thấy.</li><li><code>updateProfile(userId, body)</code> — chỉ áp các trường sửa được rồi trả về <code>{ ok, changed, refused }</code>, với <code>changed</code> đã sắp xếp. Khi không có trường sửa được nào được gửi thì trả <code>{ ok: false, reason: \"nothing to update\", refused }</code> và KHÔNG ghi gì. <code>role</code>, <code>tenantId</code>, <code>passwordHash</code> và <code>emailVerifiedAt</code> phải không với tới được qua đường này — danh sách CHO PHÉP, không bao giờ là danh sách CẤM.</li><li><code>redeemRecoveryCode(userId, hash, newPassword)</code> — tiêu thụ mã bằng một <b>lệnh ghi có điều kiện</b>: điều kiện <code>{ userId, hash, used: false }</code> nằm bên trong <code>updateMany</code>, và chỉ bên gọi nào thấy số hàng bằng một mới đi tiếp để băm mật khẩu mới rồi cất nó. Mọi bên còn lại trả <code>{ ok: false, reason: \"invalid or used\" }</code> — cùng một câu trả lời cho một mã đã tiêu, một mã chưa từng tồn tại, và đúng mã ấy nhưng do sai người trình ra.</li></ul><p>Khung chạy bắn năm request vào cùng một mã khôi phục bằng <code>Promise.all</code>. Chính cuộc đua đó là nội dung câu hỏi: một bản đọc hàng dữ liệu, chờ băm xong rồi mới đóng dấu là đã dùng sẽ QUA một bài kiểm tuần tự và cho lọt cả năm ở đây.</p>",
          ),
          language: 'javascript',
          starterCode: "// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n'use strict';\nconst crypto = require('node:crypto');\n\n// Một \"cơ sở dữ liệu\" nhỏ. `updateMany` là thứ DUY NHẤT ghi được, và nó\n// nguyên tử: điều kiện nằm TRONG lệnh ghi, và nó trả về số hàng đã đổi.\nconst TABLES = { users: new Map(), recoveryCodes: new Map() };\n\nconst sleep = (ms) => new Promise((r) => setTimeout(r, ms));\n\nconst db = {\n  async findFirst(table, where) {\n    await sleep(1);                                   // một lượt đi mạng\n    for (const row of TABLES[table].values()) {\n      if (Object.entries(where).every(([k, v]) => row[k] === v)) return { ...row };\n    }\n    return null;\n  },\n  async updateMany(table, where, data) {\n    // KHÔNG await trước khi ghi: cả hàm này là một thao tác nguyên tử.\n    let count = 0;\n    for (const row of TABLES[table].values()) {\n      if (Object.entries(where).every(([k, v]) => row[k] === v)) {\n        Object.assign(row, data);\n        count++;\n      }\n    }\n    return { count };\n  },\n};\n\n// Một phép băm mật khẩu CHẬM, đúng như Argon2id trên máy thật. Nó là lý do\n// khoảng cách giữa \"đọc\" và \"ghi\" đủ rộng để năm request cùng lọt qua.\nconst slowHash = async (pw) => { await sleep(20); return 'h$' + crypto.createHash('sha256').update(pw).digest('hex').slice(0, 16); };\n\nTABLES.users.set('u_1', {\n  id: 'u_1', email: 'an@vidu.com', name: 'An', avatar: null,\n  role: 'MEMBER', tenantId: 't_acme', emailVerifiedAt: 1, passwordHash: 'h$cu',\n});\nTABLES.recoveryCodes.set('rc_1', { id: 'rc_1', userId: 'u_1', hash: 'BAM_CUA_MA_KHOI_PHUC', used: false });\n\nconst EDITABLE = ['name', 'avatar'];\n\n// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n\nfunction pickEditable(body) {\n  // TODO\n}\n\nfunction rejectedFields(body) {\n  // TODO\n}\n\nasync function updateProfile(userId, body) {\n  // TODO\n}\n\nasync function redeemRecoveryCode(userId, hash, newPassword) {\n  // TODO\n}\n\n// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\nconst P = (label, v) => console.log(String(label).padEnd(46) + v);\nconst user = () => TABLES.users.get('u_1');\n\nasync function main() {\n  console.log('== the profile update ==');\n  P('plain rename', JSON.stringify(await updateProfile('u_1', { name: 'An Nguyen' })));\n  P('name is now', user().name);\n  P('privilege escalation attempt',\n    JSON.stringify(await updateProfile('u_1', { name: 'An', role: 'ADMIN', tenantId: 't_globex' })));\n  P('role is still', user().role);\n  P('tenant is still', user().tenantId);\n  P('only forbidden fields', JSON.stringify(await updateProfile('u_1', { passwordHash: 'h$cua-toi', emailVerifiedAt: 1 })));\n  P('passwordHash is still', user().passwordHash);\n  P('a hostile shape', JSON.stringify(await updateProfile('u_1', null)));\n  P('an array', JSON.stringify(await updateProfile('u_1', ['name'])));\n\n  console.log('== one recovery code, five requests at once ==');\n  const results = await Promise.all(\n    [1, 2, 3, 4, 5].map((i) => redeemRecoveryCode('u_1', 'BAM_CUA_MA_KHOI_PHUC', 'mat-khau-moi-' + i)),\n  );\n  P('succeeded', results.filter((r) => r.ok).length);\n  P('refused', results.filter((r) => !r.ok).length);\n  P('every refusal says the same thing',\n    new Set(results.filter((r) => !r.ok).map((r) => r.reason)).size === 1);\n  P('the code is spent', TABLES.recoveryCodes.get('rc_1').used);\n  P('password changed exactly once', user().passwordHash.startsWith('h$'));\n\n  console.log('== and again, sequentially ==');\n  P('same code, sixth attempt',\n    JSON.stringify(await redeemRecoveryCode('u_1', 'BAM_CUA_MA_KHOI_PHUC', 'x')));\n  P('a code that never existed',\n    JSON.stringify(await redeemRecoveryCode('u_1', 'BAM_KHONG_CO_THAT', 'x')));\n  P('the right code, the wrong user',\n    JSON.stringify(await redeemRecoveryCode('u_2', 'BAM_CUA_MA_KHOI_PHUC', 'x')));\n}\nmain();\n",
          expectedOutput: "== the profile update ==\nplain rename                                  {\"ok\":true,\"changed\":[\"name\"],\"refused\":[]}\nname is now                                   An Nguyen\nprivilege escalation attempt                  {\"ok\":true,\"changed\":[\"name\"],\"refused\":[\"role\",\"tenantId\"]}\nrole is still                                 MEMBER\ntenant is still                               t_acme\nonly forbidden fields                         {\"ok\":false,\"reason\":\"nothing to update\",\"refused\":[\"emailVerifiedAt\",\"passwordHash\"]}\npasswordHash is still                         h$cu\na hostile shape                               {\"ok\":false,\"reason\":\"nothing to update\",\"refused\":[]}\nan array                                      {\"ok\":false,\"reason\":\"nothing to update\",\"refused\":[]}\n== one recovery code, five requests at once ==\nsucceeded                                     1\nrefused                                       4\nevery refusal says the same thing             true\nthe code is spent                             true\npassword changed exactly once                 true\n== and again, sequentially ==\nsame code, sixth attempt                      {\"ok\":false,\"reason\":\"invalid or used\"}\na code that never existed                     {\"ok\":false,\"reason\":\"invalid or used\"}\nthe right code, the wrong user                {\"ok\":false,\"reason\":\"invalid or used\"}",
          sampleSolution: "function pickEditable(body) {\n  const out = {};\n  if (body === null || typeof body !== 'object' || Array.isArray(body)) return out;\n  for (const field of EDITABLE) {\n    if (Object.prototype.hasOwnProperty.call(body, field)) out[field] = body[field];\n  }\n  return out;\n}\n\nfunction rejectedFields(body) {\n  if (body === null || typeof body !== 'object' || Array.isArray(body)) return [];\n  return Object.keys(body).filter((k) => !EDITABLE.includes(k)).sort();\n}\n\nasync function updateProfile(userId, body) {\n  const data = pickEditable(body);\n  const refused = rejectedFields(body);\n  if (Object.keys(data).length === 0) return { ok: false, reason: 'nothing to update', refused };\n  const { count } = await db.updateMany('users', { id: userId }, data);\n  return { ok: count === 1, changed: Object.keys(data).sort(), refused };\n}\n\nasync function redeemRecoveryCode(userId, hash, newPassword) {\n  // Điều kiện nằm TRONG lệnh ghi: đúng MỘT request nhận được count === 1.\n  const { count } = await db.updateMany(\n    'recoveryCodes',\n    { userId, hash, used: false },\n    { used: true },\n  );\n  if (count === 0) return { ok: false, reason: 'invalid or used' };\n\n  const passwordHash = await slowHash(newPassword);\n  await db.updateMany('users', { id: userId }, { passwordHash });\n  return { ok: true };\n}\n",
        }),

        codeQ({
          points: 5,
          prompt: B(
            "<p><b>Q32 — Rotating a signing key without logging everyone out (chapters 11 and 4).</b> The starter block gives you three clearly fake secrets under the ids <code>k1</code>, <code>k2</code> and <code>k3</code>, a clock in seconds, two lifetimes — a 15-minute access token and a 24-hour email link — and the two settings that make rotation possible: a <code>keyring</code> of ids that verify, and one <code>signingKid</code> that signs. Write five functions.</p><ul><li><code>signToken(payload, ttl)</code> — header <code>{ alg: \"HS256\", typ: \"JWT\", kid }</code> with the <b>current</b> signing id, payload plus <code>iat</code> and <code>exp</code>, signed with HMAC-SHA256 over <code>header.payload</code>.</li><li><code>verifyToken(token)</code> — return <code>\"ACCEPT kid=&lt;kid&gt;\"</code> or <code>\"REJECT &lt;reason&gt;\"</code> with one of <code>malformed</code>, <code>alg not allowed</code>, <code>unknown kid</code>, <code>bad signature</code>, <code>no exp</code>, <code>expired</code>. Pin the algorithm, look the <code>kid</code> up in the keyring by exact match and <b>never fall back to a default key</b>, and compare signatures with <code>crypto.timingSafeEqual</code> after settling the length.</li><li><code>publish(kid)</code> — add an id to the keyring. Refuse <code>no such key</code> for an id with no material and <code>already published</code> for one already there.</li><li><code>activate(kid)</code> — make it the signing id, and refuse with <code>not published</code> if it is not already in the keyring. That refusal is the whole point: signing with a key the verifiers do not have is an instant outage.</li><li><code>retire(kid)</code> — remove it, refusing <code>still signing with it</code> for the active id and <code>not published</code> for one that is absent.</li></ul><p>Keep the fixtures and the harness exactly as they are. Read the last two blocks of the output carefully: they retire the old key one hour after the flip, which is generous for a fifteen-minute access token and not nearly enough for the twenty-four-hour link the same key also signed.</p>",
            "<p><b>Câu 32 — Xoay một khoá ký mà không đá tất cả mọi người ra ngoài (chương 11 và 4).</b> Khối đề cho sẵn ba bí mật ghi rõ là GIẢ dưới các mã <code>k1</code>, <code>k2</code>, <code>k3</code>, một đồng hồ tính bằng giây, hai vòng đời — access token 15 phút và đường dẫn email 24 giờ — cùng hai cấu hình làm cho việc xoay khoá khả thi: một <code>keyring</code> gồm các mã khoá dùng để KIỂM, và một <code>signingKid</code> dùng để KÝ. Hãy viết năm hàm.</p><ul><li><code>signToken(payload, ttl)</code> — header <code>{ alg: \"HS256\", typ: \"JWT\", kid }</code> với mã khoá ký HIỆN TẠI, payload kèm <code>iat</code> và <code>exp</code>, ký bằng HMAC-SHA256 trên <code>header.payload</code>.</li><li><code>verifyToken(token)</code> — trả <code>\"ACCEPT kid=&lt;kid&gt;\"</code> hoặc <code>\"REJECT &lt;lý do&gt;\"</code> với một trong các lý do <code>malformed</code>, <code>alg not allowed</code>, <code>unknown kid</code>, <code>bad signature</code>, <code>no exp</code>, <code>expired</code>. Hãy ghim thuật toán, tra <code>kid</code> trong keyring theo khớp CHÍNH XÁC và <b>tuyệt đối không lùi về một khoá mặc định</b>, rồi so chữ ký bằng <code>crypto.timingSafeEqual</code> sau khi đã giải quyết chuyện độ dài.</li><li><code>publish(kid)</code> — thêm một mã khoá vào keyring. Từ chối với <code>no such key</code> nếu mã đó không có vật liệu khoá, và <code>already published</code> nếu nó đã nằm sẵn trong đó.</li><li><code>activate(kid)</code> — đặt nó làm mã khoá ký, và TỪ CHỐI với <code>not published</code> nếu nó chưa nằm trong keyring. Chính lời từ chối đó mới là điểm mấu chốt: ký bằng một khoá mà các bên kiểm chưa có là một cú sập tức thì.</li><li><code>retire(kid)</code> — gỡ nó ra, từ chối với <code>still signing with it</code> nếu đó là mã đang ký và <code>not published</code> nếu nó vốn không có mặt.</li></ul><p>Giữ nguyên phần dữ liệu cho sẵn và phần khung chạy. Hãy đọc kỹ hai khối cuối của kết quả: chúng rút khoá cũ đúng MỘT GIỜ sau lượt đổi, rộng rãi với một access token mười lăm phút và không đủ chút nào với cái đường dẫn hai mươi tư giờ mà cùng cái khoá ấy cũng đã ký.</p>",
          ),
          language: 'javascript',
          starterCode: "// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n'use strict';\nconst crypto = require('node:crypto');\n\n// Ba bí mật GIẢ, chỉ tồn tại trong bài thi. Trên production chúng là 32 byte\n// từ CSPRNG, nằm trong kho bí mật, và không bao giờ nằm trong mã nguồn.\nconst MATERIAL = {\n  k1: 'BI-MAT-GIA-k1-cua-de-thi',\n  k2: 'BI-MAT-GIA-k2-cua-de-thi',\n  k3: 'BI-MAT-GIA-k3-cua-de-thi',\n};\n\nlet NOW = 1_800_000_000;              // đồng hồ giả, tính bằng GIÂY\nconst ACCESS_TTL = 900;               // access token: 15 phút\nconst LINK_TTL = 86_400;              // đường dẫn xác minh email: 24 giờ\n\n// Hai cấu hình TÁCH RỜI: một chùm khoá để KIỂM, một mã khoá để KÝ.\nconst state = { keyring: new Set(['k1']), signingKid: 'k1' };\n\nconst b64url = (obj) => Buffer.from(JSON.stringify(obj), 'utf8').toString('base64url');\n\n// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n\nfunction signToken(payload, ttl) {\n  // TODO\n}\n\nfunction verifyToken(token) {\n  // TODO\n}\n\nfunction publish(kid) {\n  // TODO\n}\n\nfunction activate(kid) {\n  // TODO\n}\n\nfunction retire(kid) {\n  // TODO\n}\n\n// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\nconst P = (label, v) => console.log(String(label).padEnd(40) + v);\nconst ring = () => '{ ' + [...state.keyring].join(', ' ) + ' }';\n\nconst oldAccess = signToken({ sub: 'u_1' }, ACCESS_TTL);\nconst oldLink = signToken({ sub: 'u_1', use: 'verify-email' }, LINK_TTL);\n\nconsole.log('== phase 0 · before the rotation ==');\nP('keyring / signing', ring() + '  signing=' + state.signingKid);\nP('a token minted now', verifyToken(signToken({ sub: 'u_1' }, ACCESS_TTL)));\nP('the access token from before', verifyToken(oldAccess));\n\nconsole.log('== the two mistakes, refused ==');\nP('activate k2 before publishing it', JSON.stringify(activate('k2')));\nP('signing kid is still', state.signingKid);\nP('retire the key we sign with', JSON.stringify(retire('k1')));\nP('publish a key that does not exist', JSON.stringify(publish('k9')));\n\nconsole.log('== phase 1 · publish k2, keep signing with k1 ==');\nP('publish', JSON.stringify(publish('k2')));\nP('keyring / signing', ring() + '  signing=' + state.signingKid);\nconst stillK1 = signToken({ sub: 'u_1' }, ACCESS_TTL);\nP('a token minted now', verifyToken(stillK1));\n\nconsole.log('== phase 2 · sign with k2 ==');\nP('activate', JSON.stringify(activate('k2')));\nP('keyring / signing', ring() + '  signing=' + state.signingKid);\nconst newAccess = signToken({ sub: 'u_1' }, ACCESS_TTL);\nP('a token minted now', verifyToken(newAccess));\nP('the k1 token still in flight', verifyToken(stillK1));\nP('the k1 verification link', verifyToken(oldLink));\n\nconsole.log('== phase 3a · retire k1 after one hour ==');\nNOW += 3600;\nP('the k1 access token', verifyToken(stillK1));\nP('the k1 verification link', verifyToken(oldLink));\nP('retire k1 now', JSON.stringify(retire('k1')));\nP('keyring', ring());\nP('the k1 verification link, again', verifyToken(oldLink));\nP('the k2 token', verifyToken(newAccess));\n\nconsole.log('== phase 3b · what the overlap should have been ==');\nP('link TTL in hours', LINK_TTL / 3600);\nP('access TTL in minutes', ACCESS_TTL / 60);\nP('waited before retiring (hours)', 1);\n",
          expectedOutput: "== phase 0 · before the rotation ==\nkeyring / signing                       { k1 }  signing=k1\na token minted now                      ACCEPT kid=k1\nthe access token from before            ACCEPT kid=k1\n== the two mistakes, refused ==\nactivate k2 before publishing it        {\"ok\":false,\"reason\":\"not published\"}\nsigning kid is still                    k1\nretire the key we sign with             {\"ok\":false,\"reason\":\"still signing with it\"}\npublish a key that does not exist       {\"ok\":false,\"reason\":\"no such key\"}\n== phase 1 · publish k2, keep signing with k1 ==\npublish                                 {\"ok\":true}\nkeyring / signing                       { k1, k2 }  signing=k1\na token minted now                      ACCEPT kid=k1\n== phase 2 · sign with k2 ==\nactivate                                {\"ok\":true}\nkeyring / signing                       { k1, k2 }  signing=k2\na token minted now                      ACCEPT kid=k2\nthe k1 token still in flight            ACCEPT kid=k1\nthe k1 verification link                ACCEPT kid=k1\n== phase 3a · retire k1 after one hour ==\nthe k1 access token                     REJECT expired\nthe k1 verification link                ACCEPT kid=k1\nretire k1 now                           {\"ok\":true}\nkeyring                                 { k2 }\nthe k1 verification link, again         REJECT unknown kid\nthe k2 token                            REJECT expired\n== phase 3b · what the overlap should have been ==\nlink TTL in hours                       24\naccess TTL in minutes                   15\nwaited before retiring (hours)          1",
          sampleSolution: "function signToken(payload, ttl) {\n  const kid = state.signingKid;\n  const header = { alg: 'HS256', typ: 'JWT', kid };\n  const body = { ...payload, iat: NOW, exp: NOW + ttl };\n  const input = b64url(header) + '.' + b64url(body);\n  const sig = crypto.createHmac('sha256', MATERIAL[kid]).update(input).digest('base64url');\n  return input + '.' + sig;\n}\n\nfunction verifyToken(token) {\n  const parts = String(token).split('.');\n  if (parts.length !== 3) return 'REJECT malformed';\n  let header;\n  try { header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8')); } catch { return 'REJECT malformed'; }\n  if (header.alg !== 'HS256') return 'REJECT alg not allowed';\n  const kid = header.kid;\n  if (typeof kid !== 'string' || !state.keyring.has(kid)) return 'REJECT unknown kid';\n\n  const expected = crypto.createHmac('sha256', MATERIAL[kid]).update(parts[0] + '.' + parts[1]).digest();\n  const got = Buffer.from(parts[2], 'base64url');\n  if (got.length !== expected.length || !crypto.timingSafeEqual(got, expected)) return 'REJECT bad signature';\n\n  let body;\n  try { body = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')); } catch { return 'REJECT malformed'; }\n  if (typeof body.exp !== 'number') return 'REJECT no exp';\n  if (NOW >= body.exp) return 'REJECT expired';\n  return 'ACCEPT kid=' + kid;\n}\n\nfunction publish(kid) {\n  if (!Object.prototype.hasOwnProperty.call(MATERIAL, kid)) return { ok: false, reason: 'no such key' };\n  if (state.keyring.has(kid)) return { ok: false, reason: 'already published' };\n  state.keyring.add(kid);\n  return { ok: true };\n}\n\nfunction activate(kid) {\n  if (!state.keyring.has(kid)) return { ok: false, reason: 'not published' };\n  state.signingKid = kid;\n  return { ok: true };\n}\n\nfunction retire(kid) {\n  if (kid === state.signingKid) return { ok: false, reason: 'still signing with it' };\n  if (!state.keyring.has(kid)) return { ok: false, reason: 'not published' };\n  state.keyring.delete(kid);\n  return { ok: true };\n}\n",
        }),
      ],
    },
  ],
};
