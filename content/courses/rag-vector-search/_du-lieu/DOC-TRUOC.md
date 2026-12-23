# Hỏi Sao Mai / Ask Sao Mai

Dữ liệu của khoá RAG trên cuongthai.com. / Data of the RAG course on cuongthai.com.

**Đây là dữ liệu để học, không phải tư vấn pháp luật.** Có chuyện thật ở chỗ làm thì hỏi phòng nhân sự, công đoàn hoặc luật sư.
**This is learning material and not legal advice.** For real questions ask your HR department, the trade union or a lawyer.

Câu hỏi và đáp án do mô hình AI (Claude) soạn, một mô hình thứ hai cùng họ soát; chưa có người kiểm từng câu. / Questions and answers were written by an AI model (Claude) and reviewed by a second one of the same family; no person has checked them one by one.

Mọi đáp án về luật trong `questions.csv` là đáp án đúng **vào ngày ghi ở cột `as_of`** (phần lớn là 23/12/2026). / Every answer about law is right **on the day in the column `as_of`**.

| Tệp / File | Nguồn / Source | Hiệu lực / In force |
|---|---|---|
| `data/law/bo-luat-lao-dong-cong-bao-131.pdf` | Bộ luật Lao động 45/2019/QH14, văn bản hợp nhất 18/VBHN-VPQH, bản in Công báo số 131 ngày 28/02/2026, có chữ ký số của Công báo | từ 01/01/2021. Điều 59, 61, 154 bản này: từ 01/01/2026. Điều 139 bản này: từ 01/7/2026 |
| `data/law/bo-luat-lao-dong-bon-dieu-ban-cu.txt` | Bốn điều trên, chữ trước khi sửa, chép từ [bản gốc có chữ ký số](https://datafiles.chinhphu.vn/cpp/files/vbpq/2019/12/45.signed.pdf) | từ 01/01/2021 tới 31/12/2025; Điều 139 tới 30/6/2026 |
| `data/law/bo-luat-lao-dong-2019-trang-51-scan.pdf` | Trang 51 của chính bản gốc năm 2019 đó, là **ảnh**, để thấy một tệp PDF không có chữ (Bài 2.5) | như trên |
| `data/law/nghi-quyet-28-2026.txt` | Nghị quyết 28/2026/QH16, trích Điều 2 và khoản 1 Điều 13 ([bản ký số](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/4/nq28phattrienvanhoa.pdf)) | từ 01/7/2026 |
| `data/law/luat-52-2026.txt` | Luật 52/2026/QH16, trích Điều 1 và khoản 1 Điều 6 ([bản ký số, dạng scan](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/12/luatso52suadoibosungmotsodieucuablld_luat.signed.pdf)) | từ 01/3/2027 |
| `data/handbook/` | Nội quy công ty Sao Mai Express: **bịa** / **invented** | ghi trong từng tệp / see each file |

Tải và đối chiếu ngày 23/12/2026: 220 điều trong `passages.jsonl` so bằng máy với bản Công báo; Nghị quyết 28 so từng chữ với bản ký số; Luật 52 và bốn điều bản cũ do một mô hình AI đọc ảnh scan rồi so (chưa có người đọc lại). Luật sửa đổi ban hành sau ngày này không có trong kho.
Fetched and compared on 23 December 2026: the 220 articles in `passages.jsonl` by program with the gazette, Resolution 28 word by word with the signed original, Law 52 and the four old articles by an AI model that read the scans (no person has read them again). Later changes are not in here.

Văn bản quy phạm pháp luật không thuộc phạm vi bảo hộ quyền tác giả (Luật Sở hữu trí tuệ, Điều 15 khoản 2). / Legal texts are not protected by copyright in Viet Nam (Law on Intellectual Property, Article 15.2).

`data/passages.jsonl`: các đoạn đã làm sạch. `data/questions.csv`: phần tập. `data/locked.csv`: phần khoá, đừng mở khi đang chỉnh hệ thống. `data/answers.json`: câu trả lời thật của mô hình, ghi sẵn.
Cột `must_contain`: các ý cách nhau bằng `|`, các cách viết của một ý cách nhau bằng ` OR `, dấu `!` đứng trước chữ không được có.
