# Kế hoạch — khoá `phan-tich-thiet-ke-phan-mem` (Phân tích & thiết kế phần mềm từ số 0: yêu cầu, sơ đồ UML/ERD, tài liệu thiết kế chuyên nghiệp) — 14/12/2026

Yêu cầu người dùng (14/12, sau khi xem bộ skill vẽ diagram trên một nhóm Facebook; thầy khuyên dùng để vẽ sơ đồ đồ án SWP391):
**"ngoài vẽ sơ đồ cần kĩ năng hay phân tích hoặc thiết kế nào khác bạn cứ làm cho đầy đủ cho mình học nhé — có mở đầu khoá học
này học gì? tại sao cần có kĩ năng gì… chuyên nghiệp đầy đủ chuyên sâu từ con số 0 và gắn link công cụ vẽ hay làm để mình còn tải về"**
⇒ người học muốn TỰ VẼ, TỰ PHÂN TÍCH được (không chỉ nhờ AI vẽ hộ) để bảo vệ SWP391, đi thực tập (OJT) và phỏng vấn.

Trạng thái: **CHỈ KHUNG** — chưa có `phan-tich-thiet-ke-phan-mem.mjs`, chưa đăng ký khoá. Mã bài (tiền tố) dự kiến: `ptk`.
Soạn: làn Gemini kiểu `agy-a-<khoá>` (soạn bài web) → máy kiểm → Sonnet soát; KHÔNG dùng Gemini Carbon. Xếp sau các làn đang chạy.
Học: SAU kỳ thi 19/12 (JPD113) và 20/12 (ITE302c).
Khi đăng ký khoá: thêm slug vào nhánh `di-lam` trong `src/config/bangHoc.ts`, ngay sau `du-an-mot-minh-5-vai`
(test `bangHoc.test.ts` chặn khoá chưa xếp nhánh).

## Góc nhìn của khoá (giữ khi soạn)
- Viết cho **lập trình viên** (dev) — người phải ĐỌC được tài liệu của BA/kiến trúc sư và TỰ VẼ được phần của mình — chứ không
  đào tạo BA chuyên nghiệp. Các thứ BA chuyên sâu (BPMN đầy đủ, mô hình hoá doanh nghiệp) chỉ ở mức "đọc hiểu + vẽ được cái cơ bản".
- Mỗi loại sơ đồ: (1) nó trả lời câu hỏi gì, khi nào dùng, khi nào KHÔNG dùng; (2) ký hiệu tối thiểu; (3) vẽ mẫu từng bước bằng
  **draw.io** (kéo thả) rồi viết lại bằng **mã** (PlantUML/Mermaid/D2/DBML) để đưa vào Git; (4) **lỗi hay bị trừ điểm** khi bảo vệ;
  (5) bài tự vẽ có đáp án, đề lấy từ hệ thống LabFlow (đặt lịch phòng lab — cùng dự án với khoá `du-an-mot-minh-5-vai`).
- Không giảng lại phần đã có: khoá `du-an-mot-minh-5-vai` (bài 4.2 use case + đặc tả 7 dòng, 5.6 sequence/state bằng PlantUML,
  Report 3 SRS/RTM, Report 4 SDS), `software-architecture` (Ch2 tài liệu kiến trúc), `api-design`, `ux-ui-for-developers`,
  `postgresql`, `agile-teamwork`, `system-design`, `threat-modeling` ⇒ nhắc 2–4 câu + link "↪ đã học ở", đi sâu phần còn thiếu.
- Học bằng THẤY + TỰ TAY LÀM: mỗi chương có lab vẽ thật + "🛠 Mốc dự án" thêm một phần vào bộ hồ sơ thiết kế LabFlow.

