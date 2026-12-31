/**
 * Web Foundations — Chương 7: Xác thực & bảo mật (authentication vs authorization,
 * cookie/session, JWT, mật khẩu/hash/salt/bcrypt, HTTPS/CORS). Chương nền cho
 * middleware auth của NODE.JS/Express. Song ngữ EN/VI (.ml-en / .ml-vi, số khối bằng
 * nhau). ⚠️ KHÔNG backtick trần trong content (dùng &#96;); `${` trong code escape
 * thành \${. Quiz có field content.
 */

import { gallery, galleryGiang } from './_slides.mjs';
import L75 from './s07/wf-7-5-https-cors.mjs';
import L74 from './s07/wf-7-4-passwords.mjs';
import L73 from './s07/wf-7-3-jwt.mjs';
import L72 from './s07/wf-7-2-cookies-sessions.mjs';
import L71 from './s07/wf-7-1-auth-basics.mjs';
import { onTapBai } from './_on-tap/index.mjs';
import { baiMoc } from './_du-an/index.mjs';
import { FE, phanFE } from './_on-tap/fe.mjs';

export default {
  title: 'Chapter 7 — Authentication & security|||Chương 7 — Xác thực & bảo mật',
  description: 'Chương 6 cho thấy HTTP không lưu trạng thái — server quên bạn ngay sau mỗi yêu cầu. Chương 7 giải bài toán đó: authentication vs authorization, cookie và session, JWT và Authorization: Bearer, cách mật khẩu phải được hash và salt (không bao giờ lưu thô), và HTTPS/CORS — hai lớp bảo vệ khác nhau mà mọi API thật đều cần.',
  lessons: [
    /* ─────────────────── 7.0 slide bài giảng ─────────────────── */
    {
      title: '7.0 — Lecture slides: auth & security in 12 slides|||7.0 — Slide bài giảng: xác thực & bảo mật trong 12 slide',
      slug: 'wf-7-0-slides',
      type: 'DOCUMENT',
      isFreePreview: true,
      description: 'Cookie, session, JWT, mật khẩu, HTTPS và CORS — kèm ba lỗ hổng phải biết tên.',
      content: `
<div class="ml-en"><h2>📑 Lecture slides: auth & security in 12 slides</h2>
<p>Slide 10 is CORS. You will hit that error in your first week of connecting React to a backend, so read it before you need it.</p>
<p>Two ways to use it: skim before the chapter to see what is coming, then come back afterwards to revise. If a slide still does not make sense, the lesson that teaches it is right below.</p></div>
<div class="ml-vi"><h2>📑 Slide bài giảng: xác thực & bảo mật trong 12 slide</h2>
<p>Slide 10 là CORS. Bạn chắc chắn gặp lỗi đó trong tuần đầu nối React với backend — đọc trước khi cần thì đỡ hoảng.</p>
<p>Hai cách dùng: lướt trước khi học chương để biết sắp học gì, rồi quay lại ôn sau. Slide nào còn chưa hiểu thì bài dạy nó nằm ngay bên dưới.</p></div>
${galleryGiang('wf-auth', [
  [1, ["Cover", "Bìa"]],
  [2, ["Chapter contents", "Nội dung chương"]],
  [3, ["Authentication vs authorization", "Xác thực vs phân quyền"]],
  [4, ["HTTP remembers nothing, so we need cookies", "HTTP không nhớ gì — nên cần cookie"]],
  [5, "Token & JWT ⭐"],
  [6, ["Session or token: which to choose", "Session hay Token — chọn cái nào"]],
  [7, ["Passwords: three rules you must not break", "Mật khẩu — ba luật không được phá"]],
  [8, ["Login error messages: do not say too much", "Thông báo lỗi đăng nhập — đừng nói quá nhiều"]],
  [9, ["HTTPS: why it is mandatory", "HTTPS — vì sao bắt buộc"]],
  [10, ["CORS: an error you will certainly meet ⭐", "CORS — lỗi bạn chắc chắn sẽ gặp ⭐"]],
  [11, ["Three vulnerabilities you must know by name", "Ba lỗ hổng phải biết tên"]],
  [12, ["Practice", "Tự luyện"]],
])}
`,
    },

    /* ─────────────────────────── 7.1 ─────────────────────────── */
    L71,

    /* ─────────────────────────── 7.2 ─────────────────────────── */
    L72,

    /* ─────────────────────────── 7.3 ─────────────────────────── */
    L73,

    /* ─────────────────────────── 7.4 ─────────────────────────── */
    L74,

    /* ─────────────────────────── 7.5 ─────────────────────────── */
    L75,

    /* ─────────────────────────── 7.6 quiz ─────────────────────────── */
    /* ─────────────── mốc dự án 7 (dự án xuyên suốt khoá) ─────────────── */
    baiMoc(7),

    {
      title: '7.6 — Chapter 7 quiz|||7.6 — Kiểm tra chương 7',
      slug: 'wf-7-6-quiz',
      type: 'QUIZ',
      isFreePreview: false,
      description: 'Mười câu về authentication vs authorization, cookie/session, JWT, bảo mật mật khẩu, và HTTPS/CORS — kèm 10 câu tiếng Anh kiểu đề FE (Phần B).',
      content: `
<div class="ml-en"><p class="lead">Ten questions on Chapter 7: authentication vs authorization, cookies and sessions, JWT, password security, and HTTPS/CORS.</p>
<p class="note-ct"><strong>Now practice by doing.</strong> The best way to internalise auth is to build real login and protected routes. The Chapter 7 set on Code Lab has you rebuild each piece — route rules, session store, SameSite and CSRF checks, JWT claims, refresh-token rotation, password rules, CORS preflight — then the Node.js (Express) track wires them into a real app.</p>
<h3>The chapter in four points</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-k">Two questions</span><span class="lz-t">Who are you, and may you</span><span class="lz-d">Authentication happens once; authorisation happens on every request, for every resource. A hidden button is not access control.</span></div>
<div class="lz-node"><span class="lz-k">Cookie flags</span><span class="lz-t">HttpOnly, Secure, SameSite</span><span class="lz-d">And keep the cookie's lifetime in step with the session's — a mismatch logs users out invisibly, with 401s instead of a login prompt.</span></div>
<div class="lz-node"><span class="lz-k">A JWT is readable</span><span class="lz-t">Signed, not encrypted</span><span class="lz-d">Anyone holding it reads every claim, and it stays valid until it expires. Keep them short-lived and pair them with something revocable.</span></div>
<div class="lz-node"><span class="lz-k">Passwords</span><span class="lz-t">bcrypt, and one error message</span><span class="lz-d">Never store or encrypt them — hash them slowly. And do not tell an attacker which half of the login was wrong.</span></div>
</div>
<p class="note-ct"><strong>Security is the one area where "it works" proves nothing.</strong> A broken auth check works perfectly for the honest user testing it. For each endpoint you write, ask what happens when someone calls it with a different id, no token, or an expired one — then try it.</p>
<div class="link-card"><a href="/code-lab/web-foundations-practice?bai=wf-7-0-slides&khoa=web-foundations">Practice on Code Lab → Chapter 7 practice set (31 auto-graded exercises)</a></div></div>
<div class="ml-vi"><p class="lead">Mười câu cho Chương 7: xác thực vs phân quyền, cookie và session, JWT, bảo mật mật khẩu, và HTTPS/CORS.</p>
<p class="note-ct"><strong>Giờ luyện bằng cách làm.</strong> Cách tốt nhất để thấm auth là tự dựng đăng nhập thật và các route được bảo vệ. Bộ đề Chương 7 trên Code Lab cho bạn tự dựng lại từng mảnh — luật theo route, kho phiên, SameSite và CSRF, claim JWT, xoay vòng refresh token, luật mật khẩu, preflight CORS — rồi track Node.js (Express) ghép chúng vào một app thật.</p>
<h3>Cả chương trong bốn ý</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-k">Hai câu hỏi</span><span class="lz-t">Bạn là ai, và bạn có được phép</span><span class="lz-d">Xác thực xảy ra một lần; phân quyền xảy ra ở mọi request, cho mọi tài nguyên. Một cái nút bị giấu không phải là kiểm soát truy cập.</span></div>
<div class="lz-node"><span class="lz-k">Các cờ cookie</span><span class="lz-t">HttpOnly, Secure, SameSite</span><span class="lz-d">Và giữ tuổi thọ cookie khớp nhịp với phiên — lệch nhau là người dùng bị đăng xuất một cách vô hình, nhận 401 thay vì lời mời đăng nhập.</span></div>
<div class="lz-node"><span class="lz-k">Một JWT là đọc được</span><span class="lz-t">Đã ký, không phải mã hoá</span><span class="lz-d">Ai cầm nó cũng đọc được mọi tuyên bố, và nó hợp lệ cho tới khi hết hạn. Hãy giữ chúng sống ngắn và ghép với một thứ thu hồi được.</span></div>
<div class="lz-node"><span class="lz-k">Mật khẩu</span><span class="lz-t">bcrypt, và một thông điệp lỗi duy nhất</span><span class="lz-d">Đừng bao giờ lưu hay mã hoá chúng — hãy băm chậm. Và đừng nói cho kẻ tấn công biết nửa nào của lần đăng nhập là sai.</span></div>
</div>
<p class="note-ct"><strong>An toàn là lĩnh vực duy nhất mà "nó chạy được" chẳng chứng minh gì.</strong> Một phép kiểm quyền bị hỏng vẫn chạy hoàn hảo với người dùng ngay thẳng đang thử nó. Với mỗi endpoint bạn viết, hãy hỏi chuyện gì xảy ra khi có người gọi nó bằng một id khác, không có token, hoặc một token hết hạn — rồi thử thật.</p>
<div class="link-card"><a href="/code-lab/web-foundations-practice?bai=wf-7-0-slides&khoa=web-foundations">Luyện tập ở Code Lab → bộ đề Chương 7 (31 bài, máy chấm tự động)</a></div></div>
${onTapBai('wf-7-6-quiz')}
${phanFE(7)}
`,
      quiz: {
        timeLimitSeconds: 1320,
        questions: [
          {
            question: 'What is the difference between authentication and authorization?|||Khác biệt giữa xác thực (authentication) và phân quyền (authorization) là gì?',
            options: [
              'Authentication checks identity. Authorization checks access.|||Authentication xác thực danh tính. Authorization kiểm tra quyền.',
              'Both check the user’s password before granting access.|||Cả hai kiểm tra mật khẩu trước khi cấp quyền.',
              'Authorization checks identity. Authentication checks access.|||Authorization xác thực danh tính. Authentication kiểm tra quyền.',
              'Authentication is for admins. Authorization is for other users.|||Authentication dành cho quản trị viên. Authorization dành cho người dùng khác.',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'Why does a login system need cookies or tokens at all?|||Vì sao một hệ thống đăng nhập cần cookie hoặc token?',
            options: [
              'To recognise a login across HTTP requests|||Để nhận ra phiên đăng nhập qua nhiều request HTTP',
              'To let the browser verify the password offline|||Để trình duyệt tự kiểm tra mật khẩu khi offline',
              'To hide the password from the server|||Để giấu mật khẩu với server',
              'To tell the server to return JSON|||Để yêu cầu server trả JSON',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'A browser accepts a session cookie. What does it do on later requests that match the cookie’s scope and credentials policy?|||Trình duyệt nhận cookie phiên. Với các request sau khớp phạm vi cookie và chính sách gửi thông tin xác thực, trình duyệt làm gì?',
            options: [
              'The browser sends the cookie with matching requests|||Trình duyệt gửi cookie trong request phù hợp',
              'The browser deletes it after the first request|||Trình duyệt xoá cookie sau request đầu tiên',
              'The user has to supply it again on each request|||Bạn phải tự thêm cookie vào từng request',
              'It only works for GET requests|||Nó chỉ hoạt động với yêu cầu GET',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'What does the HttpOnly cookie flag do?|||Cờ HttpOnly của cookie làm gì?',
            options: [
              'Blocks access through document.cookie|||Chặn đọc cookie qua document.cookie',
              'Limits transmission to HTTPS|||Giới hạn gửi qua HTTPS',
              'Makes the cookie visible in the URL|||Khiến cookie hiển thị trong URL',
              'Deletes the cookie after one hour|||Xoá cookie sau một giờ',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'A signed JWT in compact form has three parts separated by dots. What are they?|||JWT có chữ ký ở dạng compact gồm ba phần cách nhau bằng dấu chấm. Đó là những phần nào?',
            options: [
              'header.payload.signature|||header.payload.signature',
              'method.endpoint.status',
              'client.server.database|||client.server.database',
              'cookie.session.token|||cookie.session.token',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'Which statement about the payload of a signed, unencrypted JWT is true?|||Nhận định nào đúng về payload của JWT có chữ ký và không mã hoá?',
            options: [
              'A signed JWT payload is readable|||Bạn vẫn đọc được payload của JWT có chữ ký',
              'It is fully encrypted and unreadable without the secret key|||Nó được mã hoá hoàn toàn và không đọc được nếu không có khoá bí mật',
              'The server keeps the payload in its session store|||Server giữ payload trong kho session',
              'It cannot contain a user id|||Nó không thể chứa user id',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'Why hash a password instead of encrypting it?|||Vì sao hash một mật khẩu thay vì mã hoá nó?',
            options: [
              'Login only needs to verify the password|||Đăng nhập chỉ cần đối chiếu mật khẩu',
              'You can recover a hashed password with a key|||Bạn dùng khoá để khôi phục mật khẩu đã hash',
              'Encryption cannot be used on strings|||Mã hoá không dùng được trên chuỗi',
              'Hashing and encryption are the same thing|||Hash và mã hoá là một',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'What does salting a password before hashing accomplish?|||Salting một mật khẩu trước khi hash làm được gì?',
            options: [
              'Makes equal passwords yield different hashes|||Mật khẩu giống nhau tạo hash khác nhau',
              'Turns the password into a shorter string|||Biến mật khẩu thành chuỗi ngắn hơn',
              'Allows the original password to be recovered|||Cho phép khôi phục mật khẩu ban đầu',
              'Lets the user log in without a password|||Cho phép người dùng đăng nhập không cần mật khẩu',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'Why is bcrypt deliberately slow?|||Vì sao bcrypt cố tình chậm?',
            options: [
              'To make repeated guesses expensive|||Để tăng chi phí thử mật khẩu nhiều lần',
              'To reduce server memory use|||Để giảm bộ nhớ server sử dụng',
              'Slow hashing is a bug that developers tolerate|||Hash chậm là một lỗi mà lập trình viên chấp nhận',
              'It reduces the size of stored hashes|||Nó giảm kích thước hash được lưu',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'What does a CORS error in the browser console mean for a cross-origin fetch?|||Lỗi CORS trong console của trình duyệt có nghĩa gì với fetch khác origin?',
            options: [
              'The browser blocked cross-origin access|||Trình duyệt chặn truy cập khác origin',
              'The server is offline|||Server không hoạt động',
              'The user\'s password is wrong|||Mật khẩu người dùng sai',
              'The browser blocks all requests from Postman|||Trình duyệt chặn mọi request từ Postman',
            ],
            correctIndex: 0,
            points: 1,
          },
          ...FE[7],
        ],
      },
    },
  ],
};
