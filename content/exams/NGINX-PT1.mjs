/**
 * Nginx — Progress Test 1 (chương s00–s03).
 *
 * Đề tự soạn, bám sát `content/courses/nginx/s00…s03`. 30 câu trắc nghiệm +
 * 2 câu lập trình làm ngay trong phòng thi (chấm bằng AI theo rubric).
 *
 * ⚠️ MỌI đoạn terminal trong đề đều CHẠY THẬT ngày 10/09/2026, trên
 *   **nginx/1.27.5** (ảnh `nginx:1.27-alpine`, linux/arm64) chạy trong Docker
 *   Engine 29.5.3 trên macOS 25.6.0 / Apple M1 Max, cùng một upstream Node 22
 *   in lại nguyên văn đường dẫn và header nó nhận được. Mã trạng thái, thông
 *   báo lỗi, dòng error log và đường dẫn `$request_filename` đều là nguyên văn
 *   máy in ra, không phải trí nhớ. Container nháp đã `docker rm -f` sau khi đo.
 *
 * ⚠️ BỐN CHỖ MÁY KHÁC GIÁO TRÌNH, đã đo lại và ĐỀ THEO MÁY:
 *   • Giáo trình (1.2) nói `server_name www.*.com;` — dấu sao ở GIỮA — bị
 *     "Nginx từ chối lúc khởi động". ĐO THẬT: chỉ đúng khi cổng đó có TỪ HAI
 *     khối server trở lên. Với đúng MỘT khối trên cổng ấy, `nginx -t` báo
 *     **test is successful** và tiến trình khởi động bình thường — bảng băm
 *     tên chỉ được dựng (và tên chỉ được kiểm) khi có nhiều máy chủ ảo cùng
 *     cổng. Đề vì thế KHÔNG có câu nào dựa vào lời khẳng định "luôn bị từ
 *     chối".
 *   • Giáo trình (0.3) nói `default_server` là "cờ của socket". ĐO THẬT nó
 *     chặt hơn thế: viết `default_server;` thành một dòng riêng trong khối
 *     server cho ra `unknown directive "default_server"` — nó KHÔNG phải một
 *     directive, mà là tham số của chính dòng `listen`. Câu 11 ra theo đoạn
 *     terminal đó.
 *   • Giáo trình (3.1) chỉ đo bốn dạng `proxy_pass`. ĐO THẬT thêm ba dạng lệch
 *     dấu gạch chéo: `location /p4` + `proxy_pass http://up/;` cho upstream
 *     nhận `//nguoi/1` (gạch đôi), còn `location /p6/` + `proxy_pass
 *     http://up/moi;` cho `/moinguoi/1` (dính liền). Câu 32 dựng đúng bảy dòng
 *     đo được ấy.
 *   • Giáo trình (2.4) nói dấu gạch chéo cuối của `alias` là chuyện sống chết.
 *     ĐO THẬT: `location /a2` + `alias /www/kho/;` cho
 *     `$request_filename=/www/kho//ok.txt` — gạch ĐÔI, mà hệ tệp vẫn mở được
 *     nên request **200**. Chỉ dạng ngược lại (`location /a3/` +
 *     `alias /www/kho;` → `/www/khook.txt`) mới hỏng. Câu 21 phân biệt đúng
 *     hai ca đó thay vì nói chung chung là "thiếu dấu / thì hỏng".
 *
 * Phân bố vị trí đáp án (kiểm bằng lệnh dưới): A 7 · B 8 · C 8 · D 7.
 *   node -e "import('./content/exams/NGINX-PT1.mjs').then(m=>{const d={};m.default.exams[0].questions.filter(q=>!q.language).forEach(q=>q.correctIndexes.forEach(c=>d[c]=(d[c]||0)+1));console.log(d)})"
 *
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/NGINX-PT1.mjs --apply
 */
import { B, EX, code, c, RUBRIC_CODE, ptInstructions, mcq, codeQ } from './_lib/nginx-exam-kit.mjs';

