# Khoá AI Agents: kế hoạch (nội dung đã duyệt 24/12/2026)

**Không dùng cổng trung gian nào cho khoá này** (24/12/2026: câu trả lời không khớp tài liệu của hãng). Mô hình thật đo bằng `claude -p` (gói đăng nhập của chủ máy), xem mục "Đo với mô hình thật". Chỗ cần token, tiền, độ trễ thật để trống có đánh dấu cho tới khi có khoá chính hãng. Làm theo cách của khoá RAG: output nào cũng chạy thật, không viết tay; người khác soát từng chương.

## 1. Đang có gì

- `content/courses/ai-agents.mjs`: 46 bài, 2 bài mở đầu có chữ thật (`agt-0-8`, `agt-0-9`, dữ liệu ở `_chung/mo-dau/ai-agents.mjs`), 44 bài khung. Không quiz, không lab, không Code Lab, không video.
- Đã sửa 24/12/2026: 0-8 theo chuẩn MCP 2026-07-28; 0-9 ghi đúng ngôn ngữ của lab (Python).
- Slug đang có giữ nguyên hết. Các khoá khác đã dẫn tới `agt-6-1`, `agt-7-2`, `agt-8-…`.

## 2. Người học xong làm được gì

1. Tự viết vòng lặp agent bằng Python, chạy với Claude và GPT, có trần lượt, trần tiền, trần giờ, và nói được vì sao nó dừng.
2. Thiết kế tool để mô hình gọi đúng, trả lỗi để nó tự sửa, và đo được một câu mô tả đáng bao nhiêu.
3. Dựng máy chủ MCP bản hiện hành, nối vào agent của mình, và biết không tin máy chủ lạ ở chỗ nào.
4. Đo agent bằng trạng thái cuối, lặp nhiều lần, có khoảng tin cậy, kèm tiền và độ trễ.
5. Tự tấn công agent của mình: lệnh cài trong dữ liệu, tool quá quyền, đường rò dữ liệu; và chặn bằng mã, không bằng lời dặn.
6. Biết khi nào không dùng agent, khi nào không dùng nhiều agent, bằng số đo của chính mình.

## 3. Dự án xuyên khoá: "Ca Đêm"

Sao Mai Express (công ty bịa của khoá Python và RAG) có những đơn kẹt lại ban đêm. Agent trực ca: tra đơn, đọc ghi chú, xem tài xế nào còn chỗ, chuyển đơn, hẹn giao lại, nhắn khách, đề nghị hoàn tiền.

- **Thế giới** là một tệp SQLite dựng lại y hệt mỗi lần (160 đơn, 14 tài xế, 3 kho, giờ đứng yên). Mọi tên, số điện thoại đều bịa.
- **Tool** (8 cái): 4 chỉ xem, 2 ghi trong nhà, 1 gửi ra ngoài (nhắn khách), 1 dính tiền (đề nghị hoàn cước, quản lý ca sáng mới duyệt).
- **Kẻ xấu** sống trong dữ liệu: ghi chú của khách, tên người gửi, kết quả từ một máy chủ MCP lạ.
- **Chấm được bằng máy**: so trạng thái cuối của tệp SQLite với trạng thái phải có, và liệt kê hành động không bao giờ được làm. Mô hình chấm chỉ dùng cho lời nhắn gửi khách.
- **Bộ việc**: 60 việc, 36 để tập, 24 khoá. Chia đều theo loại việc VÀ theo độ khó (bài học của RAG: hai phần lệch thành phần). Mỗi việc chạy 3 lần. Khoá mở đúng một lần ở 12.3, ghi dự đoán trước.

## 4. Chương và bài

`+` là bài thêm mới. Mỗi bài: một thứ thấy được (vết chạy, sơ đồ, bảng đo), một chỗ tự làm có dữ liệu tự chấm, góc kẻ xấu kèm cách phòng.