## Mục 0 — Bắt đầu
- `ptk-0-8-bat-dau-tai-day` — Bắt đầu (1/2) — đủ **6 ý**:
  1. Phân tích & thiết kế phần mềm là gì: hiểu ĐÚNG vấn đề (phân tích) rồi quyết định CÁCH làm (thiết kế) trước khi gõ code.
     Lịch sử: UML ra đời từ ba phương pháp của Booch, Rumbaugh, Jacobson (giữa thập niên 1990), OMG chuẩn hoá; ERD của Peter Chen
     (1976); C4 model của Simon Brown; BPMN do OMG quản lý — mốc năm phải lấy từ nguồn chính thống ghi trong SU-THAT.
  2. Khác/quan hệ với lân cận: BA (Business Analyst) vs PO (Product Owner) vs dev vs kiến trúc sư; khác "system design" (thiết kế
     hệ thống quy mô lớn) và "software architecture"; quan hệ với Agile (user story) và kiểm thử (test case sinh từ yêu cầu).
  3. Nền cần trước: biết lập trình cơ bản + một chút CSDL. Không cần biết UML trước.
  4. Học xong làm được gì: tự viết đặc tả yêu cầu, vẽ đủ bộ sơ đồ cho đồ án SWP391 và bảo vệ được từng ký hiệu; đọc tài liệu
     thiết kế ở công ty (FPT Software và các công ty outsourcing dùng SRS/SDS, sơ đồ trong spec); câu phỏng vấn intern/fresher hay gặp
     (include vs extend, aggregation vs composition, chuẩn hoá 3NF, vẽ sequence cho luồng đăng nhập).
  5. Hệ thống/tổ chức thật dùng: C4 + diagrams-as-code, ADR (bản ghi quyết định kiến trúc), OpenAPI — chỉ nêu khi có nguồn chính thống.
  6. Học kèm: `du-an-mot-minh-5-vai` (áp dụng ngay), `agile-teamwork`, `api-design`, `postgresql`, `software-architecture`,
     `ux-ui-for-developers`, `testing`; Academy môn Software Requirements, Software Architecture & Design, cơ sở dữ liệu.
  + **📥 Bộ công cụ cần tải** (link-card trang chính thức — xem mục "Công cụ" cuối tệp) + dự án xuyên suốt + lời mời chọn đề tài riêng.
- `ptk-0-9-khi-khong-co` — Bắt đầu (2/2) — Khi bỏ qua phân tích/thiết kế: làm xong mới biết làm sai, bảng dữ liệu phải đập đi,
  hai người hiểu một yêu cầu hai kiểu; sự cố thật CÓ NGUỒN chính thống (báo cáo điều tra/postmortem); tình huống đồ án nhóm; cách học.
- `ptk-0-1-cai-cong-cu` — Cài & làm quen công cụ: draw.io desktop, VS Code + tiện ích PlantUML/Mermaid, Mermaid Live, dbdiagram.io.
- Lab 0 + Quiz 0.

## Chương 1 — Tư duy phân tích: hiểu đúng vấn đề
Hỏi "vì sao" trước "làm gì" · bên liên quan (stakeholder) · cách hỏi để lấy yêu cầu (phỏng vấn, quan sát, khảo sát, xem tài liệu cũ)
· yêu cầu chức năng vs phi chức năng (hiệu năng, bảo mật, dễ dùng…) · ràng buộc & giả định · từ điển thuật ngữ (glossary) ·
ưu tiên MoSCoW · lỗi: nhận yêu cầu mơ hồ ("hệ thống phải nhanh") mà không hỏi lại.

## Chương 2 — User story & tiêu chí chấp nhận
User story (As a… I want… so that…) · INVEST · tiêu chí chấp nhận Given/When/Then · chia nhỏ story · story map · Definition of Done ·
từ tiêu chí chấp nhận ra test case. Liên kết `agile-teamwork` (không dạy lại Scrum).