export default {
  course: { slug: 'nginx' },
  exams: [
    {
      kind: 'FE',
      code: 'PT1',
      source: 'SAMPLE',
      sortOrder: 1,
      title: B(
        'Progress Test 1 — Chapters 0–3 (process model, server blocks, locations, reverse proxy)',
        'Kiểm tra tiến độ 1 — Chương 0–3 (mô hình tiến trình, khối server, location, reverse proxy)',
      ),
      description: B(
        'The first third of the Nginx course: what the master and workers each do, how a request finds a server block, the five-step location algorithm, and what actually reaches your application through a proxy_pass. 30 multiple-choice questions plus 2 coding questions you write here in the exam room.',
        'Một phần ba đầu của khoá Nginx: master và worker mỗi bên làm gì, một request tìm ra khối server bằng cách nào, thuật toán năm bước chọn location, và cái gì THỰC SỰ tới được ứng dụng qua một proxy_pass. 30 câu trắc nghiệm và 2 câu lập trình viết ngay trong phòng thi.',
      ),
      durationMinutes: 75,
      totalPoints: 10,
      passMark: 4,
      shuffleQuestions: false,
      shuffleOptions: false,
      isPublished: true,
      instructions: ptInstructions(1, '0–3'),
      questions: [

        /* ── Chương 0 — bài toán, tiến trình, cấu hình đầu tiên (6 câu) ── */

        // q1 · đáp án 2
        mcq({
          prompt: B(
            'You put Nginx in front of an API that used to be reached directly. What happens to the latency of ONE ordinary API request?',
            'Bạn đặt Nginx trước một API vốn được gọi thẳng. Độ trễ của MỘT lời gọi API bình thường thay đổi thế nào?',
          ),
          options: [
            B(
              'It drops noticeably, because Nginx is written in C and handles connections faster than an app runtime does',
              'Giảm rõ rệt, vì Nginx viết bằng C nên xử lý và chuyển tiếp request nhanh hơn tốc độ ứng dụng tự nhận kết nối',
            ),
            B(
              'It stays identical: Nginx streams the raw TCP bytes straight through without adding measurable overhead',
              'Không đổi: Nginx chỉ đẩy thẳng các byte TCP qua lại chứ không thêm độ trễ nào đủ để đo được',
            ),
            B(
              'It rises slightly from the extra hop; the real win is offloading TLS, static files, and slow clients',
              'Tăng nhẹ vì thêm một chặng; lợi ích thật là gánh hộ TLS, tệp tĩnh và kết nối chậm cho ứng dụng',
            ),
            B(
              'It drops only when proxy caching is on, and otherwise stays identical to calling the API directly',
              'Chỉ giảm khi bật bộ đệm proxy, còn bình thường thì y hệt như gọi thẳng vào API',
            ),
          ],
          correct: 2,
          explanation: EX(
            'A proxied request is always slower than a direct one — the extra hop is real and measurable. What you buy is that the process running your business logic stops holding thousands of slow sockets, stops terminating TLS and stops reading files off disk. The course measurement makes the same point from the other side: sequentially Nginx and Node were 364 ms against 474 ms, but at fifty concurrent clients the gap roughly doubled, and Nginx did it in 8.7 MB of memory against 169 MB.',
            'Một request đi qua proxy thì LUÔN chậm hơn đi thẳng — cái chặng thêm vào là có thật và đo được. Cái bạn mua được là: tiến trình đang chạy logic nghiệp vụ của bạn thôi phải giữ hàng nghìn socket chậm, thôi phải kết thúc TLS và thôi phải đọc tệp từ đĩa. Phép đo trong giáo trình nói đúng điều đó từ phía ngược lại: chạy tuần tự thì Nginx và Node là 364 ms so với 474 ms, nhưng ở năm mươi client đồng thời khoảng cách rộng ra gần gấp đôi, và Nginx làm việc đó trong 8,7 MB bộ nhớ so với 169 MB.',
          ),
        }),

        // q2 · đáp án 1
        mcq({
          prompt: B(
            'A site serves files from <code>/home/cuong/www</code>. The error log says <code>13: Permission denied</code>, yet <code>cat</code> on the file as root works. What is the most likely cause?',
            'Một site phục vụ tệp từ <code>/home/cuong/www</code>. Error log ghi <code>13: Permission denied</code>, trong khi <code>cat</code> tệp đó bằng root vẫn được. Nguyên nhân khả dĩ nhất là gì?',
          ),
          options: [
            B(
              'The file is corrupt or fails a read check, and Nginx reports disk errors as permission denied',
              'Tệp bị hỏng hoặc gặp lỗi đọc đĩa, và Nginx báo mọi lỗi đọc hệ tệp dưới dạng lỗi quyền truy cập',
            ),
            B(
              'The unprivileged worker needs read on the file and execute on every parent directory',
              'Worker không đặc quyền cần quyền đọc trên tệp và quyền thực thi trên mọi thư mục cha',
            ),
            B(
              'The master process failed to bind the listening port, so it never opened the document root directory at all',
              'Tiến trình master không chiếm được cổng lắng nghe nên chưa từng mở thư mục gốc tài liệu cho worker',
            ),
            B(
              'SELinux is the only layer that returns errno 13, so Unix file modes are irrelevant here',
              'Chỉ SELinux mới sinh ra mã lỗi 13, nên quyền tệp và thư mục Unix ở đây không liên quan',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The master runs as root and can read anything, but it serves nothing. Every file is opened by a worker running as <code>nginx</code>, <code>www-data</code> or <code>nobody</code>, and the check is not only on the file: the worker needs the execute bit on <code>/home</code>, on <code>/home/cuong</code> and on <code>/home/cuong/www</code> as well. That is why document roots under a home directory fail so often while the same tree under <code>/srv</code> works. Test it as the worker user, not as yourself.',
            'Master chạy bằng root và đọc được mọi thứ, nhưng nó không phục vụ gì cả. Mọi tệp đều do một worker chạy bằng <code>nginx</code>, <code>www-data</code> hay <code>nobody</code> mở, và phép kiểm không chỉ nằm ở bản thân tệp: worker còn cần bit thực thi trên <code>/home</code>, trên <code>/home/cuong</code> và trên <code>/home/cuong/www</code> nữa. Đó là lý do thư mục gốc tài liệu đặt dưới thư mục nhà hay hỏng đến thế, còn cùng cây đó đặt dưới <code>/srv</code> thì chạy. Hãy thử bằng chính người dùng worker, đừng thử bằng chính bạn.',
          ),
        }),

        // q3 · đáp án 3
        mcq({
          prompt: B(
            'Log rotation renames <code>access.log</code> to <code>access.log.1</code>, creates a fresh empty <code>access.log</code>, and deletes old rotated files after a few days. A week later <code>access.log</code> is still empty and no recent logs are on disk, although the site works. What is missing?',
            'Kịch bản xoay log đổi tên <code>access.log</code> thành <code>access.log.1</code>, tạo một tệp <code>access.log</code> mới rỗng, và xoá các tệp xoay cũ sau vài ngày. Một tuần sau <code>access.log</code> vẫn rỗng và không còn log gần đây trên đĩa, dù site vẫn chạy. Thiếu cái gì?',
          ),
          options: [
            B(
              'A <code>systemctl restart nginx</code> after rotation, since log paths are read only at startup',
              'Lệnh <code>systemctl restart nginx</code> sau mỗi lần xoay, vì đường dẫn log chỉ đọc lúc khởi động',
            ),
            B(
              'Re-declaring <code>access_log</code> in the config, since renaming the file turns logging off',
              'Khai lại chỉ thị <code>access_log</code> trong cấu hình, vì đổi tên tệp sẽ tắt hẳn việc ghi log',
            ),
            B(
              'Nothing is missing: Nginx polls the log path and switches to the new file on its own',
              'Không thiếu gì: Nginx tự kiểm tra đường dẫn và tự động chuyển sang ghi tệp log mới',
            ),
            B(
              '<code>nginx -s reopen</code> — Nginx keeps writing to the old rotated inode until told to reopen its logs',
              'Tín hiệu <code>nginx -s reopen</code> — Nginx vẫn ghi vào inode cũ đã xoay cho tới khi được báo mở lại tệp',
            ),
          ],
          correct: 3,
          explanation: EX(
            'A rename does not close a file descriptor. Nginx holds the original log inode open, so after the rename it keeps writing into <code>access.log.1</code> — and once rotation deletes or overwrites that rotated file, Nginx keeps writing to an unlinked inode (invisible by filename and still consuming disk space) while the new <code>access.log</code> stays empty. <code>nginx -s reopen</code> makes it close and reopen every log by path, which is why distribution logrotate snippets end with that signal. A full <code>restart</code> would also reopen logs but drops every in-flight connection.',
            'Đổi tên KHÔNG đóng một file descriptor. Nginx vẫn giữ inode của tệp log cũ đang mở nên sau khi đổi tên nó tiếp tục ghi vào <code>access.log.1</code> — và khi kịch bản xoay xoá hoặc ghi đè tệp cũ đó, Nginx vẫn ghi vào một inode đã mất liên kết tên (không thấy trong thư mục nhưng vẫn tốn dung lượng đĩa), còn tệp <code>access.log</code> mới thì cứ rỗng. <code>nginx -s reopen</code> bảo nó đóng rồi mở lại mọi tệp log theo ĐƯỜNG DẪN, nên đoạn logrotate cho Nginx luôn kết thúc bằng tín hiệu đó. Một lệnh <code>restart</code> đầy đủ cũng mở lại log, nhưng đánh đổi bằng việc làm đứt mọi kết nối đang bay.',
          ),
        }),

        // q4 · đáp án 2
        mcq({
          prompt: B(
            'A production server has a dozen files under <code>sites-enabled</code> and you need to know which file a setting is really coming from. Which command answers that?',
            'Một máy chủ production có cả chục tệp dưới <code>sites-enabled</code> và bạn cần biết một thiết lập THẬT SỰ tới từ tệp nào. Câu lệnh nào trả lời được?',
          ),
          options: [
            B(
              '<code>nginx -v</code> — prints the build version and active config file path',
              '<code>nginx -v</code> — in ra bản dựng và đường dẫn tệp cấu hình đang dùng',
            ),
            B(
              '<code>nginx -t</code> — tests syntax and lists every parsed file in load order',
              '<code>nginx -t</code> — kiểm cú pháp và liệt kê mọi tệp đã đọc theo thứ tự nạp',
            ),
            B(
              '<code>nginx -s dump</code> — signals the master to write every merged include into the error log',
              '<code>nginx -s dump</code> — gửi tín hiệu để master ghi toàn bộ các khối include đã gộp ra error log',
            ),
            B(
              '<code>nginx -T</code> — tests and dumps every loaded file with a <code># configuration file</code> header',
              '<code>nginx -T</code> — kiểm và in từng tệp đã nạp kèm dòng tiêu đề <code># configuration file</code>',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Lower-case <code>-t</code> tests and prints two lines; upper-case <code>-T</code> tests AND dumps every loaded configuration file to standard output. The <code>include</code> lines stay as written in the main file, and each included file is printed in full under a <code># configuration file …</code> header showing its exact path. That is the only honest answer to "what is actually running", and the first command to run on an unfamiliar host. <code>nginx -v</code> prints the version; <code>-s</code> only takes <code>stop</code>, <code>quit</code>, <code>reload</code> and <code>reopen</code>.',
            'Chữ <code>-t</code> thường thì kiểm và in ra hai dòng; chữ <code>-T</code> HOA thì vừa kiểm VỪA in toàn bộ từng tệp cấu hình đã nạp ra đầu ra chuẩn. Dòng <code>include</code> trong tệp chính vẫn giữ nguyên, còn mỗi tệp được nạp sẽ được in riêng bên dưới dòng tiêu đề <code># configuration file …</code> ghi rõ đường dẫn. Đó là câu trả lời trung thực duy nhất cho "cái gì đang thật sự chạy", và là lệnh đầu tiên nên gõ trên một máy lạ. <code>nginx -v</code> in phiên bản; còn <code>-s</code> chỉ nhận <code>stop</code>, <code>quit</code>, <code>reload</code> và <code>reopen</code>.',
          ),
        }),

        // q5 · đáp án 0
        mcq({
          prompt: B(
            'Three URLs on one server block, measured on nginx/1.27.5. Which rule produces all three lines?' + code(
              'server {\n' +
              '  listen 8085;\n' +
              '  add_header X-Server   "S"       always;\n' +
              '  add_header X-Bao-Mat  "nosniff" always;\n' +
              '  location /thua  { return 200 "thua"; }\n' +
              '  location /ghide { add_header X-Rieng "R" always; return 200 "ghide"; }\n' +
              '  location /anh   { expires 7d; return 200 "anh"; }\n' +
              '}\n\n' +
              '--- /thua ---            --- /ghide ---       --- /anh ---\n' +
              'X-Server: S              X-Rieng: R           Expires: Thu, 17 Sep 2026 ...\n' +
              'X-Bao-Mat: nosniff                            Cache-Control: max-age=604800\n' +
              '                                              X-Server: S\n' +
              '                                              X-Bao-Mat: nosniff',
            ),
            'Ba URL trên cùng một khối server, đo trên nginx/1.27.5. Luật nào sinh ra cả ba dòng?' + code(
              'server {\n' +
              '  listen 8085;\n' +
              '  add_header X-Server   "S"       always;\n' +
              '  add_header X-Bao-Mat  "nosniff" always;\n' +
              '  location /thua  { return 200 "thua"; }\n' +
              '  location /ghide { add_header X-Rieng "R" always; return 200 "ghide"; }\n' +
              '  location /anh   { expires 7d; return 200 "anh"; }\n' +
              '}\n\n' +
              '--- /thua ---            --- /ghide ---       --- /anh ---\n' +
              'X-Server: S              X-Rieng: R           Expires: Thu, 17 Sep 2026 ...\n' +
              'X-Bao-Mat: nosniff                            Cache-Control: max-age=604800\n' +
              '                                              X-Server: S\n' +
              '                                              X-Bao-Mat: nosniff',
            ),
          ),
          options: [
            B(
              'List directives inherit only when the child declares none; adding one replaces the whole inherited list',
              'Chỉ thị danh sách chỉ thừa hưởng khi khối con không khai thêm; khai một mục là thay thế cả danh sách',
            ),
            B(
              'Headers merge from server to location, and <code>/ghide</code> lost two only because <code>always</code> works at server level',
              'Các header được gộp từ server xuống location, còn <code>/ghide</code> mất hai cái vì <code>always</code> chỉ chạy ở tầng server',
            ),
            B(
              'Only the final <code>add_header</code> written anywhere in the file takes effect for the whole server',
              'Chỉ dòng <code>add_header</code> viết sau cùng ở bất kỳ đâu trong tệp mới có tác dụng cho cả server',
            ),
            B(
              '<code>return</code> drops inherited headers, whereas <code>expires</code> forces Nginx to keep server-level headers',
              '<code>return</code> vứt bỏ header thừa hưởng, còn <code>expires</code> buộc Nginx giữ lại các header ở tầng server',
            ),
          ],
          correct: 0,
          explanation: EX(
            'This is the inheritance rule that explains most of "I set it and it does nothing". Scalar directives such as <code>root</code> behave as expected — the nearest one wins. List-valued ones (<code>add_header</code>, <code>proxy_set_header</code>, <code>fastcgi_param</code>) are inherited by REPLACEMENT: <code>/ghide</code> declared one header and lost both server-level ones, while <code>/anh</code> declared none and kept them (the two cache headers there come from <code>expires</code>, not from an <code>add_header</code>). Nothing warns you, and <code>nginx -t</code> is perfectly happy. The fix is a snippet file you <code>include</code> in every block that adds a header of its own.',
            'Đây chính là luật thừa hưởng giải thích phần lớn những lần "tôi đặt rồi mà nó chẳng có tác dụng gì". Chỉ thị vô hướng như <code>root</code> thì hành xử đúng như trông đợi — cái gần nhất thắng. Còn chỉ thị dạng danh sách (<code>add_header</code>, <code>proxy_set_header</code>, <code>fastcgi_param</code>) thì thừa hưởng theo kiểu THAY THẾ: <code>/ghide</code> khai một header và mất cả hai cái ở tầng server, còn <code>/anh</code> không khai cái nào nên giữ được (hai header cache ở đó là do <code>expires</code> sinh ra chứ không phải <code>add_header</code>). Không có cảnh báo nào, và <code>nginx -t</code> hoàn toàn hài lòng. Cách sửa là một tệp snippet rồi <code>include</code> vào mọi khối có add_header của riêng nó.',
          ),
        }),

        // q6 · đáp án 1
        mcq({
          prompt: B(
            'A missing semicolon, measured on nginx/1.27.5. What does the error message tell you?' + code(
              'events{} http{ server { listen 80   <- dong 1, THIEU dau cham phay\n' +
              '  server_name a.com;                <- dong 2\n' +
              '\n' +
              '$ nginx -t -c /tmp/t.conf\n' +
              'nginx: [emerg] invalid parameter "server_name" in /tmp/t.conf:2\n' +
              'nginx: configuration file /tmp/t.conf test failed',
            ),
            'Một dấu chấm phẩy bị thiếu, đo trên nginx/1.27.5. Thông báo lỗi này nói lên điều gì?' + code(
              'events{} http{ server { listen 80   <- dong 1, THIEU dau cham phay\n' +
              '  server_name a.com;                <- dong 2\n' +
              '\n' +
              '$ nginx -t -c /tmp/t.conf\n' +
              'nginx: [emerg] invalid parameter "server_name" in /tmp/t.conf:2\n' +
              'nginx: configuration file /tmp/t.conf test failed',
            ),
          ),
          options: [
            B(
              '<code>server_name</code> is not allowed inside a <code>server</code> block, so you must move it directly into the <code>http</code> context',
              '<code>server_name</code> không được đặt trong khối <code>server</code>, nên bạn phải chuyển nó lên trực tiếp trong tầng <code>http</code>',
            ),
            B(
              'The reported line is AFTER the real bug: the parser kept reading <code>listen</code> and hit <code>server_name</code>',
              'Dòng bị báo nằm SAU chỗ sai thật: bộ phân tích vẫn đọc dở <code>listen</code> rồi đụng phải <code>server_name</code>',
            ),
            B(
              'The domain <code>a.com</code> is rejected because it cannot resolve in DNS during <code>nginx -t</code>',
              'Tên miền <code>a.com</code> bị từ chối vì không phân giải được DNS trong lúc chạy <code>nginx -t</code>',
            ),
            B(
              'Nginx counts lines from zero, so line 2 in the message points to the first physical line',
              'Nginx đánh số dòng từ 0, nên dòng 2 trong thông báo thật ra chỉ vào dòng đầu tiên của tệp',
            ),
          ],
          correct: 1,
          explanation: EX(
            'A directive ends at its semicolon, so without one the parser keeps consuming tokens as arguments of the previous directive. It only notices something is wrong when it reaches a token that cannot be a parameter — which is on the NEXT line. This is the single most confusing message Nginx produces: when the line named in the error looks perfectly correct, read the line above it. The same shape appears with a missing closing brace, where the error is reported at the end of the file.',
            'Một chỉ thị kết thúc ở dấu chấm phẩy của nó, nên khi thiếu dấu đó thì bộ phân tích cứ nuốt tiếp các từ như tham số của chỉ thị trước. Nó chỉ nhận ra có gì sai khi gặp một từ không thể là tham số — mà từ đó nằm ở dòng SAU. Đây là thông báo dễ gây rối nhất mà Nginx sinh ra: khi cái dòng bị nêu tên trong lỗi trông hoàn toàn đúng thì hãy đọc dòng NGAY TRÊN nó. Hình dạng y hệt cũng xuất hiện khi thiếu dấu ngoặc nhọn đóng, lúc đó lỗi bị báo ở cuối tệp.',
          ),
        }),

        /* ── Chương 1 — request tìm ra khối server (8 câu) ─────────────── */

        // q7 · đáp án 2
        mcq({
          prompt: B(
            'One block says <code>listen 8080;</code> and another says <code>listen 127.0.0.1:8080;</code>. A connection arrives on <code>127.0.0.1:8080</code>. What happens first?',
            'Một khối viết <code>listen 8080;</code> và khối kia viết <code>listen 127.0.0.1:8080;</code>. Một kết nối tới trên <code>127.0.0.1:8080</code>. Chuyện gì xảy ra TRƯỚC?',
          ),
          options: [
            B(
              'The <code>Host</code> header is matched against both blocks right away, and whichever <code>server_name</code> matches decides',
              'Header <code>Host</code> được so ngay với cả hai khối, rồi khối nào có <code>server_name</code> khớp tốt hơn sẽ quyết định',
            ),
            B(
              'The block written first in the configuration file wins, because listen groups are resolved in file order',
              'Khối viết trước trong tệp cấu hình thắng, vì mọi nhóm listen đều được giải quyết theo thứ tự đọc tệp',
            ),
            B(
              'Only <code>127.0.0.1:8080</code> blocks are candidates; the specific address beats the wildcard',
              'Chỉ các khối <code>127.0.0.1:8080</code> làm ứng viên; địa chỉ cụ thể thắng khối đại diện',
            ),
            B(
              'Nginx refuses to start with an error, because two blocks cannot bind overlapping addresses on one port',
              'Nginx báo lỗi và từ chối khởi động, vì hai khối không được phép lắng nghe chồng lấn trên cùng một cổng',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Server selection has two stages and almost every explanation skips the first. Stage one is the SOCKET: the address and port the connection was accepted on select a group of candidate blocks, and a specific address beats the wildcard for that port. Only inside that group does stage two compare <code>Host</code> against <code>server_name</code>. So a request landing on the wrong site is very often a request that never reached the right <code>listen</code> at all — which is why you read a configuration by port (<code>nginx -T | grep -E "listen|server_name"</code>) rather than by file.',
            'Việc chọn khối server có HAI khâu và gần như mọi lời giải thích đều bỏ qua khâu đầu. Khâu một là SOCKET: địa chỉ và cổng mà kết nối được nhận vào sẽ chọn ra một NHÓM khối ứng viên, và địa chỉ cụ thể thắng địa chỉ đại diện trên cùng cổng đó. Chỉ BÊN TRONG nhóm ấy khâu hai mới đem <code>Host</code> so với <code>server_name</code>. Nên một request rơi nhầm site rất thường là một request chưa từng chạm tới đúng dòng <code>listen</code> — và đó là lý do bạn đọc cấu hình theo CỔNG (<code>nginx -T | grep -E "listen|server_name"</code>) chứ không đọc theo tệp.',
          ),
        }),

        // q8 · đáp án 1
        mcq({
          prompt: B(
            'Five blocks on port 8087, measured on nginx/1.27.5. Explain the <code>may42.vd.com</code> row.' + code(
              'server { listen 8087;                server_name mot.vd.com;              -> 1 EXACT }\n' +
              'server { listen 8087;                server_name *.vd.com;                -> 2 WILD-DAU }\n' +
              'server { listen 8087;                server_name www.vd.*;                -> 3 WILD-CUOI }\n' +
              'server { listen 8087;                server_name ~^may(\\d+)\\.vd\\.com$;    -> 4 REGEX }\n' +
              'server { listen 8087 default_server; server_name khac.vd.org;             -> 5 MAC DINH }\n' +
              '\n' +
              'Host: mot.vd.com      -> 1 EXACT\n' +
              'Host: batky.vd.com    -> 2 WILD-DAU\n' +
              'Host: www.vd.net      -> 3 WILD-CUOI\n' +
              'Host: may42.vd.com    -> 2 WILD-DAU        <- KHONG phai khoi regex\n' +
              'Host: khong-khop.com  -> 5 MAC DINH',
            ),
            'Năm khối trên cổng 8087, đo trên nginx/1.27.5. Hãy giải thích dòng <code>may42.vd.com</code>.' + code(
              'server { listen 8087;                server_name mot.vd.com;              -> 1 EXACT }\n' +
              'server { listen 8087;                server_name *.vd.com;                -> 2 WILD-DAU }\n' +
              'server { listen 8087;                server_name www.vd.*;                -> 3 WILD-CUOI }\n' +
              'server { listen 8087;                server_name ~^may(\\d+)\\.vd\\.com$;    -> 4 REGEX }\n' +
              'server { listen 8087 default_server; server_name khac.vd.org;             -> 5 MAC DINH }\n' +
              '\n' +
              'Host: mot.vd.com      -> 1 EXACT\n' +
              'Host: batky.vd.com    -> 2 WILD-DAU\n' +
              'Host: www.vd.net      -> 3 WILD-CUOI\n' +
              'Host: may42.vd.com    -> 2 WILD-DAU        <- KHONG phai khoi regex\n' +
              'Host: khong-khop.com  -> 5 MAC DINH',
            ),
          ),
          options: [
            B(
              'The regex syntax is invalid — Nginx only routes to a regex <code>server_name</code> when capture groups are named',
              'Cú pháp regex bị sai — Nginx chỉ định tuyến vào khối <code>server_name</code> regex khi nhóm bắt đã được đặt tên',
            ),
            B(
              'Nginx ranks by kind, not specificity: leading wildcards beat regexes, so <code>*.vd.com</code> shadows the regex',
              'Nginx xếp theo loại chứ không theo độ cụ thể: đại diện đầu thắng regex, nên <code>*.vd.com</code> che khuất khối regex',
            ),
            B(
              'The wildcard block appears earlier in the file, and among all matching <code>server_name</code> blocks the first one always wins',
              'Khối đại diện viết phía trên trong tệp, và giữa mọi khối <code>server_name</code> cùng khớp thì khối viết trước luôn thắng',
            ),
            B(
              'Regex <code>server_name</code> blocks are only evaluated as a fallback when no <code>Host</code> header is sent',
              'Khối <code>server_name</code> regex chỉ được xét làm phương án dự phòng khi request không gửi header <code>Host</code>',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Four levels, checked in sequence, first hit ends the search: exact name, then leading wildcard <code>*.vd.com</code>, then trailing wildcard <code>www.vd.*</code>, then regular expressions. People expect the "more precise" pattern to win, and Nginx simply does not rank that way. The practical consequence is that a catch-all <code>*.example.com</code> silently swallows every regex block for that domain — the block is right there in the file and never runs. If a regex must win, remove the wildcard that shadows it. Note the last row too: an unmatched Host is not an error, it goes to the port\'s default server.',
            'Bốn mức, xét lần lượt, hễ trúng là dừng: tên chính xác, rồi đại diện ở ĐẦU <code>*.vd.com</code>, rồi đại diện ở CUỐI <code>www.vd.*</code>, rồi mới tới biểu thức chính quy. Người ta trông đợi mẫu "chính xác hơn" sẽ thắng, còn Nginx đơn giản là không xếp hạng theo kiểu đó. Hệ quả thực tế: một khối bắt-tất <code>*.example.com</code> âm thầm nuốt trọn mọi khối regex của tên miền ấy — khối đó nằm sờ sờ trong tệp mà không bao giờ chạy. Muốn regex thắng thì phải bỏ cái đại diện đang che nó. Cũng để ý dòng cuối: một Host không khớp KHÔNG phải lỗi, nó đi tới máy chủ mặc định của cổng đó.',
          ),
        }),

        // q9 · đáp án 3
        mcq({
          prompt: B(
            'Same five blocks. Three more hosts were sent, revealing two more rules.' + code(
              'Host: vd.com          -> 5 MAC DINH\n' +
              'Host: MOT.VD.COM      -> 1 EXACT\n' +
              'Host: mot.vd.com.     -> 1 EXACT',
            ) + 'Which reading is correct?',
            'Vẫn năm khối đó. Thêm ba Host nữa được gửi lên, lộ ra thêm hai luật.' + code(
              'Host: vd.com          -> 5 MAC DINH\n' +
              'Host: MOT.VD.COM      -> 1 EXACT\n' +
              'Host: mot.vd.com.     -> 1 EXACT',
            ) + 'Cách đọc nào ĐÚNG?',
          ),
          options: [
            B(
              '<code>vd.com</code> fell back to default because wildcard names are disabled once a regex block shares the port',
              '<code>vd.com</code> rơi về mặc định vì mọi tên đại diện đều bị tắt hễ có khối regex nằm cùng cổng đó',
            ),
            B(
              'The uppercase and trailing-dot rows prove Nginx compares raw header bytes, so both matched only by luck',
              'Hai dòng chữ hoa và dấu chấm cuối cho thấy Nginx so byte thô của header, nên cả hai chỉ khớp ngẫu nhiên',
            ),
            B(
              'All three rows point to one rule: only an exact string match can ever select a <code>server_name</code>',
              'Cả ba dòng cùng chỉ một luật: chỉ chuỗi gõ khớp y hệt từng ký tự mới chọn được một <code>server_name</code>',
            ),
            B(
              '<code>*.vd.com</code> needs a subdomain label, so it misses bare <code>vd.com</code>; Nginx also lowercases Host and strips a trailing dot',
              '<code>*.vd.com</code> cần ít nhất một nhãn con nên không khớp tên gốc <code>vd.com</code>; Nginx cũng hạ chữ thường và bỏ dấu chấm cuối',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Two separate rules, both measured. A leading wildcard <code>*.vd.com</code> matches one or more subdomain labels (such as <code>a.vd.com</code> or <code>a.b.vd.com</code>), so it does not match the bare apex <code>vd.com</code> — a site that needs both writes <code>server_name vd.com *.vd.com;</code> (or the shorthand <code>.vd.com</code>), and forgetting that is why an apex domain sometimes lands on the default server. Separately, Nginx normalises the Host before comparing: it lowercases it, strips the port, and drops the trailing dot of a fully-qualified name. That is why you never list case variants, and why a hand-written comparison against <code>$http_host</code> is worse than letting <code>server_name</code> do the matching.',
            'Hai luật riêng biệt, cả hai đều đã đo. Đại diện ở đầu <code>*.vd.com</code> khớp từ một nhãn con trở lên (như <code>a.vd.com</code> hay <code>a.b.vd.com</code>) chứ không khớp chính tên miền gốc <code>vd.com</code> — một site cần cả hai thì viết <code>server_name vd.com *.vd.com;</code> (hoặc viết gọn <code>.vd.com</code>), và quên điều đó chính là lý do tên miền gốc thỉnh thoảng rơi vào máy chủ mặc định. Riêng chuyện thứ hai: Nginx chuẩn hoá Host trước khi so — hạ chữ thường, cắt cổng, và bỏ dấu chấm cuối của tên đầy đủ. Vì thế bạn không bao giờ phải liệt kê các biến thể hoa thường, và vì thế một phép so tự viết với <code>$http_host</code> luôn tệ hơn là để <code>server_name</code> làm việc đó.',
          ),
        }),

        // q10 · đáp án 0
        mcq({
          prompt: B(
            'This block was written to be the catch-all for port 80. Measured on nginx/1.27.5, it does not start. Why?' + code(
              'server {\n' +
              '  listen 80;\n' +
              '  default_server;\n' +
              '  server_name _;\n' +
              '  return 444;\n' +
              '}\n' +
              '\n' +
              '$ nginx -t -c /tmp/t.conf\n' +
              'nginx: [emerg] unknown directive "default_server" in /tmp/t.conf:74',
            ),
            'Khối này được viết để làm khối bắt-tất cho cổng 80. Đo trên nginx/1.27.5, nó không khởi động được. Vì sao?' + code(
              'server {\n' +
              '  listen 80;\n' +
              '  default_server;\n' +
              '  server_name _;\n' +
              '  return 444;\n' +
              '}\n' +
              '\n' +
              '$ nginx -t -c /tmp/t.conf\n' +
              'nginx: [emerg] unknown directive "default_server" in /tmp/t.conf:74',
            ),
          ),
          options: [
            B(
              '<code>default_server</code> is a <code>listen</code> parameter, not a directive: write <code>listen 80 default_server;</code>',
              '<code>default_server</code> là tham số của <code>listen</code> chứ không phải chỉ thị: viết <code>listen 80 default_server;</code>',
            ),
            B(
              'The directive is valid, but it needs <code>ngx_http_default_module</code>, which was left out of this build',
              'Chỉ thị này có thật nhưng cần module <code>ngx_http_default_module</code>, vốn không được biên dịch vào bản này',
            ),
            B(
              'It must appear before <code>listen</code>, because directives inside a <code>server</code> block are order-sensitive',
              'Nó phải viết phía trên <code>listen</code>, vì thứ tự các chỉ thị bên trong khối <code>server</code> là bắt buộc',
            ),
            B(
              '<code>server_name _;</code> conflicts with <code>default_server;</code>, and removing the underscore line fixes it',
              '<code>server_name _;</code> xung đột với <code>default_server;</code>, nên chỉ cần xoá dòng gạch dưới là chạy được',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The flag belongs to the listening SOCKET, not to the block, which is why it is written on the <code>listen</code> line — and the same is true of <code>ssl</code>, <code>http2</code> and <code>reuseport</code>. Two consequences follow. Only ONE block per <code>address:port</code> may carry it, and a second one is a startup error (<code>a duplicate default server for 0.0.0.0:80</code>). And a dual-stack server needs it on both the IPv4 and the IPv6 <code>listen</code> lines of the same block. Note also that <code>server_name _;</code> is not special syntax — it is simply a name no real Host can equal, so the block is only ever reached through the flag.',
            'Cái cờ này thuộc về SOCKET đang nghe chứ không thuộc về khối, nên nó được viết ngay trên dòng <code>listen</code> — và <code>ssl</code>, <code>http2</code>, <code>reuseport</code> cũng vậy. Hai hệ quả đi kèm. CHỈ MỘT khối cho mỗi cặp <code>địa chỉ:cổng</code> được mang nó, cái thứ hai là lỗi khởi động (<code>a duplicate default server for 0.0.0.0:80</code>). Và một máy chủ hai ngăn xếp cần cờ đó trên CẢ dòng <code>listen</code> IPv4 lẫn dòng IPv6 của cùng khối. Cũng để ý <code>server_name _;</code> không phải cú pháp đặc biệt gì — nó chỉ là một cái tên mà không Host thật nào bằng được, nên khối đó chỉ tới được qua cái cờ kia.',
          ),
        }),

        // q11 · đáp án 2
        mcq({
          prompt: B(
            'A layout has one file per site under <code>sites-enabled</code>, loaded by <code>include .../*.conf</code>. The catch-all block in <code>00-default.conf</code> has no <code>default_server</code> flag but returns 444, and unknown hosts are refused. Someone renames the file to <code>99-default.conf</code> during a tidy-up. What changes?',
            'Một bố cục có mỗi site một tệp dưới <code>sites-enabled</code>, nạp bằng <code>include .../*.conf</code>. Khối bắt-tất trong <code>00-default.conf</code> không mang cờ <code>default_server</code> nhưng trả về 444, và các host lạ bị từ chối. Ai đó đổi tên tệp thành <code>99-default.conf</code> trong một lần dọn dẹp. Điều gì thay đổi?',
          ),
          options: [
            B(
              'Nothing changes — an <code>include</code> glob sorts server blocks by <code>server_name</code> rather than by filename',
              'Không có gì đổi — lệnh <code>include</code> theo glob luôn sắp các khối theo <code>server_name</code> chứ không theo tên tệp',
            ),
            B(
              'Nginx refuses to reload with an error, because any catch-all 444 block is required to load first',
              'Nginx báo lỗi và từ chối reload, vì mọi khối bắt-tất trả 444 đều bắt buộc phải được nạp đầu tiên',
            ),
            B(
              'Whichever block now loads first becomes the port default, so unknown hosts hit a real site instead',
              'Khối nào giờ nạp đầu tiên sẽ thành mặc định của cổng, nên các host lạ rơi thẳng vào một site thật',
            ),
            B(
              'Unknown hosts start receiving 404 from Nginx, because no block claims their <code>Host</code> header any longer',
              'Các host lạ bắt đầu nhận mã 404 từ Nginx, vì không còn khối server nào chịu nhận header <code>Host</code> của chúng',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Every port always has a default server — you only choose whether it is deliberate. Without the flag, the default is the block that loads first, and <code>include</code> with a glob loads in sorted order, so the default is decided by alphabetical accident. Renaming one file makes another site the fallback: an unknown or forged Host stops being refused and starts being answered — often with a redirect to your apex, which quietly makes your site answer for names you never registered. No directive changed, no error appeared, and <code>nginx -t</code> was happy, because the configuration was fine; it just did something else. Declare <code>default_server</code> explicitly on every listen group.',
            'Mọi cổng LUÔN có một máy chủ mặc định — bạn chỉ chọn được nó có phải chủ ý hay không. Không có cờ thì mặc định là khối được nạp ĐẦU TIÊN, mà <code>include</code> với glob thì nạp theo thứ tự đã sắp, nên máy chủ mặc định được quyết bởi một tai nạn bảng chữ cái. Đổi tên một tệp là một site khác thành nơi dự phòng: một Host lạ hoặc giả mạo thôi bị từ chối và bắt đầu được trả lời — thường là bằng một cú chuyển hướng về trang gốc, khiến site của bạn âm thầm trả lời thay cho những cái tên bạn chưa từng đăng ký. Không chỉ thị nào đổi, không lỗi nào hiện ra, và <code>nginx -t</code> vẫn hài lòng vì cấu hình đúng thật; chỉ là nó làm một việc khác. Hãy khai <code>default_server</code> tường minh cho MỖI nhóm listen.',
          ),
        }),

        // q12 · đáp án 1
        mcq({
          prompt: B(
            'One request, one block with no <code>server_name</code> of its own, measured on nginx/1.27.5.' + code(
              "$ curl -H 'Host: KE-GIA.com:9999' 'http://127.0.0.1:8091/bien/x?a=1'\n" +
              'host=[ke-gia.com]  http_host=[KE-GIA.com:9999]  server_name=[]\n' +
              'scheme=[http]      uri=[/bien/x]                req=[/bien/x?a=1]',
            ) + 'Which variable may safely be put into a <code>Location</code> header you send back?',
            'Một request, một khối không có <code>server_name</code> của riêng nó, đo trên nginx/1.27.5.' + code(
              "$ curl -H 'Host: KE-GIA.com:9999' 'http://127.0.0.1:8091/bien/x?a=1'\n" +
              'host=[ke-gia.com]  http_host=[KE-GIA.com:9999]  server_name=[]\n' +
              'scheme=[http]      uri=[/bien/x]                req=[/bien/x?a=1]',
            ) + 'Biến nào có thể AN TOÀN đặt vào một header <code>Location</code> mà bạn gửi trả lại?',
          ),
          options: [
            B(
              '<code>$host</code>, because Nginx already validated it against the block\'s <code>server_name</code>',
              '<code>$host</code>, vì Nginx đã kiểm chứng giá trị đó với <code>server_name</code> của khối rồi',
            ),
            B(
              'None of them — hard-code the redirect host in config, and append raw <code>$request_uri</code> if needed',
              'Không cái nào — hãy cố định tên miền đích trong cấu hình, và nối <code>$request_uri</code> thô nếu cần',
            ),
            B(
              '<code>$http_host</code>, because it keeps the exact host and port the browser originally used',
              '<code>$http_host</code>, vì nó giữ nguyên cả tên miền lẫn cổng mà trình duyệt đang gọi tới',
            ),
            B(
              '<code>$uri</code>, because Nginx normalisation already stripped every unsafe character from it',
              '<code>$uri</code>, vì phép chuẩn hoá của Nginx đã loại bỏ hết mọi ký tự nguy hiểm khỏi nó',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Three of those four values came from the request. <code>$host</code> is tidied — lowercased, port stripped — but it is still the string the client typed, and here it kept the attacker\'s name even though the block matched. <code>$uri</code> is percent-decoded (so raw <code>$request_uri</code> is safer when keeping a path in a redirect), and <code>$server_name</code> is empty in this block because none was declared. A standard safe redirect fixes the host as a literal from your config and appends the raw path when needed, such as <code>return 301 https://example.com$request_uri;</code>. Sort every use into two piles: anything you only LOOK at (logs, routing) may come from the request; anything you send BACK as an origin — a <code>Location</code> host, a link, a cookie domain — must come from your configuration.',
            'Ba trong bốn giá trị đó tới TỪ request. <code>$host</code> có được dọn dẹp — hạ chữ thường, cắt cổng — nhưng nó vẫn là chuỗi do client gõ, và ở đây nó giữ nguyên cái tên của kẻ tấn công dù khối vẫn khớp. <code>$uri</code> đã bị giải mã phần trăm (nên dùng <code>$request_uri</code> thô sẽ an toàn hơn khi giữ đường dẫn trong redirect), còn <code>$server_name</code> thì rỗng trong khối này vì chẳng ai khai. Cú chuyển hướng an toàn tiêu chuẩn cố định tên miền đích ngay trong cấu hình và nối đường dẫn thô khi cần, kiểu <code>return 301 https://example.com$request_uri;</code>. Hãy chia mọi chỗ dùng thành hai nhóm: thứ bạn chỉ NHÌN (log, định tuyến) thì lấy từ request được; còn phần tên miền bạn GỬI TRẢ — đích <code>Location</code>, liên kết, miền cookie — phải đến từ cấu hình của bạn.',
          ),
        }),

        // q13 · đáp án 3
        mcq({
          prompt: B(
            'The configuration below contains no <code>$host</code> anywhere, yet this was measured on nginx/1.27.5.' + code(
              "$ curl -sI -H 'Host: KE-GIA.com' http://127.0.0.1:8091/thu-muc\n" +
              'HTTP/1.1 301 Moved Permanently\n' +
              'Location: http://ke-gia.com:8091/thu-muc/\n' +
              '\n' +
              '# cung request, tren mot khoi co them: absolute_redirect off;\n' +
              'HTTP/1.1 301 Moved Permanently\n' +
              'Location: /thu-muc/',
            ) + 'What produced the first redirect?',
            'Cấu hình bên dưới không hề có <code>$host</code> ở đâu cả, vậy mà đây là kết quả đo trên nginx/1.27.5.' + code(
              "$ curl -sI -H 'Host: KE-GIA.com' http://127.0.0.1:8091/thu-muc\n" +
              'HTTP/1.1 301 Moved Permanently\n' +
              'Location: http://ke-gia.com:8091/thu-muc/\n' +
              '\n' +
              '# cung request, tren mot khoi co them: absolute_redirect off;\n' +
              'HTTP/1.1 301 Moved Permanently\n' +
              'Location: /thu-muc/',
            ) + 'Cái gì đã sinh ra cú chuyển hướng đầu tiên?',
          ),
          options: [
            B(
              'The client library synthesised the redirect; Nginx returned 200 and <code>curl</code> rewrote it',
              'Thư viện client tự tạo cú chuyển hướng; Nginx trả 200 rồi <code>curl</code> tự viết lại',
            ),
            B(
              'A hidden <code>rewrite</code> rule inherited from the <code>http</code> context, which never shows up in the server block',
              'Một luật <code>rewrite</code> ẩn thừa hưởng từ tầng <code>http</code> nên không nhìn thấy được trong khối server',
            ),
            B(
              'The directory contains an <code>index.html</code> file, and serving any index page always issues a 301 redirect first',
              'Thư mục đó có sẵn tệp <code>index.html</code>, và mỗi khi phục vụ trang index thì Nginx luôn phát ra cú 301 trước',
            ),
            B(
              'Nginx auto-issued a 301 to add the missing slash, building the absolute URL from client <code>Host</code>',
              'Nginx tự phát cú 301 để thêm dấu gạch chéo cuối, và dựng URL tuyệt đối từ <code>Host</code> của client',
            ),
          ],
          correct: 3,
          explanation: EX(
            'This is the case that catches careful people, because you did not write the redirect. When a request names a directory without a trailing slash, Nginx redirects to add one — and the absolute form of that <code>Location</code> is built from <code>$host</code>. So a security review that greps the config for <code>$host</code> finds nothing and the hole is still there. The same applies to the automatic redirect from a <code>rewrite</code> and to <code>try_files</code> falling through to a directory. Two directives fix it at the source, at the <code>http</code> level: <code>absolute_redirect off;</code> makes the header relative, and <code>server_name_in_redirect on;</code> uses the configured name instead of the header.',
            'Đây là ca hạ gục cả những người cẩn thận, vì cú chuyển hướng ấy không phải bạn viết. Khi một request gọi tên một thư mục mà thiếu dấu gạch chéo cuối, Nginx tự chuyển hướng để thêm vào — và dạng tuyệt đối của cái <code>Location</code> ấy được dựng từ <code>$host</code>. Nên một cuộc rà bảo mật đi grep chữ <code>$host</code> trong cấu hình sẽ chẳng thấy gì mà lỗ hổng vẫn còn nguyên. Chuyện y hệt xảy ra với cú chuyển hướng tự động của <code>rewrite</code> và với <code>try_files</code> rơi vào một thư mục. Hai chỉ thị vá tận gốc, đặt ở tầng <code>http</code>: <code>absolute_redirect off;</code> làm header thành tương đối, và <code>server_name_in_redirect on;</code> dùng cái tên trong cấu hình thay cho header.',
          ),
        }),

        // q14 · đáp án 0
        mcq({
          prompt: B(
            'A machine serves the public site on 80 and 443, plus an internal admin panel bound to <code>127.0.0.1:8081</code>. The admin block has <code>server_name admin.vd.com;</code> and is the only block on that address. How many refusing default blocks does the machine need, and what does the admin block actually answer?',
            'Một máy phục vụ site công khai trên 80 và 443, cộng một bảng quản trị nội bộ gắn vào <code>127.0.0.1:8081</code>. Khối quản trị có <code>server_name admin.vd.com;</code> và là khối DUY NHẤT trên địa chỉ đó. Máy này cần bao nhiêu khối mặc định từ chối, và khối quản trị thật ra trả lời cái gì?',
          ),
          options: [
            B(
              'Three (one per listen group), and the sole admin block answers every Host arriving on 8081',
              'Ba (mỗi nhóm listen một cái), và khối quản trị duy nhất đó trả lời mọi Host tới cổng 8081',
            ),
            B(
              'One default block covers the whole Nginx instance, and the admin block answers only <code>admin.vd.com</code>',
              'Một khối mặc định phủ toàn bộ máy chủ Nginx, và khối quản trị chỉ trả lời cho <code>admin.vd.com</code>',
            ),
            B(
              'Two (for 80 and 443), because loopback-bound ports do not participate in default-server selection',
              'Hai (cho 80 và 443), vì các cổng gắn vào địa chỉ loopback không tham gia chọn máy chủ mặc định',
            ),
            B(
              'None, as long as every real site sets <code>server_name</code>; unmatched hosts then get 404',
              'Không cần cái nào nếu mọi site đều khai <code>server_name</code>; mọi host lạ sẽ nhận 404',
            ),
          ],
          correct: 0,
          explanation: EX(
            'A default server exists per listen group — per <code>address:port</code> — not per machine, so three groups need three. And the second half is the part people miss: when a port has exactly one block, that block IS the default for it, so it answers every Host that arrives, including forged ones. The <code>server_name</code> line never gets to reject anything. Here it is survivable only because the socket is bound to <code>127.0.0.1</code>, which is a real security control: nothing off-box can connect at all. Every new port you open starts a fresh group that needs its own refusing default — and 444 is the right code there, since it closes the connection without sending a byte for a scanner to fingerprint.',
            'Máy chủ mặc định tồn tại theo NHÓM LISTEN — theo cặp <code>địa chỉ:cổng</code> — chứ không theo máy, nên ba nhóm cần ba cái. Còn nửa sau mới là chỗ người ta hay bỏ sót: khi một cổng chỉ có đúng một khối thì khối đó CHÍNH LÀ mặc định của cổng ấy, nên nó trả lời mọi Host tới, kể cả Host giả mạo. Dòng <code>server_name</code> không bao giờ có cơ hội từ chối gì. Ở đây còn sống được là nhờ socket gắn vào <code>127.0.0.1</code> — và đó là một chốt bảo mật thật: không thứ gì ngoài máy kết nối tới được. Mỗi cổng mới bạn mở ra là một nhóm mới cần khối mặc định từ chối của riêng nó — và 444 là mã đúng ở đó, vì nó đóng kết nối mà không gửi lấy một byte cho kẻ dò nhận dạng.',
          ),
        }),

        /* ── Chương 2 — location nào thắng (8 câu) ─────────────────────── */

        // q15 · đáp án 1
        mcq({
          prompt: B(
            'Seven overlapping blocks on port 8081, and eight URIs run through them on nginx/1.27.5. Explain the last two entries (<code>/k/x.txt</code> and <code>/k/x.TXT</code>).' + code(
              'location = /k              { return 200 "1 EXACT"; }\n' +
              'location ^~ /k/ao          { return 200 "2 CARET"; }\n' +
              'location ~ \\.txt           { return 200 "3 REGEX"; }\n' +
              'location ~* \\.(png|gif)$   { return 200 "4 REGEXI"; }\n' +
              'location /k/ao/sau         { return 200 "5 PREFIX-SAU"; }\n' +
              'location /k                { return 200 "6 PREFIX-K"; }\n' +
              'location /                 { return 200 "7 PREFIX-GOC"; }\n' +
              '\n' +
              '/k              -> 1 EXACT           /k/ao/anh.png -> 2 CARET\n' +
              '/k/             -> 6 PREFIX-K        /k/ao/sau/y   -> 5 PREFIX-SAU\n' +
              '/k/ao           -> 2 CARET           /k/x.txt      -> 3 REGEX\n' +
              '/k/ao/x         -> 2 CARET           /k/x.TXT      -> 6 PREFIX-K',
            ),
            'Bảy khối chồng lấn trên cổng 8081, và tám URI chạy qua chúng trên nginx/1.27.5. Hãy giải thích hai mục cuối (<code>/k/x.txt</code> và <code>/k/x.TXT</code>).' + code(
              'location = /k              { return 200 "1 EXACT"; }\n' +
              'location ^~ /k/ao          { return 200 "2 CARET"; }\n' +
              'location ~ \\.txt           { return 200 "3 REGEX"; }\n' +
              'location ~* \\.(png|gif)$   { return 200 "4 REGEXI"; }\n' +
              'location /k/ao/sau         { return 200 "5 PREFIX-SAU"; }\n' +
              'location /k                { return 200 "6 PREFIX-K"; }\n' +
              'location /                 { return 200 "7 PREFIX-GOC"; }\n' +
              '\n' +
              '/k              -> 1 EXACT           /k/ao/anh.png -> 2 CARET\n' +
              '/k/             -> 6 PREFIX-K        /k/ao/sau/y   -> 5 PREFIX-SAU\n' +
              '/k/ao           -> 2 CARET           /k/x.txt      -> 3 REGEX\n' +
              '/k/ao/x         -> 2 CARET           /k/x.TXT      -> 6 PREFIX-K',
            ),
          ),
          options: [
            B(
              'The regex block only matches lowercase paths because <code>location</code> normalises the URI to lowercase first',
              'Khối regex chỉ bắt đường dẫn chữ thường vì phép khớp <code>location</code> luôn hạ toàn bộ URI về chữ thường trước',
            ),
            B(
              'The longest prefix is plain <code>/k</code>, so regexes run; <code>~ \\.txt</code> is case-sensitive, so <code>.TXT</code> falls back to <code>/k</code>',
              'Tiền tố dài nhất là <code>/k</code> thường nên regex chạy; <code>~ \\.txt</code> phân biệt hoa thường nên <code>.TXT</code> quay về <code>/k</code>',
            ),
            B(
              '<code>/k/x.TXT</code> fell back to <code>/k</code> because the file was missing on disk, prompting Nginx to retry the next block',
              '<code>/k/x.TXT</code> rơi về <code>/k</code> vì tệp đó không có trên đĩa, khiến Nginx tự thử lại sang khối kế tiếp trong tệp',
            ),
            B(
              'Regex blocks always run before prefixes, so <code>.txt</code> matched and <code>.TXT</code> fell through to <code>location /</code>',
              'Khối regex luôn chạy trước tiền tố, nên <code>.txt</code> trúng còn <code>.TXT</code> rơi xuống <code>location /</code>',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Five steps, run in this order. (1) An exact <code>=</code> match ends everything — which is why <code>/k</code> stops at block 1 and <code>/k/</code>, one character longer, does not. (2) Remember the LONGEST matching prefix among the plain and <code>^~</code> blocks; length decides, file position never does. (3) If that longest prefix carried <code>^~</code>, commit to it and skip the regexes entirely. (4) Otherwise try the regexes in FILE order and the first hit wins outright. (5) No regex matched, so the remembered prefix handles it. <code>.TXT</code> is step 5: the pattern is case-sensitive, so use <code>~*</code> for extensions unless you mean otherwise — a case-sensitive handler is a bypass waiting for a case-insensitive filesystem.',
            'Năm bước, chạy theo đúng thứ tự này. (1) Một khớp chính xác <code>=</code> là kết thúc mọi thứ — nên <code>/k</code> dừng ở khối 1 còn <code>/k/</code>, dài hơn đúng một ký tự, thì không. (2) NHỚ lấy tiền tố khớp DÀI NHẤT trong đám khối thường và khối <code>^~</code>; độ dài quyết định, vị trí trong tệp thì không bao giờ. (3) Nếu tiền tố dài nhất ấy mang <code>^~</code> thì chốt luôn và BỎ QUA hẳn đám regex. (4) Nếu không thì thử các regex theo thứ tự TỆP và cái khớp đầu tiên thắng dứt điểm. (5) Không regex nào khớp thì tiền tố đã nhớ đứng ra xử lý. Dòng <code>.TXT</code> chính là bước 5: mẫu đó phân biệt hoa thường, nên hãy dùng <code>~*</code> cho phần mở rộng trừ khi bạn cố ý — một handler phân biệt hoa thường là một lối lách đang chờ một hệ tệp không phân biệt hoa thường.',
          ),
        }),

        // q16 · đáp án 2
        mcq({
          prompt: B(
            'Same seven blocks, three more URIs measured. What single rule explains all three?' + code(
              '/kx        -> 6 PREFIX-K\n' +
              '/kao       -> 6 PREFIX-K\n' +
              '/k/ao.txt  -> 2 CARET      <- KHONG phai khoi regex .txt',
            ),
            'Vẫn bảy khối đó, thêm ba URI được đo. Một luật DUY NHẤT nào giải thích được cả ba?' + code(
              '/kx        -> 6 PREFIX-K\n' +
              '/kao       -> 6 PREFIX-K\n' +
              '/k/ao.txt  -> 2 CARET      <- KHONG phai khoi regex .txt',
            ),
          ),
          options: [
            B(
              'Nginx treats any URI without a file extension as a directory lookup and routes it to the nearest prefix',
              'Nginx coi mọi URI không có phần mở rộng là một truy vấn thư mục rồi đẩy sang khối tiền tố gần nhất',
            ),
            B(
              'Prefix blocks are evaluated only after every regex fails, so these three fell back because no regex matched',
              'Khối tiền tố chỉ được xét sau khi mọi regex đều trượt, nên cả ba rơi về tiền tố vì không có regex nào khớp',
            ),
            B(
              'Prefix locations match any URI starting with those characters, not stopping at <code>/</code>',
              'Location tiền tố khớp mọi URI mở đầu bằng đúng chuỗi đó, không dừng ở dấu <code>/</code>',
            ),
            B(
              'These three URIs are shorter than the regexes, and Nginx prefers whichever matching block is shortest',
              'Cả ba URI này đều ngắn hơn các mẫu regex, và Nginx luôn ưu tiên khối khớp nào có độ dài ngắn nhất',
            ),
          ],
          correct: 2,
          explanation: EX(
            'This is the most common surprise in the whole chapter, and it is one character wide. <code>location /api</code> also catches <code>/apiary</code>, <code>/api-docs</code> and <code>/apifoo</code>; <code>location /admin</code> quietly starts catching <code>/administrators-public-list</code>. The third row stacks the same rule on top of <code>^~</code>: <code>/k/ao</code> is a prefix of <code>/k/ao.txt</code>, so the caret block was the longest match and the regexes never ran. Write the trailing slash when you mean a directory — <code>location /api/</code> — and add <code>location = /api</code> beside it if the bare path must work too.',
            'Đây là chỗ bất ngờ phổ biến nhất trong cả chương, và nó rộng đúng một ký tự. <code>location /api</code> bắt luôn <code>/apiary</code>, <code>/api-docs</code> và <code>/apifoo</code>; <code>location /admin</code> âm thầm bắt luôn <code>/administrators-public-list</code>. Dòng thứ ba chồng đúng luật đó lên trên <code>^~</code>: <code>/k/ao</code> là tiền tố của <code>/k/ao.txt</code> nên khối caret là cái khớp dài nhất và đám regex không hề được chạy. Hãy viết dấu gạch chéo cuối khi bạn muốn nói tới một thư mục — <code>location /api/</code> — và thêm <code>location = /api</code> bên cạnh nếu đường dẫn trần cũng phải chạy được.',
          ),
        }),

        // q17 · đáp án 3
        mcq({
          prompt: B(
            'You have <code>location ^~ /tinh/</code> to keep a subtree away from a PHP regex. A colleague adds a plain <code>location /tinh/anh/</code> for one sub-path. What happens to <code>/tinh/anh/x.php</code>, and what is the general rule?',
            'Bạn có <code>location ^~ /tinh/</code> để giữ một cây con tránh xa cái regex PHP. Đồng nghiệp thêm một khối thường <code>location /tinh/anh/</code> cho một nhánh con. Chuyện gì xảy ra với <code>/tinh/anh/x.php</code>, và luật chung là gì?',
          ),
          options: [
            B(
              'Nothing changes: a <code>^~</code> modifier on a parent prefix protects every nested path beneath it',
              'Không có gì đổi: ký hiệu <code>^~</code> đặt ở khối tiền tố cha sẽ bảo vệ toàn bộ mọi nhánh con bên dưới',
            ),
            B(
              'Nginx refuses to start with a config error, because a plain prefix block cannot be nested inside a <code>^~</code> prefix',
              'Nginx báo lỗi cấu hình và từ chối khởi động, vì một tiền tố thường không được lồng bên trong một tiền tố <code>^~</code>',
            ),
            B(
              'The request returns 404, because two overlapping prefix blocks match and Nginx cannot pick a winner',
              'Request trả về 404, vì hai khối tiền tố chồng lấn cùng khớp nên Nginx không chọn được khối nào',
            ),
            B(
              'The plain block is now the longest prefix, so regexes run and PHP wins — <code>^~</code> only works when longest',
              'Khối thường giờ là tiền tố dài nhất nên regex chạy và PHP thắng — <code>^~</code> chỉ chặn regex khi dài nhất',
            ),
          ],
          correct: 3,
          explanation: EX(
            '<code>^~</code> is not "a stronger prefix". It does not help a block beat a longer prefix — prefix selection still picks purely by length — it only decides whether regex matching runs afterwards. So adding one ordinary block for a sub-path silently re-opens regex handling for that entire subtree, and nothing in the configuration says so. Two ways to keep it true over time: put <code>^~</code> on every prefix block inside the protected subtree, or simply never add plain prefix blocks under a <code>^~</code> one. The second is easier to hold to during a hurried change.',
            '<code>^~</code> KHÔNG phải "một tiền tố mạnh hơn". Nó không giúp một khối thắng được một tiền tố dài hơn — khâu chọn tiền tố vẫn chọn thuần theo độ dài — nó chỉ quyết định khâu kiểm regex phía sau có chạy hay không. Nên thêm một khối thường cho một nhánh con là âm thầm mở lại việc xử lý regex cho cả cây con ấy, mà chẳng có dòng nào trong cấu hình nói ra. Hai cách giữ cho điều đó đúng lâu dài: đặt <code>^~</code> lên MỌI khối tiền tố nằm trong cây con được bảo vệ, hoặc đơn giản là không bao giờ thêm khối tiền tố thường dưới một khối <code>^~</code>. Cách thứ hai dễ giữ hơn trong một lần sửa vội.',
          ),
        }),

        // q18 · đáp án 0
        mcq({
          prompt: B(
            'You move blocks around in a config file. Which statement matches how Nginx actually behaves?',
            'Bạn di chuyển các khối trong một tệp cấu hình. Phát biểu nào khớp với cách Nginx THẬT SỰ hành xử?',
          ),
          options: [
            B(
              'Moving a prefix block changes nothing (longest wins); moving a regex block can change routing (first match wins)',
              'Đổi vị trí khối tiền tố không đổi gì (dài nhất thắng); đổi vị trí khối regex có thể đổi định tuyến (đầu tiên thắng)',
            ),
            B(
              'Both kinds depend on file order: within prefixes and within regexes, the block written first wins',
              'Cả hai loại đều phụ thuộc thứ tự tệp: trong từng nhóm tiền tố hay regex, khối viết trước sẽ thắng',
            ),
            B(
              'Neither kind depends on file order; Nginx sorts every location block by pattern length before matching',
              'Không loại nào phụ thuộc thứ tự tệp; Nginx sắp xếp mọi khối location theo độ dài mẫu trước khi khớp',
            ),
            B(
              'Prefix order matters while regex order does not, since Nginx merges regexes into one combined pattern',
              'Thứ tự tiền tố có ảnh hưởng còn regex thì không, vì Nginx gộp các regex thành một mẫu kiểm chung',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Two different tiebreakers live in one algorithm, and mixing them up is the usual cause of "I moved the block and nothing changed". Prefixes: longest wins, position irrelevant. Regexes: first wins, length irrelevant — so a broad pattern written above a narrow one permanently shadows the narrow one, however precise it looks. Put narrow regex patterns above broad ones, and remember that a regex block cannot become "more specific" by being written later.',
            'Hai cách phá thế hoà khác nhau cùng nằm trong MỘT thuật toán, và lẫn lộn chúng chính là nguyên nhân thường gặp của câu "tôi kéo khối đó đi mà chẳng thấy gì đổi". Tiền tố: DÀI NHẤT thắng, vị trí không liên quan. Regex: ĐẦU TIÊN thắng, độ dài không liên quan — nên một mẫu rộng viết phía trên một mẫu hẹp sẽ che vĩnh viễn cái hẹp, dù cái hẹp trông chính xác tới đâu. Hãy đặt mẫu regex hẹp lên trên mẫu rộng, và nhớ rằng một khối regex không "cụ thể hơn" lên được nhờ viết muộn hơn.',
          ),
        }),

        // q19 · đáp án 2
        mcq({
          prompt: B(
            'Seven spellings of one path, run with <code>curl --path-as-is</code> against two blocks on nginx/1.27.5.' + code(
              'location /rieng  { return 200 "RIENG uri=[$uri]"; }\n' +
              'location /       { return 200 "CHUNG uri=[$uri]"; }\n' +
              '\n' +
              '/rieng                -> RIENG  uri=[/rieng]\n' +
              '/%72ieng              -> RIENG  uri=[/rieng]\n' +
              '//rieng               -> RIENG  uri=[/rieng]\n' +
              '/./rieng              -> RIENG  uri=[/rieng]\n' +
              '/chung/../rieng       -> RIENG  uri=[/rieng]\n' +
              '/rieng/../chung       -> CHUNG  uri=[/chung]\n' +
              '/RIENG                -> CHUNG  uri=[/RIENG]',
            ) + 'What does this transcript prove?',
            'Bảy cách viết của cùng một đường dẫn, chạy bằng <code>curl --path-as-is</code> vào hai khối trên nginx/1.27.5.' + code(
              'location /rieng  { return 200 "RIENG uri=[$uri]"; }\n' +
              'location /       { return 200 "CHUNG uri=[$uri]"; }\n' +
              '\n' +
              '/rieng                -> RIENG  uri=[/rieng]\n' +
              '/%72ieng              -> RIENG  uri=[/rieng]\n' +
              '//rieng               -> RIENG  uri=[/rieng]\n' +
              '/./rieng              -> RIENG  uri=[/rieng]\n' +
              '/chung/../rieng       -> RIENG  uri=[/rieng]\n' +
              '/rieng/../chung       -> CHUNG  uri=[/chung]\n' +
              '/RIENG                -> CHUNG  uri=[/RIENG]',
            ) + 'Bảng đo này chứng minh điều gì?',
          ),
          options: [
            B(
              'Nginx rejects path traversal at parse time, so any URI containing <code>../</code> fails before matching',
              'Nginx chặn thẳng mọi đường dẫn có <code>../</code> ngay lúc đọc request, trước cả khi chọn location',
            ),
            B(
              'Percent-encoding stays untouched during routing so upstream apps behind the proxy can decode paths themselves',
              'Mã hoá phần trăm được giữ nguyên lúc định tuyến để ứng dụng phía sau proxy tự giải mã đường dẫn lấy',
            ),
            B(
              'Nginx decodes, collapses slashes, and resolves <code>../</code> before routing, yet keeps case intact',
              'Nginx giải mã, gộp gạch chéo và rút gọn <code>../</code> trước khi khớp, nhưng giữ nguyên hoa thường',
            ),
            B(
              'These rows reveal three parser edge-case bugs in Nginx normalisation, each worked around by a separate directive',
              'Các dòng đo này cho thấy ba lỗi biên trong bộ chuẩn hoá của Nginx, mỗi lỗi phải vá bằng một chỉ thị riêng',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The reassuring half is rows one to five: you cannot smuggle a request past a <code>location</code> by re-spelling the path, because decoding, slash collapsing and <code>../</code> resolution all happen before a block is chosen. The uncomfortable half is row six: because the traversal is resolved first, a block written to serve only <code>/rieng</code> is never even asked about <code>/rieng/../chung</code> — confinement is the job of <code>root</code>/<code>alias</code> plus filesystem permissions, never of the location name. And row seven is the one that bites: prefix matching is case-SENSITIVE and normalisation does not fold case, so only <code>~*</code> ignores it. (A literal <code>%00</code> is refused with 400 before any block is chosen at all.)',
            'Nửa đáng yên tâm là các dòng một tới năm: bạn KHÔNG lách được một request qua mặt một <code>location</code> bằng cách viết lại đường dẫn, vì giải mã, gộp gạch chéo và rút gọn <code>../</code> đều xảy ra TRƯỚC khi chọn khối. Nửa khó chịu là dòng sáu: vì phép đi ngược được rút gọn trước, một khối viết ra để chỉ phục vụ <code>/rieng</code> thậm chí không hề được hỏi tới với <code>/rieng/../chung</code> — việc GIAM GIỮ là việc của <code>root</code>/<code>alias</code> cộng quyền hệ tệp, không bao giờ là việc của cái tên location. Còn dòng bảy mới là chỗ cắn: khớp tiền tố PHÂN BIỆT hoa thường và phép chuẩn hoá không đụng tới hoa thường, chỉ <code>~*</code> mới bỏ qua. (Một byte <code>%00</code> thật thì bị đá 400 trước cả khi chọn khối.)',
          ),
        }),

        // q20 · đáp án 1
        mcq({
          prompt: B(
            'Four blocks, one file each, measured on nginx/1.27.5. Which line is the broken one, and why?' + code(
              'location /r1/ { root  /www;      }   /r1/anh/a.txt -> file=[/www/r1/anh/a.txt]\n' +
              'location /a1/ { alias /www/kho/; }   /a1/ok.txt    -> file=[/www/kho/ok.txt]\n' +
              'location /a2  { alias /www/kho/; }   /a2/ok.txt    -> file=[/www/kho//ok.txt]\n' +
              'location /a3/ { alias /www/kho;  }   /a3/ok.txt    -> file=[/www/khook.txt]',
            ),
            'Bốn khối, mỗi khối một dòng đo, trên nginx/1.27.5. Dòng nào là dòng HỎNG, và vì sao?' + code(
              'location /r1/ { root  /www;      }   /r1/anh/a.txt -> file=[/www/r1/anh/a.txt]\n' +
              'location /a1/ { alias /www/kho/; }   /a1/ok.txt    -> file=[/www/kho/ok.txt]\n' +
              'location /a2  { alias /www/kho/; }   /a2/ok.txt    -> file=[/www/kho//ok.txt]\n' +
              'location /a3/ { alias /www/kho;  }   /a3/ok.txt    -> file=[/www/khook.txt]',
            ),
          ),
          options: [
            B(
              '<code>/r1/</code>, because <code>root</code> should strip the location prefix and map to <code>/www/anh/a.txt</code>',
              '<code>/r1/</code>, vì <code>root</code> lẽ ra phải cắt bỏ tiền tố location và trỏ tới <code>/www/anh/a.txt</code>',
            ),
            B(
              '<code>/a3/</code> — the missing slash glued fragments into nonexistent file <code>/www/khook.txt</code>, while <code>/a2</code> still opens',
              '<code>/a3/</code> — thiếu gạch chéo làm dính thành tệp không tồn tại <code>/www/khook.txt</code>, còn <code>/a2</code> vẫn mở được',
            ),
            B(
              '<code>/a2</code>, because a doubled slash always triggers a 404 from the kernel while a glued path is auto-corrected',
              '<code>/a2</code>, vì gạch chéo đôi luôn bị nhân hệ điều hành báo 404 còn đường dẫn dính liền sẽ được tự sửa lại',
            ),
            B(
              'None of them — all four files open fine, and the mismatch is only in how <code>$request_filename</code> is logged',
              'Không dòng nào — cả bốn đường dẫn đều mở tốt, khác biệt chỉ nằm ở cách biến <code>$request_filename</code> hiển thị',
            ),
          ],
          correct: 1,
          explanation: EX(
            '<code>root</code> APPENDS the whole URI to the path, so the location name stays part of the path on disk and there is nothing to line up. <code>alias</code> SUBSTITUTES: it removes the part the location matched and prepends the alias, which is a literal string operation and therefore sensitive to a single character. The rule that never bites: when a location is paired with an <code>alias</code>, either both end in <code>/</code> or neither does. And the mixed spelling is not only untidy — <code>location /tep</code> with <code>alias /srv/public/</code> also matches <code>/tep../secret</code>, which <code>alias</code> turns into <code>/srv/public/../secret</code>, reading a file above the published directory. When you can use <code>root</code>, use <code>root</code>.',
            '<code>root</code> NỐI THÊM toàn bộ URI vào đường dẫn, nên tên location vẫn là một phần của đường dẫn trên đĩa và chẳng có gì phải khớp cho nhau. <code>alias</code> thì THAY THẾ: nó cắt bỏ phần mà location đã khớp rồi ghép tiền tố alias vào — đó là một thao tác chuỗi nguyên văn, nên nhạy với đúng một ký tự. Luật không bao giờ cắn: khi một location đi kèm <code>alias</code> thì hoặc CẢ HAI cùng kết thúc bằng <code>/</code>, hoặc CẢ HAI cùng không. Và cách viết lệch không chỉ xấu — <code>location /tep</code> với <code>alias /srv/public/</code> còn khớp luôn <code>/tep../bi-mat</code>, thứ mà <code>alias</code> biến thành <code>/srv/public/../bi-mat</code>, đọc được một tệp NGOÀI thư mục công khai. Khi nào dùng được <code>root</code> thì hãy dùng <code>root</code>.',
          ),
        }),

        // q21 · đáp án 2
        mcq({
          prompt: B(
            'Measured on nginx/1.27.5 with a real file missing from disk.' + code(
              'location /spa/        { try_files $uri /trang-chu; }\n' +
              'location = /trang-chu { return 200 "TRANG CHU uri=[$uri] req=[$request_uri]"; }\n' +
              '\n' +
              '$ curl --path-as-is http://127.0.0.1:8084/spa/khong-co\n' +
              'TRANG CHU uri=[/trang-chu] req=[/spa/khong-co]',
            ) + 'What did the browser see, and what changed inside Nginx?',
            'Đo trên nginx/1.27.5 với một tệp thật sự không có trên đĩa.' + code(
              'location /spa/        { try_files $uri /trang-chu; }\n' +
              'location = /trang-chu { return 200 "TRANG CHU uri=[$uri] req=[$request_uri]"; }\n' +
              '\n' +
              '$ curl --path-as-is http://127.0.0.1:8084/spa/khong-co\n' +
              'TRANG CHU uri=[/trang-chu] req=[/spa/khong-co]',
            ) + 'Trình duyệt đã thấy gì, và bên trong Nginx có gì thay đổi?',
          ),
          options: [
            B(
              'The browser followed an HTTP 302 redirect to <code>/trang-chu</code>, and that second request produced this response',
              'Trình duyệt nhận mã 302 chuyển sang <code>/trang-chu</code>, và chính request thứ hai đã trả về nội dung này',
            ),
            B(
              'Nothing changed in routing: <code>try_files</code> simply read another file from disk and updated <code>$uri</code> to its name',
              'Định tuyến không hề đổi: <code>try_files</code> chỉ mở một tệp khác trên đĩa rồi gán tên tệp đó vào biến <code>$uri</code>',
            ),
            B(
              'No 3xx: an internal redirect reset <code>$uri</code> and re-matched locations, leaving <code>$request_uri</code> untouched',
              'Không có 3xx: chuyển hướng nội bộ đổi <code>$uri</code> và khớp lại location, giữ nguyên <code>$request_uri</code>',
            ),
            B(
              'Nginx served <code>/trang-chu</code> from cache; without a cache, the request would return 404',
              'Nginx trả <code>/trang-chu</code> từ bộ đệm; nếu không bật bộ đệm thì request này sẽ báo 404',
            ),
          ],
          correct: 2,
          explanation: EX(
            '<code>try_files</code> walks its arguments left to right and tests each as a filesystem path; the LAST one is not tested, it is used. If it looks like <code>=404</code> the request ends there; if it looks like a URI, Nginx performs an internal redirect — no <code>Location</code> header, no second round trip, nothing in the browser network tab. The whole five-step algorithm runs again against the new <code>$uri</code>, so a different block wins, with a different <code>root</code>, different headers and a different handler. <code>index</code> and <code>error_page</code> do the same thing. Log both <code>"$request_uri" -&gt; "$uri"</code> or an internal redirect is invisible and you will argue with someone about what was requested.',
            '<code>try_files</code> duyệt các tham số từ trái sang phải và thử từng cái như một đường dẫn hệ tệp; tham số CUỐI thì không được thử, nó được DÙNG. Nếu nó trông như <code>=404</code> thì request kết thúc ngay tại đó; nếu nó trông như một URI thì Nginx thực hiện một cú chuyển hướng NỘI BỘ — không header <code>Location</code>, không có vòng đi lại thứ hai, không có gì trong tab Network của trình duyệt. Toàn bộ thuật toán năm bước chạy lại với <code>$uri</code> mới, nên một khối khác thắng, với <code>root</code> khác, header khác và handler khác. <code>index</code> và <code>error_page</code> cũng làm y hệt. Hãy log cả <code>"$request_uri" -&gt; "$uri"</code>, nếu không thì một cú chuyển hướng nội bộ là vô hình và bạn sẽ cãi nhau với ai đó về chuyện thật ra cái gì đã được yêu cầu.',
          ),
        }),

        // q22 · đáp án 0
        mcq({
          prompt: B(
            'A directory holds <code>index.html</code>. Measured on nginx/1.27.5 with a deliberately placed exact block:' + code(
              'location = /thu-muc/index.html { return 200 "KHOI = index.html uri=[$uri] req=[$request_uri]"; }\n' +
              '\n' +
              '$ curl http://127.0.0.1:8091/thu-muc/\n' +
              'KHOI = index.html uri=[/thu-muc/index.html] req=[/thu-muc/]',
            ) + 'What does this prove about <code>index</code>?',
            'Một thư mục có <code>index.html</code>. Đo trên nginx/1.27.5 với một khối chính xác đặt vào có chủ đích:' + code(
              'location = /thu-muc/index.html { return 200 "KHOI = index.html uri=[$uri] req=[$request_uri]"; }\n' +
              '\n' +
              '$ curl http://127.0.0.1:8091/thu-muc/\n' +
              'KHOI = index.html uri=[/thu-muc/index.html] req=[/thu-muc/]',
            ) + 'Điều này chứng minh gì về <code>index</code>?',
          ),
          options: [
            B(
              'It rewrites <code>$uri</code> to the index path and re-runs location matching',
              'Nó viết lại <code>$uri</code> sang tệp index rồi chạy lại phép khớp location',
            ),
            B(
              'The exact block matched first, and <code>index</code> merely verified that the file existed on disk',
              'Khối khớp chính xác được chọn ngay từ đầu, rồi <code>index</code> chỉ kiểm tra tệp có tồn tại trên đĩa',
            ),
            B(
              '<code>index</code> sent a 301 redirect to <code>/thu-muc/index.html</code> and <code>curl</code> followed it silently',
              '<code>index</code> phát ra cú 301 tới <code>/thu-muc/index.html</code> và <code>curl</code> tự động đi theo trong im lặng',
            ),
            B(
              '<code>$uri</code> always expands to the resolved disk filename rather than the requested path in every block',
              '<code>$uri</code> luôn tự mở rộng thành tên tệp thật trên đĩa thay cho đường dẫn request ở mọi khối',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Three ordinary directives can rewrite <code>$uri</code> mid-request and send matching back to step one: <code>try_files</code>, <code>index</code> and <code>error_page</code>. Here a dedicated <code>= /thu-muc/index.html</code> block fired, which it could only do if matching had run again — so a <code>location ~ \\.html$</code> written elsewhere in your config will also catch every directory request, which surprises people who never asked for that. A related detail on the third of the trio: <code>error_page</code> re-matches too but PRESERVES the status that triggered it, so a handler ending in <code>return 200</code> still answers 404 unless you write <code>error_page 404 =200 /trang-loi;</code> — and that equals sign is the difference between an honest 404 and a soft-404 that search engines index.',
            'Ba chỉ thị bình thường có thể viết lại <code>$uri</code> giữa chừng và đẩy phép khớp về lại bước một: <code>try_files</code>, <code>index</code> và <code>error_page</code>. Ở đây một khối <code>= /thu-muc/index.html</code> chuyên biệt đã chạy, mà nó chỉ chạy được nếu phép khớp đã chạy LẠI — nên một <code>location ~ \\.html$</code> viết ở chỗ khác trong cấu hình của bạn cũng sẽ bắt luôn mọi request thư mục, điều làm bất ngờ những người chưa từng yêu cầu như vậy. Một chi tiết liên quan ở cái thứ ba trong bộ ba: <code>error_page</code> cũng khớp lại nhưng GIỮ NGUYÊN mã trạng thái đã kích hoạt nó, nên một handler kết thúc bằng <code>return 200</code> vẫn trả về 404 trừ khi bạn viết <code>error_page 404 =200 /trang-loi;</code> — và cái dấu bằng đó là khác biệt giữa một cú 404 trung thực và một cú 404-mềm bị máy tìm kiếm đánh chỉ mục.',
          ),
        }),

        /* ── Chương 3 — reverse proxy (8 câu) ──────────────────────────── */

        // q23 · đáp án 3
        mcq({
          prompt: B(
            'Three <code>proxy_pass</code> spellings against an upstream that prints the path it received, measured on nginx/1.27.5.' + code(
              'location /p3/ { proxy_pass http://up:9101/;     }  /p3/nguoi/1 -> /nguoi/1\n' +
              'location /p4  { proxy_pass http://up:9101/;     }  /p4/nguoi/1 -> //nguoi/1\n' +
              'location /p6/ { proxy_pass http://up:9101/moi;  }  /p6/nguoi/1 -> /moinguoi/1',
            ) + 'What single rule produces all three?',
            'Ba cách viết <code>proxy_pass</code> vào một upstream in lại đường dẫn nó nhận được, đo trên nginx/1.27.5.' + code(
              'location /p3/ { proxy_pass http://up:9101/;     }  /p3/nguoi/1 -> /nguoi/1\n' +
              'location /p4  { proxy_pass http://up:9101/;     }  /p4/nguoi/1 -> //nguoi/1\n' +
              'location /p6/ { proxy_pass http://up:9101/moi;  }  /p6/nguoi/1 -> /moinguoi/1',
            ) + 'Một luật duy nhất nào sinh ra cả ba dòng đó?',
          ),
          options: [
            B(
              'Nginx normalises upstream paths the same way it normalises <code>$uri</code>, so the doubled slash in row two is harmless',
              'Nginx chuẩn hoá đường dẫn gửi lên upstream y như với <code>$uri</code>, nên gạch chéo đôi ở dòng hai hoàn toàn vô hại',
            ),
            B(
              'The upstream is at fault: Nginx forwarded the exact same path in all three rows and the backend failed to collapse slashes',
              'Lỗi ở upstream: Nginx đã gửi cùng một đường dẫn ở cả ba dòng, còn backend thì không tự gộp các dấu gạch chéo lặp',
            ),
            B(
              'Rows two and three are syntax errors that <code>nginx -t</code> rejects; only row one is valid',
              'Dòng hai và ba là lỗi cú pháp mà <code>nginx -t</code> từ chối ngay; chỉ dòng một là hợp lệ',
            ),
            B(
              'Any path in <code>proxy_pass</code> literally replaces the matched prefix, so both sides must agree on the trailing slash',
              'Có đường dẫn trong <code>proxy_pass</code> là cắt-dán nguyên văn lên tiền tố khớp, nên hai bên phải đồng bộ dấu <code>/</code> cuối',
            ),
          ],
          correct: 3,
          explanation: EX(
            'It is the same cut-and-paste as <code>alias</code>: <code>proxy_pass</code> without a path behaves like <code>root</code> and forwards <code>$uri</code> unchanged, while <code>proxy_pass</code> with ANY path — even a bare <code>/</code> — substitutes it for the matched prefix. Row two removed <code>/p4</code> from <code>/p4/nguoi/1</code>, leaving <code>/nguoi/1</code>, and pasted <code>/</code> in front of it. Row three removed <code>/p6/</code>, leaving <code>nguoi/1</code>, and pasted <code>/moi</code> in front with nothing between. Many frameworks treat <code>//nguoi/1</code> as a different route and some reject it, and <code>/moinguoi/1</code> matches nothing at all — so the 404 comes from your own application, which is a confusing place for the blame to land. Write both with a trailing slash, or write neither.',
            'Vẫn đúng phép cắt-dán như <code>alias</code>: <code>proxy_pass</code> KHÔNG có đường dẫn thì hành xử như <code>root</code> và chuyển tiếp <code>$uri</code> nguyên vẹn, còn <code>proxy_pass</code> có BẤT KỲ đường dẫn nào — kể cả một dấu <code>/</code> trơ trọi — thì thay nó vào chỗ tiền tố đã khớp. Dòng hai cắt <code>/p4</code> khỏi <code>/p4/nguoi/1</code>, còn lại <code>/nguoi/1</code>, rồi dán <code>/</code> lên đầu. Dòng ba cắt <code>/p6/</code>, còn lại <code>nguoi/1</code>, rồi dán <code>/moi</code> lên đầu mà không có gì ở giữa. Nhiều framework coi <code>//nguoi/1</code> là một tuyến KHÁC và có cái từ chối luôn, còn <code>/moinguoi/1</code> thì chẳng khớp tuyến nào — nên cú 404 tới từ chính ứng dụng của bạn, một chỗ rất dễ đổ oan. Hãy viết cả hai có gạch chéo cuối, hoặc cả hai đều không.',
          ),
        }),

        // q24 · đáp án 1
        mcq({
          prompt: B(
            'An application reads <code>req.headers.host</code> to build absolute links. Behind this block, measured on nginx/1.27.5, what does it receive?' + code(
              'location /b/ { proxy_pass http://ngpt-echo:9101/; }\n' +
              '\n' +
              "$ curl -H 'Host: vd.com' http://edge/b/x\n" +
              '{"url":"/x","httpVersion":"1.0","headers":{\n' +
              '  "host":"ngpt-echo:9101","connection":"close",\n' +
              '  "user-agent":"curl/8.12.1","accept":"*/*"}}',
            ),
            'Một ứng dụng đọc <code>req.headers.host</code> để dựng liên kết tuyệt đối. Sau khối này, đo trên nginx/1.27.5, nó nhận được gì?' + code(
              'location /b/ { proxy_pass http://ngpt-echo:9101/; }\n' +
              '\n' +
              "$ curl -H 'Host: vd.com' http://edge/b/x\n" +
              '{"url":"/x","httpVersion":"1.0","headers":{\n' +
              '  "host":"ngpt-echo:9101","connection":"close",\n' +
              '  "user-agent":"curl/8.12.1","accept":"*/*"}}',
            ),
          ),
          options: [
            B(
              '<code>vd.com</code>, because a reverse proxy forwards the client\'s original <code>Host</code> header unchanged by default',
              '<code>vd.com</code>, vì theo mặc định reverse proxy luôn giữ nguyên header <code>Host</code> gốc của client khi chuyển tiếp',
            ),
            B(
              'The upstream address — Nginx replaces <code>Host</code> unless you add <code>proxy_set_header Host $host;</code>',
              'Địa chỉ upstream — Nginx thay <code>Host</code> trừ khi bạn thêm <code>proxy_set_header Host $host;</code>',
            ),
            B(
              'An empty string, because Nginx strips <code>Host</code> on proxied requests so the upstream app picks its own default',
              'Một chuỗi rỗng, vì Nginx gỡ bỏ <code>Host</code> trên mọi request qua proxy để ứng dụng upstream tự chọn tên mặc định',
            ),
            B(
              'The value of <code>X-Forwarded-Host</code>, which Nginx automatically populates from the incoming request before proxying',
              'Giá trị của <code>X-Forwarded-Host</code>, header mà Nginx tự động điền từ request đến trước khi chuyển tiếp lên upstream',
            ),
          ],
          correct: 1,
          explanation: EX(
            'A proxy does not forward your request — it makes a NEW one, and the defaults that decide what goes into it predate most of what you will put behind Nginx. Three of them are visible in this transcript: Host becomes the upstream address, the version is HTTP/1.0, and <code>Connection: close</code> rides along. Anything the application builds from Host — absolute links, cookie domains, multi-tenant routing, password-reset URLs — is wrong until you add <code>proxy_set_header Host $host;</code>. And the moment you do, the untrusted string from Lesson 1.4 becomes your application\'s problem too, which is why the refusing default server and the proxy block belong together.',
            'Một proxy KHÔNG chuyển tiếp request của bạn — nó tạo ra một request MỚI, và những giá trị mặc định quyết định cái gì đi vào đó đều có trước phần lớn những thứ bạn sẽ đặt sau Nginx. Ba cái nhìn thấy ngay trong đoạn này: Host thành địa chỉ upstream, phiên bản là HTTP/1.0, và <code>Connection: close</code> đi kèm. Mọi thứ ứng dụng dựng từ Host — liên kết tuyệt đối, miền cookie, định tuyến đa khách hàng, URL đặt lại mật khẩu — đều SAI cho tới khi bạn thêm <code>proxy_set_header Host $host;</code>. Và ngay khi bạn thêm, cái chuỗi không đáng tin ở Bài 1.4 trở thành vấn đề của cả ứng dụng nữa — đó là lý do khối mặc định từ chối và khối proxy thuộc về nhau.',
          ),
        }),

        // q25 · đáp án 2
        mcq({
          prompt: B(
            'Same transcript. The upstream reported <code>httpVersion 1.0</code> and <code>connection: close</code>. What does that cost, and what removes it?',
            'Vẫn đoạn đo đó. Upstream báo <code>httpVersion 1.0</code> và <code>connection: close</code>. Cái đó tốn gì, và cái gì gỡ được nó?',
          ),
          options: [
            B(
              'Nothing measurable: the upstream HTTP version is only metadata, and the Linux kernel reuses the TCP socket underneath regardless of the header',
              'Chẳng tốn gì đo được: phiên bản HTTP ở chặng upstream chỉ là thông tin phụ, còn nhân Linux vẫn tự dùng lại socket TCP bên dưới bất kể header nói gì',
            ),
            B(
              'A full TLS handshake to the backend on every request, fixed by enabling <code>proxy_ssl_session_reuse on;</code> with a larger <code>proxy_ssl_session_cache</code>',
              'Tốn trọn một cú bắt tay TLS tới backend cho mỗi request, sửa bằng cách bật <code>proxy_ssl_session_reuse on;</code> kèm <code>proxy_ssl_session_cache</code> lớn hơn',
            ),
            B(
              'A new TCP connection per request; enable keepalive with <code>proxy_http_version 1.1;</code>, <code>proxy_set_header Connection "";</code>, and <code>keepalive</code> in <code>upstream</code>',
              'Một kết nối TCP mới cho mỗi request; bật keepalive bằng <code>proxy_http_version 1.1;</code>, <code>proxy_set_header Connection "";</code> và <code>keepalive</code> trong <code>upstream</code>',
            ),
            B(
              'It forces every upstream response into a disk temp file first, fixed by raising <code>proxy_buffers</code> to fit whole bodies',
              'Nó ép mọi phản hồi upstream phải ghi ra tệp tạm trên đĩa trước, sửa bằng cách tăng <code>proxy_buffers</code> để chứa cả thân',
            ),
          ],
          correct: 2,
          explanation: EX(
            'On nginx/1.27.5 (and historically), <code>proxy_http_version</code> defaults to <code>1.0</code>, which brings <code>Connection: close</code> with it. At real traffic levels, a fresh TCP handshake per request adds measurable overhead and can exhaust ephemeral ports on a busy edge. All three lines are needed together for upstream keepalive: <code>proxy_http_version 1.1;</code>, clearing <code>Connection ""</code> so the socket stays open, and <code>keepalive 32;</code> in the <code>upstream</code> block (per worker process, so multiply by <code>worker_processes</code> when sizing against your backend limit). HTTP/1.0 also prevents streaming unbuffered chunked request bodies upstream (by default Nginx buffers the body and sends <code>Content-Length</code>) and cannot carry WebSocket <code>Upgrade</code> (which additionally needs <code>Upgrade</code> and <code>Connection</code> headers).',
            'Trên nginx/1.27.5 (và các bản cũ hơn), <code>proxy_http_version</code> mặc định là <code>1.0</code>, kéo theo <code>Connection: close</code>. Ở mức lưu lượng thật, mỗi request một cú bắt tay TCP mới là chi phí đo được và có thể làm cạn cổng tạm trên máy biên bận rộn. Cần đủ cả ba dòng để bật keepalive tới upstream: <code>proxy_http_version 1.1;</code>, đặt <code>Connection ""</code> để giữ socket mở, và <code>keepalive 32;</code> trong khối <code>upstream</code> (tính theo từng worker, nên hãy nhân với <code>worker_processes</code> khi so với giới hạn kết nối của backend). HTTP/1.0 cũng không truyền trực tiếp thân request chunked chưa đệm lên upstream được (mặc định Nginx phải đệm thân rồi gửi kèm <code>Content-Length</code>) và không mang được <code>Upgrade</code> cho WebSocket (vốn còn cần thêm các header <code>Upgrade</code> và <code>Connection</code>).',
          ),
        }),

        // q26 · đáp án 0
        mcq({
          prompt: B(
            'Two headers were sent, one with a hyphen and one with an underscore. Measured on nginx/1.27.5, through the proxy:' + code(
              "$ curl -H 'X-Co_Gach: co' -H 'X-Co-Gach: co' http://edge/b/x\n" +
              '"headers":{"host":"ngpt-echo:9101","connection":"close",\n' +
              '           "user-agent":"curl/8.12.1","accept":"*/*",\n' +
              '           "x-co-gach":"co"}\n' +
              '                     ^ chi con MOT. Cai co gach duoi da bien mat.',
            ) + 'Why did the underscored header disappear?',
            'Hai header được gửi lên, một cái dùng gạch nối và một cái dùng gạch dưới. Đo trên nginx/1.27.5, đi qua proxy:' + code(
              "$ curl -H 'X-Co_Gach: co' -H 'X-Co-Gach: co' http://edge/b/x\n" +
              '"headers":{"host":"ngpt-echo:9101","connection":"close",\n' +
              '           "user-agent":"curl/8.12.1","accept":"*/*",\n' +
              '           "x-co-gach":"co"}\n' +
              '                     ^ chi con MOT. Cai co gach duoi da bien mat.',
            ) + 'Vì sao header có gạch dưới biến mất?',
          ),
          options: [
            B(
              '<code>underscores_in_headers</code> defaults to off, so Nginx drops it with nothing shown at default log levels',
              '<code>underscores_in_headers</code> mặc định tắt, nên Nginx vứt nó và không hiện gì ở mức log mặc định',
            ),
            B(
              '<code>curl</code> refuses to transmit HTTP header names containing an underscore, so the header never left the client machine',
              '<code>curl</code> từ chối truyền đi mọi tên header HTTP có chứa gạch dưới, nên header đó chưa từng rời khỏi máy client',
            ),
            B(
              'Nginx normalises underscores into hyphens before forwarding, causing both names to collide and the second to overwrite the first',
              'Nginx tự đổi gạch dưới thành gạch nối trước khi chuyển tiếp, làm hai tên trùng nhau và cái sau ghi đè cái trước',
            ),
            B(
              'Nginx forwards underscored headers unchanged, but Node\'s HTTP parser hides them from <code>req.headers</code> for CGI safety',
              'Nginx vẫn chuyển tiếp header có gạch dưới nguyên vẹn, nhưng bộ phân tích HTTP của Node ẩn chúng khỏi <code>req.headers</code>',
            ),
          ],
          correct: 0,
          explanation: EX(
            'This is one of the hardest proxy defaults to diagnose, because Nginx only records <code>client sent invalid header line</code> at the <code>info</code> log level — so at the default <code>error</code> level nothing appears in <code>error.log</code>: the application says the header is missing, the client swears it sent it, and <code>curl</code> straight to the backend proves the client right. The default dates back to CGI hazards with underscored header names. Two ways out: rename the header to use hyphens, which HTTP conventions prefer and avoids the same trap on the next proxy in the chain; or set <code>underscores_in_headers on;</code> — valid only at <code>http</code> or <code>server</code> level, never inside a <code>location</code>.',
            'Đây là một trong những mặc định proxy khó chẩn đoán nhất, vì Nginx chỉ ghi <code>client sent invalid header line</code> ở mức log <code>info</code> — nên ở mức mặc định <code>error</code> thì chẳng có gì hiện trong <code>error.log</code>: ứng dụng bảo thiếu header, client thề là đã gửi, và <code>curl</code> thẳng vào backend chứng minh client nói đúng. Mặc định này bắt nguồn từ rủi ro của CGI với tên header có gạch dưới. Hai lối ra: ĐỔI TÊN header sang dùng gạch nối — đúng thói quen chuẩn HTTP và tránh lặp lại bẫy này ở proxy tiếp theo trong chuỗi; hoặc đặt <code>underscores_in_headers on;</code> — và nhớ chỉ thị này chỉ hợp lệ ở tầng <code>http</code> hoặc <code>server</code>, không bao giờ bên trong một <code>location</code>.',
          ),
        }),

        // q27 · đáp án 1
        mcq({
          prompt: B(
            'Nginx is the first thing the internet reaches. A rate limiter and an audit log both need "the client". Which value should they key on, and what is the one way to lose it?',
            'Nginx là thứ đầu tiên Internet chạm tới. Một bộ giới hạn tần suất và một nhật ký kiểm toán đều cần "địa chỉ client". Chúng nên khoá theo giá trị nào, và đâu là cách khiến bạn tự đánh mất nó?',
          ),
          options: [
            B(
              'The leftmost IP in <code>X-Forwarded-For</code>, because HTTP proxies always preserve the true client address there',
              'Địa chỉ ngoài cùng trái của <code>X-Forwarded-For</code>, vì các proxy HTTP luôn giữ nguyên địa chỉ client thật ở đó',
            ),
            B(
              '<code>$remote_addr</code> (the unforgeable TCP peer); an overly broad <code>set_real_ip_from</code> lets callers spoof it',
              '<code>$remote_addr</code> (địa chỉ TCP đối tác); khai <code>set_real_ip_from</code> quá rộng sẽ trao nó cho người gọi',
            ),
            B(
              '<code>$http_x_real_ip</code>, because Nginx validates that incoming header against the TCP socket before passing it on',
              '<code>$http_x_real_ip</code>, vì Nginx đối chiếu header đi vào đó với socket TCP trước khi truyền tiếp sang ứng dụng',
            ),
            B(
              'The rightmost entry in <code>X-Forwarded-For</code>, since only trusted proxies can append there',
              'Mục ngoài cùng phải của <code>X-Forwarded-For</code>, vì chỉ proxy đáng tin mới ghi được vào đó',
            ),
          ],
          correct: 1,
          explanation: EX(
            '<code>$proxy_add_x_forwarded_for</code> is defined as "the incoming header, a comma, then <code>$remote_addr</code>" — correct behaviour for a proxy chain, and it means the LEFTMOST entry was written by whoever called you. At the edge that is the client, so <code>xff.split(",")[0]</code> reads exactly the value an attacker chose. <code>$remote_addr</code> is the TCP peer address and is not forgeable over TCP. The trap is <code>set_real_ip_from</code>: it tells Nginx to REWRITE <code>$remote_addr</code> from the forwarded header for connections coming from the listed addresses, so listing a whole private range "to be safe" hands the attacker the last honest value you had. Trust exactly the addresses of proxies you operate, and nothing else.',
            '<code>$proxy_add_x_forwarded_for</code> được định nghĩa là "header đi vào, một dấu phẩy, rồi <code>$remote_addr</code>" — đó là hành vi ĐÚNG cho một chuỗi proxy, và nó có nghĩa mục TRÁI NHẤT do chính người gọi bạn viết ra. Ở rìa mạng thì người gọi là client, nên <code>xff.split(",")[0]</code> đọc đúng cái giá trị mà kẻ tấn công đã chọn. <code>$remote_addr</code> là địa chỉ TCP đối tác, không giả mạo được qua TCP. Cái bẫy nằm ở <code>set_real_ip_from</code>: nó bảo Nginx VIẾT LẠI <code>$remote_addr</code> từ header chuyển tiếp đối với các kết nối tới từ những địa chỉ được liệt kê, nên khai cả một dải mạng riêng "cho chắc" là trao cho kẻ tấn công cái giá trị trung thực cuối cùng bạn còn. Hãy tin đúng những địa chỉ proxy DO BẠN vận hành, và không tin gì thêm.',
          ),
        }),

        // q28 · đáp án 2
        mcq({
          prompt: B(
            'An HTTP/1.1 upstream streams four small <code>text/event-stream</code> events behind Nginx configured with <code>proxy_http_version 1.1;</code>, <code>proxy_buffering on;</code>, <code>proxy_read_timeout 60s;</code>, and <code>gzip on;</code> (with <code>text/event-stream</code> in <code>gzip_types</code>). Instead of arriving one by one, all four events arrive together in one burst at the end. What is actually holding the stream back?',
            'Một upstream HTTP/1.1 phát dần bốn sự kiện nhỏ <code>text/event-stream</code> qua Nginx có cấu hình <code>proxy_http_version 1.1;</code>, <code>proxy_buffering on;</code>, <code>proxy_read_timeout 60s;</code> và <code>gzip on;</code> (với <code>text/event-stream</code> nằm trong <code>gzip_types</code>). Thay vì tới từng mẩu một, cả bốn sự kiện lại dồn thành một cú duy nhất ở cuối. Thủ phạm THẬT đang giữ luồng lại là gì?',
          ),
          options: [
            B(
              '<code>proxy_buffering on</code> — it always holds the entire upstream response in memory until the backend closes',
              '<code>proxy_buffering on</code> — nó luôn giữ toàn bộ phản hồi upstream trong bộ nhớ cho tới khi backend kết thúc',
            ),
            B(
              '<code>proxy_read_timeout 60s</code> — a long read timeout tells Nginx to coalesce chunks into one flush',
              '<code>proxy_read_timeout 60s</code> — timeout đọc dài khiến Nginx gom các mẩu lại thành một lần xả duy nhất',
            ),
            B(
              '<code>gzip</code> — the compressor buffers input before emitting output; without it, buffering on and off stream alike',
              '<code>gzip</code> — bộ nén gom dữ liệu đầu vào trước khi nhả ra; bỏ nén đi thì bật hay tắt buffering đều chảy như nhau',
            ),
            B(
              'Chunked transfer cannot stream through Nginx at all, so Nginx must collect the full body before writing',
              'Phản hồi chunked không thể chảy dần qua Nginx, nên Nginx buộc phải gom trọn thân trước khi ghi xuống',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The folklore aims at the wrong directive. Measured with a probe reading raw bytes off the socket, a direct call, a proxied call with buffering ON (gzip off) and a proxied call with buffering OFF (gzip off) all delivered the four chunks at 0.40 / 0.80 / 1.20 / 1.60 s — identical. Only when gzip compressed the response did all four collapse into one burst at 1.60 s. Turning off <code>proxy_buffering</code> appears to fix it only by side effect (it marks each buffer for immediate flush, forcing gzip to sync-flush), and it costs you the slow-client protection buffering exists for: with buffering on, Nginx drains the upstream at full speed and frees your app worker in milliseconds. Fix it at the route (<code>gzip off;</code> in that location, or keep <code>text/event-stream</code> out of <code>gzip_types</code>), or let the app send <code>X-Accel-Buffering: no</code> when needed.',
            'Lời truyền miệng nhắm vào nhầm chỉ thị. Đo bằng đầu dò đọc byte thô ngay ở socket: gọi thẳng, gọi qua proxy với buffering BẬT (gzip tắt), và gọi qua proxy với buffering TẮT (gzip tắt) — cả ba đều nhả bốn mẩu ở 0,40 / 0,80 / 1,20 / 1,60 s, y hệt nhau. Chỉ khi gzip nén phản hồi thì cả bốn mới dồn thành MỘT cú ở 1,60 s. Tắt <code>proxy_buffering</code> chỉ có vẻ chữa được do tác dụng phụ (nó gắn cờ xả ngay cho từng bộ đệm khiến gzip buộc phải sync-flush), đổi lại bạn mất lớp che chắn trước client chậm — thứ mà buffering sinh ra để làm: khi bật, Nginx hút cạn upstream ở tốc độ tối đa và thả worker ứng dụng ra sau vài mili giây. Hãy sửa ngay tại tuyến (<code>gzip off;</code> trong đúng location đó, hoặc đừng đưa <code>text/event-stream</code> vào <code>gzip_types</code>), hoặc để ứng dụng gửi <code>X-Accel-Buffering: no</code> khi cần.',
          ),
        }),

        // q29 · đáp án 0
        mcq({
          prompt: B(
            'Three upstream failures against the same block, measured on nginx/1.27.5.' + code(
              '/cham  (upstream im lang, proxy_read_timeout 2s) -> 504 sau 2.017s\n' +
              '   error.log: upstream timed out (110) while reading response header from upstream\n' +
              '/chet  (cong 9999 khong ai nghe)                 -> 502 sau 0.0004s\n' +
              '   error.log: connect() failed (111: Connection refused) while connecting to upstream\n' +
              '/dut   (upstream dong socket giua chung)          -> 502 sau 0.0009s\n' +
              '   error.log: upstream prematurely closed connection while reading response header',
            ) + 'Which reading is correct?',
            'Ba kiểu hỏng của upstream trên cùng một khối, đo trên nginx/1.27.5.' + code(
              '/cham  (upstream im lang, proxy_read_timeout 2s) -> 504 sau 2.017s\n' +
              '   error.log: upstream timed out (110) while reading response header from upstream\n' +
              '/chet  (cong 9999 khong ai nghe)                 -> 502 sau 0.0004s\n' +
              '   error.log: connect() failed (111: Connection refused) while connecting to upstream\n' +
              '/dut   (upstream dong socket giua chung)          -> 502 sau 0.0009s\n' +
              '   error.log: upstream prematurely closed connection while reading response header',
            ) + 'Cách đọc nào ĐÚNG?',
          ),
          options: [
            B(
              '504 means a timeout expired (read here, though connect timeout can also give 504); 502 means a refused or broken upstream — and <code>proxy_connect_timeout</code> never ran in row two',
              '504 là hết giờ (ở đây là đọc, nhưng hết giờ kết nối cũng ra 504); 502 là kết nối bị từ chối hoặc đứt gãy — còn <code>proxy_connect_timeout</code> không hề chạy ở dòng hai',
            ),
            B(
              'All three rows are upstream timeouts of different kinds, and which 5xx code Nginx returns is decided by <code>proxy_next_upstream</code> rather than by the failure phase',
              'Cả ba dòng đều là các dạng timeout của upstream, và mã 5xx nào được trả về hoàn toàn do <code>proxy_next_upstream</code> quyết định chứ không do pha xảy ra sự cố',
            ),
            B(
              '502 always means the upstream returned its own 5xx status that Nginx forwarded verbatim, whereas 504 always means a firewall dropped packets in transit',
              '502 luôn có nghĩa upstream tự trả mã 5xx và Nginx chuyển nguyên về client, còn 504 luôn có nghĩa tường lửa đã âm thầm vứt bỏ gói tin trên đường truyền',
            ),
            B(
              'Lowering <code>proxy_connect_timeout</code> to one second turns rows two and three into 504, because a shorter connect timer promotes connection errors into gateway timeouts',
              'Hạ <code>proxy_connect_timeout</code> xuống một giây sẽ biến dòng hai và ba thành 504, vì đồng hồ kết nối ngắn hơn sẽ đổi lỗi kết nối thành lỗi hết giờ cổng',
            ),
          ],
          correct: 0,
          explanation: EX(
            '504 means an upstream TIMEOUT expired (whether connecting, sending, or reading headers — so read the error-log phase phrase to see whether Nginx reached the app or timed out in <code>connect()</code>), while 502 means an immediate connection failure or broken upstream response. Row two also shows why <code>proxy_connect_timeout</code> so often appears to do nothing: a closed port sends an immediate TCP refusal, so the answer arrives in under a millisecond and no timer ever runs. That directive only bites when packets are silently DROPPED — a firewall, a dead host, a wrong security group. Always read the error-log phrase rather than just the status, because it names the phase: <code>connect()</code>, <code>while reading response header from upstream</code>, or <code>while reading upstream</code>. That last one is the dangerous case: once response headers are on the wire Nginx can no longer choose an error, so a backend that goes quiet mid-body produces a 200 with a truncated body.',
            '504 nghĩa là một TIMEOUT tới upstream đã hết hạn (dù là khi kết nối, gửi, hay đọc header — nên hãy đọc cụm chỉ pha trong error log để biết Nginx đã tới được app hay hết giờ ngay ở <code>connect()</code>), còn 502 nghĩa là lỗi kết nối tức thì hoặc phản hồi upstream đứt gãy. Dòng hai còn cho thấy vì sao <code>proxy_connect_timeout</code> hay có vẻ vô dụng: một cổng đóng gửi lời TỪ CHỐI TCP ngay lập tức, nên kết quả về trong chưa tới một mili giây và chẳng đồng hồ nào kịp chạy. Chỉ thị đó chỉ cắn khi gói tin bị VỨT trong im lặng — một tường lửa, một máy chết, một nhóm bảo mật sai. Hãy đọc CÂU CHỮ trong error log thay vì chỉ nhìn mã trạng thái, vì nó gọi tên cái PHA: <code>connect()</code>, <code>while reading response header from upstream</code>, hay <code>while reading upstream</code>. Cái cuối mới là ca nguy hiểm: một khi header phản hồi đã lên dây thì Nginx không còn đổi sang mã lỗi được nữa, nên một backend im bặt giữa thân sẽ cho ra cú 200 với thân bị cụt.',
          ),
        }),

        // q30 · đáp án 3
        mcq({
          prompt: B(
            'A working WebSocket server behind a plain <code>proxy_pass</code> block never connects. The browser reports "connection closed before the handshake completed", with no errors in the Nginx or upstream error logs and no 5xx failure anywhere. What is the state of things, and what one probe settles it?',
            'Một máy chủ WebSocket hoạt động tốt nằm sau một khối <code>proxy_pass</code> bình thường thì không bao giờ kết nối được. Trình duyệt báo "connection closed before the handshake completed", trong khi error log của Nginx lẫn upstream đều sạch và không có lỗi 5xx nào. Tình trạng thật là gì, và MỘT phép dò nào chốt được chuyện đó?',
          ),
          options: [
            B(
              'TLS termination is stripping the upgrade because ALPN HTTP/2 cannot carry it; probe with <code>openssl s_client -alpn</code> and compare both hops',
              'Việc kết thúc TLS đang nuốt mất cú nâng cấp vì HTTP/2 qua ALPN không mang nổi nó; hãy dò bằng <code>openssl s_client -alpn</code> ở cả hai chặng',
            ),
            B(
              'The upstream crashes during the handshake and its supervisor restarts it before logs flush; probe by watching container stderr and restart counts',
              'Tiến trình upstream sập ngay lúc bắt tay và trình giám sát khởi động lại trước khi kịp ghi log; hãy dò bằng cách xem stderr và số lần restart',
            ),
            B(
              'A stateful firewall kills the long-lived socket right after the upgrade succeeds; capture packets on both ends and match the RST to the idle timer',
              'Một tường lửa có trạng thái cắt socket sống lâu ngay sau khi nâng cấp xong; hãy bắt gói ở cả hai đầu và đối chiếu gói RST với đồng hồ nhàn rỗi',
            ),
            B(
              'By default Nginx strips <code>Upgrade</code> and <code>Connection</code>, so the upstream sees a plain GET (not 101); send a raw handshake and read the status line',
              'Mặc định Nginx gỡ <code>Upgrade</code> và <code>Connection</code> nên upstream chỉ thấy GET thường (không trả 101); hãy gửi cú bắt tay thô rồi đọc dòng trạng thái',
            ),
          ],
          correct: 3,
          explanation: EX(
            'This is not a bug or a missing module: <code>Upgrade</code>, <code>Connection</code>, <code>Keep-Alive</code>, <code>Transfer-Encoding</code> and <code>TE</code> are hop-by-hop headers that apply to ONE hop, so a proxy strips them from the incoming request by default rather than forwarding them blindly. Your upstream therefore receives a plain HTTP GET and answers as such (often 200 on a combined HTTP+WebSocket app, or 426 Upgrade Required on a standalone WebSocket server) instead of <code>101 Switching Protocols</code>. To re-establish the upgrade on the upstream hop, configure four directives: <code>proxy_http_version 1.1;</code>, <code>proxy_set_header Upgrade $http_upgrade;</code>, <code>proxy_set_header Connection $connection_upgrade;</code> fed by a <code>map</code> at the <code>http</code> level, and a long <code>proxy_read_timeout</code> so an idle socket is not closed after 60 seconds. The map matters because hard-coding <code>Connection "upgrade"</code> lies on ordinary requests. The one honest probe is the status line: <code>101</code> means the proxy passed the upgrade; anything else (such as 200 or 426) points straight here.',
            'Đây không phải lỗi và cũng không phải thiếu module: <code>Upgrade</code>, <code>Connection</code>, <code>Keep-Alive</code>, <code>Transfer-Encoding</code> và <code>TE</code> là các header từng-chặng chỉ áp dụng cho MỘT chặng, nên mặc định proxy sẽ gỡ chúng khỏi request đến thay vì tự động chuyển tiếp. Vì thế upstream của bạn chỉ nhận được một GET HTTP bình thường và trả lời tương ứng (thường là 200 trên app gộp HTTP+WebSocket, hoặc 426 Upgrade Required trên máy chủ WebSocket thuần) thay vì <code>101 Switching Protocols</code>. Để thiết lập lại cú nâng cấp trên chặng tới upstream, bạn cấu hình bốn chỉ thị: <code>proxy_http_version 1.1;</code>, <code>proxy_set_header Upgrade $http_upgrade;</code>, <code>proxy_set_header Connection $connection_upgrade;</code> lấy từ một <code>map</code> ở tầng <code>http</code>, và một <code>proxy_read_timeout</code> đủ dài để socket rảnh không bị đóng sau 60 giây. Cái map rất quan trọng vì viết cứng <code>Connection "upgrade"</code> sẽ sai trên các request bình thường. Còn phép dò trung thực duy nhất là DÒNG TRẠNG THÁI: <code>101</code> nghĩa là proxy đã truyền cú nâng cấp; mã khác (như 200 hay 426) chỉ thẳng vào đúng chỗ này.',
          ),
        }),

        // ── 2 câu lập trình ─────────────────────────────────────────────
        codeQ({
          points: 5,
          language: 'javascript',
          prompt: B(
            '<p><b>Q31 — Implement the location-matching algorithm (chapter 2).</b> Nginx does NOT read <code>location</code> blocks top to bottom and take the first match. Implement the algorithm it really runs, then run it over a list of URIs. Every expected line below was produced by the real nginx/1.27.5 with exactly these seven blocks.</p>' +
            '<p><code>chon(uri)</code> returns <code>{ khoi, buoc }</code> where <code>khoi</code> is the <code>ten</code> of the winning location and <code>buoc</code> is the step number that decided it:</p>' +
            '<ul>' +
            '<li><b>Step 1</b> — an <code>exact</code> location whose <code>mau</code> EQUALS the URI wins immediately; nothing else is examined.</li>' +
            '<li><b>Step 2</b> — among <code>prefix</code> and <code>caret</code> locations, remember the LONGEST <code>mau</code> that the URI starts with. Length decides; array position never does. This is not yet a decision.</li>' +
            '<li><b>Step 3</b> — if that remembered candidate is a <code>caret</code>, commit to it now and skip step 4. Report <code>buoc: 3</code>.</li>' +
            '<li><b>Step 4</b> — otherwise test the <code>regex</code> locations in ARRAY ORDER and the first whose <code>mau.test(uri)</code> is true wins outright, beating the remembered prefix. Report <code>buoc: 4</code>.</li>' +
            '<li><b>Step 5</b> — no regex matched, so the remembered prefix handles it. Report <code>buoc: 5</code> (and <code>buoc: 1</code> for a step-1 win).</li>' +
            '<li>If nothing at all matched, return <code>{ khoi: null, buoc: 0 }</code>.</li>' +
            '</ul>' +
            '<p><code>demBuoc(uris)</code> returns one string counting how many URIs were decided at each step, keys ascending, in the form <code>"1=2 3=1 5=4"</code>. Steps with a count of zero are omitted.</p>' +
            '<p>Keep the given data and the printing block exactly as they are, and do not install anything.</p>',

            '<p><b>Câu 31 — Cài đặt thuật toán chọn location (chương 2).</b> Nginx KHÔNG đọc các khối <code>location</code> từ trên xuống rồi lấy cái khớp đầu tiên. Hãy cài đặt đúng thuật toán mà nó thật sự chạy, rồi cho chạy trên một loạt URI. Mọi dòng kết quả mong đợi bên dưới đều do chính nginx/1.27.5 thật sinh ra với đúng bảy khối này.</p>' +
            '<p><code>chon(uri)</code> trả về <code>{ khoi, buoc }</code> với <code>khoi</code> là <code>ten</code> của location thắng cuộc và <code>buoc</code> là số hiệu bước đã quyết định:</p>' +
            '<ul>' +
            '<li><b>Bước 1</b> — một location loại <code>exact</code> có <code>mau</code> BẰNG ĐÚNG URI thì thắng ngay lập tức; không xét gì thêm.</li>' +
            '<li><b>Bước 2</b> — trong các location <code>prefix</code> và <code>caret</code>, NHỚ lấy <code>mau</code> DÀI NHẤT mà URI bắt đầu bằng nó. Độ dài quyết định; vị trí trong mảng thì không bao giờ. Đây chưa phải một quyết định.</li>' +
            '<li><b>Bước 3</b> — nếu ứng viên vừa nhớ là loại <code>caret</code> thì chốt luôn và BỎ QUA bước 4. Báo <code>buoc: 3</code>.</li>' +
            '<li><b>Bước 4</b> — nếu không thì thử các location <code>regex</code> theo ĐÚNG THỨ TỰ MẢNG và cái đầu tiên có <code>mau.test(uri)</code> đúng sẽ thắng dứt điểm, thắng cả tiền tố đã nhớ. Báo <code>buoc: 4</code>.</li>' +
            '<li><b>Bước 5</b> — không regex nào khớp nên tiền tố đã nhớ đứng ra xử lý. Báo <code>buoc: 5</code> (và <code>buoc: 1</code> cho ca thắng ở bước 1).</li>' +
            '<li>Nếu chẳng có gì khớp thì trả về <code>{ khoi: null, buoc: 0 }</code>.</li>' +
            '</ul>' +
            '<p><code>demBuoc(uris)</code> trả về MỘT chuỗi đếm xem mỗi bước quyết định bao nhiêu URI, khoá tăng dần, dạng <code>"1=2 3=1 5=4"</code>. Bước nào đếm được 0 thì bỏ đi.</p>' +
            '<p>Giữ nguyên phần dữ liệu cho sẵn và khối in kết quả, và không cài thêm thư viện nào.</p>',
          ),
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            '// Đúng bảy khối location đã chạy thật trên nginx/1.27.5.\n' +
            'const LOCATIONS = [\n' +
            "  { ten: '= /k',             loai: 'exact',  mau: '/k' },\n" +
            "  { ten: '^~ /k/ao',         loai: 'caret',  mau: '/k/ao' },\n" +
            "  { ten: '~ .txt',           loai: 'regex',  mau: /\\.txt/ },\n" +
            "  { ten: '~* .png .gif',     loai: 'regex',  mau: /\\.(png|gif)$/i },\n" +
            "  { ten: '/k/ao/sau',        loai: 'prefix', mau: '/k/ao/sau' },\n" +
            "  { ten: '/k',               loai: 'prefix', mau: '/k' },\n" +
            "  { ten: '/',                loai: 'prefix', mau: '/' },\n" +
            '];\n\n' +
            'const URIS = [\n' +
            "  '/k', '/k/', '/kx', '/khac', '/kao',\n" +
            "  '/k/ao', '/k/ao.txt', '/k/ao/x', '/k/ao/anh.png',\n" +
            "  '/k/ao/sau/y', '/k/ao/sau/x.txt', '/k/ao/sau/anh.png',\n" +
            "  '/k/x.txt', '/k/x.TXT', '/k/anh.PNG', '/k.txt',\n" +
            "  '/K/X.PNG', '/K', '/',\n" +
            '];\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function chon(uri) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function demBuoc(uris) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'for (const u of URIS) {\n' +
            '  const r = chon(u);\n' +
            "  console.log(u.padEnd(18), 'buoc=' + r.buoc, r.khoi);\n" +
            '}\n' +
            "console.log('demBuoc:', demBuoc(URIS));\n",
          expectedOutput:
            '/k                 buoc=1 = /k\n' +
            '/k/                buoc=5 /k\n' +
            '/kx                buoc=5 /k\n' +
            '/khac              buoc=5 /k\n' +
            '/kao               buoc=5 /k\n' +
            '/k/ao              buoc=3 ^~ /k/ao\n' +
            '/k/ao.txt          buoc=3 ^~ /k/ao\n' +
            '/k/ao/x            buoc=3 ^~ /k/ao\n' +
            '/k/ao/anh.png      buoc=3 ^~ /k/ao\n' +
            '/k/ao/sau/y        buoc=5 /k/ao/sau\n' +
            '/k/ao/sau/x.txt    buoc=4 ~ .txt\n' +
            '/k/ao/sau/anh.png  buoc=4 ~* .png .gif\n' +
            '/k/x.txt           buoc=4 ~ .txt\n' +
            '/k/x.TXT           buoc=5 /k\n' +
            '/k/anh.PNG         buoc=4 ~* .png .gif\n' +
            '/k.txt             buoc=4 ~ .txt\n' +
            '/K/X.PNG           buoc=4 ~* .png .gif\n' +
            '/K                 buoc=5 /\n' +
            '/                  buoc=5 /\n' +
            'demBuoc: 1=1 3=4 4=6 5=8',
          sampleSolution:
            'function chon(uri) {\n' +
            '  // Bước 1 — khớp chính xác là đoản mạch, không xét gì thêm.\n' +
            "  for (const l of LOCATIONS) {\n" +
            "    if (l.loai === 'exact' && l.mau === uri) return { khoi: l.ten, buoc: 1 };\n" +
            '  }\n\n' +
            '  // Bước 2 — nhớ tiền tố DÀI NHẤT; độ dài quyết định, vị trí thì không.\n' +
            '  let nho = null;\n' +
            '  for (const l of LOCATIONS) {\n' +
            "    if (l.loai !== 'prefix' && l.loai !== 'caret') continue;\n" +
            '    if (!uri.startsWith(l.mau)) continue;\n' +
            '    if (!nho || l.mau.length > nho.mau.length) nho = l;\n' +
            '  }\n\n' +
            '  // Bước 3 — tiền tố dài nhất mang ^~ thì chốt luôn, BỎ QUA đám regex.\n' +
            "  if (nho && nho.loai === 'caret') return { khoi: nho.ten, buoc: 3 };\n\n" +
            '  // Bước 4 — regex theo ĐÚNG thứ tự mảng, cái đầu tiên khớp là thắng.\n' +
            '  for (const l of LOCATIONS) {\n' +
            "    if (l.loai === 'regex' && l.mau.test(uri)) return { khoi: l.ten, buoc: 4 };\n" +
            '  }\n\n' +
            '  // Bước 5 — quay về tiền tố đã nhớ.\n' +
            '  if (nho) return { khoi: nho.ten, buoc: 5 };\n' +
            '  return { khoi: null, buoc: 0 };\n' +
            '}\n\n' +
            'function demBuoc(uris) {\n' +
            '  const d = {};\n' +
            '  for (const u of uris) {\n' +
            '    const b = chon(u).buoc;\n' +
            '    d[b] = (d[b] || 0) + 1;\n' +
            '  }\n' +
            '  return Object.keys(d)\n' +
            '    .map(Number)\n' +
            '    .sort((a, b) => a - b)\n' +
            "    .map((k) => k + '=' + d[k])\n" +
            "    .join(' ');\n" +
            '}\n',
          rubric: RUBRIC_CODE,
        }),

        codeQ({
          points: 5,
          language: 'javascript',
          prompt: B(
            '<p><b>Q32 — Rebuild the upstream URL from <code>proxy_pass</code> (chapter 3).</b> One character in <code>proxy_pass</code> decides whether your application receives <code>/api/nguoi/1</code> or <code>/nguoi/1</code> — or something broken that neither of you wrote. Implement <code>dungUrl(cau)</code>, which reproduces the rule exactly. Every expected line below was produced by the real nginx/1.27.5 against an upstream that prints the path it received.</p>' +
            '<p>Return <code>{ url, dang, canhBao }</code>:</p>' +
            '<ul>' +
            '<li>Split <code>pass</code> into an ORIGIN (<code>http://host:port</code>) and a PATH (everything from the first <code>/</code> after the origin). No path at all means the pass-through form.</li>' +
            '<li><b>Pass-through</b> (no path): the upstream path is <code>uri</code> unchanged. <code>dang</code> is <code>"chuyen-tiep"</code>.</li>' +
            '<li><b>Substituting</b> (any path, a bare <code>/</code> included): cut <code>loc</code> off the FRONT of <code>uri</code> and paste the pass path in its place — a literal splice, with no tidying of the join. <code>dang</code> is <code>"thay-the"</code>.</li>' +
            '<li>Append <code>"?" + args</code> when <code>args</code> is a non-empty string, in both forms.</li>' +
            '<li><code>url</code> is <code>origin + path + query</code>.</li>' +
            '<li><code>canhBao</code> reports a trailing-slash MISMATCH in the substituting form only. If <code>loc</code> and the pass path disagree about ending in <code>/</code>: it is <code>"gach-doi"</code> when the pass path ends in <code>/</code>, and <code>"dinh-lien"</code> when <code>loc</code> ends in <code>/</code>. Otherwise it is the empty string.</li>' +
            '</ul>' +
            '<p><code>demCanhBao(list)</code> returns one string counting the non-empty warnings, keys sorted alphabetically, in the form <code>"dinh-lien=1 gach-doi=2"</code>.</p>' +
            '<p>Keep the given data and the printing block exactly as they are, and do not install anything.</p>',

            '<p><b>Câu 32 — Dựng lại URL upstream từ <code>proxy_pass</code> (chương 3).</b> MỘT ký tự trong <code>proxy_pass</code> quyết định ứng dụng của bạn nhận được <code>/api/nguoi/1</code> hay <code>/nguoi/1</code> — hoặc một thứ hỏng mà cả hai bên đều không viết ra. Hãy cài đặt <code>dungUrl(cau)</code> tái hiện đúng cái luật ấy. Mọi dòng kết quả mong đợi bên dưới đều do chính nginx/1.27.5 thật sinh ra, với một upstream in lại đường dẫn nó nhận được.</p>' +
            '<p>Trả về <code>{ url, dang, canhBao }</code>:</p>' +
            '<ul>' +
            '<li>Tách <code>pass</code> thành phần GỐC (<code>http://host:port</code>) và phần ĐƯỜNG DẪN (mọi thứ kể từ dấu <code>/</code> đầu tiên sau phần gốc). Không có đường dẫn nào nghĩa là dạng chuyển tiếp.</li>' +
            '<li><b>Chuyển tiếp</b> (không đường dẫn): đường dẫn gửi lên upstream là <code>uri</code> nguyên vẹn. <code>dang</code> là <code>"chuyen-tiep"</code>.</li>' +
            '<li><b>Thay thế</b> (có đường dẫn, kể cả một dấu <code>/</code> trơ trọi): cắt <code>loc</code> khỏi ĐẦU <code>uri</code> rồi dán đường dẫn của pass vào chỗ đó — một phép nối NGUYÊN VĂN, không dọn dẹp gì ở mối nối. <code>dang</code> là <code>"thay-the"</code>.</li>' +
            '<li>Nối thêm <code>"?" + args</code> khi <code>args</code> là chuỗi khác rỗng, ở cả hai dạng.</li>' +
            '<li><code>url</code> là <code>gốc + đường dẫn + phần truy vấn</code>.</li>' +
            '<li><code>canhBao</code> báo LỆCH dấu gạch chéo cuối, chỉ ở dạng thay thế. Nếu <code>loc</code> và đường dẫn của pass bất đồng về chuyện có kết thúc bằng <code>/</code> hay không: là <code>"gach-doi"</code> khi đường dẫn của pass kết thúc bằng <code>/</code>, và là <code>"dinh-lien"</code> khi <code>loc</code> kết thúc bằng <code>/</code>. Còn lại là chuỗi rỗng.</li>' +
            '</ul>' +
            '<p><code>demCanhBao(list)</code> trả về MỘT chuỗi đếm các cảnh báo khác rỗng, khoá xếp theo bảng chữ cái, dạng <code>"dinh-lien=1 gach-doi=2"</code>.</p>' +
            '<p>Giữ nguyên phần dữ liệu cho sẵn và khối in kết quả, và không cài thêm thư viện nào.</p>',
          ),
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            '// Mười ca đã chạy thật trên nginx/1.27.5 với upstream in lai duong dan.\n' +
            'const CAC_CA = [\n' +
            "  { loc: '/p1/',  pass: 'http://up:9101',      uri: '/p1/nguoi/1', args: 'q=2' },\n" +
            "  { loc: '/p2',   pass: 'http://up:9101',      uri: '/p2/nguoi/1', args: 'q=2' },\n" +
            "  { loc: '/p3/',  pass: 'http://up:9101/',     uri: '/p3/nguoi/1', args: 'q=2' },\n" +
            "  { loc: '/p4',   pass: 'http://up:9101/',     uri: '/p4/nguoi/1', args: 'q=2' },\n" +
            "  { loc: '/p5/',  pass: 'http://up:9101/moi/', uri: '/p5/nguoi/1', args: 'q=2' },\n" +
            "  { loc: '/p6/',  pass: 'http://up:9101/moi',  uri: '/p6/nguoi/1', args: 'q=2' },\n" +
            "  { loc: '/p7',   pass: 'http://up:9101/moi/', uri: '/p7/nguoi/1', args: 'q=2' },\n" +
            "  { loc: '/x',    pass: 'http://up:9101',      uri: '/xyz',        args: '' },\n" +
            "  { loc: '/api/', pass: 'http://up:9101/v1',   uri: '/api/nguoi',  args: '' },\n" +
            "  { loc: '/q/',   pass: 'http://up:9101/v2/',  uri: '/q/a/b',      args: '' },\n" +
            '];\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function dungUrl(cau) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function demCanhBao(list) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'for (const c of CAC_CA) {\n' +
            '  const r = dungUrl(c);\n' +
            "  console.log(c.loc.padEnd(6), r.dang.padEnd(12), r.url, r.canhBao || '-');\n" +
            '}\n' +
            "console.log('demCanhBao:', demCanhBao(CAC_CA));\n",
          expectedOutput:
            '/p1/   chuyen-tiep  http://up:9101/p1/nguoi/1?q=2 -\n' +
            '/p2    chuyen-tiep  http://up:9101/p2/nguoi/1?q=2 -\n' +
            '/p3/   thay-the     http://up:9101/nguoi/1?q=2 -\n' +
            '/p4    thay-the     http://up:9101//nguoi/1?q=2 gach-doi\n' +
            '/p5/   thay-the     http://up:9101/moi/nguoi/1?q=2 -\n' +
            '/p6/   thay-the     http://up:9101/moinguoi/1?q=2 dinh-lien\n' +
            '/p7    thay-the     http://up:9101/moi//nguoi/1?q=2 gach-doi\n' +
            '/x     chuyen-tiep  http://up:9101/xyz -\n' +
            '/api/  thay-the     http://up:9101/v1nguoi dinh-lien\n' +
            '/q/    thay-the     http://up:9101/v2/a/b -\n' +
            'demCanhBao: dinh-lien=2 gach-doi=2',
          sampleSolution:
            'function dungUrl(cau) {\n' +
            '  const { loc, pass, uri, args } = cau;\n\n' +
            '  // Tách gốc và đường dẫn: dấu / đầu tiên SAU "scheme://" mở đầu đường dẫn.\n' +
            "  const sauScheme = pass.indexOf('://') + 3;\n" +
            "  const cheo = pass.indexOf('/', sauScheme);\n" +
            '  const goc = cheo === -1 ? pass : pass.slice(0, cheo);\n' +
            "  const duongDanPass = cheo === -1 ? '' : pass.slice(cheo);\n\n" +
            "  const truyVan = args ? '?' + args : '';\n\n" +
            "  if (duongDanPass === '') {\n" +
            '    // Không có đường dẫn: URI đi NGUYÊN VẸN, y như root.\n' +
            "    return { url: goc + uri + truyVan, dang: 'chuyen-tiep', canhBao: '' };\n" +
            '  }\n\n' +
            '  // Có đường dẫn: cắt tiền tố đã khớp, dán đường dẫn của pass vào — nguyên văn.\n' +
            '  const conLai = uri.startsWith(loc) ? uri.slice(loc.length) : uri;\n' +
            '  const duongDan = duongDanPass + conLai;\n\n' +
            "  const locCoCheo = loc.endsWith('/');\n" +
            "  const passCoCheo = duongDanPass.endsWith('/');\n" +
            "  let canhBao = '';\n" +
            "  if (locCoCheo !== passCoCheo) canhBao = passCoCheo ? 'gach-doi' : 'dinh-lien';\n\n" +
            "  return { url: goc + duongDan + truyVan, dang: 'thay-the', canhBao };\n" +
            '}\n\n' +
            'function demCanhBao(list) {\n' +
            '  const d = {};\n' +
            '  for (const c of list) {\n' +
            '    const w = dungUrl(c).canhBao;\n' +
            '    if (!w) continue;\n' +
            '    d[w] = (d[w] || 0) + 1;\n' +
            '  }\n' +
            "  return Object.keys(d).sort().map((k) => k + '=' + d[k]).join(' ');\n" +
            '}\n',
          rubric: RUBRIC_CODE,
        }),
      ],
    },
  ],
};