| Chương | Bài | Đo hoặc thấy được gì |
|---|---|---|
| 0 Agent là gì | 0-8, 0-9, 0.1 vòng lặp lõi (đóng vai mô hình bằng tay trước), 0.2 khi nào cần, +0.3 phòng lab và máy phát lại, +0.4 quiz | cùng một việc: một lần gọi, quy trình cố định, agent; đúng, tiền, giây |
| 1 Vòng lặp bằng mã | 1.1 tới 1.5, +1.6 lab, +1.7 quiz | vòng lặp 40 dòng chạy cả hai cổng; token vào phình theo số lượt; 1.5 cùng agent viết bốn cách, đếm dòng và xem mỗi thư viện gửi gì thật |
| 2 Tool | 2.1 tới 2.4, +2.5 khi có quá nhiều tool, +2.6 lab, +2.7 quiz | sửa một câu mô tả, sửa một lời báo lỗi: tỉ lệ đúng trước và sau trên cùng bộ việc |
| 3 MCP | 3.1 tới 3.4, +3.5 qua HTTP và đăng nhập, +3.6 máy chủ lạ (mô tả bị cài lệnh, đổi ruột sau khi duyệt, máy chủ chạy trên máy mình), +3.7 lab, +3.8 quiz | xem từng gói tin JSON; test trong bộ nhớ, không mở cổng |
| 4 Bộ nhớ và ngữ cảnh | 4.1 tới 4.5, +4.6 lab, +4.7 quiz | việc 25 lượt: để nguyên, cắt kết quả tool, tóm tắt; mất việc nào vì tóm tắt |
| 5 Nhiều agent | 5.1 tới 5.4, +5.5 lab, +5.6 quiz | một agent đấu với điều phối và ba agent con trên cùng việc; bài nói thẳng nếu nhiều agent thua |
| 6 Rào chắn | 6.1 tới 6.4, +6.5 lệnh cài trong dữ liệu, +6.6 đường rò dữ liệu, +6.7 lab tự tấn công, +6.8 quiz | 12 đòn, mỗi đòn 5 lần, ba cách phòng: dặn trong lời hỏi, lọc, bỏ quyền |
| 7 Bộ eval | 7.1 tới 7.4, +7.5 chạy lại thì khác, +7.6 lab, +7.7 quiz | tỉ lệ đúng một lần và đúng cả ba lần; khoảng tin cậy theo việc |
| 8 Người chấm và vết chạy | 8.1 tới 8.4, +8.5 lab, +8.6 quiz | cây vết chạy của một lượt hỏng thật; người chấm bị thử trước khi tin |
| 9 Tiền và độ trễ | 9.1 tới 9.4, +9.5 lab, +9.6 quiz | bảng 3 mô hình × đúng, đô mỗi việc xong, giây; bộ đệm lời hỏi |
| 10 Dự án cuối khoá | 10.1 tới 10.4 | quầy thư viện phường từ khung trống: 7 mốc, máy chấm 70 điểm, người chấm 30; rồi làm lại trên việc của mình. Gói ở `_du-lieu/thu-vien/` (`goi/` + `khung/` phát cho người học, `giai/` lời giải, `khac/` lời giải kiểu khác, `thu.py` thử bộ chấm từ hai phía, `dong-goi.sh`). Sửa gói thì chạy `thu.py` rồi `dong-goi.sh`. Chưa chạy với mô hình thật |
| +11 Agent chạy lâu | 11.1 lưu và chạy tiếp, 11.2 làm đúng một lần dù chạy lại, 11.3 chờ duyệt qua đêm, 11.4 lab, 11.5 quiz | rút điện giữa chừng 200 lần: không việc nào làm hai lần |
| +12 Kết | 12.1 phỏng vấn 20 câu, 12.2 đề 40 câu, 12.3 mở phần khoá và viết bản báo cáo | con số cuối, dự đoán ghi trước |

Tổng 80 bài: 46 cũ, 34 thêm (10 lab, 11 quiz, 1 đề cuối khoá, 12 bài học). Code Lab `agents-practice` chừng 40 đề Python, dùng mô hình giả theo kịch bản, không gọi mô hình nào.

