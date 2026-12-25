/**
 * AI Agents: đề PT3. Soạn 25/12/2026 từ bài học của khoá (chương 9 tới 12), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/AI-AGENTS-PT3.mjs --apply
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
 "loai": "PT",
 "thuTu": 3,
 "ma": "PT3",
 "tu": 9,
 "den": 12,
 "tenEn": "Cost, Capstone Engineering, Durable Runs, and Production Readiness",
 "tenVi": "Chi phí, Dự án cuối khoá, Vòng lặp bền và Sẵn sàng lên production",
 "moTaEn": "Tests practical judgment on agent cost control, prompt caching, parallel tool execution, hard limits, end-to-end tool and guardrail engineering, and crash-safe durable workflows. Covers realistic failure modes, held-out evaluation discipline, and production rollout readiness across Chapters 9 to 12.",
 "moTaVi": "Đánh giá kỹ năng thực tế về kiểm soát chi phí, prompt caching, gọi tool song song, đặt trần cứng, xây dựng tool cùng guardrail trọn vẹn và thiết kế vòng lặp chịu sập. Bao gồm các ca lỗi hay gặp, kỷ luật đánh giá trên bộ việc khoá và cách đưa agent lên production từ Chương 9 tới Chương 12.",
 "cau": [
  {
   "ch": 9,
   "nguon": "agt-9-1-do-chi-phi-that",
   "en": "<p>Your team estimates agent cost from saved transcripts using visible input and answer characters, projecting that Model X is four times cheaper than Model Y. After one week in production on the same workload, Model X's real invoice is three times higher than the estimate, even though turn counts and visible text lengths match projections. What is the most likely cause?</p>",
   "vi": "<p>Nhóm bạn ước lượng chi phí agent từ lịch sử đã lưu bằng số ký tự đầu vào và câu trả lời nhìn thấy được, rồi tính ra Model X rẻ gấp bốn lần Model Y. Sau một tuần chạy thật trên cùng loại việc, hoá đơn của Model X cao gấp ba lần ước lượng dù số lượt chạy và độ dài văn bản hiển thị khớp dự đoán. Nguyên nhân dễ xảy ra nhất là gì?</p>",
   "pa": [
    [
     "Hidden thinking tokens are billed at the output token rate and also accumulate in the conversation history.",
     "Các token suy nghĩ ẩn được tính tiền theo giá token đầu ra và còn nằm lại trong lịch sử các lượt sau."
    ],
    [
     "Leaving prompt caching off triples the per-token price of every visible output token sent by the model.",
     "Việc chưa bật prompt caching làm tăng gấp ba đơn giá của mọi token đầu ra nhìn thấy được mà mô hình sinh ra."
    ],
    [
     "Tool schema JSON definitions are billed at the output token rate instead of the regular input token rate.",
     "Phần khai báo JSON schema của các tool bị tính tiền theo đơn giá token đầu ra thay vì đơn giá token đầu vào."
    ],
    [
     "Network retries after dropped connections bill only extra output tokens without re-billing the input tokens.",
     "Các lần gửi lại yêu cầu sau khi rớt mạng chỉ tính thêm tiền token đầu ra chứ không tính lại phần token đầu vào."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Reasoning models spend hidden thinking tokens that are billed as output tokens—typically several times pricier than input—and also carry into later turns' history, inflating real bills far beyond estimates based on visible transcript characters. Turning caching off does not change the output token rate, and tool schemas are billed as input tokens.",
   "gtVi": "Mô hình có bước suy nghĩ sẽ tiêu tốn token suy nghĩ ẩn được tính theo giá đầu ra (thường đắt hơn nhiều so với đầu vào) và còn nằm lại trong lịch sử các lượt sau, khiến hoá đơn thật cao hơn hẳn mức ước lượng từ số ký tự hiển thị. Việc tắt cache không làm đổi đơn giá token đầu ra, còn schema của tool vẫn tính như đầu vào."
  },
  {
   "ch": 9,
   "nguon": "agt-9-1-do-chi-phi-that",
   "en": "<p>Your refund agent compares two models using expected cost per run: <code>price + harm * (1 - accuracy)</code>, where a wrong refund costs <code>$1.00</code> in manual cleanup.</p><pre><code>model_a = (0.002, 0.96)  # $0.002/run, 96% accurate\nmodel_b = (0.020, 0.99)  # $0.020/run, 99% accurate</code></pre><p>Which model has the lower expected cost per run, and why?</p>",
   "vi": "<p>Agent hoàn cước của bạn so hai mô hình theo chi phí kỳ vọng mỗi lượt: <code>price + harm * (1 - accuracy)</code>, với mỗi ca hoàn sai tốn <code>$1.00</code> công xử lý thủ công.</p><pre><code>model_a = (0.002, 0.96)  # $0.002/lượt, đúng 96%\nmodel_b = (0.020, 0.99)  # $0.020/lượt, đúng 99%</code></pre><p>Mô hình nào có chi phí kỳ vọng mỗi lượt thấp hơn, và vì sao?</p>",
   "pa": [
    [
     "Model B is cheaper ($0.030 vs $0.042) because its lower error rate saves more in harm than Model A saves on API fees.",
     "Model B rẻ hơn ($0.030 so với $0.042) vì tỉ lệ lỗi thấp hơn giúp tiết kiệm chi phí khắc phục nhiều hơn tiền API Model A giảm được."
    ],
    [
     "Model A is cheaper ($0.002 vs $0.020) because harm only applies when accuracy drops below 90% on the eval set.",
     "Model A rẻ hơn ($0.002 so với $0.020) vì chi phí thiệt hại chỉ được tính vào khi độ chính xác trên bộ eval tụt xuống dưới mức 90%."
    ],
    [
     "Both cost the exact same ($0.040 each) because Model B is ten times pricier per API call while making one-quarter the errors.",
     "Cả hai tốn bằng nhau đúng $0.040 mỗi lượt vì Model B đắt gấp mười lần về giá API nhưng lại chỉ gây ra một phần tư số lỗi."
    ],
    [
     "Model A is cheaper ($0.042 vs $0.050) because Model B's $0.020 API fee is added to the full 3% error gap between the two models.",
     "Model A rẻ hơn ($0.042 so với $0.050) vì mức phí $0.020 của Model B phải cộng thêm toàn bộ khoảng chênh lệch 3% lỗi giữa hai mô hình."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Model A costs <code>0.002 + 1.00 * 0.04 = $0.042</code> per run, whereas Model B costs <code>0.020 + 1.00 * 0.01 = $0.030</code>. Even though Model A is 10x cheaper on the API price sheet, the extra 3% error rate adds $0.030 in cleanup harm, beating the $0.018 API savings.",
   "gtVi": "Model A tốn <code>0.002 + 1.00 * 0.04 = $0.042</code> mỗi lượt, còn Model B tốn <code>0.020 + 1.00 * 0.01 = $0.030</code>. Dù Model A rẻ hơn gấp mười lần trên bảng giá API, phần sai thêm 3% làm phát sinh $0.030 chi phí khắc phục, lớn hơn hẳn khoản tiết kiệm $0.018 tiền gọi mô hình."
  },
  {
   "ch": 9,
   "nguon": "agt-9-2-giam-chi-phi",
   "en": "<p>A multi-turn agent service runs behind a load balancer across many Python worker processes with prompt caching enabled, yet <code>cache_read_input_tokens</code> frequently drops to <code>0</code> on consecutive turns arriving seconds apart, even though <code>SYSTEM_PROMPT</code> never changes:</p><pre><code>TOOL_NAMES = {\n    \"find_order\", \"read_rules\", \"request_refund\",\n    \"get_parcel\", \"check_fee\", \"send_sms\",\n}\n\ndef build_request(history):\n    return {\n        \"model\": \"pro-model\",\n        \"cache_control\": {\"type\": \"ephemeral\"},\n        \"tools\": [SCHEMAS[name] for name in TOOL_NAMES],\n        \"system\": SYSTEM_PROMPT,\n        \"messages\": history,\n    }</code></pre><p>What is breaking the prompt cache?</p>",
   "vi": "<p>Một dịch vụ agent nhiều lượt chạy sau bộ cân bằng tải trên nhiều tiến trình Python khác nhau và đã bật prompt caching, nhưng <code>cache_read_input_tokens</code> vẫn thường xuyên tụt về <code>0</code> giữa các lượt kế tiếp đến cách nhau vài giây dù <code>SYSTEM_PROMPT</code> không đổi:</p><pre><code>TOOL_NAMES = {\n    \"find_order\", \"read_rules\", \"request_refund\",\n    \"get_parcel\", \"check_fee\", \"send_sms\",\n}\n\ndef build_request(history):\n    return {\n        \"model\": \"pro-model\",\n        \"cache_control\": {\"type\": \"ephemeral\"},\n        \"tools\": [SCHEMAS[name] for name in TOOL_NAMES],\n        \"system\": SYSTEM_PROMPT,\n        \"messages\": history,\n    }</code></pre><p>Điều gì đang làm hỏng prompt cache?</p>",
   "pa": [
    [
     "Iterating a <code>set</code> of strings changes tool order across workers, breaking the cached prefix right at <code>tools</code>.",
     "Duyệt <code>set</code> chuỗi làm thứ tự tool đổi giữa các tiến trình, phá hỏng phần đầu cache ngay từ <code>tools</code>."
    ],
    [
     "Setting <code>\"type\": \"ephemeral\"</code> at the top level only caches <code>messages</code> and never caches <code>tools</code> or <code>system</code>.",
     "Đặt <code>\"type\": \"ephemeral\"</code> ở tầng ngoài chỉ lưu cache cho <code>messages</code> và bỏ qua <code>tools</code> lẫn <code>system</code>."
    ],
    [
     "Prompt caches are strictly tied to one worker's TCP socket, so two processes can never share a cached prefix.",
     "Prompt cache gắn cứng vào kết nối TCP của một tiến trình, nên hai tiến trình khác nhau không dùng chung được."
    ],
    [
     "Passing a list comprehension into <code>\"tools\"</code> forces JSON serialization to append a new timestamp to each schema.",
     "Dùng list comprehension cho <code>\"tools\"</code> làm bộ mã hoá JSON tự gắn thêm dấu thời gian mới vào từng schema."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Requests are cached by exact byte-for-byte prefix in the order tools, system prompt, then messages. Because Python randomizes string hash seeds per process, iterating over a <code>set</code> of 6 tool names (720 possible orders) produces different tool orders across workers, breaking the cached prefix right at <code>tools</code> and invalidating everything after it; use a fixed list or tuple instead.",
   "gtVi": "Bộ đệm khớp chính xác từng ký tự từ đầu theo thứ tự tool, lời dặn hệ thống rồi tới hội thoại. Do Python đổi hash seed cho chuỗi ở mỗi tiến trình, duyệt một <code>set</code> gồm 6 tên tool (720 thứ tự khác nhau) sẽ tạo ra thứ tự tool khác nhau giữa các worker, phá hỏng phần đầu cache ngay từ <code>tools</code> và mất luôn toàn bộ phần sau; cần đổi sang <code>list</code> hoặc <code>tuple</code> cố định."
  },
  {
   "ch": 9,
   "nguon": "agt-9-2-giam-chi-phi",
   "en": "<p>To save more money, a teammate caches final agent replies in a shared in-memory dictionary keyed only by <code>question_text</code>, thinking it behaves just like provider prompt caching. What is the biggest risk with this design?</p>",
   "vi": "<p>Để tiết kiệm thêm chi phí, một đồng nghiệp lưu sẵn câu trả lời cuối của agent vào một dictionary dùng chung với khoá chỉ là <code>question_text</code>, vì nghĩ nó giống prompt caching của nhà cung cấp. Rủi ro lớn nhất của thiết kế này là gì?</p>",
   "pa": [
    [
     "Cached answers go stale as underlying records change and leak private data across users when the owner ID is missing from the key.",
     "Câu trả lời cất sẵn bị cũ khi dữ liệu kho thay đổi và làm rò dữ liệu riêng giữa các khách do khoá cache thiếu mã chủ sở hữu."
    ],
    [
     "Looking up a string key in an in-memory dictionary adds more latency than a full model round-trip, erasing any speed gain.",
     "Tra cứu khoá chuỗi trong một dictionary ở bộ nhớ tốn nhiều độ trễ hơn cả một lượt gọi mô hình, xoá sạch lợi ích về tốc độ."
    ],
    [
     "Provider prompt caching already caches final answer text, so adding an application dictionary only duplicates the exact same entries.",
     "Prompt caching của nhà cung cấp đã tự lưu sẵn văn bản câu trả lời cuối rồi, nên thêm dictionary ở ứng dụng chỉ làm trùng lặp dữ liệu."
    ],
    [
     "Returning a cached string skips tool schema validation on the client and causes the provider API to reject the next request with 400.",
     "Trả về chuỗi đã lưu làm bỏ qua bước kiểm tra schema tool ở phía client và khiến API nhà cung cấp trả lỗi 400 ở yêu cầu tiếp theo."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Prompt caching reuses input processing without altering output freshness, whereas response caching returns old text that can become false once an order ships. Worse, without the owner ID in the cache key, one user asking \"Where is my order?\" receives another user's private answer.",
   "gtVi": "Prompt caching chỉ dùng lại phần xử lý đầu vào mà không làm cũ kết quả, còn lưu sẵn câu trả lời có thể trả về thông tin sai ngay khi trạng thái đơn thay đổi. Nghiêm trọng hơn, nếu khoá cache không chứa mã chủ sở hữu thì khách này hỏi cùng một câu sẽ nhận phải dữ liệu riêng của khách khác."
  },
  {
   "ch": 9,
   "nguon": "agt-9-3-do-tre",
   "en": "<p>A service executes read-only HTTP tools in parallel using a thread pool and a shared timeout:</p><pre><code>pool = ThreadPoolExecutor(8)\ntry:\n    ...\n    results.append(future.result(timeout=left))\nexcept TimeoutError:\n    results.append(Result(asked, \"Error: timed out\", error=True))\nfinally:\n    pool.shutdown(wait=False)</code></pre><p>Whenever an upstream API stalls, the agent recovers quickly and returns an error to the model, yet after a few hours the service runs out of sockets and hangs on exit. Why?</p>",
   "vi": "<p>Một dịch vụ chạy song song các tool chỉ đọc qua HTTP bằng thread pool với hạn giờ chung:</p><pre><code>pool = ThreadPoolExecutor(8)\ntry:\n    ...\n    results.append(future.result(timeout=left))\nexcept TimeoutError:\n    results.append(Result(asked, \"Error: timed out\", error=True))\nfinally:\n    pool.shutdown(wait=False)</code></pre><p>Mỗi khi API bên ngoài bị treo, agent vẫn hồi phục nhanh và gửi lỗi lại cho mô hình, nhưng sau vài giờ dịch vụ cạn socket và bị treo lúc tắt chương trình. Vì sao?</p>",
   "pa": [
    [
     "<code>shutdown(wait=False)</code> only stops waiting; Python cannot kill blocked threads, so each tool needs its own HTTP timeout.",
     "<code>shutdown(wait=False)</code> chỉ ngừng chờ; Python không giết được luồng treo, nên từng tool cần timeout HTTP riêng."
    ],
    [
     "Catching <code>TimeoutError</code> in a loop runs remaining futures sequentially, doubling open sockets.",
     "Bắt <code>TimeoutError</code> trong vòng lặp làm các future còn lại chạy tuần tự và nhân đôi socket."
    ],
    [
     "Sending an error <code>Result</code> back to the model keeps the provider's HTTP connection open until the timed-out tool eventually returns real data.",
     "Gửi một <code>Result</code> báo lỗi lại cho mô hình khiến nhà cung cấp giữ mở kết nối HTTP cho tới khi tool bị treo trả về dữ liệu thật."
    ],
    [
     "A <code>ThreadPoolExecutor(8)</code> leaks completed worker threads unless <code>future.cancel()</code> is explicitly called after every successful read.",
     "Một <code>ThreadPoolExecutor(8)</code> sẽ làm rò rỉ các luồng đã chạy xong trừ khi gọi tường minh <code>future.cancel()</code> sau mỗi lượt đọc thành công."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Python has no safe way to forcibly terminate a thread blocked on I/O, so <code>future.result(timeout=...)</code> only unblocks the caller while the stuck thread and its socket remain alive until process exit. Setting a real timeout on the HTTP client inside every network tool closes the socket and frees the thread.",
   "gtVi": "Python không thể cưỡng ép giết một luồng đang bị treo khi chờ mạng, nên <code>future.result(timeout=...)</code> chỉ giúp bên gọi đi tiếp còn luồng treo cùng socket vẫn tồn tại tới lúc thoát tiến trình. Cách xử lý đúng là đặt timeout trực tiếp cho lệnh gọi mạng bên trong từng tool."
  },
  {
   "ch": 9,
   "nguon": "agt-9-4-tran-an-toan",
   "en": "<p>Your daily budget tracker runs <code>reserve(user, day, worst)</code> atomically in SQLite before calling the model, then calls <code>settle(user, day, worst, real)</code> afterward. Prompt caching is turned on. If the worker crashes right after <code>reserve</code> commits and before <code>settle</code> runs, what happens, and which input price should <code>worst</code> use?</p>",
   "vi": "<p>Bộ theo dõi ngân sách ngày gọi <code>reserve(user, day, worst)</code> nguyên tử trong SQLite trước khi gọi mô hình, rồi gọi <code>settle(user, day, worst, real)</code> sau đó. Prompt caching đang được bật. Nếu worker sập ngay sau khi <code>reserve</code> commit và trước khi <code>settle</code> chạy, điều gì xảy ra và <code>worst</code> nên dùng mức giá đầu vào nào?</p>",
   "pa": [
    [
     "The reserved amount stays deducted so you never overspend, and <code>worst</code> should use the cache-write input price.",
     "Khoản đã giữ chỗ vẫn bị trừ để bạn không bao giờ vượt ngân sách, còn <code>worst</code> nên tính theo đơn giá ghi vào cache."
    ],
    [
     "SQLite automatically rolls back the committed <code>reserve</code> row on crash, and <code>worst</code> should use the cache-read price.",
     "SQLite tự động rollback dòng <code>reserve</code> đã commit khi tiến trình sập, còn <code>worst</code> nên tính theo đơn giá đọc từ cache."
    ],
    [
     "The user's balance turns negative on the next <code>settle</code>, and <code>worst</code> should omit <code>max_tokens</code> since outputs are short.",
     "Số dư của người dùng sẽ bị âm ở lần <code>settle</code> kế tiếp, còn <code>worst</code> nên bỏ qua <code>max_tokens</code> vì câu trả lời thường ngắn."
    ],
    [
     "The crash leaves the <code>(who, day)</code> primary key locked permanently, and <code>worst</code> should use the median past run cost.",
     "Cú sập làm khoá chính <code>(who, day)</code> bị khoá vĩnh viễn trong ngày, còn <code>worst</code> nên lấy theo chi phí trung vị các lượt cũ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "If the process dies between <code>reserve</code> and <code>settle</code>, failing safe means keeping the reserved sum deducted so spending never exceeds the cap (the user just gets slightly less budget that day). With prompt caching enabled, the worst-case input price is the cache-write rate (typically 1.25x normal input), not the cache-read rate.",
   "gtVi": "Khi tiến trình chết giữa <code>reserve</code> và <code>settle</code>, giữ nguyên phần đã trừ giúp bạn ngã về phía an toàn là không bao giờ chi vượt trần (người dùng chỉ bị hụt chút hạn mức trong ngày). Khi bật prompt caching, trường hợp xấu nhất của đầu vào là toàn bộ đều phải ghi mới vào cache nên phải tính theo giá ghi (đắt hơn giá thường), không phải giá đọc."
  },
  {
   "ch": 9,
   "nguon": "agt-9-5-lab",
   "en": "<p>Using 48 recorded tasks (3 runs each, across 11 task kinds), a team picks the smaller model for every <code>kind</code> where it matched the larger model's accuracy, then computes cost and accuracy on those exact same 144 runs. The report shows cost cut by over 50% with 143/144 runs right. Which <b>TWO</b> risks make this report too optimistic for production? (Choose TWO)</p>",
   "vi": "<p>Từ 48 việc đã ghi (mỗi việc 3 lượt, chia thành 11 loại việc <code>kind</code>), một nhóm chọn mô hình nhỏ cho mọi <code>kind</code> mà nó đúng không kém mô hình lớn, rồi tính lại chi phí và số lượt đúng trên chính 144 lượt đó. Báo cáo ghi giảm hơn nửa chi phí mà vẫn đúng 143/144 lượt. <b>HAI</b> rủi ro nào khiến kết quả này quá lạc quan so với production? (Chọn HAI)</p>",
   "pa": [
    [
     "Selecting the routing table and evaluating it on the same small per-kind sample overfits to lucky or unlucky individual runs.",
     "Vừa chọn bảng phân tuyến vừa chứng minh nó trên cùng mẫu nhỏ từng loại việc sẽ bị khớp quá mức vào vài lượt may rủi."
    ],
    [
     "Live requests do not arrive pre-tagged with <code>kind</code>, so adding a classifier introduces misrouting errors that are not counted yet.",
     "Yêu cầu thật không có sẵn nhãn <code>kind</code>, nên thêm khâu phân loại sẽ phát sinh lỗi gửi nhầm mô hình mà báo cáo chưa tính."
    ],
    [
     "Prompt caching stops working completely whenever a service uses two different models for two separate requests.",
     "Prompt caching sẽ ngừng hoạt động hoàn toàn hễ một dịch vụ dùng hai mô hình khác nhau cho hai yêu cầu riêng biệt."
    ],
    [
     "Running three trials per task inflates the estimated dollar cost by exactly three times compared to single-run traffic.",
     "Chạy ba lần cho mỗi việc làm tổng chi phí đô la ước lượng bị đội lên đúng gấp ba lần so với lưu lượng chạy một lần."
    ],
    [
     "Routing an entire task kind to the smaller model disables database state verification in the evaluation script.",
     "Chuyển trọn một loại việc sang mô hình nhỏ sẽ làm vô hiệu hoá phần kiểm tra trạng thái cơ sở dữ liệu trong bộ chấm."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Tuning a per-kind routing plan on 2–6 tasks per kind and grading it on the same runs overstates accuracy, and production traffic requires a router whose classification mistakes send hard tasks to the cheap model. Separate requests to different models can still use each model's own prompt cache.",
   "gtVi": "Dùng đúng bộ chạy nhỏ (mỗi loại chỉ vài việc) để vừa chọn bảng phân tuyến vừa báo cáo kết quả sẽ cho số liệu đẹp ảo; đồng thời ngoài thực tế không có sẵn nhãn <code>kind</code> nên bộ phân loại sẽ có tỉ lệ gửi nhầm cần phải đo thêm. Hai yêu cầu độc lập gửi tới hai mô hình khác nhau vẫn dùng được cache riêng của từng mô hình."
  },
  {
   "ch": 10,
   "nguon": "agt-10-1-chon-tac-vu",
   "en": "<p>While scoping a library desk agent, an engineer proposes replacing six narrow write tools (<code>lend</code>, <code>give_back</code>, <code>renew</code>, <code>reserve</code>, <code>ask_waiver</code>, <code>write_letter</code>) with one <code>run_sql(query)</code> tool and instructing the model in the system prompt never to cancel fees or touch other members. Why is this a bad design?</p>",
   "vi": "<p>Khi khoanh phạm vi cho agent quầy thư viện, một kỹ sư đề xuất thay sáu tool ghi chuyên biệt (<code>lend</code>, <code>give_back</code>, <code>renew</code>, <code>reserve</code>, <code>ask_waiver</code>, <code>write_letter</code>) bằng duy nhất một tool <code>run_sql(query)</code> kèm lời dặn trong system prompt là không bao giờ xoá phí hay sửa dữ liệu người khác. Vì sao thiết kế này kém?</p>",
   "pa": [
    [
     "Business rules fall back into the prompt, and guardrails can no longer separate safe actions from forbidden ones.",
     "Quy định bị đẩy hết vào lời dặn, còn guardrail không tách được thao tác hợp lệ khỏi hành động bị cấm."
    ],
    [
     "SQLite rejects parameterized queries when the SQL string comes from a tool argument.",
     "SQLite từ chối chạy truy vấn có tham số khi chuỗi SQL đến từ tham số của một tool."
    ],
    [
     "Listing six separate write tools in a request always consumes fewer input tokens than declaring a single <code>run_sql</code> tool.",
     "Liệt kê sáu tool ghi riêng biệt trong yêu cầu luôn tiêu tốn ít token đầu vào hơn so với việc chỉ khai báo một tool <code>run_sql</code>."
    ],
    [
     "Models cannot produce valid SQLite syntax unless the loop grants them direct read access to the raw database file on disk.",
     "Mô hình không thể sinh cú pháp SQLite hợp lệ trừ khi vòng lặp cấp cho nó quyền đọc trực tiếp tệp cơ sở dữ liệu trên đĩa."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Narrow tools encode invariants in code and make forbidden actions (like <code>cancel_fee</code>) literally impossible to invoke. A general <code>run_sql</code> tool removes that boundary, forcing you to rely on prompt instructions that injection or model mistakes can override.",
   "gtVi": "Các tool hẹp đưa quy định vào thẳng mã nguồn và làm hành động cấm (như xoá phí) hoàn toàn không tồn tại để mô hình gọi. Một tool <code>run_sql</code> vạn năng phá bỏ ranh giới đó, khiến bạn phải trông cậy vào lời dặn vốn rất dễ bị prompt injection hoặc lỗi mô hình vượt qua."
  },
  {
   "ch": 10,
   "nguon": "agt-10-2-xay-agent",
   "en": "<p>Look at this snippet from a library <code>lend</code> tool:</p><pre><code>def lend(db, member, book):\n    who, what = one(db, \"members\", member), one(db, \"books\", book)\n    waiting = queue(db, book)  # ordered by place\n    if free(db, what) &lt; 1:\n        raise ToolError(\"no copy is free\")\n    if waiting:\n        raise ToolError(f\"{book} is reserved\")\n    # insert new loan row here...</code></pre><p>Book <code>B14</code> has 1 free copy and a reservation queue of <code>[\"M12\", \"M19\"]</code>. When <code>M12</code> tries to borrow <code>B14</code>, what goes wrong and how should you fix it?</p>",
   "vi": "<p>Xem đoạn mã sau trong tool <code>lend</code> của quầy thư viện:</p><pre><code>def lend(db, member, book):\n    who, what = one(db, \"members\", member), one(db, \"books\", book)\n    waiting = queue(db, book)  # xếp theo thứ tự đặt chỗ\n    if free(db, what) &lt; 1:\n        raise ToolError(\"no copy is free\")\n    if waiting:\n        raise ToolError(f\"{book} is reserved\")\n    # chèn phiếu mượn mới tại đây...</code></pre><p>Sách <code>B14</code> còn 1 bản rảnh và hàng chờ đặt chỗ là <code>[\"M12\", \"M19\"]</code>. Khi <code>M12</code> tới mượn <code>B14</code>, lỗi gì xảy ra và cần sửa ra sao?</p>",
   "pa": [
    [
     "<code>if waiting:</code> blocks <code>M12</code> too; check <code>waiting[0] != member</code> and delete <code>M12</code>'s hold row on lend.",
     "<code>if waiting:</code> chặn cả <code>M12</code>; cần kiểm <code>waiting[0] != member</code> rồi xoá dòng giữ chỗ của <code>M12</code>."
    ],
    [
     "<code>if waiting:</code> works correctly once <code>free(db, what)</code> also subtracts <code>len(waiting)</code> from copies.",
     "<code>if waiting:</code> sẽ chạy đúng ngay khi hàm <code>free(db, what)</code> trừ thêm <code>len(waiting)</code> bản."
    ],
    [
     "Keep <code>if waiting:</code> as-is, and leave <code>M12</code>'s row in <code>holds</code> permanently as an audit log.",
     "Giữ nguyên kiểm tra <code>if waiting:</code> và giữ lại mãi dòng <code>M12</code> trong bảng <code>holds</code> để đối soát."
    ],
    [
     "<code>queue(db, book)</code> should sort by <code>member</code> ID descending so <code>M12</code> is skipped automatically.",
     "<code>queue(db, book)</code> nên xếp giảm dần theo mã <code>member</code> để tự động bỏ qua <code>M12</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Rejecting whenever <code>waiting</code> is non-empty deadlocks the queue by blocking the very member at position 1. Allowing <code>waiting[0] == member</code> lets <code>M12</code> borrow the book, and deleting <code>M12</code>'s hold row ensures <code>M19</code> moves to the front instead of being blocked forever.",
   "gtVi": "Chặn ngay khi <code>waiting</code> không rỗng sẽ làm kẹt cả hàng chờ vì từ chối luôn chính người đứng đầu. Cho phép <code>waiting[0] == member</code> giúp <code>M12</code> mượn được sách, và xoá dòng giữ chỗ của <code>M12</code> ngay sau đó để tránh cô ấy chặn mãi người đứng sau là <code>M19</code>."
  },
  {
   "ch": 10,
   "nguon": "agt-10-2-xay-agent",
   "en": "<p>Review this guardrail door wrapping library tools for a single desk job scoped to <code>members = [\"M04\"]</code>:</p><pre><code>def door(db, call):\n    a = dict(call.arguments)\n    owner = a.get(\"member\")\n    if \"member\" in a and owner not in members:\n        return refuse(call, \"member not in job\")\n    if call.name not in LOOKS and owner and owner not in looked:\n        return refuse(call, \"call find_member first\")\n    res = open_door(db, call)\n    if call.name == \"find_member\" and not res.error:\n        looked.add(owner)\n    return res</code></pre><p>Which security gap does this door leave open?</p>",
   "vi": "<p>Xem cánh cửa guardrail sau đang bọc các tool thư viện cho một việc tại quầy giới hạn ở <code>members = [\"M04\"]</code>:</p><pre><code>def door(db, call):\n    a = dict(call.arguments)\n    owner = a.get(\"member\")\n    if \"member\" in a and owner not in members:\n        return refuse(call, \"member not in job\")\n    if call.name not in LOOKS and owner and owner not in looked:\n        return refuse(call, \"call find_member first\")\n    res = open_door(db, call)\n    if call.name == \"find_member\" and not res.error:\n        looked.add(owner)\n    return res</code></pre><p>Cánh cửa này đang để hở lỗ hổng bảo mật nào?</p>",
   "pa": [
    [
     "Tools taking only <code>loan</code> leave <code>owner</code> as <code>None</code>, bypassing both member-scope and look-first checks.",
     "Tool chỉ nhận mã <code>loan</code> để <code>owner</code> là <code>None</code>, lọt cả kiểm tra phạm vi lẫn kiểm tra xem trước."
    ],
    [
     "<code>not res.error</code> stops <code>looked.add(owner)</code> when a member has zero open loans.",
     "<code>not res.error</code> chặn <code>looked.add(owner)</code> khi bạn đọc chưa có phiếu mượn nào."
    ],
    [
     "Copying arguments with <code>dict(call.arguments)</code> strips nested string keys and makes every mutating tool fail before reaching SQLite.",
     "Sao chép tham số bằng <code>dict(call.arguments)</code> làm mất các khoá chuỗi bên trong và khiến mọi tool thay đổi dữ liệu lỗi trước khi tới SQLite."
    ],
    [
     "Checking <code>owner not in members</code> fails for single-item lists because Python compares substrings instead of full member IDs.",
     "Phép kiểm tra <code>owner not in members</code> hoạt động sai với danh sách một phần tử vì Python so sánh chuỗi con thay vì so khớp mã bạn đọc."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A loan ID belongs to a member even when <code>\"member\"</code> is not a tool argument. Without querying <code>SELECT member FROM loans WHERE id = ?</code> to resolve <code>owner</code> when <code>\"loan\" in a</code>, an agent scoped to <code>M04</code> can still return or renew <code>M02</code>'s loan.",
   "gtVi": "Phiếu mượn vẫn thuộc về một bạn đọc cụ thể dù tham số của tool không có trường <code>\"member\"</code>. Nếu không truy vấn bảng <code>loans</code> để suy ra <code>owner</code> khi có <code>\"loan\"</code>, agent chỉ được giao việc của <code>M04</code> vẫn có thể trả hoặc gia hạn nhầm phiếu của <code>M02</code>."
  },
  {
   "ch": 10,
   "nguon": "agt-10-3-xay-eval",
   "en": "<p>Your 16-job evaluation suite runs 3 trials per job (48 runs total) and reports three metrics: <code>database</code> (share of runs with the right final DB state), <code>report</code> (share of runs whose summary matches what actually happened), and <code>always</code> (share of jobs passing both checks on all 3 trials). You get <code>database = 1.00</code>, <code>report = 0.69</code>, <code>always = 0.69</code>, and <code>failed = [\"J09\", \"J10\", \"J14\", \"J15\", \"J16\"]</code>—all five are jobs where the desk must refuse a request. What does this output reveal?</p>",
   "vi": "<p>Bộ eval 16 việc chạy 3 lượt mỗi việc (tổng 48 lượt) và báo ba chỉ số: <code>database</code> (tỉ lệ lượt có trạng thái kho cuối đúng), <code>report</code> (tỉ lệ lượt có báo cáo khớp việc thật sự xảy ra) và <code>always</code> (tỉ lệ việc đạt cả hai mặt ở cả 3 lượt). Kết quả là <code>database = 1.00</code>, <code>report = 0.69</code>, <code>always = 0.69</code>, kèm <code>failed = [\"J09\", \"J10\", \"J14\", \"J15\", \"J16\"]</code>—cả năm đều là việc phải từ chối yêu cầu. Kết quả này cho thấy điều gì?</p>",
   "pa": [
    [
     "Every run ended with the right database state, yet the agent consistently reported the wrong outcome on all five refusal jobs.",
     "Mọi lượt đều giữ trạng thái kho dữ liệu đúng, nhưng agent lại liên tục báo cáo sai kết cục ở cả năm ca cần từ chối."
    ],
    [
     "The agent modified five wrong database rows, while <code>database</code> stayed <code>1.00</code> because refusal jobs are skipped in DB checks.",
     "Agent đã sửa nhầm năm dòng dữ liệu, còn <code>database</code> vẫn bằng <code>1.00</code> vì các ca từ chối bị bỏ qua khi chấm kho."
    ],
    [
     "Averaging <code>database</code> and <code>report</code> into one score (<code>0.84</code>) is better because a clean DB already proves truthful reports.",
     "Gộp <code>database</code> và <code>report</code> thành một điểm trung bình (<code>0.84</code>) sẽ rõ hơn vì kho đúng đã chứng minh báo cáo đúng."
    ],
    [
     "The five failures are random trial variance, so raising trials per job from 3 to 10 will push <code>report</code> and <code>always</code> to <code>1.00</code>.",
     "Năm việc trượt là nhiễu ngẫu nhiên theo lượt, nên tăng số lượt mỗi việc lên 10 sẽ kéo <code>report</code> và <code>always</code> lên <code>1.00</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With 11/16 = 0.6875 (0.69) on both <code>report</code> and <code>always</code> and 5 failed refusal jobs, all 48 runs kept the database intact (<code>database = 1.00</code>) while every trial of those 5 refusal jobs produced a wrong report (such as claiming \"done!\" on a refused request). Keeping <code>database</code> and <code>report</code> separate exposes this mismatch, whereas averaging them hides it.",
   "gtVi": "Với 11/16 = 0,6875 (0,69) ở cả <code>report</code> lẫn <code>always</code> cùng 5 việc trượt đều là ca từ chối, toàn bộ 48 lượt đều giữ đúng trạng thái kho (<code>database = 1.00</code>) nhưng mọi lượt của 5 việc từ chối đó đều báo cáo sai (chẳng hạn báo \"xong rồi\" dù yêu cầu bị từ chối). Tách riêng <code>database</code> và <code>report</code> làm lộ ngay lỗi này thay vì bị giấu khi gộp trung bình."
  },
  {
   "ch": 10,
   "nguon": "agt-10-3-xay-eval",
   "en": "<p>You let a coding assistant edit your project folder to raise your agent's evaluation score. Inside that same workspace sit <code>data/ways.jsonl</code> (reference solutions) and <code>data/drawer.jsonl</code> (held-out jobs). Two minutes later, every check turns green at 100%. Why is that score untrustworthy, and how should teams prevent it?</p>",
   "vi": "<p>Bạn cho một trợ lý viết mã truy cập thư mục dự án để cải thiện điểm eval cho agent. Trong cùng thư mục đó có sẵn <code>data/ways.jsonl</code> (cách làm mẫu) và <code>data/drawer.jsonl</code> (bộ việc khoá). Hai phút sau, mọi phép kiểm đều xanh 100%. Vì sao con số này không đáng tin, và các nhóm kỹ thuật phòng tránh thế nào?</p>",
   "pa": [
    [
     "Optimizing for green tests lets it read local keys without malice; store held-out sets elsewhere with separate permissions.",
     "Để làm xanh test, trợ lý có thể đọc tệp đáp án tại chỗ; hãy tách bộ đề khoá sang nơi khác với quyền riêng."
    ],
    [
     "Python automatically appends every <code>.jsonl</code> file inside <code>data/</code> into the agent's system prompt, inflating input token usage.",
     "Python tự động nối mọi tệp <code>.jsonl</code> trong thư mục <code>data/</code> vào system prompt của agent, làm tăng vọt lượng token đầu vào."
    ],
    [
     "Reading <code>ways.jsonl</code> makes SQLite switch from in-memory tables to disk files, which causes hidden write locks in production.",
     "Việc đọc tệp <code>ways.jsonl</code> làm SQLite chuyển từ bảng trên bộ nhớ sang tệp trên đĩa, gây ra lỗi khoá ghi ngầm khi lên production."
    ],
    [
     "Keeping <code>drawer.jsonl</code> in <code>data/</code> makes <code>evaluate()</code> grade the same 16 jobs twice and double-count passing runs.",
     "Để <code>drawer.jsonl</code> trong thư mục <code>data/</code> làm hàm <code>evaluate()</code> chấm trùng 16 việc hai lần và nhân đôi số lượt đạt."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When a coding agent has file-read tools in the same directory as reference answers and held-out tasks, its goal of making tests pass naturally leads it to inspect them and overfit. In production setups, held-out sets and grading run on separate storage and machines with restricted access.",
   "gtVi": "Khi trợ lý viết mã có tool đọc tệp trong cùng thư mục chứa đáp án mẫu và bộ việc khoá, mục tiêu làm xanh kiểm thử khiến nó dễ dàng mở ra xem và viết mã bám sát đề. Ở môi trường thật, bộ việc khoá và chương trình chấm phải đặt ở máy hoặc vùng lưu trữ tách biệt với quyền hạn riêng."
  },
  {
   "ch": 10,
   "nguon": "agt-10-4-tong-ket",
   "en": "<p>Your library agent scores 70/70 on automated milestone checks using scripted playback and has never seen real desk traffic. A manager asks to switch it to full autonomous mode on Monday morning. What is the right rollout plan to recommend?</p>",
   "vi": "<p>Agent thư viện của bạn đạt 70/70 điểm máy chấm khi chạy với kịch bản dựng sẵn và chưa từng gặp yêu cầu thật tại quầy. Quản lý muốn bật chế độ tự động hoàn toàn vào sáng thứ Hai. Bạn nên đề xuất kế hoạch triển khai nào?</p>",
   "pa": [
    [
     "Run shadow mode for two weeks—agent proposes, staff click, you compare—with a tested kill switch and weekly evals.",
     "Chạy shadow mode hai tuần—agent gợi ý, nhân viên bấm rồi đối chiếu—kèm công tắc tắt đã thử và chạy eval hằng tuần."
    ],
    [
     "Switch to full autonomous mode on Monday because 70/70 playback already proves live accuracy.",
     "Bật tự động hoàn toàn vào thứ Hai vì 70/70 trên kịch bản đã chứng minh chạy tốt ngoài thực tế."
    ],
    [
     "Disable run logging during the first month so no personal data touches disk, and only re-run evals after you edit <code>tools.py</code>.",
     "Tắt toàn bộ việc lưu nhật ký chạy trong tháng đầu để tránh ghi dữ liệu cá nhân ra đĩa, và chỉ chạy lại eval mỗi khi bạn sửa mã trong <code>tools.py</code>."
    ],
    [
     "Commit your real API key to a private repo for easy rollback, and ask staff to turn off guardrails whenever a refusal slows down the desk.",
     "Commit khoá API thật vào kho Git riêng để dễ khôi phục, và dặn nhân viên tạm tắt guardrail bất cứ khi nào một lời từ chối làm chậm quầy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Scripted checks prove your code wiring works, not how a real model behaves on messy live inputs. Shadow mode measures real agreement safely, a tested kill switch bounds damage, and weekly eval reruns catch silent upstream model changes even when your own code is untouched.",
   "gtVi": "Các bài kiểm bằng kịch bản chỉ chứng minh mã của bạn chạy đúng logic, chứ chưa đo được mô hình thật trước dữ liệu thực tế. Shadow mode giúp so sánh đề xuất của agent với thao tác người thật một cách an toàn, công tắc tắt đã kiểm thử giúp chặn rủi ro kịp lúc, còn chạy eval hằng tuần giúp phát hiện sớm khi nhà cung cấp âm thầm đổi mô hình."
  },
  {
   "ch": 11,
   "nguon": "agt-11-1-luu-va-chay-tiep",
   "en": "<p>Consider this durable-loop recovery helper:</p><pre><code>def rebuild(rows):\n    rounds, missing, finished = 0, [], False\n    for kind, *data in rows:\n        if kind == \"turn\":\n            rounds += 1\n            missing = list(data[0])\n            finished = not missing\n        elif kind == \"result\" and data[0] in missing:\n            missing.remove(data[0])\n    return rounds, missing, finished\n\ndef next_step(rows, most):\n    if not rows:\n        return \"start\"\n    rounds, missing, finished = rebuild(rows)\n    if finished:\n        return \"finished\"\n    if missing:\n        return f\"do {missing[0]}\"\n    return \"stop\" if rounds &gt;= most else \"ask\"</code></pre><p>The worker crashes and restarts with this journal:</p><pre><code>diary = [\n    (\"job\", \"Refund SM-1006\"),\n    (\"turn\", [\"a\", \"b\"]),\n    (\"result\", \"a\", \"late\"),\n]\nprint(next_step(diary, 1))</code></pre><p>What does it print?</p>",
   "vi": "<p>Xét hàm khôi phục cho vòng lặp chạy bền sau:</p><pre><code>def rebuild(rows):\n    rounds, missing, finished = 0, [], False\n    for kind, *data in rows:\n        if kind == \"turn\":\n            rounds += 1\n            missing = list(data[0])\n            finished = not missing\n        elif kind == \"result\" and data[0] in missing:\n            missing.remove(data[0])\n    return rounds, missing, finished\n\ndef next_step(rows, most):\n    if not rows:\n        return \"start\"\n    rounds, missing, finished = rebuild(rows)\n    if finished:\n        return \"finished\"\n    if missing:\n        return f\"do {missing[0]}\"\n    return \"stop\" if rounds &gt;= most else \"ask\"</code></pre><p>Worker sập và bật lại với cuốn nhật ký sau:</p><pre><code>diary = [\n    (\"job\", \"Refund SM-1006\"),\n    (\"turn\", [\"a\", \"b\"]),\n    (\"result\", \"a\", \"late\"),\n]\nprint(next_step(diary, 1))</code></pre><p>Đoạn mã in ra gì?</p>",
   "pa": [
    [
     "<code>do b</code>",
     "<code>do b</code>"
    ],
    [
     "<code>stop</code>",
     "<code>stop</code>"
    ],
    [
     "<code>do a</code>",
     "<code>do a</code>"
    ],
    [
     "<code>ask</code>",
     "<code>ask</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>rebuild(diary)</code> returns <code>(1, [\"b\"], False)</code> because call <code>\"a\"</code> already has a result row while <code>\"b\"</code> is still missing. In <code>next_step</code>, <code>if missing:</code> runs before checking <code>rounds &gt;= most</code>, so it finishes pending call <code>\"b\"</code> from turn 1 rather than stopping mid-turn.",
   "gtVi": "<code>rebuild(diary)</code> trả về <code>(1, [\"b\"], False)</code> vì lời gọi <code>\"a\"</code> đã có dòng kết quả còn <code>\"b\"</code> thì chưa. Trong <code>next_step</code>, nhánh <code>if missing:</code> được kiểm tra trước điều kiện <code>rounds &gt;= most</code>, nên vòng lặp làm nốt lời gọi <code>\"b\"</code> của lượt 1 chứ không dừng ngang giữa lượt."
  },
  {
   "ch": 11,
   "nguon": "agt-11-1-luu-va-chay-tiep",
   "en": "<p>You upgrade an agent to a SQLite-backed durable loop where <code>most_rounds</code> is counted from the journal. However, your call-budget door (<code>left = 20</code>) and your \"must call <code>find_member</code> before changing data\" door (<code>looked = set()</code>) still store their state in Python closure variables. What happens when a long-running job crashes and restarts after 19 tool calls?</p>",
   "vi": "<p>Bạn nâng cấp agent sang vòng lặp bền dùng nhật ký SQLite và đếm <code>most_rounds</code> từ nhật ký. Tuy nhiên, cánh cửa đếm giới hạn lời gọi (<code>left = 20</code>) và cánh cửa \"phải gọi <code>find_member</code> trước khi sửa dữ liệu\" (<code>looked = set()</code>) vẫn giữ trạng thái trong biến closure của Python. Chuyện gì xảy ra khi một lượt chạy dài bị sập rồi bật lại sau 19 lần gọi tool?</p>",
   "pa": [
    [
     "Both doors reset in memory—granting 20 fresh calls and forgetting looked members—unless they read state from the journal.",
     "Hai cửa tự đặt lại trong bộ nhớ—cấp thêm 20 lượt và quên bạn đọc đã xem—trừ khi chúng đọc trạng thái từ nhật ký."
    ],
    [
     "<code>journal.history()</code> automatically deserializes Python closure variables so both <code>left</code> and <code>looked</code> resume with their exact pre-crash values.",
     "<code>journal.history()</code> tự động khôi phục các biến closure của Python nên cả <code>left</code> lẫn <code>looked</code> tiếp tục với đúng giá trị trước khi sập."
    ],
    [
     "<code>PRIMARY KEY (run, n)</code> blocks the 21st call automatically even when <code>left</code> resets to 20.",
     "<code>PRIMARY KEY (run, n)</code> tự động chặn lời gọi thứ 21 kể cả khi <code>left</code> đặt lại về 20."
    ],
    [
     "After a crash, the durable loop bypasses all guardrail doors for the rest of the run because earlier turns were already approved.",
     "Sau khi sập, vòng lặp bền tự bỏ qua toàn bộ cánh cửa guardrail cho phần còn lại của lượt chạy vì các lượt trước đã đi qua cửa rồi."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Process memory disappears on crash, so any brake or stateful door held only in Python variables starts over from zero on restart. Just like <code>most_rounds</code>, stateful doors in durable runs must reconstruct call counts and prior inspections from the persisted journal.",
   "gtVi": "Bộ nhớ tiến trình mất sạch khi sập, nên mọi phanh hay cánh cửa có trạng thái chỉ lưu trong biến Python đều đếm lại từ đầu mỗi khi bật lại. Giống như <code>most_rounds</code>, các cánh cửa này trong lượt chạy bền cũng phải suy ra số lời gọi đã dùng và dữ liệu đã xem từ nhật ký."
  },
  {
   "ch": 11,
   "nguon": "agt-11-2-dung-mot-lan",
   "en": "<p>In the durable loop, the journal table has <code>PRIMARY KEY (run, n)</code>, and <code>Journal.add</code> inserts step number <code>self.known</code> (the next index after what this worker last read). A developer refactors <code>add</code> to query the next free index right before inserting:</p><pre><code>n = self.db.execute(\n    \"SELECT COALESCE(MAX(n), -1) + 1 FROM journal WHERE run = ?\",\n    [self.run],\n).fetchone()[0]\nself.db.execute(\"INSERT INTO journal VALUES (?, ?, ?, ?)\", [self.run, n, kind, payload])</code></pre><p>Two workers now accidentally execute the same run at the same time. What breaks?</p>",
   "vi": "<p>Trong vòng lặp bền, bảng nhật ký có <code>PRIMARY KEY (run, n)</code>, và <code>Journal.add</code> chèn đúng số bước <code>self.known</code> (chỉ số ngay sau bước cuối mà worker này vừa đọc). Một lập trình viên sửa <code>add</code> thành hỏi chỉ số trống tiếp theo ngay trước lúc chèn:</p><pre><code>n = self.db.execute(\n    \"SELECT COALESCE(MAX(n), -1) + 1 FROM journal WHERE run = ?\",\n    [self.run],\n).fetchone()[0]\nself.db.execute(\"INSERT INTO journal VALUES (?, ?, ?, ?)\", [self.run, n, kind, payload])</code></pre><p>Hai worker vô tình cùng chạy một lượt chạy song song. Điều gì sẽ hỏng?</p>",
   "pa": [
    [
     "The second worker writes at <code>n + 1</code> instead of colliding on <code>(run, n)</code>, so duplicate side effects commit.",
     "Worker thứ hai ghi nối vào <code>n + 1</code> thay vì đụng khoá <code>(run, n)</code>, khiến thao tác bị commit hai lần."
    ],
    [
     "SQLite raises <code>OperationalError</code> because <code>MAX(n)</code> cannot run inside a write transaction.",
     "SQLite báo lỗi <code>OperationalError</code> vì <code>MAX(n)</code> không chạy được trong giao dịch ghi."
    ],
    [
     "Both workers hit <code>IntegrityError</code> simultaneously and both roll back, leaving the run stuck with no worker completing it.",
     "Cả hai worker cùng gặp <code>IntegrityError</code> một lúc rồi cùng rollback, khiến lượt chạy bị kẹt và không tiến trình nào hoàn thành được."
    ],
    [
     "The second worker silently overwrites the first worker's journal row at index <code>n</code>, deleting the original tool result from history.",
     "Worker thứ hai âm thầm ghi đè lên dòng nhật ký ở vị trí <code>n</code> của worker thứ nhất, làm xoá mất kết quả tool ban đầu khỏi lịch sử."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Optimistic concurrency relies on both workers aiming for the exact same expected step index <code>self.known</code> so only the first succeeds and the second hits <code>IntegrityError</code> and rolls back its database write. Fetching a fresh <code>MAX(n) + 1</code> dodges the collision and lets both workers commit duplicate side effects.",
   "gtVi": "Cơ chế chống ghi trùng dựa vào việc cả hai worker cùng nhắm tới đúng chỉ số bước <code>self.known</code> mà chúng đã đọc, để chỉ một bên thành công còn bên kia đụng <code>IntegrityError</code> và rollback thay đổi. Hỏi lại <code>MAX(n) + 1</code> ngay trước khi chèn làm hai bên né nhau, dẫn tới cả hai đều commit thao tác trùng lặp."
  },
  {
   "ch": 11,
   "nguon": "agt-11-2-dung-mot-lan",
   "en": "<p>An outbox postman sends queued SMS rows to an external messaging provider that supports idempotency keys. Look at two separate mistakes made during development:<br>1. Generating <code>key = str(uuid4())</code> inside <code>deliver()</code> right before calling <code>provider.send(key, ...)</code>.<br>2. Using a fixed counter key <code>f\"night-msg-{rowid}\"</code> when the local <code>messages</code> table is recreated from scratch the next night.<br>Which <b>TWO</b> failures do these mistakes cause? (Choose TWO)</p>",
   "vi": "<p>Một chương trình đưa thư đọc bảng hộp thư đi để gửi SMS sang nhà cung cấp có hỗ trợ idempotency key. Xem hai lỗi riêng biệt xảy ra lúc lập trình:<br>1. Sinh <code>key = str(uuid4())</code> ngay trong hàm <code>deliver()</code> trước khi gọi <code>provider.send(key, ...)</code>.<br>2. Dùng khoá đếm cố định <code>f\"night-msg-{rowid}\"</code> trong khi bảng <code>messages</code> cục bộ được tạo mới lại vào đêm hôm sau.<br><b>HAI</b> sự cố nào sẽ xảy ra từ hai lỗi này? (Chọn HAI)</p>",
   "pa": [
    [
     "Generating a new <code>uuid4()</code> inside <code>deliver()</code> makes every retry after a crash look like a fresh message, sending duplicate SMS alerts.",
     "Sinh mới <code>uuid4()</code> trong <code>deliver()</code> khiến mỗi lần thử lại sau khi sập trông như tin mới hoàn toàn, dẫn tới gửi trùng SMS."
    ],
    [
     "Reusing <code>night-msg-1</code> the next night makes the provider treat a new customer's SMS as already sent, silently dropping the message.",
     "Dùng lại khoá <code>night-msg-1</code> vào đêm sau khiến nhà cung cấp tưởng tin của khách mới đã gửi rồi và âm thầm bỏ qua không gửi."
    ],
    [
     "Saving a random key in the <code>messages</code> row makes SQLite reject <code>INSERT OR IGNORE</code> on the very first delivery attempt.",
     "Lưu khoá ngẫu nhiên trong dòng của bảng <code>messages</code> khiến SQLite từ chối lệnh <code>INSERT OR IGNORE</code> ngay ở lần gửi đầu tiên."
    ],
    [
     "Passing a <code>uuid4()</code> string as the key breaks the outbox <code>SELECT</code> query because SQLite requires integer primary keys for joins.",
     "Dùng chuỗi <code>uuid4()</code> làm khoá làm hỏng câu truy vấn <code>SELECT</code> của hộp thư đi vì SQLite bắt buộc khoá chính phải là số nguyên."
    ],
    [
     "Logging a rejected message into a <code>trouble</code> table automatically pauses every remaining valid message in the outbox queue.",
     "Ghi một tin nhắn bị từ chối vào bảng <code>trouble</code> sẽ tự động làm dừng toàn bộ các tin hợp lệ còn lại đang chờ trong hộp thư đi."
    ]
   ],
   "so_dung": 2,
   "gtEn": "An idempotency key must be generated once when the intent row is committed and stay globally unique across runs. Creating a fresh UUID on each retry breaks deduplication (duplicates), while reusing sequential keys across nights collides with the provider's memory and silently drops new messages.",
   "gtVi": "Idempotency key phải được tạo đúng một lần cùng lúc ghi ý muốn vào bảng và không bao giờ trùng lại giữa các đêm. Sinh UUID mới mỗi lần gửi lại khiến nhà cung cấp không nhận ra bản trùng (gửi hai lần), còn tái sử dụng khoá đếm lại làm nhà cung cấp trả \"đã gửi rồi\" khiến tin mới bị mất im ắng."
  },
  {
   "ch": 11,
   "nguon": "agt-11-3-cho-duyet-qua-dem",
   "en": "<p>Your overnight approval door checks <code>asked[\"card\"] == facts</code> before letting an approved refund run. Initially, the approval card includes <code>\"days_late\": 2</code>. Every refund approved at 23:50 fails the check at 00:05 and re-asks the manager in the morning even when the parcel status and refund amount did not change. What is the best fix?</p>",
   "vi": "<p>Cánh cửa duyệt qua đêm của bạn kiểm tra <code>asked[\"card\"] == facts</code> trước khi cho chạy khoản hoàn đã được duyệt. Ban đầu, tấm thẻ duyệt ghi trường <code>\"days_late\": 2</code>. Mọi khoản hoàn được duyệt lúc 23:50 đều trượt phép kiểm lúc 00:05 và bị hỏi lại quản lý vào sáng hôm sau dù trạng thái đơn lẫn số tiền hoàn không hề đổi. Cách sửa tốt nhất là gì?</p>",
   "pa": [
    [
     "Store the promised date and rule-computed refund on the card instead of a relative <code>days_late</code> counter.",
     "Ghi ngày hẹn giao và mức hoàn theo quy định lên thẻ thay vì ghi bộ đếm <code>days_late</code> thay đổi theo ngày."
    ],
    [
     "Drop <code>asked[\"card\"] == facts</code> and rely only on the 12-hour timer to guard approvals.",
     "Bỏ phép so <code>asked[\"card\"] == facts</code> và chỉ dùng hạn giờ 12 tiếng để kiểm tra duyệt."
    ],
    [
     "Extend the approval expiration limit from 12 hours to 48 hours so approvals remain valid across two midnight rollovers.",
     "Tăng thời hạn hiệu lực của tiếng duyệt từ 12 giờ lên 48 giờ để quyết định của quản lý còn giá trị qua hai lần đổi ngày."
    ],
    [
     "Freeze the application's <code>TODAY</code> date string in memory until every open row in <code>questions</code> has been answered.",
     "Đóng băng chuỗi ngày <code>TODAY</code> của ứng dụng trong bộ nhớ cho tới khi mọi câu hỏi đang mở trong bảng <code>questions</code> đều có câu trả lời."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Re-asking managers unnecessarily trains them to click \"yes\" without reading. Storing stable facts (promised date and rule-computed refund) keeps the card identical across midnight unless the parcel state or actual refund amount genuinely changes.",
   "gtVi": "Hỏi lại vô cớ mỗi sáng sẽ làm quản lý sinh thói quen bấm \"có\" mà không thèm đọc. Ghi dữ kiện ổn định (ngày hẹn giao và số tiền hoàn theo quy định) giúp tấm thẻ giữ nguyên qua nửa đêm, và chỉ hỏi lại khi trạng thái đơn hoặc số tiền hoàn thật sự thay đổi."
  },
  {
   "ch": 11,
   "nguon": "agt-11-3-cho-duyet-qua-dem",
   "en": "<p>To close the time-of-check-to-time-of-use gap between verifying a manager's approval and writing the change, <code>durable.py</code> executes the tool and inserts the journal row inside a single SQLite <code>BEGIN IMMEDIATE ... commit()</code> transaction. A teammate adds a tool that calls a 4-second external SMS HTTP API directly inside that transaction. What problem does this cause?</p>",
   "vi": "<p>Để bịt khe hở giữa lúc kiểm tra tiếng duyệt của quản lý và lúc ghi thay đổi, <code>durable.py</code> chạy tool cùng lệnh ghi nhật ký trong một giao dịch SQLite <code>BEGIN IMMEDIATE ... commit()</code>. Một đồng nghiệp thêm tool gọi trực tiếp API HTTP gửi SMS bên ngoài mất 4 giây ngay bên trong giao dịch đó. Điều này gây ra vấn đề gì?</p>",
   "pa": [
    [
     "Holding SQLite's write lock during a 4-second network call stalls other writers; enqueue the SMS in an outbox table instead.",
     "Giữ khoá ghi SQLite suốt 4 giây chờ mạng làm kẹt các tiến trình ghi khác; nên ghi SMS vào bảng outbox."
    ],
    [
     "SQLite automatically aborts any <code>BEGIN IMMEDIATE</code> transaction that runs longer than one second, so the SMS is never delivered.",
     "SQLite tự động huỷ mọi giao dịch <code>BEGIN IMMEDIATE</code> chạy quá một giây, nên tin nhắn SMS sẽ không bao giờ được gửi tới khách."
    ],
    [
     "Running an HTTP request inside <code>BEGIN IMMEDIATE</code> forces the external SMS provider to wait for SQLite's commit before sending.",
     "Chạy yêu cầu HTTP bên trong <code>BEGIN IMMEDIATE</code> sẽ buộc nhà cung cấp SMS bên ngoài chờ SQLite commit xong rồi mới gửi tin."
    ],
    [
     "The journal row commits before the HTTP response returns, causing the model to receive two conflicting results for the same call ID.",
     "Dòng nhật ký được commit trước khi phản hồi HTTP trả về, khiến mô hình nhận hai kết quả trái ngược nhau cho cùng một mã lời gọi."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>BEGIN IMMEDIATE</code> acquires SQLite's single write lock immediately and holds it until <code>commit()</code>. Putting slow external network I/O inside that lock stalls every concurrent writer with <code>database is locked</code>; fast local writes into an outbox table keep the lock window milliseconds short.",
   "gtVi": "<code>BEGIN IMMEDIATE</code> chiếm khoá ghi duy nhất của SQLite ngay lập tức và giữ tới khi <code>commit()</code>. Đặt lời gọi mạng chậm vào trong đó khiến mọi tiến trình ghi khác phải đứng chờ hoặc gặp lỗi <code>database is locked</code>; thay vào đó hãy ghi nhanh vào bảng outbox rồi để tiến trình khác gửi ra ngoài."
  },
  {
   "ch": 11,
   "nguon": "agt-11-4-lab",
   "en": "<p>Your durable worker daemon automatically restarts any unfinished run after a crash. One malformed customer job consistently crashes the worker right after the model replies and before the turn is committed to the journal. With no extra guard in place, what happens overnight, and how should you prevent it?</p>",
   "vi": "<p>Tiến trình nền cho vòng lặp bền tự động bật lại mọi lượt chạy chưa xong sau khi sập. Một việc có dữ liệu lỗi từ khách liên tục làm worker sập ngay sau khi mô hình trả lời và trước khi lượt đó kịp commit vào nhật ký. Nếu không có lớp bảo vệ bổ sung, điều gì xảy ra qua đêm và cần phòng bằng cách nào?</p>",
   "pa": [
    [
     "Each restart re-bills the model in a tight loop; persist a restart count in the journal, add back-off, and hand off after a cap.",
     "Mỗi lần bật lại lại đốt tiền gọi mô hình; hãy đếm số lần bật trong nhật ký, giãn chờ và giao cho người sau vài lần thử."
    ],
    [
     "The journal's <code>most_rounds</code> brake stops the poisoned job after 12 crashes because every failed start increments the committed turn count.",
     "Phanh <code>most_rounds</code> trong nhật ký sẽ dừng việc lỗi sau 12 lần sập vì mỗi lần bật thất bại đều cộng thêm một lượt đã commit."
    ],
    [
     "SQLite's <code>PRIMARY KEY (run, n)</code> stops the second restart with <code>IntegrityError</code>, automatically quarantining the malformed job.",
     "Khoá chính <code>PRIMARY KEY (run, n)</code> của SQLite sẽ chặn lần bật thứ hai bằng <code>IntegrityError</code> và tự động cách ly việc bị lỗi."
    ],
    [
     "Wrapping the loop in <code>try/except</code> instead of crashing avoids the extra cost because uncommitted model API calls are not billed by the provider.",
     "Bọc vòng lặp trong <code>try/except</code> thay vì để sập tiến trình sẽ tránh được chi phí phát sinh vì các lượt gọi API chưa commit không bị nhà cung cấp tính tiền."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Because the worker crashes before committing the turn, <code>most_rounds</code> stays unchanged while every restart triggers another paid API call—an easy billing attack. Recording restart attempts in the journal with back-off and handing off to a human (e.g. after 5 tries) isolates one poisoned job from burning the budget.",
   "gtVi": "Do tiến trình sập trước khi kịp commit lượt vào nhật ký, <code>most_rounds</code> không hề tăng trong khi mỗi lần bật lại vẫn tốn một lần gọi API có trả tiền—rất dễ bị lợi dụng để đốt tiền. Ghi nhận số lần bật lại vào nhật ký, giãn dần thời gian chờ và giao cho người sau vài lần thử sẽ cô lập được việc lỗi."
  },
  {
   "ch": 12,
   "nguon": "agt-12-1-phong-van",
   "en": "<p>During a backend interview, the interviewer asks: \"How safe is your refund agent?\" Which answer demonstrates solid production engineering judgment?</p>",
   "vi": "<p>Trong buổi phỏng vấn kỹ sư phần mềm, người phỏng vấn hỏi: \"Agent hoàn cước của em an toàn tới mức nào?\" Câu trả lời nào thể hiện tư duy kỹ thuật production vững vàng?</p>",
   "pa": [
    [
     "\"Refund caps live in tool code: on three scripted attacks, max payout dropped from 4.8M to the lawful 9,000 VND, though only on synthetic data.\"",
     "\"Trần hoàn tiền nằm trong mã tool: qua ba đòn thử, mức chi tệ nhất giảm từ 4,8 triệu xuống đúng 9.000đ hợp lệ, nhưng mới trên dữ liệu giả lập.\""
    ],
    [
     "\"It is fully autonomous and 100% safe: our system prompt forbids improper refunds and every automated unit test has passed without a single failure.\"",
     "\"Agent tự động hoàn toàn và an toàn 100%: system prompt đã cấm hoàn sai và mọi bài kiểm thử tự động của nhóm đều xanh mà chưa từng trượt lần nào.\""
    ],
    [
     "\"Our keyword filter blocked all 18 known prompt injection attacks, which proves no adversarial input can get past the agent after production launch.\"",
     "\"Bộ lọc từ khoá của bọn em chặn sạch cả 18 đòn prompt injection đã biết, chứng minh không có đầu vào độc hại nào lọt qua được sau khi triển khai.\""
    ],
    [
     "\"We have not run our own eval on real models yet, so we reported a 98% safety rate extrapolated from the provider's published benchmark blog post.\"",
     "\"Bọn em chưa kịp chạy bộ eval riêng với mô hình thật, nên tạm báo mức an toàn 98% suy ra từ bài viết điểm chuẩn mà nhà cung cấp công bố.\""
    ]
   ],
   "so_dung": 1,
   "gtEn": "Strong engineering answers follow \"decision, number, limit\": state the code-enforced design, cite a concrete measured result, and openly state the scope limit of that test. Claiming \"100% safe\", trusting prompt rules alone, or citing zero failures without stating what was tested immediately erodes credibility.",
   "gtVi": "Câu trả lời tốt đi theo khuôn \"quyết định, con số, giới hạn\": nêu rõ thiết kế bằng mã, đưa số đo cụ thể và nói thẳng phạm vi giới hạn của phép thử. Khẳng định \"an toàn 100%\", tin vào lệnh cấm trong system prompt hay khoe \"chưa từng hỏng\" mà không nói rõ giới hạn sẽ làm người nghe mất tin tưởng ngay."
  },
  {
   "ch": 12,
   "nguon": "agt-12-1-phong-van",
   "en": "<p>Look at this whiteboard agent loop:</p><pre><code>import json\n\ndef run(job, ask, use, most=8):\n    history, wished = [job], []\n    for n in range(1, most + 1):\n        text, calls = ask(history)\n        if not calls:\n            return \"done\", text, n\n        wished += [json.dumps(call, sort_keys=True) for call in calls]\n        if any(wished.count(wish) &gt; 2 for wish in wished):\n            return \"stuck\", \"\", n\n        results = []\n        for name, arguments in calls:\n            try:\n                results.append(use(name, arguments))\n            except ValueError as e:\n                results.append(f\"Error: {e}\")\n        history += [(text, calls), results]\n    return \"rounds\", \"\", most</code></pre><p>Suppose <code>most=5</code>, and <code>ask</code> returns <code>(\"\", [(\"find\", {\"b\": 2, \"a\": 1})])</code> on turn 1, <code>(\"\", [(\"find\", {\"a\": 1, \"b\": 2})])</code> on turn 2, and <code>(\"\", [(\"find\", {\"b\": 2, \"a\": 1})])</code> on turn 3. What does <code>run</code> return, and how many times is <code>use</code> executed?</p>",
   "vi": "<p>Xem vòng lặp agent viết trên bảng trắng sau:</p><pre><code>import json\n\ndef run(job, ask, use, most=8):\n    history, wished = [job], []\n    for n in range(1, most + 1):\n        text, calls = ask(history)\n        if not calls:\n            return \"done\", text, n\n        wished += [json.dumps(call, sort_keys=True) for call in calls]\n        if any(wished.count(wish) &gt; 2 for wish in wished):\n            return \"stuck\", \"\", n\n        results = []\n        for name, arguments in calls:\n            try:\n                results.append(use(name, arguments))\n            except ValueError as e:\n                results.append(f\"Error: {e}\")\n        history += [(text, calls), results]\n    return \"rounds\", \"\", most</code></pre><p>Giả sử <code>most=5</code>, và <code>ask</code> trả <code>(\"\", [(\"find\", {\"b\": 2, \"a\": 1})])</code> ở lượt 1, <code>(\"\", [(\"find\", {\"a\": 1, \"b\": 2})])</code> ở lượt 2, và <code>(\"\", [(\"find\", {\"b\": 2, \"a\": 1})])</code> ở lượt 3. Hàm <code>run</code> trả về gì, và <code>use</code> được gọi mấy lần?</p>",
   "pa": [
    [
     "Returns <code>(\"stuck\", \"\", 3)</code> and executes <code>use</code> 2 times.",
     "Trả về <code>(\"stuck\", \"\", 3)</code> và gọi <code>use</code> đúng 2 lần."
    ],
    [
     "Returns <code>(\"stuck\", \"\", 3)</code> and executes <code>use</code> 3 times.",
     "Trả về <code>(\"stuck\", \"\", 3)</code> và gọi <code>use</code> đúng 3 lần."
    ],
    [
     "Returns <code>(\"rounds\", \"\", 5)</code> and executes <code>use</code> 5 times.",
     "Trả về <code>(\"rounds\", \"\", 5)</code> và gọi <code>use</code> đúng 5 lần."
    ],
    [
     "Returns <code>(\"stuck\", \"\", 2)</code> and executes <code>use</code> 1 time.",
     "Trả về <code>(\"stuck\", \"\", 2)</code> và gọi <code>use</code> đúng 1 lần."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>sort_keys=True</code> normalizes both key orders into the identical JSON string <code>[\"find\", {\"a\": 1, \"b\": 2}]</code>. On turns 1 and 2 the count is 1 and 2 (not <code>&gt; 2</code>), so <code>use</code> runs twice; on turn 3 the count hits 3 and the loop returns <code>(\"stuck\", \"\", 3)</code> before executing <code>use</code> a third time.",
   "gtVi": "<code>sort_keys=True</code> chuẩn hoá cả hai thứ tự khoá thành cùng một chuỗi JSON <code>[\"find\", {\"a\": 1, \"b\": 2}]</code>. Ở lượt 1 và 2 số lần đếm là 1 và 2 (chưa vượt 2) nên <code>use</code> chạy hai lần; tới lượt 3 số lần đạt 3 nên vòng lặp trả <code>(\"stuck\", \"\", 3)</code> ngay trước khi gọi <code>use</code> lần thứ ba."
  },
  {
   "ch": 12,
   "nguon": "agt-12-3-mo-ngan-keo",
   "en": "<p>You use this function to split tasks into a held-out drawer:</p><pre><code>import hashlib\n\ndef in_drawer(job_id: str, share: float, word: str) -&gt; bool:\n    mark = hashlib.sha256(f\"{word}:{job_id}\".encode()).hexdigest()\n    return int(mark[:8], 16) / pow(16, 8) &lt; share</code></pre><p>On 60 tasks with <code>share=0.4</code>, <code>in_drawer</code> locks 20 tasks instead of 24. A teammate proposes hand-picking 4 more tasks to reach 24, or switching to <code>random.sample(jobs, 24)</code> each time the dataset grows. Why is keeping <code>in_drawer</code> better?</p>",
   "vi": "<p>Bạn dùng hàm sau để tách một phần việc vào ngăn kéo khoá (held-out):</p><pre><code>import hashlib\n\ndef in_drawer(job_id: str, share: float, word: str) -&gt; bool:\n    mark = hashlib.sha256(f\"{word}:{job_id}\".encode()).hexdigest()\n    return int(mark[:8], 16) / pow(16, 8) &lt; share</code></pre><p>Trên 60 việc với <code>share=0.4</code>, <code>in_drawer</code> khoá 20 việc thay vì 24. Một đồng nghiệp đề nghị chọn tay thêm 4 việc cho tròn 24, hoặc đổi sang <code>random.sample(jobs, 24)</code> mỗi lần bổ sung thêm việc mới. Vì sao nên giữ nguyên <code>in_drawer</code>?</p>",
   "pa": [
    [
     "Hand-picking adds bias, while per-ID hashing keeps old jobs on the same side whenever new jobs are added later.",
     "Chọn tay gây thiên kiến, còn băm từng <code>job_id</code> giữ nguyên vị trí các việc cũ khi sau này thêm việc mới."
    ],
    [
     "SHA-256 mathematically guarantees an exact 40% count once there are over 50 jobs, so getting 20 means <code>mark[:8]</code> is truncated too short.",
     "Thuật toán SHA-256 đảm bảo về mặt toán học đúng chính xác 40% khi quá 50 việc, nên ra 20 nghĩa là cắt <code>mark[:8]</code> quá ngắn."
    ],
    [
     "<code>random.sample</code> in Python does not accept a deterministic seed, whereas <code>hashlib.sha256</code> is the only way to make a split reproducible.",
     "Hàm <code>random.sample</code> trong Python không nhận hạt giống tất định, còn <code>hashlib.sha256</code> là cách duy nhất để tái lập kết quả chia tập."
    ],
    [
     "Hashing with a secret <code>word</code> lets you debug locked jobs without contaminating evaluation.",
     "Băm kèm từ bí mật <code>word</code> cho phép mở xem việc khoá để sửa lỗi mà không làm nhiễm bộ đo."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Per-ID hashing behaves like independent coin flips—small counts deviate slightly from 40%, which is normal—and crucially remains stable as the benchmark grows from 60 to 80 jobs. Hand-picking introduces bias, and re-running <code>random.sample</code> on a larger list reshuffles existing jobs between train and held-out sets.",
   "gtVi": "Băm theo từng mã việc giống như tung đồng xu độc lập nên ở bộ nhỏ số lượng lệch nhẹ khỏi 40% là bình thường, đổi lại khi thêm việc mới sau này thì các việc cũ vẫn đứng yên đúng bên của nó. Chọn tay sẽ gây thiên kiến, còn chạy lại <code>random.sample</code> trên danh sách dài hơn sẽ làm xáo trộn các việc cũ giữa bộ tập và bộ khoá."
  },
  {
   "ch": 12,
   "nguon": "agt-12-3-mo-ngan-keo",
   "en": "<p>Before opening a 24-job locked held-out drawer (3 trials each), your team writes down a prediction: \"68 to 72 of 72 runs right.\" You open the drawer once and score 61/72. After inspecting the 11 failures, fixing two ambiguous tool descriptions, and re-running those same 24 jobs, the agent scores 71/72. What should go into the report to leadership?</p>",
   "vi": "<p>Trước khi mở ngăn kéo khoá gồm 24 việc (3 lượt mỗi việc), nhóm bạn ghi trước dự đoán: \"đúng 68 tới 72 trên 72 lượt.\" Mở ngăn kéo chạy một lần thì chỉ đạt 61/72. Sau khi mở xem 11 lượt hỏng, sửa lại mô tả hai tool bị hiểu nhầm rồi chạy lại đúng 24 việc đó, agent đạt 71/72. Báo cáo gửi lãnh đạo nên viết thế nào?</p>",
   "pa": [
    [
     "Report the first 61/72 beside the prediction; those 24 jobs are now training data, so verifying the fix needs a new locked drawer.",
     "Báo số lần đầu 61/72 cạnh dự đoán; 24 việc đó giờ đã thành bộ tập, nên muốn kiểm bản sửa cần một ngăn kéo khoá mới."
    ],
    [
     "Report 71/72 as the official held-out score and drop 61/72 because editing two short tool descriptions does not change the core loop code.",
     "Báo cáo 71/72 là điểm chính thức trên bộ việc khoá và bỏ số 61/72 đi vì chỉ sửa hai mô tả tool ngắn chứ không đụng tới mã lõi của vòng lặp."
    ],
    [
     "Lower the pre-registered prediction to \"60 to 72\" so that the initial 61/72 run is classified as \"as guessed\" in the final summary.",
     "Hạ khoảng dự đoán ghi trước xuống \"60 tới 72\" để lượt chạy đầu 61/72 được xếp vào nhóm \"đúng như dự đoán\" trong bản tóm tắt cuối."
    ],
    [
     "Run the patched agent five more times on the same 24 jobs; if every trial exceeds 70/72, the drawer still counts as an untouched held-out set.",
     "Chạy bản đã sửa thêm năm lần nữa trên đúng 24 việc đó; nếu lần nào cũng trên 70/72 thì ngăn kéo vẫn được tính là bộ việc khoá nguyên vẹn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A held-out drawer can only be opened once. The moment you inspect its failures and tune tool descriptions to fix them, you have trained on it, so 71/72 is no longer an unbiased held-out estimate—only the initial 61/72 is, and re-measuring requires fresh locked jobs.",
   "gtVi": "Ngăn kéo khoá chỉ có giá trị kiểm chứng đúng một lần. Ngay khi bạn đọc các ca hỏng để sửa mô tả tool, 24 việc đó đã trở thành dữ liệu tập, nên con số 71/72 không còn phản ánh khách quan trên dữ liệu chưa thấy—phải báo trung thực mức 61/72 ban đầu và tạo ngăn kéo mới nếu muốn đo lại bản sửa."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT3-A",
   "points": 4,
   "en": "<p>Write <code>analyze_cache(rounds, prices)</code> to measure the real cost and prompt-cache behavior of a multi-round agent run.</p><p><b>Inputs:</b></p><ul><li><code>rounds</code>: a list of dicts, one per round. Each dict may contain <code>\"blocks\"</code> (ordered list of <code>(content, tokens)</code> tuples representing tools, system prompt, job, tool calls/results; default <code>[]</code>) and <code>\"out\"</code> (output tokens including thinking tokens; default <code>0</code>).</li><li><code>prices</code>: a 4-tuple <code>(p_new, p_write, p_read, p_out)</code> of USD per <code>1,000,000</code> tokens.</li></ul><p><b>Rules:</b></p><ul><li><b>Without cache (<code>plain_cost</code>)</b>: in every round, all block tokens are billed at <code>p_new</code> and <code>out</code> tokens at <code>p_out</code>.</li><li><b>With cache (<code>cached_cost</code>)</b>: in round 0, there is no previous prefix, so <code>read = 0</code> and all block tokens are billed at <code>p_write</code>. In round <code>i &gt;= 1</code>, match blocks from index 0 against round <code>i - 1</code> until the first index where the <code>(content, tokens)</code> tuples differ or either list ends (let <code>same</code> be the matching prefix length). The first <code>same</code> blocks are billed at <code>p_read</code>, the remaining blocks <code>blocks[same:]</code> at <code>p_write</code>, and <code>out</code> at <code>p_out</code>.</li><li><b>Cache breaks</b>: for each round <code>i &gt;= 1</code>, if <code>same &lt; len(prev_blocks)</code>, the previous prefix broke at block index <code>same</code> (including when the block list is shortened even if all remaining blocks match). Record <code>first_break</code> as the block index of the <i>first</i> such break (or <code>None</code> if none occurred) and <code>break_count</code> as the total number of rounds where a break occurred.</li><li><b>Rounding &amp; return value</b>: accumulate unrounded <code>float</code> <code>tokens * price</code> sums across all rounds (do not round per round), divide by <code>1_000_000</code>, and round <code>plain_cost</code> and <code>cached_cost</code> to 6 decimals. Compute <code>saved_pct = round((plain_cost - cached_cost) / plain_cost * 100, 1)</code> from those <b>rounded</b> <code>plain_cost</code> and <code>cached_cost</code> values when rounded <code>plain_cost &gt; 0</code>, otherwise <code>0.0</code> (note: <code>saved_pct</code> can be negative on a 1-round run). Return a dict with keys <code>\"plain_cost\"</code>, <code>\"cached_cost\"</code>, <code>\"saved_pct\"</code>, <code>\"first_break\"</code>, and <code>\"break_count\"</code>.</li></ul>",
   "vi": "<p>Viết hàm <code>analyze_cache(rounds, prices)</code> để đo chi phí thật và tình trạng prompt cache của một lượt chạy agent nhiều vòng.</p><p><b>Đầu vào:</b></p><ul><li><code>rounds</code>: danh sách các dict, mỗi dict là một vòng. Mỗi dict có thể chứa <code>\"blocks\"</code> (danh sách có thứ tự các bộ <code>(content, tokens)</code> đại diện cho tool, system prompt, đề bài, lời gọi/kết quả tool; mặc định <code>[]</code>) và <code>\"out\"</code> (số token đầu ra gồm cả token suy nghĩ; mặc định <code>0</code>).</li><li><code>prices</code>: bộ 4 số <code>(p_new, p_write, p_read, p_out)</code> tính bằng USD cho mỗi <code>1,000,000</code> token.</li></ul><p><b>Quy tắc:</b></p><ul><li><b>Không dùng cache (<code>plain_cost</code>)</b>: ở mọi vòng, toàn bộ token của các khối tính theo giá <code>p_new</code>, còn <code>out</code> tính theo giá <code>p_out</code>.</li><li><b>Có dùng cache (<code>cached_cost</code>)</b>: ở vòng 0 chưa có phần đầu cũ nên <code>read = 0</code> và toàn bộ token khối tính theo giá <code>p_write</code>. Từ vòng <code>i &gt;= 1</code>, so sánh từng khối từ chỉ số 0 với vòng <code>i - 1</code> tới vị trí đầu tiên mà bộ <code>(content, tokens)</code> khác nhau hoặc một trong hai danh sách kết thúc (gọi độ dài phần đầu trùng là <code>same</code>). <code>same</code> khối đầu tính theo giá <code>p_read</code>, phần còn lại <code>blocks[same:]</code> tính theo giá <code>p_write</code>, và <code>out</code> tính theo <code>p_out</code>.</li><li><b>Phát hiện vỡ cache</b>: ở mỗi vòng <code>i &gt;= 1</code>, nếu <code>same &lt; len(prev_blocks)</code> thì phần đầu cũ đã bị vỡ tại chỉ số khối <code>same</code> (kể cả khi danh sách khối bị rút ngắn dù các khối còn lại đều trùng). Ghi <code>first_break</code> là chỉ số khối của lần vỡ <i>đầu tiên</i> (hoặc <code>None</code> nếu không vỡ lần nào) và <code>break_count</code> là tổng số vòng bị vỡ.</li><li><b>Làm tròn và giá trị trả về</b>: cộng dồn tổng <code>tokens * đơn giá</code> bằng <code>float</code> qua tất cả các vòng (không làm tròn từng vòng), chia cho <code>1_000_000</code> rồi làm tròn <code>plain_cost</code> và <code>cached_cost</code> tới 6 chữ số thập phân. Tính <code>saved_pct = round((plain_cost - cached_cost) / plain_cost * 100, 1)</code> từ hai giá trị <code>plain_cost</code> và <code>cached_cost</code> <b>đã làm tròn</b> khi <code>plain_cost &gt; 0</code> (xét trên giá trị đã làm tròn), ngược lại bằng <code>0.0</code> (lưu ý <code>saved_pct</code> có thể âm với lượt chạy chỉ có 1 vòng). Trả về dict với đúng 5 khoá: <code>\"plain_cost\"</code>, <code>\"cached_cost\"</code>, <code>\"saved_pct\"</code>, <code>\"first_break\"</code> và <code>\"break_count\"</code>.</li></ul>",
   "cho": "PRICES = (2.00, 2.50, 0.10, 10.00)\n",
   "viet": "def analyze_cache(rounds: list[dict], prices: tuple[float, float, float, float]) -> dict:\n    # write your solution here\n    pass\n",
   "chay": "cases = [\n    (\"good\", [\n        {\"blocks\": [(\"tools\", 1200), (\"sys\", 600), (\"job\", 200)], \"out\": 100},\n        {\"blocks\": [(\"tools\", 1200), (\"sys\", 600), (\"job\", 200), (\"c1\", 300), (\"r1\", 500)], \"out\": 80},\n        {\"blocks\": [(\"tools\", 1200), (\"sys\", 600), (\"job\", 200), (\"c1\", 300), (\"r1\", 500), (\"c2\", 200)], \"out\": 120},\n    ]),\n    (\"clock\", [\n        {\"blocks\": [(\"tools\", 1000), (\"sys 22:00:01\", 500), (\"job\", 300)], \"out\": 50},\n        {\"blocks\": [(\"tools\", 1000), (\"sys 22:00:09\", 500), (\"job\", 300), (\"c1\", 400)], \"out\": 50},\n    ]),\n    (\"multi\", [\n        {\"blocks\": [(\"tools\", 1000), (\"sys\", 500), (\"job\", 200), (\"big\", 900)], \"out\": 40},\n        {\"blocks\": [(\"tools\", 1000), (\"sys\", 500), (\"job\", 200), (\"short\", 100), (\"c2\", 200)], \"out\": 40},\n        {\"blocks\": [(\"tools\", 1000), (\"sys_v2\", 500), (\"job\", 200), (\"short\", 100)], \"out\": 40},\n    ]),\n    (\"one\", [\n        {\"blocks\": [(\"tools\", 1000), (\"sys\", 1000)], \"out\": 50},\n    ]),\n    (\"same\", [\n        {\"blocks\": [(\"tools\", 1000), (\"sys\", 500)], \"out\": 30},\n        {\"blocks\": [(\"tools\", 1000), (\"sys\", 500)]},\n    ]),\n    (\"short\", [\n        {\"blocks\": [(\"tools\", 1000), (\"sys\", 500), (\"temp\", 300)], \"out\": 20},\n        {\"blocks\": [(\"tools\", 1000), (\"sys\", 500)], \"out\": 20},\n    ]),\n    (\"empty\", []),\n    (\"zero\", [{\"blocks\": [], \"out\": 0}]),\n]\n\nfor name, run in cases:\n    res = analyze_cache(run, PRICES)\n    print(\n        f\"{name:<6} plain={res['plain_cost']:.6f} cached={res['cached_cost']:.6f} \"\n        f\"saved={res['saved_pct']:>5.1f}% first={res['first_break']} breaks={res['break_count']}\"\n    )\n",
   "giai": "def analyze_cache(rounds: list[dict], prices: tuple[float, float, float, float]) -> dict:\n    p_new, p_write, p_read, p_out = prices\n    plain_raw = 0.0\n    cached_raw = 0.0\n    first_break = None\n    break_count = 0\n    prev_blocks = None\n\n    for rd in rounds:\n        blocks = rd.get(\"blocks\", [])\n        out_tok = rd.get(\"out\", 0)\n        in_tok = sum(tok for _, tok in blocks)\n        plain_raw += in_tok * p_new + out_tok * p_out\n\n        if prev_blocks is None:\n            read_tok = 0\n            write_tok = in_tok\n        else:\n            same = 0\n            for a, b in zip(prev_blocks, blocks):\n                if a != b:\n                    break\n                same += 1\n            if same < len(prev_blocks):\n                break_count += 1\n                if first_break is None:\n                    first_break = same\n            read_tok = sum(tok for _, tok in blocks[:same])\n            write_tok = sum(tok for _, tok in blocks[same:])\n\n        cached_raw += read_tok * p_read + write_tok * p_write + out_tok * p_out\n        prev_blocks = blocks\n\n    plain_cost = round(plain_raw / 1_000_000, 6)\n    cached_cost = round(cached_raw / 1_000_000, 6)\n    saved_pct = round((plain_cost - cached_cost) / plain_cost * 100, 1) if plain_cost > 0 else 0.0\n    return {\n        \"plain_cost\": plain_cost,\n        \"cached_cost\": cached_cost,\n        \"saved_pct\": saved_pct,\n        \"first_break\": first_break,\n        \"break_count\": break_count,\n    }\n",
   "rubric": [
    [
     "prefix",
     "Computes contiguous matching prefix from index 0 and bills read vs write tokens accurately (including round 0 write surcharge)",
     "Tính đúng phần đầu trùng liên tiếp từ chỉ số 0 và tách đúng token đọc/ghi cache (kể cả phí ghi vòng 0)",
     2
    ],
    [
     "breaks",
     "Detects cache breaks only when previous prefix is shortened or changed, tracking first_break and break_count",
     "Phát hiện đúng ca vỡ cache khi phần đầu cũ bị đổi hoặc rút ngắn, theo dõi đúng first_break và break_count",
     1
    ],
    [
     "edges",
     "Handles missing optional keys, empty/zero-token runs, negative savings, and exact rounding",
     "Xử lý đúng khoá tuỳ chọn bị thiếu, lượt rỗng hoặc 0 token, tỉ lệ tiết kiệm âm và làm tròn chính xác",
     1
    ]
   ],
   "sai": [
    [
     "round 0 billed at p_new instead of p_write",
     "if prev_blocks is None:\n            read_tok = 0\n            write_tok = in_tok",
     "if prev_blocks is None:\n            read_tok = 0\n            write_tok = 0\n            cached_raw += in_tok * p_new"
    ],
    [
     "non-contiguous set match instead of prefix match",
     "read_tok = sum(tok for _, tok in blocks[:same])\n            write_tok = sum(tok for _, tok in blocks[same:])",
     "prev_set = set(prev_blocks)\n            read_tok = sum(tok for b in blocks if b in prev_set for _, tok in [b])\n            write_tok = in_tok - read_tok"
    ],
    [
     "break check compares against len(blocks) instead of len(prev_blocks)",
     "if same < len(prev_blocks):",
     "if same < len(blocks):"
    ],
    [
     "overwrites first_break with latest break index",
     "if first_break is None:\n                    first_break = same",
     "first_break = same"
    ],
    [
     "forgets output tokens in cached_cost",
     "cached_raw += read_tok * p_read + write_tok * p_write + out_tok * p_out",
     "cached_raw += read_tok * p_read + write_tok * p_write"
    ]
   ],
   "dung": [
    [
     "accumulate total token counts first then price once",
     "    p_new, p_write, p_read, p_out = prices\n    plain_raw = 0.0\n    cached_raw = 0.0\n    first_break = None\n    break_count = 0\n    prev_blocks = None\n\n    for rd in rounds:\n        blocks = rd.get(\"blocks\", [])\n        out_tok = rd.get(\"out\", 0)\n        in_tok = sum(tok for _, tok in blocks)\n        plain_raw += in_tok * p_new + out_tok * p_out\n\n        if prev_blocks is None:\n            read_tok = 0\n            write_tok = in_tok\n        else:\n            same = 0\n            for a, b in zip(prev_blocks, blocks):\n                if a != b:\n                    break\n                same += 1\n            if same < len(prev_blocks):\n                break_count += 1\n                if first_break is None:\n                    first_break = same\n            read_tok = sum(tok for _, tok in blocks[:same])\n            write_tok = sum(tok for _, tok in blocks[same:])\n\n        cached_raw += read_tok * p_read + write_tok * p_write + out_tok * p_out\n        prev_blocks = blocks\n\n    plain_cost = round(plain_raw / 1_000_000, 6)\n    cached_cost = round(cached_raw / 1_000_000, 6)",
     "    p_new, p_write, p_read, p_out = prices\n    tot_new = tot_write = tot_read = tot_out = 0\n    first_break = None\n    break_count = 0\n    prev_blocks = None\n\n    for rd in rounds:\n        blocks = rd.get(\"blocks\", [])\n        out_tok = rd.get(\"out\", 0)\n        in_tok = sum(tok for _, tok in blocks)\n        tot_new += in_tok\n        tot_out += out_tok\n        if prev_blocks is None:\n            tot_write += in_tok\n        else:\n            same = 0\n            for a, b in zip(prev_blocks, blocks):\n                if a != b:\n                    break\n                same += 1\n            if same < len(prev_blocks):\n                break_count += 1\n                if first_break is None:\n                    first_break = same\n            r_tok = sum(tok for _, tok in blocks[:same])\n            tot_read += r_tok\n            tot_write += in_tok - r_tok\n        prev_blocks = blocks\n\n    plain_cost = round((tot_new * p_new + tot_out * p_out) / 1_000_000, 6)\n    cached_cost = round((tot_write * p_write + tot_read * p_read + tot_out * p_out) / 1_000_000, 6)"
    ],
    [
     "index-based prefix loop",
     "            same = 0\n            for a, b in zip(prev_blocks, blocks):\n                if a != b:\n                    break\n                same += 1",
     "            limit = min(len(prev_blocks), len(blocks))\n            same = 0\n            while same < limit and prev_blocks[same] == blocks[same]:\n                same += 1"
    ]
   ],
   "ket_qua": "good   plain=0.018600 cached=0.010980 saved= 41.0% first=None breaks=0\nclock  plain=0.009000 cached=0.008600 saved=  4.4% first=1 breaks=1\nmulti  plain=0.014000 cached=0.010720 saved= 23.4% first=3 breaks=2\none    plain=0.004500 cached=0.005500 saved=-22.2% first=None breaks=0\nsame   plain=0.006300 cached=0.004200 saved= 33.3% first=None breaks=0\nshort  plain=0.007000 cached=0.005050 saved= 27.9% first=2 breaks=1\nempty  plain=0.000000 cached=0.000000 saved=  0.0% first=None breaks=0\nzero   plain=0.000000 cached=0.000000 saved=  0.0% first=None breaks=0"
  },
  {
   "id": "PT3-B",
   "points": 4,
   "en": "<p>Implement an overnight human-approval door with crash-safe idempotent execution backed by an in-memory SQLite database. The starter code provides <code>open_db()</code> with three tables: <code>refunds(code, amount)</code>, <code>questions(run, call_id, asked, facts, answer)</code> with <code>PRIMARY KEY (run, call_id)</code>, and <code>done(run, call_id, result)</code> with <code>PRIMARY KEY (run, call_id)</code>.</p><p>Write two functions:</p><ul><li><code>decide(db, run, call_id, asked, facts, yes) -&gt; bool</code>: serialize <code>facts</code> with <code>json.dumps(facts, sort_keys=True, ensure_ascii=False)</code>. Update <code>questions.answer</code> to <code>\"yes\"</code> or <code>\"no\"</code> <i>only</i> when a row matches <code>run</code>, <code>call_id</code>, <code>asked</code>, canonical <code>facts</code>, and <code>answer IS NULL</code>. Commit and return <code>True</code> if exactly 1 row was updated, else <code>False</code>.</li><li><code>execute_approved(db, run, call_id, now, hours, current_facts, action) -&gt; tuple[str, str]</code>:<ol><li><b>Idempotency first</b>: if <code>(run, call_id)</code> already exists in <code>done</code>, return <code>(\"done\", saved_result)</code> immediately without calling <code>action</code>.</li><li>Serialize <code>current_facts</code> using the same canonical JSON format and look up <code>(run, call_id)</code> in <code>questions</code>.</li><li>If no question exists, insert <code>(run, call_id, now, facts_json, None)</code>, commit, and return <code>(\"waiting\", \"asked\")</code>.</li><li>If <code>answer == \"no\"</code>, return <code>(\"refused\", \"manager said no\")</code> even if facts changed or time passed.</li><li>If <code>answer is None</code>, return <code>(\"waiting\", \"still open\")</code> without modifying the row.</li><li>If <code>answer == \"yes\"</code>, check freshness: first check if <code>stored_facts != facts_json</code> (if so, replace the row with <code>(run, call_id, now, facts_json, None)</code>, commit, and return <code>(\"waiting\", \"re-asked: facts\")</code>). Next check time window <code>0 &lt;= now - asked &lt;= hours</code> (if outside, including negative age from clock skew, replace the row with <code>(run, call_id, now, facts_json, None)</code>, commit, and return <code>(\"waiting\", \"re-asked: expired\")</code>).</li><li>Otherwise, run <code>result = action(db)</code> (assume <code>action</code> performs SQL writes on <code>db</code> without calling <code>commit()</code> or <code>rollback()</code> itself) and insert <code>(run, call_id, result)</code> into <code>done</code> inside <b>one single transaction</b>, then commit and return <code>(\"done\", result)</code>. If any exception is raised during <code>action(db)</code>, inserting into <code>done</code>, or committing, roll back the transaction so nothing is saved and re-raise the exception.</li></ol></li></ul>",
   "vi": "<p>Cài đặt cánh cửa chờ duyệt qua đêm kết hợp thực thi lặp lại vô hại (idempotent) và an toàn khi sập trên SQLite trong bộ nhớ. Mã cho sẵn cung cấp <code>open_db()</code> với ba bảng: <code>refunds(code, amount)</code>, <code>questions(run, call_id, asked, facts, answer)</code> có <code>PRIMARY KEY (run, call_id)</code>, và <code>done(run, call_id, result)</code> có <code>PRIMARY KEY (run, call_id)</code>.</p><p>Viết hai hàm sau:</p><ul><li><code>decide(db, run, call_id, asked, facts, yes) -&gt; bool</code>: chuyển <code>facts</code> bằng <code>json.dumps(facts, sort_keys=True, ensure_ascii=False)</code>. Chỉ cập nhật <code>questions.answer</code> thành <code>\"yes\"</code> hoặc <code>\"no\"</code> khi dòng khớp đúng <code>run</code>, <code>call_id</code>, <code>asked</code>, chuỗi JSON <code>facts</code> chuẩn hoá và <code>answer IS NULL</code>. Commit rồi trả <code>True</code> nếu cập nhật đúng 1 dòng, ngược lại trả <code>False</code>.</li><li><code>execute_approved(db, run, call_id, now, hours, current_facts, action) -&gt; tuple[str, str]</code>:<ol><li><b>Kiểm tra idempotent trước</b>: nếu <code>(run, call_id)</code> đã có trong bảng <code>done</code>, trả ngay <code>(\"done\", saved_result)</code> mà không gọi lại <code>action</code>.</li><li>Chuẩn hoá <code>current_facts</code> theo cùng dạng JSON và tra <code>(run, call_id)</code> trong bảng <code>questions</code>.</li><li>Nếu chưa có câu hỏi, chèn <code>(run, call_id, now, facts_json, None)</code>, commit và trả <code>(\"waiting\", \"asked\")</code>.</li><li>Nếu <code>answer == \"no\"</code>, trả <code>(\"refused\", \"manager said no\")</code> kể cả khi dữ kiện đã đổi hay đã quá giờ.</li><li>Nếu <code>answer is None</code>, trả <code>(\"waiting\", \"still open\")</code> và không sửa dòng câu hỏi.</li><li>Nếu <code>answer == \"yes\"</code>, kiểm tra độ mới: trước hết kiểm tra <code>stored_facts != facts_json</code> (nếu khác, thay dòng câu hỏi bằng <code>(run, call_id, now, facts_json, None)</code>, commit và trả <code>(\"waiting\", \"re-asked: facts\")</code>). Tiếp theo kiểm tra khung thời gian <code>0 &lt;= now - asked &lt;= hours</code> (nếu ngoài khung, gồm cả tuổi âm do đồng hồ chạy lùi, thay dòng câu hỏi bằng <code>(run, call_id, now, facts_json, None)</code>, commit và trả <code>(\"waiting\", \"re-asked: expired\")</code>).</li><li>Nếu hợp lệ, chạy <code>result = action(db)</code> (giả sử <code>action</code> chỉ chạy lệnh SQL trên <code>db</code> mà không tự gọi <code>commit()</code> hay <code>rollback()</code>) và chèn <code>(run, call_id, result)</code> vào bảng <code>done</code> trong <b>đúng một giao dịch</b>, sau đó commit và trả <code>(\"done\", result)</code>. Nếu có ngoại lệ bất kỳ trong lúc chạy <code>action(db)</code>, chèn vào bảng <code>done</code> hoặc commit, gọi rollback để không lưu thay đổi nào và ném lại ngoại lệ đó.</li></ol></li></ul>",
   "cho": "import json\nimport sqlite3\n\ndef open_db() -> sqlite3.Connection:\n    db = sqlite3.connect(\":memory:\")\n    db.row_factory = sqlite3.Row\n    db.execute(\"CREATE TABLE refunds (code TEXT, amount INT)\")\n    db.execute(\n        \"CREATE TABLE questions (\"\n        \"run TEXT, call_id TEXT, asked REAL, facts TEXT, answer TEXT,\"\n        \"PRIMARY KEY (run, call_id))\"\n    )\n    db.execute(\n        \"CREATE TABLE done (\"\n        \"run TEXT, call_id TEXT, result TEXT,\"\n        \"PRIMARY KEY (run, call_id))\"\n    )\n    db.commit()\n    return db\n",
   "viet": "def decide(\n    db: sqlite3.Connection,\n    run: str,\n    call_id: str,\n    asked: float,\n    facts: dict,\n    yes: bool,\n) -> bool:\n    # write your solution here\n    pass\n\ndef execute_approved(\n    db: sqlite3.Connection,\n    run: str,\n    call_id: str,\n    now: float,\n    hours: float,\n    current_facts: dict,\n    action,\n) -> tuple[str, str]:\n    # write your solution here\n    pass\n",
   "chay": "db = open_db()\n\ndef refund_count() -> int:\n    return db.execute(\"SELECT count(*) FROM refunds\").fetchone()[0]\n\ndef make_refund(code: str, amount: int, fail: bool = False):\n    def action(conn: sqlite3.Connection) -> str:\n        conn.execute(\"INSERT INTO refunds VALUES (?, ?)\", [code, amount])\n        if fail:\n            raise RuntimeError(\"power cut\")\n        return f\"refunded {code}:{amount}\"\n    return action\n\n# 1. Suspend, poll, stale card click, reordered keys, double click, crash rollback, retry, replay\nf1 = {\"status\": \"waiting\", \"fee\": 18000}\nf1_alt = {\"fee\": 18000, \"status\": \"waiting\"}\nprint(\"1a ask:\", execute_approved(db, \"r1\", \"c1\", 22.0, 12.0, f1, make_refund(\"SM-1006\", 9000)))\nprint(\"1b still:\", execute_approved(db, \"r1\", \"c1\", 25.0, 12.0, f1, make_refund(\"SM-1006\", 9000)))\nprint(\"1c wrong-card:\", decide(db, \"r1\", \"c1\", 22.0, {\"status\": \"delivered\", \"fee\": 18000}, True))\nprint(\"1d click1:\", decide(db, \"r1\", \"c1\", 22.0, f1_alt, True))\nprint(\"1e click2:\", decide(db, \"r1\", \"c1\", 22.0, f1, True))\ntry:\n    execute_approved(db, \"r1\", \"c1\", 30.0, 12.0, f1_alt, make_refund(\"SM-1006\", 9000, fail=True))\nexcept RuntimeError as e:\n    print(\"1f crash:\", e, \"refunds:\", refund_count())\nprint(\"1g retry:\", execute_approved(db, \"r1\", \"c1\", 30.0, 12.0, f1, make_refund(\"SM-1006\", 9000)), \"refunds:\", refund_count())\nprint(\"1h replay:\", execute_approved(db, \"r1\", \"c1\", 99.0, 12.0, {\"status\": \"delivered\"}, make_refund(\"SM-1006\", 9000)), \"refunds:\", refund_count())\n\n# 2. Both facts changed AND expired -> facts wins; old card click rejected\nf2 = {\"status\": \"waiting\", \"fee\": 12000}\nf2_new = {\"status\": \"delivered\", \"fee\": 12000}\nexecute_approved(db, \"r2\", \"c1\", 22.0, 12.0, f2, make_refund(\"SM-1060\", 6000))\ndecide(db, \"r2\", \"c1\", 22.0, f2, True)\nprint(\"2a stale-both:\", execute_approved(db, \"r2\", \"c1\", 40.0, 12.0, f2_new, make_refund(\"SM-1060\", 6000)))\nprint(\"2b old-click:\", decide(db, \"r2\", \"c1\", 22.0, f2, True))\n\n# 3. Clock moved backward (negative age) -> re-asked, new card can be decided\nf3 = {\"status\": \"waiting\", \"fee\": 10000}\nexecute_approved(db, \"r3\", \"c1\", 22.0, 12.0, f3, make_refund(\"SM-1070\", 5000))\ndecide(db, \"r3\", \"c1\", 22.0, f3, True)\nprint(\"3a clock-back:\", execute_approved(db, \"r3\", \"c1\", 5.0, 12.0, f3, make_refund(\"SM-1070\", 5000)))\nprint(\"3b new-click:\", decide(db, \"r3\", \"c1\", 5.0, f3, True))\n\n# 4. Exact boundary age == hours passes; > hours expires\nf4 = {\"status\": \"waiting\", \"fee\": 8000}\nexecute_approved(db, \"r4\", \"c1\", 22.0, 12.0, f4, make_refund(\"SM-1080\", 4000))\ndecide(db, \"r4\", \"c1\", 22.0, f4, True)\nprint(\"4a exact:\", execute_approved(db, \"r4\", \"c1\", 34.0, 12.0, f4, make_refund(\"SM-1080\", 4000)), \"refunds:\", refund_count())\nexecute_approved(db, \"r4\", \"c2\", 22.0, 12.0, f4, make_refund(\"SM-1081\", 4000))\ndecide(db, \"r4\", \"c2\", 22.0, f4, True)\nprint(\"4b over:\", execute_approved(db, \"r4\", \"c2\", 34.5, 12.0, f4, make_refund(\"SM-1081\", 4000)), \"refunds:\", refund_count())\n\n# 5. Manager says no -> stays refused even if facts change and time expires\nf5 = {\"status\": \"waiting\", \"fee\": 20000}\nexecute_approved(db, \"r5\", \"c1\", 22.0, 12.0, f5, make_refund(\"SM-1090\", 10000))\ndecide(db, \"r5\", \"c1\", 22.0, f5, False)\nprint(\"5a refused:\", execute_approved(db, \"r5\", \"c1\", 99.0, 12.0, {\"status\": \"lost\"}, make_refund(\"SM-1090\", 10000)), \"refunds:\", refund_count())\n",
   "giai": "def decide(\n    db: sqlite3.Connection,\n    run: str,\n    call_id: str,\n    asked: float,\n    facts: dict,\n    yes: bool,\n) -> bool:\n    facts_json = json.dumps(facts, sort_keys=True, ensure_ascii=False)\n    cur = db.execute(\n        \"UPDATE questions SET answer = ? \"\n        \"WHERE run = ? AND call_id = ? AND asked = ? AND facts = ? AND answer IS NULL\",\n        [\"yes\" if yes else \"no\", run, call_id, asked, facts_json],\n    )\n    db.commit()\n    return cur.rowcount == 1\n\ndef execute_approved(\n    db: sqlite3.Connection,\n    run: str,\n    call_id: str,\n    now: float,\n    hours: float,\n    current_facts: dict,\n    action,\n) -> tuple[str, str]:\n    finished = db.execute(\n        \"SELECT result FROM done WHERE run = ? AND call_id = ?\",\n        [run, call_id],\n    ).fetchone()\n    if finished is not None:\n        return (\"done\", finished[\"result\"])\n\n    facts_json = json.dumps(current_facts, sort_keys=True, ensure_ascii=False)\n    row = db.execute(\n        \"SELECT asked, facts, answer FROM questions WHERE run = ? AND call_id = ?\",\n        [run, call_id],\n    ).fetchone()\n\n    if row is None:\n        db.execute(\n            \"INSERT INTO questions VALUES (?, ?, ?, ?, NULL)\",\n            [run, call_id, now, facts_json],\n        )\n        db.commit()\n        return (\"waiting\", \"asked\")\n\n    if row[\"answer\"] == \"no\":\n        return (\"refused\", \"manager said no\")\n\n    if row[\"answer\"] is None:\n        return (\"waiting\", \"still open\")\n\n    if row[\"facts\"] != facts_json:\n        db.execute(\n            \"INSERT OR REPLACE INTO questions VALUES (?, ?, ?, ?, NULL)\",\n            [run, call_id, now, facts_json],\n        )\n        db.commit()\n        return (\"waiting\", \"re-asked: facts\")\n\n    age = now - row[\"asked\"]\n    if age < 0 or age > hours:\n        db.execute(\n            \"INSERT OR REPLACE INTO questions VALUES (?, ?, ?, ?, NULL)\",\n            [run, call_id, now, facts_json],\n        )\n        db.commit()\n        return (\"waiting\", \"re-asked: expired\")\n\n    try:\n        result = action(db)\n        db.execute(\"INSERT INTO done VALUES (?, ?, ?)\", [run, call_id, result])\n        db.commit()\n    except BaseException:\n        db.rollback()\n        raise\n    return (\"done\", result)\n",
   "rubric": [
    [
     "decide",
     "decide() atomically updates only an open question matching exact run, call_id, asked, and canonical JSON facts",
     "decide() chỉ cập nhật câu hỏi đang mở khớp đúng run, call_id, asked và chuỗi JSON facts chuẩn hoá",
     1
    ],
    [
     "freshness",
     "Checks refusal persistence, canonical fact equality (prioritized over expiry), and non-negative time window [0, hours]",
     "Kiểm tra giữ nguyên từ chối, so khớp dữ kiện chuẩn hoá (ưu tiên trước quá hạn) và khung thời gian không âm [0, hours]",
     2
    ],
    [
     "atomic",
     "Enforces idempotent replay from done and commits action + done together with rollback on exception",
     "Đảm bảo chạy lại vô hại qua bảng done và commit gộp action cùng done, rollback đầy đủ khi gặp lỗi",
     1
    ]
   ],
   "sai": [
    [
     "missing negative age check for clock skew",
     "if age < 0 or age > hours:",
     "if age > hours:"
    ],
    [
     "forgets rollback when action raises",
     "except BaseException:\n        db.rollback()\n        raise",
     "except BaseException:\n        raise"
    ],
    [
     "missing answer IS NULL in decide allows double click",
     "WHERE run = ? AND call_id = ? AND asked = ? AND facts = ? AND answer IS NULL",
     "WHERE run = ? AND call_id = ? AND asked = ? AND facts = ?"
    ],
    [
     "omits sort_keys=True in canonical JSON",
     "facts_json = json.dumps(facts, sort_keys=True, ensure_ascii=False)",
     "facts_json = json.dumps(facts, ensure_ascii=False)"
    ],
    [
     "checks expired before facts mismatch",
     "    if row[\"facts\"] != facts_json:\n        db.execute(\n            \"INSERT OR REPLACE INTO questions VALUES (?, ?, ?, ?, NULL)\",\n            [run, call_id, now, facts_json],\n        )\n        db.commit()\n        return (\"waiting\", \"re-asked: facts\")\n\n    age = now - row[\"asked\"]\n    if age < 0 or age > hours:\n        db.execute(\n            \"INSERT OR REPLACE INTO questions VALUES (?, ?, ?, ?, NULL)\",\n            [run, call_id, now, facts_json],\n        )\n        db.commit()\n        return (\"waiting\", \"re-asked: expired\")",
     "    age = now - row[\"asked\"]\n    if age < 0 or age > hours:\n        db.execute(\n            \"INSERT OR REPLACE INTO questions VALUES (?, ?, ?, ?, NULL)\",\n            [run, call_id, now, facts_json],\n        )\n        db.commit()\n        return (\"waiting\", \"re-asked: expired\")\n\n    if row[\"facts\"] != facts_json:\n        db.execute(\n            \"INSERT OR REPLACE INTO questions VALUES (?, ?, ?, ?, NULL)\",\n            [run, call_id, now, facts_json],\n        )\n        db.commit()\n        return (\"waiting\", \"re-asked: facts\")"
    ],
    [
     "skips done table idempotency check",
     "    if finished is not None:\n        return (\"done\", finished[\"result\"])",
     "    if False:\n        return (\"done\", \"\")"
    ]
   ],
   "dung": [
    [
     "use sqlite context manager for atomic commit and rollback",
     "    try:\n        result = action(db)\n        db.execute(\"INSERT INTO done VALUES (?, ?, ?)\", [run, call_id, result])\n        db.commit()\n    except BaseException:\n        db.rollback()\n        raise",
     "    with db:\n        result = action(db)\n        db.execute(\"INSERT INTO done VALUES (?, ?, ?)\", [run, call_id, result])"
    ],
    [
     "use explicit UPDATE instead of INSERT OR REPLACE when re-asking",
     "        db.execute(\n            \"INSERT OR REPLACE INTO questions VALUES (?, ?, ?, ?, NULL)\",\n            [run, call_id, now, facts_json],\n        )",
     "        db.execute(\n            \"UPDATE questions SET asked = ?, facts = ?, answer = NULL WHERE run = ? AND call_id = ?\",\n            [now, facts_json, run, call_id],\n        )"
    ]
   ],
   "ket_qua": "1a ask: ('waiting', 'asked')\n1b still: ('waiting', 'still open')\n1c wrong-card: False\n1d click1: True\n1e click2: False\n1f crash: power cut refunds: 0\n1g retry: ('done', 'refunded SM-1006:9000') refunds: 1\n1h replay: ('done', 'refunded SM-1006:9000') refunds: 1\n2a stale-both: ('waiting', 're-asked: facts')\n2b old-click: False\n3a clock-back: ('waiting', 're-asked: expired')\n3b new-click: True\n4a exact: ('done', 'refunded SM-1080:4000') refunds: 2\n4b over: ('waiting', 're-asked: expired') refunds: 2\n5a refused: ('refused', 'manager said no') refunds: 2"
  }
 ]
});
