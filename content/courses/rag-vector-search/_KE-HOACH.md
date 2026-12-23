# Khoá RAG: kế hoạch và cách làm

Kế hoạch đầy đủ, bảng ranh giới với khoá khác và lý do chọn dữ liệu: `~/Documents/Skydive/KHOA-RAG-ke-hoach.md` (duyệt 23/12/2026). Tệp này giữ phần cần khi mở mã.

## Luật

- Không có output viết tay. Khối `chay` chạy thật trong thư mục dự án `hoi-sao-mai`, kết quả ở `_ket-qua.json`. Con số trong câu chữ lấy bằng `lay(id, /mẫu/)` khi có thể.
- Chạy lại: `RAG_BO=<thư mục có data/ model/ index/ pyproject.toml> node content/courses/rag-vector-search/_chay.mjs --py <python 3.14> [--xem]`, có `uv` trong PATH. Môi trường đã dùng: Python 3.14.11, onnxruntime 1.32.0, tokenizers 1.0.0.
- Kiểm: `node content/courses/rag-vector-search/_kiem.mjs --py <python> --link`, `node scripts/course-content-check.mjs content/courses/rag-vector-search.mjs`.
- Mã dùng lại qua nhiều bài nằm ở `_ma.mjs`; khối ghi `co: ['embed.py']` thì bài tự nhắc tệp đó ở bài nào.
- Dữ liệu: nguồn ở `_du-lieu/` (`luat/`, `noi-quy/`, `cau-hoi.txt`). `tao_kho.py` và `tao_cau_hoi.py` dựng ra; `dong-goi.sh` đóng thành `frontend/public/tai-lieu/rag-hoi-sao-mai-v1.zip`. Đổi dữ liệu là phải: dựng lại, `python index.py`, chạy lại mọi khối, đóng gói lại, và nếu đã lên web thì tăng số bản của tệp zip.
- Câu trả lời của mô hình là câu THẬT, ghi bằng `_du-lieu/ghi_cau.py` qua `claude -p` (gói của máy, không khoá trả tiền), mặc định Haiku 5.5. Trần 640 lượt cho cả khoá, mỗi đợt tối đa 150. Đã dùng: xem số khoá trong `_du-lieu/answers.json`.

## Bộ câu hỏi

84 câu gốc, 120 dòng: 56 câu thường (32 câu có thêm cách gõ ẩu), 10 theo ngày, 4 theo quyền (mỗi câu hai vai), 14 không có trong kho. Chia đôi theo CÂU GỐC: `questions.csv` để tập, `locked.csv` để khoá.
- Phần khoá chỉ đo ba lần (sau Chương 2, sau Chương 6, cuối khoá) và chỉ in con số. Khi soạn cũng không chỉnh gì theo nó.
- 23/12/2026, trước khi có luật này, người soạn đã chạy thử một lần trên cả hai phần khi chọn dữ liệu và thấy các câu hỏng của phần khoá; từ đó chỉ thêm 9 cách gõ ẩu, không đổi câu gốc, không chỉnh cách tìm theo nó.
- Báo cáo theo từng loại câu, kèm số câu và khoảng Wilson; so hai cách bằng thắng thua trên cùng câu và phép thử dấu. Dưới 5% mới nói "tốt hơn".

## Tiến độ

| Phần | Trạng thái |
|---|---|
| Dữ liệu, bộ câu hỏi, Mục 0 | xong 23/12/2026 |
| Chương 1, 2 | đang soạn |
| Chương 3 tới 12, Code Lab, đề cuối khoá | chưa |

## Chưa kiểm

Windows, máy 8 GB. Chữ của ba văn bản luật chép từ bản đăng lại, chưa đối chiếu từng chữ với bản gốc (bản PDF gốc của Chính phủ là bản scan).
