export default {
  title: "19.10 — Chapter 19 quiz|||19.10 — Kiểm tra Chương 19",
  slug: "lnx-19-10-quiz",
  type: 'QUIZ',
  isFreePreview: true,
  description: "Tám câu hỏi tình huống tổng hợp toàn bộ Chương 19: tìm kiếm bằng rg/git grep, nano/pico và vim, vòng sửa–thử với git stash/restore, cổng bị chiếm và next-server, tee kèm pipefail, curl kết hợp jq, psql an toàn trong script và quy trình gỡ lỗi dự án lạ.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 19 · Quiz</span>
<h2>Eight situations from a real project</h2>
<p class="lead">Each question puts you in front of a terminal with something going wrong: a file you cannot find, a port that is taken, a log that lies, a query that breaks. Pick what you would do.</p>

<div class="callout ok">
  <p><strong>Goal: 7 out of 8 in 12 minutes.</strong> Answer from memory first. Every question has one right answer, and the explanation tells you why the tempting one is wrong.</p>
</div>

<h3>Check yourself before you start</h3>
<ul>
  <li>I can walk into a repo I have never seen and find a word, even inside hidden or ignored files. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">19.1</a>)</li>
  <li>I can open a file in the terminal, change it, and leave with or without saving. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-2-nano-vim">19.2</a>)</li>
  <li>I can run one single test, read my own diff, and set unfinished work aside. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-3-vong-sua-thu">19.3</a>)</li>
  <li>I can find out who is holding a port before I stop anything. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">19.4</a>)</li>
  <li>I can save a long log without losing the exit code, and I know where to start reading. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-5-ket-qua-dai">19.5</a>)</li>
  <li>I can build JSON in a script and make the script fail when the answer is wrong. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">19.6</a>)</li>
  <li>I can run a query from a script with a value that came from outside, safely. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-7-psql">19.7</a>)</li>
  <li>I can fix a broken project one bug at a time and keep a log. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-8-lab">19.8</a>)</li>
</ul>
<p>Not sure about one of these lines? Reopen that lesson first. It takes less time than guessing here.</p>

<h3>If you miss a question, reopen this lesson</h3>
<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">Questions 1 and 2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Searching, and leaving an editor</div>
      <div class="lz-nsub">Reopen <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">19.1</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-2-nano-vim">19.2</a></div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">Questions 3 and 4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Unfinished work, and a busy port</div>
      <div class="lz-nsub">Reopen <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-3-vong-sua-thu">19.3</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">19.4</a></div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">Questions 5 and 6</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Long logs, and JSON in a script</div>
      <div class="lz-nsub">Reopen <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-5-ket-qua-dai">19.5</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">19.6</a></div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">Questions 7 and 8</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">SQL from a script, and a whole broken project</div>
      <div class="lz-nsub">Reopen <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-7-psql">19.7</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-8-lab">19.8</a></div>
    </div>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — picking the answer that looks tidy.</strong> Several wrong answers here run without any error on screen. For each option, ask two things: what does this command really do to my files, and what exit code does it leave behind?</p></div>

<a class="link-card" href="https://github.com/BurntSushi/ripgrep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ripgrep (rg) — official repository and guide</span><span class="lc-sub">How it decides which files to search, and what each flag changes.</span></span>
</a>
<a class="link-card" href="https://jqlang.org/manual/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">jq manual</span><span class="lc-sub">Every filter and flag, with small examples.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/app-psql.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL documentation — psql</span><span class="lc-sub">The reference for backslash commands, variables and exit codes.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 19 · Kiểm tra</span>
<h2>Tám tình huống trong một dự án thật</h2>
<p class="lead">Mỗi câu đặt bạn trước terminal với một chuyện trục trặc: tệp tìm mãi không ra, cổng bị chiếm, log đánh lừa, câu truy vấn hỏng. Hãy chọn việc bạn sẽ làm.</p>

<div class="callout ok">
  <p><strong>Mục tiêu: đúng 7 trên 8 câu trong 12 phút.</strong> Trả lời bằng trí nhớ trước. Mỗi câu có một đáp án đúng, và phần giải thích nói rõ vì sao đáp án dễ nhầm lại sai.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Mình vào một kho mã chưa từng thấy và tìm được một chữ, kể cả trong tệp ẩn hay tệp bị bỏ qua. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">19.1</a>)</li>
  <li>Mình mở được tệp trong terminal, sửa, rồi thoát có lưu hoặc không lưu. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-2-nano-vim">19.2</a>)</li>
  <li>Mình chạy được đúng một bài test, tự đọc bản so của mình, và cất được việc dở sang một bên. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-3-vong-sua-thu">19.3</a>)</li>
  <li>Mình biết ai đang giữ một cổng trước khi dừng bất cứ thứ gì. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">19.4</a>)</li>
  <li>Mình lưu được log dài mà không mất mã thoát, và biết nên đọc từ đâu. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-5-ket-qua-dai">19.5</a>)</li>
  <li>Mình dựng được JSON trong script và làm cho script báo hỏng khi câu trả lời sai. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">19.6</a>)</li>
  <li>Mình chạy được câu truy vấn từ script với giá trị do bên ngoài đưa vào, một cách an toàn. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-7-psql">19.7</a>)</li>
  <li>Mình sửa được dự án hỏng từng lỗi một, có ghi nhật ký. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-8-lab">19.8</a>)</li>
</ul>
<p>Dòng nào chưa chắc thì mở lại bài đó trước. Làm vậy nhanh hơn ngồi đoán ở đây.</p>

<h3>Sai câu nào thì mở lại bài đó</h3>
<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">Câu 1 và 2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Tìm kiếm, và thoát trình soạn thảo</div>
      <div class="lz-nsub">Mở lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">19.1</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-2-nano-vim">19.2</a></div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">Câu 3 và 4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Việc đang dở, và cổng bị chiếm</div>
      <div class="lz-nsub">Mở lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-3-vong-sua-thu">19.3</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">19.4</a></div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">Câu 5 và 6</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Log dài, và JSON trong script</div>
      <div class="lz-nsub">Mở lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-5-ket-qua-dai">19.5</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">19.6</a></div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">Câu 7 và 8</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">SQL từ script, và cả một dự án hỏng</div>
      <div class="lz-nsub">Mở lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-7-psql">19.7</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-8-lab">19.8</a></div>
    </div>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn đáp án trông gọn gàng.</strong> Nhiều đáp án sai ở đây chạy mà không báo lỗi gì trên màn hình. Với mỗi phương án, hãy tự hỏi hai điều: lệnh này thật sự làm gì với tệp của mình, và nó để lại mã thoát nào?</p></div>

<a class="link-card" href="https://github.com/BurntSushi/ripgrep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ripgrep (rg) — kho mã và hướng dẫn chính thức</span><span class="lc-sub">Nó chọn tệp nào để tìm, và mỗi cờ thay đổi điều gì.</span></span>
</a>
<a class="link-card" href="https://jqlang.org/manual/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức của jq</span><span class="lc-sub">Đủ mọi bộ lọc và cờ, kèm ví dụ ngắn.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/app-psql.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — psql</span><span class="lc-sub">Nơi tra lệnh gạch chéo ngược, biến và mã thoát.</span></span>
</a>
</div>
`,
  quiz: {
    "timeLimitSeconds": 720,
    "questions": [
      {
        "question": "You clone an unfamiliar Node.js repo and run rg \"PAYMENT_TIMEOUT\" to find where the local timeout is set, then rg \"[PAY_ERR]\" to locate the exact error tag [PAY_ERR]. The first command misses .env (listed in .gitignore), and the second matches unrelated lines containing letters like A, E, or P. Which two commands fix both issues?|||Bạn vừa clone một dự án Node.js lạ và gõ rg \"PAYMENT_TIMEOUT\" để tìm nơi đặt biến thời gian chờ, rồi gõ rg \"[PAY_ERR]\" để tìm đúng nhãn lỗi [PAY_ERR]. Lệnh đầu bỏ sót tệp .env (nằm trong .gitignore), còn lệnh sau khớp cả những dòng không liên quan chỉ vì có chữ A, E hoặc P. Hai lệnh nào sửa đúng cả hai vấn đề?",
        "options": [
          "rg -i \"PAYMENT_TIMEOUT\" (ignore letter case so .env is scanned) and rg -w \"[PAY_ERR]\" (whole-word matching so square brackets are treated as plain text).|||rg -i \"PAYMENT_TIMEOUT\" (bỏ qua chữ hoa/thường để quét cả .env) và rg -w \"[PAY_ERR]\" (khớp trọn từ để dấu ngoặc vuông được hiểu như chữ thường).",
          "rg --hidden \"PAYMENT_TIMEOUT\" (scan every dotfile including gitignored .env) and rg -n \"[PAY_ERR]\" (print line numbers and turn off regex matching).|||rg --hidden \"PAYMENT_TIMEOUT\" (quét mọi tệp ẩn gồm cả .env bị .gitignore bỏ qua) và rg -n \"[PAY_ERR]\" (in số dòng đồng thời tắt biểu thức chính quy).",
          "rg -uu \"PAYMENT_TIMEOUT\" (search dotfiles and gitignored files like .env) and rg -F \"[PAY_ERR]\" (fixed-string search so brackets are matched literally).|||rg -uu \"PAYMENT_TIMEOUT\" (quét cả tệp ẩn lẫn tệp bị .gitignore bỏ qua như .env) và rg -F \"[PAY_ERR]\" (tìm chuỗi cố định để khớp nguyên văn dấu ngoặc).",
          "git grep \"PAYMENT_TIMEOUT\" (reads untracked local .env files automatically) and rg -l \"[PAY_ERR]\" (matches bracketed error tags literally across files).|||git grep \"PAYMENT_TIMEOUT\" (tự động đọc cả tệp .env cục bộ chưa theo dõi) và rg -l \"[PAY_ERR]\" (khớp nguyên văn các nhãn lỗi có ngoặc vuông trên mọi tệp)."
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C is correct: .env is BOTH a hidden dotfile and listed in .gitignore, so rg needs -uu (--no-ignore --hidden) to scan it; and [PAY_ERR] is a regex character class matching any single letter in P, A, Y, _, E, R, so -F (--fixed-strings) is required for a literal match. B is the most tempting trap: --hidden searches tracked dotfiles like .github/workflows/ but STILL skips .gitignore files like .env, and -n only prints line numbers without disabling regex.|||C đúng: .env vừa là tệp ẩn (bắt đầu bằng dấu chấm) vừa nằm trong .gitignore, nên rg cần -uu (bỏ cả hai lớp lọc) mới quét tới; còn [PAY_ERR] trong biểu thức chính quy (regex) mang nghĩa \"khớp một ký tự bất kỳ trong tập P, A, Y, _, E, R\", nên phải dùng -F (fixed strings — chuỗi cố định) để tìm nguyên văn. B là bẫy dễ nhầm nhất: --hidden chỉ mở tệp ẩn như .github/ nhưng VẪN bỏ qua tệp bị .gitignore chặn như .env, còn -n chỉ hiện số dòng chứ không tắt regex."
      },
      {
        "question": "Git opens Vim for a commit with a prefilled message. You accidentally scramble two lines and want to abort the commit without saving. Later, /usr/bin/nano -l app.conf on macOS reports Argument Error: unknown flag \"l\". What do you do in each case?|||Git mở Vim với thông điệp commit đã có sẵn. Bạn lỡ đảo hai dòng và muốn huỷ commit mà không lưu. Sau đó, trên macOS, /usr/bin/nano -l app.conf báo Argument Error: unknown flag \"l\". Bạn xử lý hai trường hợp thế nào?",
        "options": [
          "In Vim, press Esc, enter :cq and press Enter to abort the commit. On macOS, use nano app.conf without -l because the bundled Pico does not support that option.|||Trong Vim, bấm Esc, nhập :cq rồi bấm Enter để huỷ commit. Trên macOS, bạn dùng nano app.conf và bỏ -l vì bản Pico đi kèm máy không hỗ trợ tuỳ chọn này.",
          "In vim, press Esc then type :wq! and Enter to force-cancel the commit cleanly; on macOS, run sudo nano -l app.conf because line numbers need root privileges.|||Trong vim, bấm Esc rồi gõ :wq! và Enter để ép huỷ commit gọn gàng; trên macOS, chạy sudo nano -l app.conf vì chế độ hiện số dòng đòi quyền quản trị.",
          "In vim, press Ctrl+Z to close the editor and discard all unsaved lines; on macOS, switch your shell from zsh to /bin/bash so nano recognizes the -l flag.|||Trong vim, bấm Ctrl+Z để đóng trình soạn thảo và huỷ mọi dòng chưa lưu; trên macOS, đổi shell từ zsh sang /bin/bash để nano nhận được cờ -l.",
          "In vim, press Ctrl+X followed by N to exit immediately without saving; on macOS, the -l flag only works on code files like .js, not on .conf config files.|||Trong vim, bấm Ctrl+X rồi bấm N để thoát ngay không lưu; trên macOS, cờ -l chỉ chạy được với tệp mã nguồn như .js chứ không áp dụng cho tệp cấu hình .conf."
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "Vim’s :cq exits with an error, so Git aborts even if the message already had text. :q! discards unsaved edits but exits successfully, so Git can still use a prefilled message. :wq! writes the buffer, and Ctrl+Z suspends Vim. On this Mac, Pico does not support GNU nano’s -l. You can use :set number in Vim instead.|||Lệnh :cq của Vim trả mã lỗi nên Git huỷ commit ngay cả khi đã có sẵn nội dung. :q! bỏ phần chưa lưu nhưng thoát thành công, nên Git vẫn có thể dùng thông điệp có sẵn. :wq! ghi nội dung đang sửa, còn Ctrl+Z tạm dừng Vim. Trên máy Mac này, Pico không hỗ trợ -l của GNU nano. Bạn có thể dùng :set number trong Vim."
      },
      {
        "question": "You have edited src/cart.js for 40 minutes (not yet git added or committed) when a teammate asks you to switch branches and check a production bug. You want to put your unfinished edits aside safely so you can resume them later. Which command is safe, and what would git restore src/cart.js do instead?|||Bạn vừa sửa src/cart.js suốt 40 phút (chưa git add, chưa commit) thì đồng đội nhờ chuyển nhánh xem gấp một lỗi production. Bạn muốn cất tạm phần sửa dở để lát nữa lấy lại làm tiếp. Lệnh nào an toàn, và nếu lỡ gõ git restore src/cart.js thì chuyện gì xảy ra?",
        "options": [
          "Run git restore src/cart.js to move the unfinished edits into Git's recycle area, then bring them back later with git restore --pop after returning to your branch.|||Chạy git restore src/cart.js để chuyển phần sửa dở vào thùng rác của Git, rồi khi quay lại nhánh cũ thì gõ git restore --pop để khôi phục nguyên vẹn.",
          "Run git diff --staged > wip.patch to back up your unstaged edits first; git restore src/cart.js automatically saves a hidden git stash entry before resetting the file.|||Chạy git diff --staged > wip.patch để sao lưu phần sửa chưa add trước; git restore src/cart.js sẽ tự tạo một mục git stash ẩn rồi mới đặt lại tệp.",
          "Run git add -p src/cart.js and answer n to every hunk so Git shelters your edits on the side; git restore src/cart.js only resets whitespace and keeps logic edits intact.|||Chạy git add -p src/cart.js rồi bấm n cho mọi khối thay đổi để Git cất phần sửa sang một bên; git restore src/cart.js chỉ hoàn tác khoảng trắng chứ giữ nguyên logic.",
          "Run git stash push -m \"wip discount\" to save your work and git stash pop to resume it later. git restore src/cart.js would discard the unstaged edits without saving them.|||Chạy git stash push -m \"wip discount\" để cất phần đang sửa rồi git stash pop để làm tiếp. git restore src/cart.js sẽ bỏ thay đổi chưa stage mà không lưu bản sao."
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D is correct: git stash saves tracked working-tree edits onto a stash stack so you can switch branches cleanly and bring them back later with git stash pop. By contrast, git restore <file> overwrites your working file with the last staged/committed version — unstaged edits were never stored in Git's object database, so Git cannot recover them. B is a tempting trap because git diff --staged is empty when nothing has been git added yet, and git restore creates NO automatic backup.|||D đúng: git stash cất phần sửa dở vào ngăn kéo tạm để bạn chuyển nhánh sạch sẽ rồi lấy lại bằng git stash pop. Ngược lại, git restore <tệp> ghi đè tệp đang làm bằng bản cũ gần nhất — phần sửa chưa từng git add hay commit chưa hề nằm trong kho đối tượng của Git, nên mất là mất hẳn. B là bẫy dễ tin: khi bạn chưa git add thì git diff --staged hoàn toàn trống rỗng, và git restore KHÔNG bao giờ tự sao lưu trước khi xoá."
      },
      {
        "question": "You want to restart a Next.js app on port 3000, so you run pkill -f \"next start\". Nothing prints, yet starting the new server immediately crashes with Error: listen EADDRINUSE: address already in use :::3000. Why did pkill miss, and what is the safest next step on macOS or Linux?|||Bạn muốn khởi động lại ứng dụng Next.js đang chạy ở cổng 3000 nên gõ pkill -f \"next start\". Lệnh không in lỗi gì, nhưng bật máy chủ mới lên lại sập ngay với Error: listen EADDRINUSE: address already in use :::3000. Vì sao pkill không khớp, và bước tiếp theo an toàn nhất trên macOS / Linux là gì?",
        "options": [
          "pkill only matches processes when run with sudo; run sudo killall -9 node right away to clear every running Node.js process on the machine before starting again.|||pkill chỉ khớp tiến trình khi chạy cùng sudo; hãy gõ ngay sudo killall -9 node để dọn sạch mọi tiến trình Node.js đang chạy trên máy rồi bật lại.",
          "Next.js renamed the process to next-server. Find the listener on port 3000 with lsof, inspect the process with ps, and send kill <PID> only after confirming its identity.|||Next.js đổi tên tiến trình thành next-server. Dùng lsof tìm tiến trình nghe cổng 3000, kiểm tra bằng ps rồi mới gửi kill <PID> cho đúng tiến trình.",
          "The OS locks port 3000 for 10 minutes after every stop even if the process exited; the only reliable fix is to reboot or switch the app permanently to port 3001.|||Hệ điều hành luôn khoá cổng 3000 suốt 10 phút sau mỗi lần dừng dù tiến trình đã thoát; cách duy nhất là khởi động lại máy hoặc đổi hẳn sang cổng 3001.",
          "npm ci held a lock on port 3000 while verifying package-lock.json; delete node_modules and run npm install again so Node releases the listening socket cleanly.|||npm ci đang giữ khoá cổng 3000 trong lúc kiểm tra package-lock.json; hãy xoá node_modules rồi chạy lại npm install để Node nhả cổng đang nghe."
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B is correct: at startup Next.js overwrites process.title with next-server, so pkill -f \"next start\" matches nothing while the old server keeps holding port 3000. Always look up who holds the port (lsof -nP -iTCP:3000 -sTCP:LISTEN on macOS/Linux, or ss -ltnp on Linux), verify with ps that it is your own process, and send polite kill <PID> (SIGTERM) before ever considering kill -9. A is the dangerous trap: sudo killall -9 node kills unrelated Node tools (IDE language servers, other services) abruptly.|||B đúng: khi khởi chạy, Next.js tự ghi đè process.title thành next-server nên pkill -f \"next start\" không khớp tiến trình nào và máy chủ cũ vẫn ôm chặt cổng 3000. Hãy luôn tìm theo cổng (lsof -nP -iTCP:3000 -sTCP:LISTEN trên Mac/Linux, hoặc ss -ltnp trên Linux), kiểm bằng ps xem có đúng tiến trình của mình không, rồi gửi kill <PID> (SIGTERM) lịch sự trước khi nghĩ tới kill -9. A là bẫy rất nguy hiểm: sudo killall -9 node bắn chết luôn các tiến trình Node khác (công cụ IDE, dịch vụ khác)."
      },
      {
        "question": "A Bash CI script runs npm test 2>&1 | tee test.log without pipefail. The first test fails with a syntax error, triggering 14 more errors. npm test exits 1 and tee writes the log successfully. What is the pipeline status, and where do you start reading?|||Script CI dùng Bash chạy npm test 2>&1 | tee test.log khi tắt pipefail. Test đầu gặp lỗi cú pháp, kéo theo 14 lỗi nữa. npm test trả mã 1 và tee ghi log thành công. Pipeline trả mã nào và bạn đọc từ đâu?",
        "options": [
          "It returns 1 because 2>&1 passes the exit code to tee. Start with the summary at the end of test.log, where the test runner reports the total number of failures.|||Pipeline trả mã 1 vì 2>&1 chuyển mã thoát cho tee. Bạn đọc phần tổng kết cuối test.log, nơi bộ kiểm thử báo tổng số lỗi.",
          "It returns 1 if NO_COLOR=1 is exported. Skip the first 50 lines and start with the middle errors because the early messages are usually setup warnings.|||Pipeline trả mã 1 khi export NO_COLOR=1. Bạn bỏ qua 50 dòng đầu và đọc lỗi ở giữa vì các thông báo ban đầu thường là cảnh báo lúc khởi tạo.",
          "The pipeline exits 0 because tee wrote the log successfully. Start with the first syntax error in test.log, since it triggered the later failures in the test suite.|||Pipeline trả mã 0 vì tee ghi log thành công. Bạn xem lỗi cú pháp đầu tiên trong test.log vì lỗi đó kéo theo các lỗi còn lại trong bộ kiểm thử.",
          "It returns 2 because stdout and stderr collided on the same file descriptor; run diff -u test.log /dev/null to isolate the final stack frame of the build log.|||Nó trả mã 2 vì luồng chuẩn và luồng lỗi đụng nhau trên cùng bộ mô tả tệp; hãy chạy diff -u test.log /dev/null để tách dòng cuối cùng của log."
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "The pipeline reports the status of tee, the last command, because pipefail is off. 2>&1 redirects stderr to stdout and carries no exit code. Use set -o pipefail or inspect ${PIPESTATUS[0]} immediately after the pipeline. The first syntax error explains the later failures, so start there.|||Pipeline trả mã của lệnh cuối là tee vì pipefail đang tắt. 2>&1 chuyển stderr sang stdout và không truyền mã thoát. Bạn dùng set -o pipefail hoặc xem ${PIPESTATUS[0]} ngay sau pipeline. Lỗi cú pháp đầu tiên gây ra các lỗi tiếp theo nên bạn bắt đầu từ đó."
      },
      {
        "question": "You are writing a Bash smoke-test script that sends NAME='USB \"Pro\" 2m' in JSON to POST /api/items, checks that .ok in the response is true, and exits non-zero if not. Which approach prevents broken JSON / injection AND produces the right exit code?|||Bạn đang viết script kiểm nhanh (smoke test) bằng Bash để gửi NAME='USB \"Pro\" 2m' dạng JSON lên POST /api/items, kiểm tra trường .ok trong phản hồi có bằng true không và thoát khác 0 nếu sai. Cách làm nào vừa không bị vỡ JSON / chèn trường lạ vừa cho đúng mã thoát?",
        "options": [
          "Build JSON with jq -n --arg name \"$NAME\" '{name: $name}'. Check curl --fail-with-body for errors, then return the status of jq -e '.ok == true' on the response body.|||Tạo JSON bằng jq -n --arg name \"$NAME\" '{name: $name}'. Kiểm tra lỗi của curl --fail-with-body rồi trả mã thoát của jq -e '.ok == true' khi đọc nội dung phản hồi.",
          "Build JSON with echo \"{\\\"name\\\":\\\"$NAME\\\"}\" in double quotes, call curl -f to keep the error body on HTTP 400, and verify with jq '.ok' so false exits with code 1.|||Dựng JSON bằng echo \"{\\\"name\\\":\\\"$NAME\\\"}\" trong nháy kép, gọi curl -f để giữ thân lỗi khi gặp mã 400, và kiểm bằng jq '.ok' để false tự thoát mã 1.",
          "Build JSON by splicing $NAME directly inside jq -n \"{name: \\\"$NAME\\\"}\", put the Bearer token in the URL query string, and run jq -r '.ok' to force exit code 1.|||Dựng JSON bằng cách ghép thẳng $NAME vào jq -n \"{name: \\\"$NAME\\\"}\", gắn Bearer token lên chuỗi truy vấn URL, và dùng jq -r '.ok' để ép thoát mã 1.",
          "Build JSON with printf '{\"name\":\"%s\"}' \"$NAME\", call curl -s without checking HTTP status codes, and pipe into jq 'keys' so a false value immediately fails the script.|||Dựng JSON bằng printf '{\"name\":\"%s\"}' \"$NAME\", gọi curl -s không cần kiểm mã trạng thái HTTP, rồi nối ống sang jq 'keys' để giá trị false làm dừng script."
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A is correct: jq -n --arg safely escapes embedded quotes (\"Pro\") so input cannot break JSON syntax or inject extra fields; --fail-with-body fails on 4xx/5xx while still keeping the server's error body readable; and jq -e (--exit-status) turns a false or null result into exit code 1. B is very tempting, yet fails on ALL THREE points: double-quote concatenation breaks on \"Pro\", curl -f drops the 400 error body, and jq '.ok' without -e prints false and STILL exits 0!|||A đúng: jq -n --arg tự thoát dấu nháy kép bên trong \"Pro\" nên dữ liệu không thể làm vỡ JSON hay chèn thêm trường lạ (JSON injection); --fail-with-body báo lỗi khi gặp 4xx/5xx nhưng vẫn giữ thân lỗi để đọc; còn -e (--exit-status) mới là cờ khiến jq thoát mã 1 khi biểu thức trả false hoặc null. B rất dễ nhầm nhưng sai cả ba: ghép chuỗi làm vỡ JSON vì dấu nháy kép, curl -f giấu mất thân lỗi 400, và jq '.ok' thiếu -e in chữ false rồi VẪN thoát mã 0!"
      },
      {
        "question": "In a Bash script querying PostgreSQL, you pass SKU=\"A' OR '1'='1\" safely using psql -X -v ON_ERROR_STOP=1 -v sku=\"$SKU\" -c \"SELECT id FROM san_pham WHERE sku = :'sku';\" — and PostgreSQL throws ERROR: syntax error at or near \":\". Why did it fail, and what is the safe fix?|||Trong một script Bash hỏi PostgreSQL, bạn chạy psql -X -v ON_ERROR_STOP=1 -v sku=\"$SKU\" -c \"SELECT id FROM san_pham WHERE sku = :'sku';\" với SKU=\"A' OR '1'='1\" thì PostgreSQL báo ERROR: syntax error at or near \":\". Vì sao lệnh lỗi và sửa thế nào cho an toàn?",
        "options": [
          ":'sku' is deprecated in newer PostgreSQL releases; remove -v sku and splice $SKU directly inside -c \"... WHERE sku = '$SKU';\" so PostgreSQL gets plain SQL.|||:'sku' đã bị bỏ ở các bản PostgreSQL mới; hãy bỏ -v sku và ghép thẳng $SKU vào -c \"... WHERE sku = '$SKU';\" để PostgreSQL nhận câu SQL thuần.",
          "psql sends the SQL in -c directly to the server. Move the query to stdin or -f query.sql and keep -v sku=\"$SKU\" and :'sku' so psql quotes the value as a literal.|||psql gửi SQL trong -c thẳng tới máy chủ. Dùng stdin hoặc -f query.sql, giữ -v sku=\"$SKU\" và :'sku' để psql đặt dấu nháy cho giá trị.",
          "The -X flag disables variable expansion. Drop -X so psql reads its startup file and enables the -v sku argument for the original -c query.|||Cờ -X tắt khai triển biến. Bỏ -X để psql đọc file khởi tạo và bật đối số -v sku cho truy vấn -c ban đầu.",
          "ON_ERROR_STOP applies only inside a transaction. Start one with BEGIN and keep the original -c query so psql can substitute the variable before COMMIT.|||ON_ERROR_STOP chỉ áp dụng trong transaction. Bạn dùng BEGIN rồi giữ truy vấn -c ban đầu để psql thay biến trước khi COMMIT."
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "psql sends a SQL command supplied with -c directly to the server. The server receives :'sku' literally and rejects the colon. With -f or stdin, psql expands :'sku' as a quoted SQL literal. Keep -v sku=\"$SKU\" and use a quoted heredoc delimiter if you choose stdin. -X skips the startup file, and ON_ERROR_STOP controls error handling. Neither enables interpolation in -c. Inserting the raw SKU into SQL would let quotes change the query.|||psql gửi thẳng câu SQL truyền qua -c tới máy chủ. Máy chủ nhận nguyên văn :'sku' và báo lỗi ở dấu hai chấm. Khi dùng -f hoặc stdin, psql thay :'sku' bằng giá trị SQL có dấu nháy phù hợp. Bạn giữ -v sku=\"$SKU\" và đặt dấu nháy quanh tên kết thúc heredoc nếu dùng stdin. -X bỏ qua file khởi tạo, còn ON_ERROR_STOP điều khiển cách xử lý lỗi. Hai tuỳ chọn này không bật thay biến trong -c. Chèn trực tiếp SKU vào SQL sẽ khiến dấu nháy trong giá trị có thể làm đổi truy vấn."
      },
      {
        "question": "On day one of a new project (like Lab 19), you inherit a broken Node.js service with five bugs at once: a failing discount test, port 21540 already busy, missing ORDER_API_KEY in .env, POST /orders returning HTTP 200 instead of 201, and a smoke script exiting 0 when curl fails before | tee. Which debugging workflow fixes all five cleanly?|||Ngày đầu nhận một dự án lạ (như Lab 19), bạn thấy dịch vụ Node.js hỏng cùng lúc 5 chỗ: test giảm giá đỏ, cổng 21540 bị chiếm, thiếu ORDER_API_KEY trong .env, POST /orders trả mã 200 thay vì 201, và script smoke test vẫn thoát 0 khi curl hỏng trước | tee. Quy trình nào xử lý sạch cả 5 lỗi mà không tạo thêm rắc rối?",
        "options": [
          "Edit all five files at once, commit .env so the team shares the key, and stop every Node process before testing to prevent port conflicts.|||Sửa cả năm file cùng lúc, commit .env để cả nhóm dùng chung khoá rồi dừng mọi tiến trình Node trước khi test để tránh trùng cổng.",
          "Change the HTTP status first, leave tee as it is to keep CI green, and use production data to test the discount calculation.|||Đổi mã HTTP trước, giữ nguyên tee để CI vẫn xanh rồi dùng dữ liệu production để kiểm tra cách tính giảm giá.",
          "Reinstall dependencies without the lockfile, investigate only the last error and reset the working tree whenever a test fails.|||Cài lại thư viện bỏ qua lockfile, chỉ xem lỗi cuối rồi đặt lại working tree mỗi khi test thất bại.",
          "Check the port owner, use an ignored local .env, enable pipefail, fix the discount and return 201. Test each change separately.|||Kiểm tra tiến trình giữ cổng, dùng .env ngoài Git, bật pipefail, sửa giảm giá và trả mã 201. Bạn kiểm tra từng thay đổi riêng."
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "Keep a short record of the hypothesis, command and output for each change. Check the listener with lsof and ps before stopping it. Keep the key out of Git. Verify the discount test, the HTTP status and the smoke script’s exit code on failure. Review git diff to see exactly what changed. Reinstalling dependencies alone cannot fix the route or the pipeline.|||Bạn ghi lại giả thuyết, lệnh và kết quả cho từng thay đổi. Kiểm tra tiến trình nghe cổng bằng lsof và ps trước khi dừng nó. Giữ khoá ngoài Git. Chạy test giảm giá, kiểm tra mã HTTP và mã thoát khi smoke script gặp lỗi. Xem git diff để biết chính xác phần đã sửa. Cài lại thư viện không tự sửa được route hay pipeline."
      }
    ]
  },
};
