/**
 * Bản tiếng Anh của các bảng mẫu ở `_mau.mjs`, chỉ dùng cho khối tiếng Anh của bài (tệp .xlsx tải về vẫn là bản gốc tiếng Việt).
 * `ngu(bang, en)`: en ⇒ dịch tiêu đề và từng ô theo bảng `DICH`; ô còn chữ Việt mà chưa có bản dịch ⇒ ném lỗi ngay lúc nạp bài.
 */
const DICH = {
  // Tiêu đề không ở dạng "Việt / Anh"
  'Lạc quan O (h)': 'Optimistic O (h)', 'Khả dĩ M (h)': 'Most likely M (h)', 'Bi quan P (h)': 'Pessimistic P (h)', 'Kỳ vọng E = (O+4M+P)/6 (h)': 'Expected E = (O+4M+P)/6 (h)', 'Độ lệch σ = (P−O)/6 (h)': 'Deviation σ = (P−O)/6 (h)',
  // DD: bìa, lịch sử
  'Phòng khám An Tâm — hệ thống đặt lịch khám (khách: Sakura Medical Systems, hư cấu)': 'An Tam Clinic — appointment booking system (customer: Sakura Medical Systems, fictional)',
  'Thiết kế chi tiết (DD, 詳細設計書) — màn hình SCR-PAT-REG-01 "Đăng ký tài khoản bệnh nhân"': 'Detailed design (DD, 詳細設計書) — screen SCR-PAT-REG-01 "Patient account registration"',
  'AT-BD-PAT-01 v1.1 (thiết kế cơ bản: danh sách màn hình, luồng đăng ký) · AT-BD-SEC-02 (chuẩn băm mật khẩu)': 'AT-BD-PAT-01 v1.1 (basic design: screen list, registration flow) · AT-BD-SEC-02 (password hashing standard)',
  'Tất cả': 'All', 'Tạo mới': 'Created', 'Định nghĩa mục': 'Item definitions', 'Xử lý sự kiện': 'Event processing',
  'ITM-03: bỏ chấp nhận số 11 chữ số (theo QA-0xx của BD)': 'ITM-03: 11-digit numbers no longer accepted (per QA-0xx of the BD)',
  'BTN-01 bước 1: hiện TẤT CẢ lỗi một lần, không dừng ở lỗi đầu': 'BTN-01 step 1: show ALL errors at once, do not stop at the first one',
  // DD: mục
  'Họ và tên': 'Full name', 'Số điện thoại': 'Phone number', 'Ngày sinh': 'Date of birth', 'Mật khẩu': 'Password', 'Nhập lại mật khẩu': 'Confirm password', 'Đồng ý điều khoản': 'Agree to the terms', 'Đăng ký': 'Register', 'Đã có tài khoản? Đăng nhập': 'Already have an account? Log in',
  'Chuỗi': 'String', 'Chuỗi số': 'Digit string', 'Ngày': 'Date', '(rỗng)': '(empty)', 'Chưa chọn': 'Unchecked', 'Ghi chú 1': 'Note 1',
  'Bỏ khoảng trắng đầu/cuối trước khi kiểm': 'Trim leading/trailing spaces before checking', 'Không được trùng (BTN-01 bước 3)': 'Must be unique (BTN-01 step 3)', 'Bắt đầu bằng 0': 'Starts with 0',
  'yyyy-MM-dd, không sau ngày hệ thống': 'yyyy-MM-dd, not after the system date', 'Có ít nhất 1 chữ cái và 1 chữ số': 'At least 1 letter and 1 digit', 'Hiện dạng ●●●': 'Shown as ●●●', 'Phải trùng ITM-05': 'Must equal ITM-05',
  'Liên kết "điều khoản" mở SCR-CMN-TERM-01 ở tab mới': 'The "terms" link opens SCR-CMN-TERM-01 in a new tab', 'Xem sheet "Xử lý sự kiện"': 'See sheet "Event processing"', 'Chuyển SCR-AUTH-LOGIN-01': 'Go to SCR-AUTH-LOGIN-01',
  'Ghi chú 1 (định dạng email): có đúng một ký tự @, có dấu chấm sau @, không chứa khoảng trắng.': 'Note 1 (email format): exactly one @ character, a dot after the @, no spaces.',
  // DD: sự kiện
  'BTN-01 bấm': 'BTN-01 clicked', 'LNK-01 bấm': 'LNK-01 clicked',
  'Kiểm tra đơn mục ITM-01 → ITM-07 theo sheet "Định nghĩa mục". Hiện TẤT CẢ mục lỗi một lần.': 'Single-item checks ITM-01 → ITM-07 per sheet "Item definitions". Show ALL failing items at once.',
  'Hiện thông báo đỏ dưới từng mục lỗi, giữ nguyên dữ liệu đã nhập (trừ 2 ô mật khẩu). Dừng.': 'Show a red message under each failing item, keep the data entered (except the 2 password boxes). Stop.',
  'Kiểm tra tương quan: ITM-06 = ITM-05.': 'Correlation check: ITM-06 = ITM-05.', 'MSG-E007 dưới ITM-06. Dừng.': 'MSG-E007 under ITM-06. Stop.',
  'Kiểm tra trùng: SELECT COUNT(*) FROM patient WHERE email = :ITM-02': 'Duplicate check: SELECT COUNT(*) FROM patient WHERE email = :ITM-02', '> 0 ⇒ MSG-E005 dưới ITM-02. Dừng.': '> 0 ⇒ MSG-E005 under ITM-02. Stop.',
  'INSERT INTO patient (…, password_hash = băm(ITM-05) theo AT-BD-SEC-02, status = 0)': 'INSERT INTO patient (…, password_hash = hash(ITM-05) per AT-BD-SEC-02, status = 0)', 'Lỗi DB ⇒ MSG-E999 (hộp thoại), ghi log mức ERROR. Dừng.': 'DB error ⇒ MSG-E999 (dialog), write an ERROR log. Stop.',
  'Chuyển SCR-PAT-REG-02, hiện MSG-I001.': 'Go to SCR-PAT-REG-02, show MSG-I001.', 'Chuyển SCR-AUTH-LOGIN-01 (không kiểm tra dữ liệu).': 'Go to SCR-AUTH-LOGIN-01 (no data checks).',
  // DD: thông báo
  'Lỗi': 'Error', 'Lỗi hệ thống': 'System error', 'Thông tin': 'Info', '{0} là bắt buộc.': '{0} is required.', '{0} = tên mục': '{0} = item name', '{0} tối đa {1} ký tự.': '{0} must be at most {1} characters.', '{0} = tên mục, {1} = độ dài tối đa': '{0} = item name, {1} = maximum length',
  'Email không đúng định dạng.': 'The email format is not valid.', 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.': 'The phone number must have 10 digits and start with 0.', 'Email này đã được đăng ký.': 'This email is already registered.',
  'Mật khẩu từ 8 đến 64 ký tự, gồm cả chữ và số.': 'The password must be 8 to 64 characters with both letters and digits.', 'Mật khẩu nhập lại không khớp.': 'The passwords do not match.', 'Ngày sinh không hợp lệ.': 'The date of birth is not valid.',
  'Bạn cần đồng ý với điều khoản sử dụng.': 'You must agree to the terms of use.', 'Hệ thống đang bận. Vui lòng thử lại sau.': 'The system is busy. Please try again later.', 'Đăng ký thành công. Vui lòng kiểm tra email để kích hoạt tài khoản.': 'Registration successful. Please check your email to activate your account.',
  // DD: bảng patient
  'PK (tự tăng)': 'PK (auto-increment)', 'ITM-01 (đã trim)': 'ITM-01 (trimmed)', 'ITM-02 (đã trim)': 'ITM-02 (trimmed)', 'băm(ITM-05)': 'hash(ITM-05)', '0 = chưa kích hoạt, 1 = đang dùng, 9 = khoá': '0 = not activated, 1 = active, 9 = locked',
  // Q&A
  'AT-DD-PAT-REG-01 v1.2, Xử lý sự kiện, BTN-01 bước 3': 'AT-DD-PAT-REG-01 v1.2, Event processing, BTN-01 step 3', 'AT-DD-PAT-REG-01 v1.2, Định nghĩa mục, ITM-03': 'AT-DD-PAT-REG-01 v1.2, Item definitions, ITM-03', 'AT-DD-PAT-REG-01 v1.2, Định nghĩa mục, ITM-04': 'AT-DD-PAT-REG-01 v1.2, Item definitions, ITM-04',
  'AT-DD-PAT-REG-01 v1.2, Định nghĩa mục, ITM-01': 'AT-DD-PAT-REG-01 v1.2, Item definitions, ITM-01', 'AT-DD-PAT-REG-01 v1.2, Thông báo': 'AT-DD-PAT-REG-01 v1.2, Messages', 'AT-DD-PAT-REG-01 v1.2, Định nghĩa mục, ITM-05': 'AT-DD-PAT-REG-01 v1.2, Item definitions, ITM-05',
  'AT-DD-PAT-REG-01 v1.2, Xử lý sự kiện, BTN-01 bước 1–2': 'AT-DD-PAT-REG-01 v1.2, Event processing, BTN-01 steps 1–2', 'AT-DD-PAT-REG-01 v1.2, Thông báo, MSG-I001': 'AT-DD-PAT-REG-01 v1.2, Messages, MSG-I001',
  'Khi kiểm trùng email, "An.Nguyen@Example.com" và "an.nguyen@example.com" có coi là cùng một email không?': 'In the duplicate-email check, do "An.Nguyen@Example.com" and "an.nguyen@example.com" count as the same email?',
  'Chúng tôi đề xuất so KHÔNG phân biệt hoa/thường, lưu nguyên như người dùng gõ. Nếu đồng ý, không cần sửa tài liệu khác.': 'We propose a case-INSENSITIVE comparison, storing the email exactly as typed. If you agree, no other document needs to change.',
  'Đồng ý với đề xuất.': 'Agreed with the proposal.', 'Sửa DD v1.3 bước 3; thêm TC-REG-019': 'Update DD v1.3 step 3; add TC-REG-019',
  'Người dùng gõ "090 123 4567" hoặc "090-123-4567" thì báo lỗi hay tự bỏ dấu cách/gạch?': 'If the user types "090 123 4567" or "090-123-4567", do we show an error or remove the spaces/dashes automatically?',
  'Đề xuất báo MSG-E004 (giữ đúng tài liệu hiện tại), thêm chữ gợi ý "Ví dụ: 0901234567" trong ô.': 'We propose showing MSG-E004 (as in the current document) and adding the hint text "Example: 0901234567" in the box.',
  'Báo lỗi. Thêm chữ gợi ý như đề xuất.': 'Show the error. Add the hint text as proposed.', 'Sửa DD (placeholder ITM-03)': 'Update the DD (placeholder of ITM-03)',
  'Ngày sinh bằng đúng ngày hệ thống (trẻ sơ sinh) có hợp lệ không? Có giới hạn tuổi tối đa không?': 'Is a date of birth equal to the system date (a newborn) valid? Is there a maximum age?',
  'Đề xuất: hôm nay hợp lệ (bố mẹ đăng ký cho con); không giới hạn tối đa ở giai đoạn này.': 'Proposal: today is valid (parents register for a child); no maximum in this phase.',
  '"50 ký tự" tính theo ký tự hiển thị hay theo byte? Chữ Việt có dấu nhập từ máy Mac có thể ở dạng tổ hợp (NFD).': 'Does "50 characters" mean displayed characters or bytes? Accented Vietnamese typed on a Mac may arrive in decomposed form (NFD).',
  'Đề xuất: chuẩn hoá NFC rồi đếm ký tự hiển thị; cột DB VARCHAR(50) theo ký tự (utf8mb4/PostgreSQL) nên vừa.': 'Proposal: normalise to NFC, then count displayed characters; the DB column VARCHAR(50) counts characters (utf8mb4/PostgreSQL), so it fits.',
  'Đồng ý.': 'Agreed.', 'Thêm TC-REG-006': 'Add TC-REG-006', 'Thêm TC-REG-008': 'Add TC-REG-008',
  'Email dài hơn 254 ký tự: dùng MSG-E002 hay MSG-E003? Tài liệu chưa nói.': 'Email longer than 254 characters: MSG-E002 or MSG-E003? The document does not say.', 'Đề xuất MSG-E002 ("Email tối đa 254 ký tự.") vì rõ nguyên nhân hơn.': 'We propose MSG-E002 ("Email must be at most 254 characters.") because it states the cause more clearly.', 'Dùng MSG-E002.': 'Use MSG-E002.', 'BrSE C (đã hỏi khách)': 'BrSE C (asked the customer)',
  'Mật khẩu có bỏ khoảng trắng đầu/cuối như ITM-01 không? Có cho ký tự đặc biệt không?': 'Are leading/trailing spaces trimmed from the password as for ITM-01? Are special characters allowed?',
  'Đề xuất KHÔNG trim mật khẩu (khoảng trắng là một phần mật khẩu), cho mọi ký tự in được.': 'We propose NOT trimming the password (a space is part of the password) and allowing every printable character.',
  'Khi ITM-05 đã lỗi MSG-E006, có kiểm tiếp ITM-06 = ITM-05 (MSG-E007) không?': 'When ITM-05 already fails with MSG-E006, do we still check ITM-06 = ITM-05 (MSG-E007)?', 'Đề xuất không: bước 2 chỉ chạy khi bước 1 không có lỗi ở ITM-05, ITM-06.': 'We propose no: step 2 runs only when step 1 found no error in ITM-05 and ITM-06.',
  'MSG-I001 nói "kiểm tra email để kích hoạt", nhưng không tài liệu nào mô tả việc gửi email kích hoạt. Việc gửi email có thuộc phạm vi ticket này không?': 'MSG-I001 says "check your email to activate", but no document describes sending an activation email. Is sending that email in the scope of this ticket?',
  'Theo hợp đồng giai đoạn 1, gửi email không có trong danh sách chức năng. Đề xuất: giai đoạn này đổi MSG-I001 thành "Đăng ký thành công."; gửi email làm CR riêng nếu khách cần.': 'Under the phase 1 contract, sending email is not in the feature list. Proposal: in this phase change MSG-I001 to "Registration successful."; sending email becomes a separate CR if the customer needs it.',
  'Cần gửi email. Bên khách sẽ gửi yêu cầu thay đổi.': 'The email is needed. The customer will send a change request.', 'CR-003 (ước lượng 2,5 MD)': 'CR-003 (estimate 2.5 MD)', 'Chuyển CR': 'Moved to CR',
  'Cao': 'High', 'Trung bình': 'Medium', 'Thấp': 'Low', 'Khách (Tanaka)': 'Customer (Tanaka)', 'Đã đóng': 'Closed', 'Đang chờ': 'Waiting',
  // Test spec
  'Như mong đợi': 'As expected', 'Bảng patient rỗng': 'Table patient is empty', 'Bảng patient rỗng; ngày hệ thống 2026-11-24': 'Table patient is empty; system date 2026-11-24', 'Đã có patient email an.nguyen@example.com': 'A patient with email an.nguyen@example.com exists', 'Tắt DB giữa bước 3 và 4': 'Stop the DB between steps 3 and 4',
  '1. Mở SCR-PAT-REG-01\n2. Nhập dữ liệu\n3. Bấm BTN-01': '1. Open SCR-PAT-REG-01\n2. Enter the data\n3. Click BTN-01', '1. Mở SCR-PAT-REG-01\n2. Nhập dữ liệu\n3. Bấm BTN-01\n4. Xem bảng patient': '1. Open SCR-PAT-REG-01\n2. Enter the data\n3. Click BTN-01\n4. Look at table patient', '1. Mở SCR-PAT-REG-01\n2. Bấm LNK-01': '1. Open SCR-PAT-REG-01\n2. Click LNK-01',
  'BTN-01 bước 3': 'BTN-01 step 3', 'BTN-01 bước 4': 'BTN-01 step 4', 'Bình thường: đủ 7 mục hợp lệ': 'Normal: all 7 items valid', 'Bộ dữ liệu chuẩn D0': 'Standard data set D0', 'Bộ D0': 'Set D0', 'Chuyển SCR-PAT-REG-02, hiện MSG-I001; patient có 1 dòng, status = 0': 'Go to SCR-PAT-REG-02, show MSG-I001; patient has 1 row, status = 0',
  'Bỏ trống tất cả': 'Everything left empty', 'Tất cả rỗng, không tích ITM-07': 'All empty, ITM-07 not ticked', '7 lỗi cùng lúc: E001 × 6 (đúng tên mục) + E009': '7 errors at once: E001 × 6 (with the right item names) + E009', 'Chỉ có khoảng trắng': 'Spaces only', 'MSG-E001 "Họ và tên là bắt buộc."': 'MSG-E001 "Full name is required."',
  'Biên trên: 50 ký tự': 'Upper boundary: 50 characters', 'Biên trên + 1: 51 ký tự': 'Upper boundary + 1: 51 characters', 'Đăng ký thành công': 'Registration succeeds', 'MSG-E002 "Họ và tên tối đa 50 ký tự."': 'MSG-E002 "Full name must be at most 50 characters."', 'Chữ Việt dạng tổ hợp NFD, 50 ký tự hiển thị (QA-004)': 'Vietnamese text in decomposed form (NFD), 50 displayed characters (QA-004)', '"Nguyễn …" 50 ký tự, mã hoá NFD': '"Nguyễn …" 50 characters, NFD-encoded',
  'Sai định dạng: thiếu @': 'Wrong format: no @', 'Quá dài: 255 ký tự (QA-005)': 'Too long: 255 characters (QA-005)', 'MSG-E002 "Email tối đa 254 ký tự."': 'MSG-E002 "Email must be at most 254 characters."', 'Thiếu chữ số: 9 chữ số': 'Too few digits: 9 digits', 'Có dấu gạch (QA-002)': 'With dashes (QA-002)', 'Ngày không có thật': 'A date that does not exist',
  'Biên: bằng ngày hệ thống (QA-003 đang chờ)': 'Boundary: equal to the system date (QA-003 waiting)', 'Theo đề xuất QA-003; chạy lại khi khách trả lời': 'Per the QA-003 proposal; rerun when the customer answers', 'Sau ngày hệ thống': 'After the system date', 'Biên dưới − 1: 7 ký tự': 'Lower boundary − 1: 7 characters', 'abc1234 (cả ITM-06)': 'abc1234 (ITM-06 too)', 'Không có chữ số': 'No digit', 'matkhaudai (cả ITM-06)': 'matkhaudai (ITM-06 too)',
  'Tương quan: khác ITM-05': 'Correlation: different from ITM-05', 'MSG-E007 dưới ITM-06': 'MSG-E007 under ITM-06', 'Không tích đồng ý': 'Agreement not ticked', 'ITM-07 bỏ trống': 'ITM-07 left empty', 'Email trùng y hệt': 'Duplicate email, identical', 'MSG-E005, không thêm dòng': 'MSG-E005, no row added', 'Email trùng khác hoa/thường (QA-001)': 'Duplicate email, different case (QA-001)',
  'Lần 1 (24/11) Fail: đăng ký được (201). Sửa ở BUG-001, chạy lại 25/11 Pass': 'Round 1 (24 Nov) Fail: registration succeeded (201). Fixed in BUG-001, rerun 25 Nov Pass', 'An toàn: mật khẩu lưu dạng băm': 'Security: the password is stored hashed', 'password_hash dạng scrypt$…; không chứa "matkhau123"': 'password_hash looks like scrypt$…; does not contain "matkhau123"',
  'Lỗi DB khi INSERT': 'DB error on INSERT', 'Hộp thoại MSG-E999; log ERROR': 'Dialog MSG-E999; ERROR log', 'Môi trường dev chưa giả lập được lỗi DB — chờ IT test': 'The dev environment cannot simulate a DB error yet — wait for IT', 'Chuyển màn hình': 'Screen transition', 'Lab chỉ có API, không có giao diện — kiểm ở IT': 'The lab has only an API, no UI — check in IT',
  // Danh sách lỗi
  'Đăng ký được email đã có khi khác hoa/thường': 'An existing email can be registered again with different upper/lower case', '1. Có patient an.nguyen@example.com\n2. Đăng ký với An.Nguyen@Example.com': '1. Patient an.nguyen@example.com exists\n2. Register with An.Nguyen@Example.com', '201, tạo patient thứ hai': '201, a second patient is created',
  'kho.demEmail so sánh === phân biệt hoa/thường': 'kho.demEmail compares with ===, which is case-sensitive', 'Lỗi code (không làm theo QA-001)': 'Code error (did not follow QA-001)', 'Đã đóng (retest Pass 25/11)': 'Closed (retest Pass 25 Nov)',
  // Ước lượng
  'Đọc DD 4 màn hình, lập Q&A': 'Read the DDs of 4 screens, write the Q&A', 'Phụ thuộc chất lượng DD': 'Depends on the quality of the DD', 'Họp làm rõ với BrSE, cập nhật Q&A': 'Clarification meeting with the BrSE, update the Q&A', 'SCR-APT-LIST-01 danh sách: tìm kiếm, phân trang — backend': 'SCR-APT-LIST-01 list: search, paging — backend', 'Lọc theo bác sĩ + ngày': 'Filter by doctor + date',
  'SCR-APT-ADD-01 thêm lịch — backend (kiểm trùng giờ)': 'SCR-APT-ADD-01 add appointment — backend (time clash check)', 'Rủi ro: quy tắc trùng giờ chưa rõ': 'Risk: the time clash rule is not clear yet', 'SCR-APT-EDIT-01 sửa lịch — backend + frontend': 'SCR-APT-EDIT-01 edit appointment — backend + frontend', 'Dùng lại form thêm': 'Reuses the add form', 'SCR-APT-DTL-01 chi tiết + huỷ lịch — backend + frontend': 'SCR-APT-DTL-01 details + cancel — backend + frontend',
  'Viết test case UT (≈ 60 case) + checklist': 'Write UT test cases (≈ 60 cases) + checklist', 'Chạy UT, chụp evidence, ghi kết quả': 'Run UT, capture evidence, record results', 'Evidence chiếm thời gian hơn bạn nghĩ': 'Evidence takes longer than you think', 'Sửa lỗi UT + chạy lại': 'Fix UT bugs + rerun', 'Tự review + nhận review, sửa theo nhận xét': 'Self-review + review by others, fix the comments', 'Cập nhật tài liệu (DD nếu có sửa theo Q&A), báo cáo': 'Update documents (the DD if the Q&A changed it), report',
  // Báo cáo ngày
  '2026-11-25 (Thứ Tư)': '2026-11-25 (Wednesday)', 'Dev A — nhóm Đăng ký (dự án Phòng khám An Tâm)': 'Dev A — Registration team (An Tam Clinic project)',
  '1. AT-123 Đăng ký bệnh nhân: sửa BUG-001 (email trùng khác hoa/thường), chạy lại 20/20 UT Pass\n2. Điền test spec + evidence TC-REG-001…022\n3. Cập nhật Q&A: QA-001/004/005/006/007 đã đóng': '1. AT-123 Patient registration: fixed BUG-001 (duplicate email with different case), reran 20/20 UT Pass\n2. Filled in the test spec + evidence TC-REG-001…022\n3. Updated the Q&A: QA-001/004/005/006/007 closed',
  'AT-123: 85 % (kế hoạch hôm nay 90 %) — chậm 0,5 MD': 'AT-123: 85 % (planned 90 % today) — 0.5 MD behind', 'Kế hoạch 12 h · Thực tế 13,5 h · Còn lại ước 3 h': 'Planned 12 h · Actual 13.5 h · Remaining, estimated 3 h',
  '1. QA-003 (ngày sinh = hôm nay) chưa có trả lời, hạn 26/11 — TC-REG-012 tạm chạy theo đề xuất\n2. QA-008 chuyển CR-003 (gửi email kích hoạt) — chờ PM xác nhận có đưa vào sprint này không\n3. TC-REG-021 Blocked: dev chưa giả lập được lỗi DB': '1. QA-003 (date of birth = today) has no answer yet, due 26 Nov — TC-REG-012 runs on the proposal for now\n2. QA-008 moved to CR-003 (send activation email) — waiting for the PM to confirm whether it goes into this sprint\n3. TC-REG-021 Blocked: dev cannot simulate a DB error yet',
  'Nhờ Leader B nhắc khách QA-003 trong buổi họp sáng 26/11 với BrSE': 'Please could Leader B remind the customer about QA-003 in the 26 Nov morning meeting with the BrSE',
  '1. Gửi PR AT-123 để review (sáng)\n2. Sửa theo nhận xét review\n3. Bắt đầu AT-124 (đăng nhập): đọc DD, lập Q&A': '1. Open the PR for AT-123 for review (morning)\n2. Fix the review comments\n3. Start AT-124 (login): read the DD, write the Q&A',
};

const VIET = /[ăđơưảạẻẽẹỉĩịỏọủũụỷỹỵấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữựáàãéèêíìóòõôúùýâ]/i;
/** Một ô hoặc một câu của tài liệu mẫu, bản tiếng Anh. */
export function dich(o) {
  if (typeof o !== 'string') return o;
  if (Object.hasOwn(DICH, o)) return DICH[o];
  const hai = o.match(/^([^/]+) \/ ([^/]+)$/); // tiêu đề "Việt / Anh"
  if (hai && VIET.test(hai[1]) && !VIET.test(hai[2])) return hai[2];
  if (VIET.test(o.replace(/Nguyễn/g, '')) && !o.startsWith('=')) throw new Error(`agile-teamwork/_mau-en.mjs: chưa có bản tiếng Anh của "${o}"`);
  return o;
}
export const ngu = (b, en) => (en ? { ...b, cot: b.cot.map(dich), hang: b.hang.map((h) => h.map(dich)), ...(b.ghiChu ? { ghiChu: dich(b.ghiChu) } : {}) } : b);
