/**
 * 3.7 — Kiểm tra Chương 3 (soạn 24/11/2026). 10 câu; đáp án dựa trên output chạy thật của bài 3.1–3.6
 * (Node v22.22.2, VS Code 1.129 / js-debug 1.117, Prisma 6.19.3, Vite 8.3.8, React 19.3.1, Next.js 16.4.6). Phân bố đáp án: A3 B2 C3 D2.
 */
export default {
  title: '3.7 — Chapter 3 quiz|||3.7 — Kiểm tra Chương 3',
  slug: 'dbg-3-7-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: launch hay attach, NODE_OPTIONS với npm script, breakpoint .ts xám, điều kiện vs đếm lượt, logpoint, ngoại lệ caught, skipFiles, Restart Frame với async, attach trong Docker (remoteRoot), bảo mật cổng 9229, setState cùng mảng.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Check</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations, all taken from sessions you ran in this chapter. Read the explanation after submitting.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can choose launch or attach and write the launch.json for dist + source maps, npm scripts and nodemon.</li>
<li>I pick the breakpoint kind from the question: condition, hit count, logpoint, caught/uncaught exception.</li>
<li>I step over by default and keep library code out with skipFiles.</li>
<li>I can attach to a running process and to a container, and I never expose 9229.</li>
<li>I know when a React click does not re-render, and which side of Next.js a line runs on.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống, đều lấy từ các phiên bạn đã chạy trong chương này. Đọc phần giải thích sau khi nộp.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi chọn được launch hay attach và viết được launch.json cho dist + source map, npm script và nodemon.</li>
<li>Tôi chọn loại breakpoint theo câu hỏi: điều kiện, đếm lượt, logpoint, ngoại lệ caught/uncaught.</li>
<li>Tôi mặc định step over và loại code thư viện bằng skipFiles.</li>
<li>Tôi gắn được vào tiến trình đang chạy và vào container, và không bao giờ để lộ 9229.</li>
<li>Tôi biết khi nào bấm nút React mà không render lại, và một dòng Next.js chạy ở phía nào.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'You run NODE_OPTIONS="--inspect=127.0.0.1:9229" npm run dev (npm → tsx watch → your app). The terminal shows "Debugger listening…" once, then twice "Starting inspector … failed: address already in use". You attach to 9229; breakpoints never hit. Why?|||Bạn chạy NODE_OPTIONS="--inspect=127.0.0.1:9229" npm run dev (npm → tsx watch → ứng dụng). Terminal in "Debugger listening…" một lần, rồi hai lần "Starting inspector … failed: address already in use". Bạn attach vào 9229; breakpoint không bao giờ dừng. Vì sao?',
        options: [
          'npm inherited NODE_OPTIONS and took the port|||npm nhận NODE_OPTIONS và chiếm cổng',
          'tsx disables debugging in watch mode|||tsx tắt debug ở chế độ watch',
          'The firewall blocks all local inspector traffic|||Tường lửa chặn lưu lượng inspector cục bộ',
          'Breakpoints require a production build|||Breakpoint cần bản build production',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: npm, tsx watch and the app are all Node processes and all read NODE_OPTIONS. The first one (npm) opens 9229; the others fail. Use the JavaScript Debug Terminal (its bootloader gives each process its own port) or pass --inspect only to the last process.|||VI: npm, tsx watch và ứng dụng đều là tiến trình Node và đều đọc NODE_OPTIONS. Cái đầu (npm) mở 9229; các cái sau thất bại. Dùng JavaScript Debug Terminal (bootloader của nó cho mỗi tiến trình một cổng riêng) hoặc chỉ truyền --inspect cho tiến trình cuối.',
      },
      {
        question: 'Your breakpoint in src/services/gioSuDung.ts stays grey ("unbound") when you launch dist/app.js. Which is the most likely cause?|||Breakpoint trong src/services/gioSuDung.ts cứ xám ("unbound") khi bạn launch dist/app.js. Nguyên nhân khả dĩ nhất?',
        options: [
          'The debugger supports JavaScript but not TypeScript|||Debugger hỗ trợ JavaScript nhưng không hỗ trợ TypeScript',
          'The launched process needs a second inspector port|||Tiến trình cần thêm cổng inspector thứ hai',
          'The source maps are missing or outFiles is wrong|||Thiếu source map hoặc outFiles sai',
          'The skipFiles rule skips all TypeScript sources|||Quy tắc skipFiles bỏ qua mọi mã TypeScript',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: V8 runs only dist/*.js. VS Code needs the source map to translate gioSuDung.ts:8 to gioSuDung.js:10; without .map files (or with outFiles pointing elsewhere) it cannot place the breakpoint. Also check that dist is not stale.|||VI: V8 chỉ chạy dist/*.js. VS Code cần source map để đổi gioSuDung.ts:8 thành gioSuDung.js:10; thiếu tệp .map (hoặc outFiles trỏ chỗ khác) thì không đặt được breakpoint. Kiểm thêm dist có bị cũ không.',
      },
      {
        question: 'In a loop over 1000 rows, row 500 makes the total NaN. You do not know in advance which row is bad. Which breakpoint finds it fastest and keeps working if the bad row moves?|||Trong vòng lặp 1000 dòng, dòng 500 làm tổng thành NaN. Bạn không biết trước dòng nào hỏng. Breakpoint nào tìm nhanh nhất và vẫn đúng nếu dòng hỏng đổi chỗ?',
        options: [
          'A hit-count breakpoint on iteration 500|||Breakpoint đếm lượt ở vòng lặp 500',
          'A conditional breakpoint on the invalid value|||Breakpoint có điều kiện theo giá trị sai',
          'A plain breakpoint with manual stepping|||Breakpoint thường rồi chạy từng bước',
          'An exception breakpoint on uncaught errors|||Breakpoint bắt ngoại lệ chưa xử lý',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: The symptom condition stops on whichever row produces NaN, here [499, "30 chỗ"]. Hit count only works if you already know the position, and it is counted by VS Code (slower in hot loops). NaN does not throw, so exception breakpoints never stop.|||VI: Điều kiện theo triệu chứng dừng ở bất kỳ dòng nào sinh NaN, ở đây [499, "30 chỗ"]. Đếm lượt chỉ dùng được khi đã biết vị trí, và do VS Code đếm (chậm trong vòng lặp nóng). NaN không ném lỗi nên breakpoint ngoại lệ không bao giờ dừng.',
      },
      {
        question: 'Which statement about logpoints in VS Code is correct?|||Câu nào đúng về logpoint trong VS Code?',
        options: [
          'They insert logging calls into the source file|||Chúng chèn lệnh ghi log vào tệp nguồn',
          'They pause briefly before resuming the program|||Chúng dừng ngắn rồi tiếp tục chương trình',
          'They run only when debugging browser scripts|||Chúng chỉ chạy khi debug script trình duyệt',
          'They log expressions without pausing execution|||Chúng ghi biểu thức mà không dừng chương trình',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: A logpoint is stored in VS Code, not in the file. Underneath it is a conditional breakpoint whose condition prints and returns false, so V8 never pauses — ideal for timing-sensitive code or a value over time.|||VI: Logpoint lưu trong VS Code, không nằm trong tệp. Bên dưới nó là breakpoint điều kiện mà điều kiện vừa in vừa trả false, nên V8 không bao giờ dừng — hợp cho code nhạy thời gian hay theo dõi một giá trị theo thời gian.',
      },
      {
        question: 'dat-phong.js rejects a valid booking using fallback config values; nothing is printed. With only "Uncaught Exceptions" ticked the debugger never stops. What do you do next?|||dat-phong.js từ chối một lượt đặt hợp lệ dựa trên cấu hình dự phòng; không có gì được in ra. Chỉ tích "Uncaught Exceptions" thì debugger không bao giờ dừng. Bạn làm gì tiếp?',
        options: [
          'Enable Caught Exceptions to see handled errors|||Bật Caught Exceptions để xem lỗi đã bắt',
          'Disable exception pauses and inspect the output|||Tắt dừng khi có ngoại lệ rồi xem đầu ra',
          'Restart the frame that reads configuration|||Chạy lại frame đọc cấu hình',
          'Skip the configuration file in the debugger|||Bỏ qua tệp cấu hình trong debugger',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Uncaught only stops when nothing catches. "Caught" stops at JSON.parse with "SyntaxError: Expected double-quoted property name … (line 5 column 1)" — the trailing comma. Root fix: fail loudly instead of silently using a fallback.|||VI: Uncaught chỉ dừng khi không ai bắt. "Caught" dừng ở JSON.parse với "SyntaxError: Expected double-quoted property name … (line 5 column 1)" — dấu phẩy thừa. Sửa gốc: báo lỗi rõ thay vì lặng lẽ dùng cấu hình dự phòng.',
      },
      {
        question: 'You press F11 on "return prisma.datLich.findMany(…)" and land in node_modules/@prisma/client/runtime/library.js, line 29 (16,591 characters long). What is the right move?|||Bạn bấm F11 ở "return prisma.datLich.findMany(…)" và rơi vào node_modules/@prisma/client/runtime/library.js, dòng 29 (dài 16.591 ký tự). Nên làm gì?',
        options: [
          'Step into each library call until the query runs|||Bước vào từng lời gọi thư viện tới khi chạy query',
          'Reinstall the dependency with debug symbols|||Cài lại thư viện kèm thông tin debug',
          'Skip node_modules and inspect the call arguments|||Bỏ qua node_modules rồi xem đối số gọi hàm',
          'Replace the query with a log statement|||Thay truy vấn bằng lệnh ghi log',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: The bug is almost always in what you pass to a popular library. skipFiles (CDP setBlackboxPatterns) makes F11 skip library frames; here it showed tuLuc and denLuc are the same instant — an empty range.|||VI: Lỗi gần như luôn nằm ở thứ bạn truyền cho thư viện phổ biến. skipFiles (CDP setBlackboxPatterns) làm F11 bỏ qua khung thư viện; ở đây nó cho thấy tuLuc và denLuc là cùng một thời điểm — khoảng rỗng.',
      },
      {
        question: 'Paused inside lichTrongNgay (an async function), you choose Restart Frame and get "Restarting frame failed". Why?|||Đang dừng trong lichTrongNgay (hàm async), bạn chọn Restart Frame và nhận "Restarting frame failed". Vì sao?',
        options: [
          'Restart Frame requires --inspect-brk|||Restart Frame cần --inspect-brk',
          'V8 cannot restart that async frame|||V8 không thể chạy lại frame async đó',
          'The skipFiles list blocks frame restart|||Danh sách skipFiles chặn khởi động lại frame',
          'TypeScript prevents restarting frames|||TypeScript ngăn chạy lại frame',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: The state of an async function lives in a suspended promise; V8 refuses to restart it. In the chapter the same command on the sync tongChoNgoi returned to "let tong = 0". For async code: set the breakpoint earlier and send the request again.|||VI: Trạng thái của hàm async nằm trong một promise đang treo; V8 từ chối khởi động lại nó. Trong chương, cùng lệnh đó với hàm đồng bộ tongChoNgoi quay về "let tong = 0". Với code async: đặt breakpoint sớm hơn rồi gửi lại request.',
      },
      {
        question: 'You attach VS Code to Node in a container (code mounted at /app). The debugger shows /app/server.js, but breakpoints you set in your editor never bind. What is missing?|||Bạn gắn VS Code vào Node trong container (code mount ở /app). Debugger hiện /app/server.js nhưng breakpoint đặt trong editor không gắn được. Thiếu gì?',
        options: [
          'A privileged user inside the container|||Tài khoản đặc quyền trong container',
          'A port published on every network interface|||Cổng mở trên mọi giao diện mạng',
          'A launch flag to pause before first execution|||Cờ khởi chạy để dừng trước lệnh đầu tiên',
          'A localRoot and remoteRoot path mapping|||Ánh xạ đường dẫn localRoot và remoteRoot',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: VS Code asks for the file by your local path, which does not exist in the container. remoteRoot "/app" + localRoot "${workspaceFolder}/…" tells it the two are the same folder. Never widen the port to 0.0.0.0.|||VI: VS Code hỏi tệp theo đường dẫn trên máy bạn, vốn không tồn tại trong container. remoteRoot "/app" + localRoot "${workspaceFolder}/…" nói cho nó biết hai cái là một thư mục. Đừng bao giờ mở cổng ra 0.0.0.0.',
      },
      {
        question: 'A teammate runs docker run -p 9229:9229 … node --inspect=0.0.0.0:9229 app.js on a shared test server "so everyone can debug". What is the real risk?|||Đồng nghiệp chạy docker run -p 9229:9229 … node --inspect=0.0.0.0:9229 app.js trên máy test dùng chung "cho mọi người cùng debug". Rủi ro thật là gì?',
        options: [
          'Anyone reaching the inspector can execute code|||Ai truy cập được inspector đều có thể chạy mã',
          'The inspector slows every request by half|||Inspector làm mọi request chậm đi một nửa',
          'The port exposes logs but cannot change state|||Cổng lộ log nhưng không thể sửa trạng thái',
          'Docker prevents access outside the container|||Docker ngăn truy cập từ ngoài container',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: In the chapter 12 lines of CDP (Runtime.evaluate) ran id inside the container: uid=0(root). -p 9229:9229 publishes on all interfaces. Use 127.0.0.1 and an SSH tunnel. CVE-2018-7160 showed even localhost inspectors could be reached via DNS rebinding.|||VI: Trong chương, 12 dòng CDP (Runtime.evaluate) đã chạy id trong container: uid=0(root). -p 9229:9229 publish trên mọi giao diện mạng. Dùng 127.0.0.1 và đường hầm SSH. CVE-2018-7160 cho thấy cả inspector ở localhost cũng bị với tới qua DNS rebinding.',
      },
      {
        question: 'In a React component, a click handler does ds.push(item); setDs(ds). Paused on setDs, ds.length is 2, but the page keeps showing 1 item. Why?|||Trong component React, hàm bấm nút làm ds.push(item); setDs(ds). Dừng ở setDs, ds.length là 2 nhưng trang vẫn hiện 1 mục. Vì sao?',
        options: [
          'Strict Mode cancels the state update|||Strict Mode huỷ cập nhật state',
          'The debugger prevents state changes|||Debugger ngăn thay đổi state',
          'React sees the same array reference|||React thấy cùng tham chiếu mảng',
          'Vite needs to reload the component module|||Vite cần nạp lại module component',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Mutating in place keeps the reference, so Object.is(old, new) is true. setDs([...ds, item]) creates a new array; the real run then showed "2 lượt đặt" and 2 <li>.|||VI: Sửa tại chỗ giữ nguyên tham chiếu, nên Object.is(cũ, mới) là true. setDs([...ds, item]) tạo mảng mới; lần chạy thật khi đó hiện "2 lượt đặt" và 2 <li>.',
      },
    ],
  },
};