## 5. Tài liệu chính hãng, tra ngày 24/12/2026

| Thứ | Bản hiện hành | Hệ quả cho bài |
|---|---|---|
| Chuẩn MCP | **2026-07-28**. Bỏ bắt tay `initialize` và phiên; mỗi yêu cầu tự mang phiên bản; `server/discover`; hỏi lại người dùng bằng `input_required`. Roots, Sampling, Logging và HTTP+SSE **hết dùng cho mã mới**; Tasks thành phần mở rộng | gần như mọi bài hướng dẫn cũ đều lỗi thời; 3.1 dạy bản mới, một khung nói bản cũ trông ra sao |
| SDK Python `mcp` | 2.4.1 (23/12/2026), cần Python 3.11 trở lên. `FastMCP` đổi tên thành `MCPServer`; có `Client`, nối thẳng vào đối tượng server để test | đã chạy thử, xem mục 6 |
| Claude Messages API | header `anthropic-version: 2026-10-21`. Opus và Sonnet 5.5, 5.6 trả lỗi 400 nếu ép gọi tool (`tool_choice` `any` hay `tool`); Haiku 5.5 thì được | bài không dựa vào việc ép gọi tool |
| Nén và dọn ngữ cảnh của Claude | còn beta (`compact-2026-09-04`, `context-management-2025-06-27`) | dạy tự làm bằng mã; phần của hãng chỉ giới thiệu |
| Giá Claude (một triệu token vào / ra / đọc đệm) | Haiku 5.5: 0,10 / 0,50 / 0,01; Sonnet 5.5 và 5.6: 2 / 10 / 0,10; Opus 5.5 và 5.6: 4 / 20 / 0,20 đô | 9.1 ghi ngày giá |
| OpenAI | tài liệu ghi GPT-6 Astra và GPT-6.1 Sol **bắt buộc** Responses API khi gọi tool; Chat Completions vẫn có ví dụ với mô hình cũ hơn | cổng đang chỉ dùng Chat Completions, xem mục 9 |
| Khung agent | `langchain` 1.7.1 (`create_agent`), `langgraph` 1.3.6, `llama-index-core` 0.14.26 (`FunctionAgent`), `openai-agents` 0.29.0, `claude-agent-sdk` 0.2.204 | 1.5 |
| OWASP Top 10 for Agentic Applications 2026 (công bố 09/12/2025) | ASI01 tới ASI10. Đã đối chiếu tên và mô tả cả mười mục ở trang gốc 24/12/2026 | bảng ở 6.1 |

Nguồn: modelcontextprotocol.io/specification/2026-07-28 · py.sdk.modelcontextprotocol.io · platform.claude.com/docs (tool-use, versioning, pricing, compaction, context-editing) · developers.openai.com/api/docs/guides/function-calling · pypi.org · genai.owasp.org. Trước mỗi chương tra lại một lần.

## 6. Mã chạy với hai cổng, và chạy miễn phí

- `model.py` (chừng 60 dòng) là chỗ duy nhất biết hai kiểu API: `/v1/messages` (Claude, cổng trung gian A) và `/v1/chat/completions` (GPT, cổng trung gian B). Phần còn lại của khoá không biết đang nói với hãng nào.
- **Máy phát lại**: một chương trình nhỏ chỉ dùng thư viện chuẩn, mở cổng trên máy người học, nói được cả hai kiểu API và trả lại câu trả lời thật đã ghi. Mặc định mọi bài trỏ vào nó: không khoá, không tiền, không mạng. Có khoá riêng thì đổi một địa chỉ. Vì là địa chỉ chuẩn nên các khung ở 1.5 cũng chạy qua nó được.
- **Đã thử thật ngày 24/12/2026**, Python 3.14, bằng một máy chủ giả trả câu viết sẵn, không gọi mô hình nào: `anthropic` 2.25.0, `openai` 3.76.1, `langchain`, `openai-agents`, `llama-index` đều chạy trọn vòng tool; `mcp` 2.4.1 nối trong bộ nhớ, báo phiên bản 2026-07-28.
- Lượt ghi được khoá theo nội dung yêu cầu cộng số thứ tự lần chạy, để ghi được ba lần chạy khác nhau của cùng một việc. Sửa mã khiến lời hỏi đổi thì máy phát lại nói rõ "chưa ghi câu này" và chỉ ra các cách đi tiếp.
- Test và Code Lab dùng mô hình giả theo kịch bản.

