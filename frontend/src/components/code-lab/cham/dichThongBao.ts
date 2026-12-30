/**
 * Câu báo của máy chấm sang tiếng Anh, đổi LÚC HIỆN (WEB-65, 24/12/2026).
 *
 * Máy chấm chạy trong worker, iframe và cả ở máy chủ, sinh câu tiếng Việt, và lượt nộp cũ đã lưu câu đó. Dịch ở chỗ hiện thì mọi
 * nguồn đi chung một đường, bộ máy chấm và test của nó giữ nguyên. Mỗi dòng: [mẫu tiếng Việt, câu tiếng Anh]; một câu báo có thể
 * ghép từ nhiều mẫu nên thay từng mảnh. `dichThongBao.test.ts` rút MỌI câu trong thư mục này ra kiểm: thêm câu mà quên dịch thì đỏ.
 *
 * Máy chấm SQL đã tự ghi cả hai thứ tiếng (`<vi>\n— <en>`) ⇒ chỉ cần lấy đúng nửa.
 */
import { ngonDich } from '../../../lib/dich';

const BANG: ReadonlyArray<readonly [RegExp, string]> = [
  // ── chung ──
  [/lỗi máy chấm: /g, 'grader error: '],
  [/lỗi tác tử: /g, 'grader error: '],
  [/lỗi khi kiểm: /g, 'error while checking: '],
  [/kết quả máy chấm hỏng/g, 'the grader returned a broken result'],
  [/không có kết quả/g, 'no result'],
  [/loại kiểm lạ: /g, 'unknown check: '],
  [/kiểm lạ "([^"]*)" trong đề mutation/g, 'unknown check "$1" in a mutation problem'],
  [/regex hỏng trong đề/g, 'broken regex in the problem'],
  [/không chạy(?: —|:) đã quá giờ ở 3 kiểm trước/g, 'not run: the previous 3 tests timed out'],
  [/đề lỗi: không sinh được tham số \(/g, 'problem error: could not generate the arguments ('],
  [/thiếu tệp /g, 'missing file '],
  [/Thiếu tệp (.+?)\.$/gm, 'Missing file $1.'],
  [/không có tệp /g, 'no file '],
  // ── JavaScript ──
  [/không ném lỗi — trả về /g, 'did not throw — returned '],
  [/ · lỗi không bắt: /g, ' · uncaught error: '],
  [/ · hết giờ ảo/g, ' · virtual time ran out'],
  [/Promise chưa xong sau (\S+?)ms ảo/g, 'Promise still pending after $1ms of virtual time'],
  [/Promise không bao giờ settle \(không còn hẹn giờ nào\)/g, 'Promise never settles (no timers left)'],
  [/top-level await không bao giờ xong/g, 'top-level await never finishes'],
  [/vòng import qua (\S+) — máy chấm trình duyệt chưa hỗ trợ import vòng/g, 'circular import through $1 — not supported by the browser grader'],
  [/import phải là đường tương đối có đuôi \(\.\/x\.js\) tới một tệp trong bài/g, 'imports must be relative paths with an extension (./x.js) to a file in this problem'],
  [/ES modules chỉ chấm được trên web \(app chưa hỗ trợ import trong hộp cát\)/g, 'ES modules can only be graded on the website (the app sandbox does not support import yet)'],
  [/module (\S+) không nạp được: /g, 'module $1 failed to load: '],
  [/nạp được/g, 'loaded'],
  [/lỗi khi nạp (\S+): /g, 'error while loading $1: '],
  [/lỗi khi nạp: /g, 'error while loading: '],
  [/quá (\S+?)s — vòng lặp vô hạn\?/g, 'over $1s — endless loop?'],
  [/không mở được worker: /g, 'could not start the worker: '],
  [/worker hỏng/g, 'the worker crashed'],
  [/(^|[^\p{L}])ném (?=\S)/gu, '$1threw '],
  // ── Python ──
  [/Đã dừng theo yêu cầu của bạn\./g, 'Stopped, as you asked.'],
  [/Thiếu code Python \(tệp (\S+)\)\./g, 'Python code is missing (file $1).'],
  [/Python worker hỏng/g, 'the Python worker crashed'],
  [/nạp Python \(Pyodide\) quá lâu — mạng chậm\? thử lại/g, 'loading Python (Pyodide) took too long — slow network? Try again'],
  [/không nạp được Python: /g, 'could not load Python: '],
  [/nạp code quá 30 giây \(vòng lặp vô hạn ở cấp module\?\)/g, 'loading your code took over 30 seconds (endless loop at module level?)'],
  [/quá giờ \((\S+) ms\) — vòng lặp vô hạn hoặc thuật toán quá chậm\?/g, 'timed out ($1 ms) — endless loop, or the algorithm is too slow?'],
  [/quá giờ \((\S+) ms\): vòng lặp không dừng\?/g, 'timed out ($1 ms): endless loop?'],
  [/đệ quy quá sâu \(tràn ngăn xếp của Python trong trình duyệt, ~20 000 tầng\) — viết bằng vòng lặp\/ngăn xếp tự quản/g, 'recursion too deep (the browser Python stack overflows at about 20,000 levels) — use a loop or your own stack'],
  [/hàm gọi chính nó quá sâu/g, 'the function calls itself too many times'],
  [/máy chấm Python không phản hồi, thử lại/g, 'the Python grader is not responding, try again'],
  [/lệnh lạ/g, 'unknown command'],
  // ── DOM / React ──
  [/không phải grid \(display: /g, 'not a grid (display: '],
  [/ít hơn 2 cột(?![\p{L}\p{N}])/gu, 'fewer than 2 columns'],
  [/cột1\/cột2 = /g, 'column1/column2 = '],
  [/(\S+) cột(?![\p{L}])/gu, '$1 column(s)'],
  [/thiếu nhãn: /g, 'missing labels: '],
  [/không ô nào được focus/g, 'no field has focus'],
  [/(\S+) ô(?![\p{L}])/gu, '$1 field(s)'],
  [/hỏng: /g, 'broken: '],
  [/mở đầu bằng h/g, 'starts with h'],
  [/, nhảy cấp /g, ', skips a level: '],
  [/thiếu: /g, 'missing: '],
  [/ đứng trước /g, ' comes before '],
  [/không lỗi/g, 'no errors'],
  [/trang tải lại (\S+) lần \(form gửi đi thật — thiếu preventDefault\?\)/g, 'the page reloaded $1 time(s) (the form was really submitted — missing preventDefault?)'],
  [/không tải lại/g, 'did not reload'],
  [/localStorage\["([^"]*)"\] chưa có/g, 'localStorage["$1"] is not set'],
  [/vẫn còn khoá /g, 'still has key '],
  [/không có phần tử/g, 'no matching element'],
  [/(\S+) phần tử/g, '$1 element(s)'],
  [/đề không bật jsonServer/g, 'jsonServer is not enabled for this problem'],
  [/không có bảng /g, 'no collection '],
  [/không bản ghi nào khớp · /g, 'no record matches · '],
  [/(\S+) bản ghi khớp/g, '$1 matching record(s)'],
  [/(\S+) bản ghi/g, '$1 record(s)'],
  [/chưa gọi fetch/g, 'fetch was never called'],
  [/tai-lai chỉ dùng cho loại react/g, 'the reload step only works for React problems'],
  [/không có (.+?) để (\S+)/g, 'could not find $1 to $2'],
  [/hành động lạ /g, 'unknown action '],
  [/Thư viện "([^"]*)" chưa được nạp cho bài này \(khai trong testsJson\.thuVien\)\./g, 'The library "$1" is not loaded for this problem.'],
  [/Không tìm thấy gói "([^"]*)" \(Code Lab chỉ có /g, 'Package "$1" was not found (Code Lab only has '],
  [/Không tìm thấy tệp "([^"]*)" \(import từ /g, 'File "$1" was not found (imported from '],
  [/Không có mã biên dịch cho /g, 'No compiled code for '],
  [/Không tải được React từ cdn\.jsdelivr\.net \(mạng\?\)/g, 'Could not load React from cdn.jsdelivr.net (network?)'],
  [/Lỗi cú pháp ở /g, 'Syntax error in '],
  [/chưa biên dịch/g, 'not compiled'],
  [/khung chấm không phản hồi \(mạng chậm, CDN không tải được, hay vòng lặp vô hạn\?\)/g, 'the grading frame is not responding (slow network, CDN not loading, or an endless loop?)'],
  [/khung chấm không phản hồi \(vòng lặp vô hạn\?\)/g, 'the grading frame is not responding (endless loop?)'],
  [/khung không trả kết quả/g, 'the grading frame returned nothing'],
  [/không có /g, 'could not find '],
  // ── viết test, đột biến ──
  [/Không thấy tệp test nào \(\*\.test\.js\) — viết test vào tệp \.test\.js của đề\./g, 'No test file found (*.test.js) — write your tests in the .test.js file of this problem.'],
  [/Quá (\S+?)s với code ĐÚNG — vòng lặp vô hạn trong test\?/g, 'Over $1s on the CORRECT code — an endless loop in your tests?'],
  [/Không nạp được tệp test với thay đổi vô hại: /g, 'Your test file failed to load with a harmless change: '],
  [/Không nạp được tệp test: /g, 'Your test file failed to load: '],
  [/Test của bạn SAI với code đúng \(code đúng không có lỗi — sửa test\): (\S+) đỏ\. /g, 'Your tests are WRONG on the correct code (that code has no bugs — fix the tests): $1 red. '],
  [/Có (\S+) test, cần ít nhất (\S+) \(mỗi hàng it\.each tính là một test; test không có expect bị tính đỏ\)\./g, 'You have $1 test(s), at least $2 needed (each it.each row counts as one; a test without expect counts as red).'],
  [/(\S+) test — tất cả xanh với code đúng/g, '$1 test(s) — all green on the correct code'],
  [/Quá giờ với một thay đổi VÔ HẠI — test của bạn phụ thuộc vào cách viết code\?/g, 'Timed out on a HARMLESS change — do your tests depend on how the code is written?'],
  [/Test của bạn ĐỎ với một thay đổi VÔ HẠI \(hành vi không đổi\) — test quá chi tiết, khoá vào cách cài đặt: /g, 'Your tests went RED on a HARMLESS change (same behaviour) — they are too tied to the implementation: '],
  [/Vẫn xanh \((\S+) test\) — test của bạn kiểm hành vi, không khoá vào cách viết/g, 'Still green ($1 test(s)) — your tests check behaviour, not implementation'],
  [/Đã diệt — quá giờ \(đột biến gây vòng lặp vô hạn, tính là diệt\)/g, 'Killed — timed out (the mutant loops forever, which counts)'],
  [/Đã diệt — tệp test không nạp được với đột biến: /g, 'Killed — the test file failed to load with this mutant: '],
  [/Đã diệt — đỏ ở: /g, 'Killed — red in: '],
  [/Còn sống — cả (\S+) test vẫn xanh với đột biến này\./g, 'Still alive — all $1 test(s) stay green with this mutant.'],
  [/ Gợi ý: /g, ' Hint: '],
  [/Chưa chấm — bộ test phải XANH với code đúng trước \(xem kiểm "[^"]*"\)\./g, 'Not graded — your tests must be GREEN on the correct code first (see the "correct code" test).'],
  [/Chưa chấm — bộ test phải XANH với code đúng trước\./g, 'Not graded — your tests must be GREEN on the correct code first.'],
  // ── SQL: những câu chưa có bản tiếng Anh đi kèm ──
  [/Không khởi động được PostgreSQL \(WASM\) sau 90 giây[^·]*· /g, ''],
  [/Không nạp được PostgreSQL \(WASM\): /g, 'Could not load PostgreSQL (WASM): '],
  [/worker SQL hỏng/g, 'the SQL worker crashed'],
  [/Máy SQL hỏng: /g, 'The SQL engine crashed: '],
  [/Máy chấm SQL/g, 'SQL grader'],
  [/dữ liệu mẫu của đề lỗi: /g, 'problem error, the sample data failed: '],
  [/truy vấn kiểm không trả bảng/g, 'the check query returned no table'],
  // ── máy chủ, tệp chung ──
  [/Java chấm bằng máy chấm máy chủ, không chấm trong trình duyệt\./g, 'Java is graded on the server, not in the browser.'],
  [/Loại chấm "([^"]*)" chưa chạy được trong trình duyệt\./g, 'Problems of type "$1" cannot run in the browser yet.'],
  [/^Câu (\S*\d\S*)/g, 'Question $1'],
  [/^báo lỗi /g, 'raises '],
  [/ \(dòng (\S+)\)/g, ' (line $1)'],
  [/\(…\) {2}\/\/ đầu vào lớn, tự sinh/g, '(…)  // large input, generated'],
  [/lỗi biên dịch/g, 'compile error'],
  [/Máy chấm Java đang tắt hoặc mất kết nối — thử lại sau ít phút\. \(JavaScript và Python vẫn chấm ngay trong trình duyệt\.\)/g, 'The Java grader is off or unreachable. Try again in a few minutes. (JavaScript and Python are still graded in your browser.)'],
  [/Máy chấm Java chưa được bật trên máy chủ\./g, 'The Java grader is not enabled on the server.'],
  [/Bài này chưa chấm được bằng Java\./g, 'This problem cannot be graded in Java yet.'],
  [/Thiếu code Java \(tệp Solution\.java\)\./g, 'Java code is missing (Solution.java).'],
  [/Code quá dài \(tối đa ~200 KB\)\./g, 'Your code is too long (about 200 KB at most).'],
  [/Đề này không có kiểm mẫu — bấm Nộp để chấm\./g, 'This problem has no sample tests. Press Submit to grade it.'],
  [/Máy chấm Java đang khởi động lại — thử lại sau khoảng một phút\./g, 'The Java grader is restarting. Try again in about a minute.'],
  [/Máy chấm Java trả lời không hợp lệ \(chữ ký sai\)\./g, 'The Java grader sent an invalid reply (bad signature).'],
  [/Máy chấm Java trả lời hỏng\./g, 'The Java grader sent a broken reply.'],
  [/Máy chấm Java đang bận — thử lại sau ít phút\./g, 'The Java grader is busy. Try again in a few minutes.'],
  [/Máy chấm Java lỗi: /g, 'Java grader error: '],
  [/Hôm nay bạn đã chấm Java (\S+) lượt — mai chấm tiếp nhé \(JavaScript\/Python vẫn chấm trong trình duyệt\)\./g, 'You have used all $1 Java runs for today. Come back tomorrow (JavaScript and Python still run in your browser).'],
  // Java nhiều tệp, so chữ in ra (src/services/codeLab.mayChu.ts, 30/12/2026)
  [/Chưa chấm được bài này: máy chấm Java đang chạy bản cũ, chưa biết chấm bài nhiều tệp\. Đây không phải lỗi bài của bạn\. Bạn chạy trên máy rồi dán kết quả vào khung Kiểm bài để so nhé\./g, 'This one cannot be graded yet: the Java grader is an older version that does not know multi-file problems. Nothing is wrong with your code. Run it on your machine and paste the output into the check panel to compare.'],
  [/Máy chấm Java trả lời thiếu, chưa chấm được\. Bạn thử lại nhé\./g, 'The Java grader sent an incomplete reply, so nothing was graded. Please try again.'],
  [/Quá giờ: chương trình chưa chịu dừng\. Hay gặp nhất là vòng lặp vô tận, hoặc menu không đọc tới lựa chọn thoát\./g, 'Timed out: the program never stopped. Usually an endless loop, or a menu that never reads the exit choice.'],
  [/In ra quá nhiều \(trên 2 MB\): thường là vòng lặp vô tận vì hết dữ liệu nhập mà vẫn hỏi lại\./g, 'Printed too much (over 2 MB): usually an endless loop that keeps asking after the input has run out.'],
  [/Dùng quá bộ nhớ cho phép\./g, 'Used more memory than allowed.'],
  [/Chưa chạy, vì hai ca trước đã quá giờ\./g, 'Not run, because two earlier cases timed out.'],
  [/Chương trình dừng vì lỗi:/g, 'The program stopped with an error:'],
  [/^Tại: /g, 'At: '],
  [/^không rõ$/g, 'unknown'],
  [/Thiếu code Java \(các tệp \.java trong src\/\)\./g, 'Java code is missing (the .java files in src/).'],
  [/Quá nhiều tệp \(tối đa (\S+)\)\./g, 'Too many files (at most $1).'],
  [/Tên tệp ("[^"]*") không dùng được\. Tệp bài làm phải nằm trong src\/ và có đuôi \.java\./g, 'The file name $1 cannot be used. Your files must be in src/ and end in .java.'],
  [/Có hai tệp cùng tên ("[^"]*")\./g, 'Two files have the same name $1.'],
  [/quá giờ/g, 'timed out'],
  [/(^|[^\p{L}])lỗi: /gu, '$1error: '],
];

/** Mẫu dài thử trước, để mẫu ngắn (`nạp được`) không ăn mất một phần của câu dài. */
const MAU = [...BANG].sort((a, b) => b[0].source.length - a[0].source.length);

const CO_DAU = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
/** Mở đầu bằng những chữ này thì chắc chắn là lời của máy chấm, phần còn lại có thể là chữ trong bài của người học. */
const LOI_MAY = /^(ném |lỗi |Lỗi |Đã diệt|Còn sống|Test của bạn|Không nạp|Không tìm thấy|không ném lỗi|thiếu |module |Máy chấm |khung |Chương trình dừng vì lỗi|Tại: )/;

/**
 * Đang dùng tiếng Việt ⇒ trả nguyên câu. "Nhận được" có khi là DỮ LIỆU của bài (chữ trên trang, dòng in ra) chứ không phải lời máy
 * chấm: chữ trong "…" không đụng tới, và câu nào dịch xong vẫn còn tiếng Việt mà không mở đầu như lời máy chấm thì để nguyên.
 */
export function dichThongBao(m: string): string {
  if (ngonDich() === 'vi' || !CO_DAU.test(m)) return m;
  const i = m.indexOf('\n— ');
  const goc = i > 0 && !CO_DAU.test(m.slice(i).replace(/"[^"\n]*"/g, '')) ? m.slice(i + 3) : m; // máy chấm SQL ghi sẵn hai thứ tiếng
  const giu: string[] = [];
  const che = goc.replace(/"([^"\n]*)"/g, (tat, trong: string) => (CO_DAU.test(trong) ? `"\u0001${giu.push(trong) - 1}\u0001"` : tat));
  const xong = MAU.reduce((s, [r, en]) => s.replace(r, en), che);
  if (CO_DAU.test(xong) && !LOI_MAY.test(goc)) return goc;
  return xong.replace(/\u0001(\d+)\u0001/g, (_t, n) => giu[Number(n)]!);
}
