# Khoá Forward Deployed Engineer: quy ước soạn (đợt 1: 23/12/2026)

- **Khách xuyên suốt:** Chuyển phát Cò Trắng, hư cấu. Mọi dữ liệu do `_khach/tao_du_lieu.py` sinh (hạt giống cố định). Đổi generator ⇒ chạy lại `_khach/dong-goi.sh` và `_khach/sinh_ma.py`, rồi so `_ma.mjs`: con số trong bài phải theo.
- **Mã và kết quả trong bài** lấy từ `_ma.mjs` (`CODE`, `OUT`), không gõ tay. Thêm mã mới: đặt tệp vào `_khach/bai/`, chạy `sinh_ma.py`. Chữ trong output là tiếng Việt; bản EN có một dòng giải thích.
- **Một bài** = `bai({ slug, chuong, so, en, vi, moTa, L: (t, en) => html })`, helper ở `_chung.mjs`. Khung bài: dẫn vào → liên tưởng đời thường → làm trên Cò Trắng → bẫy → góc kẻ xấu (khi có) → câu tiếng Anh → thực hành có "Đạt khi" → thuật ngữ → tóm tắt. Chương có lab, quiz 12 câu, một lần đóng vai với CuongMini, và dòng "Cho hồ sơ của bạn".
- **Con số thị trường** có link nguồn và ngày xem. Con số giả định ghi chữ "giả định". Số của phòng khám, thư viện trong Chương 2 là đặt ra.
- **Slug và tên chương ở `_khung.mjs` đã chốt.** Soạn xong chương N: viết `sNN-*.mjs` + `sNN/`, import ở `../forward-deployed-engineer.mjs`, đổi `khungChuong(3)` thành số chương kế tiếp.
- **Mô tả khoá, chương, bài** viết `EN|||VI`; sửa xong chạy `node content/courses/forward-deployed-engineer/_xuat-en.mjs`.
- **Sơ đồ** là Mermaid, nhãn không có thẻ HTML, `:` hay `;`; từ 6 ô trở lên thì vẽ dọc (`TD`). Không ảnh AI.
- **Hẹn trước trong bài đã có:** Ch3 đối chiếu sổ COD của chị Tâm; Ch4 ERP giả; Ch5 bảy nhãn thành lược đồ; Ch6 màn hình duyệt cho Linh; Ch7 đo luật và mô hình trên cùng bộ phiếu (luật bản 1: 35/50, bản 2: 39/50; nhãn đủ do generator xuất khi có tham số thứ hai); Ch11 luật dữ liệu cá nhân, hợp đồng; Ch12 đề phân rã có bấm giờ.

Kiểm: `node scripts/course-content-check.mjs content/courses/forward-deployed-engineer.mjs` · `node --test scripts/quiz-song-ngu.test.mjs scripts/bo-cong-cu.test.mjs` · `node scripts/kiem-giao-trinh.mjs forward-deployed-engineer`