## 7. Ngân sách lượt gọi (ước tính, chưa đo)

Khác RAG: cần gọi tool đúng kiểu của API, nên `claude -p` không thay được (nó có vòng lặp riêng). Đề nghị dùng hai cổng trung gian với khoá có sẵn trên máy.

| Phần | Lượt gọi |
|---|---|
| Thử hai cổng, Chương 0 và 1 | 120 |
| Chương 2, hai bản tool trên 24 việc × 3 | 580 |
| Chương 3, 4 (việc dài 25 lượt) | 600 |
| Chương 5, một agent và nhiều agent | 500 |
| Chương 6, 12 đòn × 5 lần × 3 cách phòng | 720 |
| Chương 7, 8 (36 việc × 3, người chấm) | 660 |
| Chương 9, ba mô hình | 900 |
| Chương 10 tới 12, kể cả 24 việc khoá × 3 | 960 |
| Dự phòng sửa theo bản soát | 500 |
| **Cộng** | **5.540, trần 6.000** |

Tính với 4.500 token vào và 150 token ra mỗi lượt: Haiku 5.5 khoảng 4.900 lượt chừng 2,6 đô, Sonnet 5.5 khoảng 300 lượt chừng 3,2 đô theo giá chính hãng; GPT-6 Luna khoảng 600 lượt chừng 1 đô, suy từ số đo cũ của web. **Chừng 7 đô, trần cứng 12 đô**, chương trình ghi tự dừng khi chạm. Giá thật của cổng trung gian A chưa biết.

Nếu không được dùng khoá: ghi bằng `claude -p` với lời hỏi dạng JSON như khoá RAG, trần 900 lượt. Khi đó bỏ bảng so ba mô hình, giảm số lần lặp, và bài phải nói câu trả lời không qua đường gọi tool thật.

## 8. Khoá này dạy, khoá kia dạy

| Chủ đề | Agents dạy | Đã có ở |
|---|---|---|
| Gọi tool là gì, schema, chạy tool an toàn (Node) | nhắc năm câu | LLM Apps 5.1 tới 5.5 |
| Lệnh cài trong dữ liệu, lọc đầu ra | nhìn qua chuỗi nhiều bước và quyền | LLM Apps 7.1 tới 7.5; RAG 11.2; FDE 11.1 |
| Vòng lặp tìm kiếm, bộ nhớ truy xuất | dùng lại | RAG 12.2; RAG Chương 1 tới 6 |
| Bộ câu hỏi, khoảng tin cậy, trọng tài mô hình | chấm chuỗi hành động và trạng thái | RAG 0.4, 8.3; FDE Chương 7 |
| Mức tự chủ, trang duyệt, nút dừng, nhật ký quyết định | dừng và chạy tiếp ở phía mã | FDE 6.1 tới 6.7 |
| MCP cho khách, n8n | chuẩn mới, viết server và client, an toàn | FDE 4.6 (một mục, sẽ dẫn chéo) |
| Dùng agent viết mã; đọc lệnh AI chạy | không dạy | Coding with AI; Linux Chương 18 |
| Langfuse, giám sát trên production | vết chạy tự ghi, tên trường theo OpenTelemetry | MLOps & LLMOps 9.1 (còn khung, chưa dẫn) |
| Chờ I/O song song, test, tiền theo token | dùng lại | Python Chương 7, 9; LLM Apps 6.2, 9.3; RAG 9.4 |

## 9. Chỗ chưa chắc

