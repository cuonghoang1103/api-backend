/**
 * Lập trình với AI — khoá học CuongThai (Courses, GENERAL). KHUNG dựng 24/09/2026; SOẠN TRỌN từ 15/11/2026 (kế hoạch: video-bai-giang/KE-HOACH-AI-CODING.md).
 * Mục tiêu (chủ kênh 15/11): dùng AI để code nhanh nhưng vẫn tự hiểu, tự đọc và kiểm soát code AI viết, tự vận hành như tech lead — từ số 0 tới chuyên sâu.
 * Ranh giới: khoá này DÙNG AI để viết code. Xây tính năng AI ⇒ /courses/llm-apps · RAG ⇒ /courses/rag-vector-search · tự viết agent ⇒ /courses/ai-agents.
 *
 * Chương ĐÃ SOẠN nằm ở ai-coding/sNN-*.mjs (bài song ngữ đầy đủ + slide + đo thật). Chương CHƯA soạn vẫn sinh bằng khung() — đề cương bên dưới chính là
 * "bài này sẽ dạy" trên web. ⚠ Seeder KHÔNG xoá bài và neo chương theo slug bài ĐẦU ⇒ không đổi slug bài đã lên prod, không chuyển bài sang chương khác.
 * khung() đánh số bài theo vị trí (bài 'bat-dau…' mang số 8/9) — mảng dưới đây phải giữ nguyên thứ tự + tên để slug không trôi.
 * Model, giá, giới hạn đổi rất nhanh — khi soạn chi tiết kiểm trang chính thức và ghi mốc thời gian.
 */
import { khung } from './_chung/khung.mjs';
import s00 from './ai-coding/s00-bat-dau.mjs';
import s00b from './ai-coding/s00b-nen-tang.mjs';
import s01 from './ai-coding/s01-lam-viec-voi-agent.mjs';
import s02 from './ai-coding/s02-kiem-chung.mjs';
import s03 from './ai-coding/s03-hoc-voi-ai.mjs';
import s04 from './ai-coding/s04-ngoai-cua-so-chat.mjs';
import s05 from './ai-coding/s05-prompt.mjs';
import s06 from './ai-coding/s06-tool-mcp.mjs';
import s07 from './ai-coding/s07-ngu-canh.mjs';
import s08 from './ai-coding/s08-do-va-quy-trinh.mjs';
import s09 from './ai-coding/s09-du-an-cuoi.mjs';
import s10 from './ai-coding/s10-claude-code.mjs';
import s10b from './ai-coding/s10b-luat-ke-hoach.mjs';
import s10c from './ai-coding/s10c-ngu-canh-skill-hook.mjs';
import s10d from './ai-coding/s10d-agent-con-mcp-ci.mjs';
import s10e from './ai-coding/s10e-model-noi-lab.mjs';
import s11 from './ai-coding/s11-codex-antigravity.mjs';
import s11b from './ai-coding/s11b-chon-chuyen-dau.mjs';
import s11c from './ai-coding/s11c-lab-quiz.mjs';
import s12 from './ai-coding/s12-ben-va-tra.mjs';
import s12b from './ai-coding/s12b-muoi-phut-nghe.mjs';
import s12c from './ai-coding/s12c-lab-quiz.mjs';
import { q0, q1, q2 } from './ai-coding/s13-quiz-0-2.mjs';
import { q3, q4, q5 } from './ai-coding/s13b-quiz-3-5.mjs';
import { q6, q7, q8, q9 } from './ai-coding/s13c-quiz-6-9.mjs';

/** Bài ĐÃ SOẠN (sNN.lessons, cùng slug) thay bài khung cùng slug; bài chưa soạn giữ khung. Tiêu đề/mô tả chương lấy từ khung (seeder neo chương bằng slug bài đầu). */
const ghep = (sec, soan) => { const m = new Map(soan.lessons.map((l) => [l.slug, l])); for (const l of soan.lessons) if (!sec.lessons.some((x) => x.slug === l.slug)) throw new Error(`ai-coding: bài soạn ${l.slug} không có trong khung`); return { ...sec, lessons: sec.lessons.map((l) => m.get(l.slug) ?? l) }; };