## Chương 3 — Đặc tả yêu cầu (SRS) như ở công ty
Cấu trúc SRS (ISO/IEC/IEEE 29148 — nêu đúng tên chuẩn) · đặc tả use case dạng bảng (luồng chính, luồng thay thế, ngoại lệ, tiền/hậu
điều kiện) · business rule · ma trận truy vết yêu cầu (RTM) · quản lý thay đổi yêu cầu (change request) · viết tiếng Anh kỹ thuật
đơn giản cho tài liệu. Nối với Report 3 của SWP391 (↪ `du-an-mot-minh-5-vai`).

## Chương 4 — Sơ đồ Use Case
Actor (người & hệ thống ngoài) · ranh giới hệ thống · include / extend / generalization — khi nào dùng cái nào · độ chi tiết đúng mức
(use case ≠ nút bấm) · vẽ draw.io + PlantUML · lỗi hay bị trừ điểm (vẽ luồng tuần tự bằng use case, include/extend ngược chiều,
"Đăng nhập" include khắp nơi).

## Chương 5 — Activity diagram, swimlane & flowchart (+ đọc hiểu BPMN)
Nút bắt đầu/kết thúc, hành động, rẽ nhánh/hợp nhánh, fork/join song song · swimlane theo vai · flowchart vs activity · BPMN cơ bản
(sự kiện, task, gateway, pool/lane) đủ để đọc tài liệu BA · vẽ draw.io + PlantUML/Mermaid; BPMN bằng bpmn.io.

## Chương 6 — Sequence diagram
Lifeline, thông điệp đồng bộ/bất đồng bộ, trả về · khối alt/opt/loop/par · vẽ từ một API thật (đăng nhập JWT, đặt lịch có kiểm tra
trùng) · sequence ↔ code: đọc code vẽ ra sơ đồ, đọc sơ đồ viết ra code · Mermaid/PlantUML · lỗi: quá chi tiết, thiếu nhánh lỗi.

## Chương 7 — State machine diagram
Trạng thái, chuyển trạng thái, sự kiện, điều kiện chặn (guard) · vòng đời đơn đặt lịch/đơn hàng · từ sơ đồ ra code (enum + bảng
chuyển hợp lệ, chặn chuyển sai ở backend) · khi nào cần state diagram.

## Chương 8 — Class diagram & mô hình miền (domain model)
Lớp, thuộc tính, phương thức, phạm vi truy cập · association / aggregation / composition / inheritance / dependency · bội số
(multiplicity) · domain model (khái niệm nghiệp vụ) vs class diagram thiết kế · từ class diagram ra code Java/TypeScript.