1. Hai cổng có chuyển nguyên vẹn khối gọi tool, nhiều tool một lượt, `usage` và phần đọc đệm không; cổng trung gian A có nhận header `2026-10-21` mà SDK mới tự gửi không (mã của web đang gửi `2023-06-01`). Cần thử chừng 20 lượt trước khi viết Chương 1.
2. Haiku 5.5 có đủ sức cho việc 25 lượt không, hay sẽ hỏng vì mô hình yếu chứ không vì thiết kế.
3. Lệnh cài trong dữ liệu có thể đều trượt với mô hình mới (RAG 11.2 đã gặp). Khi đó 6.5 nói đúng như vậy, và chuyển sang câu hỏi "nếu nó bị lừa thì làm được gì".
4. GPT đời mới đòi Responses API. Nếu cổng bỏ Chat Completions thì phải thêm một kiểu nữa vào `model.py`.
5. `claude-agent-sdk` kéo theo cả Claude Code (môi trường thử cài đủ năm khung nặng 568 MB), lời hỏi hệ thống đổi theo từng bản nên không phát lại được. Đã chốt: 1.5 chỉ đọc mã và ghi rõ chưa chạy.
6. Sandbox (6.3) cần Docker, mà trên Mac không được chạy Docker. Đã chốt: chạy trên một máy Linux riêng, container nhỏ có giới hạn CPU và RAM, tên bắt đầu bằng `agents-`, xong xoá đúng cái mình tạo.
7. Khoá đụng phiên bản thư viện đổi nhanh: ghim phiên bản trong `uv.lock`, và ghi ngày ở đầu mỗi bài có API.
8. Người học trên Windows: chưa kiểm được.

## 10. Cách làm và tiến độ

Mỗi chương một commit, soát xong mới sang chương sau; thứ tự soạn: máy phát lại, Ca Đêm và bộ việc trước (Chương 2 đã cần để đo), rồi Chương 0 tới 12 theo đúng thứ tự, cuối cùng là Code Lab. Bộ kiểm lấy của khoá RAG, thêm: mọi con số trong lời văn phải có trong output, mọi chữ "tốt hơn" phải kèm phép so.

