# Vế tiếng Anh còn chữ tiếng Việt trong thân bài (đếm 23/12/2026, sau đợt dịch câu lặp và chú thích slide)

Đếm bằng `node scripts/quiz-viet-lai/dem-en-con-viet.mjs` (thêm `--ds tep.json` để lấy danh sách từng đoạn kèm khoá và bài). Một "đoạn" là phần chữ nằm giữa hai thẻ HTML, trong khối `ml-en` hoặc ngoài cả hai khối ngôn ngữ, có ít nhất 30% số từ mang dấu tiếng Việt.

**Không tính:** khối mã và output, chuỗi trong ngoặc kép (dữ liệu mẫu), từ viết hoa (tên riêng), thuật ngữ tiếng Anh kèm nghĩa Việt trong ngoặc như "FIN (kết thúc)", phiên âm tiếng Trung, đoạn bắt đầu bằng "VI:". Chương FLM ghép vào lúc seed (`_khoa-flm`, `_muc0-flm`, `_tu-soan`) cũng chưa tính.

## Đọc bảng thế nào

- **Cố ý để tiếng Việt:** danh sách `MIEN` trong `dem-en-con-viet.mjs`, mỗi nhóm có lý do ở bảng dưới, không tính vào cột Tổng. Thêm nhóm mới thì ghi lý do ngay tại đó.
- **Đề cương bài chưa soạn:** dịch bằng cách thêm vào `content/courses/_chung/khung-en/<khoá>.json`, không sửa bài. Bài soạn xong thì đề cương mất, nên khoá sắp soạn có thể bỏ qua.
- **Chú thích slide:** trong khối `ml-en` đã hết. Bài "Slide chương" đặt `gallery()` ngoài hai khối: bảy khoá docker, linux-bash, deploy-vps, git, content-creator, react, github-actions viết cặp `['EN', 'VI']` (xem `content/courses/_chung/chu-thich-slide.mjs`).
- **Ngoài hai khối:** chữ đứng ngoài cả `ml-en` lẫn `ml-vi`, người đọc thứ tiếng nào cũng thấy. Cột này có từ 23/12/2026, trước đó bộ đếm bỏ sót. Phần còn lại là chú thích slide của web-foundations, chương 6 github-actions và các chương CS1–CS10 ở Academy.
- **Câu lặp:** thêm vào `scripts/quiz-viet-lai/tu-dien-en.mjs` rồi chạy `ap-tu-dien-en.mjs --ghi`. Nó chỉ sửa vế tiếng Anh; đoạn dùng chung cho hai vế thì in ra để tách tay (`EN|||VI` với `ve()`, hoặc `t(en, vi)`).
- `content-creator`: bảng "Terms in this lesson" giải nghĩa bằng tiếng Việt, tiêu đề không ghi là bảng Anh – Việt, nên vẫn tính là còn phải dịch.

| Nhóm cố ý để tiếng Việt | Đoạn | Lý do |
|---|---|---|
| nghĩa | 3297 | cột nghĩa tiếng Việt của bảng thuật ngữ, bảng từ "Key terms (EN – VI)", cột dịch đề cương FLM: người đọc bản tiếng Anh cần đúng cột đó |
| dạy tiếng | 1085 | tên thanh điệu, tiểu từ, cặp từ tập đọc của bài luyện giọng (nang-cap-ban-than chương 8); cột phiên âm kiểu Việt của bài phát âm tiếng Anh |
| dữ liệu mẫu | 558 | giá trị trong CSDL/kết quả truy vấn (tên phòng ban, món, sản phẩm), mẫu tài liệu dự án có tiêu đề hai thứ tiếng, chuỗi giao diện chép đúng từ mã của bài |
| từ được giảng | 42 | từ tiếng Việt đặt trong &lt;em> rồi giải nghĩa ngay sau: "&lt;em>tắt&lt;/em> = off", "&lt;em>đặt lịch&lt;/em> (booking)" |
| trích nguyên văn | 3 | câu gốc tiếng Việt của thầy, ghi rõ "Original (Vietnamese)" và có bản dịch ngay cạnh |
| tên riêng | 29 | tên môn chép nguyên văn FLM; tên mục của trang /projects/labflow-ai, trang chỉ có bản tiếng Việt |

