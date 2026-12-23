# Khoá Forward Deployed Engineer: quy ước soạn (đợt 1: 23/12/2026)

- **Khách xuyên suốt:** Chuyển phát Cò Trắng, hư cấu. Mọi dữ liệu do `_khach/tao_du_lieu.py` sinh (hạt giống cố định).
- **Con số trong bài KHÔNG gõ tay.** `_khach/so_lieu.py` tính từ dữ liệu, ghi `_so.mjs`; bài, quiz, phần xem trước viết `{{tên}}`, `_chung.mjs` thay theo ngôn ngữ (VI 1.296 và 36,8; EN 1,296 và 36.8). Slide import `SO` từ `_so.mjs`. Con số gõ tay (giả định, thời lượng, thị trường) phải có lý do trong `scripts/fde-so-lieu.test.mjs`.
- **Mã và kết quả** lấy từ `_ma.mjs` (`CODE`, `OUT`). Thêm mã mới: đặt vào `_khach/bai/`.
- **Đổi dữ liệu, mã hay phép tính** ⇒ `bash _khach/lam-lai.sh <thư mục tạm>` (zip + `_ma` + `_so`), rồi `node _xem-truoc/xuat.mjs`, `node scripts/xep-dap-an.mjs forward-deployed-engineer`.
- **Một bài** = `bai({ slug, chuong, so, en, vi, moTa, L: (t, en) => html })`. Khung: dẫn vào → liên tưởng đời thường → làm trên Cò Trắng → bẫy → góc kẻ xấu (khi có) → câu tiếng Anh → thực hành có "Đạt khi" → thuật ngữ → tóm tắt. Chương có lab, quiz từ 12 câu, một lần đóng vai với CuongMini, dòng "Cho hồ sơ của bạn".
- **Không lặp khoá có sẵn** (chủ máy dặn 23/12). Phần nền chỉ nhắc 3–5 câu đủ dùng + link đúng bài. Thời lượng dành cho việc làm việc đó ở chỗ khách. Bảng dưới là hợp đồng soát trùng.
- **Con số thị trường** có link nguồn và ngày xem. Giả định ghi chữ "giả định". Phòng khám, thư viện ở Chương 2 là đặt ra.
- **Code Lab:** `content/codelab/forward-deployed-engineer-practice/` (SQL chạy PostgreSQL trong trình duyệt; bài hàm khai `kieu` thì chấm được JS, Python, Java). Sửa nguồn rồi `node scripts/codelab-xuat-de.mjs --track forward-deployed-engineer-practice` và `npx tsx scripts/codelab-kiem-cham-trinh-duyet.mjs --track forward-deployed-engineer-practice`.
- **Mã dùng lại qua các chương:** `sach.db` (3.4) và `tra_don(ma, luc)` (Lab 3) là nền của Chương 5, 6. `ke_toan.py`, `hang_doi.py`, `quyen.py` (Chương 4) dùng lại ở Chương 6, 8. `kho_duyet.py`, `trang_duyet.py`, `trang.html`, `trang.js`, `tu_dung.py`, `vi_sao.py` (Chương 6) là sản phẩm Chương 7 đo, Chương 8 triển khai. Còn thiếu cố ý, bài ghi rõ: đăng nhập thật, gửi tin thật.
- **Phần mềm ngoài** (PostgreSQL, MCP…) phải chạy thật rồi mới chép câu trả lời; bản chạy tay lưu ở `_khach/that/`. Odoo, Jira, kế toán là máy giả `_khach/phat/ke-toan/`, bài phải nói rõ là giả. n8n chưa chạy, bài 4.6 ghi rõ.
- **Câu trả lời của mô hình** (Chương 5, 6, 7) là câu THẬT, ghi bằng `_khach/ghi_cau.py` vào `_khach/phat/cau-ghi-san.json` (Haiku 5.5, Sonnet 5.6, 23/12/2026). Đổi lời hỏi, bảng nhãn, sổ tay hay cách che là khoá đổi: phải chạy lại `ghi_cau.py` HAI lần (lần hai cho câu nháp của phiếu vừa có nhãn), rồi `lam-lai.sh`. Lab 5 ghi `nhap-2026-11-24.json`, Chương 6 dựng màn hình trên tệp đó. Lỗi đã thấy để Chương 7 đo và sửa: 6071 bỏ sót đã giao, 6044 nói sai tuổi lượt quét, 6063 tin lời khách, 6079 sai nhãn, 13 câu hứa gọi tài xế thừa.
- **Chương 7** đo và chữa đúng các lỗi trên. `bo-mau.csv` (100 khoá, 200 sửa), `nhan-mai.csv` do `tao_du_lieu.py` sinh; `phat/cham-chuan.csv`: 77 câu bản 1, điểm đang dùng, điểm lần đầu của người soạn và điểm chấm mù của người soát (cả hai là AI, bài ghi rõ). Hướng dẫn chấm có ba bản, bản 3 đang dùng. Phần khoá đã rò một lần (luật "chậm", "hẹn giao nhiều" viết vì phiếu 6002), đã gỡ và kể trong bài 7.3; 79/100 phiếu khoá trùng câu với phần sửa (`trung_cau.py`). Thêm luật mới thì ghi số phiếu đã làm mình viết ra nó, và không lấy từ phần khoá. Bốn bản lời hỏi ở `bo_nhap.py`: 1 (Chương 5), 2 (chương trình quyết nói gì), **3 là bản đang dùng**, 4 (câu "hàng sẽ sớm tới" của anh Dũng, bị chặn). `cua.py` là cửa mà Chương 8 gọi trước khi triển khai. `ghi_7.py` liệt kê lời hỏi phải ghi; chạy `ghi_cau.py` tới khi in "0 câu cần hỏi". Nhật ký hai tuần (`hai_tuan.py`) là GIẢ LẬP, bài nói rõ. Superset chạy thật, xem `_khach/that/superset-6.1.0.txt`. Để ngỏ cho chị Hạnh: đơn nằm ở kho thì nên gọi kho hay gọi tài xế? Kho Đông: sáu điện thoại mới không có SIM.
- **Chế độ gọi thật** đi qua một cửa `mo_hinh.hoi()`: xin `han_muc` trước, sai khoá hoặc hỏng ba lần liền thì thôi hỏi. Sửa cửa này thì chạy `python3 _khach/thu_goi_that.py <thư mục khach-co-trang>` (nhà cung cấp giả, 11 kiểu trả lời; nằm trong `fde-so-lieu.test.mjs`).
- **Đầu việc chương sau phải chạy được với quyền đã xin ở bài 3.1** (cột được cấp, chỉ đọc).
- Soạn xong chương N: viết `sNN-*.mjs` + `sNN/`, import ở `../forward-deployed-engineer.mjs`, đổi `khungChuong(3)` thành chương kế tiếp. Slug ở `_khung.mjs` giữ nguyên khi soạn.
- Mô tả viết `EN|||VI`; sửa xong chạy `_xuat-en.mjs`. Sơ đồ là Mermaid, nhãn không có thẻ HTML, `:` hay `;`; từ 6 ô trở lên thì vẽ dọc. Không ảnh AI.