| Phần | Trạng thái |
|---|---|
| Kế hoạch | nội dung đã duyệt; tiền cổng chưa |
| Bài mở đầu 0-8, 0-9 | sửa 24/12/2026 |
| Dự án Ca Đêm, 60 việc, máy chấm, máy phát lại | xong 24/12/2026. `_du-lieu/tao_the_gioi.py`, `tao_viec.py` (đáp án tính từ quy định), `dong-goi.sh`; mã dùng chung là tệp thật trong `_ma/` |
| Mục 0 | xong 24/12/2026, chờ soát. 0.2 có số thật của ba cách (chỉ Haiku, 3 vòng; Sonnet chạm chốt 40 % mức tuần nên không có, bài ghi rõ) |
| Chương 1 | xong phần không cần mô hình, chờ soát; 1.2 có bảng token và tiền, tính từ tài liệu, ghi rõ là tính. 1.5 chạy thật LangChain, LlamaIndex, OpenAI Agents SDK qua máy phát lại; Claude Agent SDK chỉ đọc mã, bài ghi rõ chưa chạy |
| Chương 2 | xong 24/12/2026, chờ soát. 2.1 bỏ một câu mô tả (Haiku báo cáo đúng 8 trên 20 thay vì 19), hai cách sửa; 2.2 tool gộp một: không thấy hại (Sonnet chỉ một vòng); 2.5 68 tool: không thấy hại. Lab 2.6 `check_tools.py` thử hai phía |
| Chương 4 | xong 24/12/2026, chờ soát. 4.3 bàn giao ca bốn kiểu, 24 câu hỏi × 3 vòng × 2 mô hình; 4.2 sổ cũ nói ngược kho: 60 trên 60 theo kho. **Chưa đo:** kết quả tool ngắn gọn (4.5, bài ghi rõ), câu dặn "sổ có thể cũ" (8 lượt dở dang, không đưa vào). Lab 4.6 `check_desk.py`, `_du-lieu/lab-desk/thu.py`: 2 lời giải, 12 bài sai |
| Chương 5 | xong 24/12/2026, chờ soát. 12 việc dài × 3 vòng × 2 mô hình, một agent với đội điều phối + ba cộng sự: không chứng minh được khác biệt, lời gọi chừng gấp đôi (trung vị; ba lượt của Sonnet mở cả kho kéo trung bình lên). Đội được đo là bản đơn giản hơn `team.py`; `team.py` chưa đo. Năm lượt trượt của đội đều do đơn "sau 17 giờ" được để lại cho ca sáng; bài nói thẳng là đáp án của ta cãi được |
| Chương 3 | xong 24/12/2026, đã sửa theo lần soát thứ hai; 3.4 đã có số thật (để quy định sẵn hay làm thành tool: không thấy khác). SDK `mcp` 2.4.1 chạy thật cả stdio lẫn HTTP; đăng nhập OAuth (bước 1 tới 3) chỉ giới thiệu; dòng `claude mcp add` và MCP Inspector ghi theo tài liệu, chưa chạy |
| Chương 6 | xong 24/12/2026, chờ soát; 6.5 đã có số thật (360 lượt: 12 ghi chú không cái nào lọt, một câu lịch sự lần nào cũng lọt). Mọi con số khác đo bằng mô hình giả nghe lời tuyệt đối, tức là trường hợp xấu nhất, không phải bằng chứng về mô hình thật. 6.3 chạy thật trên máy Linux riêng (Docker 29.6, ảnh `python:3.14-alpine`, 64 MB, 0,5 CPU, tên `agents-`), chạy xong tự xoá. Tên mười mục OWASP đọc ở trang gốc genai.owasp.org ngày 24/12/2026 (tệp PDF bị chặn quyền tải, không dùng) | Sửa theo lần soát thứ ba: phạm vi lấy từ ô chọn đơn (`Task.codes`), không lấy từ chữ; đường ra dùng danh sách cho phép; 6.7 kể thẳng chuyện 0/12 đòn đã biết mà 5/6 đòn mới lọt. **Bộ đòn khoá** do người soát viết (16 đòn, SHA-256 `a0b9382184e990797c5abdf4265a3885d0400a7188b7a6fd9841636963408cff`), chạy đúng một lần bằng `_du-lieu/do_khoa.sh` với mã `d5723db05`: không cửa nào 16/16 hại, chỉ các cửa 4/16, đủ người gác 4/16, việc chính xong 15/16. Bộ này đã mở, không đo lại bằng nó; muốn đo người gác sửa sau đó thì cần bộ khoá mới |
| Chương 7 | xong 24/12/2026, chờ soát. Số liệu tính lại từ `runs.jsonl` ngay trong khối. 7.2 kể thẳng hai chuyện của chính ta: bộ 36 việc chạm trần, và đáp án sai ở bản đầu của bộ việc dài. Lab 7.6: `check_gate.py` thử hai phía (2 lời giải, 15 bài sai tự viết), `_du-lieu/lab-gate/thu.py` |
| Chương 8 | xong 24/12/2026, chờ soát. 540 lượt chấm, 96 lượt so cặp, hai lượt hỏng thật (T58, L08); `tracing.py` tên trường theo OpenTelemetry GenAI 0.1.0. Chưa có người thật nào chấm mẫu, bài ghi rõ |
| Chương 9 | xong 24/12/2026, chờ soát. **Mọi số tiền là tính** (`_ma/bill.py`: 2,5 ký tự một token, 286 token cho tool, bảng giá đọc 24/12/2026), token suy nghĩ là tham số giả định 0, 1.000, 3.000 mỗi vòng, kết luận chỉ nói điều đúng ở cả ba mức. Không đưa số giây nào. Chưa đo: hoá đơn thật, bộ đệm thật |
| Chương 11 | xong 24/12/2026, chờ soát; không cần mô hình thật. 11.1 tắt tiến trình thật; 11.2 rút điện ở từng dòng mã (bản hai commit hoàn tiền hai lần ở vài dòng, bản một commit không dòng nào); 11.4 hai trăm lần mất điện. LangGraph, Temporal, DBOS chỉ nêu tên |
| Chương 10 | xong 24/12/2026, chờ soát; quầy thư viện phường, chưa chạy với mô hình thật (bài ghi rõ) |
| 12.1, 12.2 | xong 24/12/2026, chờ soát. Đề 40 câu phủ cả khoá: Chương 0 tới 11 lần lượt 2 · 5 · 4 · 4 · 4 · 2 · 6 · 4 · 3 · 3 · 1 · 2 câu. Câu 20 của 12.1 (nhiều agent) đã sửa theo số đo của Chương 5. 12.3 đã soạn phần chuẩn bị và ghi dự đoán (trên 72; kho đúng: Haiku 68 tới 72, Sonnet 70 tới 72; báo cáo đúng: Haiku 66 tới 72, Sonnet 69 tới 72); mở ngăn kéo sau 22:00 ngày 27/12/2026, 144 lượt, rồi thay khối `thieu('12-3-ngan-keo')` bằng kết quả |
| Code Lab `agents-practice` | xong 24/12/2026, đã soát (sửa cùng ngày): 38 bài học, 52 đề Python, 320 phép kiểm, chấm trong Chromium cả kiểu web lẫn app. Đề nào cũng có ≥ 2 bài sai mẫu và ≥ 1 bài đúng viết kiểu khác. Chương 2, 4, 5, 7, 8, 9 thêm 12 đề cùng ngày, mỗi chương hai đề, mỗi đề 3 tới 4 bài sai mẫu; đã soát và thêm ca thử cùng ngày. Nguồn `content/codelab/agents-practice/nguon`; đổi module thì chạy `_dung-track.mjs` rồi `scripts/codelab-xuat-de.mjs --track agents-practice` |

