# Khoá RAG: kế hoạch và cách làm

Kế hoạch đầy đủ, bảng ranh giới với khoá khác và lý do chọn dữ liệu: `~/Documents/Skydive/KHOA-RAG-ke-hoach.md` (duyệt 23/12/2026). Tệp này giữ phần cần khi mở mã.

## Luật

- Không có output viết tay. Khối `chay` chạy thật trong thư mục dự án `hoi-sao-mai`, kết quả ở `_ket-qua.json`. Con số trong câu chữ lấy bằng `lay(id, /mẫu/)` khi có thể.
- Chạy lại: `RAG_BO=<thư mục có data/ model/ index/ pyproject.toml> node content/courses/rag-vector-search/_chay.mjs --py <python 3.14> [--xem]`, có `uv` trong PATH. Môi trường đã dùng: Python 3.14.11, onnxruntime 1.32.0, tokenizers 1.0.0.
- Từ Chương 3, khối `pg: true` cần thêm `RAG_PG_BIN` (thư mục bin của PostgreSQL 18) và `RAG_PGVECTOR` (thư mục có `extension/vector.control`, `extension/vector--1.0.0.sql` và `vector.dylib`, tự dựng từ mã nguồn thẻ v1.0.0 bằng `make PG_CONFIG=…`, không cài vào máy). Mỗi khối dựng một cụm tạm (locale `en_US.UTF-8`, như ảnh Docker; locale `C` không hạ được chữ Đ) rồi xoá; không bao giờ nối vào cơ sở dữ liệu có sẵn.
- Khối `node: true` (Chương 4) cần `RAG_NODE`: thư mục có `package.json` và `node_modules` cài `prisma@7 @prisma/client@7 @prisma/adapter-pg@7 pg tsx typescript` (đã dùng 7.10.1). `nen` chạy một chương trình nền rồi tắt khi khối xong.
- Vector dùng để đo quy mô: `few` là 3.422 đoạn thật, `many` là 100.000 điểm bịa, bài ghi rõ.
- Kiểm: `node content/courses/rag-vector-search/_kiem.mjs --py <python> --link`, `node scripts/course-content-check.mjs content/courses/rag-vector-search.mjs`.
- Mã dùng lại qua nhiều bài nằm ở `_ma.mjs`; khối ghi `co: ['embed.py']` thì bài tự nhắc tệp đó ở bài nào.
- Dữ liệu: nguồn ở `_du-lieu/` (`luat/`, `noi-quy/`, `cau-hoi.txt`). `tao_kho.py` và `tao_cau_hoi.py` dựng ra; `dong-goi.sh` đóng thành `frontend/public/tai-lieu/rag-hoi-sao-mai-v1.zip`. Đổi dữ liệu là phải: dựng lại, `python index.py`, chạy lại mọi khối, đóng gói lại, và nếu đã lên web thì tăng số bản của tệp zip.
- Câu trả lời của mô hình là câu THẬT, ghi bằng `_du-lieu/ghi_cau.py` qua `claude -p` (gói của máy, không khoá trả tiền), mặc định Haiku 5.5. Trần 640 lượt cho cả khoá, mỗi đợt tối đa 150. Đã dùng tới hết Chương 12: 577 (Chương 11 tốn 17, Chương 12 tốn 66 cho các phép thử và 77 cho lần mở phần khoá cuối; 511 câu còn trong `_du-lieu/answers.json`). Còn 63 lượt, chỉ để sửa theo lượt soát.

## Bộ câu hỏi

82 câu gốc, 132 dòng: 64 để tập (`questions.csv`), 68 để khoá (`locked.csv`). Mỗi phần có 28 câu thường, 16 cách gõ ẩu của các câu đó, 4 câu theo quyền, 7 câu không có trong kho; theo ngày: 9 và 13.
- Mỗi câu có **ngày hỏi**; đáp án về luật đúng vào ngày đó. Mỗi câu có đáp án kèm **bằng chứng**: chữ nguyên văn mà chỉ đoạn đúng mới có (`tao_cau_hoi.py` kiểm). Nhờ bằng chứng mà Chương 2 chấm được mọi cách cắt đoạn.
- Chia theo CÂU GỐC. Câu gần giống nhau phải chung số gốc: chương trình dừng nếu hai câu ở hai phần giống nhau từ 0,8 (so chữ, bỏ dấu).
- 14 trên 59 câu khoá có nguồn cần một đoạn mà phần tập cũng cần (câu khác, cùng quy định). Chấp nhận, và bài 0.4 nói ra.
- Phần khoá chỉ đo ba lần (sau Chương 2, sau Chương 6, cuối khoá) và chỉ in con số. Khi soạn cũng không chỉnh gì theo nó.
- 23/12/2026, trước khi có luật này, người soạn đã chạy thử một lần trên cả hai phần khi chọn dữ liệu và thấy các câu hỏng của phần khoá. Từ đó phần khoá chỉ đổi để sửa lỗi người soát chỉ ra (ngày, đáp án, cặp trùng) và thêm câu theo ngày; không chỉnh cách tìm theo nó.
- Lần đo thứ nhất trên phần khoá (Lab 2.6, 23/12/2026), 1.500 mảnh chữ, dao 256/64 : cắt của ta : kèm sàng. Thường 22 : 23 : 24 trên 28, gõ ẩu 3 : 4 : 4 trên 16, theo ngày 10 : 10 : 10 trên 13. Kèm đoạn hết hiệu lực, câu thường: 8 : 18 : 0. Không ai xem câu nào hỏng.
- Phần khoá đã được **mở thêm một lần** ngoài kế hoạch: lượt soát Chương 2 tách riêng cách cắt và cái sàng, rồi bài in thêm dòng đó. Các số này chỉ dùng để sửa câu chữ, không dùng để chọn cách làm. Còn lại theo kế hoạch: sau Chương 6 và cuối khoá.
- Lần đo thứ hai theo kế hoạch (Lab 6.5, 24/12/2026, đếm quy định đúng trong năm hạng đầu; vector : tìm lai có thêm dấu : kèm rerank nhỏ : kèm Haiku). Thường 23 : 24 : 24 : 24 trên 28, gõ ẩu 4 : 13 : 13 : 13 trên 16, theo ngày 9 : 11 : 11 : 11 trên 13. Hạng nhất: 19 : 20 : 20 : 24, 0 : 9 : 10 : 13, 8 : 5 : 10 : 10. Dự đoán viết trước khi mở nằm trong bài. Sau lần này không chỉnh gì theo nó. Còn một lần ở cuối khoá.
- 24/12/2026: người soát thấy `answers.json` công khai chứa nguyên văn 57 câu khoá. Đã bỏ; `ghi_cau.py` chỉ ghi câu hỏi của phần tập, và `_kiem.mjs` so từng câu khoá với mọi tệp của khoá (chỉ báo số lượng). Phép kiểm này tìm ra thêm ba câu khoá đang làm ví dụ trong bài 0.2 và 2.3, đã thay bằng câu khác. Các con số đã đo giữ nguyên.
- Báo cáo theo từng loại câu, kèm số câu và khoảng Wilson; so hai cách bằng thắng thua trên cùng câu và phép thử dấu. Dưới 5% mới nói "tốt hơn".

