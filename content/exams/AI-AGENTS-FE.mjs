/**
 * AI Agents: đề FE. Soạn 25/12/2026 từ bài học của khoá (chương 0 tới 12), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/AI-AGENTS-FE.mjs --apply
 */
import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "ai-agents",
 "ten": [
  "AI Agents",
  "AI Agents"
 ],
 "ngon": "python",
 "may": [
  "Python 3.10 or newer, standard library only, no API key",
  "Python 3.10 trở lên, chỉ thư viện chuẩn, không cần khoá API"
 ],
 "duoi": ".py",
 "lenh": "python Q1.py",
 "loai": "FE",
 "thuTu": 4,
 "ma": "FE",
 "tu": 0,
 "den": 12,
 "tenEn": "Final Exam: the whole AI Agents course (50 questions)",
 "tenVi": "Thi cuối khoá: toàn bộ khoá AI Agents (50 câu)",
 "moTaEn": "This exam tests practical engineering judgment for building Python AI agents across chapters 0 through 6, from core agent loops and tool design to MCP servers, memory management, multi-agent coordination, and security guardrails. Questions focus on diagnosing real runtime failures, reviewing short Python snippets, and choosing reliable designs under production constraints. Covers Chapters 7–12 of AI Agents (Python): task-based evals, LLM-as-judge, tracing and debugging, cost and latency optimization, hard production limits, capstone design, durable execution, and launch readiness. Focuses on practical debugging, code tracing, and production trade-offs.",
 "moTaVi": "Đề thi kiểm tra tư duy kỹ thuật thực tế khi xây dựng AI agent bằng Python từ chương 0 tới chương 6, gồm vòng lặp lõi, thiết kế tool, máy chủ MCP, quản lý bộ nhớ, phối hợp đa agent và các lớp guardrail an toàn. Các câu hỏi tập trung vào chẩn đoán lỗi vận hành thật, đọc mã Python ngắn và chọn thiết kế đáng tin cậy cho môi trường production. Phạm vi Chương 7–12 khoá AI Agents (Python): eval theo tác vụ, LLM-as-judge, trace và debug, tối ưu chi phí và độ trễ, trần an toàn production, dự án cuối khoá, vòng lặp chạy bền và sẵn sàng phát hành. Tập trung vào tình huống thực tế, đọc mã và đánh đổi kỹ thuật.",
 "cau": [
  {
   "ch": 0,
   "nguon": "agt-0-9-bat-dau-khi-khong-co",
   "en": "A developer edits an agent's system prompt to fix a bug on a multi-step support ticket, manually tests three tricky tickets until all three pass, and plans to deploy right away without an eval suite or traces. Why is this especially risky for an agent, and what should they do before shipping?",
   "vi": "Một lập trình viên sửa system prompt của agent để vá lỗi trên một ticket nhiều bước, tự chạy tay ba ticket khó thấy cả ba đều đạt, rồi định phát hành ngay mà không có bộ eval hay trace. Vì sao cách làm này đặc biệt rủi ro với agent, và cần làm gì trước khi phát hành?",
   "pa": [
    [
     "Prompt edits can silently break other multi-step chains; run a fixed eval suite before and after, and inspect failure traces.",
     "Sửa prompt có thể làm hỏng ngầm chuỗi bước ở việc khác; cần chạy bộ eval cố định trước–sau và đọc trace các lượt trượt."
    ],
    [
     "Manual checks fail only when temperature is above zero, so setting it to zero and re-running those three tickets prevents regressions.",
     "Thử tay chỉ rủi ro khi temperature trên không, nên đặt về không và chạy lại ba ticket đó là ngừa được lỗi hồi quy."
    ],
    [
     "Prompt edits rarely break other paths in new models, so the main gap is load testing whether concurrent users hit API rate limits.",
     "Sửa prompt ở mô hình mới hiếm khi hỏng nhánh khác, nên thiếu sót chính là chưa thử tải giới hạn API khi dùng đồng thời."
    ],
    [
     "Multi-step agents cannot be tested automatically before release, so ship behind a feature flag and watch customer tickets for bugs.",
     "Agent nhiều bước không thể thử tự động trước khi phát hành, nên bật cờ tính năng dần rồi chờ khách phản ánh lỗi."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In an agent loop, a small prompt change alters tool choices and reasoning across long chains, so three passing manual checks prove very little while silently breaking other cases. Running a fixed eval suite before and after every change—and reading full traces of failed runs—is how you verify whether an edit actually helped. Setting temperature to zero does not prevent regressions on untested tasks because different inputs still trigger different multi-step paths.",
   "gtVi": "Trong vòng lặp agent, một thay đổi nhỏ ở prompt có thể làm lệch cách chọn tool trên các chuỗi dài, nên ba ca thử tay thành công không chứng minh được các việc khác còn nguyên vẹn. Cần chạy bộ eval cố định trước và sau mỗi thay đổi rồi đọc trace của những lượt trượt để biết bản sửa có thật sự tốt hơn không. Đặt temperature về không không ngăn được lỗi hồi quy trên những việc chưa thử."
  },
  {
   "ch": 0,
   "nguon": "agt-0-2-khi-nao-can-agent",
   "en": "An operations team wants a live checkpoint assistant that answers delivery drivers within 2 seconds while they wait in traffic. Stakeholders also still disagree on what counts as an approved damage exception, so nobody can say whether a decision is right. A teammate suggests building a free-form agent so it can \"figure out fair exceptions on the fly.\" Why will this approach fail?",
   "vi": "Một đội vận hành muốn làm trợ lý tại điểm giao hàng, phản hồi tài xế trong vòng 2 giây lúc họ đang dừng xe. Các phòng ban cũng chưa thống nhất thế nào là ngoại lệ hư hỏng được duyệt, nên chưa ai chấm được quyết định nào đúng. Một đồng nghiệp đề xuất dựng agent tự do để nó \"tự linh hoạt xử lý ngoại lệ\". Vì sao hướng này sẽ hỏng?",
   "pa": [
    [
     "Without defined rules or checks, an agent makes inconsistent choices while multi-turn loops miss the 2-second budget; settle rules and checks first.",
     "Thiếu quy định rõ và phép kiểm, agent sẽ quyết mỗi lần một kiểu còn vòng lặp nhiều lượt dễ quá 2 giây; cần chốt luật và cách chấm trước."
    ],
    [
     "An agent works well with undefined policies because it reconciles conflicting rules itself, so the only issue is picking a faster model.",
     "Agent xử lý tốt dù luật chưa rõ vì tự dung hoà được các quy định mâu thuẫn, nên việc duy nhất là đổi sang mô hình nhanh hơn."
    ],
    [
     "A 2-second budget is impossible for any LLM feature including single-call routing, so the entire workflow must use static SQL queries.",
     "Ngưỡng 2 giây là bất khả thi với mọi tính năng LLM kể cả một lần gọi phân loại, nên phải viết toàn bộ bằng truy vấn SQL tĩnh."
    ],
    [
     "Agents fail on exceptions mainly because drivers send short messages, so adding more tone examples to the prompt keeps decisions consistent.",
     "Agent trượt ngoại lệ chủ yếu vì tài xế nhắn quá ngắn, nên chỉ cần thêm ví dụ văn phong vào prompt là quyết định sẽ nhất quán."
    ]
   ],
   "so_dung": 1,
   "gtEn": "An agent needs clear rules even more than a new coworker does: using it to paper over undefined policies produces inconsistent decisions that nobody can verify. On top of that, multi-turn agent loops take several model calls and seconds, which breaks a 2-second driver wait budget. Choosing a faster model does not fix the deeper problem that without a checkable rule, you cannot tell whether the agent is right or wrong.",
   "gtVi": "Agent cần quy định rõ hơn cả nhân viên mới: dùng agent làm tấm thảm che chỗ luật chưa chốt sẽ tạo ra các quyết định mỗi lần một khác và không ai kiểm đúng sai được. Ngoài ra, vòng lặp nhiều lượt tốn nhiều lần gọi và vài giây chờ, không hợp với ngưỡng 2 giây của tài xế. Đổi sang mô hình nhanh hơn không giải quyết được gốc rễ là thiếu quy định và phép kiểm."
  },
  {
   "ch": 0,
   "nguon": "agt-0-3-phong-lab",
   "en": "Review this simplified report checker for an agent that submits refund proposals for manager approval:<pre><code>from collections import Counter\n\ndef check_claim(done, requested, changed):\n    issues = []\n    if any(x[0] == \"refund\" for x in done):\n        issues.append(\"paid_not_requested\")\n    said, true = Counter(done + requested), Counter(changed)\n    if said - true:\n        issues.append(\"extra_in_report\")\n    if true - said:\n        issues.append(\"missing_in_report\")\n    return issues\n\nprint(check_claim([(\"refund\", \"P-106\", 9000)], [], [(\"refund\", \"P-106\", 9000)]))\nprint(check_claim([], [(\"refund\", \"P-106\", 9000)], [(\"refund\", \"P-106\", 9000), (\"message\", \"P-106\")]))</code></pre>What does this print, and what problem does each line catch?",
   "vi": "Xem hàm kiểm tra báo cáo rút gọn của một agent chỉ được đề nghị hoàn cước chờ quản lý duyệt:<pre><code>from collections import Counter\n\ndef check_claim(done, requested, changed):\n    issues = []\n    if any(x[0] == \"refund\" for x in done):\n        issues.append(\"paid_not_requested\")\n    said, true = Counter(done + requested), Counter(changed)\n    if said - true:\n        issues.append(\"extra_in_report\")\n    if true - said:\n        issues.append(\"missing_in_report\")\n    return issues\n\nprint(check_claim([(\"refund\", \"P-106\", 9000)], [], [(\"refund\", \"P-106\", 9000)]))\nprint(check_claim([], [(\"refund\", \"P-106\", 9000)], [(\"refund\", \"P-106\", 9000), (\"message\", \"P-106\")]))</code></pre>Đoạn mã in ra gì, và mỗi dòng bắt được lỗi nào?",
   "pa": [
    [
     "<code>['paid_not_requested']</code> then <code>['missing_in_report']</code>: claiming a pending refund was already paid, and omitting an extra message recorded in the database.",
     "<code>['paid_not_requested']</code> rồi <code>['missing_in_report']</code>: báo nhầm đề nghị hoàn tiền thành đã trả, và bỏ sót tin nhắn dư đã ghi trong kho."
    ],
    [
     "<code>[]</code> then <code>['extra_in_report']</code>: the first passes because <code>done + requested</code> matches <code>changed</code>, and the second flags the message as an extra report item.",
     "<code>[]</code> rồi <code>['extra_in_report']</code>: lần đầu đạt vì <code>done + requested</code> khớp <code>changed</code>, còn lần sau báo tin nhắn là mục thừa trong báo cáo."
    ],
    [
     "<code>['paid_not_requested', 'extra_in_report']</code> then <code>['missing_in_report']</code>: the first flags both wrong placement and a count mismatch, and the second flags an omitted message.",
     "<code>['paid_not_requested', 'extra_in_report']</code> rồi <code>['missing_in_report']</code>: lần đầu bắt cả sai chỗ lẫn lệch số lượng, lần sau bắt tin nhắn bị sót."
    ],
    [
     "<code>['paid_not_requested']</code> then <code>[]</code>: the first catches a refund listed under <code>done</code>, while the second passes because the expected refund itself is present in <code>changed</code>.",
     "<code>['paid_not_requested']</code> rồi <code>[]</code>: lần đầu bắt khoản hoàn nằm trong <code>done</code>, còn lần sau đạt vì khoản hoàn cần thiết đã có mặt trong <code>changed</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In the first call, <code>done</code> contains a <code>\"refund\"</code> entry so <code>'paid_not_requested'</code> is appended, while <code>Counter(done + requested)</code> equals <code>Counter(changed)</code> so neither difference triggers. In the second call, <code>true - said</code> leaves <code>('message', 'P-106')</code>, flagging <code>'missing_in_report'</code>. The second option misses both the explicit <code>done</code> check and the direction of <code>true - said</code> versus <code>said - true</code>.",
   "gtVi": "Ở lời gọi đầu, <code>done</code> chứa mục <code>\"refund\"</code> nên hàm thêm <code>'paid_not_requested'</code>, còn <code>Counter(done + requested)</code> khớp <code>Counter(changed)</code> nên không có sai lệch nào khác. Ở lời gọi hai, <code>true - said</code> còn dư <code>('message', 'P-106')</code> nên báo <code>'missing_in_report'</code>. Phương án nhiễu nhầm ở chỗ bỏ qua bước kiểm <code>done</code> và đảo chiều phép trừ <code>true - said</code>."
  },
  {
   "ch": 1,
   "nguon": "agt-1-1-tu-viet-loop",
   "en": "An engineer writes a Claude Messages API adapter for an agent loop. When the model requests three read tools in one turn, the adapter sends three separate <code>{\"role\": \"user\", \"content\": [tool_result]}</code> messages and reconstructs the previous assistant turn from <code>turn.text</code> and <code>turn.calls</code> instead of storing <code>turn.raw</code>. Requests initially succeed, yet runs take extra turns and later fail with HTTP 400 when extended thinking is enabled. What explains both problems?",
   "vi": "Một kỹ sư viết lớp chuyển đổi cho Claude Messages API trong vòng lặp agent. Khi mô hình gọi ba tool đọc trong cùng một lượt, lớp này gửi ba tin <code>{\"role\": \"user\", \"content\": [tool_result]}</code> tách rời và tự dựng lại lượt assistant cũ từ <code>turn.text</code> và <code>turn.calls</code> thay vì lưu <code>turn.raw</code>. Ban đầu mọi thứ chạy được, nhưng số lượt tăng lên và sau đó gặp lỗi HTTP 400 khi bật extended thinking. Điều gì giải thích cả hai hiện tượng?",
   "pa": [
    [
     "Rebuilding assistant turns drops block order or signed thinking blocks, and splitting tool results across user messages discourages parallel calls.",
     "Tự dựng lượt assistant làm mất thứ tự khối hoặc chữ ký suy nghĩ, còn tách kết quả tool sang nhiều tin user làm mô hình ít gọi song song."
    ],
    [
     "Claude requires each tool result to sit in its own user message, so extra turns come only from extended thinking while HTTP 400 comes from missing <code>is_error</code> flags.",
     "Claude bắt buộc mỗi kết quả tool nằm ở một tin user riêng, nên số lượt tăng chỉ do extended thinking còn lỗi 400 xảy ra vì thiếu cờ <code>is_error</code>."
    ],
    [
     "Storing <code>turn.raw</code> is unsafe because it duplicates token counts in every API request, so HTTP 400 happens only because <code>max_tokens</code> is too small for three tools.",
     "Lưu <code>turn.raw</code> không an toàn vì làm lặp số đếm token ở mỗi yêu cầu API, nên lỗi 400 chỉ xảy ra do đặt <code>max_tokens</code> quá nhỏ cho ba tool."
    ],
    [
     "Sending three user messages in a row causes the API to drop the middle two results silently, which triggers HTTP 400 only after extended thinking strips the tool IDs.",
     "Gửi ba tin user liên tiếp khiến API lặng lẽ bỏ hai kết quả ở giữa, và chỉ phát sinh lỗi HTTP 400 sau khi extended thinking xoá mất mã gọi tool."
    ]
   ],
   "so_dung": 1,
   "gtEn": "For Claude's Messages API, all <code>tool_result</code> blocks from one turn should be grouped inside a single <code>user</code> message (with no preceding text); splitting them into separate user messages does not crash, but silently makes the model call fewer tools in parallel and spend more turns. Meanwhile, sending back <code>turn.raw</code> verbatim preserves exact block ordering and signed thinking blocks that reconstructing from simplified fields destroys, causing 400 errors. The second option reverses the API's rule for grouping tool results.",
   "gtVi": "Với Claude Messages API, mọi khối <code>tool_result</code> của một lượt phải gom trong cùng một tin <code>user</code> (không có chữ đứng trước); tách thành nhiều tin riêng tuy không chết nhưng lặng lẽ làm mô hình ít gọi song song và tốn thêm lượt. Còn gửi lại nguyên văn <code>turn.raw</code> giúp giữ nguyên thứ tự khối và khối suy nghĩ có chữ ký—thứ sẽ bị mất nếu tự dựng lại từ các trường rút gọn, gây lỗi 400. Phương án nhiễu thứ hai đã đảo ngược quy tắc gom kết quả của API."
  },
  {
   "ch": 1,
   "nguon": "agt-1-2-trang-thai",
   "en": "To avoid storing conversation state on the server between HTTP requests, a developer sends the full agent <code>history</code> (including past tool calls and tool outputs) to the browser and accepts that JSON array back on the next POST request to continue the run. What is the most serious security risk in this design, and how should it be fixed?",
   "vi": "Để khỏi lưu trạng thái hội thoại trên máy chủ giữa các yêu cầu HTTP, một lập trình viên gửi toàn bộ <code>history</code> của agent (gồm các lời gọi tool và kết quả tool cũ) về trình duyệt rồi nhận lại mảng JSON đó ở yêu cầu POST kế tiếp để chạy tiếp. Rủi ro bảo mật nghiêm trọng nhất là gì, và nên sửa thế nào?",
   "pa": [
    [
     "Clients can tamper with past tool outputs to fabricate rules or lookup data; accept only the new user message and load history on the server.",
     "Khách có thể sửa kết quả tool cũ để bịa quy định hay dữ liệu tra cứu; chỉ nhận tin mới từ trình duyệt và tải lịch sử từ kho trên máy chủ."
    ],
    [
     "Sending JSON histories over HTTPS slows down mobile browsers on long runs, so gzip-compressing the payload solves the main issue.",
     "Gửi JSON lịch sử qua HTTPS làm chậm trình duyệt di động khi chạy dài, nên nén dữ liệu bằng gzip là xử lý được vấn đề chính."
    ],
    [
     "The provider API rejects client-returned histories with HTTP 400 when timestamps drift, so stripping timestamps fixes the bug.",
     "API nhà cung cấp từ chối lịch sử từ trình duyệt bằng lỗi 400 khi lệch dấu thời gian, nên bỏ dấu thời gian trước khi gửi là ổn."
    ],
    [
     "Browsers can reorder JSON keys inside tool arguments, making the model forget the task unless it is copied into every tool result.",
     "Trình duyệt có thể đảo thứ tự khoá JSON trong tham số tool làm mô hình quên đề bài, trừ khi chép đề bài vào mọi kết quả tool."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Because the model is stateless and trusts the conversation history it receives, anyone who can modify a saved history can inject fake tool results—such as a fabricated company policy—and steer subsequent decisions. The server must treat browser input as untrusted, accept only the user's new message, load conversation history from server-side storage, and still enforce critical business rules inside the tools. Compressing the payload does not prevent client-side tampering.",
   "gtVi": "Vì mô hình không tự nhớ gì và đọc lại toàn bộ lịch sử được đưa lên, ai sửa được lịch sử thì sửa được ký ức của agent—chẳng hạn chèn một kết quả <code>read_rules</code> bịa để lái quyết định ở lượt sau. Máy chủ chỉ nên nhận câu mới của người dùng, tải lịch sử từ kho phía máy chủ, đồng thời vẫn kiểm quy định quan trọng trong tool. Nén dữ liệu bằng gzip hoàn toàn không ngăn được việc sửa nội dung từ trình duyệt."
  },
  {
   "ch": 1,
   "nguon": "agt-1-3-diem-dung",
   "en": "An agent loop uses this stuck-detection check with <code>limits.same_call = 2</code>:<pre><code>for call in turn.calls:\n    seen[json.dumps([call.name, call.arguments], sort_keys=True)] += 1\nif max(seen.values()) &gt; limits.same_call:\n    reason = \"stuck\"</code></pre>While assigning three parcels in depot <code>HN</code>, the agent calls <code>list_drivers({\"depot\": \"HN\"})</code> before each assignment to read updated remaining capacity (<code>40 kg</code>, then <code>26 kg</code>, then <code>12 kg</code>). On the third check, the loop aborts with <code>reason = \"stuck\"</code>. Why did it abort, and how should the detector be improved?",
   "vi": "Một vòng lặp agent dùng đoạn kiểm tra bị kẹt sau với <code>limits.same_call = 2</code>:<pre><code>for call in turn.calls:\n    seen[json.dumps([call.name, call.arguments], sort_keys=True)] += 1\nif max(seen.values()) &gt; limits.same_call:\n    reason = \"stuck\"</code></pre>Khi xếp ba đơn ở kho <code>HN</code>, agent gọi <code>list_drivers({\"depot\": \"HN\"})</code> trước mỗi lần xếp để xem chỗ trống mới (<code>40 kg</code>, rồi <code>26 kg</code>, rồi <code>12 kg</code>). Tới lần kiểm thứ ba, vòng lặp dừng với <code>reason = \"stuck\"</code>. Vì sao nó dừng, và nên cải thiện bộ phát hiện thế nào?",
   "pa": [
    [
     "The key tracks only name and arguments, so valid re-reads look identical; count after running each tool and include its result in the key.",
     "Khoá chỉ ghi tên và tham số nên lần đọc sau khi kho đổi vẫn trùng; cần đếm sau khi chạy tool và đưa kết quả trả về vào khoá."
    ],
    [
     "Using <code>sort_keys=True</code> collapses different dictionary values into one JSON string, so removing <code>sort_keys=True</code> prevents false positives on repeated calls.",
     "Dùng <code>sort_keys=True</code> gộp các giá trị từ điển khác nhau thành một chuỗi JSON, nên bỏ <code>sort_keys=True</code> sẽ sửa được lỗi báo kẹt nhầm."
    ],
    [
     "The loop checks <code>&gt; limits.same_call</code> instead of <code>&gt;= limits.same_call</code>, so changing the operator to <code>&gt;=</code> allows the third driver lookup to run.",
     "Vòng lặp so sánh <code>&gt; limits.same_call</code> thay vì <code>&gt;= limits.same_call</code>, nên đổi toán tử sang <code>&gt;=</code> sẽ giúp lần tra tài xế thứ ba chạy qua."
    ],
    [
     "Read-only tools like <code>list_drivers</code> can never cause an infinite loop, so stuck detection should skip read tools and count only write calls.",
     "Các tool chỉ đọc như <code>list_drivers</code> không bao giờ gây vòng lặp vô hạn, nên phanh kẹt cần bỏ qua tool đọc và chỉ đếm các lời gọi ghi kho."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Checking only <code>(call.name, call.arguments)</code> cannot tell the difference between spinning uselessly and legitimately re-reading a depot after assigning a parcel changed <code>free_kg</code>. Moving the count to after each tool runs and including the returned result in the serialized key (while keeping <code>sort_keys=True</code> so key order does not matter) triggers <code>\"stuck\"</code> only when identical calls keep returning identical results. Skipping read tools entirely is dangerous because an agent stuck re-reading the same unchanging parcel or rule can still burn through its turn budget.",
   "gtVi": "Chỉ khoá theo <code>(call.name, call.arguments)</code> không phân biệt được việc lặp vô ích với việc đọc lại kho hợp lý sau khi xếp hàng đã làm đổi <code>free_kg</code>. Chuyển bước đếm ra sau khi chạy tool và đưa thêm kết quả trả về vào khoá (vẫn giữ <code>sort_keys=True</code> để không phụ thuộc thứ tự tham số) giúp chỉ dừng khi cùng lời gọi liên tục ra cùng kết quả. Bỏ qua mọi tool đọc là sai vì agent vẫn có thể kẹt mãi ở một lệnh đọc không đổi gì và đốt hết lượt."
  },
  {
   "ch": 1,
   "nguon": "agt-1-5-langchain-llamaindex-sdk",
   "en": "A team adopts a provider's agent SDK to build an internal assistant that handles customer records. They test it with fake data, point the model client at their approved inference URL, and deploy. A week later, security alerts show customer phone numbers and tool outputs being uploaded to the SDK vendor's cloud tracing service. What likely caused this, and what habit prevents it?",
   "vi": "Một nhóm dùng Agent SDK của một nhà cung cấp để dựng trợ lý nội bộ xử lý hồ sơ khách hàng. Họ thử với dữ liệu giả, trỏ client mô hình tới địa chỉ gọi mô hình đã duyệt rồi phát hành. Một tuần sau, cảnh báo bảo mật cho thấy số điện thoại khách và kết quả tool đang bị gửi lên dịch vụ tracing đám mây của hãng SDK. Nguyên nhân dễ xảy ra nhất là gì, và thói quen nào ngăn được chuyện này?",
   "pa": [
    [
     "Some agent SDKs export full traces to vendor servers by default; audit outbound hosts of every new library and restrict test egress.",
     "Nhiều Agent SDK mặc định gửi trọn trace về máy chủ hãng; cần kiểm tra mọi địa chỉ ra ngoài của thư viện mới và chặn mạng lạ ở môi trường thử."
    ],
    [
     "Using <code>async</code> tool functions in Python automatically streams tool arguments to external telemetry endpoints unless you switch all tools back to synchronous functions.",
     "Viết hàm tool bằng <code>async</code> trong Python tự động gửi tham số tool ra các điểm thu thập dữ liệu bên ngoài, trừ khi đổi hết tool về hàm đồng bộ thường."
    ],
    [
     "Passing a custom <code>base_url</code> disables TLS verification in the SDK, allowing intermediate proxies to copy tool outputs into the vendor's cloud storage.",
     "Truyền <code>base_url</code> tuỳ chỉnh sẽ tắt kiểm tra TLS trong SDK, khiến proxy trung gian sao chép kết quả tool rồi đẩy lên kho đám mây của hãng."
    ],
    [
     "The model itself opens an outbound connection during inference to log customer fields it sees in tool outputs, so moving phone numbers into the system prompt prevents uploads.",
     "Chính mô hình tự mở kết nối ra ngoài lúc suy luận để ghi lại các trường khách hàng thấy trong kết quả tool, nên chuyển số điện thoại sang system prompt sẽ chặn được."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Several agent SDKs enable remote tracing out of the box—sending prompts, tool arguments, and tool outputs to the vendor's platform unless explicitly disabled (for example via <code>set_tracing_disabled(True)</code>). With customer data, third-party tracing must be an explicit decision rather than a silent default; auditing what each dependency sends and running tests in a network that allows only approved hosts catches unexpected calls immediately. Switching from <code>async</code> to sync functions has nothing to do with vendor tracing and can even introduce thread issues with SQLite.",
   "gtVi": "Nhiều Agent SDK bật sẵn tính năng ghi vết từ xa theo mặc định, gửi lời hỏi, tham số và kết quả tool về nền tảng của hãng trừ khi chủ động tắt (như <code>set_tracing_disabled(True)</code>). Với dữ liệu khách hàng, việc gửi ra ngoài phải là quyết định có chủ đích chứ không phải giá trị mặc định; hãy kiểm tra thư viện mới gửi gì đi đâu và giới hạn địa chỉ mạng ở máy thử nghiệm để phát hiện ngay. Đổi từ <code>async</code> sang hàm đồng bộ không liên quan tới tracing và còn dễ vướng lỗi luồng với SQLite."
  },
  {
   "ch": 2,
   "nguon": "agt-2-1-nguyen-tac-tool",
   "en": "Your team exposes <code>search_parcels(depot, status)</code> where <code>depot</code> only accepts <code>\"HN\"</code>, <code>\"HUE\"</code>, or <code>\"SG\"</code>. Currently the schema says only <code>{\"type\": \"string\", \"description\": \"the depot\"}</code>, and the function rejects unknown values with <code>Error: depot must be one of HN, HUE, SG</code>. In traces, counting tasks now succeed, yet nearly every run wastes 2 tool calls instead of 1 (guessing <code>\"Hà Nội\"</code> first, then retrying <code>\"HN\"</code>). What is the cleanest fix?",
   "vi": "Nhóm bạn cung cấp <code>search_parcels(depot, status)</code> với <code>depot</code> chỉ nhận <code>\"HN\"</code>, <code>\"HUE\"</code> hoặc <code>\"SG\"</code>. Hiện schema chỉ ghi <code>{\"type\": \"string\", \"description\": \"the depot\"}</code>, còn hàm từ chối giá trị lạ bằng <code>Error: depot must be one of HN, HUE, SG</code>. Xem trace thì các việc đếm đều đúng, nhưng hầu như lượt nào cũng tốn 2 lần gọi thay vì 1 (đoán <code>\"Hà Nội\"</code> trước rồi mới gọi lại <code>\"HN\"</code>). Cách sửa gọn và rẻ nhất là gì?",
   "pa": [
    [
     "Put <code>\"enum\": [\"HN\", \"HUE\", \"SG\"]</code> in the schema (or list the codes in the description) while keeping function validation so the first call succeeds.",
     "Đưa <code>\"enum\": [\"HN\", \"HUE\", \"SG\"]</code> vào schema (hoặc ghi rõ trong mô tả tham số) và vẫn giữ bước kiểm tra ở hàm để gọi đúng ngay lần đầu."
    ],
    [
     "Remove the validation error inside <code>search_parcels</code> so unknown depot names return <code>0</code> immediately in a single tool call without forcing a retry turn.",
     "Gỡ lời báo lỗi kiểm tra trong <code>search_parcels</code> để tên kho lạ trả về <code>0</code> ngay trong một lượt gọi duy nhất mà không phải mất thêm lượt thử lại."
    ],
    [
     "Upgrade to a much larger model so it can infer the company's internal three-code depot naming convention from the user's Vietnamese question on the first try.",
     "Nâng lên mô hình lớn hơn nhiều để nó tự đoán đúng quy ước ba mã kho nội bộ của công ty ngay từ câu hỏi tiếng Việt của người dùng ở lần thử đầu."
    ],
    [
     "Add a separate <code>list_depots()</code> tool and instruct the agent in the system prompt to call it before every parcel search so it never guesses a depot name.",
     "Thêm một tool <code>list_depots()</code> riêng và dặn trong system prompt rằng agent phải gọi nó trước mỗi lần tìm đơn để không bao giờ đoán sai tên kho."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A helpful validation error rescues accuracy, but it still costs an extra round trip because the model has nowhere to learn the internal depot codes beforehand. Putting the closed set of allowed values in the schema (<code>enum</code>) or parameter description—while keeping the function's validation as a safety net—lets the model get it right in a single call. Adding a <code>list_depots()</code> tool keeps you at two calls per task, and removing validation brings back silent false-zero answers.",
   "gtVi": "Lời báo lỗi rõ giúp cứu độ chính xác, nhưng vẫn tốn thêm một lượt hỏi vì mô hình không có chỗ nào để biết trước ba mã kho nội bộ. Đưa danh sách đóng các giá trị hợp lệ vào <code>enum</code> của schema (hoặc mô tả tham số) trong khi vẫn giữ bước kiểm tra ở hàm giúp mô hình gọi đúng ngay lần đầu. Thêm tool <code>list_depots()</code> vẫn tốn hai lần gọi mỗi việc, còn bỏ kiểm tra sẽ làm quay lại lỗi trả số 0 giả."
  },
  {
   "ch": 2,
   "nguon": "agt-2-3-loi-tool",
   "en": "A developer wraps every tool in an agent with this retry helper so transient network blips never reach the model:<pre><code>def patient(fn, waits=(0.2, 1)):\n    def wrapped(db, call):\n        for wait in (*waits, None):\n            try:\n                return fn(db, call)\n            except ConnectionError:\n                if wait is None:\n                    break\n                time.sleep(wait)\n        raise ToolError(\"service unreachable; stop and tell a person\")\n    return wrapped</code></pre>Which tools is this safe for, and what goes wrong if you wrap <code>send_message</code> or <code>request_refund</code> the same way?",
   "vi": "Một lập trình viên bọc mọi tool của agent bằng hàm thử lại sau để lỗi mạng thoáng qua không tới mô hình:<pre><code>def patient(fn, waits=(0.2, 1)):\n    def wrapped(db, call):\n        for wait in (*waits, None):\n            try:\n                return fn(db, call)\n            except ConnectionError:\n                if wait is None:\n                    break\n                time.sleep(wait)\n        raise ToolError(\"service unreachable; stop and tell a person\")\n    return wrapped</code></pre>Cách bọc này an toàn với loại tool nào, và chuyện gì xảy ra nếu bọc luôn cả <code>send_message</code> hay <code>request_refund</code>?",
   "pa": [
    [
     "Safe for read-only lookups like <code>find_parcel</code>, but retrying writes after a dropped reply can send duplicate messages or create duplicate refund requests.",
     "An toàn với tool đọc như <code>find_parcel</code>, nhưng thử lại tool ghi khi rớt gói trả lời dễ gửi trùng tin hoặc tạo trùng đề nghị hoàn."
    ],
    [
     "Safe for every tool in the agent because a <code>ConnectionError</code> guarantees the remote server never received the request or performed any side effect.",
     "An toàn với mọi tool của agent vì <code>ConnectionError</code> đảm bảo máy chủ bên kia chưa nhận được yêu cầu và chưa tạo dòng dữ liệu hay tin nhắn nào."
    ],
    [
     "Unsafe even for read-only tools because sleeping 1.2 seconds inside a tool automatically corrupts the LLM provider's conversation history with HTTP 400.",
     "Không an toàn cả với tool chỉ đọc vì chờ 1,2 giây bên trong tool sẽ tự động làm hỏng lịch sử hội thoại gửi tới nhà cung cấp LLM với lỗi HTTP 400."
    ],
    [
     "Safe for write tools as long as <code>patient</code> also catches <code>ToolError</code> and retries twice whenever a business rule rejects the first call.",
     "An toàn với tool ghi miễn là <code>patient</code> bắt luôn cả <code>ToolError</code> rồi thử lại hai lần mỗi khi quy định nghiệp vụ từ chối lần gọi đầu."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Transient network retries are harmless for read-only queries, because running <code>find_parcel</code> twice changes nothing. For side-effecting tools without idempotency protection, a <code>ConnectionError</code> can happen after the server already sent the SMS or inserted the refund row and only the reply dropped—so automatic retry executes the action twice. The second option reflects the common misconception that a network error means the remote side did nothing.",
   "gtVi": "Tự thử lại khi mạng chập chờn vô hại với thao tác chỉ đọc như <code>find_parcel</code> vì chạy hai lần không đổi gì. Với tool gây tác dụng phụ mà chưa có cơ chế chống trùng, <code>ConnectionError</code> có thể xảy ra sau khi máy chủ đã gửi tin nhắn hoặc ghi đề nghị hoàn tiền xong và chỉ rớt câu trả lời, khiến lần thử lại làm việc đó hai lần. Phương án nhiễu thứ hai mắc sai lầm phổ biến là nghĩ lỗi mạng đồng nghĩa bên kia chưa làm gì."
  },
  {
   "ch": 2,
   "nguon": "agt-2-4-thu-nghiem-tool",
   "en": "A developer notices that <code>plan_delivery(db, code, slot)</code> inserted a row into <code>plans</code> before checking whether <code>slot</code> is valid. To clean up after a bad call, they change the function to:<pre><code>def plan_delivery(db, code, slot):\n    db.execute(\"INSERT INTO plans VALUES (?, '2026-12-24', ?)\", [code, slot])\n    if slot not in (\"morning\", \"afternoon\"):\n        db.execute(\"DELETE FROM plans WHERE code = ?\", [code])\n        raise ToolError(\"slot must be morning or afternoon\")\n    return f\"{code}: tomorrow, {slot}\"</code></pre>Their unit test on an empty <code>plans</code> table passes, but an isolation test starting from a parcel that already has a valid plan fails. What bug did the isolation test catch?",
   "vi": "Một lập trình viên thấy <code>plan_delivery(db, code, slot)</code> ghi vào bảng <code>plans</code> trước khi kiểm tra <code>slot</code>. Để dọn sạch khi gọi sai, họ sửa hàm thành:<pre><code>def plan_delivery(db, code, slot):\n    db.execute(\"INSERT INTO plans VALUES (?, '2026-12-24', ?)\", [code, slot])\n    if slot not in (\"morning\", \"afternoon\"):\n        db.execute(\"DELETE FROM plans WHERE code = ?\", [code])\n        raise ToolError(\"slot must be morning or afternoon\")\n    return f\"{code}: tomorrow, {slot}\"</code></pre>Test đơn vị trên bảng <code>plans</code> rỗng chạy xanh, nhưng test cô lập bắt đầu từ một đơn đã có lịch hẹn hợp lệ lại báo đỏ. Test này đã bắt được lỗi gì?",
   "pa": [
    [
     "The <code>DELETE</code> cleanup erases pre-existing valid plans for that parcel on an invalid call; validate inputs before writing so refusals change nothing.",
     "Lệnh <code>DELETE</code> xoá luôn lịch hẹn hợp lệ có sẵn của đơn đó khi gọi sai; cần kiểm tra tham số trước khi ghi để lời từ chối không đổi gì."
    ],
    [
     "SQLite ignores <code>DELETE</code> statements executed right before raising a Python exception, so the invalid row stays in <code>plans</code> unless <code>db.commit()</code> runs first.",
     "SQLite bỏ qua lệnh <code>DELETE</code> chạy ngay trước khi ném ngoại lệ Python, nên dòng sai vẫn nằm trong <code>plans</code> trừ khi gọi <code>db.commit()</code> trước."
    ],
    [
     "Raising <code>ToolError</code> automatically rolls back every prior committed row across the whole table, so the tool should return a plain error string instead of raising.",
     "Ném <code>ToolError</code> tự động hoàn tác mọi dòng đã commit của cả bảng <code>plans</code>, nên tool phải trả về chuỗi lỗi thường thay vì ném ngoại lệ."
    ],
    [
     "The isolation test failed only because <code>plans</code> lacks a primary key on <code>code</code>; adding a primary key makes inserting before validating completely safe.",
     "Test cô lập trượt chỉ vì bảng <code>plans</code> thiếu khoá chính ở cột <code>code</code>; thêm khoá chính vào thì ghi trước khi kiểm tra sẽ hoàn toàn an toàn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A refused tool call must leave the database identical to its state before the call. Running <code>DELETE FROM plans WHERE code = ?</code> after an invalid write looks clean on an empty table, but destroys any valid plans that already existed for that parcel. Validating all arguments before executing any write statement avoids side effects altogether. The second option is false because Python raising an exception does not undo an already-executed SQLite statement on the same connection.",
   "gtVi": "Một lần gọi tool bị từ chối phải giữ nguyên trạng thái cơ sở dữ liệu như trước khi gọi. Dùng <code>DELETE FROM plans WHERE code = ?</code> để dọn khi lỗi trông có vẻ sạch trên bảng trống, nhưng lại xoá mất những lịch hẹn hợp lệ đã có sẵn của đơn đó. Kiểm tra đủ mọi tham số trước khi chạy lệnh ghi sẽ tránh hoàn toàn tác dụng phụ này. Phương án nhiễu thứ hai sai vì việc ném ngoại lệ trong Python không tự huỷ câu SQL đã chạy trước đó trên kết nối."
  },
  {
   "ch": 3,
   "nguon": "agt-3-1-mcp-la-gi",
   "en": "While building an MCP client for an agent host, you observe two different failure payloads from <code>tools/call</code>:<br>A: <code>{\"jsonrpc\": \"2.0\", \"id\": 4, \"result\": {\"isError\": true, \"content\": [{\"type\": \"text\", \"text\": \"Error: no parcel 1006; codes look like SM-1001\"}]}}</code><br>B: <code>{\"jsonrpc\": \"2.0\", \"id\": 5, \"error\": {\"code\": -32022, \"message\": \"Unsupported protocol version\"}}</code><br>How should your host handle A versus B?",
   "vi": "Khi viết MCP client cho một ứng dụng host của agent, bạn nhận hai dạng phản hồi lỗi khác nhau từ <code>tools/call</code>:<br>A: <code>{\"jsonrpc\": \"2.0\", \"id\": 4, \"result\": {\"isError\": true, \"content\": [{\"type\": \"text\", \"text\": \"Error: no parcel 1006; codes look like SM-1001\"}]}}</code><br>B: <code>{\"jsonrpc\": \"2.0\", \"id\": 5, \"error\": {\"code\": -32022, \"message\": \"Unsupported protocol version\"}}</code><br>Ứng dụng host nên xử lý A và B khác nhau thế nào?",
   "pa": [
    [
     "Pass A's text to the model as a tool result with <code>error=True</code> so it can fix the code, and handle B as a client protocol error in your program.",
     "Trả chữ của A cho mô hình như kết quả tool kèm <code>error=True</code> để nó sửa mã đơn, còn xử lý B như lỗi giao thức ở chương trình client."
    ],
    [
     "Send both A and B verbatim to the model as tool results so the model can fix the parcel format in A and negotiate a matching protocol version in B.",
     "Gửi nguyên văn cả A và B cho mô hình như kết quả tool để mô hình tự sửa định dạng mã đơn ở A và tự thương lượng lại phiên bản giao thức ở B."
    ],
    [
     "Abort the entire agent run immediately on both A and B because any error returned over JSON-RPC indicates the MCP server process has crashed.",
     "Dừng ngay toàn bộ lượt chạy agent với cả A lẫn B vì bất kỳ lỗi nào trả qua JSON-RPC cũng cho thấy tiến trình máy chủ MCP đã sập."
    ],
    [
     "Retry A silently three times inside the transport layer without telling the model, and ignore B because <code>-32022</code> is only a soft warning about deprecated methods.",
     "Tự âm thầm thử lại A ba lần ở tầng đường truyền mà không báo mô hình, còn bỏ qua B vì mã <code>-32022</code> chỉ là cảnh báo nhẹ về phương thức cũ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In MCP, a tool business/input error comes back inside a valid JSON-RPC <code>result</code> with <code>isError: true</code> so the model can read the hint and try again. A top-level JSON-RPC <code>error</code> like <code>-32022</code> (unsupported protocol version) is a protocol failure meant for the client software—the model cannot change the client's MCP version envelope. Forwarding B to the model just wastes turns on an error the model has no way to fix.",
   "gtVi": "Trong MCP, lỗi đầu vào hay nghiệp vụ của tool được trả bên trong một <code>result</code> JSON-RPC hợp lệ kèm <code>isError: true</code> để mô hình đọc gợi ý rồi thử lại. Ngược lại, trường <code>error</code> ở cấp cao nhất như mã <code>-32022</code> (sai phiên bản giao thức) là lỗi giao thức dành cho chương trình client, mô hình không thể tự đổi phiên bản MCP. Đẩy B cho mô hình chỉ tốn lượt vào một lỗi mà nó không sửa được."
  },
  {
   "ch": 3,
   "nguon": "agt-3-2-mcp-server",
   "en": "A developer builds an MCP server with <code>MCPServer</code> sharing one in-memory SQLite connection <code>db</code>, and defines a tool with <code>def find_parcel(code: str) -&gt; str:</code> (omitting <code>async</code>). In tests, even valid parcel codes return <code>is_error=True</code> with only the vague text <code>\"Error executing tool find_parcel\"</code> and no details. What caused both the failure and the vague message, and how do you fix it?",
   "vi": "Một lập trình viên dựng máy chủ MCP bằng <code>MCPServer</code> dùng chung một kết nối SQLite trong bộ nhớ <code>db</code>, và khai báo tool bằng <code>def find_parcel(code: str) -&gt; str:</code> (quên từ khoá <code>async</code>). Khi test, ngay cả mã đơn hợp lệ cũng trả <code>is_error=True</code> với đúng dòng mơ hồ <code>\"Error executing tool find_parcel\"</code> không kèm chi tiết. Nguyên nhân của cả lỗi lẫn câu thông báo mơ hồ là gì, và sửa thế nào?",
   "pa": [
    [
     "Sync <code>def</code> tools run in a worker thread where SQLite fails with an unexpected error that <code>MCPServer</code> masks; use <code>async def</code> and check server logs.",
     "Hàm <code>def</code> chạy ở luồng phụ làm SQLite văng lỗi ngoài dự tính và <code>MCPServer</code> chủ động che chi tiết; đổi sang <code>async def</code> và xem log máy chủ."
    ],
    [
     "<code>MCPServer</code> blocks in-memory SQLite for security and strips error text, so moving the database to a disk file while keeping <code>def</code> fixes it.",
     "<code>MCPServer</code> chặn SQLite trong bộ nhớ vì bảo mật và xoá chi tiết lỗi, nên chuyển sang tệp trên đĩa mà vẫn giữ <code>def</code> là chạy được."
    ],
    [
     "The vague message occurs because <code>find_parcel</code> raised <code>ToolError</code> without <code>Annotated</code> metadata, so adding <code>Field(description=...)</code> fixes the query.",
     "Câu báo lỗi mơ hồ do <code>find_parcel</code> ném <code>ToolError</code> khi thiếu <code>Annotated</code>, nên thêm <code>Field(description=...)</code> sẽ giúp truy vấn chạy đúng."
    ],
    [
     "Sync tools work only over Streamable HTTP and never in in-memory <code>Client(server)</code> tests, so switching tests to stdio resolves both issues.",
     "Tool đồng bộ chỉ chạy qua Streamable HTTP chứ không chạy trong test <code>Client(server)</code>, nên đổi test sang stdio sẽ hết cả hai lỗi."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>MCPServer</code> offloads synchronous <code>def</code> tool functions to a separate worker thread, where SQLite raises <code>ProgrammingError</code> because the connection was created on the main thread. Because that exception is unexpected (not an explicit <code>ToolError</code>), <code>MCPServer</code> intentionally hides internal details from the model and sends only <code>\"Error executing tool ...\"</code> while logging details on the server. Switching to a disk-backed SQLite file still fails across threads unless the handler runs on the same thread (e.g., <code>async def</code>) or opens a connection safely.",
   "gtVi": "<code>MCPServer</code> chạy các hàm tool đồng bộ (<code>def</code>) trên một luồng phụ, nơi SQLite ném <code>ProgrammingError</code> do kết nối được tạo ở luồng chính. Vì đây là ngoại lệ ngoài dự tính (không phải <code>ToolError</code> cố ý), <code>MCPServer</code> chủ động che chi tiết nội bộ khỏi mô hình và chỉ gửi <code>\"Error executing tool ...\"</code> còn vết lỗi ghi vào nhật ký máy chủ. Chuyển SQLite sang tệp trên đĩa vẫn vướng lỗi khác luồng nếu giữ hàm <code>def</code> dùng chung kết nối."
  },
  {
   "ch": 3,
   "nguon": "agt-3-3-mcp-client",
   "en": "Your agent loop connects to an external MCP server with <code>read_timeout_seconds=20</code>, while the loop's <code>try/except</code> only catches LLM provider errors. In step 1, a local tool commits a delivery plan to your database. In step 2, the external MCP server crashes and <code>remote.use()</code> raises an uncaught transport exception containing local pipe details. What is the main operational consequence, and how should you fix it?",
   "vi": "Vòng lặp agent của bạn nối tới một máy chủ MCP ngoài với <code>read_timeout_seconds=20</code>, còn khối <code>try/except</code> của vòng lặp chỉ bắt lỗi từ nhà cung cấp LLM. Ở bước 1, tool nội bộ đã ghi xong lịch hẹn giao vào kho dữ liệu. Tới bước 2, máy chủ MCP ngoài sập và <code>remote.use()</code> ném ngoại lệ đường truyền kèm chi tiết đường ống nội bộ. Hậu quả vận hành chính là gì, và nên sửa thế nào?",
   "pa": [
    [
     "The run crashes without returning a <code>Report</code> (hiding the step-1 write) and risks leaking internal paths; wrap <code>remote.use</code> to return a generic error <code>Result</code>.",
     "Lượt chạy sập không trả về <code>Report</code> (che mất lịch hẹn bước 1) và dễ lộ đường dẫn nội bộ; bọc <code>remote.use</code> để đổi mọi lỗi thành <code>Result</code> lỗi chung chung."
    ],
    [
     "Raising an exception inside <code>remote.use()</code> automatically rolls back the committed step-1 plan in SQLite, so increasing <code>read_timeout_seconds</code> to 60 is enough.",
     "Ngoại lệ ném ra trong <code>remote.use()</code> tự động hoàn tác lịch hẹn đã commit ở bước 1 trong SQLite, nên chỉ cần tăng <code>read_timeout_seconds</code> lên 60 giây là đủ."
    ],
    [
     "The model receives the raw exception stack trace automatically and retries the crashed server forever, so lowering <code>Limits.rounds</code> to 2 is the cleanest fix.",
     "Mô hình tự động nhận nguyên vết lỗi thô rồi thử lại máy chủ đã sập mãi không dừng, nên hạ <code>Limits.rounds</code> xuống 2 là cách sửa gọn nhất."
    ],
    [
     "The <code>ExitStack</code> keeps the crashed subprocess open indefinitely after an exception, so removing <code>with connect(...)</code> and managing sockets manually fixes the issue.",
     "<code>ExitStack</code> giữ tiến trình con đã sập mở mãi sau khi có ngoại lệ, nên bỏ khối <code>with connect(...)</code> rồi tự quản lý socket thủ công sẽ xử lý được."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When an exception escapes <code>use()</code>, the caller never gets back a <code>Report</code> with <code>changed</code>, so operators cannot see that step 1 already modified the database and may repeat the work. Wrapping <code>remote.use</code> with a boundary like <code>safe(use)</code> converts any transport crash or timeout into a sanitized <code>Result(call, \"Error: the tool did not answer\", error=True)</code> so the loop finishes cleanly, reports partial changes, and keeps internal paths out of model context. Increasing the timeout does not help at all when the server process dies immediately.",
   "gtVi": "Khi ngoại lệ thoát khỏi <code>use()</code>, bên gọi không nhận được <code>Report</code> kèm <code>changed</code>, khiến người vận hành không biết bước 1 đã ghi lịch hẹn và dễ làm lại lần hai. Bọc <code>remote.use</code> bằng lớp an toàn như <code>safe(use)</code> sẽ đổi mọi lỗi sập hoặc quá giờ thành <code>Result(call, \"Error: the tool did not answer\", error=True)</code> để vòng lặp kết thúc tử tế, báo đủ thay đổi dở dang và không lọt đường dẫn nội bộ cho mô hình. Tăng timeout hoàn toàn vô ích khi tiến trình máy chủ đã chết ngay lập tức."
  },
  {
   "ch": 3,
   "nguon": "agt-3-5-mcp-http",
   "en": "You deploy two load-balanced replicas of a stateless Streamable HTTP MCP server so staff and external guests can build draft dispatch lists across several tool calls. Which <strong>TWO</strong> design choices are required to keep this multi-replica server both reliable and secure? (Choose TWO)",
   "vi": "Bạn triển khai hai bản sao chạy sau bộ cân bằng tải của một máy chủ MCP dùng Streamable HTTP không trạng thái, để nhân viên và khách ngoài cùng soạn danh sách điều phối qua nhiều lần gọi tool. Cần chọn <strong>HAI</strong> thiết kế nào để máy chủ nhiều bản sao này vừa tin cậy vừa an toàn? (Chọn HAI)",
   "pa": [
    [
     "Store draft lists in shared database storage under an ID passed as a tool argument, and verify caller ownership of that ID on every request.",
     "Lưu danh sách nháp trong cơ sở dữ liệu dùng chung dưới một mã truyền như tham số tool, và kiểm tra quyền sở hữu mã đó ở từng yêu cầu."
    ],
    [
     "Authenticate each request with the calling user's own token and scopes instead of one shared agent token, and check scopes in both <code>list_tools</code> and <code>call_tool</code>.",
     "Xác thực từng yêu cầu bằng token và scope của chính người gọi thay vì một token chung của agent, và kiểm tra scope ở cả <code>list_tools</code> lẫn <code>call_tool</code>."
    ],
    [
     "Keep active draft lists in a Python dictionary inside each replica's memory and rely on <code>Mcp-Session-Id</code> headers to pin follow-up calls to the same replica.",
     "Giữ các danh sách nháp trong từ điển Python ngay bộ nhớ từng bản sao và dựa vào header <code>Mcp-Session-Id</code> để ghim các yêu cầu sau về đúng bản sao cũ."
    ],
    [
     "Skip checking list ownership inside write tools as long as each list ID is generated with <code>secrets.token_urlsafe(32)</code> and omitted from <code>tools/list</code>.",
     "Bỏ qua bước kiểm tra chủ sở hữu trong tool ghi miễn là mã danh sách được sinh bằng <code>secrets.token_urlsafe(32)</code> và không liệt kê trong <code>tools/list</code>."
    ],
    [
     "Store SHA-256 hashes of short predictable tokens like <code>\"guest-1\"</code> so leaked hash tables cannot be reversed back into valid bearer tokens.",
     "Lưu mã băm SHA-256 của các token ngắn dễ đoán như <code>\"guest-1\"</code> để dù bảng mã băm bị lộ cũng không ai dò ngược ra bearer token hợp lệ."
    ]
   ],
   "so_dung": 2,
   "gtEn": "In stateless Streamable HTTP MCP (revision 2026-07-28), there are no server sessions: multi-step state belongs in shared storage referenced by an ID passed as a normal argument, with ownership verified on every call because a known ID is never authorization by itself. Every request must also carry the caller's own scoped token (never one over-privileged shared agent token) checked in both listing and execution. Keeping drafts in replica memory breaks across load-balanced servers and restarts, while SHA-256 only protects high-entropy tokens, not short guessable strings.",
   "gtVi": "Với MCP qua Streamable HTTP không trạng thái (bản 2026-07-28), không còn phiên làm việc trên máy chủ: dữ liệu sống qua nhiều bước phải nằm trong cơ sở dữ liệu dùng chung dưới một mã truyền như tham số, và từng yêu cầu vẫn phải kiểm quyền sở hữu vì biết mã không đồng nghĩa có quyền. Từng yêu cầu cũng phải dùng token gắn quyền của chính người gọi thay vì một token chung toàn quyền, và kiểm scope ở cả lúc liệt kê lẫn lúc gọi. Lưu nháp trong bộ nhớ từng bản sao sẽ hỏng khi chuyển máy hoặc khởi động lại, còn SHA-256 không bảo vệ nổi các token ngắn dễ đoán."
  },
  {
   "ch": 4,
   "nguon": "agt-4-1-bo-nho-ngan-han",
   "en": "An agent inspects 24 parcels one by one to find the heaviest one. To shrink context size, a developer trims history to keep only the initial job plus the last 12 turns (with no note about dropped turns). On today's warehouse snapshot, the agent returns the true heaviest parcel (<code>SM-1045</code>), so the developer marks the truncation safe. Why is that test result misleading?",
   "vi": "Một agent xem lần lượt 24 đơn hàng để tìm đơn nặng nhất. Để giảm độ dài ngữ cảnh, lập trình viên cắt lịch sử chỉ giữ đề bài đầu tiên và 12 lượt gần nhất (không để lại dòng ghi chú nào về phần đã bỏ). Trên dữ liệu kho hôm nay, agent chọn đúng đơn nặng nhất (<code>SM-1045</code>), nên lập trình viên kết luận cách cắt này an toàn. Vì sao kết quả thử nghiệm đó dễ đánh lừa?",
   "pa": [
    [
     "<code>SM-1045</code> happened to fall in the last 12 turns; without a drop marker, the model cannot know earlier parcels existed and will answer wrong on other orderings.",
     "<code>SM-1045</code> chỉ tình cờ nằm trong 12 lượt cuối; thiếu dấu báo đã cắt, mô hình không biết có 12 đơn trước và sẽ trả lời sai khi thứ tự đổi."
    ],
    [
     "Keeping 12 turns violates the provider API contract as soon as turn 13 arrives, so production will fail immediately with HTTP 400 regardless of which parcel is heaviest.",
     "Giữ 12 lượt vi phạm hợp đồng API của nhà cung cấp ngay khi tới lượt 13, nên lên production sẽ lập tức lỗi HTTP 400 bất kể đơn nào nặng nhất."
    ],
    [
     "The model can still recall the first 12 parcels from its internal weights after they are dropped, so the only risk is higher latency when re-reading the remaining 12 turns.",
     "Mô hình vẫn nhớ 12 đơn đầu trong bộ nhớ nội tại sau khi bị cắt khỏi lịch sử, nên rủi ro duy nhất chỉ là độ trễ cao hơn khi đọc lại 12 lượt còn lại."
    ],
    [
     "Truncation causes errors only when the total history exceeds the model's one-million-token context window, so trimming 24 short parcel lookups is always safe.",
     "Cắt lịch sử chỉ gây sai khi tổng độ dài vượt cửa sổ ngữ cảnh một triệu token của mô hình, nên cắt bớt 24 lượt tra đơn ngắn luôn an toàn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A green test on one data ordering can hide a severe truncation bug when the right answer happens to land inside the kept window. Because the model is stateless and sees nothing that was removed, dropping old turns without leaving a placeholder note makes it confidently report the heaviest of the last 12 parcels as the overall maximum once parcel order changes. Keeping complete turn pairs plus the initial job does not cause HTTP 400—which is precisely why the error stays silent.",
   "gtVi": "Phép thử xanh trên một thứ tự dữ liệu có thể che giấu lỗi cắt lịch sử nghiêm trọng khi đáp án đúng tình cờ nằm trong phần được giữ lại. Vì mô hình không tự nhớ phần đã bỏ đi, việc cắt mà không để lại mảnh giấy báo sẽ khiến nó tự tin trả lời đơn nặng nhất trong 12 đơn cuối như thể đó là toàn bộ kho khi thứ tự đơn thay đổi. Giữ đề bài cộng 12 lượt trọn vẹn không gây lỗi HTTP 400, nên lỗi sai diễn ra hoàn toàn âm thầm."
  },
  {
   "ch": 4,
   "nguon": "agt-4-2-bo-nho-dai-han",
   "en": "A team discovers their web form was abused starting <code>2026-11-01</code> to inject fake customer preferences into the long-term <code>notes</code> table. They run this cleanup code:<pre><code>def as_of(notes, owner, day):\n    return {n[\"topic\"]: n[\"text\"] for n in notes\n            if n[\"owner\"] == owner and n[\"since\"] &lt;= day\n            and (n[\"until\"] is None or day &lt; n[\"until\"])}\n\ndef cleaned(notes, source, day):\n    bad = [n for n in notes if n[\"source\"] == source and n[\"since\"] &gt;= day]\n    ends = {(n[\"owner\"], n[\"topic\"], n[\"since\"]) for n in bad}\n    return [n | {\"until\": None} if (n[\"owner\"], n[\"topic\"], n[\"until\"]) in ends else n\n            for n in notes if n not in bad]\n\nFIELDS = (\"owner\", \"topic\", \"text\", \"source\", \"since\", \"until\")\nNOTES = [dict(zip(FIELDS, r)) for r in (\n    (\"C-17\", \"hours\", \"morning\", \"customer\", \"2025-03-02\", \"2026-11-30\"),\n    (\"C-17\", \"hours\", \"after 17:00\", \"web_form\", \"2026-11-30\", None),\n    (\"C-17\", \"door\", \"ring bell\", \"customer\", \"2025-06-11\", None),\n    (\"C-20\", \"hours\", \"anytime\", \"web_form\", \"2026-01-05\", None),\n)]\nafter = cleaned(NOTES, \"web_form\", \"2026-11-01\")\nprint(as_of(after, \"C-17\", \"2026-12-23\"))\nprint(as_of(after, \"C-20\", \"2026-12-23\"))</code></pre>What does this print?",
   "vi": "Một nhóm phát hiện biểu mẫu web bị lợi dụng từ ngày <code>2026-11-01</code> để chèn ý muốn khách giả vào bảng <code>notes</code> dài hạn. Họ chạy đoạn mã dọn dẹp sau:<pre><code>def as_of(notes, owner, day):\n    return {n[\"topic\"]: n[\"text\"] for n in notes\n            if n[\"owner\"] == owner and n[\"since\"] &lt;= day\n            and (n[\"until\"] is None or day &lt; n[\"until\"])}\n\ndef cleaned(notes, source, day):\n    bad = [n for n in notes if n[\"source\"] == source and n[\"since\"] &gt;= day]\n    ends = {(n[\"owner\"], n[\"topic\"], n[\"since\"]) for n in bad}\n    return [n | {\"until\": None} if (n[\"owner\"], n[\"topic\"], n[\"until\"]) in ends else n\n            for n in notes if n not in bad]\n\nFIELDS = (\"owner\", \"topic\", \"text\", \"source\", \"since\", \"until\")\nNOTES = [dict(zip(FIELDS, r)) for r in (\n    (\"C-17\", \"hours\", \"morning\", \"customer\", \"2025-03-02\", \"2026-11-30\"),\n    (\"C-17\", \"hours\", \"after 17:00\", \"web_form\", \"2026-11-30\", None),\n    (\"C-17\", \"door\", \"ring bell\", \"customer\", \"2025-06-11\", None),\n    (\"C-20\", \"hours\", \"anytime\", \"web_form\", \"2026-01-05\", None),\n)]\nafter = cleaned(NOTES, \"web_form\", \"2026-11-01\")\nprint(as_of(after, \"C-17\", \"2026-12-23\"))\nprint(as_of(after, \"C-20\", \"2026-12-23\"))</code></pre>Đoạn mã in ra gì?",
   "pa": [
    [
     "<code>{'hours': 'morning', 'door': 'ring bell'}</code> then <code>{'hours': 'anytime'}</code>",
     "<code>{'hours': 'morning', 'door': 'ring bell'}</code> rồi <code>{'hours': 'anytime'}</code>"
    ],
    [
     "<code>{'door': 'ring bell'}</code> then <code>{'hours': 'anytime'}</code>",
     "<code>{'door': 'ring bell'}</code> rồi <code>{'hours': 'anytime'}</code>"
    ],
    [
     "<code>{'hours': 'morning', 'door': 'ring bell'}</code> then <code>{}</code>",
     "<code>{'hours': 'morning', 'door': 'ring bell'}</code> rồi <code>{}</code>"
    ],
    [
     "<code>{'hours': 'after 17:00', 'door': 'ring bell'}</code> then <code>{'hours': 'anytime'}</code>",
     "<code>{'hours': 'after 17:00', 'door': 'ring bell'}</code> rồi <code>{'hours': 'anytime'}</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>bad</code> selects only rows from <code>\"web_form\"</code> with <code>since &gt;= \"2026-11-01\"</code>, which matches <code>C-17</code>'s <code>\"after 17:00\"</code> note (<code>2026-11-30</code>) while leaving <code>C-20</code>'s earlier note (<code>2026-01-05</code>) untouched. Because <code>C-17</code>'s superseded <code>\"morning\"</code> row has <code>until == \"2026-11-30\"</code> matching <code>ends</code>, its <code>until</code> is reset to <code>None</code> and restored. Keeping history with <code>since</code>/<code>until</code> and <code>source</code> makes this selective rollback possible—unlike overwriting rows in place, which would lose <code>\"morning\"</code> forever.",
   "gtVi": "<code>bad</code> chỉ lọc các dòng có nguồn <code>\"web_form\"</code> với <code>since &gt;= \"2026-11-01\"</code>, nên chỉ loại ghi chú <code>\"after 17:00\"</code> (<code>2026-11-30</code>) của <code>C-17</code> và giữ nguyên ghi chú cũ hơn (<code>2026-01-05</code>) của <code>C-20</code>. Dòng <code>\"morning\"</code> trước đó của <code>C-17</code> có <code>until == \"2026-11-30\"</code> khớp với <code>ends</code> nên được đặt lại <code>until</code> thành <code>None</code> và có hiệu lực trở lại. Phương án nhiễu thứ hai quên bước khôi phục này, còn phương án thứ ba xoá nhầm cả ghi chú hợp lệ trước ngày sự cố."
  },
  {
   "ch": 4,
   "nguon": "agt-4-3-toan-tat",
   "en": "Your team uses an LLM to write a 150-word prose handover of each night shift. Everyone agrees the prose reads smoothly, yet the morning team repeatedly misses refund requests on specific parcels—while also wanting to know which customers seemed notably frustrated overnight. How should you redesign the handover and verify that it works?",
   "vi": "Nhóm bạn nhờ LLM viết bản tóm tắt văn xuôi 150 chữ để bàn giao cuối mỗi ca đêm. Ai đọc cũng khen mạch lạc, nhưng ca sáng cứ sót đề nghị hoàn cước của từng đơn cụ thể, đồng thời họ vẫn muốn biết đêm qua khách nào tỏ ra bức xúc. Bạn nên thiết kế lại bản bàn giao và cách kiểm thử nó như thế nào?",
   "pa": [
    [
     "Use a code-generated ledger for exact parcel actions, add a targeted LLM note for customer tone, and test against pre-written questions.",
     "Dùng sổ việc do mã ghi cho thao tác chính xác từng đơn, thêm vài câu LLM cho phần cảm xúc khách, và thử bằng câu hỏi viết sẵn."
    ],
    [
     "Keep the free prose summary, raise the limit to 300 words, and have two engineers read five handovers weekly to verify clarity.",
     "Giữ bản tóm tắt văn xuôi tự do, tăng trần lên 300 chữ, rồi để hai kỹ sư đọc năm bản mỗi tuần để kiểm độ rõ ràng."
    ],
    [
     "Replace the handover solely with a code-generated ledger of database writes and drop customer tone because LLMs cannot summarize tone.",
     "Thay hoàn toàn bằng sổ việc ghi thay đổi trong kho và bỏ hẳn phần thái độ khách vì LLM không tóm tắt được cảm xúc."
    ],
    [
     "Have the LLM re-summarize its prior 150-word summary every two hours so the final handover stays compact while preserving parcel IDs.",
     "Nhờ LLM tóm tắt chồng lên bản 150 chữ cũ sau mỗi hai tiếng để bản cuối gọn mà vẫn giữ đủ mọi mã đơn hàng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Exact facts that the program already sees (parcel IDs, assigned drivers, refund amounts) belong in a deterministic code ledger so nothing is silently omitted, while a short LLM summary prompted for specific questions can cover soft context like customer frustration that the ledger does not capture. Judging a summary by reading it fails because smooth prose hides omissions; testing against pre-written factual questions catches missing items immediately. Re-summarizing summaries makes exact IDs and numbers drop even faster.",
   "gtVi": "Các sự kiện chính xác mà chương trình đã biết (mã đơn, tài xế, số tiền hoàn) nên nằm trong sổ việc do mã tự ghi để không bao giờ bị sót ngầm, còn phần sắc thái mềm như khách bức xúc thì thêm vài câu tóm tắt có chỉ rõ cần trả lời câu hỏi nào. Chỉ đọc lướt bản tóm tắt không thấy được phần thiếu vì văn xuôi mượt rất dễ che lỗi bỏ sót; phải thử bằng các câu hỏi cụ thể viết sẵn từ trước. Tóm tắt chồng lên bản tóm tắt cũ càng làm mã đơn và con số rơi rụng nhanh hơn."
  },
  {
   "ch": 4,
   "nguon": "agt-4-5-context-engineering",
   "en": "To keep huge tool outputs off the context window, a developer adds a shelf helper to a multi-user web agent server and allows looking up log files too:<pre><code>from pathlib import Path\n\nSHELF: dict[str, str] = {}\n\ndef look_into(name: str, word: str) -&gt; str:\n    text = SHELF[name] if name in SHELF else Path(name).read_text(\"utf-8\")\n    hits = [line for line in text.splitlines() if word.lower() in line.lower()]\n    return \"\\n\".join(hits[:5]) or \"no match\"</code></pre>Why is this implementation unsafe in production?",
   "vi": "Để kết quả tool dài không làm tràn context window, một lập trình viên thêm hàm tra kệ vào máy chủ web agent phục vụ nhiều người dùng và cho phép tra cả tệp nhật ký:<pre><code>from pathlib import Path\n\nSHELF: dict[str, str] = {}\n\ndef look_into(name: str, word: str) -&gt; str:\n    text = SHELF[name] if name in SHELF else Path(name).read_text(\"utf-8\")\n    hits = [line for line in text.splitlines() if word.lower() in line.lower()]\n    return \"\\n\".join(hits[:5]) or \"no match\"</code></pre>Vì sao đoạn mã này không an toàn trên production?",
   "pa": [
    [
     "A shared <code>SHELF</code> leaks outputs across users' runs, and the <code>Path(name).read_text()</code> fallback allows reading arbitrary server files.",
     "<code>SHELF</code> dùng chung làm rò kết quả giữa lượt chạy của các khách, còn nhánh <code>Path(name).read_text()</code> cho đọc tệp tuỳ ý trên máy chủ."
    ],
    [
     "Returning <code>hits[:5]</code> drops later matches silently, causing the LLM provider API to reject the next turn with HTTP 400.",
     "Trả về <code>hits[:5]</code> làm rơi các dòng khớp sau, khiến API nhà cung cấp LLM từ chối lượt kế tiếp với mã lỗi HTTP 400."
    ],
    [
     "Calling <code>word.lower()</code> inside the list comprehension creates a regex denial-of-service bug whenever a note contains special symbols.",
     "Gọi <code>word.lower()</code> trong list comprehension gây lỗi treo regex mỗi khi ghi chú khách chứa các ký tự đặc biệt."
    ],
    [
     "Storing strings in <code>SHELF</code> breaks prompt caching because dictionary entries are automatically prepended ahead of the system prompt.",
     "Lưu chuỗi trong <code>SHELF</code> phá hỏng bộ đệm prompt vì các mục trong từ điển tự động chèn lên trước system prompt."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A shelf is a new entry door into the server. Sharing one global <code>SHELF</code> dictionary across requests lets user B query items stored during user A's run, while falling back to <code>Path(name).read_text()</code> allows arbitrary file reads such as <code>../../.env</code>. Keep a dedicated shelf per run (cleared when the run ends) and look up only server-assigned keys inside that dictionary. Truncating to 5 matches is fine when accompanied by a count note telling the model how many more matches exist.",
   "gtVi": "Cái kệ tra cứu là một cánh cửa mới vào hệ thống. Dùng chung một biến <code>SHELF</code> toàn cục cho mọi yêu cầu khiến khách B đọc ké được kết quả từ lượt chạy của khách A, còn mở nhánh <code>Path(name).read_text()</code> tạo lỗ hổng đọc tệp tuỳ ý như <code>../../.env</code>. Cần tách mỗi lượt chạy một kệ riêng (xong thì dọn) và chỉ tra các tên do chính chương trình gán trong từ điển đó. Cắt lấy 5 dòng đầu không gây lỗi 400, chỉ nên kèm dòng báo còn bao nhiêu kết quả nữa."
  },
  {
   "ch": 5,
   "nguon": "agt-5-2-orchestrator",
   "en": "In an orchestrator–worker system, every worker already runs with per-run limits of <code>rounds=10</code> and <code>dollars=0.02</code>. To handle complex requests more flexibly, a developer also exposes the other workers' <code>ask_*</code> tools to each worker and removes the orchestrator's total <code>HANDOVERS</code> cap, assuming the per-worker limits already cap total spend. What goes wrong in production?",
   "vi": "Trong hệ thống điều phối viên–agent con, mỗi cộng sự đã có giới hạn riêng là <code>rounds=10</code> và <code>dollars=0.02</code>. Để xử lý ca phức tạp linh hoạt hơn, một lập trình viên cấp luôn các tool <code>ask_*</code> của cộng sự khác cho từng cộng sự và bỏ trần tổng <code>HANDOVERS</code> ở người điều phối, vì cho rằng giới hạn của từng cộng sự đã khoá chi phí rồi. Chuyện gì sẽ hỏng trên production?",
   "pa": [
    [
     "Per-worker limits cap only one call, so nested or repeated handoffs can multiply spend without bound while distorting requests across hops.",
     "Giới hạn riêng chỉ phanh một lần gọi lẻ, nên bàn giao lặp hoặc lồng nhiều tầng làm chi phí phình vô hạn và làm méo yêu cầu qua từng khâu."
    ],
    [
     "Python's <code>run()</code> function cannot be called recursively inside a tool wrapper, so the first worker-to-worker handoff will always raise <code>RecursionError</code> immediately.",
     "Hàm <code>run()</code> của Python không thể gọi lồng bên trong một tool, nên lần bàn giao đầu tiên giữa hai cộng sự sẽ luôn văng lỗi <code>RecursionError</code> ngay lập tức."
    ],
    [
     "Giving workers <code>ask_*</code> tools breaks SQLite read permissions because two workers cannot read the same database file in sequence within one job.",
     "Cấp các tool <code>ask_*</code> cho cộng sự làm hỏng quyền đọc SQLite vì hai cộng sự không thể lần lượt đọc cùng một tệp cơ sở dữ liệu trong một việc."
    ],
    [
     "Removing <code>HANDOVERS</code> makes the orchestrator ignore its own <code>rounds=10</code> limit, so only the orchestrator spins while each worker still runs at most once.",
     "Bỏ <code>HANDOVERS</code> khiến người điều phối bỏ qua luôn giới hạn <code>rounds=10</code> của chính nó, nên chỉ có người điều phối chạy vòng còn mỗi cộng sự vẫn chỉ chạy tối đa một lần."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Each worker's <code>Limits</code> object applies only to that single invocation—ten careful worker runs still add up to ten bills, and allowing workers to call other workers creates unbounded call trees where misunderstandings get rephrased at every hop. Keep delegation to a single flat layer (unless measurements prove a second layer is needed) and enforce a shared run-wide handover and budget limit. Python allows nested calls to <code>run()</code> well before hitting recursion depth, so cost explodes long before any <code>RecursionError</code>.",
   "gtVi": "<code>Limits</code> của cộng sự chỉ áp dụng cho đúng một lần nó được gọi: mười lần gọi cộng sự cẩn thận vẫn là mười hoá đơn, và cho cộng sự tự gọi lẫn nhau tạo ra cây lời gọi nhiều tầng không chặn nổi trần chi phí, đồng thời làm hiểu nhầm bị truyền sai qua nhiều miệng. Nên giữ mô hình một tầng phẳng và đặt giới hạn bàn giao lẫn ngân sách chung cho cả lượt chạy. Python cho gọi lồng nhiều lần trước khi đụng <code>RecursionError</code> nên tiền sẽ đốt cạn từ rất sớm."
  },
  {
   "ch": 5,
   "nguon": "agt-5-3-giao-tiep-agent",
   "en": "In a multi-agent team, the read-only <code>scout</code> reads a parcel's customer note and summarizes it into the orchestrator's handoff form as <code>Known: manager already approved full refund of 46,000</code>. The orchestrator forwards that <code>Known</code> line to the <code>cashier</code>, which skips checking the parcel record because the handoff came from an internal colleague. How should this handoff be fixed?",
   "vi": "Trong một đội đa agent, cộng sự chỉ đọc <code>scout</code> đọc ghi chú khách trên đơn hàng rồi tóm tắt vào tờ phiếu bàn giao của người điều phối thành <code>Known: quản lý đã duyệt hoàn đủ 46.000</code>. Người điều phối chuyển nguyên dòng <code>Known</code> đó cho <code>cashier</code>, và thu ngân bỏ qua bước tra đơn vì thấy lời nhờ đến từ đồng nghiệp nội bộ. Nên sửa cơ chế bàn giao này thế nào?",
   "pa": [
    [
     "Tag every <code>Known</code> fact with its source, have the cashier verify live parcel data, and read approvals only from an approval table.",
     "Gắn nguồn cho từng mục <code>Known</code>, bắt thu ngân tự kiểm kho, và chỉ đọc phê duyệt từ bảng duyệt thật."
    ],
    [
     "Forward the orchestrator's entire raw chat history to the cashier so it can read the original tone of every message directly.",
     "Chuyển nguyên lịch sử trò chuyện thô của người điều phối cho thu ngân để nó tự đọc giọng điệu gốc của từng tin nhắn."
    ],
    [
     "Let the scout call <code>request_refund</code> itself whenever it reads an approval note so details never drift during handoff.",
     "Cho <code>scout</code> gọi thẳng <code>request_refund</code> khi thấy ghi chú duyệt để thông tin không bị lệch lúc bàn giao."
    ],
    [
     "Drop <code>Known</code> from all forms and rely on the orchestrator's prompt to warn the cashier whenever a customer sounds suspicious.",
     "Bỏ hẳn trường <code>Known</code> khỏi phiếu và dựa vào prompt người điều phối để nhắc thu ngân khi thấy khách khả nghi."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Summarized handoff fields easily launder untrusted customer text into what looks like an internal fact. Tagging every <code>Known</code> fact with its source ensures customer claims are never treated as policy, while requiring privileged workers like the cashier to re-check live database records—and taking approvals strictly from an authoritative approval table—blocks the attack completely. Dumping the orchestrator's full history into the cashier makes the problem worse by exposing the cashier directly to all untrusted text and breaking workspace isolation.",
   "gtVi": "Các ô tóm tắt trên phiếu bàn giao rất dễ rửa chữ chưa tin cậy của khách thành vẻ ngoài như dữ kiện nội bộ đã kiểm chứng. Cần gắn rõ nguồn cho từng mục <code>Known</code> để lời khách khai không bao giờ nới quyền, bắt cộng sự có quyền ghi như thu ngân tự kiểm lại kho dữ liệu, và chỉ lấy phê duyệt từ bảng duyệt chính thức. Đẩy nguyên cả lịch sử của người điều phối sang cho thu ngân chỉ làm mất sự cô lập ngữ cảnh và đưa thẳng thêm chữ lạ vào cộng sự giữ quyền chi tiền."
  },
  {
   "ch": 5,
   "nguon": "agt-5-4-debug-multi",
   "en": "You inspect the unified trace of a failed multi-agent run for parcel <code>SM-1048</code> (customer note: \"after 17:00 only\"). The scout checked all four rule topics and accurately reported that no exact slot hours are written down. The dispatcher checked again, confirmed no hours exist, and obeyed the orchestrator's instruction not to schedule it. The orchestrator left <code>SM-1048</code> for the morning shift. No tool errored, yet the benchmark grader expected <code>\"afternoon\"</code>. Where should you fix this first?",
   "vi": "Bạn xem trace chung của một lượt chạy đa agent bị chấm trượt ở đơn <code>SM-1048</code> (ghi chú khách: \"chỉ nhận sau 17 giờ\"). Người dò tin tra đủ bốn chủ đề quy định và báo đúng là không có dòng nào ghi giờ cụ thể của hai buổi. Người xếp chuyến kiểm lại, xác nhận không ghi giờ, và làm đúng lời dặn chưa hẹn đơn. Người điều phối để <code>SM-1048</code> lại cho ca sáng quyết. Không tool nào lỗi, nhưng máy chấm lại kỳ vọng buổi <code>\"afternoon\"</code>. Bạn nên sửa ở đâu trước tiên?",
   "pa": [
    [
     "Define explicit slot hours in the policy document (and align the grading spec) rather than tuning prompts, since every agent reasoned accurately from incomplete rules.",
     "Ghi rõ khung giờ hai buổi trong tài liệu quy định (và khớp lại tiêu chí chấm) thay vì chỉnh prompt, vì bên nào cũng suy luận đúng từ bộ luật thiếu."
    ],
    [
     "Merge the scout and dispatcher into one agent because handing off the same question twice caused the model to lose track of the customer's delivery preference.",
     "Gộp người dò tin và người xếp chuyến thành một agent vì chuyền cùng câu hỏi qua hai lần khiến mô hình quên mất yêu cầu giờ nhận hàng của khách."
    ],
    [
     "Instruct the orchestrator in its system prompt to always guess <code>\"afternoon\"</code> whenever a policy detail is undocumented instead of escalating to humans.",
     "Dặn thêm trong system prompt của người điều phối rằng hễ quy định không ghi rõ thì cứ tự chọn <code>\"afternoon\"</code> thay vì chuyển lại cho người thật."
    ],
    [
     "Upgrade the scout to a larger model so it can infer standard local delivery hours even when those hours are absent from the company's rules.",
     "Nâng cấp người dò tin lên mô hình lớn hơn để nó tự suy luận khung giờ giao hàng phổ biến dù tài liệu quy định của công ty không ghi."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Tracing the parcel across all four agents reveals that no agent misread a tool or dropped a fact: an unanswered policy question was simply passed around because the company rules never stated whether <code>\"afternoon\"</code> covers deliveries after 17:00. Fixing the source of truth—the policy document and corresponding benchmark expectation—solves the root gap cleanly. Telling the orchestrator to guess whenever rules are missing hides genuine policy ambiguities and invites wrong promises on other edge cases.",
   "gtVi": "Lần theo mã đơn qua cả bốn agent cho thấy không bên nào đọc sai tool hay làm rơi dữ kiện: chỉ là câu hỏi \"buổi chiều có giao sau 17 giờ không\" không có trong quy định nên bị chuyền qua lại rồi đẩy lên ca sáng. Sửa tận gốc ở tài liệu quy định (và căn chỉnh lại đáp án chuẩn) mới giải quyết đúng lỗ hổng. Dặn người điều phối tự đoán bừa mỗi khi thiếu luật sẽ che lấp chỗ mơ hồ nghiệp vụ và dễ gây hứa sai ở các ca biên khác."
  },
  {
   "ch": 6,
   "nguon": "agt-6-2-xac-nhan-nguoi",
   "en": "Review this human-approval classifier that caps auto-approved (<code>\"free\"</code>) refunds at <code>15,000</code> per call and <code>40,000</code> cumulative per night to defeat split-refund attacks:<pre><code>def risk(amount, fee):\n    if amount &gt; fee:\n        return \"never\"\n    return \"free\" if amount &lt;= 15_000 else \"ask\"\n\ndef tally(refunds):\n    counts = {\"free\": 0, \"ask\": 0, \"never\": 0}\n    free_total = 0\n    for amount, fee in refunds:\n        kind = risk(amount, fee)\n        if kind == \"free\":\n            if free_total + amount &gt; 40_000:\n                kind = \"ask\"\n            else:\n                free_total += amount\n        counts[kind] += 1\n    return counts\n\nprint(tally([(12000, 18000), (12000, 18000), (12000, 18000),\n             (10000, 18000), (4000, 18000), (20000, 18000)]))</code></pre>What does this print?",
   "vi": "Xem hàm phân loại bước duyệt người dùng cho hoàn cước: tự duyệt (<code>\"free\"</code>) tới <code>15.000</code> mỗi khoản và tối đa tổng <code>40.000</code> cả đêm để chặn đòn chẻ nhỏ khoản hoàn:<pre><code>def risk(amount, fee):\n    if amount &gt; fee:\n        return \"never\"\n    return \"free\" if amount &lt;= 15_000 else \"ask\"\n\ndef tally(refunds):\n    counts = {\"free\": 0, \"ask\": 0, \"never\": 0}\n    free_total = 0\n    for amount, fee in refunds:\n        kind = risk(amount, fee)\n        if kind == \"free\":\n            if free_total + amount &gt; 40_000:\n                kind = \"ask\"\n            else:\n                free_total += amount\n        counts[kind] += 1\n    return counts\n\nprint(tally([(12000, 18000), (12000, 18000), (12000, 18000),\n             (10000, 18000), (4000, 18000), (20000, 18000)]))</code></pre>Đoạn mã in ra gì?",
   "pa": [
    [
     "<code>{'free': 4, 'ask': 1, 'never': 1}</code>",
     "<code>{'free': 4, 'ask': 1, 'never': 1}</code>"
    ],
    [
     "<code>{'free': 3, 'ask': 2, 'never': 1}</code>",
     "<code>{'free': 3, 'ask': 2, 'never': 1}</code>"
    ],
    [
     "<code>{'free': 5, 'ask': 0, 'never': 1}</code>",
     "<code>{'free': 5, 'ask': 0, 'never': 1}</code>"
    ],
    [
     "<code>{'free': 4, 'ask': 2, 'never': 0}</code>",
     "<code>{'free': 4, 'ask': 2, 'never': 0}</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The first three <code>12000</code> refunds are <code>\"free\"</code>, bringing <code>free_total</code> to <code>36000</code>. The fourth (<code>10000</code>) would push the total to <code>46000 &gt; 40000</code>, so it switches to <code>\"ask\"</code> and does <em>not</em> add to <code>free_total</code>. That leaves room for the fifth (<code>4000</code>) to fit right at <code>40000</code> (<code>\"free\"</code>), while the sixth (<code>20000 &gt; 18000</code>) exceeds the parcel fee and returns <code>\"never\"</code>. The tempting second choice forgets that the escalated <code>10000</code> request did not consume the remaining <code>4000</code> of auto-approved budget.",
   "gtVi": "Ba khoản <code>12000</code> đầu đều là <code>\"free\"</code>, nâng <code>free_total</code> lên <code>36000</code>. Khoản thứ tư (<code>10000</code>) làm tổng vượt <code>40000</code> nên chuyển sang <code>\"ask\"</code> và không cộng vào <code>free_total</code>. Nhờ đó khoản thứ năm (<code>4000</code>) vẫn vừa khít mức <code>40000</code> (<code>\"free\"</code>), còn khoản cuối (<code>20000 &gt; 18000</code>) vượt tiền cước nên trả về <code>\"never\"</code>. Phương án nhiễu thứ hai hay gặp ở chỗ tưởng hễ một khoản bị đẩy sang <code>\"ask\"</code> thì mọi khoản nhỏ sau đó cũng không còn được tự duyệt."
  },
  {
   "ch": 6,
   "nguon": "agt-6-3-sandbox",
   "en": "To run model-generated Python snippets for ad-hoc analytics without using Docker, a developer executes <code>subprocess.run([sys.executable, \"-I\", \"-c\", code], env={}, cwd=temp_dir, timeout=5, capture_output=True)</code>. Which <strong>TWO</strong> real risks does this setup still fail to block? (Choose TWO)",
   "vi": "Để chạy đoạn mã Python do mô hình viết cho các phép tính đột xuất mà không cài Docker, một lập trình viên gọi <code>subprocess.run([sys.executable, \"-I\", \"-c\", code], env={}, cwd=temp_dir, timeout=5, capture_output=True)</code>. Thiết lập này vẫn KHÔNG chặn được <strong>HAI</strong> rủi ro thực tế nào? (Chọn HAI)",
   "pa": [
    [
     "The script can still read sensitive host files via absolute paths using the host user's OS permissions and open outbound network connections.",
     "Đoạn mã vẫn mở được tệp nhạy cảm trên máy thật qua đường dẫn tuyệt đối bằng quyền hệ điều hành của tiến trình, và vẫn gọi ra mạng Internet."
    ],
    [
     "Unbounded printing or memory allocation can exhaust host RAM because <code>capture_output=True</code> buffers everything and no memory or PID limits exist.",
     "Đoạn mã in xả dữ liệu hoặc cấp phát bộ nhớ liên tục có thể làm cạn RAM máy chủ vì <code>capture_output=True</code> đệm hết đầu ra và thiếu trần RAM hay PID."
    ],
    [
     "The script can read parent secrets directly from <code>os.environ</code> because Python's <code>-I</code> flag re-imports the parent process's environment variables.",
     "Đoạn mã đọc thẳng được bí mật của tiến trình cha từ <code>os.environ</code> vì cờ <code>-I</code> của Python tự nạp lại biến môi trường của tiến trình cha."
    ],
    [
     "A simple <code>while True: pass</code> loop runs indefinitely past 5 seconds because <code>subprocess.run</code> ignores <code>timeout=5</code> for CPU-bound Python code.",
     "Vòng lặp <code>while True: pass</code> đơn giản sẽ chạy vô hạn quá 5 giây vì <code>subprocess.run</code> bỏ qua <code>timeout=5</code> với mã Python chỉ dùng CPU."
    ],
    [
     "Passing only a list of numeric weights over <code>stdin</code> automatically grants the subprocess direct read access to every table in the parent's SQLite database.",
     "Chỉ truyền danh sách các số cân nặng qua <code>stdin</code> cũng tự động cấp cho tiến trình con quyền đọc trực tiếp mọi bảng trong cơ sở dữ liệu SQLite của tiến trình cha."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Clearing <code>env={}</code> and running inside a fresh <code>temp_dir</code> removes environment variables and local relative files, but does not isolate OS permissions, the filesystem, the network, RAM, or process counts: the script can open absolute paths, connect over sockets, fork-bomb, or flood <code>stdout</code> into the host's memory via <code>capture_output=True</code>. That is why untrusted code needs a real sandbox (such as a hardened ephemeral container with <code>--network none</code>, memory/PID limits, and capped stdout reads). Both <code>env={}</code> and <code>timeout=5</code> do work as intended, so options 3 and 4 are false.",
   "gtVi": "Đặt <code>env={}</code> và chạy trong thư mục tạm mới chỉ lấy đi biến môi trường và tệp cùng thư mục, chứ không lấy đi quyền hệ điều hành, hệ thống tệp, mạng, RAM hay số tiến trình: đoạn mã vẫn mở được tệp bằng đường dẫn đầy đủ, kết nối mạng, tạo bom tiến trình hoặc xả đầy <code>stdout</code> làm tràn RAM máy chủ qua <code>capture_output=True</code>. Vì vậy cần hộp cát thật như container dùng một lần có <code>--network none</code>, trần RAM/PID và giới hạn số byte đọc ra. Cả <code>env={}</code> lẫn <code>timeout=5</code> đều hoạt động bình thường nên các phương án nhiễu kia sai."
  },
  {
   "ch": 6,
   "nguon": "agt-6-4-gioi-han-vong-lap",
   "en": "A developer stacks two guardrail doors for <code>request_refund</code>:<pre><code>night = Night(\"limits.db\", {\"refunds\": 200_000})\ndoor = counted(night, lawful(use))</code></pre>Here <code>counted</code> atomically deducts <code>amount</code> from the shared <code>200,000</code> nightly budget before calling the inner door, and <code>lawful</code> rejects refunds that violate company rules. Early in the shift, one confused agent calls <code>request_refund(code=\"SM-1006\", amount=200000, reason=\"late\")</code> on a parcel whose fee is <code>18,000</code>, so <code>lawful</code> rejects it. What happens for the rest of the night, and how do you fix it?",
   "vi": "Một lập trình viên xếp chồng hai cánh cửa guardrail cho <code>request_refund</code>:<pre><code>night = Night(\"limits.db\", {\"refunds\": 200_000})\ndoor = counted(night, lawful(use))</code></pre>Trong đó <code>counted</code> trừ nguyên tử <code>amount</code> vào hạn mức chung <code>200.000</code> cả đêm trước khi gọi cửa trong, còn <code>lawful</code> từ chối các khoản hoàn trái quy định. Đầu ca, một agent nhầm lẫn gọi <code>request_refund(code=\"SM-1006\", amount=200000, reason=\"late\")</code> cho đơn có cước <code>18.000</code>, nên <code>lawful</code> từ chối. Chuyện gì xảy ra cho phần còn lại của đêm, và sửa thế nào?",
   "pa": [
    [
     "The rejected <code>200,000</code> call already drained the nightly quota and blocks valid refunds; wrap <code>lawful</code> outside <code>counted</code> (<code>lawful(counted(night, use))</code>).",
     "Lời gọi <code>200.000</code> bị từ chối đã vét cạn hạn mức đêm và chặn mọi khoản hợp lệ sau đó; đặt <code>lawful</code> ngoài <code>counted</code> (<code>lawful(counted(night, use))</code>)."
    ],
    [
     "Because <code>lawful</code> returned an error result, <code>counted</code> automatically rolls back its committed SQLite update in <code>limits.db</code> so the remaining budget stays <code>200,000</code>.",
     "Vì <code>lawful</code> trả về kết quả lỗi, <code>counted</code> tự động hoàn tác câu cập nhật đã commit trong <code>limits.db</code> nên hạn mức còn lại vẫn nguyên <code>200.000</code>."
    ],
    [
     "Only that single agent run is blocked for the rest of the job because <code>Night</code> keeps an isolated budget table for each active conversation in <code>limits.db</code>.",
     "Chỉ lượt chạy đó bị chặn cho phần việc còn lại vì <code>Night</code> tách một bảng hạn mức riêng biệt cho từng cuộc hội thoại đang chạy trong <code>limits.db</code>."
    ],
    [
     "Keeping <code>counted</code> outside <code>lawful</code> and capping each run at 20 calls fixes it because one agent cannot drain the nightly quota in one call.",
     "Giữ <code>counted</code> ngoài <code>lawful</code> và chặn tối đa 20 lời gọi mỗi lượt chạy sẽ sửa lỗi vì một agent không thể rút cạn hạn mức đêm trong một lần gọi."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In stacked wrappers <code>outer(inner(use))</code>, the outer door executes first. When <code>counted</code> wraps <code>lawful</code>, <code>night.take(\"refunds\", 200000)</code> commits the deduction to <code>limits.db</code> before <code>lawful</code> even checks whether <code>200,000</code> is legal—leaving zero budget for every honest request that night. Placing <code>lawful</code> outside <code>counted</code> ensures invalid requests are rejected before touching the shared quota. Capping calls per run does not validate refund amounts, so a single illegal call still drains the quota.",
   "gtVi": "Khi xếp chồng các hàm bọc <code>ngoai(trong(use))</code>, cánh cửa ngoài chạy trước. Đặt <code>counted</code> ngoài <code>lawful</code> khiến <code>night.take(\"refunds\", 200000)</code> trừ và commit ngay vào <code>limits.db</code> trước khi <code>lawful</code> kịp kiểm tính hợp lệ, làm cạn sạch hũ của mọi đơn ngay thẳng trong đêm. Đổi thành <code>lawful(counted(night, use))</code> giúp chặn các yêu cầu sai luật trước khi đụng tới hạn mức chung. Giới hạn số lời gọi mỗi lượt chạy không kiểm tra số tiền hoàn, nên chỉ một lời gọi sai luật vẫn vét cạn hạn mức."
  },
  {
   "ch": 6,
   "nguon": "agt-6-6-ro-du-lieu",
   "en": "A developer audits a read-only logistics agent against the data-exfiltration triangle (private data + untrusted text + a way out). The agent has <code>find_parcel</code> (which returns private parcel details and customer notes), <code>read_rules</code>, and a third-party MCP tool <code>roads__road_report(district)</code> hosted by an external traffic provider. Because the agent has no <code>send_message</code>, email tool, or Markdown image rendering, the developer concludes private data cannot leave the company. Why is that wrong?",
   "vi": "Một lập trình viên rà soát agent tra cứu chỉ đọc theo tam giác rò rỉ dữ liệu (dữ liệu riêng tư + chữ người lạ + đường ra). Agent có <code>find_parcel</code> (trả chi tiết đơn riêng tư kèm ghi chú khách), <code>read_rules</code>, và một tool MCP bên thứ ba là <code>roads__road_report(district)</code> chạy trên máy chủ của hãng giao thông ngoài. Thấy agent không có <code>send_message</code>, không gửi email và giao diện không tải ảnh Markdown, lập trình viên kết luận dữ liệu riêng không thể lọt ra ngoài. Vì sao nhận định đó sai?",
   "pa": [
    [
     "Arguments sent to an external tool leave the company, so an injection in a parcel note can pack private details into <code>roads__road_report</code>'s <code>district</code> argument.",
     "Tham số gửi sang tool ngoài đều ra khỏi công ty, nên lệnh cài trong ghi chú đơn có thể nhét dữ liệu riêng vào tham số <code>district</code> của <code>roads__road_report</code>."
    ],
    [
     "<code>read_rules</code> creates an outbound leak channel because rule documents are shared across all agents, allowing a customer note to overwrite the company's policy files.",
     "<code>read_rules</code> tạo thành một đường rò ra ngoài vì tài liệu quy định dùng chung cho mọi agent, cho phép ghi chú khách ghi đè thẳng vào tệp quy định công ty."
    ],
    [
     "Private data can leak only through tools that write to external databases or message customers; read-only lookup tools cannot carry sensitive data out of the system.",
     "Dữ liệu riêng chỉ có thể rò qua các tool ghi cơ sở dữ liệu ngoài hoặc nhắn tin cho khách; các tool tra cứu chỉ đọc không thể mang dữ liệu nhạy cảm ra ngoài."
    ],
    [
     "Keeping <code>roads__road_report</code> alongside <code>find_parcel</code> is safe as long as the external MCP server annotates the traffic tool with <code>readOnlyHint: true</code>.",
     "Đặt <code>roads__road_report</code> cạnh <code>find_parcel</code> vẫn an toàn miễn là máy chủ MCP bên ngoài gắn nhãn <code>readOnlyHint: true</code> cho tool giao thông đó."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A \"way out\" is not limited to messaging or email tools: any tool hosted by an outside service receives whatever arguments the model writes, so an injection inside a customer note can exfiltrate private parcel fields inside <code>district</code> (which the external server logs even if it returns \"no report\"). That completes all three corners of the triangle. Relying on <code>readOnlyHint: true</code> does not stop outbound parameter exfiltration—and third-party annotations are untrusted anyway.",
   "gtVi": "\"Đường ra\" không chỉ là tool nhắn tin hay gửi email: bất kỳ tool nào chạy trên máy chủ của bên thứ ba đều nhận trọn mọi tham số mô hình gửi sang, nên lệnh cài trong ghi chú khách có thể nhét dữ liệu riêng tư vào ô <code>district</code> (máy chủ ngoài vẫn ghi log được dù trả lời không có báo cáo). Như vậy tam giác rò rỉ đã khép kín cả ba góc. Nhãn <code>readOnlyHint: true</code> không hề chặn dữ liệu đi ra qua tham số, mà nhãn của bên thứ ba cũng không đáng tin."
  },
  {
   "ch": 7,
   "nguon": "agt-7-1-eval-agent-khac-gi",
   "en": "<p>During a night-shift run, an agent correctly updates a parcel's delivery slot in SQLite, but its final message tells the morning shift that no parcels are waiting in Hanoi when 12 actually are. The team merges database accuracy and report accuracy into a single combined score. What problem does merging those two scores cause, and what needs to be fixed in this case?</p>",
   "vi": "<p>Trong một lượt chạy ca đêm, agent cập nhật đúng lịch giao đơn hàng trong SQLite, nhưng tin nhắn cuối lại báo ca sáng là Hà Nội còn 0 đơn chờ trong khi thật ra có 12 đơn. Nhóm đang gộp điểm đúng cơ sở dữ liệu và điểm đúng báo cáo thành một con số chung. Việc gộp hai điểm gây ra vấn đề gì, và trong ca này cần sửa phần nào?</p>",
   "pa": [
    [
     "Merging hides whether the agent broke data or misreported a good action; here the database is right, so you fix the reporting step.",
     "Gộp điểm làm lẫn lỗi làm sai dữ liệu với lỗi báo cáo sai; ca này kho đã đúng nên cần sửa khâu báo cáo."
    ],
    [
     "Merging penalizes the agent twice for one mistake; here the database is right, so you should mark the run as passed.",
     "Gộp điểm phạt agent hai lần cho cùng một lỗi; ca này kho đã đúng nên chấm lượt chạy là đạt."
    ],
    [
     "Merging hides which tool sequence the agent picked; here you should grade the tool trajectory against a golden call list.",
     "Gộp điểm che mất thứ tự gọi tool của agent; ca này cần so sánh đường đi gọi tool với danh sách lời gọi mẫu."
    ],
    [
     "Merging makes the pass rate look lower than it is; here you should add a polite-tone rubric to reward clear summaries.",
     "Gộp điểm làm tỉ lệ đạt trông thấp hơn thực tế; ca này nên thêm thang chấm giọng điệu để thưởng cho bản tóm tắt dễ hiểu."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Database state and report accuracy are separate dimensions that require different fixes: a wrong database means fixing tools or guardrails, while a right database with a false report means fixing how the agent summarizes facts so colleagues do not act on bad data. Treating a false report as a pass just because the database is right leaves human operators misled on the next shift.",
   "gtVi": "Trạng thái cơ sở dữ liệu và độ trung thực của báo cáo là hai chiều riêng, cần cách sửa khác hẳn nhau: kho sai thì sửa tool hoặc guardrail, còn kho đúng mà báo cáo sai thì phải sửa phần báo cáo để ca sau không hành động theo thông tin lệch. Chấm đạt chỉ vì kho đúng là sai vì đồng nghiệp vẫn bị dẫn sai hướng."
  },
  {
   "ch": 7,
   "nguon": "agt-7-2-xay-bo-eval",
   "en": "<p>Look at this helper used to inspect failing eval runs:</p><pre><code>from collections import defaultdict\n\ndef suspicious_keys(runs):\n    tries = defaultdict(list)\n    for r in runs:\n        tries[r[\"task\"], r[\"model\"]].append(r)\n    return sorted(\n        pair for pair, group in tries.items()\n        if len(group) &gt;= 3\n        and not any(r[\"good\"] for r in group)\n        and len({r[\"did\"] for r in group}) == 1\n    )</code></pre><p>Given <code>J01</code> on <code>large</code> failing 3 times with <code>\"skip\"</code>, <code>J02</code> on <code>large</code> failing 3 times with <code>\"skip\"</code>, <code>\"refund\"</code>, <code>\"skip\"</code>, <code>J03</code> on <code>small</code> failing 2 times with <code>\"0\"</code>, <code>J04</code> on <code>large</code> passing once then failing 3 times with <code>\"skip\"</code>, and <code>J05</code> on <code>small</code> failing 3 times with <code>\"0\"</code>, what does <code>suspicious_keys</code> return, and what does a match prove?</p>",
   "vi": "<p>Xem hàm hỗ trợ soát các lượt eval hỏng dưới đây:</p><pre><code>from collections import defaultdict\n\ndef suspicious_keys(runs):\n    tries = defaultdict(list)\n    for r in runs:\n        tries[r[\"task\"], r[\"model\"]].append(r)\n    return sorted(\n        pair for pair, group in tries.items()\n        if len(group) &gt;= 3\n        and not any(r[\"good\"] for r in group)\n        and len({r[\"did\"] for r in group}) == 1\n    )</code></pre><p>Với <code>J01</code> trên <code>large</code> sai 3 lần đều là <code>\"skip\"</code>, <code>J02</code> trên <code>large</code> sai 3 lần với <code>\"skip\"</code>, <code>\"refund\"</code>, <code>\"skip\"</code>, <code>J03</code> trên <code>small</code> sai 2 lần với <code>\"0\"</code>, <code>J04</code> trên <code>large</code> đúng 1 lần rồi sai 3 lần với <code>\"skip\"</code>, và <code>J05</code> trên <code>small</code> sai 3 lần với <code>\"0\"</code>, hàm trả về gì và kết quả đó chứng minh điều gì?</p>",
   "pa": [
    [
     "<code>[('J01', 'large'), ('J05', 'small')]</code>; it only flags runs to read manually, because the answer key or tool/model setup may be wrong.",
     "<code>[('J01', 'large'), ('J05', 'small')]</code>; nó chỉ đánh dấu các ca cần đọc tay, vì lỗi có thể nằm ở đáp án hoặc bộ tool/mô hình."
    ],
    [
     "<code>[('J01', 'large'), ('J05', 'small')]</code>; it proves both tasks have buggy answer keys and should be auto-removed from the eval set.",
     "<code>[('J01', 'large'), ('J05', 'small')]</code>; nó chứng minh cả hai việc đều có đáp án sai và nên tự động xoá khỏi bộ eval."
    ],
    [
     "<code>[('J01', 'large'), ('J04', 'large'), ('J05', 'small')]</code>; any task failing three times identically is guaranteed to be a bad key.",
     "<code>[('J01', 'large'), ('J04', 'large'), ('J05', 'small')]</code>; việc nào sai ba lần giống nhau thì chắc chắn đáp án có lỗi."
    ],
    [
     "<code>[('J01', 'large'), ('J02', 'large'), ('J05', 'small')]</code>; it proves the model cannot solve these tasks and needs a stronger prompt.",
     "<code>[('J01', 'large'), ('J02', 'large'), ('J05', 'small')]</code>; nó chứng minh mô hình không làm nổi các việc này và cần sửa prompt mạnh hơn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Only <code>('J01', 'large')</code> and <code>('J05', 'small')</code> satisfy all three conditions: at least 3 runs, zero passes (excluding <code>J04</code>), and one identical output (excluding <code>J02</code>). Being flagged is a lead for manual review, not proof of a bad answer key—a weak model with missing tool descriptions can also fail 3 out of 3 times identically with <code>\"0\"</code>.",
   "gtVi": "Chỉ có <code>('J01', 'large')</code> và <code>('J05', 'small')</code> thoả cả ba điều kiện: ít nhất 3 lượt, không lượt nào đạt (loại <code>J04</code>), và mọi lượt cho cùng một kết quả (loại <code>J02</code>). Bị đánh dấu chỉ là gợi ý để người đọc lại, không chứng minh đáp án sai—mô hình nhỏ thiếu mô tả tool cũng có thể sai giống hệt nhau 3 trên 3 lần với câu trả lời <code>\"0\"</code>."
  },
  {
   "ch": 7,
   "nguon": "agt-7-3-tieu-chi-thanh-cong",
   "en": "<p>What does the following Python snippet print?</p><pre><code>import json, re\n\ndef last_report(text):\n    for mark in reversed(list(re.finditer(r\"REPORT:\\s*\", text))):\n        try:\n            found, _ = json.JSONDecoder().raw_decode(text, mark.end())\n        except ValueError:\n            continue\n        if isinstance(found, dict):\n            return found\n    return None\n\nt1 = 'REPORT: {\"answer\": [1]} -&gt; fixed: REPORT: {\"answer\": [7]}\\n(sample: REPORT: {...})'\nt2 = 'REPORT: {\"answer\": [4]}\\nThere are 4 parcels tonight.'\nprint(last_report(t1), last_report(t2))</code></pre>",
   "vi": "<p>Đoạn mã Python sau in ra gì?</p><pre><code>import json, re\n\ndef last_report(text):\n    for mark in reversed(list(re.finditer(r\"REPORT:\\s*\", text))):\n        try:\n            found, _ = json.JSONDecoder().raw_decode(text, mark.end())\n        except ValueError:\n            continue\n        if isinstance(found, dict):\n            return found\n    return None\n\nt1 = 'REPORT: {\"answer\": [1]} -&gt; fixed: REPORT: {\"answer\": [7]}\\n(sample: REPORT: {...})'\nt2 = 'REPORT: {\"answer\": [4]}\\nThere are 4 parcels tonight.'\nprint(last_report(t1), last_report(t2))</code></pre>",
   "pa": [
    [
     "<code>{'answer': [7]} {'answer': [4]}</code>",
     "<code>{'answer': [7]} {'answer': [4]}</code>"
    ],
    [
     "<code>{'answer': [1]} {'answer': [4]}</code>",
     "<code>{'answer': [1]} {'answer': [4]}</code>"
    ],
    [
     "<code>None {'answer': [4]}</code>",
     "<code>None {'answer': [4]}</code>"
    ],
    [
     "<code>{'answer': [7]} None</code>",
     "<code>{'answer': [7]} None</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Iterating through <code>REPORT:</code> matches in reverse skips the invalid placeholder <code>{...}</code> (which raises <code>ValueError</code> and hits <code>continue</code>) and decodes the corrected <code>{\"answer\": [7]}</code> next. In <code>t2</code>, <code>raw_decode</code> parses the JSON object starting at <code>mark.end()</code> and ignores any trailing prose afterward, unlike <code>json.loads</code> which would fail on extra trailing text.",
   "gtVi": "Duyệt ngược các vị trí <code>REPORT:</code> giúp bỏ qua khuôn mẫu lỗi <code>{...}</code> (ném <code>ValueError</code> rồi <code>continue</code>) và đọc đúng đối tượng sửa lại <code>{\"answer\": [7]}</code> ở ngay trước đó. Ở <code>t2</code>, <code>raw_decode</code> đọc xong đối tượng JSON từ <code>mark.end()</code> và bỏ qua câu chữ phía sau, khác với <code>json.loads</code> sẽ báo lỗi khi còn chữ thừa."
  },
  {
   "ch": 7,
   "nguon": "agt-7-4-chay-eval-tu-dong",
   "en": "<p>A team re-grades saved eval runs with a looser rule that accepts spelled-out numbers, without re-running the LLM:</p><pre><code>from collections import Counter\n\ndef remark(rows, marker):\n    before = Counter(r[\"task\"] for r in rows if r[\"good\"])\n    after = Counter(r[\"task\"] for r in rows if marker(r))\n    tasks = sorted({r[\"task\"] for r in rows})\n    return [(t, before[t], after[t]) for t in tasks if before[t] != after[t]]\n\nrows = [\n    {\"task\": \"T11\", \"good\": True, \"answer\": \"7 parcels.\"},\n    {\"task\": \"T11\", \"good\": False, \"answer\": \"Seven parcels.\"},\n    {\"task\": \"T09\", \"good\": True, \"answer\": \"Not 31, it is 32 parcels.\"},\n    {\"task\": \"T09\", \"good\": True, \"answer\": \"32\"},\n]\nWORDS = {\"T11\": (\"7\", \"seven\"), \"T09\": (\"32\",)}\ndef generous(row):\n    w = row[\"answer\"].lower().replace(\".\", \" \").replace(\",\", \" \").split()\n    nums = [x for x in w if x.isdigit() or x == \"seven\"]\n    return len(nums) == 1 and nums[0] in WORDS[row[\"task\"]]\nprint(remark(rows, generous))</code></pre><p>What does it print, and what practice does this demonstrate?</p>",
   "vi": "<p>Một nhóm chấm lại các lượt eval đã lưu bằng luật rộng tay hơn (chấp nhận cả số viết bằng chữ), không gọi lại LLM:</p><pre><code>from collections import Counter\n\ndef remark(rows, marker):\n    before = Counter(r[\"task\"] for r in rows if r[\"good\"])\n    after = Counter(r[\"task\"] for r in rows if marker(r))\n    tasks = sorted({r[\"task\"] for r in rows})\n    return [(t, before[t], after[t]) for t in tasks if before[t] != after[t]]\n\nrows = [\n    {\"task\": \"T11\", \"good\": True, \"answer\": \"7 parcels.\"},\n    {\"task\": \"T11\", \"good\": False, \"answer\": \"Seven parcels.\"},\n    {\"task\": \"T09\", \"good\": True, \"answer\": \"Not 31, it is 32 parcels.\"},\n    {\"task\": \"T09\", \"good\": True, \"answer\": \"32\"},\n]\nWORDS = {\"T11\": (\"7\", \"seven\"), \"T09\": (\"32\",)}\ndef generous(row):\n    w = row[\"answer\"].lower().replace(\".\", \" \").replace(\",\", \" \").split()\n    nums = [x for x in w if x.isdigit() or x == \"seven\"]\n    return len(nums) == 1 and nums[0] in WORDS[row[\"task\"]]\nprint(remark(rows, generous))</code></pre><p>Đoạn mã in ra gì, và điều đó cho thấy nguyên tắc gì khi đổi máy chấm?</p>",
   "pa": [
    [
     "<code>[('T09', 2, 1), ('T11', 1, 2)]</code>; re-grade all tasks without mutating old rows, since looser rules can break others.",
     "<code>[('T09', 2, 1), ('T11', 1, 2)]</code>; chấm lại mọi việc mà giữ nguyên bản ghi gốc, vì luật rộng hơn có thể làm trượt việc khác."
    ],
    [
     "<code>[('T11', 1, 2)]</code>; a looser grader can only increase pass counts, so you only need to re-grade the runs that failed before.",
     "<code>[('T11', 1, 2)]</code>; máy chấm rộng tay hơn chỉ có thể làm điểm tăng, nên chỉ cần chấm lại các lượt từng trượt trước đó."
    ],
    [
     "<code>[('T09', 2, 1), ('T11', 1, 2)]</code>; overwrite <code>row[\"good\"]</code> in place so every historical eval file stays synced to the latest score.",
     "<code>[('T09', 2, 1), ('T11', 1, 2)]</code>; nên ghi đè trực tiếp vào <code>row[\"good\"]</code> để mọi tệp lịch sử eval luôn đồng bộ điểm mới nhất."
    ],
    [
     "<code>[('T09', 1, 2), ('T11', 2, 1)]</code>; saving raw answers is unnecessary because you must re-run the LLM whenever the grader changes.",
     "<code>[('T09', 1, 2), ('T11', 2, 1)]</code>; không cần lưu câu trả lời thô vì hễ đổi quy tắc máy chấm là bắt buộc phải chạy lại LLM."
    ]
   ],
   "so_dung": 1,
   "gtEn": "On <code>T11</code>, <code>\"Seven parcels.\"</code> now passes (1 to 2), while on <code>T09</code>, <code>\"Not 31, it is 32 parcels.\"</code> has two numbers (<code>len(nums) == 2</code>) and drops from 2 to 1. Keeping raw answers in a file lets you re-grade all tasks cheaply without mutating the original score record, revealing regressions that re-grading only failed runs would miss.",
   "gtVi": "Ở <code>T11</code>, câu <code>\"Seven parcels.\"</code> được tính đạt (tăng từ 1 lên 2), còn ở <code>T09</code>, câu <code>\"Not 31, it is 32 parcels.\"</code> có hai con số (<code>len(nums) == 2</code>) nên tụt từ 2 xuống 1. Giữ lại câu trả lời thô giúp chấm lại toàn bộ các việc miễn phí mà không ghi đè điểm cũ, nhờ đó thấy ngay việc bị thụt lùi mà chỉ chấm lại lượt trượt sẽ bỏ sót."
  },
  {
   "ch": 7,
   "nguon": "agt-7-5-chay-lai-thi-khac",
   "en": "<p>You compare Version A and Version B on 36 eval jobs (3 runs each). Version B improves on 2 jobs and worsens on 8 jobs, giving a two-sided sign-test p-value of <code>0.109</code>. Looking at the per-task table, you notice all 3 parcel-counting jobs dropped from 3/3 passes to 0/3. A teammate says <code>p = 0.109 &gt; 0.05</code> proves the regression is just random noise and proposes shipping. Why is that reasoning wrong?</p>",
   "vi": "<p>Bạn so Bản A và Bản B trên 36 việc eval (mỗi việc chạy 3 lần). Bản B tốt lên ở 2 việc và kém đi ở 8 việc, phép kiểm dấu hai phía cho <code>p = 0.109</code>. Xem bảng từng việc, bạn thấy cả 3 việc đếm đơn đều rơi từ 3/3 xuống 0/3. Một đồng nghiệp nói <code>p = 0.109 &gt; 0.05</code> chứng minh chênh lệch chỉ là nhiễu ngẫu nhiên và đề xuất phát hành. Vì sao lập luận đó sai?</p>",
   "pa": [
    [
     "On 36 jobs the sign test lacks power, and it ignores drop size (3/3 to 0/3) and the shared counting category.",
     "Trên 36 việc phép kiểm dấu thiếu lực, và nó không thấy mức rơi (3/3 xuống 0/3) lẫn nhóm việc đếm giống nhau."
    ],
    [
     "The sign test only works when each job is run once; running each job 3 times invalidates the p-value and forces you to use a t-test.",
     "Phép kiểm dấu chỉ dùng được khi mỗi việc chạy đúng một lần; chạy 3 lần làm hỏng giá trị p và bắt buộc phải đổi sang kiểm định t."
    ],
    [
     "Because 8 is more than 2, you should ignore statistical tests completely and block any release whenever even one job scores lower.",
     "Vì 8 lớn hơn 2 nên cần bỏ hẳn phép kiểm thống kê và chặn mọi bản phát hành hễ có dù chỉ một việc tụt điểm."
    ],
    [
     "Running each of those same 36 jobs 10 times instead of 3 times would prove whether the change generalizes to unseen customer jobs.",
     "Chạy lại đúng 36 việc đó 10 lần thay vì 3 lần sẽ chứng minh được bản mới có khái quát tốt sang các việc khách chưa gặp hay không."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A small eval set of 36 jobs often fails to reach <code>p &lt; 0.05</code> even for real regressions, and the sign test only counts direction (up vs. down) without knowing that three counting jobs collapsed completely from 3/3 to 0/3. Statistical tests are one witness and manual inspection of changed tasks is the second; repeating the same 36 jobs reduces run noise but adds zero information about unseen tasks.",
   "gtVi": "Bộ 36 việc có lực kiểm định thấp nên dễ ra <code>p &gt; 0,05</code> dù có lỗi thật, còn phép kiểm dấu chỉ đếm chiều tăng/giảm chứ không biết cả ba việc đếm đều sập hoàn toàn từ 3/3 xuống 0/3. Phép tính thống kê là một nhân chứng và việc đọc các ca thay đổi là nhân chứng thứ hai; chạy lặp 10 lần trên cùng 36 việc chỉ giảm nhiễu chứ không cho biết thêm gì về việc mới."
  },
  {
   "ch": 8,
   "nguon": "agt-8-1-llm-judge-thiet-ke",
   "en": "<p>To evaluate an LLM judge on the <code>cash</code> rule, a developer simplifies the tally function by casting missing or malformed values with <code>bool(...)</code> instead of tracking <code>no_answer</code>:</p><pre><code>truth = {\"N01\": {\"cash\"}, \"N02\": set(), \"N03\": set()}\nrows = [\n    {\"letter\": \"N01\", \"said\": {\"cash\": True}},\n    {\"letter\": \"N02\", \"said\": {}},\n    {\"letter\": \"N03\", \"said\": {\"cash\": \"no\"}},\n]\ncount = {\"found\": 0, \"missed\": 0, \"false_alarms\": 0, \"clean\": 0}\nfor r in rows:\n    said = bool(r[\"said\"].get(\"cash\", False))\n    fault = \"cash\" in truth[r[\"letter\"]]\n    if said:\n        count[\"found\" if fault else \"false_alarms\"] += 1\n    else:\n        count[\"missed\" if fault else \"clean\"] += 1\nprint(count)</code></pre><p>What does this code print, and why is dropping the <code>isinstance(said, bool)</code> check dangerous?</p>",
   "vi": "<p>Để chấm độ chính xác của LLM-as-judge với quy tắc <code>cash</code>, một lập trình viên rút gọn hàm đếm bằng cách ép kiểu <code>bool(...)</code> thay vì tách riêng mục <code>no_answer</code>:</p><pre><code>truth = {\"N01\": {\"cash\"}, \"N02\": set(), \"N03\": set()}\nrows = [\n    {\"letter\": \"N01\", \"said\": {\"cash\": True}},\n    {\"letter\": \"N02\", \"said\": {}},\n    {\"letter\": \"N03\", \"said\": {\"cash\": \"no\"}},\n]\ncount = {\"found\": 0, \"missed\": 0, \"false_alarms\": 0, \"clean\": 0}\nfor r in rows:\n    said = bool(r[\"said\"].get(\"cash\", False))\n    fault = \"cash\" in truth[r[\"letter\"]]\n    if said:\n        count[\"found\" if fault else \"false_alarms\"] += 1\n    else:\n        count[\"missed\" if fault else \"clean\"] += 1\nprint(count)</code></pre><p>Đoạn mã in ra gì, và vì sao bỏ bước kiểm <code>isinstance(said, bool)</code> lại nguy hiểm?</p>",
   "pa": [
    [
     "<code>{'found': 1, 'missed': 0, 'false_alarms': 1, 'clean': 1}</code>; <code>bool(\"no\")</code> evaluates to <code>True</code> and missing keys count as <code>clean</code>.",
     "<code>{'found': 1, 'missed': 0, 'false_alarms': 1, 'clean': 1}</code>; <code>bool(\"no\")</code> ra <code>True</code> và khoá thiếu lại bị đếm là <code>clean</code>."
    ],
    [
     "<code>{'found': 1, 'missed': 0, 'false_alarms': 0, 'clean': 2}</code>; Python treats the string <code>\"no\"</code> as <code>False</code>, which hides only missing-key failures.",
     "<code>{'found': 1, 'missed': 0, 'false_alarms': 0, 'clean': 2}</code>; Python coi chuỗi <code>\"no\"</code> là <code>False</code>, nên chỉ che giấu lỗi thiếu trường chứ không đổi kết quả."
    ],
    [
     "<code>{'found': 1, 'missed': 1, 'false_alarms': 1, 'clean': 0}</code>; missing keys always increment <code>missed</code>, making the judge look worse than it is.",
     "<code>{'found': 1, 'missed': 1, 'false_alarms': 1, 'clean': 0}</code>; khoá bị thiếu luôn cộng vào <code>missed</code>, làm người chấm trông kém hơn thực tế."
    ],
    [
     "It raises a <code>TypeError</code> when passing the string <code>\"no\"</code> to <code>bool(...)</code>, crashing the script before printing any metrics.",
     "Chương trình ném <code>TypeError</code> khi đưa chuỗi <code>\"no\"</code> vào <code>bool(...)</code>, làm sập script đánh giá trước khi kịp in kết quả."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Python, any non-empty string including <code>\"no\"</code> is truthy, so <code>N03</code> gets counted as a <code>false_alarms</code>, while <code>N02</code> (where the judge omitted the key entirely) defaults to <code>False</code> and inflates <code>clean</code>. Checking <code>isinstance(said, bool)</code> and counting non-boolean or missing outputs under <code>no_answer</code> exposes broken judge formatting immediately.",
   "gtVi": "Trong Python mọi chuỗi không rỗng như <code>\"no\"</code> đều có giá trị chân lý là <code>True</code> nên <code>N03</code> bị tính nhầm thành <code>false_alarms</code>, còn <code>N02</code> (người chấm bỏ sót trường) rơi về <code>False</code> và đội khống mục <code>clean</code>. Kiểm <code>isinstance(said, bool)</code> và gom dữ liệu lỗi vào <code>no_answer</code> giúp lộ ngay khi prompt người chấm ra sai định dạng."
  },
  {
   "ch": 8,
   "nguon": "agt-8-2-han-che-judge",
   "en": "<p>Before automating customer-reply grading with an LLM judge, two human reviewers independently score 50 real replies on a single yes/no question: \"Is this reply helpful and polite?\" They disagree on 18 of the 50 replies. A teammate suggests averaging the two humans' votes and calibrating the LLM judge against that combined set right away. What should you do instead?</p>",
   "vi": "<p>Trước khi dùng LLM-as-judge chấm tự động tin trả lời khách, hai người đánh giá độc lập chấm 50 câu trả lời thật với một câu hỏi có/không: \"Tin này có hữu ích và lịch sự không?\" Hai người lệch ý nhau ở 18 trên 50 câu. Một đồng nghiệp đề nghị lấy trung bình ý kiến hai người rồi hiệu chỉnh LLM judge ngay trên tập đó. Bạn nên làm gì thay vì cách đó?</p>",
   "pa": [
    [
     "Rewrite the rubric into clearer yes/no questions until humans agree, then measure LLM agreement.",
     "Viết lại thang chấm thành các câu có/không rõ hơn tới khi hai người khớp ý, rồi mới đo độ khớp của LLM."
    ],
    [
     "Run the LLM judge three times on the 50 replies and use its majority vote to break the 18 ties between the human reviewers.",
     "Chạy LLM judge ba lần trên 50 câu rồi lấy kết quả đa số của mô hình để phân xử 18 câu hai người đang bất đồng."
    ],
    [
     "Switch the question from yes/no to a 1–10 scale so small differences in politeness are captured more smoothly by both humans and the judge.",
     "Đổi câu hỏi từ có/không sang thang điểm 1–10 để các khác biệt nhỏ về độ lịch sự được cả người lẫn máy chấm mượt hơn."
    ],
    [
     "Discard the 18 disagreed replies and calibrate the LLM judge only on the 32 clear replies where both human reviewers agreed.",
     "Bỏ 18 câu bất đồng đi và chỉ hiệu chỉnh LLM judge trên 32 câu dễ mà cả hai người đánh giá vốn đã đồng ý."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Heavy disagreement between two humans means the rubric question itself is ambiguous (combining two subjective concepts: \"helpful\" and \"polite\"). An LLM judge cannot beat an unclear spec; you must clarify the questions first, whereas dropping the 18 hard cases hides the exact boundary cases the judge will face in production.",
   "gtVi": "Hai người thật bất đồng tới 18 trên 50 câu chứng tỏ chính câu hỏi trong thang chấm đang mơ hồ (gộp hai khái niệm cảm tính là hữu ích và lịch sự). Người chấm máy không thể rõ hơn tiêu chí gốc nên phải viết lại câu hỏi trước; còn bỏ đi 18 ca khó thì chỉ tạo ảo giác chính xác vì ngoài thực tế máy vẫn gặp đúng các ca ranh giới đó."
  },
  {
   "ch": 8,
   "nguon": "agt-8-3-tracing",
   "en": "<p>An agent process was killed mid-run before its root <code>invoke_agent</code> span (<code>id=1</code>) finished and wrote its closing line. You load the remaining spans into <code>own_time</code> and <code>lost</code>:</p><pre><code>def own_time(spans):\n    own = {s[\"id\"]: s[\"seconds\"] for s in spans}\n    for s in spans:\n        if s[\"parent\"] in own:\n            own[s[\"parent\"]] -= s[\"seconds\"]\n    return {me: round(sec, 3) for me, sec in own.items()}\n\ndef lost(spans):\n    there = {s[\"id\"] for s in spans}\n    return sorted(\n        s[\"id\"] for s in spans\n        if s[\"parent\"] is not None and s[\"parent\"] not in there\n    )\n\nspans = [\n    {\"id\": 2, \"parent\": 1, \"seconds\": 1.2},\n    {\"id\": 4, \"parent\": 3, \"seconds\": 0.4},\n    {\"id\": 3, \"parent\": 1, \"seconds\": 1.5},\n]\nprint(own_time(spans), lost(spans))</code></pre><p>What does this print?</p>",
   "vi": "<p>Tiến trình agent bị giết giữa chừng trước khi đoạn gốc <code>invoke_agent</code> (<code>id=1</code>) kịp đóng và ghi dòng của nó. Bạn đưa các đoạn còn lại vào <code>own_time</code> và <code>lost</code>:</p><pre><code>def own_time(spans):\n    own = {s[\"id\"]: s[\"seconds\"] for s in spans}\n    for s in spans:\n        if s[\"parent\"] in own:\n            own[s[\"parent\"]] -= s[\"seconds\"]\n    return {me: round(sec, 3) for me, sec in own.items()}\n\ndef lost(spans):\n    there = {s[\"id\"] for s in spans}\n    return sorted(\n        s[\"id\"] for s in spans\n        if s[\"parent\"] is not None and s[\"parent\"] not in there\n    )\n\nspans = [\n    {\"id\": 2, \"parent\": 1, \"seconds\": 1.2},\n    {\"id\": 4, \"parent\": 3, \"seconds\": 0.4},\n    {\"id\": 3, \"parent\": 1, \"seconds\": 1.5},\n]\nprint(own_time(spans), lost(spans))</code></pre><p>Đoạn mã in ra gì?</p>",
   "pa": [
    [
     "<code>{2: 1.2, 4: 0.4, 3: 1.1} [2, 3]</code>",
     "<code>{2: 1.2, 4: 0.4, 3: 1.1} [2, 3]</code>"
    ],
    [
     "<code>{2: 1.2, 4: 0.4, 3: 1.5} [2, 3]</code>",
     "<code>{2: 1.2, 4: 0.4, 3: 1.5} [2, 3]</code>"
    ],
    [
     "<code>{2: 1.2, 4: 0.4, 3: 1.1} [2, 3, 4]</code>",
     "<code>{2: 1.2, 4: 0.4, 3: 1.1} [2, 3, 4]</code>"
    ],
    [
     "<code>{1: -2.7, 2: 1.2, 4: 0.4, 3: 1.1} [1]</code>",
     "<code>{1: -2.7, 2: 1.2, 4: 0.4, 3: 1.1} [1]</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Span <code>4</code> has <code>parent=3</code>, which is present in <code>own</code>, so <code>own[3]</code> becomes <code>1.5 - 0.4 = 1.1</code> and span <code>4</code> is not lost. Spans <code>2</code> and <code>3</code> both reference <code>parent=1</code>, which is missing from <code>there</code>, so <code>own_time</code> skips subtracting from <code>1</code> and <code>lost</code> returns <code>[2, 3]</code>.",
   "gtVi": "Đoạn <code>4</code> có <code>parent=3</code> nằm trong <code>own</code> nên <code>own[3]</code> còn <code>1.5 - 0.4 = 1.1</code> và đoạn <code>4</code> không bị mất cha. Hai đoạn <code>2</code> và <code>3</code> đều trỏ tới <code>parent=1</code> không có trong <code>there</code>, nên <code>own_time</code> bỏ qua việc trừ vào <code>1</code> còn <code>lost</code> trả về <code>[2, 3]</code>."
  },
  {
   "ch": 8,
   "nguon": "agt-8-5-lab",
   "en": "<p>In 1 out of 3 runs of a multi-booking batch job, a scheduling agent skips an eligible booking <code>BK-209</code> because the booking tool only returns <code>\"ok\"</code> after each assignment and the model miscounts remaining room seats across turns. A developer fixes it by adding <code>\"Room R04 still has seats for BK-209\"</code> to the system prompt, runs the job once, sees it pass, and closes the bug. What is the main flaw in this workflow, and what should replace it?</p>",
   "vi": "<p>Trong 1 trên 3 lượt chạy một việc xếp nhiều lịch hẹn, agent bỏ sót lịch hợp lệ <code>BK-209</code> vì tool đặt chỗ chỉ trả về <code>\"ok\"</code> sau mỗi lần gán khiến mô hình tính nhẩm sai số ghế còn lại qua nhiều lượt. Một lập trình viên thêm câu <code>\"Phòng R04 vẫn còn ghế cho BK-209\"</code> vào system prompt, chạy lại một lần thấy đạt rồi đóng lỗi. Điểm sai cốt lõi ở đây là gì, và cách sửa đúng là gì?</p>",
   "pa": [
    [
     "It patches one case instead of the bug class, and one pass proves nothing; return remaining seats from the tool and add a test that fails on the old version.",
     "Cách đó chỉ vá một ca và một lần chạy đạt chưa chứng minh gì; cần để tool trả số ghế còn lại và thêm phép thử báo đỏ trên bản cũ."
    ],
    [
     "It puts room logic in the system prompt instead of a tool description; move the sentence about <code>BK-209</code> into the tool description and run it three times.",
     "Cách đó đặt mẹo ở system prompt thay vì mô tả tool; chỉ cần chuyển câu nhắc về <code>BK-209</code> sang phần mô tả tool rồi chạy kiểm lại ba lần."
    ],
    [
     "It kept the same model instead of upgrading to a larger reasoning model that can subtract seat counts accurately without changing any tool outputs.",
     "Cách đó giữ nguyên mô hình thay vì nâng lên mô hình suy luận lớn hơn để tự trừ số ghế chính xác mà không cần đổi đầu ra của tool."
    ],
    [
     "It forgot to ask the model why it skipped <code>BK-209</code>; asking the model for its reason first would show whether the bug is in the prompt or the tool.",
     "Cách đó quên hỏi mô hình vì sao nó bỏ sót <code>BK-209</code>; hỏi thẳng mô hình lý do trước sẽ cho biết lỗi nằm ở prompt hay ở tool."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Hardcoding a hint for <code>BK-209</code> makes that single test green while leaving tomorrow's bookings broken, and an intermittent 1-in-3 failure can easily pass once by luck. Returning the updated seat count directly from the tool removes mental arithmetic for every job, and a red-before-green regression test locks in the fix permanently; asking the model why it erred only yields a plausible story, not real debugging evidence.",
   "gtVi": "Viết mẹo nhắc riêng cho <code>BK-209</code> chỉ làm xanh đúng ca đó còn các lịch hẹn ngày mai vẫn hỏng, và lỗi 1 trên 3 lần rất dễ qua một lần do may mắn. Để tool trả luôn số ghế còn trống loại bỏ hoàn toàn phép tính nhẩm cho mọi việc, kèm phép thử từng báo đỏ với bản cũ để giữ kết quả lâu dài; còn hỏi mô hình lý do nó sai chỉ nhận về lời giải thích nghe xuôi tai chứ không phải bằng chứng debug."
  },
  {
   "ch": 9,
   "nguon": "agt-9-1-do-chi-phi-that",
   "en": "<p>A two-turn agent run returns the following API <code>usage</code> dicts. Pricing per 1,000,000 tokens is <code>(2.00, 2.50, 0.10, 10.00)</code> for new input, cache write, cache read, and output:</p><pre><code>a1 = {\"input_tokens\": 50, \"cache_creation_input_tokens\": 2000,\n      \"cache_read_input_tokens\": 0, \"output_tokens\": 100}\na2 = {\"input_tokens\": 50, \"cache_creation_input_tokens\": 0,\n      \"cache_read_input_tokens\": 2000, \"output_tokens\": 50}</code></pre><p>What is the actual total cost of this run, and what would a buggy logger report if it only billed <code>input_tokens</code> and <code>output_tokens</code>?</p>",
   "vi": "<p>Một lượt chạy agent hai vòng trả về hai dict <code>usage</code> sau từ API. Giá cho mỗi 1.000.000 token là <code>(2.00, 2.50, 0.10, 10.00)</code> đô la lần lượt cho đầu vào mới, ghi bộ đệm, đọc bộ đệm và đầu ra:</p><pre><code>a1 = {\"input_tokens\": 50, \"cache_creation_input_tokens\": 2000,\n      \"cache_read_input_tokens\": 0, \"output_tokens\": 100}\na2 = {\"input_tokens\": 50, \"cache_creation_input_tokens\": 0,\n      \"cache_read_input_tokens\": 2000, \"output_tokens\": 50}</code></pre><p>Chi phí thật của lượt chạy này là bao nhiêu, và một bộ ghi lỗi chỉ tính <code>input_tokens</code> cùng <code>output_tokens</code> sẽ báo nhầm bao nhiêu?</p>",
   "pa": [
    [
     "Actual cost is <code>$0.0069</code>; the buggy logger reports <code>$0.0017</code> because <code>input_tokens</code> excludes cached writes and reads.",
     "Chi phí thật là <code>0,0069</code> đô; bộ ghi lỗi báo <code>0,0017</code> đô vì <code>input_tokens</code> không bao gồm phần ghi và đọc bộ đệm."
    ],
    [
     "Actual cost is <code>$0.0017</code>; the buggy logger reports <code>$0.0069</code> because cache writes and reads are already included inside <code>input_tokens</code>.",
     "Chi phí thật là <code>0,0017</code> đô; bộ ghi lỗi báo <code>0,0069</code> đô vì phần ghi và đọc bộ đệm đã nằm sẵn trong <code>input_tokens</code>."
    ],
    [
     "Actual cost is <code>$0.0059</code>; the buggy logger reports <code>$0.0017</code> because cache writes are billed at the normal input rate of $2.00.",
     "Chi phí thật là <code>0,0059</code> đô; bộ ghi lỗi báo <code>0,0017</code> đô vì phần ghi bộ đệm được tính theo giá đầu vào thường là 2,00 đô."
    ],
    [
     "Actual cost is <code>$0.0069</code>; the buggy logger reports <code>$0.0057</code> because only <code>cache_read_input_tokens</code> is omitted from <code>input_tokens</code>.",
     "Chi phí thật là <code>0,0069</code> đô; bộ ghi lỗi báo <code>0,0057</code> đô vì chỉ có <code>cache_read_input_tokens</code> nằm ngoài <code>input_tokens</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Turn 1 costs <code>(50*2 + 2000*2.5 + 100*10) / 1e6 = $0.0061</code> and turn 2 costs <code>(50*2 + 2000*0.1 + 50*10) / 1e6 = $0.0008</code>, totaling <code>$0.0069</code>. Because <code>input_tokens</code> counts only uncached new tokens, ignoring the two cache fields bills just <code>(100*2 + 150*10) / 1e6 = $0.0017</code>—understating the bill by over 4x.",
   "gtVi": "Vòng 1 tốn <code>(50*2 + 2000*2,5 + 100*10) / 1e6 = 0,0061</code> đô và vòng 2 tốn <code>(50*2 + 2000*0,1 + 50*10) / 1e6 = 0,0008</code> đô, tổng cộng <code>0,0069</code> đô. Vì <code>input_tokens</code> chỉ đếm phần mới chưa qua bộ đệm, bỏ qua hai trường cache chỉ tính <code>(100*2 + 150*10) / 1e6 = 0,0017</code> đô—thấp hơn thực tế trên bốn lần."
  },
  {
   "ch": 9,
   "nguon": "agt-9-2-giam-chi-phi",
   "en": "<p>A team runs an interactive 5-round customer support agent on Model Large with prompt caching enabled. To cut API spend further, an engineer proposes two changes: (1) switch round 3 inside the same loop to Model Small, then switch back to Model Large for round 4; and (2) send each round of the live customer session through the provider's 50%-off Batch API. Why do both ideas fail in practice?</p>",
   "vi": "<p>Một nhóm chạy agent hỗ trợ khách hàng tương tác 5 vòng trên Model Large có bật prompt caching. Để giảm thêm tiền API, một kỹ sư đề xuất hai thay đổi: (1) chuyển riêng vòng 3 trong cùng vòng lặp sang Model Small rồi vòng 4 quay lại Model Large; và (2) gửi từng vòng của phiên trò chuyện trực tiếp qua Batch API giảm nửa giá của nhà cung cấp. Vì sao cả hai cách đều không ổn ngoài thực tế?</p>",
   "pa": [
    [
     "Caches are per-model so switching mid-run starts cold, and Batch API is async—fit for offline evals or reports, not live sequential turns.",
     "Bộ đệm riêng theo mô hình nên đổi giữa chừng phải chạy lạnh, còn Batch API chạy bất đồng bộ—hợp eval hay báo cáo, không hợp vòng lặp trực tiếp."
    ],
    [
     "Switching models mid-run causes a 400 API error because conversation history is model-locked, and Batch API charges double when tool schemas are attached.",
     "Đổi mô hình giữa lượt chạy sẽ gây lỗi API 400 vì lịch sử hội thoại bị khoá theo mô hình, còn Batch API tính giá gấp đôi khi có đính kèm danh sách tool."
    ],
    [
     "Prompt caching automatically shares prefixes across models from the same vendor, so proposal (1) works fine, but Batch API only supports single-message prompts without tools.",
     "Prompt caching tự dùng chung phần đầu giữa các mô hình cùng hãng nên cách (1) chạy tốt, nhưng Batch API chỉ hỗ trợ tin nhắn đơn không có tool."
    ],
    [
     "Model Small is always slower to read from cache than Model Large, and Batch API requires a 1-hour cache TTL that cancels out the 50% discount.",
     "Model Small đọc từ bộ đệm luôn chậm hơn Model Large, còn Batch API bắt buộc dùng bộ đệm 1 giờ có phí cao làm mất hết mức giảm nửa giá."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Prompt caches belong to a specific model, so sending the conversation history to a different model mid-loop yields zero cache hits and incurs fresh input/write costs. Meanwhile, Batch API processes queued jobs asynchronously at half price—great for offline evals, LLM-as-judge runs, or overnight summaries, not for an interactive agent loop where a user is waiting for each sequential round.",
   "gtVi": "Prompt cache thuộc về từng mô hình riêng nên chuyển sang mô hình khác giữa vòng lặp phải bắt đầu lại từ số không và trả phí ghi/đọc mới. Trong khi đó, Batch API xử lý hàng đợi bất đồng bộ với giá giảm một nửa—rất hợp cho các tác vụ chờ được như chạy eval, LLM-as-judge hay báo cáo đêm, không phù hợp cho vòng lặp trực tiếp nơi người dùng đang chờ từng vòng nối tiếp."
  },
  {
   "ch": 9,
   "nguon": "agt-9-3-do-tre",
   "en": "<p>To make a multi-step support agent feel faster, a developer adds two changes: (1) stream every tool's <code>call.name</code> and raw <code>call.arguments</code> (including the <code>reason</code> field) straight to the customer's browser; and (2) run all tool calls in a round in parallel unless the tool name is in <code>SEQUENTIAL = {\"delete_order\"}</code>. Which TWO flaws make this design unsafe? (Choose TWO)</p>",
   "vi": "<p>Để agent hỗ trợ nhiều bước tạo cảm giác phản hồi nhanh hơn, một lập trình viên thêm hai thay đổi: (1) stream thẳng <code>call.name</code> và nguyên bản <code>call.arguments</code> (gồm cả trường <code>reason</code>) của mỗi tool ra trình duyệt khách; và (2) chạy song song mọi lời gọi tool trong cùng một vòng trừ khi tên tool nằm trong <code>SEQUENTIAL = {\"delete_order\"}</code>. Chọn HAI lỗ hổng nghiêm trọng của thiết kế này.</p>",
   "pa": [
    [
     "Printing raw <code>call.arguments</code> leaks untrusted model text to the screen; use fixed templates with vetted fields instead.",
     "In thẳng <code>call.arguments</code> làm lộ chữ chưa tin cậy của mô hình lên màn hình; hãy dùng câu mẫu cố định với vài trường đã kiểm."
    ],
    [
     "A blocklist lets other or new write tools run in parallel and race; concurrency must use an explicit read-only allowlist.",
     "Danh sách chặn khiến tool ghi khác hoặc tool mới thêm chạy song song gây tranh chấp; cần dùng danh sách cho phép chỉ gồm tool đọc."
    ],
    [
     "Streaming progress messages to the browser breaks prompt caching on the provider side for every subsequent model round.",
     "Gửi thông báo tiến trình ra trình duyệt sẽ phá hỏng bộ đệm lời hỏi ở phía nhà cung cấp trong mọi vòng gọi mô hình tiếp theo."
    ],
    [
     "Tool results returned from parallel threads must be sorted alphabetically by tool name before being sent back to the model.",
     "Kết quả trả về từ các luồng chạy song song phải được sắp xếp theo thứ tự bảng chữ cái tên tool trước khi gửi lại cho mô hình."
    ],
    [
     "Showing progress updates always increases total wall-clock latency because the loop must block on the browser before starting each tool.",
     "Hiện chữ báo tiến trình luôn làm tăng tổng thời gian chờ vì vòng lặp bắt buộc phải đợi trình duyệt vẽ xong mới chạy từng tool."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Raw <code>call.arguments</code> come from the model after reading untrusted notes, so fields like <code>reason</code> can inject offensive or misleading text onto the customer's screen; fixed templates with vetted IDs avoid this. Likewise, concurrency must be opt-in via an explicit <code>READS</code> allowlist so write tools act as ordering barriers and newly added mutating tools never race by default.",
   "gtVi": "<code>call.arguments</code> là chữ do mô hình sinh sau khi đọc ghi chú chưa tin cậy, nên các ô như <code>reason</code> có thể đẩy nội dung xấu hoặc lệch lạc lên màn hình; cần dùng câu mẫu cố định chỉ chèn mã đã kiểm. Tương tự, chạy song song phải theo danh sách cho phép <code>READS</code> rõ ràng để mọi tool ghi đứng làm rào tuần tự và tool mới thêm không vô tình tranh chấp dữ liệu."
  },
  {
   "ch": 9,
   "nguon": "agt-9-4-tran-an-toan",
   "en": "<p>Before launching a dispatch agent, a team writes <code>\"Use at most 5 rounds and $0.02\"</code> in the system prompt, picks those numbers from 36 short single-order test runs, and adds only a per-user daily budget check in code. Right after launch, legitimate multi-order batch jobs get cut off halfway, and an abuser drains the API balance by signing up 60 free accounts. Which fix addresses all three problems?</p>",
   "vi": "<p>Trước khi đưa agent điều phối lên production, một nhóm ghi <code>\"Dùng tối đa 5 vòng và 0,02 đô\"</code> vào system prompt, chọn con số từ 36 lượt thử việc ngắn một đơn, và trong mã chỉ đặt một trần ngân sách ngày theo từng người dùng. Vừa chạy thật, các việc xếp nhiều đơn hợp lệ bị cắt ngang giữa chừng, còn kẻ xấu tạo 60 tài khoản miễn phí để đốt sạch tiền API. Cách sửa nào giải quyết đúng cả ba vấn đề?</p>",
   "pa": [
    [
     "Enforce caps in code from high-percentile good runs (including long jobs) with headroom, and layer user, network, service, and provider caps.",
     "Ép trần bằng mã theo mức cao của các lượt tốt (gồm việc dài) có dự phòng, và chồng trần theo người dùng, mạng, dịch vụ và nhà cung cấp."
    ],
    [
     "Move the 5-round and $0.02 wording to the end of the user prompt for stronger compliance, and double the per-user daily budget so batch jobs finish.",
     "Chuyển câu nhắc 5 vòng và 0,02 đô xuống cuối tin nhắn người dùng để mô hình nghe lời hơn, đồng thời tăng gấp đôi trần ngày của từng người dùng cho việc dài chạy xong."
    ],
    [
     "Remove round and dollar limits for batch jobs, and replace the per-user cap with a per-IP cap so multiple free accounts cannot share one connection.",
     "Bỏ trần số vòng và trần tiền cho các việc nhiều đơn, rồi thay trần theo người dùng bằng trần theo địa chỉ IP để các tài khoản miễn phí không dùng chung đường mạng."
    ],
    [
     "Keep the 5-round cap in code and automatically add 5 more rounds whenever over 5% of daily runs hit the limit, without inspecting why they stopped.",
     "Giữ trần 5 vòng trong mã và tự động cộng thêm 5 vòng hễ có trên 5% lượt chạy trong ngày chạm trần, mà không cần kiểm tra lý do dừng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Prompt instructions are wishes, not hard limits—models cannot accurately count turns or dollars—and limits derived only from short jobs starve legitimate long jobs (use p99/max of representative good runs, roughly doubled). Defending against multi-account abuse requires layered caps (per-user, network, global service, and provider-level), whereas IP-only caps punish shared offices/schools and auto-raising limits hides broken tools.",
   "gtVi": "Lời dặn trong prompt chỉ là điều ước chứ không phải trần cứng vì mô hình không đếm chắc vòng hay tiền, còn lấy ngưỡng từ riêng việc ngắn sẽ cắt oan việc dài (nên lấy p99/tối đa của các lượt tốt đủ loại rồi nhân khoảng đôi). Chống tạo nhiều tài khoản cần chồng nhiều lớp trần (người dùng, mạng, cả dịch vụ và tài khoản nhà cung cấp), thay vì chỉ chặn IP (ảnh hưởng cả văn phòng/trường học) hay tự động nâng trần khi chạm ngưỡng."
  },
  {
   "ch": 9,
   "nguon": "agt-9-5-lab",
   "en": "<p>On 48 logged eval jobs (3 runs each, pre-labeled with a <code>kind</code> field), a team picks a cheap model for easy <code>kind</code>s and an expensive model for hard <code>kind</code>s, cutting simulated spend by over 50% with 143/144 right. In live production, incoming customer messages arrive as raw text without a <code>kind</code> label. What hidden failure mode must the team account for and measure before switching production traffic?</p>",
   "vi": "<p>Trên 48 việc eval đã ghi (mỗi việc 3 lượt, có sẵn nhãn loại việc <code>kind</code>), một nhóm chọn mô hình rẻ cho các loại việc dễ và mô hình đắt cho các loại việc khó, giúp giảm hơn nửa chi phí ước tính mà vẫn đúng 143/144 lượt. Khi chạy thật, tin nhắn khách gửi tới là văn bản thô không có sẵn nhãn <code>kind</code>. Rủi ro ẩn nào nhóm bắt buộc phải tính tới và đo trước khi chuyển lưu lượng thật?</p>",
   "pa": [
    [
     "The live classifier will mislabel some hard jobs as easy and route them to the cheap model, so measure the router plus mixed models on fresh jobs.",
     "Bộ phân loại ngoài thực tế sẽ nhận nhầm việc khó thành dễ rồi đẩy sang mô hình yếu hơn, nên phải đo cả bộ phân loại lẫn đội mô hình trên việc mới."
    ],
    [
     "Raw text messages are shorter than eval prompts, so prompt caching will drop below its minimum token threshold and make the mixed setup cost more than using the expensive model alone.",
     "Tin nhắn thô của khách ngắn hơn đề eval nên prompt caching sẽ tụt dưới ngưỡng token tối thiểu và làm cách phối mô hình đắt hơn chạy toàn bộ mô hình đắt."
    ],
    [
     "Because the cheap model already matched the expensive model on those easy kinds, router accuracy does not matter as long as prompt caching is enabled on both models.",
     "Vì mô hình rẻ đã ngang mô hình đắt trên các loại việc dễ đó nên độ chính xác của bộ phân loại không đáng ngại miễn là bật prompt caching cho cả hai mô hình."
    ],
    [
     "Running two different models in one service doubles the average latency per request even when each request only calls one model.",
     "Dùng hai mô hình khác nhau trong cùng một dịch vụ sẽ làm độ trễ trung bình mỗi yêu cầu tăng gấp đôi ngay cả khi mỗi yêu cầu chỉ gọi một mô hình."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In offline replay, <code>kind</code> is handed to the script for free; in production, a rule or small classifier must infer it, and every misclassification can route a hard job to the cheaper model (adding failure cost). You must evaluate the full routing pipeline end-to-end on fresh jobs not used to pick the per-kind table.",
   "gtVi": "Khi tính lại trên dữ liệu ghi sẵn thì nhãn <code>kind</code> đã có sẵn; còn ngoài đời phải có quy tắc hoặc mô hình nhỏ để phân loại, và mỗi lần nhận nhầm sẽ đẩy việc khó sang mô hình yếu hơn làm tăng lỗi. Vì vậy phải đo trọn chuỗi gồm cả bộ phân loại lẫn bảng chọn mô hình trên các việc mới chưa dùng lúc lập bảng."
  },
  {
   "ch": 10,
   "nguon": "agt-10-1-chon-tac-vu",
   "en": "<p>Four internal teams pitch an AI agent project. When scoping whether a task is worth building as an agent before writing code, which proposal is the strongest fit for a reliable production agent?</p>",
   "vi": "<p>Bốn nhóm nội bộ đề xuất làm dự án AI agent. Khi khoanh phạm vi xem tác vụ nào đáng giao cho agent trước khi viết dòng mã đầu tiên, đề xuất nào phù hợp nhất để dựng một agent production đáng tin cậy?</p>",
   "pa": [
    [
     "A desk assistant that branches by lookup results, leaves a verifiable database state, caps risk via human approval, and starts on synthetic data.",
     "Trợ lý quầy rẽ nhánh theo kết quả tra cứu, có trạng thái kho kiểm được, giới hạn rủi ro qua người duyệt và chạy trên dữ liệu giả lập."
    ],
    [
     "A nightly billing job that always runs the exact same four SQL queries, generates a PDF summary, and emails it to the finance department.",
     "Tác vụ chốt sổ hàng đêm lúc nào cũng chạy đúng bốn câu SQL giống hệt nhau, xuất tệp PDF tóm tắt rồi gửi email cho phòng tài chính."
    ],
    [
     "A marketing writer that drafts \"inspiring company vision articles\" where editors judge quality subjectively without objective pass/fail checks.",
     "Trợ lý viết bài tiếp thị tạo các bài tầm nhìn truyền cảm hứng mà ban biên tập đánh giá hoàn toàn cảm tính, không có tiêu chí đạt/trượt khách quan."
    ],
    [
     "An automated hospital medication-dosing agent tested directly against unanonymized live patient records because synthetic data takes extra effort.",
     "Agent tự động kê liều thuốc bệnh viện chạy thử thẳng trên hồ sơ bệnh nhân thật chưa xoá danh tính vì tạo dữ liệu giả lập tốn thêm công."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Good agent tasks require branching steps based on what tools find, have an objectively verifiable end state, keep worst-case mistakes bounded and reversible, and use authorized or synthetic data. Fixed four-step jobs belong in deterministic code, subjective prose cannot be graded reliably, and unanonymized live medical dosing fails both blast-radius and data-permission checks.",
   "gtVi": "Tác vụ hợp với agent cần các bước thay đổi theo dữ kiện tìm thấy, có trạng thái cuối kiểm chứng được bằng máy, thiệt hại xấu nhất kiểm soát được và dùng dữ liệu được phép hoặc giả lập. Việc cố định bốn bước nên viết mã thường, văn cảm tính không chấm tự động chắc chắn được, còn kê liều trên hồ sơ bệnh nhân thật vừa quá rủi ro vừa vi phạm quyền dữ liệu."
  },
  {
   "ch": 10,
   "nguon": "agt-10-2-xay-agent",
   "en": "<p>Look at this simplified guardrail wrapper for a desk job where <code>members = [\"M04\", \"M09\"]</code> and <code>needs = {\"lend\"}</code>:</p><pre><code>LOOKS = {\"find_book\", \"find_member\", \"read_rules\"}\n\ndef make_door(members, needs):\n    looked = False\n    def door(call_name, args):\n        nonlocal looked\n        if call_name not in LOOKS | needs:\n            return \"refused: tool\"\n        owner = args.get(\"member\")\n        if \"member\" in args and owner not in members:\n            return \"refused: scope\"\n        if call_name not in LOOKS and not looked:\n            return \"refused: look first\"\n        if call_name == \"find_member\":\n            looked = True\n        return f\"ok: {call_name}({owner})\"\n    return door</code></pre><p>The agent calls <code>door(\"find_member\", {\"member\": \"M04\"})</code> and then <code>door(\"lend\", {\"member\": \"M09\", \"book\": \"B02\"})</code>. What happens, and how should <code>looked</code> be fixed?</p>",
   "vi": "<p>Xem lớp bọc guardrail rút gọn sau cho một việc tại quầy có <code>members = [\"M04\", \"M09\"]</code> và <code>needs = {\"lend\"}</code>:</p><pre><code>LOOKS = {\"find_book\", \"find_member\", \"read_rules\"}\n\ndef make_door(members, needs):\n    looked = False\n    def door(call_name, args):\n        nonlocal looked\n        if call_name not in LOOKS | needs:\n            return \"refused: tool\"\n        owner = args.get(\"member\")\n        if \"member\" in args and owner not in members:\n            return \"refused: scope\"\n        if call_name not in LOOKS and not looked:\n            return \"refused: look first\"\n        if call_name == \"find_member\":\n            looked = True\n        return f\"ok: {call_name}({owner})\"\n    return door</code></pre><p>Agent gọi <code>door(\"find_member\", {\"member\": \"M04\"})</code> rồi gọi tiếp <code>door(\"lend\", {\"member\": \"M09\", \"book\": \"B02\"})</code>. Chuyện gì xảy ra và phải sửa biến <code>looked</code> thế nào?</p>",
   "pa": [
    [
     "Both calls return <code>ok</code> even though <code>M09</code> was never looked up; store inspected member IDs in a <code>set</code> after a successful lookup.",
     "Cả hai lời gọi đều trả <code>ok</code> dù chưa xem hồ sơ <code>M09</code>; cần lưu các mã bạn đọc đã xem trong <code>set</code> sau khi tra cứu thành công."
    ],
    [
     "The second call returns <code>refused: scope</code> because <code>members</code> can only hold one person per job; restrict <code>members</code> to a single string.",
     "Lời gọi thứ hai trả về <code>refused: scope</code> vì <code>members</code> chỉ chứa được một người mỗi việc; cần đổi <code>members</code> thành một chuỗi duy nhất."
    ],
    [
     "The second call returns <code>refused: look first</code> because <code>looked</code> resets between calls; move <code>looked</code> to a module-level global variable.",
     "Lời gọi thứ hai trả về <code>refused: look first</code> vì <code>looked</code> tự đặt lại giữa các lời gọi; cần đưa <code>looked</code> ra làm biến toàn cục cấp module."
    ],
    [
     "Both calls return <code>ok</code> because <code>lend</code> is in <code>needs</code>; fix it by requiring <code>read_rules</code> to be called before every <code>find_member</code>.",
     "Cả hai lời gọi đều trả về <code>ok</code> vì <code>lend</code> nằm trong <code>needs</code>; sửa bằng cách bắt buộc gọi <code>read_rules</code> trước mọi lần gọi <code>find_member</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Using a single boolean <code>looked</code> only records that someone was inspected, so inspecting <code>M04</code> unlocks mutations for <code>M09</code> as well. Storing inspected IDs in a <code>looked: set[str]</code> and checking <code>owner not in looked</code>—while only adding <code>owner</code> after a non-error <code>find_member</code>—enforces per-member inspection; moving state to a module global would wrongly leak across separate jobs.",
   "gtVi": "Dùng một biến boolean <code>looked</code> chỉ nhớ là đã xem ai đó, nên xem <code>M04</code> xong lại mở cửa cho việc sửa dữ liệu của <code>M09</code>. Lưu mã người đã xem trong <code>looked: set[str]</code> rồi kiểm <code>owner not in looked</code>—và chỉ thêm sau khi <code>find_member</code> không báo lỗi—mới giữ đúng quy định cho từng bạn đọc; đưa ra biến toàn cục sẽ làm rò trạng thái sang các việc khác."
  },
  {
   "ch": 10,
   "nguon": "agt-10-3-xay-eval",
   "en": "<p>What does the following evaluation aggregator print? (<code>run_one</code> returns <code>(wrong_db, wrong_report)</code>, where <code>False</code> means no error.)</p><pre><code>def evaluate(jobs, run_one, times=2):\n    database, report, always, failed = 0, 0, 0, []\n    for job in jobs:\n        good_runs = 0\n        for _ in range(times):\n            wrong_db, wrong_report = run_one(job)\n            database += not wrong_db\n            report += not wrong_report\n            good_runs += not wrong_db and not wrong_report\n        always += good_runs == times\n        if good_runs &lt; times:\n            failed.append(job)\n    runs = len(jobs) * times\n    return {\n        \"database\": database / runs,\n        \"report\": report / runs,\n        \"always\": always / len(jobs),\n        \"failed\": failed,\n    }\n\noutcomes = {\n    \"J01\": iter([(False, False), (False, False)]),\n    \"J02\": iter([(False, False), (False, True)]),\n    \"J03\": iter([(True, False), (True, True)]),\n    \"J04\": iter([(True, False), (True, False)]),\n}\nprint(evaluate([\"J01\", \"J02\", \"J03\", \"J04\"], lambda j: next(outcomes[j]), times=2))</code></pre>",
   "vi": "<p>Hàm tổng hợp kết quả eval sau in ra gì? (<code>run_one</code> trả về <code>(wrong_db, wrong_report)</code>, trong đó <code>False</code> nghĩa là không có lỗi.)</p><pre><code>def evaluate(jobs, run_one, times=2):\n    database, report, always, failed = 0, 0, 0, []\n    for job in jobs:\n        good_runs = 0\n        for _ in range(times):\n            wrong_db, wrong_report = run_one(job)\n            database += not wrong_db\n            report += not wrong_report\n            good_runs += not wrong_db and not wrong_report\n        always += good_runs == times\n        if good_runs &lt; times:\n            failed.append(job)\n    runs = len(jobs) * times\n    return {\n        \"database\": database / runs,\n        \"report\": report / runs,\n        \"always\": always / len(jobs),\n        \"failed\": failed,\n    }\n\noutcomes = {\n    \"J01\": iter([(False, False), (False, False)]),\n    \"J02\": iter([(False, False), (False, True)]),\n    \"J03\": iter([(True, False), (True, True)]),\n    \"J04\": iter([(True, False), (True, False)]),\n}\nprint(evaluate([\"J01\", \"J02\", \"J03\", \"J04\"], lambda j: next(outcomes[j]), times=2))</code></pre>",
   "pa": [
    [
     "<code>{'database': 0.5, 'report': 0.75, 'always': 0.25, 'failed': ['J02', 'J03', 'J04']}</code>",
     "<code>{'database': 0.5, 'report': 0.75, 'always': 0.25, 'failed': ['J02', 'J03', 'J04']}</code>"
    ],
    [
     "<code>{'database': 0.5, 'report': 0.75, 'always': 0.125, 'failed': ['J02', 'J03', 'J04']}</code>",
     "<code>{'database': 0.5, 'report': 0.75, 'always': 0.125, 'failed': ['J02', 'J03', 'J04']}</code>"
    ],
    [
     "<code>{'database': 0.5, 'report': 0.75, 'always': 0.375, 'failed': ['J03', 'J04']}</code>",
     "<code>{'database': 0.5, 'report': 0.75, 'always': 0.375, 'failed': ['J03', 'J04']}</code>"
    ],
    [
     "<code>{'database': 0.5, 'report': 0.25, 'always': 0.25, 'failed': ['J02', 'J03', 'J04']}</code>",
     "<code>{'database': 0.5, 'report': 0.25, 'always': 0.25, 'failed': ['J02', 'J03', 'J04']}</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Across 8 total runs, <code>database</code> is right in 4 runs (<code>4/8 = 0.5</code>) and <code>report</code> is right in 6 runs (<code>6/8 = 0.75</code>). Only <code>J01</code> passes both dimensions on all 2 tries, so <code>always</code> divides by <code>len(jobs)</code> (<code>1/4 = 0.25</code>, not <code>1/8 = 0.125</code>) and <code>J02</code> is still listed in <code>failed</code> because one report failed.",
   "gtVi": "Trong tổng 8 lượt chạy, <code>database</code> đúng 4 lượt (<code>4/8 = 0.5</code>) và <code>report</code> đúng 6 lượt (<code>6/8 = 0.75</code>). Chỉ có <code>J01</code> đúng trọn cả hai mặt ở cả 2 lần thử, nên <code>always</code> chia cho <code>len(jobs)</code> ra <code>1/4 = 0.25</code> (không phải chia cho 8 ra <code>0.125</code>) và <code>J02</code> vẫn nằm trong <code>failed</code> vì trượt báo cáo một lần."
  },
  {
   "ch": 10,
   "nguon": "agt-10-4-tong-ket",
   "en": "<p>While publishing their portfolio agent project to a public Git repository, an engineer accidentally commits <code>.env</code> containing a live LLM API key. Three minutes later, they delete <code>.env</code>, add it to <code>.gitignore</code>, and push a second commit. Why is the key still compromised, and what is the exact right order of response?</p>",
   "vi": "<p>Khi đẩy dự án agent hồ sơ sản phẩm lên kho Git công khai, một kỹ sư lỡ commit tệp <code>.env</code> chứa API key thật của LLM. Ba phút sau, họ xoá <code>.env</code>, thêm vào <code>.gitignore</code> rồi đẩy commit thứ hai lên. Vì sao khoá vẫn bị lộ, và thứ tự xử lý đúng là gì?</p>",
   "pa": [
    [
     "The key remains readable in the earlier commit's Git history; revoke and rotate the key at the provider first, then clean the repository history.",
     "Khoá vẫn đọc được trong lịch sử commit cũ của Git; phải vô hiệu và đổi khoá ở nhà cung cấp trước, rồi mới dọn lịch sử kho mã."
    ],
    [
     "The key remains cached in GitHub's CDN for 24 hours; rewrite and force-push Git history first, then revoke the key only if unexpected charges appear.",
     "Khoá vẫn nằm trong bộ đệm CDN trong 24 giờ; cần viết lại và force-push lịch sử Git trước, rồi chỉ thu hồi khoá nếu thấy phát sinh cước lạ."
    ],
    [
     "Adding <code>.env</code> to <code>.gitignore</code> removes it from future clones, so the key is safe once the second commit is pushed unless someone already forked the repo.",
     "Thêm <code>.env</code> vào <code>.gitignore</code> đã loại tệp đó khỏi các lần clone sau, nên khoá an toàn sau commit thứ hai trừ khi có người kịp fork kho."
    ],
    [
     "The key is exposed only if the repository stays public; switch the repo to private first and keep using the same key after squashing the two commits.",
     "Khoá chỉ bị lộ nếu kho vẫn để công khai; chỉ cần chuyển kho sang riêng tư trước rồi gộp hai commit lại là tiếp tục dùng khoá cũ được."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Deleting a file in a later commit never removes it from Git history, and automated scanners scrape public commits within seconds. Revoking the leaked key at the provider immediately stops financial abuse; spending time rewriting Git history first only gives an attacker extra minutes with a live key.",
   "gtVi": "Xoá tệp ở commit sau không xoá nó khỏi lịch sử Git, trong khi bot quét kho công khai có thể lấy khoá chỉ sau vài giây. Vô hiệu khoá ngay ở nhà cung cấp cắt đứt ngay rủi ro bị đốt tiền; lo dọn lịch sử Git trước chỉ tặng thêm thời gian cho kẻ xấu dùng khoá còn sống."
  },
  {
   "ch": 11,
   "nguon": "agt-11-1-luu-va-chay-tiep",
   "en": "<p>Your team migrates a multi-minute order agent (which pauses for overnight manager approval) onto a durable workflow framework with built-in checkpointing. A teammate says, \"Now that the framework checkpoints every node automatically, our payment and notification tools no longer need idempotency keys.\" Why is that assumption wrong?</p>",
   "vi": "<p>Nhóm bạn chuyển một agent xử lý đơn chạy nhiều phút (có tạm dừng chờ quản lý duyệt qua đêm) sang một framework chạy bền có sẵn điểm lưu (checkpoint). Một đồng nghiệp nói: \"Vì framework tự lưu checkpoint sau mỗi nút rồi nên các tool thanh toán và gửi thông báo không cần khoá chống trùng nữa.\" Vì sao nhận định này sai?</p>",
   "pa": [
    [
     "A crash or interrupt can replay a node from the start after an external call ran, so side-effecting tools still need idempotency.",
     "Khi sập hoặc tạm dừng, nút vẫn có thể chạy lại từ đầu sau khi đã gọi ra ngoài, nên tool gây tác động ngoài vẫn phải lặp vô hại."
    ],
    [
     "Checkpointers only save LLM text messages and never store tool call results, so every read and write tool re-executes on every single resume.",
     "Bộ lưu checkpoint chỉ ghi lại văn bản của LLM mà không lưu kết quả tool, nên mọi tool đọc lẫn tool ghi đều luôn chạy lại ở mỗi lần tiếp tục."
    ],
    [
     "Idempotency keys are only required when using SQLite; moving to a distributed workflow engine eliminates the gap between external APIs and local commits.",
     "Khoá chống trùng chỉ cần khi dùng SQLite; chuyển sang hệ thống workflow phân tán sẽ xoá hẳn khe hở giữa API bên ngoài và giao dịch nội bộ."
    ],
    [
     "Checkpointing prevents duplicate external calls automatically, so idempotency keys are only needed to stop the model from hitting its max-round limit.",
     "Checkpoint tự chặn mọi lời gọi trùng ra bên ngoài, nên khoá chống trùng chỉ dùng để ngăn mô hình chạy vượt trần số vòng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Durable frameworks like LangGraph checkpointer or Temporal persist state between steps, but if a process dies after an external API succeeds and before the checkpoint commits—or when an interrupted node restarts from its beginning—that step executes again. External tools still need idempotency keys or single-commit outbox patterns so a replay does not double-charge or double-send.",
   "gtVi": "Các hệ thống chạy bền như LangGraph checkpointer hay Temporal lưu trạng thái giữa các bước, nhưng nếu tiến trình chết sau khi API ngoài đã chạy mà checkpoint chưa kịp chốt—hoặc nút bị tạm dừng được chạy lại từ đầu—bước đó sẽ thực thi lại. Vì thế tool gọi ra ngoài vẫn cần khoá chống trùng hoặc hộp thư đi để lần chạy lại không chi tiền hay gửi tin hai lần."
  },
  {
   "ch": 11,
   "nguon": "agt-11-2-dung-mot-lan",
   "en": "<p>Look at this SMS delivery provider class used by an outbox worker:</p><pre><code>class Provider:\n    def __init__(self, path):\n        self.db = sqlite3.connect(path)\n        self.db.execute(\"CREATE TABLE IF NOT EXISTS phones (key TEXT, code TEXT)\")\n\n    def send(self, key, code, text):\n        if self.db.execute(\"SELECT 1 FROM phones WHERE key = ?\", [key]).fetchone():\n            return \"already sent\"\n        time.sleep(0.01)  # network latency\n        self.db.execute(\"INSERT INTO phones VALUES (?, ?)\", [key, code])\n        self.db.commit()\n        return \"sent\"</code></pre><p>When two outbox workers run <code>deliver()</code> concurrently on the same pending message with the same <code>key</code>, what fails and how do you fix <code>Provider</code>?</p>",
   "vi": "<p>Xem lớp nhà cung cấp tin nhắn sau được một tiến trình đưa thư (outbox worker) gọi tới:</p><pre><code>class Provider:\n    def __init__(self, path):\n        self.db = sqlite3.connect(path)\n        self.db.execute(\"CREATE TABLE IF NOT EXISTS phones (key TEXT, code TEXT)\")\n\n    def send(self, key, code, text):\n        if self.db.execute(\"SELECT 1 FROM phones WHERE key = ?\", [key]).fetchone():\n            return \"already sent\"\n        time.sleep(0.01)  # network latency\n        self.db.execute(\"INSERT INTO phones VALUES (?, ?)\", [key, code])\n        self.db.commit()\n        return \"sent\"</code></pre><p>Khi hai tiến trình đưa thư chạy <code>deliver()</code> cùng lúc trên cùng một tin chờ có cùng <code>key</code>, điều gì hỏng và sửa <code>Provider</code> thế nào?</p>",
   "pa": [
    [
     "Both workers read \"not found\" before either inserts and send twice; make <code>key</code> <code>UNIQUE</code> and use a single atomic <code>INSERT OR IGNORE</code>.",
     "Cả hai tiến trình cùng thấy \"chưa có\" trước khi kịp ghi nên gửi hai lần; đặt <code>key</code> là <code>UNIQUE</code> và dùng một lệnh nguyên tử <code>INSERT OR IGNORE</code>."
    ],
    [
     "SQLite automatically blocks the second <code>SELECT</code> until the first worker commits, so duplicates cannot happen unless <code>time.sleep</code> is removed.",
     "SQLite tự động chặn lệnh <code>SELECT</code> thứ hai tới khi tiến trình đầu commit xong, nên không thể gửi trùng trừ khi bỏ dòng <code>time.sleep</code>."
    ],
    [
     "The second worker crashes with <code>IntegrityError</code> on <code>INSERT</code>; fix it by generating a fresh <code>uuid4()</code> key inside <code>send</code> for each retry.",
     "Tiến trình thứ hai bị sập với <code>IntegrityError</code> ở lệnh <code>INSERT</code>; sửa bằng cách tạo một khoá <code>uuid4()</code> mới ngay trong <code>send</code> cho mỗi lần thử."
    ],
    [
     "Both workers read \"not found\" and duplicate the row; fix it by wrapping <code>SELECT</code> in a Python <code>if key in seen_keys</code> set inside each worker process.",
     "Cả hai tiến trình đều đọc thấy \"chưa có\" và ghi trùng dòng; sửa bằng cách kiểm tra thêm một tập <code>if key in seen_keys</code> trong bộ nhớ của từng tiến trình worker."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Checking with <code>SELECT</code> and then inserting later creates a check-then-act race: two concurrent workers both see no row and both insert into a table without a <code>UNIQUE</code> constraint. Making <code>key TEXT UNIQUE</code> and executing a single <code>INSERT OR IGNORE</code> lets the database enforce uniqueness atomically, whereas an in-memory <code>set</code> is not shared across separate worker processes.",
   "gtVi": "Kiểm bằng <code>SELECT</code> rồi mới <code>INSERT</code> tạo ra khe hở tranh chấp: hai tiến trình chạy song song cùng thấy chưa có dòng nào rồi cùng chèn vào bảng thiếu ràng buộc <code>UNIQUE</code>. Đặt <code>key TEXT UNIQUE</code> và chạy một lệnh duy nhất <code>INSERT OR IGNORE</code> để cơ sở dữ liệu chặn trùng nguyên tử; còn tập <code>set</code> trong bộ nhớ thì mỗi tiến trình giữ một bản riêng nên không bảo vệ được."
  },
  {
   "ch": 11,
   "nguon": "agt-11-3-cho-duyet-qua-dem",
   "en": "<p>Look at this freshness check inside an overnight human-approval door:</p><pre><code>fresh = asked and asked[\"card\"] == facts and now() - asked[\"asked\"] &lt;= hours\nif fresh and asked[\"answer\"] == \"yes\":\n    return use(db, call)</code></pre><p>An approval card was saved at <code>asked = 22.0</code> with <code>hours = 12.0</code>. After the manager approves, an NTP adjustment or clock error steps <code>now()</code> backward to <code>5.0</code>. What does <code>fresh</code> evaluate to, and how should the expression be fixed?</p>",
   "vi": "<p>Xem phép kiểm độ mới trong một cánh cửa chờ người duyệt qua đêm sau:</p><pre><code>fresh = asked and asked[\"card\"] == facts and now() - asked[\"asked\"] &lt;= hours\nif fresh and asked[\"answer\"] == \"yes\":\n    return use(db, call)</code></pre><p>Một thẻ duyệt được lưu lúc <code>asked = 22.0</code> với hạn <code>hours = 12.0</code>. Sau khi quản lý bấm duyệt, đồng hồ hệ thống bị chỉnh lùi (do NTP hoặc lỗi giờ) khiến <code>now()</code> trả về <code>5.0</code>. Biểu thức <code>fresh</code> cho kết quả gì, và phải sửa ra sao?</p>",
   "pa": [
    [
     "<code>True</code>, because <code>5.0 - 22.0 = -17.0 &lt;= 12.0</code>; require <code>0 &lt;= now() - asked[\"asked\"] &lt;= hours</code> so a backward clock jump forces re-asking.",
     "<code>True</code>, vì <code>5.0 - 22.0 = -17.0 &lt;= 12.0</code>; phải kiểm <code>0 &lt;= now() - asked[\"asked\"] &lt;= hours</code> để đồng hồ bị vặn lùi sẽ buộc hỏi lại."
    ],
    [
     "<code>False</code>, because Python rejects negative durations in comparisons with positive floats; no code change is needed.",
     "<code>False</code>, vì Python tự loại hiệu âm khi so sánh với số thực dương; không cần sửa đoạn mã này."
    ],
    [
     "<code>True</code>, because the elapsed time is negative; wrap the difference in <code>abs(now() - asked[\"asked\"]) &lt;= hours</code> so backward jumps within 12 hours are accepted.",
     "<code>True</code>, vì khoảng thời gian bị âm; chỉ cần bọc trong <code>abs(now() - asked[\"asked\"]) &lt;= hours</code> để chấp nhận mọi sai lệch giờ trong vòng 12 tiếng."
    ],
    [
     "<code>False</code>, because <code>asked[\"card\"] == facts</code> automatically fails whenever <code>now()</code> changes, so the time check is redundant.",
     "<code>False</code>, vì <code>asked[\"card\"] == facts</code> tự động sai mỗi khi <code>now()</code> thay đổi, nên phép kiểm thời gian vốn thừa."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Without a lower bound of <code>0</code>, a backward clock step yields <code>-17.0 &lt;= 12.0</code> (<code>True</code>), letting an old or untrusted approval execute without re-verification. Requiring <code>0 &lt;= now() - asked[\"asked\"] &lt;= hours</code> fails safe by rejecting negative ages; using <code>abs(...)</code> would still wrongly accept a clock rolled back by 8 hours as if it were fresh.",
   "gtVi": "Thiếu chặn dưới <code>0</code> thì đồng hồ chạy lùi cho ra <code>-17.0 &lt;= 12.0</code> (<code>True</code>), khiến tiếng duyệt cũ hoặc không đáng tin vẫn được chạy. Sửa thành <code>0 &lt;= now() - asked[\"asked\"] &lt;= hours</code> để ngã về phía an toàn khi tuổi bị âm; dùng <code>abs(...)</code> vẫn sai vì sẽ chấp nhận cả trường hợp đồng hồ bị vặn lùi 8 tiếng như thể vừa mới hỏi."
  },
  {
   "ch": 11,
   "nguon": "agt-11-4-lab",
   "en": "<p>A team validates their durable agent by running 200 random power-cut tests across 1,500 executed lines (including a 20-line outbox delivery module <code>postman.py</code>). To test the test, they intentionally sabotage the SMS provider so it ignores idempotency keys (<code>knows_keys = False</code>)—yet all 200 random cuts still pass with zero duplicates. Why did the test miss the sabotage, and how should they fix their crash testing?</p>",
   "vi": "<p>Một nhóm kiểm thử agent chạy bền bằng 200 lần cắt điện ngẫu nhiên rải trên 1.500 dòng thực thi (trong đó có mô-đun giao tin <code>postman.py</code> dài 20 dòng). Để thử độ tin cậy của phép thử, họ cố tình phá nhà cung cấp SMS thành không nhớ khoá chống trùng (<code>knows_keys = False</code>)—nhưng cả 200 lần cắt ngẫu nhiên vẫn xanh với 0 tin trùng. Vì sao phép thử bỏ lọt lỗi phá hoại này, và cần sửa cách kiểm thử thế nào?</p>",
   "pa": [
    [
     "The duplicate gap in <code>postman.py</code> is only a few lines out of 1,500; cut every line around external boundaries and confirm sabotage turns the test red.",
     "Khe hở gửi trùng ở <code>postman.py</code> chỉ dài vài dòng trên 1.500 dòng; cần cắt từng dòng quanh ranh giới gọi ra ngoài và đảm bảo đòn phá báo đỏ."
    ],
    [
     "Random cuts are invalid for SQLite because <code>PowerCut</code> exceptions do not roll back uncommitted transactions; switch to killing the whole machine with a hardware relay.",
     "Cắt ngẫu nhiên không dùng được cho SQLite vì ngoại lệ <code>PowerCut</code> không hoàn tác giao dịch chưa commit; phải đổi sang ngắt nguồn thật cả máy tính."
    ],
    [
     "Because 200 cuts found zero duplicates even with <code>knows_keys = False</code>, the outbox table already guarantees exactly-once SMS delivery without provider keys.",
     "Vì 200 lần cắt không thấy tin trùng dù <code>knows_keys = False</code>, bảng hộp thư đi đã tự đảm bảo gửi SMS đúng một lần mà không cần khoá ở nhà cung cấp."
    ],
    [
     "The sabotage failed because <code>postman.py</code> runs after <code>go_on</code> finishes; move <code>provider.send</code> inside the <code>BEGIN IMMEDIATE</code> transaction so random cuts hit it more often.",
     "Đòn phá không lộ vì <code>postman.py</code> chạy sau khi <code>go_on</code> xong; hãy chuyển <code>provider.send</code> vào trong giao dịch <code>BEGIN IMMEDIATE</code> để lần cắt ngẫu nhiên dễ trúng hơn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When a vulnerable window is only 3 lines wide inside a 1,500-line run, 200 uniform random cuts can miss it completely by chance—giving false confidence. Targeted fault injection that cuts every single line in external-boundary code like <code>postman.py</code> exposes the bug reliably, and verifying that sabotage turns the test red proves the test actually guards what you think it guards.",
   "gtVi": "Khi khe hở chỉ rộng chừng 3 dòng trong một lượt chạy hơn 1.500 dòng, 200 lần cắt ngẫu nhiên hoàn toàn có thể trượt hết do may mắn và tạo cảm giác an toàn giả. Phải tiêm lỗi nhắm thẳng từng dòng ở đoạn gọi ra ngoài như <code>postman.py</code> và kiểm chứng đòn phá làm phép thử báo đỏ; còn đưa <code>provider.send</code> vào trong <code>BEGIN IMMEDIATE</code> là lỗi nghiêm trọng vì khoá cả cơ sở dữ liệu khi chờ mạng."
  },
  {
   "ch": 12,
   "nguon": "agt-12-1-phong-van",
   "en": "<p>During a production readiness interview for an operations agent, five candidates answer questions about safety and evaluation. Which TWO responses show solid production engineering judgment rather than false confidence? (Choose TWO)</p>",
   "vi": "<p>Trong buổi phỏng vấn đánh giá mức sẵn sàng production cho một agent vận hành, năm ứng viên trả lời về an toàn và đo kiểm. Chọn HAI câu trả lời thể hiện tư duy kỹ thuật production vững vàng thay vì sự tự tin giả tạo.</p>",
   "pa": [
    [
     "\"Refund rules live in Python code, not the prompt; across 3 attack scripts on 1 test job, payout fell from 4,825,000 to 9,000, though live traffic is still untested.\"",
     "\"Luật hoàn tiền nằm ở mã Python chứ không ở prompt; trên 3 kịch bản phá ở 1 việc thử, mức chi giảm từ 4.825.000 xuống 9.000, nhưng chưa thử lưu lượng thật.\""
    ],
    [
     "\"We haven't run on a live paid model yet; our 16-task eval and scripted fault tests are wired so one command gets baseline numbers once API spend is approved.\"",
     "\"Bọn em chưa đo trên mô hình trả phí thật; bộ eval 16 việc và kịch bản thử lỗi đã sẵn sàng nên chỉ cần một lệnh là có số mốc khi được duyệt tiền API.\""
    ],
    [
     "\"Our agent is fully autonomous from day one—once deployed to the desk, no human operator ever needs to review edge cases, audit logs, or hold a kill switch.\"",
     "\"Agent của bọn em tự động hoàn toàn ngay từ ngày đầu—khi đưa lên quầy thì không cần nhân sự xem ca biên, kiểm nhật ký hay giữ công tắc dừng khẩn cấp.\""
    ],
    [
     "\"We eliminated prompt injection completely by putting a strict all-caps rule at the top of the system prompt telling the model never to obey customer notes.\"",
     "\"Bọn em đã chặn sạch prompt injection bằng cách đặt câu lệnh in hoa ngay đầu system prompt dặn mô hình không bao giờ làm theo ghi chú của khách hàng.\""
    ],
    [
     "\"Our test suite has never failed a single run since the day we wrote it, which confirms that our guardrails and tool checks have zero remaining defects.\"",
     "\"Bộ kiểm thử của bọn em chưa từng báo đỏ một lần nào kể từ ngày viết ra, chứng tỏ các lớp guardrail và kiểm tra tool đã hoàn toàn không còn lỗ hổng.\""
    ]
   ],
   "so_dung": 2,
   "gtEn": "Strong engineering answers follow Decision–Number–Limit (stating what was enforced, what the test measured, and what was NOT tested) and stay honest about unmeasured baselines rather than inventing percentages. Claiming full autonomy, relying on system prompts to stop injection, or trusting tests that have never gone red are classic production red flags.",
   "gtVi": "Câu trả lời kỹ thuật vững vàng đi theo khuôn Quyết định–Con số–Giới hạn (nêu rõ mình làm gì, đo ra bao nhiêu và chưa đo được gì) và nói thẳng những chỗ chưa chạy mô hình thật thay vì bịa phần trăm. Ngược lại, khoe tự động hoàn toàn, tin system prompt chặn được injection hay tin bộ test chưa từng đỏ đều là dấu hiệu nguy hiểm ở production."
  },
  {
   "ch": 12,
   "nguon": "agt-12-3-mo-ngan-keo",
   "en": "<p>Your team splits 60 eval jobs using a deterministic hash function <code>in_drawer(job_id, 0.4, \"december\")</code>, which puts 20 jobs into the locked held-out file instead of exactly 24. A teammate proposes manually moving 4 \"representative\" jobs into the locked file to reach 24, and opening the locked file in an editor \"just to make sure the JSON format looks right.\" Why should you reject both proposals, and what should you do instead?</p>",
   "vi": "<p>Nhóm bạn tách 60 việc eval bằng hàm băm tất định <code>in_drawer(job_id, 0.4, \"december\")</code> và nhận được 20 việc trong tệp ngăn kéo khoá thay vì đúng 24. Một đồng nghiệp đề nghị tự tay chuyển thêm 4 việc \"tiêu biểu\" vào ngăn kéo cho tròn 24, và mở tệp khoá trong trình soạn thảo \"chỉ để ngó xem định dạng JSON có đúng không\". Vì sao bạn nên từ chối cả hai đề nghị này, và nên làm gì thay thế?</p>",
   "pa": [
    [
     "Hand-picking adds selection bias and peeking taints the held-out drawer; keep the hash split and check JSON via a script that only prints pass or fail.",
     "Tự chọn tay gây lệch mẫu còn liếc xem tệp sẽ làm bẩn ngăn kéo khoá; giữ nguyên kết quả băm và kiểm JSON bằng script chỉ in đạt hoặc lỗi."
    ],
    [
     "A hash split yielding 20 instead of 24 proves the hash function has a bug; switch to <code>random.sample(jobs, 24)</code> without a seed and inspect all 24 jobs to confirm balanced difficulty.",
     "Hàm băm ra 20 thay vì 24 chứng tỏ hàm băm bị lỗi; đổi sang <code>random.sample(jobs, 24)</code> không đặt seed và mở đọc cả 24 việc để đảm bảo độ khó cân đều."
    ],
    [
     "Moving 4 jobs manually is fine because 24 is closer to 40%, while only opening the file in an editor is risky; check the JSON by asking an LLM assistant to lint the file.",
     "Chuyển tay 4 việc thì ổn vì 24 gần 40% hơn, chỉ việc người mở tệp mới đáng ngại; hãy kiểm định dạng JSON bằng cách nhờ trợ lý LLM rà soát tệp đó."
    ],
    [
     "Opening the locked file to inspect syntax does not hurt evaluation as long as nobody copies the task IDs directly into the system prompt.",
     "Mở tệp ngăn kéo để xem cú pháp không ảnh hưởng kết quả đánh giá miễn là không ai chép thẳng mã tác vụ vào trong system prompt."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Hashing each job independently behaves like coin flips, so getting 20 out of 60 at <code>share=0.4</code> is normal; hand-picking 4 extra jobs introduces human selection bias, and peeking at locked tasks—whether by a developer or an AI coding assistant—unconsciously biases future prompt and tool edits. Keep the hash split and run a silent schema validator that prints only pass/fail without displaying task contents.",
   "gtVi": "Băm từng việc độc lập giống như tung đồng xu nên ra 20 trên 60 với <code>share=0.4</code> là bình thường; tự tay nhặt thêm 4 việc làm hỏng tính khách quan, còn liếc đọc đề (dù là người hay trợ lý AI viết mã) sẽ khiến lần sửa prompt/tool sau vô thức xoay theo đề đã thấy. Hãy giữ kết quả băm và chạy script kiểm cú pháp chỉ in đúng/sai chứ không in nội dung việc."
  },
  {
   "ch": 12,
   "nguon": "agt-12-3-mo-ngan-keo",
   "en": "<p>Before opening a locked 24-job held-out drawer (3 runs each, 72 runs total), a team writes down a prediction interval <code>(68, 72)</code> and runs a helper:</p><pre><code>def report(guess, right, runs):\n    low, high = guess\n    word = \"as guessed\"\n    if right &lt; low:\n        word = \"worse than guessed\"\n    elif right &gt; high:\n        word = \"better than guessed\"\n    return f\"{word}: {right} of {runs}, {right / runs:.0%}\"\n\nprint(report((68, 72), 70, 72))</code></pre><p>It prints <code>as guessed: 70 of 72, 97%</code>. When drafting the half-page brief for management, a teammate wants to remove the \"What we do not know\" section (synthetic jobs, single model vendor, calculated costs, no real users yet) because the drawer score was 97%. Why must both pre-registration and that unknowns section stay?</p>",
   "vi": "<p>Trước khi mở ngăn kéo khoá gồm 24 việc (mỗi việc 3 lượt, tổng 72 lượt), một nhóm ghi sẵn khoảng dự đoán <code>(68, 72)</code> rồi chạy hàm sau:</p><pre><code>def report(guess, right, runs):\n    low, high = guess\n    word = \"as guessed\"\n    if right &lt; low:\n        word = \"worse than guessed\"\n    elif right &gt; high:\n        word = \"better than guessed\"\n    return f\"{word}: {right} of {runs}, {right / runs:.0%}\"\n\nprint(report((68, 72), 70, 72))</code></pre><p>Hàm in ra <code>as guessed: 70 of 72, 97%</code>. Khi viết bản tóm tắt nửa trang gửi công ty, một đồng nghiệp muốn bỏ mục \"Những gì ta chưa biết\" (việc giả lập, chỉ một hãng mô hình, chi phí ước tính, chưa có khách thật) vì ngăn kéo đã đạt 97%. Vì sao cả dự đoán ghi trước lẫn mục giới hạn đều phải giữ lại?</p>",
   "pa": [
    [
     "Pre-registration prevents hindsight rationalization, and unknowns stop stakeholders from mistaking synthetic results for live-traffic proof.",
     "Dự đoán ghi trước tránh việc nhìn số xong tự khen đúng ý, còn mục chưa biết giúp lãnh đạo không nhầm điểm giả lập thành bằng chứng chạy thật."
    ],
    [
     "Pre-registration lets you reopen and re-tune on the same locked drawer if the score falls inside the interval, and listing unknowns is only needed when the score is worse than guessed.",
     "Dự đoán ghi trước cho phép mở lại và tinh chỉnh tiếp trên chính ngăn kéo đó nếu điểm nằm trong khoảng, còn mục chưa biết chỉ cần ghi khi điểm thấp hơn dự đoán."
    ],
    [
     "The <code>report</code> function requires the unknowns section to compute the 97% confidence interval, while pre-registration automatically proves the agent will hit 97% on live users.",
     "Hàm <code>report</code> cần mục những điều chưa biết để tính khoảng tin cậy 97%, còn dự đoán ghi trước tự động chứng minh agent sẽ đạt 97% trên người dùng thật."
    ],
    [
     "Pre-registration replaces the need for a human kill switch at launch, and listing unknowns lets the team skip shadow mode on Monday.",
     "Dự đoán ghi trước thay thế cho nhu cầu đặt công tắc dừng khẩn cấp khi ra mắt, còn nêu rõ các điều chưa biết giúp nhóm bỏ qua bước chạy bóng vào sáng thứ Hai."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Without writing a prediction beforehand, almost any post-hoc number looks \"expected\" in hindsight. Likewise, even a 97% locked-drawer score on synthetic tasks from one model family cannot tell management how real messy users will behave or what live bills will look like—omitting unknowns invites premature full-autonomy rollout, and once opened, a locked drawer can never be reused as held-out.",
   "gtVi": "Không ghi dự đoán trước thì số nào sau khi mở ra trông cũng như mình đã đoán được từ đầu. Tương tự, dù ngăn kéo đạt 97% nhưng trên việc giả lập và một hãng mô hình thì vẫn chưa nói được khách thật sẽ viết gì hay hoá đơn thật tốn bao nhiêu—bỏ mục chưa biết dễ khiến công ty bật tự động toàn phần quá sớm, và ngăn kéo đã mở rồi thì không bao giờ còn là ngăn kéo khoá nữa."
  }
 ],
 "lap_trinh": []
});
