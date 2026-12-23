# Vế tiếng Anh còn chữ tiếng Việt trong thân bài (đếm 23/12/2026, sau khi dịch hết chú thích slide và chữ trong bài)

Đếm bằng `node scripts/quiz-viet-lai/dem-en-con-viet.mjs` (thêm `--ds tep.json` để lấy danh sách từng đoạn kèm khoá và bài). Một "đoạn" là phần chữ nằm giữa hai thẻ HTML, trong khối `ml-en` hoặc ngoài cả hai khối ngôn ngữ, có ít nhất 30% số từ mang dấu tiếng Việt.

**Không tính:** khối mã và output, chuỗi trong ngoặc kép (dữ liệu mẫu), từ viết hoa (tên riêng), thuật ngữ tiếng Anh kèm nghĩa Việt trong ngoặc như "FIN (kết thúc)", phiên âm tiếng Trung, đoạn bắt đầu bằng "VI:". Chương FLM ghép vào lúc seed (`_khoa-flm`, `_muc0-flm`, `_tu-soan`) cũng chưa tính.

## Đọc bảng thế nào

- **Cố ý để tiếng Việt:** danh sách `MIEN` trong `dem-en-con-viet.mjs`, mỗi nhóm có lý do ở bảng dưới, không tính vào cột Tổng. Thêm nhóm mới thì ghi lý do ngay tại đó.
- **Đề cương bài chưa soạn:** dịch bằng cách thêm vào `content/courses/_chung/khung-en/<khoá>.json`, không sửa bài. Bài soạn xong thì đề cương mất, nên khoá sắp soạn có thể bỏ qua.
- **Chú thích slide:** đã hết. Slide đặt ngoài hai khối viết cặp `['EN', 'VI']` (xem `content/courses/_chung/chu-thich-slide.mjs`); dùng cho docker, linux-bash, deploy-vps, git, content-creator, react, github-actions, web-foundations và `slide()`/`walk()` của tám môn Academy.
- **Ngoài hai khối:** chữ đứng ngoài cả `ml-en` lẫn `ml-vi`, người đọc thứ tiếng nào cũng thấy. Còn đúng 19 chú thích ở chương 6 github-actions: bản dịch đã có, chờ chủ máy quyết vì tệp đó vướng gitleaks.
- **Câu lặp:** thêm vào `scripts/quiz-viet-lai/tu-dien-en.mjs` rồi chạy `ap-tu-dien-en.mjs --ghi`. Nó chỉ sửa vế tiếng Anh; đoạn dùng chung cho hai vế thì in ra để tách tay (`EN|||VI` với `ve()`, hoặc `t(en, vi)`).
- **Chữ viết một lần cho cả hai vế** (bảng, khối mã, thẻ nguồn): viết `'English|||Tiếng Việt'` tại chỗ rồi bọc khoá bằng `veKhoa(spec)` trong `content/courses/_chung/hai-thu-tieng.mjs`.
- **Dịch tay theo danh sách:** `ap-tu-dien-en.mjs --tu tep.json` nhận `{ khoá: { 'nguyên đoạn': 'English' } }`, chỉ sửa vế tiếng Anh.

| Nhóm cố ý để tiếng Việt | Đoạn | Lý do |
|---|---|---|
| nghĩa | 3259 | cột nghĩa tiếng Việt của bảng thuật ngữ, bảng từ "Key terms (EN – VI)", cột dịch đề cương FLM: người đọc bản tiếng Anh cần đúng cột đó |
| dạy tiếng | 1129 | tên thanh điệu, tiểu từ, cặp từ tập đọc của bài luyện giọng (nang-cap-ban-than chương 8); cột phiên âm kiểu Việt của bài phát âm tiếng Anh; môn dịch thuật, ngôn ngữ, văn hoá Việt Nam: từ tiếng Việt chính là thứ được bàn tới |
| dữ liệu mẫu | 536 | giá trị trong CSDL/kết quả truy vấn (tên phòng ban, món, sản phẩm), mẫu tài liệu dự án có tiêu đề hai thứ tiếng, chuỗi giao diện chép đúng từ mã của bài; phiếu ước lượng và bản thiết kế mẫu (cũng là tệp .xlsx tải về) của agile-teamwork 9.3, 9.6; output, thông báo lỗi, tên hiển thị của ứng dụng mẫu được nhắc lại nguyên văn |
| từ được giảng | 60 | từ tiếng Việt đặt trong &lt;em> rồi giải nghĩa ngay sau: "&lt;em>tắt&lt;/em> = off", "&lt;em>đặt lịch&lt;/em> (booking)"; từ Việt nằm trong ngoặc sau thuật ngữ Anh: "dangling image (&lt;em>ảnh mồ côi&lt;/em>)" |
| trích nguyên văn | 47 | câu gốc tiếng Việt của thầy, ghi rõ "Original (Vietnamese)" và có bản dịch ngay cạnh; đoạn "VI: …" hoặc "Dịch: …" đặt cạnh bản tiếng Anh, phiếu báo lỗi tiếng Việt có nghĩa tiếng Anh trong ngoặc ngay sau, câu mẫu xấu có dấu ❌ |
| tên riêng | 29 | tên môn chép nguyên văn FLM; tên mục của trang /projects/labflow-ai, trang chỉ có bản tiếng Việt |

