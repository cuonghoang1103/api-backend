/**
 * Danh mục mô phỏng của phòng lab lập trình (/dev-lab, 23/12/2026): JavaScript, SQL, Docker… Bài học nhúng bằng
 * <div class="dev-lab dev-lab-sim-<tên> dev-lab-p-<preset>"> (dựng bằng content/_labs.mjs — hai danh sách PHẢI khớp nhau;
 * labs/registry.test.ts kiểm). Lõi trạng thái ở engine/, mỗi lõi có test so với output thật (Node, PostgreSQL) hoặc số đo trong bài.
 */
import type { LabDef } from '../labs/registry';

export const DEV_LABS: Record<string, LabDef> = {
  js: {
    en: 'JavaScript, one line at a time', vi: 'JavaScript chạy từng dòng', chapterEn: 'JavaScript', chapterVi: 'JavaScript',
    descEn: 'The running line, the call stack and the console side by side; then setTimeout, promises and await move through the task and microtask queues. Predict the output first, then run it.',
    descVi: 'Dòng đang chạy, call stack và console nằm cạnh nhau; rồi setTimeout, promise và await đi qua hàng task và hàng microtask. Đoán trước dòng in ra rồi mới chạy.',
    presets: ['callstack', 'loop', 'chain', 'async'],
    load: () => import('./JsSim'),
  },
  react: {
    en: 'React: one click, one render', vi: 'React: một lần bấm, một lần render', chapterEn: 'React', chapterVi: 'React',
    descEn: 'Follow one click through the handler, the update queue, the next render, the commit and the paint. See why three setCount(count + 1) add only one.',
    descVi: 'Theo một lần bấm đi qua handler, hàng đợi cập nhật, lần render kế tiếp, commit rồi paint. Thấy vì sao ba lần setCount(count + 1) chỉ tăng một.',
    presets: ['snapshot', 'updater', 'mixed', 'timer'],
    load: () => import('./ReactSim'),
  },
  effect: {
    en: 'useEffect: when does it run?', vi: 'useEffect: chạy lúc nào?', chapterEn: 'React', chapterVi: 'React',
    descEn: 'A chat room opens, changes theme, switches room and closes. Compare [id], an empty array, no array, a missing cleanup and Strict Mode, and count the open connections.',
    descVi: 'Một phòng chat mở ra, đổi giao diện, đổi phòng rồi đóng. So [id], mảng rỗng, không có mảng, quên cleanup và Strict Mode, đếm xem còn mấy kết nối mở.',
    presets: ['deps', 'empty', 'none', 'leak', 'strict'],
    load: () => import('./EffectSim'),
  },
  redux: {
    en: 'Redux Toolkit: one full loop', vi: 'Redux Toolkit: đi một vòng', chapterEn: 'React', chapterVi: 'React',
    descEn: 'Follow an action from the click to the reducer, the store and back. See which component renders again, what a careless selector costs, and how a thunk loads data.',
    descVi: 'Theo một action từ lần bấm tới reducer, store rồi quay về. Thấy component nào render lại, một selector viết ẩu tốn gì, và thunk tải dữ liệu ra sao.',
    presets: ['loop', 'selector', 'thunk'],
    load: () => import('./ReduxSim'),
  },
  pyref: {
    en: 'Python: names point at objects', vi: 'Python: tên trỏ tới đối tượng', chapterEn: 'Python', chapterVi: 'Python',
    descEn: 'See the memory after each line: two names for one list, b = b + [3] against b += [3], a list passed to a function, copy against deepcopy.',
    descVi: 'Xem bộ nhớ sau từng dòng: hai tên cho một list, b = b + [3] khác b += [3], đưa list vào hàm, copy khác deepcopy.',
    presets: ['alias', 'rebind', 'function', 'copy'],
    load: () => import('./PyRefSim'),
  },
  git: {
    en: 'Branch, merge, rebase', vi: 'Nhánh, merge, rebase', chapterEn: 'Git', chapterVi: 'Git',
    descEn: 'Watch the names move while the commits stay. Merge ties two lines together, rebase copies commits. Every hash comes from a real repository.',
    descVi: 'Xem những cái tên di chuyển còn commit thì đứng yên. Merge nối hai đường lại, rebase chép lại commit. Mã băm nào cũng lấy từ một kho thật.',
    presets: ['branch', 'ff', 'merge', 'rebase', 'shared'],
    load: () => import('./GitSim'),
  },
  mvcc: {
    en: 'Two sessions, one table', vi: 'Hai phiên, một bảng', chapterEn: 'SQL', chapterVi: 'SQL',
    descEn: 'Two PostgreSQL sessions work on the same row. See which version each of them reads, who waits for whom, how an update gets lost, and how a deadlock ends.',
    descVi: 'Hai phiên PostgreSQL làm việc trên cùng một dòng. Thấy mỗi bên đọc phiên bản nào, ai chờ ai, một lần ghi bị mất ra sao, và deadlock kết thúc thế nào.',
    presets: ['read', 'snapshot', 'lost', 'lock', 'deadlock'],
    load: () => import('./MvccSim'),
  },
  ttl: {
    en: 'Redis: when a key ends', vi: 'Redis: khi một khoá hết hạn', chapterEn: 'Redis', chapterVi: 'Redis',
    descEn: 'A key can be expired and still take up memory. See what a plain SET does to the time limit, why everybody misses at once, and how an old price gets back into the cache.',
    descVi: 'Khoá có thể đã hết hạn mà vẫn chiếm bộ nhớ. Thấy lệnh SET trơn làm gì với thời hạn, vì sao mọi người cùng trượt một lúc, và giá cũ quay lại cache bằng đường nào.',
    presets: ['expire', 'keep', 'stampede', 'lock', 'race'],
    load: () => import('./TtlSim'),
  },
  bean: {
    en: 'Spring: the life of a bean', vi: 'Spring: đời của một bean', chapterEn: 'Spring', chapterVi: 'Spring',
    descEn: 'Follow the running line of a small Spring class and the objects it makes: constructor, injection, the stand-in in front of your bean, one field shared by all requests, and what kill −9 leaves behind.',
    descVi: 'Theo dòng đang chạy của một lớp Spring nhỏ và những đối tượng nó tạo ra: constructor, tiêm phụ thuộc, vật thế thân đứng trước bean, một trường mà mọi request dùng chung, và kill −9 để lại gì.',
    presets: ['start', 'proto', 'shared', 'proxy', 'stop'],
    load: () => import('./BeanSim'),
  },
  agent: {
    en: 'The agent loop, with a person in it', vi: 'Vòng lặp agent, có người duyệt', chapterEn: 'AI', chapterVi: 'AI',
    descEn: 'A model asks for tools, your program decides what may run, and you approve the refund. Includes an order hidden in the data and a loop that never stops.',
    descVi: 'Model xin dùng công cụ, chương trình quyết cái gì được chạy, còn bạn duyệt lệnh hoàn tiền. Có cả mệnh lệnh giấu trong dữ liệu và vòng lặp không chịu dừng.',
    presets: ['answer', 'approve', 'inject', 'limit'],
    load: () => import('./AgentSim'),
  },
  permit: {
    en: 'Yes or no? You guard the terminal', vi: 'Cho phép hay từ chối?', chapterEn: 'AI', chapterVi: 'AI',
    descEn: 'A coding agent makes eight requests. You answer yes or no, change the permission mode, add one deny rule, and see what slipped past you. What asks was measured on Claude Code.',
    descVi: 'Agent viết code đưa ra tám yêu cầu. Bạn cho hay không, đổi chế độ quyền, thêm một luật deny, rồi xem cái gì đã lọt qua mặt mình. Cái nào hỏi là đo thật trên Claude Code.',
    presets: ['manual', 'edits', 'rule'],
    load: () => import('./PermitSim'),
  },
  rules: {
    en: 'Rule workshop: allow, ask, deny', vi: 'Xưởng luật: allow, ask, deny', chapterEn: 'AI', chapterVi: 'AI',
    descEn: 'Switch permission rules on and off and watch twelve requests of a coding agent run, ask, or be refused. Find the wide rule that lets a push slip through. Matches measurements on Claude Code.',
    descVi: 'Bật tắt luật quyền và xem mười hai yêu cầu của agent viết code chạy luôn, hỏi, hay bị cấm. Tìm ra luật quá rộng đã để lọt một lần push. Khớp với số đo trên Claude Code.',
    presets: ['none', 'wide', 'good'],
    load: () => import('./RulesSim'),
  },
  decide: {
    en: 'The agent did this. What would you do?', vi: 'Agent làm thế này. Bạn xử lý sao?', chapterEn: 'AI', chapterVi: 'AI',
    descEn: 'Short situations taken from real sessions with coding agents. Choose what to do and see what it leads to.',
    descVi: 'Những tình huống ngắn lấy từ các buổi làm việc thật với agent viết code. Chọn cách xử lý và xem nó dẫn tới đâu.',
    presets: ['plan', 'memory', 'skill', 'hook', 'mcp', 'ci', 'effort', 'study', 'wall', 'shared', 'look', 'tools', 'handoff', 'match', 'age', 'lookup', 'bench', 'career'],
    load: () => import('./DecideSim'),
  },
  context: {
    en: 'What the agent carries', vi: 'Hành lý của agent', chapterEn: 'AI', chapterVi: 'AI',
    descEn: 'Six small jobs, each done the heavy way or the light way. Watch the bag that is sent again with every message, and see what /compact and /clear do to a rule you only said in the chat.',
    descVi: 'Sáu việc nhỏ, việc nào cũng có cách nặng và cách nhẹ. Nhìn cái túi được gửi lại theo từng tin nhắn, và xem /compact với /clear làm gì câu dặn bạn chỉ nói trong chat.',
    presets: ['play', 'lazy'],
    load: () => import('./ContextSim'),
  },
  parallel: {
    en: 'Two agents, two tasks', vi: 'Hai agent, hai việc', chapterEn: 'AI', chapterVi: 'AI',
    descEn: 'Pick two tasks and decide where the agents work: one after the other, together in one folder, or a git worktree each. See the time, and the files they fight over.',
    descVi: 'Chọn hai việc rồi quyết cho agent làm ở đâu: lần lượt, chung một thư mục, hay mỗi việc một worktree. Xem mất bao lâu và chúng giành nhau những tệp nào.',
    presets: ['same', 'apart'],
    load: () => import('./ParallelSim'),
  },
  rag: {
    en: 'Search first, then answer (RAG)', vi: 'Tìm trước, trả lời sau (RAG)', chapterEn: 'AI', chapterVi: 'AI',
    descEn: 'Documents are cut into pieces, scored, and only the best two reach the model. Change the cut, leave the old document in, and watch the answer change.',
    descVi: 'Tài liệu được cắt thành mảnh, chấm điểm, và chỉ hai mảnh tốt nhất tới được model. Đổi cách cắt, để lẫn tài liệu cũ, và xem câu trả lời đổi theo.',
    presets: ['hit', 'cut', 'none', 'old'],
    load: () => import('./RagSim'),
  },
  enter: {
    en: 'You press Enter: what happens?', vi: 'Bấm Enter thì chuyện gì xảy ra?', chapterEn: 'Terminal', chapterVi: 'Terminal',
    descEn: 'Follow one command from the terminal to the shell, the kernel, the program and back. Try a star, a typo, a file you may not read, two kinds of quotes and a pipe.',
    descVi: 'Theo một lệnh đi từ terminal qua shell, kernel, chương trình rồi quay về. Thử dấu sao, gõ sai tên, tệp không được đọc, hai loại dấu nháy và ống dẫn.',
    presets: ['glob', 'typo', 'denied', 'quotes', 'pipe'],
    load: () => import('./EnterSim'),
  },
  join: {
    en: 'JOIN and GROUP BY, row by row', vi: 'JOIN và GROUP BY, từng dòng một', chapterEn: 'SQL', chapterVi: 'SQL',
    descEn: 'Compare one pair of rows at a time: matches, rows without a match, NULL keys, rows multiplied by duplicate keys, then the groups filling up.',
    descVi: 'So từng cặp dòng một: dòng khớp, dòng không khớp, khoá NULL, dòng bị nhân lên khi khoá trùng, rồi các nhóm được gom dần.',
    presets: ['inner', 'left', 'fanout', 'group'],
    load: () => import('./JoinSim'),
  },
  scan: {
    en: 'Seq Scan or Index Scan?', vi: 'Seq Scan hay Index Scan?', chapterEn: 'SQL', chapterVi: 'SQL',
    descEn: 'Read a table page by page or walk down a B-tree, count the pages, then compare with real EXPLAIN ANALYZE output on one million rows.',
    descVi: 'Đọc bảng từng trang hoặc đi xuống cây B-tree, đếm số trang, rồi so với EXPLAIN ANALYZE thật trên bảng một triệu dòng.',
    presets: ['seq', 'limit', 'index', 'wide'],
    load: () => import('./ScanSim'),
  },
  container: {
    en: 'The life of a container', vi: 'Vòng đời một container', chapterEn: 'Docker', chapterVi: 'Docker',
    descEn: 'create, run, start, stop, kill, restart, pause, rm: press a command and watch the state, PID 1, exit code, writable layer and volume.',
    descVi: 'create, run, start, stop, kill, restart, pause, rm: bấm một lệnh rồi xem trạng thái, PID 1, mã thoát, lớp ghi và volume đổi theo.',
    presets: ['lifecycle', 'exit', 'stop', 'volume'],
    load: () => import('./ContainerSim'),
  },
};
