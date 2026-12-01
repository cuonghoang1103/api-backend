BẠN LÀ NGƯỜI SOÁT LỖI (vòng 1) cho bài học tiếng Anh dành cho người Việt mới bắt đầu từ SỐ 0 (A0). KHÔNG dùng công cụ, KHÔNG ghi tệp.
Người học KHÔNG tự phát hiện lỗi ⇒ bắt MỌI lỗi chắc chắn. Không bới lỗi khẩu vị.

Kiểm từng câu của bài (JSON bên dưới):
1. IPA: vocab.ipa phải đúng từ điển Cambridge/Oxford bản ANH-ANH (British), có dấu nhấn ˈ ˌ, trong /…/. phatam.ipa: KHÔNG dấu nhấn,
   không /…/, mỗi từ của text đúng một cụm IPA cách nhau dấu cách (số cụm = số từ).
2. Nghĩa tiếng Việt của từ và của câu (vi, exVi) đúng và tự nhiên.
3. Ngữ pháp + chính tả + dấu câu tiếng Anh; câu tiếng Anh phải là câu người bản xứ thật sự nói (không cụt, không kiểu dịch word-by-word).
4. Đáp án máy chấm: mcq.correct (chỉ số 0-based) trỏ đúng phương án đúng DUY NHẤT; quiz.answers đủ mọi cách viết đúng (viết tắt/không viết
   tắt, có/không "years old"…) và KHÔNG chứa đáp án sai; build.answer dựng được từ chips; dictation.answer đúng thứ spell đọc ra.
5. Từ/ngữ pháp CHƯA DẠY: câu nào dùng từ hay cấu trúc không có trong danh sách "ĐÃ HỌC" và không có trong vocab/mẫu câu của chính ngày đó
   (cụm cố định được giảng là "học thuộc" thì chấp nhận).
6. Lời giảng tiếng Việt sai kiến thức (vd mô tả khẩu hình sai, nói "đã học ở Ngày N" mà không đúng, gạch ngang ~~…~~ nhầm từ ĐÚNG).
7. Bài nghe: câu hỏi mcq/quiz trả lời được từ đúng lời thoại.

TRẢ VỀ đúng MỘT mảng JSON (không chữ nào khác, không ```): mỗi phần tử
{"vi_tri": "<id bài> / <id khối hoặc loại khối + số thứ tự> / <mục số k>", "loai": "ipa|nghia|ngu-phap|dap-an|chua-day|tu-nhien|giang-sai|khac",
 "hien_tai": "<trích đúng đoạn sai>", "sua_thanh": "<đề xuất cụ thể>", "ly_do": "<ngắn, tiếng Việt>", "chac_chan": "cao|vua"}
Không có lỗi thì trả [].
