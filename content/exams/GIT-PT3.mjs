/**
 * Git & GitHub — Progress Test 3 (Chương 10 → 13).
 *
 * Đề tự soạn, bám sát `content/courses/git/s10-kho-lon.mjs` …
 * `s13-cuu-ho.mjs`. 30 câu trắc nghiệm + 2 câu lập trình làm ngay trong
 * phòng thi.
 *
 * ⚠️ MỌI transcript, mọi thông báo lỗi và mọi mã thoát trong đề này đều lấy từ
 * KHO NHÁP THẬT dựng trong scratchpad (NGOÀI kho api-backend) — có worktree
 * liên kết, có submodule thật, có hook thật, có sparse-checkout thật — chạy bằng
 *
 *     git version 2.51.1   (Homebrew, macOS arm64, 10/09/2026)
 *
 * với `GIT_CONFIG_GLOBAL` trỏ vào file rỗng và `GIT_CONFIG_SYSTEM=/dev/null`.
 * Mã băm là mã băm thật của kho nháp đó. Vài câu dùng mã băm bảy ký tự dạng giữ
 * chỗ (`3f8a1c9`, `c7f1a30`) đúng như giáo trình dùng; những chỗ đó không hỏi gì
 * về giá trị của mã băm.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * ⚠️ BA CHỖ MÁY KHÁC GIÁO TRÌNH (đo 10/09/2026, git 2.51.1)
 * ────────────────────────────────────────────────────────────────────────────
 *
 * 1. LỜI TỪ CHỐI CỦA WORKTREE ĐÃ ĐỔI CHỮ. Bài 10.1 trích
 *        fatal: 'main' is already checked out at …
 *    Máy 2.51.1 trả
 *        fatal: 'feature' is already used by worktree at '/…/wt-feature'
 *    "used by worktree", không phải "checked out". Câu 1 và câu 2 chép bản của
 *    MÁY. (Bản của FE cũng đã dùng chữ mới này — giáo trình mới là chỗ lệch.)
 *
 * 2. `git worktree list` NAY CÓ CỘT `prunable`. Sau khi xoá thư mục worktree
 *    bằng `rm -rf`, máy in
 *        /…/wt-feature  a035221 [feature] prunable
 *    Giáo trình mô tả đúng tình huống (Git vẫn tin nhánh đang được checkout) mà
 *    không nhắc tới cái dấu này — dấu đó chính là thứ nói cho bạn biết phải chạy
 *    `git worktree prune`.
 *
 * 3. `git verify-commit` TRÊN COMMIT CHƯA KÝ IM LẶNG HOÀN TOÀN: không in một
 *    dòng nào, chỉ trả mã thoát 1. Bài 12.2 chỉ dạy bảng `%G?` (và đúng: máy in
 *    `N` cho commit chưa ký). Nhưng một script kiểm chữ ký mà chỉ đọc stdout thì
 *    "không có output" trông y hệt "mọi thứ ổn" — phải xét MÃ THOÁT. Câu 21 hỏi
 *    đúng chỗ đó.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * Cân vị trí đáp án (đếm bằng lệnh trong đề bài):
 *     { '0': 7, '1': 8, '2': 8, '3': 7 }   → A 7 · B 8 · C 8 · D 7
 * ────────────────────────────────────────────────────────────────────────────
 *
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/GIT-PT3.mjs --apply
 */
import { B, EX, code, c, RUBRIC_CODE, ptInstructions, mcq, codeQ } from './_lib/git-exam-kit.mjs';