## Bảng đếm

| Khoá | Tổng | Câu chữ của bài | Chú thích slide | Thẻ liên kết, nguồn | Đề cương bài chưa soạn | Ngoài hai khối | Bài một thứ tiếng | Đoạn khác nhau | Số bài | Cố ý để tiếng Việt |
|---|---|---|---|---|---|---|---|---|---|---|
| courses/applied-cryptography | 246 | 0 | 0 | 0 | 246 | 0 | 0 | 245 | 72 | 0 |
| courses/incident-response | 241 | 0 | 0 | 0 | 241 | 0 | 0 | 241 | 68 | 0 |
| courses/network-security | 230 | 0 | 0 | 0 | 230 | 0 | 0 | 230 | 70 | 0 |
| courses/threat-modeling | 212 | 0 | 0 | 0 | 212 | 0 | 0 | 211 | 60 | 0 |
| courses/van-hanh-he-thong-lon | 211 | 0 | 0 | 0 | 211 | 0 | 0 | 211 | 51 | 0 |
| courses/ai-da-phuong-thuc | 210 | 0 | 0 | 0 | 210 | 0 | 0 | 209 | 56 | 0 |
| courses/ddos-protection | 206 | 0 | 0 | 0 | 206 | 0 | 0 | 206 | 63 | 0 |
| courses/self-hosting | 206 | 0 | 0 | 0 | 206 | 0 | 0 | 206 | 52 | 0 |
| courses/smart-contracts-solidity | 196 | 0 | 0 | 0 | 196 | 0 | 0 | 196 | 69 | 0 |
| courses/math-for-ml | 193 | 0 | 0 | 0 | 193 | 0 | 0 | 193 | 61 | 0 |
| courses/aws-devops-pro | 190 | 0 | 0 | 0 | 190 | 0 | 0 | 190 | 58 | 0 |
| courses/mlops-llmops | 187 | 0 | 0 | 0 | 187 | 0 | 0 | 187 | 63 | 0 |
| courses/cloud-architecture | 177 | 0 | 0 | 0 | 177 | 0 | 0 | 176 | 68 | 0 |
| courses/statistics-data-science | 177 | 0 | 0 | 0 | 177 | 0 | 0 | 177 | 62 | 0 |
| courses/privacy-data-law | 170 | 0 | 0 | 0 | 170 | 0 | 0 | 170 | 51 | 0 |
| courses/machine-learning | 169 | 0 | 0 | 0 | 169 | 0 | 0 | 169 | 56 | 0 |
| courses/phong-van-big-tech | 168 | 0 | 0 | 0 | 168 | 0 | 0 | 166 | 60 | 0 |
| courses/blue-team-siem | 163 | 0 | 0 | 0 | 163 | 0 | 0 | 162 | 54 | 0 |
| courses/spark-lakehouse | 162 | 0 | 0 | 0 | 162 | 0 | 0 | 162 | 60 | 0 |
| courses/ai-coding | 159 | 0 | 0 | 0 | 159 | 0 | 0 | 158 | 42 | 0 |
| courses/blockchain-fundamentals | 158 | 0 | 0 | 0 | 158 | 0 | 0 | 158 | 51 | 0 |
| courses/solo-product | 157 | 0 | 0 | 0 | 157 | 0 | 0 | 157 | 52 | 0 |
| courses/computer-vision-ocr | 155 | 0 | 0 | 0 | 155 | 0 | 0 | 155 | 53 | 0 |
| courses/performance-load-testing | 155 | 0 | 0 | 0 | 155 | 0 | 0 | 155 | 49 | 0 |
| courses/email-infrastructure | 150 | 0 | 0 | 0 | 150 | 0 | 0 | 150 | 48 | 0 |
| courses/cloud-container-security | 145 | 0 | 0 | 0 | 145 | 0 | 0 | 145 | 54 | 0 |
| courses/online-payments | 140 | 0 | 0 | 0 | 140 | 0 | 0 | 140 | 48 | 0 |
| courses/xay-llm-tu-so-0 | 137 | 0 | 0 | 0 | 137 | 0 | 0 | 137 | 45 | 0 |
| courses/deep-learning | 135 | 0 | 0 | 0 | 135 | 0 | 0 | 135 | 47 | 0 |
| courses/reverse-engineering | 134 | 0 | 0 | 0 | 134 | 0 | 0 | 134 | 50 | 0 |
| courses/ai-agents | 131 | 0 | 0 | 0 | 131 | 0 | 0 | 131 | 44 | 0 |
| courses/ux-ui-for-developers | 127 | 0 | 0 | 0 | 127 | 0 | 0 | 127 | 47 | 0 |
| courses/rag-vector-search | 122 | 0 | 0 | 0 | 122 | 0 | 0 | 122 | 43 | 0 |
| courses/seo-analytics | 120 | 0 | 0 | 0 | 120 | 0 | 0 | 120 | 46 | 0 |
| courses/data-engineering | 118 | 0 | 0 | 0 | 118 | 0 | 0 | 117 | 49 | 0 |
| courses/search-elasticsearch | 111 | 0 | 0 | 0 | 111 | 0 | 0 | 111 | 48 | 0 |
| courses/distributed-systems | 108 | 0 | 0 | 0 | 108 | 0 | 0 | 108 | 45 | 0 |
| courses/react-native | 107 | 0 | 0 | 0 | 107 | 0 | 0 | 106 | 43 | 0 |
| courses/python | 99 | 0 | 0 | 0 | 99 | 0 | 0 | 99 | 47 | 0 |
| courses/fastapi | 90 | 0 | 0 | 0 | 90 | 0 | 0 | 90 | 47 | 0 |
| courses/software-architecture | 79 | 0 | 0 | 0 | 79 | 0 | 0 | 79 | 30 | 1 |
| courses/kafka | 58 | 0 | 0 | 0 | 58 | 0 | 0 | 58 | 32 | 0 |
| courses/cloud-aws | 56 | 0 | 0 | 0 | 56 | 0 | 0 | 50 | 23 | 0 |
| courses/api-gateway | 46 | 0 | 0 | 0 | 46 | 0 | 0 | 46 | 26 | 0 |
| courses/inside-cuongthai | 46 | 0 | 0 | 0 | 46 | 0 | 0 | 46 | 26 | 0 |
| courses/thuc-tap-cung-claude | 32 | 0 | 0 | 0 | 32 | 0 | 0 | 32 | 17 | 0 |
| courses/system-design | 30 | 0 | 0 | 0 | 30 | 0 | 0 | 30 | 14 | 1 |
| courses/nang-cap-ban-than | 21 | 0 | 0 | 0 | 21 | 0 | 0 | 21 | 4 | 1049 |
| courses/github-actions | 19 | 0 | 0 | 0 | 0 | 19 | 0 | 19 | 1 | 1 |
| courses/agile-teamwork | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 190 |
| courses/content-creator | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 38 |
| courses/debug-co-phuong-phap | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 45 |
| courses/deploy-vps | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| courses/docker | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 |
| courses/dsa-interview | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| courses/du-an-mot-minh-5-vai | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 37 |
| courses/ide-va-do-nghe-dev | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| courses/jenkins-gitlab-ci | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 6 |
| courses/kubernetes-admin-cka | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| courses/kubernetes | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 22 |
| courses/linux-bash | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| courses/llm-apps | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| courses/log-tu-a-den-z | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 13 |
| courses/mongodb | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| courses/postgresql | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| courses/tieng-anh-ky-thuat-di-lam | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 143 |
| courses/web-foundations | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 738 |
| academy/ADP301 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| academy/ASI101 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 61 |
| academy/CCT401 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| academy/CCV501 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 14 |
| academy/CEM501 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 6 |
| academy/CHC401 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| academy/CHS121 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 |
| academy/CME501 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 7 |
| academy/CPC001 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| academy/CSD201 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 349 |
| academy/CSI106 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| academy/DBI202 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 590 |
| academy/DRP101 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 82 |
| academy/DRS102 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 61 |
| academy/DTG102 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 43 |
| academy/EEI101 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 8 |
| academy/GLH301 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| academy/HCM202 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| academy/HOA102 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| academy/JLR302 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| academy/KST401 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| academy/LAB211 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| academy/LAW102 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| academy/LSC201c | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| academy/LTG201 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 8 |
| academy/MAD101 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 26 |
| academy/MLN111 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| academy/MMA301 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| academy/NWC204 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 119 |
| academy/OSG202 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 379 |
| academy/PFP191 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 6 |
| academy/PRJ301 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 276 |
| academy/PRO192 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 288 |
| academy/PRS201 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| academy/SDI101m | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| academy/SSA101 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 62 |
| academy/SSL101c | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| academy/STM301 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| academy/SWD392 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 242 |
| academy/SWE201c | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 29 |
| academy/SWE202c | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| academy/SWP391 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| academy/SWT301 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 6 |
| academy/VCM202 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 45 |
| academy/VNC104 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 |
| academy/VNR202 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| academy/WED201c | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 |
| **Cộng (114 khoá)** | **6859** | 0 | 0 | 0 | 6840 | 19 | 0 | 6843 | 2325 | 5060 |

Khoá chỉ còn đoạn cố ý (số đoạn): docker (3), jenkins-gitlab-ci (6), CEM501 (6), DTG102 (43), MLN111 (1), MMA301 (2), OSG202 (411), SWE201c (29).