## Chương 9 — Thiết kế dữ liệu: ERD & chuẩn hoá
Thực thể, thuộc tính, quan hệ; ký hiệu Chen vs chân chim (crow's foot) · khoá chính/ngoại, quan hệ 1-1/1-n/n-n và bảng trung gian ·
chuẩn hoá 1NF → 3NF (+ khi nào cố ý phi chuẩn hoá) · ERD bằng dbdiagram.io (DBML) / Mermaid / D2 · từ ERD ra SQL và `schema.prisma` ·
lỗi hay gặp (n-n không có bảng nối, lưu danh sách trong một cột). Liên kết `postgresql`, `prisma-orm`.

## Chương 10 — Thiết kế giao diện & luồng màn hình
Danh sách màn hình · luồng màn hình (screen flow) · wireframe → mockup (Figma cơ bản, Excalidraw phác nhanh) · phân quyền màn hình
theo vai · trạng thái rỗng/lỗi/đang tải. Liên kết `ux-ui-for-developers` (không dạy lại nguyên tắc UX).

## Chương 11 — Thiết kế API & tích hợp
Danh sách endpoint từ use case · đặc tả request/response, mã lỗi · OpenAPI (Swagger Editor) · sơ đồ tích hợp với hệ thống ngoài
(cổng thanh toán, email). Liên kết `api-design` — chỉ phần "từ yêu cầu ra đặc tả API", không dạy lại REST.

## Chương 12 — Kiến trúc & tài liệu thiết kế (SDS)
C4 model (Context → Container → Component) · deployment diagram · package/component diagram · tài liệu thiết kế phần mềm (SDS) gồm
những gì · ADR (bản ghi quyết định kiến trúc) · diagrams-as-code (PlantUML, Mermaid, D2, Structurizr) để sơ đồ sống cùng code trong Git.
Liên kết `software-architecture`, `system-design`, Report 4 của `du-an-mot-minh-5-vai`.

## Chương 13 — Làm việc như ở công ty
Review thiết kế (tự soát theo checklist) · yêu cầu thay đổi giữa chừng: cập nhật tài liệu + RTM · làm việc với BA/PO/khách hàng
(câu hỏi làm rõ, biên bản họp) · dùng AI vẽ sơ đồ ĐÚNG cách: AI vẽ nháp, người soát theo luật UML (bộ checklist lỗi hay gặp của
từng loại) · công cụ quản lý (Jira / CT Work: SRS, use case, sơ đồ trong dự án) · phỏng vấn: câu hỏi phân tích/thiết kế theo cấp độ.

## Chương 14 — Dự án cuối khoá: hồ sơ phân tích & thiết kế trọn bộ
Chọn đề (LabFlow hoặc đề tài SWP391 của chính mình) ⇒ SRS + use case + activity + sequence + state + class + ERD + screen flow +
C4 + SDS + RTM ⇒ tự soát theo checklist ⇒ diễn tập bảo vệ (bộ câu hỏi hội đồng hay hỏi). Không có Lab/Quiz riêng.

Mỗi chương 1–13: bài dạy + 1 LAB (kiêm "🛠 Mốc dự án") + 1 QUIZ 8 câu.

## Công cụ (link-card trang CHÍNH THỨC trong bài 0-8 và 0-1 — tải miễn phí trừ khi ghi khác)
| Công cụ | Dùng để | Trang chính thức |
|---|---|---|
| draw.io / diagrams.net | Vẽ kéo thả mọi loại sơ đồ (bản web + app desktop) | https://app.diagrams.net · bản desktop: https://github.com/jgraph/drawio-desktop/releases |
| PlantUML | Sơ đồ UML bằng chữ (use case, activity, sequence, state, class, component) | https://plantuml.com |
| Mermaid + Mermaid Live | Sơ đồ bằng chữ, GitHub hiển thị thẳng trong Markdown | https://mermaid.js.org · https://mermaid.live |
| VS Code + tiện ích PlantUML / Mermaid | Xem trước sơ đồ ngay trong editor | https://code.visualstudio.com · Marketplace |
| dbdiagram.io (DBML) | Vẽ ERD bằng chữ, xuất SQL | https://dbdiagram.io |
| D2 | Sơ đồ kiến trúc bằng chữ | https://d2lang.com |
| bpmn.io | Vẽ/đọc BPMN | https://demo.bpmn.io |
| Excalidraw | Phác nhanh như vẽ tay (họp, phỏng vấn system design) | https://excalidraw.com |
| Figma | Wireframe/mockup giao diện (gói miễn phí) | https://www.figma.com |
| Swagger Editor | Viết đặc tả OpenAPI | https://editor.swagger.io |
| Structurizr | C4 model bằng mã | https://structurizr.com |
| StarUML / Visual Paradigm Community | Công cụ UML "truyền thống" nhiều trường dùng (StarUML có bản đánh giá; VP Community miễn phí cho học tập) | https://staruml.io · https://www.visual-paradigm.com |

Khi soạn: kiểm lại từng link còn sống + điều khoản miễn phí tại thời điểm soạn; ghi vào SU-THAT-DA-KIEM.md của làn.
Không dùng/không phân phối lại bộ skill vẽ diagram bên thứ ba (bản quyền "All rights reserved") — khoá tự soạn nội dung riêng.