## Bảng đếm

| Khoá | Tổng | Câu chữ của bài | Chú thích slide | Thẻ liên kết, nguồn | Đề cương bài chưa soạn | Ngoài hai khối | Bài một thứ tiếng | Đoạn khác nhau | Số bài | Cố ý để tiếng Việt |
|---|---|---|---|---|---|---|---|---|---|---|
| courses/applied-cryptography | 246 | 0 | 0 | 0 | 246 | 0 | 0 | 245 | 72 | 0 |
| courses/incident-response | 241 | 0 | 0 | 0 | 241 | 0 | 0 | 241 | 68 | 0 |
| academy/CSD201 | 231 | 0 | 0 | 0 | 0 | 231 | 0 | 219 | 20 | 351 |
| courses/network-security | 230 | 0 | 0 | 0 | 230 | 0 | 0 | 230 | 70 | 0 |
| academy/SWR302 | 224 | 8 | 0 | 0 | 0 | 216 | 0 | 214 | 29 | 0 |
| courses/van-hanh-he-thong-lon | 215 | 4 | 0 | 0 | 211 | 0 | 0 | 215 | 52 | 0 |
| courses/threat-modeling | 212 | 0 | 0 | 0 | 212 | 0 | 0 | 211 | 60 | 0 |
| courses/ai-da-phuong-thuc | 210 | 0 | 0 | 0 | 210 | 0 | 0 | 209 | 56 | 0 |
| courses/ddos-protection | 206 | 0 | 0 | 0 | 206 | 0 | 0 | 206 | 63 | 0 |
| courses/self-hosting | 206 | 0 | 0 | 0 | 206 | 0 | 0 | 206 | 52 | 0 |
| courses/math-for-ml | 198 | 5 | 0 | 0 | 193 | 0 | 0 | 198 | 62 | 0 |
| courses/smart-contracts-solidity | 196 | 0 | 0 | 0 | 196 | 0 | 0 | 196 | 69 | 0 |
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
| academy/DBI202 | 157 | 3 | 0 | 0 | 0 | 154 | 0 | 157 | 18 | 609 |
| courses/computer-vision-ocr | 155 | 0 | 0 | 0 | 155 | 0 | 0 | 155 | 53 | 0 |
| courses/performance-load-testing | 155 | 0 | 0 | 0 | 155 | 0 | 0 | 155 | 49 | 0 |
| courses/web-foundations | 155 | 1 | 0 | 0 | 0 | 154 | 0 | 139 | 16 | 742 |
| courses/email-infrastructure | 150 | 0 | 0 | 0 | 150 | 0 | 0 | 150 | 48 | 0 |
| courses/cloud-container-security | 145 | 0 | 0 | 0 | 145 | 0 | 0 | 145 | 54 | 0 |
| courses/online-payments | 140 | 0 | 0 | 0 | 140 | 0 | 0 | 140 | 48 | 0 |
| academy/PRJ301 | 140 | 5 | 0 | 0 | 0 | 135 | 0 | 138 | 19 | 276 |
| courses/xay-llm-tu-so-0 | 137 | 0 | 0 | 0 | 137 | 0 | 0 | 137 | 45 | 0 |
| courses/deep-learning | 135 | 0 | 0 | 0 | 135 | 0 | 0 | 135 | 47 | 0 |
| courses/reverse-engineering | 134 | 0 | 0 | 0 | 134 | 0 | 0 | 134 | 50 | 0 |
| academy/PRO192 | 133 | 7 | 0 | 0 | 0 | 126 | 0 | 127 | 17 | 298 |
| courses/ai-agents | 131 | 0 | 0 | 0 | 131 | 0 | 0 | 131 | 44 | 0 |
| courses/ux-ui-for-developers | 127 | 0 | 0 | 0 | 127 | 0 | 0 | 127 | 47 | 0 |
| courses/rag-vector-search | 122 | 0 | 0 | 0 | 122 | 0 | 0 | 122 | 43 | 0 |
| courses/seo-analytics | 120 | 0 | 0 | 0 | 120 | 0 | 0 | 120 | 46 | 0 |
| courses/data-engineering | 118 | 0 | 0 | 0 | 118 | 0 | 0 | 117 | 49 | 0 |
| courses/search-elasticsearch | 111 | 0 | 0 | 0 | 111 | 0 | 0 | 111 | 48 | 0 |
| courses/distributed-systems | 108 | 0 | 0 | 0 | 108 | 0 | 0 | 108 | 45 | 0 |
| courses/react-native | 108 | 0 | 0 | 0 | 108 | 0 | 0 | 107 | 43 | 0 |
| academy/SWD392 | 107 | 10 | 0 | 0 | 0 | 97 | 0 | 107 | 11 | 232 |
| courses/python | 99 | 0 | 0 | 0 | 99 | 0 | 0 | 99 | 47 | 0 |
| courses/fastapi | 90 | 0 | 0 | 0 | 90 | 0 | 0 | 90 | 47 | 0 |
| courses/software-architecture | 88 | 9 | 0 | 0 | 79 | 0 | 0 | 88 | 33 | 0 |
| courses/content-creator | 81 | 81 | 0 | 0 | 0 | 0 | 0 | 81 | 23 | 34 |
| courses/debug-co-phuong-phap | 61 | 61 | 0 | 0 | 0 | 0 | 0 | 60 | 9 | 1 |
| academy/SSG104 | 59 | 59 | 0 | 0 | 0 | 0 | 0 | 56 | 19 | 1 |
| courses/kafka | 58 | 0 | 0 | 0 | 58 | 0 | 0 | 58 | 32 | 0 |
| academy/SWT301 | 57 | 28 | 0 | 0 | 0 | 29 | 0 | 47 | 11 | 4 |
| courses/cloud-aws | 56 | 0 | 0 | 0 | 56 | 0 | 0 | 50 | 23 | 0 |
| courses/socket-io | 54 | 13 | 0 | 41 | 0 | 0 | 0 | 54 | 29 | 0 |
| academy/SSL101c | 54 | 54 | 0 | 0 | 0 | 0 | 0 | 54 | 5 | 0 |
| courses/api-gateway | 46 | 0 | 0 | 0 | 46 | 0 | 0 | 46 | 26 | 0 |
| courses/inside-cuongthai | 46 | 0 | 0 | 0 | 46 | 0 | 0 | 46 | 26 | 0 |
| courses/media-processing | 45 | 12 | 0 | 33 | 0 | 0 | 0 | 45 | 21 | 0 |
| courses/tailwind-css | 38 | 19 | 0 | 19 | 0 | 0 | 0 | 36 | 8 | 0 |
| academy/VCM202 | 38 | 38 | 0 | 0 | 0 | 0 | 0 | 38 | 17 | 45 |
| courses/nodejs | 36 | 2 | 0 | 34 | 0 | 0 | 0 | 36 | 20 | 0 |
| courses/fullstack-project | 35 | 0 | 0 | 35 | 0 | 0 | 0 | 35 | 4 | 0 |
| courses/tieng-anh-ky-thuat-di-lam | 35 | 35 | 0 | 0 | 0 | 0 | 0 | 35 | 14 | 142 |
| courses/thuc-tap-cung-claude | 32 | 0 | 0 | 0 | 32 | 0 | 0 | 32 | 17 | 0 |
| courses/system-design | 31 | 1 | 0 | 0 | 30 | 0 | 0 | 31 | 15 | 0 |
| courses/agile-teamwork | 28 | 28 | 0 | 0 | 0 | 0 | 0 | 28 | 6 | 217 |
| academy/JST301 | 27 | 27 | 0 | 0 | 0 | 0 | 0 | 27 | 8 | 0 |
| courses/nang-cap-ban-than | 25 | 3 | 0 | 1 | 21 | 0 | 0 | 24 | 7 | 1046 |
| courses/github-actions | 24 | 5 | 0 | 0 | 0 | 19 | 0 | 24 | 4 | 0 |
| academy/SSA101 | 23 | 23 | 0 | 0 | 0 | 0 | 0 | 23 | 17 | 62 |
| courses/nhung-iot-chuyen-sau | 22 | 0 | 0 | 22 | 0 | 0 | 0 | 22 | 4 | 0 |
| academy/CCV501 | 14 | 14 | 0 | 0 | 0 | 0 | 0 | 14 | 4 | 0 |
| academy/PRN212 | 14 | 14 | 0 | 0 | 0 | 0 | 0 | 14 | 5 | 0 |
| courses/du-an-mot-minh-5-vai | 12 | 12 | 0 | 0 | 0 | 0 | 0 | 12 | 4 | 37 |
| academy/CEA201 | 11 | 11 | 0 | 0 | 0 | 0 | 0 | 11 | 3 | 0 |
| academy/KEG301 | 11 | 11 | 0 | 0 | 0 | 0 | 0 | 11 | 1 | 0 |
| academy/JPD113 | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 6 | 5 | 0 |
| academy/WED201c | 10 | 6 | 0 | 4 | 0 | 0 | 0 | 10 | 2 | 3 |
| courses/interview-prep | 9 | 9 | 0 | 0 | 0 | 0 | 0 | 9 | 1 | 0 |
| academy/ASI101 | 9 | 9 | 0 | 0 | 0 | 0 | 0 | 9 | 1 | 61 |
| academy/EPL201 | 9 | 9 | 0 | 0 | 0 | 0 | 0 | 9 | 4 | 0 |
| courses/azure-devops | 8 | 1 | 0 | 7 | 0 | 0 | 0 | 8 | 1 | 0 |
| courses/networking-for-developers | 8 | 8 | 0 | 0 | 0 | 0 | 0 | 8 | 4 | 0 |
| academy/LAE101 | 8 | 8 | 0 | 0 | 0 | 0 | 0 | 8 | 5 | 0 |
| academy/SWE202c | 8 | 8 | 0 | 0 | 0 | 0 | 0 | 8 | 2 | 1 |
| academy/CME501 | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 7 | 1 | 0 |
| academy/JPD123 | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 7 | 3 | 0 |
| academy/MAD101 | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 7 | 3 | 19 |
| academy/NWC204 | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 7 | 2 | 119 |
| academy/PRN222 | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 7 | 3 | 0 |
| academy/CCP301 | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 5 | 4 | 0 |
| academy/IMC301c | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 6 | 1 | 0 |
| academy/ITE303c | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 6 | 2 | 0 |
| academy/MKG101 | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 6 | 1 | 0 |
| academy/MLN122 | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 6 | 4 | 0 |
| academy/VNC104 | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 6 | 2 | 1 |
| courses/doc-code-cu-va-refactor | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 5 | 1 | 0 |
| academy/CCT401 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 5 | 2 | 0 |
| academy/DPL303m | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 5 | 2 | 0 |
| academy/DRS102 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 5 | 5 | 61 |
| academy/EDB201 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 5 | 1 | 0 |
| academy/IOM201 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 5 | 1 | 0 |
| academy/IPM301 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 5 | 1 | 0 |
| academy/PRF193 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 5 | 4 | 0 |
| courses/background-jobs | 4 | 0 | 0 | 4 | 0 | 0 | 0 | 4 | 1 | 0 |
| courses/deploy-vps | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 4 | 3 | 0 |
| academy/AIL304m | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 4 | 2 | 0 |
| academy/CCS401 | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 4 | 1 | 0 |
| academy/CSI106 | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 4 | 3 | 0 |
| academy/GLA301 | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 4 | 1 | 0 |
| academy/HCM202 | 4 | 2 | 0 | 2 | 0 | 0 | 0 | 4 | 3 | 2 |
| academy/LEI201 | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 4 | 2 | 0 |
| academy/PRP201c | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 4 | 1 | 0 |
| courses/kubernetes | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 3 | 1 | 19 |
| courses/postgresql | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 3 | 3 | 2 |
| courses/typescript | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 3 | 2 | 0 |
| academy/CTM201c | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 3 | 2 | 0 |
| academy/DPY391 | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 3 | 3 | 0 |
| academy/EGA301 | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 3 | 1 | 0 |
| academy/FRE201 | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 3 | 1 | 0 |
| academy/GLC301 | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 3 | 1 | 0 |
| academy/GSF301 | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 3 | 2 | 0 |
| academy/KST401 | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 3 | 2 | 0 |
| academy/MKT208c | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 3 | 1 | 0 |
| academy/SWP391 | 3 | 0 | 0 | 0 | 0 | 3 | 0 | 3 | 1 | 4 |
| academy/VNR202 | 3 | 2 | 0 | 1 | 0 | 0 | 0 | 3 | 3 | 0 |
| courses/ide-va-do-nghe-dev | 2 | 1 | 0 | 1 | 0 | 0 | 0 | 2 | 2 | 0 |
| courses/kubernetes-admin-cka | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 2 | 0 |
| courses/log-tu-a-den-z | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 2 | 11 |
| courses/mongodb | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 2 | 0 |
| courses/nestjs | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 0 |
| courses/object-storage | 2 | 0 | 0 | 2 | 0 | 0 | 0 | 2 | 1 | 0 |
| academy/CCB401 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 0 |
| academy/CCI401 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 0 |
| academy/CHS121 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 1 |
| academy/CLS301 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 0 |
| academy/CRM401 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 0 |
| academy/EEI101 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 2 | 8 |
| academy/GLH301 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 2 | 0 |
| academy/HOA102 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 0 |
| academy/IBS301m | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 0 |
| academy/IPR102 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 0 |
| academy/JLR302 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 0 |
| academy/LAB211 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 2 | 0 |
| academy/PBA301 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 0 |
| academy/PRU213 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 0 |
| academy/SAP490 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 0 |
| academy/SLN301 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 2 | 0 |
| academy/SMG301 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 0 |
| academy/TTD202 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 1 | 0 |
| courses/api-design | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| courses/devsecops | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| courses/dsa-interview | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| courses/git | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| courses/linux-bash | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| courses/llm-apps | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| courses/react | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| courses/testing | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/ADP301 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/BFL301 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/CHC401 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/CPC001 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/DME201c | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/DRP101 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 82 |
| academy/EPT301 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/EXE401 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/FIN402 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/FLE201 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/FRS301 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/HSF302 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/IAA202 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/IEI301 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/INT601 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/INT602 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/ITE304 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/LAW102 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 4 |
| academy/LSC201c | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/LTG201 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 7 |
| academy/MLN131 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/PFP191 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 6 |
| academy/PRS201 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/SCM302 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/SDI101m | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 4 |
| academy/SDN302 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| academy/STM301 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 1 |
| **Cộng (194 khoá)** | **9138** | 925 | 0 | 208 | 6841 | 1164 | 0 | 9054 | 2874 | 5014 |

Khoá chỉ còn đoạn cố ý (số đoạn): docker (3), jenkins-gitlab-ci (6), CEM501 (6), DTG102 (43), MLN111 (1), MMA301 (2), OSG202 (411), SWE201c (29).