- Chương 10 có bộ câu hỏi riêng cho luật thứ hai (`_du-lieu/bao-hiem/`, 11 câu tập, 10 câu khoá, zip riêng `rag-chuong-10-v1.zip`). Phần khoá này mở đúng một lần ngày 24/12/2026: 5 trên 9 ở cả hai cách (đưa từng mẩu, đưa cả điều), dự đoán viết trước là 7 và 8. Sau đó mới đọc từng câu, và đã dùng hết: không dùng mười câu này để đo cải tiến nào nữa.
- Lần mở cuối của phần khoá chính: dự đoán ghi TRƯỚC khi chạy (24/12/2026 05:07). Khâu tìm (đúng quy định trong mười ứng viên): không có từ thường ngày 51 trên 59, có từ 55 trên 59. Câu trả lời của trợ lý hiện tại (không có từ): đúng 47 trên 59. Câu không được hoặc không thể trả lời: im lặng 8 trên 9.
- Hai phần lệch thành phần, chỉ phát hiện sau lần mở cuối: câu chỉ hỏi về luật có 17 trên 55 ở phần tập, 32 trên 59 ở phần khoá (chia xen kẽ theo loại, không theo nguồn). Đúng 71% và 56% ở câu về luật, 95% và 81% ở câu có nội quy. Bộ câu hỏi bản sau phải chia đều cả theo nguồn.
- Kết quả lần mở cuối (cùng ngày, chỉ con số gộp, không ai đọc từng câu): khâu tìm 51 và 56 trên 59 (thắng 5, thua 0); câu trả lời đúng 40 trên 59 (55% tới 78%), im lặng 8 trên 9. Thấp hơn phần tập (48 trên 55); bốc thăm chung một túi thì chừng 1% lần mới lệch tới vậy. Từ thường ngày KHÔNG gắn vào trợ lý v1: đã chứng minh ở khâu tìm, chưa đo ở câu trả lời (cần thêm chừng 140 lượt). Bản sau muốn đo thì phải viết câu khoá mới.
- Luật Bảo hiểm xã hội trong Chương 10 đúng tới hết 28/02/2027 (Luật 53/2026/QH16 sửa từ 01/3/2027). Tới lúc đó phải thêm phiên bản mới.

## Tiến độ

| Phần | Trạng thái |
|---|---|
| Dữ liệu, bộ câu hỏi, Mục 0 | xong 23/12/2026, đã sửa theo lượt soát thứ nhất |
| Chương 1 | xong 23/12/2026, đã soát |
| Chương 2 | xong 23/12/2026, đã soát |
| Chương 3 | xong 23/12/2026, đã soát (sửa 24/12) |
| Chương 4 | xong 24/12/2026, đã soát (sửa cùng ngày) |
| Chương 5 | xong 24/12/2026, đã soát (sửa cùng ngày) |
| Chương 6 | xong 24/12/2026, đã soát (sửa cùng ngày) |
| Chương 7 | xong 24/12/2026, đã soát (sửa cùng ngày) |
| Chương 8 | xong 24/12/2026, đã soát (sửa cùng ngày) |
| Chương 9 | xong 24/12/2026, đã soát (sửa hai lượt cùng ngày) |
| Chương 10 | xong 24/12/2026, đã soát (sửa cùng ngày) |
| Chương 11 | xong 24/12/2026, đã soát (sửa cùng ngày) |
| Chương 12 (kèm đề cuối khoá 40 câu, thêm bài 12.6) | xong 24/12/2026, đã soát (sửa cùng ngày) |
| Code Lab `rag-practice` | xong 24/12/2026, đã soát (sửa cùng ngày): 38 bài học, 42 đề (19 SQL có pgvector, 23 Python); máy chấm mới `sql-pgvector`, xem `content/codelab/README.md` mục 3b″ |

## Chưa kiểm

Windows, máy 8 GB, laptop Intel cũ chỉ có AVX2 (mô hình 8 bit có thể cho số cuối khác). Chữ luật: đã đối chiếu, xem `_du-lieu/DOC-TRUOC.md`. Luật ban hành sau 23/12/2026 thì chưa có: mỗi lần nâng bản zip phải xem lại.