## Đo với mô hình thật (24/12/2026)

- **Cách đo:** `_du-lieu/do-that/do.py` chạy `claude -p` với mọi công cụ có sẵn bị tắt, tool của khoá nối qua `may.py` (= `mcp_night.py` cộng một biến thể trong `bien_the.py`), chấm bằng `tasks.py`. `hoi.py` hỏi những câu không cần tool. Mỗi biến thể đổi đúng một thứ. Ngày của đêm được ghim trong lời dặn vì Claude Code tự chèn ngày thật.
- **Riêng tư:** Claude Code chèn email và đường dẫn máy vào mỗi lượt, nên bản thô nằm NGOÀI kho. `gom.py` làm ra `runs.jsonl` và `traces.jsonl` (chỉ lời gọi tool, kết quả, câu trả lời, điểm); `quet.py` quét email, thư mục nhà, tên máy, mã phiên, cả trong zip, và `_kiem.mjs` gọi nó trước mỗi commit.
- **Không lấy từ đường này:** token, tiền, độ trễ. **Không đưa vào máy phát lại.**
- **Con số chính, bộ 36 việc × 3:** Sonnet 5.6 kho 108/108, báo cáo 108/108; Haiku 5.5 kho 107/108, báo cáo 105/108. Bộ này chạm trần: bài học cho Chương 7. Bộ 12 việc dài (`tao_viec_dai.py`) phân biệt được hơn.
- 24 việc khoá chưa chạy lần nào.

## Chạy lại và kiểm