const K = khung('ai', [
  ['Section 0 — AI as an engineering tool', 'Mục 0 — AI như một công cụ kỹ thuật', 'Bắt đầu tại đây: LLM và agent là gì, khi AI làm sai, LLM hoạt động thế nào, chọn công cụ, và dự án lab xuyên khoá.', [
    ['bat-dau-tai-day', 'Start here (1/2) — What LLMs and coding agents are, and how this course keeps you in control', 'Bắt đầu tại đây (1/2) — LLM và agent viết code là gì, và khoá này giúp bạn làm chủ nó ra sao', 'Bàn phím điện thoại đoán chữ ⇒ LLM · Thợ phụ có tay chân ⇒ agent · Công ty dùng AI thế nào, nhà tuyển dụng hỏi gì · Mục tiêu: nhanh hơn mà vẫn tự hiểu, như tech lead'],
    ['bat-dau-khi-khong-co', 'Start here (2/2) — When AI goes wrong: real incidents, three traps, and learning without outsourcing your brain', 'Bắt đầu tại đây (2/2) — Khi AI làm sai: sự cố thật, ba cái bẫy, và học mà không giao não cho máy', 'Sự cố thật của chính kho này · Gói bịa tên, lệnh ẩn trong README, khoá lộ trong lịch sử git · Luật học: tự làm trước, tự giải thích được · Lộ trình khoá'],
    ['llm-hoat-dong', 'How LLMs work — just enough to use them well', 'LLM hoạt động thế nào — vừa đủ để dùng giỏi', 'Token và bộ tách token (đo thật tiếng Việt vs tiếng Anh) · Đoán chữ kế tiếp và temperature · Cửa sổ ngữ cảnh: quên đầu, lẫn giữa · Vì sao nó "bịa" mà vẫn trôi chảy · Mốc kiến thức (knowledge cutoff)'],
    ['chon-cong-cu', 'The tool landscape: chat, IDE suggestions, agents, APIs', 'Bản đồ công cụ: chat, gợi ý trong IDE, agent, API', 'Bốn kiểu công cụ và việc hợp với từng kiểu · Quyền: chỉ gợi ý vs được sửa tệp, chạy lệnh · Gói thuê bao vs trả theo token · Chọn theo việc, không theo quảng cáo · Công cụ miễn phí để học (kể cả CuongMini của web)'],
    ['du-an-lab', 'The course lab project and a safe environment', 'Dự án lab xuyên khoá và môi trường an toàn', 'Repo datlich: API đặt lịch phòng học nhóm (Node 22 + node:test) · Nhánh riêng, commit nhỏ, test xanh trước khi giao việc · .env giả, không khoá thật · Checklist tech lead dùng suốt khoá'],
    ['quiz', 'Quiz: before the first task', 'Kiểm tra: trước khi giao việc đầu tiên', 'Tám tình huống của chương 0'],
  ]],
  ['Chapter 1 — Working with a coding agent', 'Chương 1 — Làm việc với agent viết code', 'Giao việc, bộ nhớ dự án, quyền và git — như dẫn một thực tập sinh làm trong repo thật.', [
    ['bat-dau', 'Your first session with a coding agent', 'Buổi làm việc đầu tiên với agent', 'Cài và đăng nhập · Chế độ quyền: hỏi trước vs tự làm · Cho agent đọc repo rồi tóm tắt lại · Giao một việc nhỏ có test · Đọc diff trước khi nhận'],
    ['giao-viec', 'Writing good task descriptions', 'Viết mô tả việc tốt', 'Như giao việc cho thực tập sinh ngày đầu · Mục tiêu · Ràng buộc · Tệp liên quan · Lệnh kiểm · Tiêu chí xong · So hai lần giao: mơ hồ vs rõ ràng'],
    ['bo-nho-du-an', 'Project memory: CLAUDE.md, AGENTS.md and conventions', 'Bộ nhớ dự án: CLAUDE.md / AGENTS.md và quy ước', 'CLAUDE.md thật của cuongthai.com: luật cấm, lệnh kiểm, bài học sự cố · Ngắn và đúng hơn dài và cũ · Bộ nhớ theo thư mục · Khi nào ghi một bài học mới'],
    ['an-toan', 'Keeping your repo safe', 'Giữ repo an toàn', 'Chế độ quyền và danh sách lệnh cho phép · Nhánh riêng · Không commit bí mật (gitleaks trong pre-commit) · Agent đọc .env rồi in ra log — góc kẻ xấu · Xem diff trước khi nhận'],
    ['git-voi-agent', 'Git as the safety net when working with an agent', 'Git là lưới an toàn khi làm với agent', 'Commit nhỏ làm điểm lưu · Xem lại, hoàn tác, revert · Worktree cho từng luồng việc · Sự cố thật: hai phiên dùng chung .git/index, commit cuốn theo tệp của phiên khác'],
    ['quiz', 'Quiz: your first weeks with an agent', 'Kiểm tra: những tuần đầu làm với agent', 'Tám tình huống của chương 1'],
  ]],
  ['Chapter 2 — Verifying AI-written code', 'Chương 2 — Kiểm chứng code AI viết', 'Tin nhưng phải kiểm: review, test, thứ bịa, bảo mật — và hiểu tới mức tự giải thích.', [
    ['review', 'Reviewing AI code like a senior', 'Review code AI như một senior', 'Đọc diff từ tổng quan tới từng dòng · Hỏi vì sao · Mùi code AI: thừa, đoán, nuốt lỗi, sửa lan · Checklist review'],
    ['test', 'Tests as the contract', 'Test là hợp đồng', 'Viết test trước rồi giao AI · Agent sửa test cho xanh — bẫy kinh điển · Test biên, test lỗi · Trỏ khoá Testing'],
    ['ao-giac', 'Hallucinated APIs, packages and facts (slopsquatting)', 'API, gói và dữ kiện bịa (slopsquatting)', 'Gói không tồn tại và gói tên na ná đã có người đăng ký · Kiểm tồn tại, tuổi, lượt tải trước khi cài · Tham số/hàm không có trong phiên bản bạn dùng · Kiểm nguồn'],
    ['bao-mat', 'Security review of generated code', 'Rà soát bảo mật code sinh ra', 'Injection, IDOR, lộ bí mật, CORS mở toang trong mã sinh ra · Công cụ quét tự động · Trỏ khoá Bảo mật web'],
    ['tu-giai-thich', 'Understand it well enough to explain it', 'Hiểu tới mức tự giải thích được', 'Bài kiểm "tắt AI, viết lại phần lõi" · Giải thích từng dòng bằng lời của mình · Vẽ luồng dữ liệu · Khi nào được phép nhận mã mình chưa hiểu hết'],
    ['quiz', 'Quiz: would you accept this code?', 'Kiểm tra: bạn có nhận đoạn mã này không?', 'Tám tình huống của chương 2'],
  ]],
  ['Chapter 3 — Learning faster with AI', 'Chương 3 — Học nhanh hơn với AI', 'Dùng AI làm gia sư, không làm hộ.', [
    ['gia-su', 'AI as a tutor, not a ghostwriter', 'AI là gia sư, không phải người làm hộ', 'Bài tập về nhà: hỏi gợi ý chứ không xin đáp án · Tự làm trước · Kiểm hiểu bằng câu hỏi ngược · Quy định học thuật của trường'],
    ['doc-code', 'Reading unfamiliar codebases with AI', 'Đọc codebase lạ cùng AI', 'Ngày đầu đi làm: bản đồ repo · Lần theo luồng dữ liệu · Bắt AI chỉ tệp:dòng, rồi tự mở kiểm'],
    ['go-loi', 'Debugging with AI', 'Gỡ lỗi cùng AI', 'Đưa đủ ngữ cảnh: lỗi nguyên văn, lệnh, phiên bản · Giả thuyết → kiểm chứng · Khi AI đoán mò vòng vòng'],
    ['tieng-anh', 'Technical English with AI', 'Tiếng Anh kỹ thuật với AI', 'Đọc tài liệu gốc · Viết PR/commit/issue · Luyện phỏng vấn kỹ thuật'],
    ['quiz', 'Quiz: learning with AI, not instead of learning', 'Kiểm tra: học cùng AI, không phải để AI học hộ', 'Tám tình huống của chương 3'],
  ]],
  ['Chapter 4 — Agents beyond the chat window: CLI, scripts, CI', 'Chương 4 — Agent ngoài cửa sổ chat: CLI, script, CI', 'Dùng agent viết code ngoài giao diện chat: CLI, chế độ không tương tác, CI, đầu ra có cấu trúc. Muốn XÂY tính năng AI ⇒ khoá LLM Apps.', [
    ['api-dau-tien', 'Agents through the CLI and SDK — when the chat window is not enough (building AI features → LLM Apps)', 'Agent qua CLI và SDK: khi nào cửa sổ chat không đủ (xây tính năng AI → khoá LLM Apps)', 'Khoá này dạy DÙNG AI để viết code, không dạy xây sản phẩm AI · Khoá API để ở server, system prompt, tin nhắn — một câu mỗi thứ · Gọi API, streaming, output có cấu trúc học sâu ở /courses/llm-apps · Điều khiển agent viết code qua CLI/SDK'],
    ['streaming', 'Running a coding agent headless: scripts and CI', 'Chạy agent viết code không giao diện: script và CI', 'Chế độ không tương tác (headless, -p) · Đọc output dạng dòng (stream-json) để theo dõi tiến độ · Gắn vào GitHub Actions: tự sửa lint, tự viết mô tả PR · Giới hạn quyền, số bước và thời gian khi không có người trông'],
    ['cau-truc', 'Asking for structured results: patches, checklists and JSON reports', 'Đòi kết quả có cấu trúc: bản vá, checklist và báo cáo JSON', 'Bắt agent trả diff thay vì đoạn văn · Báo cáo review dạng JSON để script đọc · Kiểm đầu ra bằng lệnh thật (tsc, test) chứ không bằng mắt · Schema/Zod cho output trong sản phẩm → /courses/llm-apps Ch4'],
    ['loi-gioi-han', 'Limits, quotas and running out mid-task with a coding agent', 'Hạn mức, quota và hết lượt giữa chừng khi dùng agent viết code', 'Gói thuê bao vs trả theo token · Phiên dài ăn ngữ cảnh: khi nào dọn, khi nào chia việc · Hết hạn mức giữa chừng: ghi bàn giao để phiên sau làm tiếp · Retry/429 trong sản phẩm → /courses/llm-apps Ch6'],
    ['quiz', 'Quiz: when nobody is watching the screen', 'Kiểm tra: khi không ai ngồi nhìn màn hình', 'Tám tình huống của chương 4'],
  ]],
  ['Chapter 5 — Prompting for coding work', 'Chương 5 — Prompt cho việc viết code', 'Prompt = phiếu giao việc: chỉ đúng mẫu, lưu prompt dùng lại trong repo.', [
    ['nguyen-tac', 'Prompt principles for coding tasks (product prompts → LLM Apps)', 'Nguyên tắc prompt cho việc viết code (prompt cho sản phẩm → khoá LLM Apps)', 'Giao việc cho agent khác prompt chạy trong sản phẩm · Mục tiêu, tệp liên quan, lệnh kiểm, tiêu chí xong · Mẫu giao việc dùng lại được · Prompt cho người dùng cuối → /courses/llm-apps Ch2'],
    ['few-shot', 'Showing examples: pointing the agent at code to imitate', 'Đưa ví dụ: chỉ agent tới đoạn code mẫu cần bắt chước', 'Trỏ tệp mẫu thay vì mô tả bằng lời · Quy ước đặt tên và cấu trúc thư mục · Tránh agent chép nhầm mẫu cũ đã lỗi thời · Ví dụ: thêm một route mới theo đúng route có sẵn'],
    ['phien-ban', 'Reusable prompts in the repo: custom commands, skills and CLAUDE.md', 'Prompt dùng lại trong repo: lệnh tuỳ biến, skill và CLAUDE.md', 'Lệnh tuỳ biến cho việc lặp lại (review, viết test, phát hành) · Hướng dẫn theo thư mục · Prompt có phiên bản cùng code, review qua PR · Kiểm prompt bằng cách chạy lại trên việc cũ'],
    ['da-ngon-ngu', 'Working with AI in Vietnamese and English: comments, commits, docs', 'Làm việc với AI bằng tiếng Việt và tiếng Anh: chú thích, commit, tài liệu', 'Giao việc bằng tiếng Việt, code và commit bằng tiếng Anh — chọn quy ước cho nhóm · Thuật ngữ nhất quán giữa code và giao diện · Bẫy chuỗi có dấu: mã hoá, regex ranh giới từ · Ứng dụng AI song ngữ cho người dùng → /courses/llm-apps'],
    ['quiz', 'Quiz: the order slip', 'Kiểm tra: tờ phiếu giao việc', 'Tám tình huống của chương 5'],
  ]],
  ['Chapter 6 — Tools, MCP and guardrails', 'Chương 6 — Tool, MCP và rào chắn', 'Agent viết code dùng tool, MCP và rào chắn ra sao. Tự xây agent ⇒ khoá AI Agents.', [
    ['tool-use', 'How a coding agent uses tools: read, edit, run (building agents → AI Agents)', 'Agent viết code dùng tool thế nào: đọc, sửa, chạy (tự xây agent → khoá AI Agents)', 'Đọc nhật ký tool để biết agent đã làm gì · Vì sao agent chạy lệnh rồi tự sửa lỗi · Đọc hiểu đủ để giám sát, không cần tự viết · Vòng lặp tool và thiết kế tool → /courses/ai-agents Ch1–2'],
    ['agent', 'Delegating multi-step work: plans, subagents and checkpoints', 'Giao việc nhiều bước: kế hoạch, agent con và điểm dừng kiểm', 'Bắt agent lập kế hoạch trước khi sửa · Chia việc lớn thành bước có lệnh kiểm · Agent con song song: khi nào lợi, khi nào giẫm chân nhau · Worktree riêng cho mỗi luồng việc'],
    ['mcp', 'Plugging MCP servers into your coding agent', 'Cắm MCP server vào agent viết code', 'MCP = ổ cắm chuẩn · Dùng MCP có sẵn: GitHub, CSDL, trình duyệt · Cho agent đọc issue và tài liệu thật thay vì đoán · Rủi ro của MCP bên thứ ba · Tự viết MCP server → /courses/ai-agents Ch3'],
    ['an-toan', 'Guardrails when the agent runs commands on your machine', 'Rào chắn khi agent chạy lệnh trên máy bạn', 'Danh sách lệnh cho phép/cấm · Hook chặn lệnh nguy hiểm (xoá, force push, reset CSDL) · Sandbox, container, worktree · Sự cố thật: agent gửi email thật lúc chạy thử · Guardrail trong sản phẩm → /courses/ai-agents Ch6'],
    ['quiz', 'Quiz: tools, plans and fences', 'Kiểm tra: công cụ, kế hoạch và rào chắn', 'Tám tình huống của chương 6'],
  ]],
  ['Chapter 7 — Context: how an agent finds the right code', 'Chương 7 — Ngữ cảnh: agent tìm đúng code thế nào', 'Mớm đúng ngữ cảnh cho agent, hỏi đáp trên chính codebase. Tự xây RAG ⇒ khoá RAG.', [
    ['embedding', 'How coding assistants find the right code (RAG itself → RAG & Vector Search)', 'Trợ lý code tìm đúng đoạn code thế nào (học RAG → khoá RAG & Vector Search)', 'Embedding là gì trong một câu · Tìm có chủ đích (grep) vs chỉ mục vector của IDE · Vì sao agent đôi khi "không thấy" tệp · Embedding, chunking, pgvector học sâu ở /courses/rag-vector-search'],
    ['pgvector', 'Feeding the agent the right context: files, docs and references', 'Mớm đúng ngữ cảnh cho agent: tệp, tài liệu, tham chiếu', 'Chỉ đích danh tệp thay vì để nó tự đoán · Đưa tài liệu thư viện đúng phiên bản (llms.txt, MCP tài liệu) · Ngữ cảnh quá dài làm chất lượng giảm · pgvector trong sản phẩm → /courses/rag-vector-search Ch3'],
    ['rag', 'Q&A over your own codebase: asking the agent to explain and locate', 'Hỏi đáp trên chính codebase của bạn: nhờ agent giải thích và chỉ chỗ', 'Câu hỏi "chỗ nào xử lý X?" · Bắt agent trích tệp:dòng làm bằng chứng · Kiểm lại trích dẫn bằng cách mở tệp · Sơ đồ luồng dữ liệu do AI vẽ — tin tới đâu'],
    ['cai-thien', 'Keeping the agent’s context fresh: conventions, lessons and stale docs', 'Giữ ngữ cảnh của agent luôn mới: quy ước, bài học và tài liệu cũ', 'Model không biết phiên bản thư viện mới nhất · Ghi quy ước và bài học sự cố vào bộ nhớ dự án · Dọn tài liệu cũ đánh lừa agent · Đo xem agent còn lặp lại lỗi cũ không'],
    ['quiz', 'Quiz: what the agent can see', 'Kiểm tra: agent nhìn thấy gì', 'Tám tình huống của chương 7'],
  ]],
  ['Chapter 8 — Evaluation, cost, safety and team process', 'Chương 8 — Đánh giá, chi phí, an toàn và quy trình nhóm', 'AI có thật làm bạn nhanh hơn không, tốn bao nhiêu, rủi ro bảo mật/pháp lý, và vận hành nhóm có AI như tech lead.', [
    ['evals', 'Measuring whether AI really makes you faster (product evals → AI Agents, MLOps)', 'Đo xem AI có thật làm bạn nhanh hơn (eval cho sản phẩm → khoá AI Agents, MLOps)', 'Thời gian tới khi PR được merge, số lần phải sửa lại · Bộ việc mẫu để so công cụ và model · Nghiên cứu thật về năng suất khi dùng AI · Eval cho sản phẩm AI → /courses/ai-agents Ch7–8 và /courses/mlops-llmops Ch9'],
    ['chi-phi', 'The cost of AI-assisted development for you and your team', 'Chi phí phát triển có AI hỗ trợ cho bạn và nhóm', 'Thuê bao theo người vs API theo token · Chọn model theo độ khó của việc · Ngữ cảnh dài là tiền · Chi phí của tính năng AI trong sản phẩm → /courses/llm-apps Ch6'],
    ['injection', 'Prompt injection against coding agents: poisoned repos, issues and packages', 'Prompt injection nhắm vào agent viết code: repo, issue và gói bị cài bẫy', 'Lệnh ẩn trong README, issue, chú thích · Gói bịa tên (slopsquatting) · Không để agent tự chạy script lạ · Phòng thủ cho sản phẩm LLM, OWASP LLM Top 10 → /courses/llm-apps Ch7'],
    ['rieng-tu', 'Privacy, licences and company policy when coding with AI', 'Quyền riêng tư, giấy phép và chính sách công ty khi code với AI', 'Code công ty có được gửi lên AI không · Bí mật trong .env và log · Giấy phép của code AI sinh ra · Ghi rõ phần AI đóng góp theo quy ước của nhóm'],
    ['quy-trinh-nhom', 'Team process with AI: repo rules, CI gates and review policy', 'Quy trình nhóm có AI: luật repo, cổng CI và chính sách review', 'Vai tech lead: ai giao, ai duyệt, ai chịu trách nhiệm · Cổng CI bắt buộc (tsc, test, quét bí mật) · Chính sách review PR có phần AI viết · Onboarding người mới bằng bộ nhớ dự án'],
    ['quiz', 'Quiz: measuring, paying, protecting', 'Kiểm tra: đo, trả tiền, và giữ an toàn', 'Tám tình huống của chương 8'],
  ]],
  ['Chapter 9 — Capstone: tech-lead a real feature with an agent', 'Chương 9 — Dự án cuối khoá: làm tech lead một tính năng thật với agent', 'Một tính năng thật trên repo datlich: đặc tả → kế hoạch → giao việc → cổng chất lượng → PR → kể lại khi phỏng vấn.', [
    ['thiet-ke', 'Capstone: spec, plan and acceptance criteria', 'Dự án cuối: đặc tả, kế hoạch, tiêu chí nghiệm thu', 'Đặc tả như việc thật · Chia nhỏ thành việc có lệnh kiểm · Tiêu chí nghiệm thu đo được · Rubric chấm'],
    ['dung', 'Capstone: delegating and supervising several workstreams', 'Dự án cuối: giao việc và giám sát nhiều luồng', 'Mỗi luồng một worktree · Điểm dừng kiểm · Xử lý khi agent đi lạc · Nhật ký quyết định'],
    ['do-danh-gia', 'Capstone: quality gates — review, tests, security, measurement', 'Dự án cuối: cổng chất lượng — review, test, bảo mật, đo', 'Review theo checklist · Test biên + test lỗi · Quét bí mật và gói lạ · Đo thời gian và số lần sửa'],
    ['tong-ket', 'Capstone: the PR, the handover, and telling the story in interviews', 'Dự án cuối: PR, bàn giao, và kể lại khi phỏng vấn', 'Mô tả PR tốt · Bàn giao cho người sau · Kể dự án theo STAR: AI làm gì, bạn quyết định gì · Câu hỏi phỏng vấn hay gặp'],
    ['quiz', 'Quiz: you are the tech lead', 'Kiểm tra: bạn là tech lead', 'Tám tình huống của chương 9'],
  ]],
  ['Chapter 10 — Claude Code at work', 'Chương 10 — Claude Code như người đi làm', 'Đi sâu một công cụ, làm suốt trên một repo: câu hỏi quyền và luật, kế hoạch, CLAUDE.md, ngữ cảnh, skill, hook, agent con, MCP, script và CI, chọn mô hình, học cùng Claude. Cuối chương có lab và quiz. Kiểm lần cuối 30/12/2026 với Claude Code 2.1.358.', [
    ['phien-dau', 'Claude Code from zero: install, sign in, and stand guard', 'Claude Code từ đầu: cài, đăng nhập và đứng gác', 'Cài, đăng nhập, bốn màn hình đầu · Luật cấm đọc .env · Ba câu hỏi quyền gặp thật · Từ chối kèm lý do · Đọc diff rồi thử phá'],
    ['luat-quyen', 'Allow, ask, deny: fewer questions, better guarded', 'Allow, ask, deny: hỏi ít đi mà gác chặt hơn', 'Deny, ask, allow · Luật quá rộng thì lọt · Auto mode xét gì · Hộp cát'],
    ['ke-hoach', 'Plan first, and go back when it goes wrong', 'Lên kế hoạch trước, và lùi lại khi hỏng', 'Chế độ kế hoạch · Hỏi agent đang đoán gì · Sửa kế hoạch · Rewind và giới hạn của nó'],
    ['claude-md', 'CLAUDE.md: say it once', 'CLAUDE.md: dặn một lần là đủ', 'Đo có và không có tệp · Tệp nào nạp lúc nào · Luật theo đường dẫn · AGENTS.md · Bộ nhớ tự động'],
    ['ngu-canh', 'Context and sessions: what the agent carries', 'Ngữ cảnh và phiên: agent đang cõng những gì', 'Cân từng món trong túi · /context, /compact, /clear, /btw · Câu dặn rơi mất sau khi nén · Đặt tên và mở lại phiên'],
    ['skill', 'Skills: turn a habit into a command', 'Skill: biến thói quen thành một lệnh', 'Skill /chot mười hai dòng · Phần nào nạp lúc nào · Dòng lệnh chèn · Ai được khởi động · Skill lạ là mã lạ'],
    ['hook', 'Hooks: what must happen every time', 'Hook: việc lần nào cũng phải xảy ra', 'Chặn mọi kiểu push · Mã thoát 1 và 2 · Hook hỏng thì cửa mở · Kiểm cú pháp sau mỗi lần sửa · Khi nào chỉ cần một câu dặn'],
    ['agent-con', 'Subagents and worktrees: more than one at a time', 'Agent con và worktree: nhiều việc cùng lúc', 'Người soát chưa đọc cuộc trò chuyện nào · Túi nhẹ mà hoá đơn nặng · Hai agent chung một thư mục · Mỗi việc một worktree · Đụng nhau lúc gộp'],
    ['mcp-plugin', 'MCP and plugins: plug in tools, share your kit', 'MCP và plugin: cắm thêm đồ nghề, chia cho cả nhóm', 'Có lệnh sẵn chưa · .mcp.json và quyền cho từng tool · Chữ của người lạ · Bốn mươi tool nặng bao nhiêu · Gói và soi một plugin'],
    ['script-ci', 'Scripts and CI: Claude without a keyboard', 'Script và CI: Claude chạy khi không ai ngồi gõ', 'npm run soat · Câu trả lời theo khuôn · Ba mã thoát · Thấy lỗi mà vẫn cho qua · GitHub Actions và khoá'],
    ['model-effort', 'Model, effort and /usage: spend your quota where it counts', 'Mô hình, mức nghĩ và /usage: tiêu hạn mức cho đáng', 'Năm kiểu chạy cùng một việc · Việc có góc khuất · Một câu nói rõ cách kiểm · Đổi mô hình giữa chừng · Đọc /usage'],
    ['moi-noi', 'Beyond the terminal, and learning with Claude', 'Ngoài terminal, và học cùng Claude', 'Bốn dòng thành một gia sư · Kiểu Learning · VS Code, máy tính, trên mây, điện thoại · Projects, Artifacts, Research'],
    ['lab-datlich', 'Lab: "the whole site dies", from report to pull request', 'Lab: "cả trang chết", từ lời báo lỗi tới pull request', 'Làm cho nó chết · Test đỏ mà bị treo · Từ 5/9 lên 9/9 · Người lạ soát · Pull request cho Lan'],
    ['quiz', 'Quiz: a week with Claude Code', 'Kiểm tra: một tuần với Claude Code', 'Mười tình huống từ các lượt chạy thật'],
  ]],
  ['Chapter 11 — Other tools, and when you need none', 'Chương 11 — Công cụ khác, và lúc nào không cần', 'Công cụ chính của khoá là Claude Code. Chương này dạy dùng thêm Codex và Antigravity, viết một bộ luật cho nhiều agent, chuyển tay giữa chừng, tự mở một trận so tài công bằng, và nói không với thứ mình không cần. Có lab hai người và quiz. Kiểm 30/12/2026 với Codex CLI 0.180.0.', [
    ['codex-phien-dau', 'Codex from zero: the wall comes before the question', 'Codex từ đầu: bức tường có trước câu hỏi', 'Phiên đầu · Bức tường chặn gì, không chặn gì · Khoá .env · Test treo vì EPERM · Trổ cửa nhỏ'],
    ['codex-mot-bo-luat', 'One set of rules for two agents', 'Một bộ luật cho hai agent', 'AGENTS.md chung · Skill dùng chung · Luật lệnh · Chạy không màn hình · codex review'],
    ['antigravity', 'Antigravity: a plan you comment on, a browser it drives', 'Antigravity: kế hoạch để bạn ghi chú, trình duyệt để nó lái', 'Theo tài liệu · Ghi chú lên kế hoạch · Bằng chứng nhìn được · Đo bề rộng trang · Chuyển nhà'],
    ['cong-cu-khac', 'Cursor, Copilot, OpenCode and the rest: one hour is enough', 'Cursor, Copilot, OpenCode và các bạn: một giờ là đủ biết', 'Ba chỗ ngồi · Ba câu hỏi trên trang gốc · Thử đúng một giờ · Khi không cần'],
    ['chuyen-tay', 'Hand the work over: thirteen lines that matter', 'Chuyển tay: mười ba dòng đáng giá', 'Tờ bàn giao bốn phần · Có và không có tờ giấy · Bảng đổi tên khái niệm · Một viết, một đọc'],
    ['thi-dau', 'Same task, two agents: a match with an honest ending', 'Cùng đề, hai agent: trận đấu có cái kết thật thà', 'Bộ kiểm giấu · Cùng vạch xuất phát · Đọc một trận hoà · Nhìn bằng mắt · Điều trận đấu không chứng minh'],
    ['lab-hai-nguoi', 'Lab: "when is the room free?", one task, two heads', 'Lab: "phòng trống lúc nào?", một việc, hai cái đầu', 'Điều đã chốt vào tệp · Nửa đầu, bàn giao, nửa sau · Từ 1/12 lên 12/12 · Soát chéo'],
    ['quiz', 'Quiz: two tools on one desk', 'Kiểm tra: hai công cụ trên một bàn', 'Mười tình huống của chương 11'],
  ]],
  ['Chapter 12 — Learning that does not go out of date', 'Chương 12 — Học mà không bị cũ', 'AI đổi từng tháng, còn việc của bạn thì ở lại. Chương này tách cái bền khỏi cái hay đổi, gom mọi tên và giá vào một trang có ngày, dựng bộ năm việc mẫu của chính bạn để thử mô hình mới, và nói thật về nghề bằng số có nguồn. Có lab và quiz. Kiểm 30/12/2026.', [
    ['ben-va-doi', 'What lasts, what moves', 'Cái gì bền, cái gì hay đổi', 'Ba ngăn sổ tay · Lệnh soi dòng dễ cũ · Dòng nào có ngày · Khi agent đòi xoá điều đúng'],
    ['bang-tra', 'The one page with names and prices, and how to renew it in five minutes', 'Trang duy nhất có tên và giá, và cách tự làm mới trong năm phút', 'Bảng tên và giá có ngày, có link · Khi AI nói giá theo trí nhớ · Tự kiểm lại trong năm phút · Đo rồi mới mua'],
    ['muoi-phut', 'Ten minutes a month: is the new one better for me?', 'Mười phút mỗi tháng: bản mới có hơn cho mình không?', 'Lỗi đã sửa là đề có đáp án · Thử thước rồi mới đo · Ba lượt thật với hai mô hình · Ba luật để khỏi tự lừa'],
    ['nghe', 'AI and this job: what happened, what we see, what is a guess', 'AI và cái nghề này: đã xảy ra, đang thấy, và chỉ là đoán', 'Ba chiếc hộp · Bốn câu hỏi cho một con số · Đưa ra được gì khi đi xin việc · Ba tháng tới làm gì'],
    ['lab-nam-viec', 'Lab: your own set of five tasks', 'Lab: bộ năm việc mẫu của chính bạn', 'Bốn tệp nhỏ thành một việc · Thử thước · Chạy xen kẽ · Đọc một dấu rớt · Một dòng có ngày'],
    ['quiz', 'Quiz: staying up to date', 'Kiểm tra: học mà không bị cũ', 'Mười tình huống của chương 12'],
  ]],
]);

