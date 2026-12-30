import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Lỗi đúng ô~Errors in the right field",
    "Trang mượn chuyển về danh sách khi số ngày bằng 0. Nhân viên không biết cần sửa ô nào.~The form redirects with zero days. Staff cannot see which input needs correction.",
    "Sửa submit để trả form khi có lỗi và redirect:/loans khi hợp lệ. Chạy mvn test, xem cả hai ô báo lỗi.~Fix submit to return form on errors and redirect:/loans on success. Run mvn test and inspect both error fields.",
    ["days=0 cho MIN cạnh ô days.~days=0 gives MIN next to days.","DeskTest kiểm ngày, tên và lượt hợp lệ.~DeskTest checks days, label and success."],
    "Chuyển hướng khi sai làm mất lỗi của lượt POST.~Redirecting on failure loses POST errors.",
    "Flash attributes giữ dữ liệu qua redirect nhưng cần thêm trạng thái.~Flash attributes preserve state across redirects but need extra storage.", /^OBS /, "lab"),
    concept: "BindingResult giữ lỗi để mẫu Thymeleaf hiển thị cạnh từng ô.~BindingResult preserves errors for Thymeleaf to display next to each field.",
    guide: ["Trang mượn chuyển về danh sách khi số ngày bằng 0. Nhân viên không biết cần sửa ô nào.~The form redirects with zero days. Staff cannot see which input needs correction.","Tên trống nhưng số ngày đúng thì sao?~What if the name is blank but days are valid?","DeskTest kiểm ngày, tên và lượt hợp lệ.~DeskTest checks days, label and success.","Desk nhận lỗi ngay sau Loan.~Desk receives errors directly after Loan.","days=0 cho MIN cạnh ô days.~days=0 gives MIN next to days."],
    secondMistake: "Chỉ kiểm days để lọt tên trống.~Checking days alone accepts blank labels.",
    projectKey: "196" },
  { ...spring(
    "Thẻ có tên đặc biệt~Labels with markup",
    "Quầy ghép đầu trang chung với tên thiết bị do người dùng nhập. Tên có dấu ngoặc nhọn đang bị hiểu là HTML.~The desk combines a shared header with a user-entered label. Angle brackets are interpreted as HTML.",
    "Sửa card.html để giữ banner từ parts.html và hiển thị nguyên văn tên. Chạy mvn test, so hai đoạn HTML.~Fix card.html to retain the banner from parts.html and display the literal label. Run mvn test and compare the rendered HTML.",
    ["Tên Lens có dấu ngoặc được hiển thị như văn bản.~Angle brackets around Lens appear as text.","DeskTest kiểm header và ký tự đã thoát.~DeskTest checks the header and escaped characters."],
    "th:utext đưa thẻ người dùng vào HTML.~th:utext inserts user markup into the document.",
    "Nếu cần định dạng, đặt thẻ cố định trong mẫu để tách dữ liệu khỏi cấu trúc.~For formatting, use static markup to separate data from structure.", /^OBS /, "lab"),
    concept: "Fragment dùng lại cấu trúc chung, còn th:text hiển thị văn bản có thoát ký tự.~Fragments reuse markup while th:text escapes displayed text.",
    guide: ["Quầy ghép đầu trang chung với tên thiết bị do người dùng nhập. Tên có dấu ngoặc nhọn đang bị hiểu là HTML.~The desk combines a shared header with a user-entered label. Angle brackets are interpreted as HTML.","Tên có thẻ b nên hiện chữ hay in đậm?~Should b appear literally or in bold?","DeskTest kiểm header và ký tự đã thoát.~DeskTest checks the header and escaped characters.","Desk đưa label vào Model cho card.html.~Desk supplies label to the card template.","Tên Lens có dấu ngoặc được hiển thị như văn bản.~Angle brackets around Lens appear as text."],
    secondMistake: "Xóa banner làm mất đầu trang dùng chung.~Removing the banner drops the shared header.",
    projectKey: "196b" }
]);