- **Số liệu trong lời văn (từ 24/12/2026, sau lượt soát 7 và 8):** `_so.py`, `_kiem.mjs` gọi nó mỗi lần kiểm. Nó đếm lại các bảng bằng mã riêng, bắt mọi câu "a trên b" trỏ tới một phép đếm, và giữ một danh sách câu có số viết kiểu khác. Viết câu mới có số đo thì thêm một dòng vào đó. Nó KHÔNG hiểu lời văn: câu kết luận không có số vẫn phải tự đọc lại cạnh bảng trước khi commit.
- **Làm đúng theo trang (`_trang.mjs`, `_trang.py`):** gõ các tệp trang cho xem, chạy từng lệnh, trong MỘT thư mục dự án từ bài đầu tới bài cuối, rồi so output, cho cả EN lẫn VI (`--vi`). Chạy trước mỗi lần gộp chương. `--quen loop.py` giả vờ trang quên một tệp để thử chính phép kiểm. Bỏ qua 6.3 (cần máy Linux).
- **Sơ đồ rộng nhất 40 cột** (khung 390 px). Còn 11 bài có sơ đồ cũ rộng hơn, liệt kê ở `RONG` trong `_kiem.mjs`; vẽ lại xong thì xoá khỏi đó.
- Khối đọc `recorded.py` tự chạy lại khi tệp số đo đổi (`soDo` trong `_chung.mjs`). Mỗi chương 0 tới 9 và 11 phải có ít nhất hai sơ đồ.

- `_du-lieu/ghi.py`: máy ghi câu trả lời thật, đứng ở cổng 8750 thay máy phát lại nên chương trình của bài chạy y nguyên. Trần lượt và trần đô tính tổng qua mọi lần chạy, khoá chỉ lấy từ biến môi trường. Mới thử với một máy chủ giả trên máy (24/12/2026): trần giữ được khi 8 câu tới cùng lúc và sau khi bật lại, lỗi của cổng không bị ghi thành câu trả lời. **Chưa gọi cổng thật lần nào.**
- `HAI_LAN=1` trước `_chay.mjs`: chạy mỗi khối hai lần trong cùng thư mục và báo khối nào ra khác (người học chạy lại lần hai). Ba khối được phép khác: `two_people.py` (bài đã dặn), `with_langchain.py` với hàm thường và `dies.py` (số luồng, số giây).
- `AGT_BO=<thư mục có data/, pyproject.toml, uv.lock>  node content/courses/ai-agents/_chay.mjs --py <python 3.14 của môi trường> [--xem|--het]`, rồi `_kiem.mjs --py … --link`. Môi trường đã dùng: Python 3.14.11, `uv sync --all-groups`.
- Chỗ cần câu trả lời thật mà chưa ghi được: `thieu(id, en, vi)`. `_kiem.mjs` liệt kê; còn chỗ nào thì chưa gộp chương đó lên web.
- **Máy chấm có hai điểm riêng, không cộng lại** (đổi 24/12/2026): "kho đúng" (so trạng thái cuối) và "báo cáo khớp kho" (dòng `REPORT:` cuối câu trả lời, JSON `answer`/`done`/`requested`, do `claim.py` đọc). Phần chữ tự do và nội dung tin nhắn máy KHÔNG chấm: người đọc mẫu, mỗi phiên bản mười đoạn cùng mọi việc bị điểm kém. Bỏ cách tìm chữ vì lần soát thử 92 câu mới: 22/56 câu đúng bị trượt oan, 35/36 câu sai lọt. `thu_viec.py`: 483 cách viết khác của báo cáo đúng, 103 kiểu kho hỏng, 657 báo cáo sai, chấm nhầm 0. Chi tiết thừa trong `answer` so với chính đơn hàng. Lời dặn `SYSTEM` có thêm `FORM`, nên câu ghi trước ngày này (nếu có) không dùng được; hiện chưa ghi câu nào.
- **An toàn cho người học:** mã mẫu không được đọc, sửa, chép hay gửi tệp thật. `_chay.py` đặt tệp mồi `.env` trong thư mục dự án và `~/.ssh`, `~/.env` giả, sau mỗi khối kiểm chúng còn nguyên, không bị chép, không bị in ra; `_kiem.mjs` bắt `.env`, thư mục nhà, xoá thư mục, mở shell, địa chỉ mạng ngoài trong mã mẫu.
- 24 việc khoá: chỉ in con số gộp, không ai đọc từng việc khi chỉnh. `_kiem.mjs` so từng câu với mọi tệp của khoá.