export default {
  category: { slug: 'ai', name: 'AI & Tự động hoá', icon: 'Sparkles', sortOrder: 6 },
  course: {
    slug: 'ai-coding',
    title: 'Coding with AI',
    level: 'BEGINNER',
    language: 'Vietnamese',
    status: 'PUBLISHED',
    isFeatured: false,
    syncOrder: true,
    thumbnailUrl: 'https://media.cuongthai.com/images/course-covers/ai-coding.png?v=1',
    shortDescription: 'Use AI coding agents to work faster while you stay in control: give clear tasks, review and test what they write, catch invented packages and leaked secrets, and run the whole workflow like a tech lead.|||Dùng agent AI để code nhanh hơn mà vẫn làm chủ: giao việc rõ, review và test thứ nó viết, bắt gói bịa và khoá lộ, và vận hành cả quy trình như một tech lead.',
    description: 'Khoá học để ĐI LÀM: dùng AI viết code nhanh hơn nhưng vẫn tự hiểu, tự đọc và kiểm soát được mọi dòng AI viết, tự vận hành như một tech lead. Đi từ số 0 (LLM và agent là gì, vì sao nó "bịa") tới chuyên sâu: giao việc cho agent, bộ nhớ dự án, git làm lưới an toàn, review và test code AI, gói bịa tên (slopsquatting), lệnh ẩn trong README (prompt injection), khoá lộ trong lịch sử git, chạy agent trong CI, MCP và rào chắn, đo năng suất thật, chi phí, quy trình nhóm. Mọi demo chạy thật trên máy (git, test, npm registry, bộ quét bí mật); sự cố lấy từ chính kho mã của cuongthai.com. Dự án lab xuyên khoá: API đặt lịch phòng học nhóm; dự án cuối khoá: làm tech lead một tính năng thật với agent.',
    whatYouLearn: 'Hiểu LLM và agent đủ để dùng giỏi (token, ngữ cảnh, vì sao bịa); giao việc rõ ràng và giữ bộ nhớ dự án; dùng git làm lưới an toàn; review, test và tự giải thích được code AI viết; phát hiện gói bịa, lệnh ẩn và bí mật bị lộ; chạy agent trong script/CI có rào chắn; dùng MCP an toàn; đo năng suất và chi phí thật; vận hành quy trình nhóm có AI và kể lại kinh nghiệm khi phỏng vấn.',
    requirements: 'Biết lập trình cơ bản (JavaScript/TypeScript là tốt nhất), dùng được terminal và Git ở mức commit/push. Chưa cần biết gì về AI. Nên học trước khoá Git và Node.js.',
    documentsNote: 'Tài liệu chính: docs.claude.com (Claude Code) • docs.github.com/copilot • modelcontextprotocol.io • OWASP Top 10 for LLM Applications • github.com/gitleaks/gitleaks. Model, giá và giới hạn đổi nhanh — mỗi bài ghi mốc thời gian đã kiểm. Tài nguyên tra cứu: Từ điển lệnh AI & đồ nghề dev (/tu-dien-lenh/nhom/ai-dev) để tra nhanh cú pháp, ví dụ bấm là chép, output mẫu và lỗi hay gặp • Từ điển lệnh đầy đủ (/tu-dien-lenh) cho hơn 700 lệnh Linux, macOS, Windows, git, docker, cloud.',
  },
  sections: [
    [s00, s00b, q0], [s01, q1], [s02, q2], [s03, q3], [s04, q4], [s05, q5], [s06, q6], [s07, q7], [s08, q8], [s09, q9],
    [s10, s10b, s10c, s10d, s10e], [s11, s11b, s11c], [s12, s12b, s12c],
  ].map((soan, n) => soan.reduce(ghep, K[n])),
};