export default {
  course: { slug: 'git' },
  exams: [
    {
      kind: 'FE',
      code: 'PT3',
      source: 'SAMPLE',
      sortOrder: 3,
      title: B(
        'Progress Test 3 — Chapters 10–13 (big repositories, the GitHub platform, hooks & signing, disaster recovery)',
        'Kiểm tra tiến độ 3 — Chương 10–13 (kho mã lớn, nền tảng GitHub, hook & ký commit, cứu hộ)',
      ),
      description: B(
        'The last third of the Git course: worktrees, submodules and subtree, monorepos, sparse-checkout and LFS, issues and GitHub Actions, hooks and commit signing, and the disaster recovery cookbook. 30 multiple-choice questions plus 2 programming questions you write here in the exam room.',
        'Một phần ba cuối của khoá Git: worktree, submodule và subtree, monorepo, sparse-checkout và LFS, issue và GitHub Actions, hook và ký commit, cùng sách công thức cứu hộ. 30 câu trắc nghiệm và 2 câu lập trình viết ngay trong phòng thi.',
      ),
      durationMinutes: 75,
      totalPoints: 10,
      passMark: 4,
      shuffleQuestions: false,
      shuffleOptions: false,
      isPublished: true,
      instructions: ptInstructions(3, '10–13'),
      questions: [
        // ── Chương 10 — Kho mã lớn ──────────────────────────────────────
        mcq({
          prompt: B(
            'A linked worktree was created and then inspected. What is <code>.git</code> inside it?' + code(
              '$ git worktree add ../wt-feature feature\n' +
              "Preparing worktree (checking out 'feature')\n" +
              'HEAD is now at a035221 A\n' +
              '\n' +
              '$ ls -la ../wt-feature/.git\n' +
              '-rw-r--r--  1 admin  wheel  146 Sep 10 06:05 ../wt-feature/.git\n' +
              '\n' +
              '$ cat ../wt-feature/.git\n' +
              'gitdir: /…/r20/.git/worktrees/wt-feature',
            ),
            'Một worktree liên kết được tạo ra rồi đem soi. <code>.git</code> bên trong nó là gì?' + code(
              '$ git worktree add ../wt-feature feature\n' +
              "Preparing worktree (checking out 'feature')\n" +
              'HEAD is now at a035221 A\n' +
              '\n' +
              '$ ls -la ../wt-feature/.git\n' +
              '-rw-r--r--  1 admin  wheel  146 Sep 10 06:05 ../wt-feature/.git\n' +
              '\n' +
              '$ cat ../wt-feature/.git\n' +
              'gitdir: /…/r20/.git/worktrees/wt-feature',
            ),
          ),
          options: [
            B('A symbolic link to the main repository\'s <code>.git</code> directory, which is why both worktrees share absolutely everything including HEAD and the index', 'Một liên kết tượng trưng tới thư mục <code>.git</code> của kho chính, nên hai worktree dùng chung tuyệt đối mọi thứ, kể cả HEAD và index'),
            B('A plain 146-byte file pointing to <code>.git/worktrees/&lt;name&gt;/</code>; objects and refs are shared, while HEAD and the index stay separate', 'Một file thường 146 byte trỏ vào <code>.git/worktrees/&lt;tên&gt;/</code>; kho đối tượng và ref dùng chung, còn HEAD và index nằm riêng'),
            B('A complete second copy of the object database and refs, which makes each linked worktree take as much disk space as a fresh clone', 'Một bản sao thứ hai đầy đủ của kho đối tượng và ref, khiến mỗi worktree liên kết tốn dung lượng đĩa ngang một lần clone mới'),
            B('A directory holding only <code>config</code> and <code>HEAD</code>; other files are fetched from the main repo over a local socket', 'Một thư mục nhỏ chỉ chứa <code>config</code> và <code>HEAD</code>, còn mọi file Git khác được lấy từ kho chính qua một socket cục bộ'),
          ],
          correct: 1,
          explanation: EX(
            'Copied verbatim from the scratch repository — note it is a file, not a directory, and 146 bytes long, pointing to <code>.git/worktrees/&lt;name&gt;/</code>. That single line is the whole trick: a second worktree costs one checkout, not one clone. Shared objects and refs mean a commit made in one worktree is immediately visible from the other with no push or fetch; separate HEAD, index, and reflog mean the two never stage over each other. That combination is why the course recommends one worktree per AI agent session — two agents in one directory will <code>git add</code> over each other\'s half-written files.',
            'Chép nguyên văn từ kho nháp — để ý đó là một file chứ không phải thư mục, dài 146 byte và trỏ vào <code>.git/worktrees/&lt;tên&gt;/</code>. Một dòng đó là toàn bộ mẹo: một worktree thứ hai tốn một lần checkout, không phải một lần clone. Dùng chung đối tượng và ref nghĩa là một commit tạo ở worktree này nhìn thấy ngay từ worktree kia, khỏi push khỏi fetch; HEAD, index và reflog riêng nghĩa là hai bên không bao giờ staging đè lên nhau. Đúng sự kết hợp đó là lý do bài học khuyên mỗi phiên agent AI một worktree — hai agent trong cùng một thư mục sẽ <code>git add</code> đè lên file viết dở của nhau.',
          ),
        }),

        mcq({
          prompt: B(
            'You deleted a worktree directory with <code>rm -rf</code>. Now this happens. What is going on?' + code(
              '$ git worktree list\n' +
              '/…/r20          a035221 [main]\n' +
              '/…/wt-feature   a035221 [feature] prunable\n' +
              '\n' +
              '$ git switch feature\n' +
              "fatal: 'feature' is already used by worktree at '/…/wt-feature'",
            ),
            'Bạn đã xoá thư mục worktree bằng <code>rm -rf</code>. Giờ chuyện này xảy ra. Đang có vấn đề gì?' + code(
              '$ git worktree list\n' +
              '/…/r20          a035221 [main]\n' +
              '/…/wt-feature   a035221 [feature] prunable\n' +
              '\n' +
              '$ git switch feature\n' +
              "fatal: 'feature' is already used by worktree at '/…/wt-feature'",
            ),
          ),
          options: [
            B('The <code>feature</code> branch was deleted along with its directory, so you must recreate it from the reflog with <code>git switch -c feature &lt;hash&gt;</code>', 'Bản thân nhánh <code>feature</code> đã bị xoá theo thư mục, nên bạn phải tạo lại nó từ reflog bằng <code>git switch -c feature &lt;mã băm&gt;</code>'),
            B('Removing a worktree outside Git corrupted the repository metadata, so the only safe recovery is a fresh clone and <code>git fsck --lost-found</code>', 'Gỡ worktree ngoài tầm kiểm soát của Git làm hỏng siêu dữ liệu kho, nên cách sửa an toàn duy nhất là clone lại rồi <code>git fsck --lost-found</code>'),
            B('Git still tracks <code>feature</code> as checked out at that missing path; run <code>git worktree prune</code> to clear the stale record', 'Git vẫn ghi nhận <code>feature</code> đang checkout ở đường dẫn đã mất; chạy <code>git worktree prune</code> để xoá bản ghi cũ đó'),
            B('Two worktrees may never point at the same commit; because both sit on <code>a035221</code>, Git blocks the switch until one branch moves ahead', 'Hai worktree không bao giờ được trỏ cùng một commit; vì cả hai đang đứng ở <code>a035221</code> nên Git chặn lệnh chuyển cho tới khi một bên đi tiếp'),
          ],
          correct: 2,
          explanation: EX(
            'Reproduced exactly, including the <code>prunable</code> marker — which is the machine telling you what to run. After <code>git worktree prune</code>, the same <code>git switch feature</code> answered <code>Switched to branch \'feature\'</code> (and using <code>git worktree remove</code> in the first place avoids leaving a stale record). The refusal itself is a protection, not an annoyance: two directories committing onto one branch would produce a state neither of them expects. When you genuinely want the same commit in two places, use a different branch or <code>--detach</code>.',
            'Đã tái hiện đúng, kể cả cái dấu <code>prunable</code> — chính là máy đang bảo bạn phải chạy lệnh gì. Sau <code>git worktree prune</code>, đúng lệnh <code>git switch feature</code> đó trả lời <code>Switched to branch \'feature\'</code> (còn dùng <code>git worktree remove</code> ngay từ đầu sẽ tránh hẳn việc để lại bản ghi cũ). Bản thân lời từ chối là một sự bảo vệ chứ không phải sự phiền phức: hai thư mục cùng commit lên một nhánh sẽ sinh ra một trạng thái mà không bên nào lường được. Khi bạn thật sự muốn cùng một commit ở hai chỗ, hãy dùng nhánh khác hoặc <code>--detach</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'You add a worktree to fix a production bug while your feature branch stays checked out in the main directory. You <code>cd</code> into the new worktree and the build immediately fails. Why?',
            'Bạn thêm một worktree để vá một lỗi production trong khi nhánh tính năng vẫn đang được checkout ở thư mục chính. Bạn <code>cd</code> vào worktree mới và bản dựng hỏng ngay. Vì sao?',
          ),
          options: [
            B('Untracked and ignored files are not copied over, so the new worktree has no <code>node_modules</code>, <code>.env</code>, or build cache', 'File bị ignore và chưa theo dõi không được chép sang, nên worktree mới không có <code>node_modules</code>, <code>.env</code> hay cache build'),
            B('A linked worktree starts in read-only mode until you run <code>git worktree unlock</code>, so the build script cannot write any output files', 'Worktree liên kết mặc định ở chế độ chỉ-đọc cho tới khi bạn chạy <code>git worktree unlock</code>, nên bản dựng không ghi được vào thư mục kết quả'),
            B('Both worktrees share one index file, so the build tool reads a half-staged mix of files coming from your feature branch directory', 'Hai worktree dùng chung một file index, nên công cụ dựng đọc nhầm trạng thái staging dở dang từ thư mục nhánh tính năng'),
            B('A linked worktree is created as a shallow checkout by default, so any build step that reads version tags via <code>git describe</code> fails', 'Worktree liên kết mặc định là checkout nông không đủ lịch sử, nên bước dựng đọc phiên bản qua <code>git describe</code> hỏng ngay'),
          ],
          correct: 0,
          explanation: EX(
            'A worktree gives you the tracked files at a commit, and nothing else — which is exactly right, because <code>node_modules</code> and <code>.env</code> were never in Git. Plan for it: <code>npm ci</code> and a copied <code>.env</code> are part of setting up a worktree. Two related surprises from the same lesson: the stash is SHARED (<code>refs/stash</code> is one ref for the whole repository, not one per worktree), and submodules must be initialised separately in each worktree with <code>git submodule update --init</code>. And for a two-minute interruption, <code>git stash</code> is still faster — a worktree earns its keep when the environment around the code is the expensive part.',
            'Một worktree đưa cho bạn các file được theo dõi tại một commit, và không gì khác — điều đó hoàn toàn đúng, vì <code>node_modules</code> và <code>.env</code> chưa bao giờ nằm trong Git. Hãy tính trước: <code>npm ci</code> và chép <code>.env</code> sang là một phần của việc dựng worktree. Hai bất ngờ cùng bài: stash là thứ DÙNG CHUNG (<code>refs/stash</code> là một ref duy nhất cho cả kho, không phải mỗi worktree một cái), và submodule phải được khởi tạo riêng ở từng worktree bằng <code>git submodule update --init</code>. Còn với một lần gián đoạn hai phút thì <code>git stash</code> vẫn nhanh hơn — worktree trả công khi môi trường quanh mã mới là thứ đắt đỏ.',
          ),
        }),

        mcq({
          prompt: B(
            'A parent repository reports this about its submodule. What does the leading <code>+</code> mean, and what does <code>git diff</code> in the parent then show?' + code(
              '$ git submodule status\n' +
              '+8b731536833fbdb3526a217c53aca5159ae3a392 vendor/sublib (heads/main)\n' +
              '\n' +
              '$ git diff\n' +
              'diff --git a/vendor/sublib b/vendor/sublib\n' +
              'index 61cbfd0..8b73153 160000\n' +
              '-Subproject commit 61cbfd006f33d87e248dbe485756670c77a0c503\n' +
              '+Subproject commit 8b731536833fbdb3526a217c53aca5159ae3a392',
            ),
            'Một kho cha báo cáo như thế này về submodule của nó. Dấu <code>+</code> ở đầu nghĩa là gì, và <code>git diff</code> trong kho cha khi đó hiện gì?' + code(
              '$ git submodule status\n' +
              '+8b731536833fbdb3526a217c53aca5159ae3a392 vendor/sublib (heads/main)\n' +
              '\n' +
              '$ git diff\n' +
              'diff --git a/vendor/sublib b/vendor/sublib\n' +
              'index 61cbfd0..8b73153 160000\n' +
              '-Subproject commit 61cbfd006f33d87e248dbe485756670c77a0c503\n' +
              '+Subproject commit 8b731536833fbdb3526a217c53aca5159ae3a392',
            ),
          ),
          options: [
            B('<code>+</code> means the submodule has uncommitted edits in its working tree, and <code>git diff</code> shows them like any regular subdirectory', '<code>+</code> báo submodule có sửa đổi chưa commit trong cây làm việc, và <code>git diff</code> hiện chúng y như mọi thư mục thường khác'),
            B('<code>+</code> means the submodule has local commits not yet pushed to its own remote, while the parent repository\'s index and tree remain clean', '<code>+</code> báo submodule có commit mới chưa push lên remote của nó, trong khi cây làm việc và index của kho cha vẫn hoàn toàn sạch'),
            B('<code>+</code> means the submodule has never been initialized after cloning, and those two <code>Subproject commit</code> lines are Git\'s placeholder for an empty folder', '<code>+</code> báo submodule chưa từng được khởi tạo sau khi clone, còn hai dòng <code>Subproject commit</code> là phần giữ chỗ Git hiện cho một thư mục rỗng'),
            B('<code>+</code> means the checked-out commit differs from the pinned one; the diff shows one hash change because submodules use gitlink mode <code>160000</code>', '<code>+</code> báo commit đang checkout khác commit được ghim; diff chỉ đổi một dòng mã băm cũ sang mới vì submodule lưu dạng gitlink (<code>160000</code>)'),
          ],
          correct: 3,
          explanation: EX(
            'Every line above came from a real submodule in the scratch lab. The three status symbols are worth memorising: <code>-hash</code> not initialised (the directory is empty and your build fails with a confusing "module not found"), <code>&nbsp;hash</code> exactly on the pinned commit, <code>+hash</code> on a different one. The gitlink is also why a submodule conflict is resolved by choosing the right COMMIT rather than by editing text, and why the push order is submodule first, parent second — get it backwards and every colleague gets <code>fatal: reference is not a tree</code>.',
            'Mọi dòng ở trên đều lấy từ một submodule thật trong phòng thí nghiệm nháp. Ba ký hiệu trạng thái đáng thuộc: <code>-mã băm</code> chưa khởi tạo (thư mục trống và bản dựng hỏng với một thông báo "module not found" khó hiểu), <code>&nbsp;mã băm</code> đang ở đúng commit được ghim, <code>+mã băm</code> đang ở một commit khác. Cái gitlink cũng là lý do một xung đột submodule được giải bằng cách chọn đúng COMMIT chứ không phải sửa chữ, và là lý do thứ tự push là submodule trước, kho cha sau — làm ngược là mọi đồng nghiệp nhận <code>fatal: reference is not a tree</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'Removing a submodule takes four steps. What breaks if you skip the third one?' + code(
              'git submodule deinit -f vendor/ui-kit\n' +
              'git rm -f vendor/ui-kit\n' +
              'rm -rf .git/modules/vendor/ui-kit\n' +
              'git commit -m "chore: bo submodule ui-kit"',
            ),
            'Gỡ một submodule cần bốn bước. Bỏ qua bước thứ ba thì hỏng gì?' + code(
              'git submodule deinit -f vendor/ui-kit\n' +
              'git rm -f vendor/ui-kit\n' +
              'rm -rf .git/modules/vendor/ui-kit\n' +
              'git commit -m "chore: bo submodule ui-kit"',
            ),
          ),
          options: [
            B('Nothing breaks locally, but the commit misses the removal metadata, so teammates get the submodule folder back on their next <code>git pull</code>', 'Ở máy không hỏng gì ngay, nhưng commit thiếu phần gỡ đăng ký nên đồng nghiệp sẽ thấy thư mục submodule quay lại ở lần <code>git pull</code> sau'),
            B('Stale git data stays under <code>.git/modules/</code>, so re-adding a submodule at the same path later fails unless you pass <code>--force</code> to reuse it', 'Dữ liệu cũ còn lại trong <code>.git/modules/</code>, nên sau này thêm lại submodule ở cùng đường dẫn sẽ báo lỗi trừ khi truyền <code>--force</code> để dùng lại'),
            B('The submodule\'s commit history is lost from its remote because <code>.git/modules/</code> holds the only copy of its objects', 'Toàn bộ lịch sử commit của submodule bị xoá vĩnh viễn khỏi kho gốc, vì <code>.git/modules/</code> là bản lưu duy nhất các đối tượng của nó'),
            B('The final <code>git commit</code> is rejected with a "submodule still registered" error because Git refuses to commit while <code>.git/modules/</code> holds that entry', 'Lệnh <code>git commit</code> cuối cùng bị từ chối với lỗi "submodule still registered" vì Git chặn không cho commit khi <code>.git/modules/</code> vẫn còn mục đó'),
          ],
          correct: 1,
          explanation: EX(
            'A submodule is registered in three places: <code>.gitmodules</code> (committed), <code>.git/config</code> (local), and <code>.git/modules/&lt;path&gt;</code> (the submodule\'s own git directory, local). The first two steps clean the first two, and the third cleans the one nobody remembers. If you skip it and later run <code>git submodule add</code> at the same path, Git stops with <code>A git directory for \'...\' is found locally</code> unless you pass <code>--force</code> to reuse it. Because it lives under <code>.git/</code>, the leftover only exists on your machine — which is why nobody else can reproduce it months later. Before reaching for submodules at all, ask whether a package registry solves the problem, because it usually does and comes with versions, caching, and a lockfile.',
            'Một submodule được đăng ký ở ba chỗ: <code>.gitmodules</code> (được commit), <code>.git/config</code> (cục bộ), và <code>.git/modules/&lt;đường dẫn&gt;</code> (thư mục git riêng của submodule, cục bộ). Hai bước đầu dọn hai chỗ đầu, bước thứ ba dọn chỗ chẳng ai nhớ. Nếu bỏ qua rồi về sau chạy <code>git submodule add</code> ở cùng đường dẫn, Git sẽ báo lỗi <code>A git directory for \'...\' is found locally</code> và từ chối trừ khi bạn truyền <code>--force</code> để dùng lại. Vì nằm dưới <code>.git/</code> nên phần sót lại đó chỉ tồn tại trên máy bạn — khiến nhiều tháng sau gặp lại mà không đồng nghiệp nào tái hiện được. Trước khi dùng submodule, hãy hỏi xem package registry có giải quyết được không, vì thường là được và còn kèm phiên bản, cache và lockfile.',
          ),
        }),

        mcq({
          prompt: B(
            'Your team is choosing between a submodule and a subtree for a shared UI library. What is the trade-off the course describes?',
            'Nhóm của bạn đang chọn giữa submodule và subtree cho một thư viện UI dùng chung. Bài học mô tả sự đánh đổi nào?',
          ),
          options: [
            B('Submodule copies the library\'s files directly into your history while subtree only pins a single commit hash, making subtree much smaller on disk', 'Submodule chép thẳng file thư viện vào lịch sử kho còn subtree chỉ ghim một mã băm commit, nhờ vậy subtree tốn ít dung lượng đĩa hơn nhiều'),
            B('They work identically under the hood; <code>git subtree</code> is just the newer built-in command while <code>git submodule</code> stays only for legacy repositories', 'Hai cách hoạt động giống hệt nhau ở tầng dưới; <code>git subtree</code> chỉ là lệnh mới hơn còn <code>git submodule</code> được giữ lại cho các kho cũ'),
            B('Submodule pins one commit via a gitlink (requiring extra clone/update steps); subtree copies the files in so clones just work, adding size and history noise', 'Submodule ghim một commit qua gitlink (cần thêm lệnh khi clone/cập nhật); subtree chép hẳn file vào nên clone là chạy ngay, đổi lại nặng kho và ồn lịch sử'),
            B('Subtree only works when the shared library lives in a public repository, whereas submodule supports private repositories and SSH authentication keys', 'Subtree chỉ dùng được khi thư viện dùng chung nằm ở kho công khai, còn submodule hỗ trợ cả kho riêng tư và xác thực bằng khoá SSH'),
          ],
          correct: 2,
          explanation: EX(
            'The cost of a submodule is coordination: an empty directory after a normal clone, a pin that does not follow a branch, a detached HEAD inside it, two pushes in the right order, and merge conflicts on the gitlink. The cost of a subtree is repository size plus long commands that people forget — write them into a Makefile. <code>--squash</code> keeps the imported history to one commit per update. And the honest summary from the lesson: whenever a package registry is available, it beats both.',
            'Cái giá của submodule là chi phí phối hợp: thư mục trống sau một lần clone thường, cái ghim không đi theo nhánh, HEAD lìa cành ở bên trong, hai lần push đúng thứ tự, và xung đột hợp nhất trên gitlink. Cái giá của subtree là kích thước kho cộng những lệnh dài tới mức người ta quên — hãy viết chúng vào một Makefile. Cờ <code>--squash</code> giữ phần lịch sử nhập vào ở mức một commit mỗi lần cập nhật. Và lời tóm tắt thẳng thắn của bài: hễ có package registry dùng được thì nó thắng cả hai.',
          ),
        }),

        mcq({
          prompt: B(
            'A monorepo was cloned with sparse-checkout so that only <code>apps/web</code> and <code>packages/ui</code> are on disk. What do these two commands print?' + code(
              '$ ls apps\n' +
              'web\n' +
              '\n' +
              '$ git log --oneline -- apps/admin\n' +
              '???',
            ),
            'Một monorepo được clone kèm sparse-checkout sao cho chỉ <code>apps/web</code> và <code>packages/ui</code> nằm trên đĩa. Hai lệnh sau in ra gì?' + code(
              '$ ls apps\n' +
              'web\n' +
              '\n' +
              '$ git log --oneline -- apps/admin\n' +
              '???',
            ),
          ),
          options: [
            B('The full history of <code>apps/admin</code> — sparse-checkout only limits which files are written to disk, not the commit history', 'Toàn bộ lịch sử của <code>apps/admin</code> — sparse-checkout chỉ giới hạn file ghi ra đĩa, không cắt bỏ lịch sử commit'),
            B('Nothing at all, because commits that only touch <code>apps/admin</code> were stripped out of the clone along with those working-tree files', 'Không in ra gì, vì những commit chỉ đụng tới <code>apps/admin</code> đã bị loại khỏi bản clone cùng với các file trong cây làm việc'),
            B('An error, because any path outside the active sparse set is rejected as an invalid pathspec until you run <code>git sparse-checkout add</code>', 'Một thông báo lỗi, vì đường dẫn ngoài tập sparse bị coi là pathspec không hợp lệ cho tới khi bạn chạy <code>git sparse-checkout add</code>'),
            B('Only commits created after sparse-checkout was enabled, because Git rewrites local history to match the configured directory cone', 'Chỉ những commit tạo sau khi bật sparse-checkout, vì Git viết lại lịch sử cục bộ cho khớp với tập thư mục cone đã cấu hình'),
          ],
          correct: 0,
          explanation: EX(
            'Verified in a real monorepo clone: after <code>git sparse-checkout set apps/web packages/ui</code>, <code>ls apps</code> showed only <code>web</code>, but <code>git ls-files</code> still listed <code>apps/admin/i.ts</code> and <code>git log --oneline -- apps/admin</code> still printed the commit. That separation — the working directory shrinks, the history does not — is the whole point: it turns a 40,000-file checkout into 2,000 without giving anything up. Cone mode has been the default since Git 2.26; only use <code>--no-cone</code> if you truly need per-file globs, and expect it to be slower.',
            'Đã kiểm trên một bản clone monorepo thật: sau <code>git sparse-checkout set apps/web packages/ui</code>, <code>ls apps</code> chỉ hiện <code>web</code>, nhưng <code>git ls-files</code> vẫn liệt kê <code>apps/admin/i.ts</code> và <code>git log --oneline -- apps/admin</code> vẫn in ra commit đó. Chính sự tách bạch ấy — thư mục làm việc thu nhỏ, lịch sử thì không — là toàn bộ ý nghĩa: nó biến một lần checkout 40.000 file thành 2.000 mà không phải từ bỏ gì. Chế độ cone là mặc định từ Git 2.26; chỉ dùng <code>--no-cone</code> khi thật sự cần mẫu ở mức từng file, và hãy chờ đợi nó chậm hơn.',
          ),
        }),

        mcq({
          prompt: B(
            'A colleague clones a repository that uses Git LFS, without having <code>git lfs</code> installed. They open <code>design/hero.psd</code> and find:' + code(
              'version https://git-lfs.github.com/spec/v1\n' +
              'oid sha256:4d7a1e8f9c2b5a6e0d3f7b1c4a8e2d6f0b9c3a5e7d1f4b8c2a6e0d3f7b1c4a8e\n' +
              'size 52428800',
            ) + 'What is that, and what does <code>GIT_LFS_SKIP_SMUDGE=1 git clone</code> do?',
            'Một đồng nghiệp clone một kho dùng Git LFS mà chưa cài <code>git lfs</code>. Họ mở <code>design/hero.psd</code> và thấy:' + code(
              'version https://git-lfs.github.com/spec/v1\n' +
              'oid sha256:4d7a1e8f9c2b5a6e0d3f7b1c4a8e2d6f0b9c3a5e7d1f4b8c2a6e0d3f7b1c4a8e\n' +
              'size 52428800',
            ) + 'Đó là cái gì, và <code>GIT_LFS_SKIP_SMUDGE=1 git clone</code> làm gì?',
          ),
          options: [
            B('A corrupted checkout caused by a dropped network stream; cloning with <code>--filter=blob:none</code> recovers the file, and the variable skips integrity checks', 'Một lần tải hỏng do rớt mạng; clone lại với <code>--filter=blob:none</code> sẽ khôi phục file thật, còn biến môi trường kia tắt phép kiểm toàn vẹn'),
            B('A built-in Git stub written for any file over 50 MB even without LFS; setting the environment variable raises that threshold during the clone', 'File giữ chỗ có sẵn của Git cho mọi file trên 50 MB kể cả khi không dùng LFS; biến môi trường kia nâng ngưỡng kích thước đó trong lúc clone'),
            B('An error stub written by the LFS server when authentication fails; setting the environment variable retries the asset download anonymously', 'Thông báo lỗi do máy chủ LFS ghi đè vào file khi xác thực thất bại; đặt biến môi trường kia để thử tải lại tài sản ở chế độ ẩn danh'),
            B('The three-line LFS pointer actually stored in Git (the 50 MB file lives on the LFS server); the variable clones pointers only, skipping asset downloads', 'File con trỏ LFS ba dòng thực sự lưu trong Git (file 50 MB nằm trên máy chủ LFS); biến môi trường kia chỉ clone con trỏ, bỏ qua bước tải tài sản'),
          ],
          correct: 3,
          explanation: EX(
            'Three lines in the repository, 50 MB on the LFS server (<code>52428800</code> bytes is exactly that). Setting <code>GIT_LFS_SKIP_SMUDGE=1</code> skips downloading those binary payloads — ideal for a CI job that only runs tests or lints code and does not need large assets. Without the client installed, checkout leaves the pointer in place and the application silently fails to load an asset that LOOKS committed — no error, just a broken image. Two limits worth knowing: LFS is not retroactive (a 400 MB video committed in 2023 stays in every clone until you rewrite history), and it does not make binaries mergeable — it changes how they are stored, not what a merge means.',
            'Ba dòng trong kho mã, 50 MB trên máy chủ LFS (<code>52428800</code> byte đúng bằng thế). Đặt <code>GIT_LFS_SKIP_SMUDGE=1</code> giúp bỏ qua bước tải các tệp nhị phân lớn — rất hợp với job CI chỉ chạy test hoặc lint mà không cần tài sản đồ hoạ. Không cài client thì lần checkout để nguyên cái con trỏ và ứng dụng âm thầm không nạp được một tài sản TRÔNG NHƯ đã được commit — không lỗi gì, chỉ là một cái ảnh vỡ. Hai giới hạn đáng biết: LFS không có hiệu lực ngược (một video 400 MB commit từ năm 2023 vẫn nằm trong mọi bản clone cho tới khi bạn viết lại lịch sử), và nó không làm file nhị phân merge được — nó đổi cách lưu trữ chứ không đổi ngữ nghĩa hợp nhất.',
          ),
        }),

        // ── Chương 11 — Nền tảng GitHub ─────────────────────────────────
        mcq({
          prompt: B(
            'The course recommends a label scheme built on THREE axes rather than a large flat set. What are they, and what goes wrong with forty unprefixed labels?' + code(
              'type:bug        type:feature     type:chore     type:docs\n' +
              'prio:high       prio:medium      prio:low\n' +
              'area:auth       area:feed        area:payments  area:infra',
            ),
            'Bài học khuyên dùng bộ nhãn dựng trên BA TRỤC thay vì một tập phẳng lớn. Ba trục đó là gì, và bốn mươi nhãn không tiền tố thì hỏng ở đâu?' + code(
              'type:bug        type:feature     type:chore     type:docs\n' +
              'prio:high       prio:medium      prio:low\n' +
              'area:auth       area:feed        area:payments  area:infra',
            ),
          ),
          options: [
            B('Author, reviewer, and milestone — without colons as prefixes, GitHub cannot sort the label list alphabetically inside the issue picker', 'Tác giả, người review và milestone — thiếu dấu hai chấm làm tiền tố thì GitHub không sắp xếp nhãn theo bảng chữ cái được trong ô chọn'),
            B('Type, priority, and system area — prefixes group choices in the picker, whereas forty flat labels overwhelm people so nobody labels issues', 'Loại việc, độ ưu tiên và phân hệ — tiền tố gom nhóm rõ trong ô chọn, còn bốn mươi nhãn phẳng rối quá khiến cuối cùng không ai gắn nhãn'),
            B('Open, closed, and stale — the prefixes exist so GitHub Actions can close inactive issues automatically without needing a custom workflow', 'Đang mở, đã đóng và để cũ — các tiền tố giúp GitHub Actions tự đóng issue không hoạt động mà không cần viết workflow tuỳ chỉnh'),
            B('Severity, customer, and release quarter — a flat set works fine for triage, except it exceeds GitHub\'s hard cap of thirty labels per repository', 'Mức nghiêm trọng, khách hàng và quý phát hành — tập nhãn phẳng vẫn phân loại tốt nhưng vượt giới hạn cứng ba mươi nhãn mỗi kho của GitHub'),
          ],
          correct: 1,
          explanation: EX(
            'Labels are a filtering tool, and a filter nobody applies is worse than no filter, because it looks like data. Three axes cover almost every real query — "open high-priority bugs in payments" — and the prefix makes the picker navigable. Keep the small set of workflow labels (<code>status:blocked</code>, <code>good-first-issue</code>, <code>help-wanted</code>) and stop there. The same discipline applies to where work is tracked: pick ONE place. The moment a decision only exists in a chat thread, it is gone in six weeks.',
            'Nhãn là một công cụ lọc, và một bộ lọc không ai gắn còn tệ hơn là không có bộ lọc nào, vì nó trông như dữ liệu. Ba trục phủ gần như mọi truy vấn thật — "các lỗi ưu tiên cao đang mở thuộc mảng thanh toán" — và cái tiền tố làm ô chọn đi lại được. Giữ thêm một nhóm nhỏ nhãn quy trình (<code>status:blocked</code>, <code>good-first-issue</code>, <code>help-wanted</code>) rồi dừng lại. Cùng kỷ luật đó áp cho chỗ theo dõi công việc: chọn MỘT chỗ. Khoảnh khắc một quyết định chỉ được ghi trong khung chat, sáu tuần sau nó biến mất.',
          ),
        }),

        mcq({
          prompt: B(
            'A CI run failed and you want to know why, from the terminal. Which command does the course single out as being worth installing <code>gh</code> for on its own?',
            'Một lượt chạy CI hỏng và bạn muốn biết vì sao, ngay từ terminal. Bài học chỉ đích danh lệnh nào là "riêng nó đã đáng để cài <code>gh</code>"?',
          ),
          options: [
            B('<code>gh run list --limit 5</code> — the only way to see whether any workflow run even triggered without opening the repository in a browser', '<code>gh run list --limit 5</code> — cách duy nhất để kiểm tra xem có lượt chạy workflow nào được kích hoạt không mà khỏi mở trình duyệt'),
            B('<code>gh run rerun --failed</code> — re-running failed jobs from the terminal is faster than reading logs, and the second run usually passes', '<code>gh run rerun --failed</code> — chạy lại các job hỏng ngay từ terminal nhanh hơn đọc log, và lần chạy thứ hai thường sẽ qua'),
            B('<code>gh run view --log-failed</code> — prints only the failing step\'s log instead of making you scroll past thousands of green lines', '<code>gh run view --log-failed</code> — chỉ in log của bước bị hỏng, khỏi phải cuộn qua hàng nghìn dòng xanh trên trình duyệt'),
            B('<code>gh run watch</code> — streams live status until the run completes, which lets a local script block and wait for CI before deploying', '<code>gh run watch</code> — theo dõi trạng thái trực tiếp tới khi lượt chạy xong, giúp script ở máy chờ CI hoàn tất trước khi deploy'),
          ],
          correct: 2,
          explanation: EX(
            'Everything else on that list is useful too, but this is the one that changes the loop: the failing step, in your terminal, in one command. Pair it with the habit from the CuongThai operations notes — when CI goes red, check WHICH step failed and whether your commit even touches that part of the tree (<code>git show --stat</code>) before assuming it is your diff. A surprising share of red builds are somebody else\'s change, a flaky test, or an expired secret.',
            'Mọi lệnh khác trong danh sách đó cũng hữu ích, nhưng đây là cái đổi cả vòng lặp làm việc: đúng bước bị hỏng, ngay trong terminal, bằng một lệnh. Đi kèm nó là thói quen trong sổ tay vận hành CuongThai — khi CI đỏ, hãy kiểm BƯỚC NÀO hỏng và xem commit của bạn có chạm vào phần cây đó không (<code>git show --stat</code>) trước khi cho rằng lỗi nằm ở diff của mình. Một tỉ lệ đáng ngạc nhiên các bản dựng đỏ là do thay đổi của người khác, một test chớp nháy, hoặc một secret hết hạn.',
          ),
        }),

        mcq({
          prompt: B(
            'When does the course say to open a GitHub <b>Discussion</b> instead of an <b>Issue</b>?',
            'Bài học nói khi nào nên mở một <b>Discussion</b> trên GitHub thay vì một <b>Issue</b>?',
          ),
          options: [
            B('When there is no concrete definition of done — open questions, ideas, or announcements better suited to threads or Q&amp;A than trackable Issues', 'Khi chưa có định nghĩa hoàn thành cụ thể — như câu hỏi mở, ý tưởng hay thông báo hợp với luồng trao đổi hoặc mục Q&amp;A hơn là Issue việc làm'),
            B('When a bug comes from outside the team, since Discussions are the only place external users can post on a private repo', 'Khi báo lỗi đến từ người ngoài nhóm chính, vì Discussion là không gian duy nhất cho phép người dùng bên ngoài đăng bài trên kho riêng tư'),
            B('When a work item is too large for a single milestone, because GitHub automatically splits a Discussion into linked Issues once it grows past a limit', 'Khi hạng mục công việc quá lớn cho một milestone, vì GitHub tự động tách Discussion thành nhiều Issue liên kết khi nó vượt ngưỡng kích thước'),
            B('When you want board automation, because a Discussion can move cards across GitHub Projects columns while an Issue cannot be added to a project board', 'Khi bạn cần tự động hoá bảng việc, vì Discussion có thể di chuyển thẻ trên GitHub Projects còn Issue thì không gắn được vào bảng dự án'),
          ],
          correct: 0,
          explanation: EX(
            'The test is whether the thing can be finished. "Feed returns 500 when a post has no author" has a definition of done and belongs in an Issue; "should we move to server components?" is open-ended and fits a Discussion (with threaded replies, and an accepted answer in Q&amp;A categories). Discussions can still be closed as resolved, outdated, or duplicate when appropriate, and whichever you choose, write the resolution into it when closing: six months later, "closed" with no explanation is indistinguishable from "abandoned".',
            'Phép thử là cái đó có kết thúc được không. "Feed trả 500 khi một bài không có tác giả" có định nghĩa hoàn thành rõ ràng nên thuộc về Issue; "có nên chuyển sang server component không?" là câu hỏi mở nên hợp với Discussion (có luồng trả lời theo nhánh, và có câu trả lời được chấp nhận ở danh mục Q&amp;A). Discussion trên GitHub vẫn đóng được (resolved, outdated hoặc duplicate) khi cần, và dù chọn loại nào thì cũng hãy ghi lại kết luận lúc đóng: sáu tháng sau, chữ "closed" không kèm giải thích thì không phân biệt được với "bỏ dở".',
          ),
        }),

        mcq({
          prompt: B(
            'A workflow caches dependencies like this. What does <code>restore-keys</code> add?' + code(
              '- uses: actions/cache@v4\n' +
              '  with:\n' +
              '    path: .next/cache\n' +
              "    key: build-Linux-<hash of package-lock.json>\n" +
              '    restore-keys: build-Linux-',
            ),
            'Một workflow cache thư viện như sau. <code>restore-keys</code> thêm gì?' + code(
              '- uses: actions/cache@v4\n' +
              '  with:\n' +
              '    path: .next/cache\n' +
              "    key: build-Linux-<mã băm của package-lock.json>\n" +
              '    restore-keys: build-Linux-',
            ),
          ),
          options: [
            B('A fallback key to write the new cache into whenever another branch has already saved an entry under the primary <code>key</code>', 'Một khoá dự phòng để ghi cache mới vào mỗi khi một nhánh khác đã lưu sẵn một bản ghi dưới khoá chính <code>key</code>'),
            B('A list of older cache keys to delete right after the job completes, keeping the workflow\'s storage usage below the repository\'s cache quota', 'Danh sách các khoá cache cũ cần xoá ngay sau khi job kết thúc, giúp giữ tổng dung lượng cache dưới hạn ngạch của kho mã'),
            B('A switch that forces a clean cache miss on every workflow run so dependencies rebuild from scratch, which is recommended for release builds', 'Tuỳ chọn ép trượt cache ở mọi lượt chạy để thư viện luôn được dựng lại từ đầu, thường được khuyến nghị cho các bản dựng phát hành'),
            B('A prefix fallback: on an exact-key miss, it loads the newest cache matching that prefix so builds start warm, then saves under the new exact key', 'Cơ chế dự phòng theo tiền tố: khi trượt khoá chính xác, nó nạp cache mới nhất khớp tiền tố đó để build ấm rồi lưu lại dưới khoá chính xác mới'),
          ],
          correct: 3,
          explanation: EX(
            'The exact key is what gets SAVED; the restore keys are what gets LOADED when the exact key misses. Without a prefix fallback, every dependency bump throws away the whole cache and you pay a cold build; with one, you start from yesterday\'s cache and only the changed part is recomputed. For npm specifically, <code>actions/setup-node</code> with <code>cache: npm</code> does the same job in one line; <code>actions/cache</code> is for everything else — a Next.js build cache, Playwright browsers, a compiler cache.',
            'Khoá chính xác là thứ được LƯU; các restore key là thứ được NẠP khi khoá chính xác trượt. Không có cơ chế rơi về theo tiền tố thì mỗi lần nâng một thư viện là vứt cả cache và bạn trả giá bằng một bản dựng nguội; có nó thì bạn bắt đầu từ cache của hôm qua và chỉ phần thay đổi mới phải tính lại. Riêng với npm thì <code>actions/setup-node</code> kèm <code>cache: npm</code> làm đúng việc đó bằng một dòng; <code>actions/cache</code> dành cho mọi thứ còn lại — cache build của Next.js, trình duyệt của Playwright, cache của trình biên dịch.',
          ),
        }),

        mcq({
          prompt: B(
            'How many jobs does this matrix produce, and what does <code>fail-fast: false</code> change?' + code(
              'strategy:\n' +
              '  fail-fast: false\n' +
              '  matrix:\n' +
              '    node: [20, 22]\n' +
              '    os: [ubuntu-latest, windows-latest]',
            ),
            'Ma trận này sinh ra bao nhiêu job, và <code>fail-fast: false</code> đổi gì?' + code(
              'strategy:\n' +
              '  fail-fast: false\n' +
              '  matrix:\n' +
              '    node: [20, 22]\n' +
              '    os: [ubuntu-latest, windows-latest]',
            ),
          ),
          options: [
            B('Two jobs, one per OS, each looping through both Node versions in order; the flag tells the loop to keep going after the first failing version', 'Hai job, mỗi hệ điều hành một cái, lần lượt chạy qua hai bản Node; cờ đó bảo vòng lặp tiếp tục chạy sau phiên bản hỏng đầu tiên'),
            B('Four parallel jobs (the cross product); <code>fail-fast: false</code> stops the first failure from canceling the other three so you see every result', 'Bốn job chạy song song theo tích chéo; <code>fail-fast: false</code> ngăn job hỏng đầu tiên huỷ ba job còn lại để bạn thấy đủ kết quả'),
            B('Four jobs running one after another on a single shared runner; <code>fail-fast: false</code> has no effect unless <code>max-parallel</code> is also set', 'Bốn job chạy tuần tự trên một runner dùng chung; cờ <code>fail-fast: false</code> không có tác dụng trừ khi bạn cấu hình thêm <code>max-parallel</code>'),
            B('Four parallel jobs, where <code>fail-fast: false</code> automatically retries each failed combination once as a built-in guard against flaky tests', 'Bốn job chạy song song, trong đó <code>fail-fast: false</code> tự chạy lại mỗi tổ hợp hỏng một lần như lá chắn có sẵn chống test chớp nháy'),
          ],
          correct: 1,
          explanation: EX(
            'Two by two is four, and jobs run in parallel by default — <code>needs:</code> is what forces an order. The default fail-fast behaviour is optimised for speed and terrible for diagnosis: knowing that Node 20 on Windows failed tells you much less than knowing that Node 20 on Windows failed while the other three passed. Remember that each job gets its OWN machine, so files written in one job are not visible in another unless you upload them as an artifact.',
            'Hai nhân hai là bốn, và các job mặc định chạy song song — <code>needs:</code> mới là thứ ép thứ tự. Hành vi fail-fast mặc định được tối ưu cho tốc độ và rất tệ cho việc chẩn đoán: biết rằng Node 20 trên Windows hỏng thì ít thông tin hơn hẳn so với biết rằng Node 20 trên Windows hỏng trong khi ba cái kia đều qua. Nhớ rằng mỗi job có MÁY RIÊNG, nên file ghi ra ở job này không nhìn thấy được từ job kia trừ khi bạn tải lên dưới dạng artifact.',
          ),
        }),

        mcq({
          prompt: B(
            'A workflow declares <code>permissions: contents: read</code> at the top and raises it to <code>contents: write</code> on one job only. Why does the course also prefer <code>GITHUB_TOKEN</code> over a personal access token?',
            'Một workflow khai <code>permissions: contents: read</code> ở đầu file và chỉ nâng lên <code>contents: write</code> cho đúng một job. Vì sao bài học cũng ưu tiên <code>GITHUB_TOKEN</code> hơn một personal access token?',
          ),
          options: [
            B('Personal access tokens cannot be stored inside GitHub Actions repository secrets, so workflows have no supported way to authenticate with one', 'Personal access token không thể lưu trong mục secret của kho trên GitHub Actions, nên workflow không có cách chính thức nào để dùng nó'),
            B('<code>GITHUB_TOKEN</code> is automatically stripped before logs are written so it never needs masking, whereas a PAT is printed in plain text in build logs', '<code>GITHUB_TOKEN</code> không bao giờ ghi ra log nên không cần cơ chế che bí mật, còn PAT thì luôn hiện nguyên văn trong log bản dựng'),
            B('<code>GITHUB_TOKEN</code> is minted per job for that repo and expires when it finishes, unlike a long-lived PAT that risks broader access if leaked', '<code>GITHUB_TOKEN</code> được cấp theo từng job cho đúng kho đó và hết hạn khi job xong, còn PAT sống lâu dài và nếu lộ dễ mở phạm vi truy cập rộng hơn'),
            B('A PAT completely ignores the workflow\'s <code>permissions:</code> block and always forces full repository write access due to a known GitHub Actions bug', 'Một PAT bỏ qua hoàn toàn khối <code>permissions:</code> của workflow và luôn ép chạy với toàn quyền ghi kho do một lỗi chưa sửa của GitHub Actions'),
          ],
          correct: 2,
          explanation: EX(
            'The blast radius and lifecycle are the whole argument: GitHub mints a fresh <code>GITHUB_TOKEN</code> for each job, scoped to that single repository, and expires it when the job ends. By contrast, a PAT is a long-lived credential you must store and rotate yourself — a leaked classic PAT can expose every repository your account can reach, and even a fine-grained PAT scoped to one repository stays live until revoked or expired. Combine <code>GITHUB_TOKEN</code> with least privilege — read by default, write only on the job that needs it — and a compromised action can do very little. The related trap is <code>pull_request_target</code> on a public repository: it runs with WRITE permissions and access to your secrets in the base branch context, so checking out the pull request\'s code there means executing a stranger\'s code with your credentials. It exists for labeling and commenting on forks, not for building their code.',
            'Bán kính vụ nổ và vòng đời là toàn bộ lập luận: GitHub đúc một <code>GITHUB_TOKEN</code> mới cho từng job, giới hạn trong đúng kho đó và hết hạn ngay khi job kết thúc. Ngược lại, PAT là chứng chỉ tồn tại lâu dài mà bạn phải tự lưu và xoay vòng — một classic PAT bị lộ có thể mở toàn bộ các kho tài khoản bạn với tới được, còn fine-grained PAT dù giới hạn được theo kho và quyền vẫn có hiệu lực cho tới khi hết hạn hoặc bị thu hồi. Kết hợp <code>GITHUB_TOKEN</code> với đặc quyền tối thiểu — mặc định chỉ đọc, chỉ mở quyền ghi ở đúng job cần — thì một action bị chiếm cũng làm được rất ít. Cái bẫy đi kèm là <code>pull_request_target</code> trên kho công khai: nó chạy với quyền GHI và có quyền truy cập secret trong ngữ cảnh nhánh gốc, nên checkout mã của pull request ở đó là thực thi mã của người lạ bằng chứng chỉ của bạn. Nó tồn tại để gắn nhãn và bình luận trên các fork, không phải để dựng mã của họ.',
          ),
        }),

        mcq({
          prompt: B(
            'A workflow triggered by <code>on: pull_request</code> runs against which commit?',
            'Một workflow kích hoạt bởi <code>on: pull_request</code> chạy trên commit nào?',
          ),
          options: [
            B('A temporary merge preview of your branch into the base branch, not your branch tip — which is why green local code can fail CI', 'Bản xem trước merge tạm thời nhánh của bạn vào nhánh gốc, không phải đầu nhánh bạn — nên mã xanh ở máy vẫn có thể đỏ trên CI'),
            B('The base branch commit alone, after which GitHub Actions applies your pull request diff as an uncommitted patch inside each step', 'Chỉ commit của nhánh gốc, sau đó GitHub Actions mới áp bản vá của pull request như thay đổi chưa commit vào từng bước chạy'),
            B('The exact tip commit you pushed on your branch, which is why "require branches to be up to date" exists as a separate protection rule', 'Đúng commit đầu nhánh bạn vừa push lên, và vì thế luật "bắt buộc nhánh phải cập nhật" tồn tại như một quy tắc bảo vệ riêng'),
            B('The latest commit on the base branch that already passed CI, so a broken base branch never makes your pull request look red', 'Commit mới nhất trên nhánh gốc đã vượt qua CI, nhờ vậy một nhánh gốc đang lỗi sẽ không bao giờ làm pull request của bạn báo đỏ'),
          ],
          correct: 0,
          explanation: EX(
            'Testing the merge result is the right thing to test — nobody cares whether your branch works in isolation, they care whether it works once it lands. It also explains a class of confusing failures: the base branch moved, the preview now contains someone else\'s change, and your green branch goes red without you touching anything. Note that this preview is recomputed each time, but it is NOT the same guarantee as "require branches to be up to date": that rule is about the merge actually happening on current main, and it is the second half of the pair that keeps main green.',
            'Kiểm thử kết quả sau khi merge mới là thứ đáng kiểm — không ai quan tâm nhánh của bạn chạy được khi đứng riêng, người ta quan tâm nó có chạy được khi đã nhập vào hay không. Nó cũng giải thích một nhóm lỗi gây bối rối: nhánh gốc đi tiếp, bản xem trước giờ chứa thay đổi của người khác, và nhánh đang xanh của bạn hoá đỏ mà bạn chẳng đụng vào gì. Lưu ý bản xem trước này được tính lại mỗi lần, nhưng nó KHÔNG phải cùng một bảo đảm với "bắt buộc nhánh phải cập nhật": luật đó nói về việc lần merge thật sự diễn ra trên main hiện tại, và nó là nửa còn lại của cặp giữ cho main xanh.',
          ),
        }),

        mcq({
          prompt: B(
            'A nightly job is declared with <code>on: schedule: - cron: "0 7 * * *"</code> and the team expects it at 07:00 Hanoi time. What is wrong?',
            'Một job chạy đêm được khai bằng <code>on: schedule: - cron: "0 7 * * *"</code> và cả nhóm chờ nó chạy lúc 07:00 giờ Hà Nội. Sai ở đâu?',
          ),
          options: [
            B('Cron expressions in GitHub Actions require six fields including seconds, so this five-field line is rejected at parse time and never runs', 'Biểu thức cron trong GitHub Actions bắt buộc sáu trường gồm cả giây, nên dòng năm trường này bị từ chối lúc đọc file và không bao giờ chạy'),
            B('GitHub Actions evaluates cron expressions in the repository owner\'s profile timezone, so it fires at 07:00 only if the owner\'s account is set to Hanoi', 'GitHub Actions tính lịch cron theo múi giờ trong hồ sơ chủ kho, nên job chỉ chạy lúc 07:00 nếu tài khoản chủ kho cài đặt giờ Hà Nội'),
            B('Scheduled workflows always start at midnight in the runner\'s local timezone; the hour field in the cron string is ignored by the GitHub scheduler', 'Workflow theo lịch luôn chạy lúc nửa đêm theo giờ địa phương của runner; bộ lập lịch GitHub bỏ qua trường giờ trong chuỗi cron'),
            B('Actions cron schedules use UTC (07:00 UTC is 14:00 in Hanoi), and runs can be delayed under high load so time-critical tasks shouldn\'t rely on them', 'Lịch cron của Actions tính theo UTC (07:00 UTC là 14:00 giờ Hà Nội), và lượt chạy có thể trễ khi tải cao nên đừng giao việc gấp đúng phút'),
          ],
          correct: 3,
          explanation: EX(
            'Two separate facts, and the second one bites harder: even with the right offset, a scheduled run is best-effort. Anything that must happen at a specific moment needs its own scheduler; a cron workflow is for maintenance that tolerates drift — a weekly cleanup, a dependency audit, a report. In this repository, <code>vps-cleanup-weekly.yml</code> is exactly that kind of job, and it depends on secrets that must not be deleted, because a silently missing schedule is the hardest kind of failure to notice.',
            'Hai sự thật tách biệt, và cái thứ hai cắn đau hơn: kể cả khi bạn tính đúng múi giờ, một lượt chạy theo lịch chỉ là "cố gắng hết sức". Thứ gì bắt buộc phải xảy ra vào một thời điểm cụ thể thì cần bộ lập lịch riêng; workflow cron dành cho việc bảo trì chịu được xê dịch — một lần dọn dẹp hằng tuần, một lần rà soát thư viện, một báo cáo. Trong chính kho này, <code>vps-cleanup-weekly.yml</code> đúng là loại job đó, và nó phụ thuộc vào những secret không được xoá, vì một cái lịch âm thầm biến mất là kiểu hỏng khó nhận ra nhất.',
          ),
        }),

        // ── Chương 12 — Hook & ký commit ────────────────────────────────
        mcq({
          prompt: B(
            'Which hook does what?' + code(
              'prepare-commit-msg\n' +
              'commit-msg',
            ),
            'Hook nào làm việc gì?' + code(
              'prepare-commit-msg\n' +
              'commit-msg',
            ),
          ),
          options: [
            B('Both validate the finished message; the first only runs for <code>git commit -m</code> and the second only when an editor opens, so rules must be duplicated', 'Cả hai đều kiểm tra lời nhắn xong xuôi; cái đầu chỉ chạy với <code>git commit -m</code> còn cái sau chỉ khi mở trình soạn thảo, nên phải viết luật hai lần'),
            B('<code>prepare-commit-msg</code> runs before the editor to pre-fill a draft; <code>commit-msg</code> runs after on the saved message and blocks on non-zero exit', '<code>prepare-commit-msg</code> chạy trước trình soạn thảo để điền sẵn mẫu; <code>commit-msg</code> chạy sau để kiểm file lời nhắn và chặn nếu thoát khác 0'),
            B('<code>prepare-commit-msg</code> runs on the remote server during <code>git push</code> to normalize headers, while <code>commit-msg</code> is its local machine counterpart', '<code>prepare-commit-msg</code> chạy trên máy chủ khi <code>git push</code> để chuẩn hoá tiêu đề, còn <code>commit-msg</code> là bản tương ứng chạy ở máy cá nhân'),
            B('<code>prepare-commit-msg</code> automatically stages files matching a commit template pattern, and <code>commit-msg</code> writes the commit object after staging finishes', '<code>prepare-commit-msg</code> tự động staging các file khớp mẫu cấu hình, còn <code>commit-msg</code> ghi đối tượng commit xuống kho sau khi staging xong'),
          ],
          correct: 1,
          explanation: EX(
            'One prepares (for instance, pre-filling a ticket number from the branch name or a template before the editor opens), and one judges. That is why commitlint is wired to <code>commit-msg</code>: it receives the path to the message file as <code>$1</code>, reads it, and exits non-zero to refuse. Measured in the scratch repository with a hand-written <code>commit-msg</code> hook enforcing Conventional Commits: <code>git commit -m "them x"</code> printed the hook\'s error and exited 1 with no commit created, while <code>git commit -m "feat: them x"</code> succeeded. Remember the two reasons a hook silently does nothing: the file still ends in <code>.sample</code>, or it is missing <code>chmod +x</code>.',
            'Một cái chuẩn bị (ví dụ điền sẵn mã ticket lấy từ tên nhánh hay một mẫu lời nhắn trước khi mở trình soạn thảo), một cái phán xét. Vì thế commitlint được cắm vào <code>commit-msg</code>: nó nhận đường dẫn tới file lời nhắn qua <code>$1</code>, đọc file đó, và thoát khác 0 để từ chối. Đã đo trong kho nháp với một hook <code>commit-msg</code> tự viết áp Conventional Commits: <code>git commit -m "them x"</code> in ra lỗi của hook và thoát 1, không tạo commit nào, còn <code>git commit -m "feat: them x"</code> thì thành công. Nhớ hai lý do khiến một hook âm thầm không làm gì: file vẫn còn đuôi <code>.sample</code>, hoặc thiếu <code>chmod +x</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'A pre-commit hook wants to catch leftover conflict markers and whitespace damage. Which line does the job, and what does it print?' + code(
              '$ git diff --cached --check\n' +
              'y.txt:1: trailing whitespace.\n' +
              '+a = 1 \n' +
              'y.txt:2: leftover conflict marker\n' +
              '$ echo $?\n' +
              '2',
            ),
            'Một hook pre-commit muốn bắt ký hiệu xung đột còn sót và lỗi khoảng trắng. Dòng nào làm được việc đó, và nó in ra gì?' + code(
              '$ git diff --cached --check\n' +
              'y.txt:1: trailing whitespace.\n' +
              '+a = 1 \n' +
              'y.txt:2: leftover conflict marker\n' +
              '$ echo $?\n' +
              '2',
            ),
          ),
          options: [
            B('<code>git grep -n \'&lt;&lt;&lt;&lt;&lt;&lt;&lt;\'</code> is required for conflict markers, because <code>--check</code> only inspects trailing whitespace and nothing else', 'Phải dùng <code>git grep -n \'&lt;&lt;&lt;&lt;&lt;&lt;&lt;\'</code> cho dấu xung đột, vì <code>--check</code> chỉ kiểm khoảng trắng cuối dòng chứ không báo lỗi gì khác'),
            B('<code>git status --porcelain</code>, whose second status column puts a <code>U</code> next to any staged file that still contains conflict markers', '<code>git status --porcelain</code>, trong đó cột trạng thái thứ hai gắn chữ <code>U</code> cho mọi file đã staging mà còn chứa ký hiệu xung đột'),
            B('<code>git diff --cached --check</code> — flags both conflict markers and whitespace errors with file and line numbers, and exits non-zero', '<code>git diff --cached --check</code> — báo cả ký hiệu xung đột còn sót lẫn lỗi khoảng trắng kèm file, số dòng và thoát mã khác 0'),
            B('<code>git fsck --full</code>, because leftover conflict markers invalidate the blob checksum and <code>fsck</code> is the built-in command that catches corrupt blobs', '<code>git fsck --full</code>, vì ký hiệu xung đột còn sót làm hỏng checksum của blob và <code>fsck</code> là lệnh có sẵn để bắt đối tượng lỗi'),
          ],
          correct: 2,
          explanation: EX(
            'Copied verbatim from the scratch repository, exit code included — so a hook can simply return its exit status. One built-in command instead of a regular expression you will get wrong, and it judges only what is STAGED, which is the right scope for a pre-commit hook. Two design rules for the gate it sits in: keep pre-commit under about two seconds (format and lint the staged files, scan for secrets), and push the slow checks to <code>pre-push</code> (type check, unit tests) and to CI (the matrix, integration, e2e). A hook that grows to ninety seconds gets bypassed permanently.',
            'Chép nguyên văn từ kho nháp, kể cả mã thoát — nên một hook chỉ việc trả về thẳng mã thoát của lệnh này. Một lệnh có sẵn thay cho biểu thức chính quy dễ viết sai, và nó chỉ kiểm phần ĐÃ STAGING, đúng phạm vi của hook pre-commit. Hai nguyên tắc thiết kế cho cái cửa mà nó đứng: giữ pre-commit dưới khoảng hai giây (định dạng và lint file đã staging, quét bí mật), và đẩy các phép kiểm chậm sang <code>pre-push</code> (kiểm kiểu, test đơn vị) và sang CI (ma trận, tích hợp, e2e). Một hook phình lên chín mươi giây sẽ bị bỏ qua vĩnh viễn.',
          ),
        }),

        mcq({
          prompt: B(
            'The course describes three gates with three time budgets. Which check belongs where?',
            'Bài học mô tả ba cửa kiểm với ba ngân sách thời gian. Phép kiểm nào thuộc về cửa nào?',
          ),
          options: [
            B('<code>pre-commit</code> (~2s): format/lint staged files, secret scan; <code>pre-push</code> (~60s): type check, unit tests; CI (mandatory): matrix, integration, e2e', '<code>pre-commit</code> (~2s): format/lint file đã staging, quét bí mật; <code>pre-push</code> (~60s): kiểm kiểu, unit test; CI (bắt buộc): ma trận, tích hợp, e2e'),
            B('Put every check into <code>pre-commit</code> so bugs are caught as early as possible, leaving CI solely to build release bundles and publish artifacts', 'Dồn mọi phép kiểm vào <code>pre-commit</code> để bắt lỗi sớm nhất có thể, còn CI chỉ dùng để đóng gói bản phát hành và công bố sản phẩm'),
            B('<code>pre-commit</code> for unit tests and builds, <code>pre-push</code> for formatting and linting, and CI for type checking — ordered by how fast each tool starts', '<code>pre-commit</code> cho unit test và dựng mã, <code>pre-push</code> cho định dạng và lint, còn CI cho kiểm kiểu — xếp theo độ nhanh khởi động công cụ'),
            B('Put nothing in local hooks and move every single check into CI, because any hook that can be bypassed with <code>--no-verify</code> is worse than none', 'Không đặt gì trong hook cục bộ mà dồn hết sang CI, vì bất kỳ phép kiểm nào bỏ qua được bằng <code>--no-verify</code> đều tệ hơn là không có'),
          ],
          correct: 0,
          explanation: EX(
            'Each gate catches what the one before it could not afford to run: CI has a multi-minute budget and cannot be bypassed, so it owns the matrix, integration, e2e, and security scanning. The budgets are the whole design: a hook that takes forty seconds gets <code>--no-verify</code>d until nobody remembers it exists. Note the last option is not quite wrong about enforcement — a hook IS a convenience and never a control — but it throws away the value: hooks make the right thing fast, CI makes it mandatory. The lint-staged half matters too: running a linter over the STAGED files (and re-staging what it fixes) is what keeps the hook fast and keeps the commit matching what you saw.',
            'Mỗi cửa bắt đúng thứ mà cửa trước không kham nổi về thời gian: CI có ngân sách tính bằng phút và không bỏ qua được, nên nó gánh ma trận, tích hợp, e2e và quét bảo mật. Các ngân sách chính là toàn bộ thiết kế: một hook tốn bốn mươi giây sẽ bị <code>--no-verify</code> cho tới khi chẳng ai nhớ nó tồn tại. Để ý phương án cuối không hẳn sai về chuyện cưỡng chế — hook ĐÚNG là một tiện lợi và không bao giờ là biện pháp kiểm soát — nhưng nó vứt đi phần giá trị: hook làm cho việc đúng trở nên nhanh, CI làm cho nó trở thành bắt buộc. Nửa lint-staged cũng quan trọng: chạy linter trên các file ĐÃ STAGING (và staging lại phần nó vừa sửa) là thứ giữ cho hook nhanh và giữ cho commit khớp với thứ bạn nhìn thấy.',
          ),
        }),

        mcq({
          prompt: B(
            'A pre-commit hook runs the formatter over the WHOLE project instead of just the staged files. Besides being slow, what goes wrong?',
            'Một hook pre-commit chạy formatter trên TOÀN DỰ ÁN thay vì chỉ các file đã staging. Ngoài chuyện chậm, còn hỏng gì?',
          ),
          options: [
            B('Git immediately aborts the commit with an error, because a <code>pre-commit</code> hook is forbidden from modifying any file outside the staged set', 'Git lập tức huỷ commit và báo lỗi, vì một hook <code>pre-commit</code> không được phép sửa bất kỳ file nào nằm ngoài tập đã staging'),
            B('The formatter edits staged blobs inside <code>.git/index</code> directly without updating disk files, so local files look unformatted while GitHub gets clean code', 'Formatter sửa thẳng blob đã staging trong <code>.git/index</code> mà không đụng file trên đĩa, nên ở máy trông chưa định dạng còn GitHub lại sạch'),
            B('Git automatically stages every file the formatter touched, turning a one-line fix into a 400-line commit diff that hides the real change from reviewers', 'Git tự động staging mọi file mà formatter vừa sửa, biến một bản vá một dòng thành diff 400 dòng che khuất thay đổi thật khỏi mắt người review'),
            B('It reformats unstaged files on disk that never get staged into the commit, so what GitHub receives silently differs from what you see locally', 'Nó định dạng lại cả file chưa staging trên đĩa và phần sửa đó âm thầm không vào commit, nên diff trên GitHub khác thứ bạn thấy ở máy'),
          ],
          correct: 3,
          explanation: EX(
            'The commit records the INDEX, not the working directory, so anything the hook touched outside the staged set is left behind as an uncommitted change — and you are looking at a formatted file locally while the reviewer is looking at an unformatted one. That is the failure mode that makes people distrust hooks. <code>lint-staged</code> exists precisely for this: it runs the tools on the staged paths only, and re-stages whatever they fixed, so the hook stays fast AND the commit matches what you saw.',
            'Commit ghi lại INDEX chứ không phải thư mục làm việc, nên mọi thứ hook đụng tới ngoài tập đã staging đều bị bỏ lại dưới dạng thay đổi chưa commit — và bạn đang nhìn một file đã định dạng ở máy trong khi người review nhìn một file chưa định dạng. Đó chính là kiểu hỏng làm người ta mất lòng tin vào hook. <code>lint-staged</code> tồn tại đúng cho chuyện này: nó chỉ chạy công cụ trên các đường dẫn đã staging, và staging lại phần chúng vừa sửa, nên hook vừa nhanh VỪA cho ra commit khớp với thứ bạn nhìn thấy.',
          ),
        }),

        mcq({
          prompt: B(
            'A script checks whether commits are signed. Measured on git 2.51.1 against an UNSIGNED commit:' + code(
              "$ git log --format='%h %G? %s' -1\n" +
              '2754f8e N C2\n' +
              '\n' +
              '$ git verify-commit HEAD\n' +
              '$ echo $?\n' +
              '1',
            ) + 'What is the trap for the script author?',
            'Một script kiểm xem commit có được ký không. Đo trên git 2.51.1 với một commit CHƯA KÝ:' + code(
              "$ git log --format='%h %G? %s' -1\n" +
              '2754f8e N C2\n' +
              '\n' +
              '$ git verify-commit HEAD\n' +
              '$ echo $?\n' +
              '1',
            ) + 'Cái bẫy cho người viết script là gì?',
          ),
          options: [
            B('<code>%G?</code> is deprecated and prints <code>N</code> even for valid SSH signatures, so verification scripts should rely solely on <code>git verify-commit</code> stdout', '<code>%G?</code> không còn đáng tin và trả <code>N</code> ngay cả với chữ ký SSH hợp lệ, nên script kiểm tra chỉ nên dựa vào stdout của <code>git verify-commit</code>'),
            B('<code>git verify-commit</code> printed nothing and only failed via exit code 1, so reading stdout alone mistakes silence for success (<code>N</code> just means unsigned)', '<code>git verify-commit</code> không in gì mà chỉ báo hỏng qua mã thoát 1, nên chỉ đọc stdout sẽ tưởng là thành công (<code>N</code> chỉ là chưa ký)'),
            B('The commit is actually signed with an untrusted key — that is what <code>N</code> encodes, while an unsigned commit would print <code>U</code> and exit 0', 'Commit đó thực ra có ký nhưng dùng khoá chưa tin cậy — đó mới là ý nghĩa của <code>N</code>, còn commit chưa ký sẽ in <code>U</code> và thoát 0'),
            B('Exit code 1 only means <code>allowedSignersFile</code> is unset; once you configure that file, <code>git verify-commit</code> exits 0 even on unsigned commits', 'Mã thoát 1 chỉ báo kho chưa cấu hình <code>allowedSignersFile</code>; khi đặt file đó rồi thì <code>git verify-commit</code> thoát 0 kể cả với commit chưa ký'),
          ],
          correct: 1,
          explanation: EX(
            'Both lines were measured. The <code>%G?</code> codes are <code>G</code> good signature from an allowed signer, <code>U</code> good signature from an untrusted key, <code>B</code>/<code>X</code>/<code>Y</code> bad, expired signature, expired key, and <code>N</code> no signature at all — normal for the vast majority of commits in the vast majority of repositories. It is not a fault; it is an absence of evidence. And the general lesson is bigger than signing: silence is not success. Check the exit code, and check your checker before you trust it.',
            'Cả hai dòng đều đã đo. Bảng mã <code>%G?</code>: <code>G</code> chữ ký tốt từ một người ký được cho phép, <code>U</code> chữ ký tốt nhưng khoá chưa được tin cậy, <code>B</code>/<code>X</code>/<code>Y</code> chữ ký sai, chữ ký hết hạn, khoá hết hạn, và <code>N</code> hoàn toàn không có chữ ký — chuyện bình thường với đại đa số commit ở đại đa số kho mã. Đó không phải lỗi, đó là sự vắng mặt của bằng chứng. Và bài học chung còn lớn hơn chuyện ký: im lặng không phải là thành công. Hãy xét mã thoát, và hãy kiểm bộ kiểm trước khi tin nó.',
          ),
        }),

        mcq({
          prompt: B(
            'You can sign both commits and tags. Why does the course say signing a TAG is the more valuable of the two?',
            'Bạn có thể ký cả commit lẫn tag. Vì sao bài học nói ký TAG là cái có giá trị hơn trong hai thứ?',
          ),
          options: [
            B('Commit signatures break on any rebase, whereas a signed tag is designed to preserve its cryptographic signature across every history rewrite', 'Chữ ký commit bị phá mỗi lần rebase, còn chữ ký của tag được thiết kế để giữ nguyên hiệu lực mật mã qua mọi lần viết lại lịch sử'),
            B('GitHub displays the Verified badge exclusively on signed release tags; commit signatures are checked locally and never shown in the web UI', 'GitHub chỉ hiển thị huy hiệu Verified trên các tag phát hành có ký; chữ ký commit chỉ kiểm tra cục bộ và không bao giờ hiện trên giao diện web'),
            B('Pipelines deploy and users download release tags — proving <code>v1.5.0</code> is genuinely yours matters more than signing one of 500 commits', 'Pipeline triển khai và người dùng tải theo tag — chứng minh bản <code>v1.5.0</code> đúng do bạn cắt ra đáng giá hơn ký một trong 500 commit'),
            B('Signing every commit doubles the object database size on disk, whereas a repo has only a handful of tags', 'Ký mọi commit làm kho đối tượng phình gấp đôi trên đĩa, trong khi cả kho chỉ có vài chục tag'),
          ],
          correct: 2,
          explanation: EX(
            'Signatures answer "who produced this?", and the artefact where that question has real money attached is the release. <code>git tag -s v1.5.0</code> plus <code>git verify-tag v1.5.0</code> is the whole workflow. Two things signing does not fix: a stolen key signs perfectly well, and any rewrite destroys a signature — including GitHub\'s own squash-merge, which re-signs the resulting commit with GITHUB\'S key, so the badge stays but your authorship signature does not survive. And be careful turning on "require signed commits" for a whole branch: outside contributors without a signing key simply cannot contribute, and GitHub\'s rejection does not explain why.',
            'Chữ ký trả lời câu "ai đã tạo ra thứ này?", và cái sản phẩm mà câu hỏi đó gắn với tiền thật chính là bản phát hành. <code>git tag -s v1.5.0</code> cộng <code>git verify-tag v1.5.0</code> là toàn bộ quy trình. Hai thứ việc ký không giải quyết được: một khoá bị đánh cắp vẫn ký ngon lành, và mọi lần viết lại đều phá chữ ký — kể cả chính nút squash-merge của GitHub, thứ ký lại commit kết quả bằng khoá CỦA GITHUB, nên huy hiệu vẫn còn mà chữ ký tác giả của bạn thì không sống sót. Và hãy cẩn thận khi bật "bắt buộc commit có chữ ký" cho cả một nhánh: người đóng góp bên ngoài không có khoá ký thì đơn giản là không đóng góp được, và lời từ chối của GitHub không giải thích nguyên nhân.',
          ),
        }),

        mcq({
          prompt: B(
            'You added your SSH public key to GitHub and turned on <code>commit.gpgsign</code> with <code>gpg.format ssh</code>. Locally <code>git log --show-signature</code> reports a good signature, but GitHub shows <b>Unverified</b>. What is the most likely cause?',
            'Bạn đã thêm khoá SSH công khai lên GitHub và bật <code>commit.gpgsign</code> với <code>gpg.format ssh</code>. Ở máy, <code>git log --show-signature</code> báo chữ ký tốt, nhưng GitHub hiện <b>Unverified</b>. Nguyên nhân khả dĩ nhất?',
          ),
          options: [
            B('You must register the same public key a second time on GitHub as a <b>Signing Key</b>, because Authentication and Signing keys are separate', 'Bạn phải đăng ký đúng khoá công khai đó lần thứ hai trên GitHub ở mục <b>Signing Key</b>, vì vai trò Authentication và Signing là tách biệt'),
            B('SSH commit signing only works locally; GitHub exclusively verifies GPG signatures on the web, so you must generate a GPG key and re-sign', 'Ký commit bằng SSH chỉ có tác dụng ở máy; GitHub chỉ xác minh chữ ký GPG trên web, nên bạn phải tạo một khoá GPG mới rồi ký lại'),
            B('The author email does not affect verification; GitHub simply holds back the Verified badge until the commit is merged into the default branch', 'Email tác giả không ảnh hưởng tới việc xác minh; GitHub chỉ hiển thị huy hiệu Verified sau khi commit được hợp nhất vào nhánh mặc định'),
            B('Your repository is missing a committed <code>allowedSignersFile</code>, which is the file GitHub reads to decide which SSH keys it should trust', 'Kho của bạn thiếu file <code>allowedSignersFile</code> đã commit, vì GitHub đọc file đó trong kho để quyết định tin cậy những khoá SSH nào'),
          ],
          correct: 0,
          explanation: EX(
            'The badge wording is the clue: <b>Unverified</b> means "there IS a signature and I cannot match the key", whereas an unsigned commit shows no badge at all. GitHub keeps the two key roles apart, so the same <code>id_ed25519.pub</code> has to be added twice. <code>allowedSignersFile</code> is a separate, LOCAL mechanism — it is what makes <code>%G?</code> report <code>G</code> instead of <code>U</code> on your own machine, and GitHub never reads it. Also note what a Verified badge actually proves: that the content was produced by the holder of a key registered to an account with a verified email matching the author. It is a signal about identity, not about quality — not that the code is good, and not that anyone reviewed it.',
            'Chữ trên huy hiệu chính là manh mối: <b>Unverified</b> nghĩa là "CÓ chữ ký mà tôi không khớp được cái khoá", trong khi một commit chưa ký thì không hiện huy hiệu nào. GitHub giữ hai vai trò của khoá tách biệt nhau, nên đúng cái <code>id_ed25519.pub</code> đó phải được thêm hai lần. <code>allowedSignersFile</code> là một cơ chế riêng và CỤC BỘ — nó là thứ làm <code>%G?</code> báo <code>G</code> thay vì <code>U</code> trên máy bạn, và GitHub không bao giờ đọc tới nó. Cũng nên nhớ huy hiệu Verified thật sự chứng minh điều gì: rằng nội dung commit do người giữ một khoá được đăng ký với tài khoản có email đã xác minh khớp tác giả tạo ra. Đó là tín hiệu về danh tính, không phải về chất lượng — không nói mã tốt, cũng không nói đã có ai review.',
          ),
        }),

        // ── Chương 13 — Cứu hộ ──────────────────────────────────────────
        mcq({
          prompt: B(
            'A merge finished and the result is wrong. You are no longer mid-merge, so <code>git merge --abort</code> does nothing. What is the fastest correct move?',
            'Một lần merge đã xong và kết quả thì sai. Bạn không còn đang giữa chừng nên <code>git merge --abort</code> không làm gì. Nước đi đúng và nhanh nhất là gì?',
          ),
          options: [
            B('<code>git revert -m 1 &lt;merge&gt;</code>, because once a merge commit is recorded it can never be undone except by adding an inverse commit', '<code>git revert -m 1 &lt;merge&gt;</code>, vì một khi merge đã hoàn tất thì dù chưa push cũng chỉ hoàn tác được bằng cách tạo commit nghịch đảo'),
            B('Delete the local repository and clone again, because a merge modifies the index and object database together so local state can no longer be trusted', 'Xoá hẳn kho cục bộ rồi clone lại, vì một lần merge ghi đồng thời vào index và kho đối tượng nên mọi trạng thái ở máy đều không còn đáng tin'),
            B('<code>git reset --hard HEAD~1</code>, which is always safe even for fast-forward merges because a merge never introduces its own tree snapshot', '<code>git reset --hard HEAD~1</code>, lúc nào cũng an toàn kể cả với fast-forward merge vì thao tác merge không bao giờ tạo snapshot cây riêng'),
            B('<code>git reset --hard ORIG_HEAD</code> to jump back to your pre-merge commit (or locate that entry in <code>git reflog</code> if overwritten)', '<code>git reset --hard ORIG_HEAD</code> để quay về đúng chỗ trước khi merge (hoặc tìm lại dòng đó trong <code>git reflog</code> nếu bị ghi đè)'),
          ],
          correct: 3,
          explanation: EX(
            '<code>ORIG_HEAD</code> is a plain file under <code>.git/</code> holding the commit HEAD pointed at before the last operation that moved it a long way — merge, rebase, reset, pull. It is the one-command undo for "that merge went wrong", and it works after the operation has finished, which <code>--abort</code> does not. Two caveats: it holds only the MOST RECENT such position, so a second dangerous command overwrites it (the reflog still has both), and it is the right answer only on a branch you have not shared — on a shared branch the correct undo of a merge is <code>git revert -m 1</code>, with the long tail that requires reverting the revert before you merge again.',
            '<code>ORIG_HEAD</code> là một file thường dưới <code>.git/</code> giữ commit mà HEAD trỏ vào trước thao tác gần nhất dời nó đi xa — merge, rebase, reset, pull. Nó là nút hoàn tác một-lệnh cho tình huống "lần merge đó hỏng rồi", và nó chạy được sau khi thao tác đã kết thúc, điều mà <code>--abort</code> không làm được. Hai lưu ý: nó chỉ giữ vị trí GẦN NHẤT loại đó, nên một lệnh nguy hiểm thứ hai sẽ ghi đè (reflog thì vẫn còn cả hai), và nó chỉ là câu trả lời đúng trên nhánh bạn chưa chia sẻ — trên nhánh dùng chung thì cách hoàn tác đúng của một merge là <code>git revert -m 1</code>, kèm cái đuôi dài buộc bạn phải revert chính cái revert trước khi merge lại.',
          ),
        }),

        mcq({
          prompt: B(
            'You made one commit on <code>main</code> that belonged on a feature branch. Nothing has been pushed. Which sequence fixes it?',
            'Bạn đã tạo một commit trên <code>main</code> mà lẽ ra phải nằm trên một nhánh tính năng. Chưa push gì cả. Chuỗi lệnh nào sửa được?',
          ),
          options: [
            B('Run <code>git revert HEAD</code> on <code>main</code> and then re-apply the patch by hand on the feature branch — the only way that avoids rewriting history', 'Chạy <code>git revert HEAD</code> trên <code>main</code> rồi tự tay chép lại thay đổi sang nhánh tính năng — cách duy nhất để không viết lại lịch sử'),
            B('<code>git switch -c feature/right-branch</code> to capture the commit at HEAD, then <code>git switch main</code> and <code>git reset --hard HEAD~1</code>', '<code>git switch -c feature/right-branch</code> để giữ commit tại HEAD, rồi <code>git switch main</code> và <code>git reset --hard HEAD~1</code>'),
            B('Run <code>git stash</code>, switch to the feature branch, and run <code>git stash pop</code> — a local unpushed commit behaves like a named stash entry', 'Chạy <code>git stash</code>, chuyển sang nhánh tính năng rồi <code>git stash pop</code> — một commit chưa push hoạt động như một bản stash có tên'),
            B('Run <code>git branch -m feature/right-branch</code>, which moves your commit onto the new branch while leaving <code>main</code> untouched at its old commit', 'Chạy <code>git branch -m feature/right-branch</code>, lệnh này đưa commit sang nhánh mới trong khi vẫn giữ nguyên <code>main</code> ở commit trước đó'),
          ],
          correct: 1,
          explanation: EX(
            'A branch is a pointer, so creating one where you already are costs nothing and captures the commit automatically. Then main goes back one step. For several commits, or if you already switched away, <code>git cherry-pick</code> them onto the right branch and reset main by that many. Note why option D is wrong in a specific way: renaming the current branch takes MAIN with it — you would end up with no <code>main</code> at all and a feature branch holding everything.',
            'Một nhánh là một con trỏ, nên tạo nó ngay tại chỗ bạn đang đứng chẳng tốn gì mà lại bắt được cái commit đó luôn. Rồi main lùi lại một bước. Với nhiều commit, hoặc khi bạn đã chuyển đi rồi, thì <code>git cherry-pick</code> chúng sang đúng nhánh và reset main lùi đúng bấy nhiêu bậc. Để ý phương án D sai theo một kiểu rất cụ thể: đổi tên nhánh hiện tại là mang luôn cả MAIN đi — bạn sẽ chẳng còn cái <code>main</code> nào và một nhánh tính năng ôm hết mọi thứ.',
          ),
        }),

        mcq({
          prompt: B(
            'A merge stops with this. What does the course say it usually means, and what should you NOT do?' + code(
              'fatal: refusing to merge unrelated histories',
            ),
            'Một lần merge dừng lại với thông báo này. Bài học nói nó thường có nghĩa gì, và bạn KHÔNG nên làm gì?' + code(
              'fatal: refusing to merge unrelated histories',
            ),
          ),
          options: [
            B('The two branches have diverged too many commits apart for a three-way merge; use <code>git rebase</code> instead, because <code>--allow-unrelated-histories</code> creates duplicate commits', 'Hai nhánh đã phân ly quá nhiều commit nên không merge ba chiều được; hãy dùng <code>git rebase</code>, vì <code>--allow-unrelated-histories</code> sẽ tạo ra commit trùng lặp'),
            B('One side is a shallow clone missing the merge base; run <code>git fetch --unshallow</code> first, because <code>--allow-unrelated-histories</code> merges only locally cached commits', 'Một bên là bản clone nông nên thiếu merge base; hãy chạy <code>git fetch --unshallow</code> trước, vì <code>--allow-unrelated-histories</code> chỉ gộp các commit có sẵn ở máy'),
            B('Different root commits (e.g., local <code>git init</code> linked to a remote with its own initial commit); inspect roots instead of forcing <code>--allow-unrelated-histories</code>', 'Hai bên khác commit gốc (ví dụ <code>git init</code> ở máy rồi nối remote đã có sẵn commit như README); hãy kiểm gốc thay vì ép <code>--allow-unrelated-histories</code>'),
            B('The remote rejected the merge under a branch protection rule requiring linear history; ask an admin to allow merge commits', 'Remote từ chối lần merge vì luật bảo vệ nhánh đòi lịch sử tuyến tính; hãy nhờ quản trị viên cho phép merge commit'),
          ],
          correct: 2,
          explanation: EX(
            'Git is telling you something true and useful: these two histories have nothing in common, not even a first commit, so there is no merge base and a three-way merge is impossible. A common way this happens is running <code>git init</code> and committing locally, then connecting to a remote that already has its own initial commit (such as a README or license). Ninety percent of the time it is a setup mistake, and forcing <code>--allow-unrelated-histories</code> glues two unrelated trees together permanently. Compare the roots first (for example with <code>git log --oneline | tail -3</code> on both sides). The pattern generalizes to the whole recovery chapter: name the situation before you run anything, because stacking guesses on top of a bad state is what turns a small problem into an unreadable one.',
            'Git đang nói cho bạn một điều đúng và có ích: hai lịch sử này không có gì chung, đến cả commit đầu tiên cũng không, nên không có merge base và hợp nhất ba chiều là bất khả. Nguyên nhân rất hay gặp là bạn chạy <code>git init</code> và commit ở máy, rồi nối với một remote vốn đã có commit khởi tạo riêng (như README hay license). Chín mươi phần trăm trường hợp đó là một sai lầm ở khâu dựng kho, và ép <code>--allow-unrelated-histories</code> là dán vĩnh viễn hai cái cây chẳng liên quan vào nhau. Hãy so gốc trước (chẳng hạn bằng <code>git log --oneline | tail -3</code> ở cả hai phía). Khuôn mẫu này áp cho cả chương cứu hộ: gọi tên tình huống trước khi chạy bất cứ thứ gì, vì chồng những phỏng đoán lên trên một trạng thái tồi chính là cách biến một vấn đề nhỏ thành một vấn đề không đọc nổi.',
          ),
        }),

        mcq({
          prompt: B(
            'A colleague force-pushed over your three commits and your local clone no longer has them either. What does the course suggest before giving up?' + code(
              'gh api repos/OWNER/REPO/events \\\n' +
              '  --jq \'.[] | select(.type=="PushEvent") | {before: .payload.before, ref: .payload.ref}\'',
            ),
            'Một đồng nghiệp force-push đè lên ba commit của bạn và bản clone ở máy bạn cũng không còn giữ chúng. Bài học gợi ý làm gì trước khi bỏ cuộc?' + code(
              'gh api repos/OWNER/REPO/events \\\n' +
              '  --jq \'.[] | select(.type=="PushEvent") | {before: .payload.before, ref: .payload.ref}\'',
            ),
          ),
          options: [
            B('A PushEvent\'s <code>before</code> field holds the pre-force-push SHA, which you can still <code>git fetch origin &lt;sha&gt;</code> while it stays in the events window', 'Trường <code>before</code> của PushEvent giữ mã băm trước khi force-push, nên bạn vẫn <code>git fetch origin &lt;sha&gt;</code> về được khi sự kiện còn trong cửa sổ lưu'),
            B('GitHub maintains a server-side reflog that you can inspect with <code>git reflog origin/main</code> after fetching, listing every commit the branch ever held', 'GitHub duy trì một reflog phía máy chủ mà bạn đọc được bằng <code>git reflog origin/main</code> sau khi fetch, liệt kê mọi commit nhánh đó từng trỏ tới'),
            B('Contact GitHub Support to restore the branch; the events API is only a notification stream with no commit hashes', 'Liên hệ GitHub Support để khôi phục nhánh bị đè, vì API sự kiện của kho chỉ là luồng thông báo hoạt động và không hề chứa mã băm commit'),
            B('Nothing can recover them once your local clone loses them, because a force-push immediately deletes unreferenced commit objects on GitHub\'s servers', 'Không gì cứu được một khi bản clone ở máy đã mất, vì lệnh force-push lập tức xoá sạch các đối tượng commit không còn được trỏ tới trên máy chủ'),
          ],
          correct: 0,
          explanation: EX(
            'The overwritten commits are not deleted straight away; they simply stop being reachable, and nobody can find them without knowing a hash. The events feed is where that hash still exists for a while. Try the reflog first — if your clone still has the commits, <code>git switch -c rescue &lt;hash&gt;</code>, rebase onto the new upstream and push to a new branch name. And the reason this is a story at all is that <code>--force-with-lease</code> was skipped or defeated; the refusal it would have given you IS the information.',
            'Các commit bị đè lên không bị xoá ngay; chúng chỉ thôi với tới được, và không ai tìm ra chúng nếu không biết mã băm. Luồng sự kiện là nơi cái mã băm đó còn tồn tại một thời gian. Hãy thử reflog trước — nếu bản clone của bạn vẫn còn các commit thì <code>git switch -c rescue &lt;mã băm&gt;</code>, rebase lên lịch sử mới rồi push sang một tên nhánh khác. Và lý do chuyện này thành ra một câu chuyện là vì <code>--force-with-lease</code> đã bị bỏ qua hoặc bị vô hiệu; lời từ chối mà nó lẽ ra đưa cho bạn CHÍNH LÀ thông tin.',
          ),
        }),

        mcq({
          prompt: B(
            'A repository "looks broken" and you are about to delete it. Which four commands does the course tell you to run first, and what chain are they walking?' + code(
              'git fsck --full\n' +
              'cat .git/HEAD\n' +
              'git rev-parse main\n' +
              'git cat-file -t $(git rev-parse HEAD)',
            ),
            'Một kho "trông như bị hỏng" và bạn sắp xoá nó đi. Bài học bảo chạy bốn lệnh nào trước, và chúng đang đi theo sợi dây nào?' + code(
              'git fsck --full\n' +
              'cat .git/HEAD\n' +
              'git rev-parse main\n' +
              'git cat-file -t $(git rev-parse HEAD)',
            ),
          ),
          options: [
            B('They rebuild the index, refs, packfiles, and reflog in sequence, which is Git\'s built-in four-step automated repair procedure', 'Chúng dựng lại index, các ref, packfile và reflog theo đúng trình tự — quy trình tự sửa bốn bước được ghi trong tài liệu Git'),
            B('They diff your local object store against the remote and list missing hashes so a targeted <code>git fetch</code> can download replacements', 'Chúng so kho đối tượng ở máy với remote và liệt kê mã băm bị thiếu để một lệnh <code>git fetch</code> có chủ đích tải bù chúng về'),
            B('They check disk space, file permissions, Git version, and local config — the four environment issues that make a repo unreadable', 'Chúng kiểm dung lượng đĩa, quyền truy cập file, phiên bản Git và cấu hình — bốn lỗi môi trường khiến kho không đọc được'),
            B('They walk the <b>HEAD → ref → hash → object</b> chain one link at a time to pinpoint which link broke instead of guessing blindly', 'Chúng lần theo chuỗi <b>HEAD → ref → mã băm → đối tượng</b> từng mắt một để biết chính xác mắt nào đứt thay vì đoán mò'),
          ],
          correct: 3,
          explanation: EX(
            'Almost everything that "looks broken" is one link in that chain: HEAD naming a ref that does not exist, a ref that does not resolve, or a hash with no object behind it. Checking them in order turns a vague panic into a specific fact, and the last resort is a fresh clone plus <code>git fsck --lost-found</code> against the old <code>.git</code>. Before any of it, run the two commands that are always safe: <code>git status</code> to see what is uncommitted, and <code>git reflog -15</code> to see where HEAD has been. Protect the working tree with <code>git stash -u</code> first — one second, and the destructive command becomes reversible, because the only work Git genuinely cannot recover is work that was never committed.',
            'Gần như mọi thứ "trông như hỏng" đều là một mắt trong sợi dây đó: HEAD gọi tên một ref không tồn tại, một ref không phân giải được, hoặc một mã băm không có đối tượng nào phía sau. Kiểm theo đúng thứ tự là biến một cơn hoảng mơ hồ thành một sự thật cụ thể, và phương án cuối cùng là clone mới cộng <code>git fsck --lost-found</code> chạy trên thư mục <code>.git</code> cũ. Trước tất cả những thứ đó là hai lệnh lúc nào cũng an toàn và đáng chạy: <code>git status</code> xem có gì chưa commit, và <code>git reflog -15</code> xem HEAD đã đi qua những đâu. Hãy bảo vệ cây làm việc bằng <code>git stash -u</code> trước — một giây, và cái lệnh phá huỷ trở thành đảo ngược được, vì thứ duy nhất Git thật sự không cứu được là phần việc chưa bao giờ được commit.',
          ),
        }),

        mcq({
          prompt: B(
            'The panic checklist has five steps. What is step one, and why is it first?',
            'Danh sách kiểm lúc hoảng có năm bước. Bước một là gì, và vì sao nó đứng đầu?',
          ),
          options: [
            B('Push every local branch to a backup remote first, so that whatever happens next is safely stored in two places before you run any fix', 'Push mọi nhánh ở máy lên một remote sao lưu trước, để dù bước tiếp theo có hỏng thì dữ liệu vẫn nằm an toàn ở hai nơi'),
            B('Stop typing — every panicked fix muddies the state and adds reflog noise, and pausing for one minute rarely makes anything worse', 'Ngừng gõ — mỗi lệnh sửa vội làm trạng thái càng khó đọc và thêm nhiễu vào reflog, còn dừng lại một phút hiếm khi làm tình hình tệ hơn'),
            B('Run <code>git gc --prune=now</code> immediately to purge any corrupted loose objects before they spread through the repository\'s packfiles', 'Chạy ngay <code>git gc --prune=now</code> để dọn các đối tượng rời bị hỏng trước khi chúng lan rộng sang các packfile của kho'),
            B('Delete your local clone right away and re-clone from the remote, since the remote is the source of truth and re-cloning beats diagnosing', 'Xoá ngay bản clone ở máy rồi clone lại từ remote, vì remote là nguồn sự thật và clone lại lúc nào cũng nhanh hơn chẩn đoán'),
          ],
          correct: 1,
          explanation: EX(
            'The five steps are: stop typing · protect the working tree (<code>git stash -u</code>, or copy the directory) · look (<code>git status</code>, <code>git reflog -15</code>, <code>git log --oneline --graph --all -20</code>) · NAME the situation, matching it to one of the ten recipes, before running anything · then fix, and verify by looking again. Step one exists because the classic way a small problem becomes an unrecoverable one is a reset, then a merge, then a rebase, each based on a guess. Option C is actively dangerous: <code>--prune=now</code> removes the safety net you are about to need.',
            'Năm bước là: ngừng gõ · bảo vệ cây làm việc (<code>git stash -u</code>, hoặc chép cả thư mục ra) · nhìn (<code>git status</code>, <code>git reflog -15</code>, <code>git log --oneline --graph --all -20</code>) · GỌI TÊN tình huống, khớp nó với một trong mười công thức, TRƯỚC khi chạy bất cứ thứ gì · rồi sửa, và kiểm chứng bằng cách nhìn lại. Bước một tồn tại vì cách kinh điển để một vấn đề nhỏ hoá thành không cứu nổi là reset, rồi merge, rồi rebase, mỗi cái dựa trên một phỏng đoán. Phương án C thì nguy hiểm thật sự: <code>--prune=now</code> gỡ đúng cái lưới an toàn mà bạn sắp cần tới.',
          ),
        }),

        mcq({
          prompt: B(
            'Two AI agent sessions are working in the same repository at the same time. Which pair of rules does the course give?',
            'Hai phiên agent AI đang làm việc trong cùng một kho, cùng lúc. Bài học đưa ra cặp luật nào?',
          ),
          options: [
            B('Let both agents commit freely inside the same working directory while forbidding pushes, then have a human review the combined tree at day\'s end', 'Cho cả hai agent commit thoải mái trong cùng thư mục làm việc nhưng cấm push, rồi cuối ngày một người review toàn bộ cây làm việc gộp lại'),
            B('Give each agent an independent clone of the repository, and combine their branches afterward with <code>git merge --allow-unrelated-histories</code>', 'Cho mỗi agent một bản clone độc lập của kho mã, rồi sau đó hợp nhất các nhánh của chúng bằng lệnh <code>git merge --allow-unrelated-histories</code>'),
            B('Stage explicit paths instead of <code>git add -A</code> (so you don\'t grab half-written files), and give each agent its own worktree for separate HEAD and index', 'Staging đúng đường dẫn thay vì <code>git add -A</code> (tránh vơ file đang viết dở), và cho mỗi agent một worktree riêng để tách HEAD và index'),
            B('Run both agents on the same branch with <code>core.fileMode false</code> enabled, which locks each session\'s staged entries against being overwritten', 'Chạy cả hai agent trên cùng một nhánh và bật <code>core.fileMode false</code>, cài đặt này khoá vùng staging của mỗi phiên không bị ghi đè'),
          ],
          correct: 2,
          explanation: EX(
            'Both rules exist because of measured incidents in this very repository (and separate worktrees still share the object database, so they cost one checkout rather than a full clone). The third rule in the set is "one build or dev server at a time" — two processes writing into one build cache corrupt it in a way that looks exactly like a code bug for an hour. And the fourth: never deploy without asking, because a deploy script that rsyncs the working tree will ship another session\'s half-written file to production; <code>deploy.sh</code> did exactly that three times. Review an agent\'s diff the way you would review a colleague\'s — read it, do not skim. An agent produces plausible-sounding code quickly, which means a wrong assumption arrives as forty confident lines instead of as a question.',
            'Cả hai luật đều tồn tại vì những sự cố đã đo được trong chính kho này (và các worktree riêng vẫn dùng chung kho đối tượng nên chỉ tốn một lần checkout thay vì clone mới). Luật thứ ba trong bộ là "mỗi lúc chỉ MỘT bản dựng hoặc dev server" — hai tiến trình cùng ghi vào một cache build làm hỏng nó theo kiểu trông y hệt một lỗi mã suốt cả một giờ đồng hồ. Và luật thứ tư: đừng bao giờ deploy khi chưa hỏi, vì một script deploy rsync cả cây làm việc sẽ đẩy file viết dở của phiên khác lên production; <code>deploy.sh</code> đã làm đúng chuyện đó ba lần. Hãy review diff của agent như review của đồng nghiệp — đọc, đừng lướt. Một agent viết ra mã nghe hợp lý rất nhanh, nghĩa là một giả định sai tới tay bạn dưới dạng bốn mươi dòng đầy tự tin thay vì dưới dạng một câu hỏi.',
          ),
        }),

        // ── 2 câu lập trình ─────────────────────────────────────────────
        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q31 — Resolve conflict blocks by rule (chapters 3 and 13).</b> During a recovery you have dozens of files left in a conflicted state and a policy for how each one should be settled. Write the resolver.</p>' +
            '<p>Implement <code>resolve(text, strategy)</code>. A conflict block is git\'s default (non-diff3) shape: a line starting with ' + code('<<<<<<<') + ' opens it, a line that is exactly ' + code('=======') + ' separates the two sides, and a line starting with ' + code('>>>>>>>') + ' closes it. Everything outside a block is copied through unchanged.</p>' +
            '<p><code>strategy</code> is <code>&quot;ours&quot;</code> (keep the lines above the separator), <code>&quot;theirs&quot;</code> (keep the lines below it) or <code>&quot;union&quot;</code> (keep both, ours first). A side may be empty, and a file may contain several blocks.</p>' +
            '<p>On success return <code>{ text, conflicts }</code> — the resolved text and how many blocks were settled. On malformed input return <code>{ error }</code> instead, using these exact messages (line numbers are 1-based):</p>' +
            '<ul>' +
            '<li>a block that is never closed → <code>unterminated conflict opened on line N</code> (N is the line of its opening marker)</li>' +
            '<li>a separator outside any block → <code>separator outside a conflict on line N</code></li>' +
            '<li>a closing marker outside any block → <code>unexpected end marker on line N</code></li>' +
            '<li>an opening marker inside a block → <code>nested conflict on line N</code></li>' +
            '</ul>' +
            '<p>Do not use any library. Keep the given data and the printing loop exactly as they are.</p>',

            '<p><b>Câu 31 — Giải các khối xung đột theo luật (chương 3 và 13).</b> Trong một đợt cứu hộ, bạn có hàng chục file còn nằm ở trạng thái xung đột và một chính sách cho biết mỗi file nên giải theo hướng nào. Hãy viết bộ giải đó.</p>' +
            '<p>Cài đặt <code>resolve(text, strategy)</code>. Khối xung đột có hình dạng mặc định của git (không phải diff3): một dòng bắt đầu bằng ' + code('<<<<<<<') + ' mở khối, một dòng đúng bằng ' + code('=======') + ' ngăn hai phía, và một dòng bắt đầu bằng ' + code('>>>>>>>') + ' đóng khối. Mọi thứ ngoài khối được chép qua nguyên vẹn.</p>' +
            '<p><code>strategy</code> là <code>&quot;ours&quot;</code> (giữ các dòng phía trên vạch ngăn), <code>&quot;theirs&quot;</code> (giữ các dòng phía dưới) hoặc <code>&quot;union&quot;</code> (giữ cả hai, phía ta trước). Một phía có thể rỗng, và một file có thể có nhiều khối.</p>' +
            '<p>Thành công thì trả <code>{ text, conflicts }</code> — văn bản đã giải và số khối đã xử lý. Đầu vào hỏng thì trả <code>{ error }</code>, dùng đúng các thông báo sau (số dòng đếm từ 1):</p>' +
            '<ul>' +
            '<li>một khối không bao giờ được đóng → <code>unterminated conflict opened on line N</code> (N là dòng chứa ký hiệu mở của nó)</li>' +
            '<li>một vạch ngăn nằm ngoài mọi khối → <code>separator outside a conflict on line N</code></li>' +
            '<li>một ký hiệu đóng nằm ngoài mọi khối → <code>unexpected end marker on line N</code></li>' +
            '<li>một ký hiệu mở nằm bên trong một khối → <code>nested conflict on line N</code></li>' +
            '</ul>' +
            '<p>Không dùng thư viện nào. Giữ nguyên phần dữ liệu cho sẵn và vòng lặp in kết quả.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            "const L = (...lines) => lines.join('\\n') + '\\n';\n\n" +
            'const FILES = {\n' +
            "  'clean.txt': L('port = 8080', 'debug = false'),\n\n" +
            "  'one.txt': L(\n" +
            "    'host = api.local',\n" +
            "    '<<<<<<< HEAD',\n" +
            "    'timeout = 90',\n" +
            "    '=======',\n" +
            "    'timeout = 60',\n" +
            "    '>>>>>>> feature/timeout',\n" +
            "    'retries = 3',\n" +
            '  ),\n\n' +
            "  'two.txt': L(\n" +
            "    '<<<<<<< HEAD',\n" +
            "    'name = an',\n" +
            "    '=======',\n" +
            "    'name = binh',\n" +
            "    '>>>>>>> feature/rename',\n" +
            "    'shared = yes',\n" +
            "    '<<<<<<< HEAD',\n" +
            "    '=======',\n" +
            "    'extra = added-by-them',\n" +
            "    '>>>>>>> feature/rename',\n" +
            '  ),\n\n' +
            "  'broken.txt': L(\n" +
            "    '<<<<<<< HEAD',\n" +
            "    'a = 1',\n" +
            "    '=======',\n" +
            "    'a = 2',\n" +
            '  ),\n\n' +
            "  'stray.txt': L('x = 1', '=======', 'x = 2'),\n" +
            '};\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function resolve(text, strategy) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const show = (s) => JSON.stringify(s);\n' +
            'for (const name of Object.keys(FILES)) {\n' +
            "  for (const strategy of ['ours', 'theirs', 'union']) {\n" +
            '    const out = resolve(FILES[name], strategy);\n' +
            "    console.log(name + ' + ' + strategy + ' -> ' + (out.error\n" +
            "      ? 'ERROR ' + out.error\n" +
            "      : 'conflicts=' + out.conflicts + ' ' + show(out.text)));\n" +
            '  }\n' +
            '}\n',
          expectedOutput:
            'clean.txt + ours -> conflicts=0 "port = 8080\\ndebug = false\\n"\n' +
            'clean.txt + theirs -> conflicts=0 "port = 8080\\ndebug = false\\n"\n' +
            'clean.txt + union -> conflicts=0 "port = 8080\\ndebug = false\\n"\n' +
            'one.txt + ours -> conflicts=1 "host = api.local\\ntimeout = 90\\nretries = 3\\n"\n' +
            'one.txt + theirs -> conflicts=1 "host = api.local\\ntimeout = 60\\nretries = 3\\n"\n' +
            'one.txt + union -> conflicts=1 "host = api.local\\ntimeout = 90\\ntimeout = 60\\nretries = 3\\n"\n' +
            'two.txt + ours -> conflicts=2 "name = an\\nshared = yes\\n"\n' +
            'two.txt + theirs -> conflicts=2 "name = binh\\nshared = yes\\nextra = added-by-them\\n"\n' +
            'two.txt + union -> conflicts=2 "name = an\\nname = binh\\nshared = yes\\nextra = added-by-them\\n"\n' +
            'broken.txt + ours -> ERROR unterminated conflict opened on line 1\n' +
            'broken.txt + theirs -> ERROR unterminated conflict opened on line 1\n' +
            'broken.txt + union -> ERROR unterminated conflict opened on line 1\n' +
            'stray.txt + ours -> ERROR separator outside a conflict on line 2\n' +
            'stray.txt + theirs -> ERROR separator outside a conflict on line 2\n' +
            'stray.txt + union -> ERROR separator outside a conflict on line 2',
          sampleSolution:
            'function resolve(text, strategy) {\n' +
            "  const lines = text.split('\\n');\n" +
            '  const out = [];\n' +
            '  let conflicts = 0;\n' +
            '  let i = 0;\n\n' +
            '  while (i < lines.length) {\n' +
            '    const line = lines[i];\n\n' +
            "    if (line.startsWith('>>>>>>>')) {\n" +
            "      return { error: 'unexpected end marker on line ' + (i + 1) };\n" +
            '    }\n' +
            "    if (line.trim() === '=======') {\n" +
            "      return { error: 'separator outside a conflict on line ' + (i + 1) };\n" +
            '    }\n' +
            "    if (!line.startsWith('<<<<<<<')) { out.push(line); i += 1; continue; }\n\n" +
            '    const startedAt = i + 1;\n' +
            '    const ours = [];\n' +
            '    const theirs = [];\n' +
            '    let side = ours;\n' +
            '    let closed = false;\n' +
            '    i += 1;\n\n' +
            '    while (i < lines.length) {\n' +
            '      const cur = lines[i];\n' +
            "      if (cur.startsWith('<<<<<<<')) {\n" +
            "        return { error: 'nested conflict on line ' + (i + 1) };\n" +
            '      }\n' +
            "      if (cur.trim() === '=======') { side = theirs; i += 1; continue; }\n" +
            "      if (cur.startsWith('>>>>>>>')) { closed = true; i += 1; break; }\n" +
            '      side.push(cur);\n' +
            '      i += 1;\n' +
            '    }\n\n' +
            "    if (!closed) return { error: 'unterminated conflict opened on line ' + startedAt };\n\n" +
            '    conflicts += 1;\n' +
            "    const keep = strategy === 'ours' ? ours\n" +
            "      : strategy === 'theirs' ? theirs\n" +
            '        : [...ours, ...theirs];\n' +
            '    out.push(...keep);\n' +
            '  }\n\n' +
            "  return { text: out.join('\\n'), conflicts };\n" +
            '}\n',
        }),

        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q32 — Hooks are a convenience, the server is the control (chapter 12).</b> Model the two gates a commit passes through and show why they are not the same thing.</p>' +
            '<p>Implement four functions:</p>' +
            '<ul>' +
            '<li><code>preCommit(policy, attempt)</code> — a LOCAL hook. Return an error string for the first offending file, or <code>null</code>. A file is a secret when its BASE NAME is in <code>policy.secretPaths</code> or ends with <code>policy.secretSuffix</code> → <code>pre-commit: secret file &lt;path&gt;</code>. A file over <code>policy.maxFileKb</code> → <code>pre-commit: &lt;path&gt; is &lt;kb&gt;kb</code>. Check the files in the order given, and check the secret rule before the size rule for each file.</li>' +
            '<li><code>commitMsg(policy, attempt)</code> — a LOCAL hook. The message must match <code>type(scope): subject</code>, where the scope is optional and lowercase alphanumeric with dashes. Not matching at all → <code>commit-msg: not a conventional commit</code>. A type outside <code>policy.types</code> → <code>commit-msg: unknown type &lt;type&gt;</code>. A whole message longer than <code>policy.maxSubject</code> → <code>commit-msg: subject is &lt;length&gt; chars</code>. Otherwise <code>null</code>.</li>' +
            '<li><code>preReceive(policy, attempt)</code> — the SERVER hook. It refuses a secret file with <code>pre-receive: secret file &lt;path&gt;</code>, and a force push to a branch in <code>policy.protectedBranches</code> with <code>pre-receive: force push to protected branch &lt;branch&gt;</code>. It does NOT care about message style, and it does NOT care about <code>--no-verify</code>.</li>' +
            '<li><code>gate(policy, attempt)</code> — put them together. <code>attempt.noVerify</code> skips BOTH local hooks. Local failure → <code>{ local: \'BLOCKED \' + reason, server: \'never reached\' }</code>. Otherwise <code>local</code> is <code>\'bypassed (--no-verify)\'</code> or <code>\'ok\'</code>, and <code>server</code> is <code>\'REJECTED \' + reason</code> or <code>\'accepted\'</code>. Run pre-commit before commit-msg.</li>' +
            '</ul>' +
            '<p>Keep the given data and the printing loop exactly as they are.</p>',

            '<p><b>Câu 32 — Hook là tiện lợi, máy chủ mới là kiểm soát (chương 12).</b> Hãy mô hình hoá hai cái cửa mà một commit đi qua và cho thấy vì sao chúng không phải một thứ.</p>' +
            '<p>Cài đặt bốn hàm:</p>' +
            '<ul>' +
            '<li><code>preCommit(policy, attempt)</code> — hook CỤC BỘ. Trả về chuỗi lỗi cho file phạm luật đầu tiên, hoặc <code>null</code>. Một file là bí mật khi TÊN CƠ SỞ của nó nằm trong <code>policy.secretPaths</code> hoặc kết thúc bằng <code>policy.secretSuffix</code> → <code>pre-commit: secret file &lt;đường dẫn&gt;</code>. File vượt <code>policy.maxFileKb</code> → <code>pre-commit: &lt;đường dẫn&gt; is &lt;kb&gt;kb</code>. Xét các file theo đúng thứ tự cho sẵn, và với mỗi file thì xét luật bí mật trước luật kích thước.</li>' +
            '<li><code>commitMsg(policy, attempt)</code> — hook CỤC BỘ. Lời nhắn phải khớp <code>type(scope): subject</code>, phần scope là tuỳ chọn và gồm chữ thường, số và dấu gạch ngang. Không khớp gì cả → <code>commit-msg: not a conventional commit</code>. Loại nằm ngoài <code>policy.types</code> → <code>commit-msg: unknown type &lt;loại&gt;</code>. Cả lời nhắn dài quá <code>policy.maxSubject</code> → <code>commit-msg: subject is &lt;độ dài&gt; chars</code>. Còn lại thì <code>null</code>.</li>' +
            '<li><code>preReceive(policy, attempt)</code> — hook trên MÁY CHỦ. Nó từ chối file bí mật với <code>pre-receive: secret file &lt;đường dẫn&gt;</code>, và từ chối force push vào nhánh nằm trong <code>policy.protectedBranches</code> với <code>pre-receive: force push to protected branch &lt;nhánh&gt;</code>. Nó KHÔNG quan tâm kiểu cách lời nhắn, và KHÔNG quan tâm <code>--no-verify</code>.</li>' +
            '<li><code>gate(policy, attempt)</code> — ghép lại. <code>attempt.noVerify</code> bỏ qua CẢ HAI hook cục bộ. Hỏng ở cục bộ → <code>{ local: \'BLOCKED \' + lý do, server: \'never reached\' }</code>. Còn lại thì <code>local</code> là <code>\'bypassed (--no-verify)\'</code> hoặc <code>\'ok\'</code>, và <code>server</code> là <code>\'REJECTED \' + lý do</code> hoặc <code>\'accepted\'</code>. Chạy pre-commit trước commit-msg.</li>' +
            '</ul>' +
            '<p>Giữ nguyên phần dữ liệu cho sẵn và vòng lặp in kết quả.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const POLICY = {\n' +
            '  // pre-commit ở máy: đường dẫn bị cấm và trần kích thước\n' +
            "  secretPaths: ['.env', '.env.local', 'id_rsa'],\n" +
            "  secretSuffix: '.pem',\n" +
            '  maxFileKb: 500,\n' +
            '  // commit-msg ở máy: Conventional Commits, cả lời nhắn tối đa 50 ký tự\n' +
            "  types: ['feat', 'fix', 'chore', 'docs', 'refactor', 'test'],\n" +
            '  maxSubject: 50,\n' +
            '  // pre-receive trên máy chủ\n' +
            "  protectedBranches: ['main', 'release'],\n" +
            '};\n\n' +
            'const ATTEMPTS = [\n' +
            "  { branch: 'feature/login', message: 'feat(auth): add refresh token rotation',\n" +
            "    files: [{ path: 'src/auth.ts', kb: 12 }], noVerify: false, force: false },\n\n" +
            "  { branch: 'feature/login', message: 'updated stuff',\n" +
            "    files: [{ path: 'src/auth.ts', kb: 12 }], noVerify: false, force: false },\n\n" +
            "  { branch: 'feature/login', message: 'updated stuff',\n" +
            "    files: [{ path: 'src/auth.ts', kb: 12 }], noVerify: true, force: false },\n\n" +
            "  { branch: 'feature/cfg', message: 'chore: add config',\n" +
            "    files: [{ path: 'src/a.ts', kb: 3 }, { path: '.env', kb: 1 }], noVerify: false, force: false },\n\n" +
            "  { branch: 'feature/cfg', message: 'chore: add config',\n" +
            "    files: [{ path: 'src/a.ts', kb: 3 }, { path: '.env', kb: 1 }], noVerify: true, force: false },\n\n" +
            "  { branch: 'feature/keys', message: 'chore: add deploy key',\n" +
            "    files: [{ path: 'ops/deploy.pem', kb: 2 }], noVerify: true, force: false },\n\n" +
            "  { branch: 'feature/assets', message: 'feat: add hero video',\n" +
            "    files: [{ path: 'public/hero.mp4', kb: 51200 }], noVerify: false, force: false },\n\n" +
            "  { branch: 'main', message: 'fix: hotfix the payment timeout',\n" +
            "    files: [{ path: 'src/pay.ts', kb: 4 }], noVerify: false, force: true },\n\n" +
            "  { branch: 'feature/long', message: 'refactor(api): extract the pagination helper out of the feed service',\n" +
            "    files: [{ path: 'src/feed.ts', kb: 9 }], noVerify: false, force: false },\n" +
            '];\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function preCommit(policy, attempt) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function commitMsg(policy, attempt) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function preReceive(policy, attempt) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function gate(policy, attempt) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'for (const [n, a] of ATTEMPTS.entries()) {\n' +
            '  const r = gate(POLICY, a);\n' +
            "  console.log('#' + (n + 1) + ' local=' + r.local + ' | server=' + r.server);\n" +
            '}\n',
          expectedOutput:
            '#1 local=ok | server=accepted\n' +
            '#2 local=BLOCKED commit-msg: not a conventional commit | server=never reached\n' +
            '#3 local=bypassed (--no-verify) | server=accepted\n' +
            '#4 local=BLOCKED pre-commit: secret file .env | server=never reached\n' +
            '#5 local=bypassed (--no-verify) | server=REJECTED pre-receive: secret file .env\n' +
            '#6 local=bypassed (--no-verify) | server=REJECTED pre-receive: secret file ops/deploy.pem\n' +
            '#7 local=BLOCKED pre-commit: public/hero.mp4 is 51200kb | server=never reached\n' +
            '#8 local=ok | server=REJECTED pre-receive: force push to protected branch main\n' +
            '#9 local=BLOCKED commit-msg: subject is 68 chars | server=never reached',
          sampleSolution:
            'function isSecret(policy, path) {\n' +
            "  const base = path.split('/').pop();\n" +
            '  return policy.secretPaths.includes(base) || base.endsWith(policy.secretSuffix);\n' +
            '}\n\n' +
            'function preCommit(policy, attempt) {\n' +
            '  for (const f of attempt.files) {\n' +
            "    if (isSecret(policy, f.path)) return 'pre-commit: secret file ' + f.path;\n" +
            "    if (f.kb > policy.maxFileKb) return 'pre-commit: ' + f.path + ' is ' + f.kb + 'kb';\n" +
            '  }\n' +
            '  return null;\n' +
            '}\n\n' +
            'function commitMsg(policy, attempt) {\n' +
            '  const m = /^([a-z]+)(?:\\(([a-z0-9-]+)\\))?: (.+)$/.exec(attempt.message);\n' +
            "  if (!m) return 'commit-msg: not a conventional commit';\n" +
            "  if (!policy.types.includes(m[1])) return 'commit-msg: unknown type ' + m[1];\n" +
            '  if (attempt.message.length > policy.maxSubject) {\n' +
            "    return 'commit-msg: subject is ' + attempt.message.length + ' chars';\n" +
            '  }\n' +
            '  return null;\n' +
            '}\n\n' +
            'function preReceive(policy, attempt) {\n' +
            '  // Máy chủ KHÔNG quan tâm --no-verify: nó chạy trên máy chủ.\n' +
            '  for (const f of attempt.files) {\n' +
            "    if (isSecret(policy, f.path)) return 'pre-receive: secret file ' + f.path;\n" +
            '  }\n' +
            '  if (attempt.force && policy.protectedBranches.includes(attempt.branch)) {\n' +
            "    return 'pre-receive: force push to protected branch ' + attempt.branch;\n" +
            '  }\n' +
            '  return null;\n' +
            '}\n\n' +
            'function gate(policy, attempt) {\n' +
            '  // --no-verify bỏ qua MỌI hook ở máy, và chỉ ở máy.\n' +
            '  const local = attempt.noVerify\n' +
            '    ? null\n' +
            '    : (preCommit(policy, attempt) ?? commitMsg(policy, attempt));\n\n' +
            "  if (local) return { local: 'BLOCKED ' + local, server: 'never reached' };\n\n" +
            '  const server = preReceive(policy, attempt);\n' +
            '  return {\n' +
            "    local: attempt.noVerify ? 'bypassed (--no-verify)' : 'ok',\n" +
            "    server: server ? 'REJECTED ' + server : 'accepted',\n" +
            '  };\n' +
            '}\n',
        }),
      ],
    },
  ],
};