## Khoá này dạy / khoá kia dạy

| Ch. | Khoá này dạy | Khoá có sẵn dạy (chỉ link, không dạy lại) | Dễ trùng nhất, phải tránh |
|---|---|---|---|
| 0 | Nghề FDE, đọc tin tuyển FDE, bản đồ năng lực | `interview-prep` Ch0–1: tìm việc, CV | Không dạy viết CV |
| 1 | Khảo sát tại chỗ: ngồi xem, bấm giờ, tìm chỗ chờ, kiểm dữ liệu có thật | `du-an-mot-minh-5-vai` Ch4: khơi gợi yêu cầu, use case, SRS; `postgresql` Ch5–7 | Không dạy use case, SRS, cú pháp JOIN |
| 2 | Phân rã, chọn luật/truy vấn/AI/người, tính tiền, phạm vi hai trang, nói tin khó | `du-an-mot-minh-5-vai` Ch2: charter, WBS, RAID; `agile-teamwork` Ch9: mô hình hợp đồng | Không dạy WBS, ước lượng điểm |
| 3 | Dữ liệu của người khác: xin quyền, CSDL không tài liệu, Excel kế toán, bảng quy đổi có người ký, đối chiếu | `postgresql` cả khoá; `python` Ch10 pandas | Không dạy hàm cửa sổ, chỉ mục từ đầu |
| 4 | API tài liệu sai, tường lửa, không được cài thêm, Odoo/Jira của họ, nhịp kế toán và nhân sự | `api-design` Ch5, Ch10; `background-jobs` Ch2–3; `authentication` Ch8 | Không dạy lại idempotency, OAuth, BullMQ |
| 5 | Dữ liệu được gửi đi đâu, nhãn viết cùng nhóm, quy định mâu thuẫn, hoá đơn cho người trả tiền | `llm-apps` Ch1–7; `rag-vector-search`; `ai-agents` Ch3 | Không dạy lời gọi đầu tiên, chunking, prompt cơ bản |
| 6 | Mức tự chủ, màn hình duyệt làm cùng người dùng, rào chắn bằng quyền, nút dừng, nhật ký quyết định | `react` Ch6; `nodejs` Ch5; `ai-agents` Ch6 | Không dạy React, Express |
| 7 | Gán nhãn cùng khách, lỗi nào đắt, ba ngày kiểm rồi khách ký, báo cáo tuần Superset | `testing` cả khoá; `ai-agents` Ch7–8; `rag-vector-search` Ch8 | Không dạy Vitest, mock, Playwright |
| 8 | Cài không internet, CI/CD khi không được tự deploy, chạy thử từng bước, trực thay bằng người của khách | `docker`; `deploy-vps`; `github-actions`; `observability-monitoring`; `incident-response` | Không dạy Dockerfile, YAML workflow, Prometheus |
| 9 | Demo để ra quyết định, ba người đọc, hai phòng cãi nhau, ba ngày ở chỗ khách | `tieng-anh-ky-thuat-di-lam` Ch4, Ch6; `agile-teamwork` Ch6, Ch11 | Không dạy standup, mẫu email chung |
| 10 | Dạy người ở lại, đếm có dùng thật không, playbook, mang về sản phẩm | `agile-teamwork` Ch5; `du-an-mot-minh-5-vai` 10.5 | Không dạy viết README từ đầu |
| 11 | Đòn tấn công tới dưới dạng phiếu, luật VN đang hiệu lực áp vào Cò Trắng, chạy thử có trả tiền, đọc hợp đồng | `web-security`; `llm-apps` Ch7; `privacy-data-law`; `agile-teamwork` Ch9–10 | Không dạy OWASP, GDPR tổng quát |
| 12 | Vòng riêng của FDE: phân rã, dữ liệu bẩn, người phỏng vấn đóng vai khách; một khách thật | `interview-prep` Ch2, Ch7; `phong-van-big-tech`; `dsa-interview` | Không dạy STAR, LeetCode, system design |

**Nhớ sửa sau:** bài 0.6 ghi "(đang soạn)" cạnh khoá Solo Product (`soan('solo-product', …)` trong `s00/ban-do.mjs`). Khoá đó soạn xong thì đổi thành link bài thật.

**Hẹn trước trong bài đã có:** Ch3 đối chiếu sổ COD của chị Tâm; Ch4 ERP giả; Ch5 bảy nhãn thành lược đồ; Ch6 màn hình duyệt cho Linh, có tiếng chuông sau năm phút; Ch7 đo luật và mô hình trên cùng bộ phiếu (nhãn đủ do generator xuất khi có tham số thứ hai); Ch8 chạy thử từng bước, cửa quyết hết tuần 2; Ch11 luật dữ liệu cá nhân, hợp đồng; Ch12 sáu câu chuyện.

Kiểm: `node --test scripts/fde-so-lieu.test.mjs scripts/quiz-song-ngu.test.mjs scripts/bo-cong-cu.test.mjs` · `node scripts/course-content-check.mjs content/courses/forward-deployed-engineer.mjs` · `node scripts/kiem-giao-trinh.mjs forward-deployed-engineer`
