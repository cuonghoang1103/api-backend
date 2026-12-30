import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Trang mượn dưới tải~Checkout page under load",
    "Quầy đã lưu phiếu ở chương 6. Khi mở danh sách, mỗi tên máy lại phát sinh một truy vấn.~The desk now stores loans. Every label lookup adds a query on the list screen.",
    "Sửa JPQL để lấy hai phiếu đầu cùng thiết bị trong một câu. Giữ kiểm tra từ chối lượt mượn trùng.~Fix JPQL to load the first two loans and their devices in one query. Preserve duplicate rejection.",
    ["Hai mã Mic và Lens xuất hiện trong một truy vấn. Lượt mượn trùng giữ số phiếu ở 1.~Mic and Lens appear in one query. The duplicate attempt leaves one ticket.","page đặt lại bộ đếm sau khi nạp dữ liệu. occupied thử mượn hai lần.~page resets the counter after setup. occupied attempts a second checkout."],
    "JOIN thường vẫn để proxy tải riêng hai tên.~An ordinary join still leaves two separate proxy loads.",
    "Projection phù hợp danh sách chỉ đọc nhưng đổi hợp đồng repository.~A projection suits read-only lists but changes the repository contract.",
    /^OBS /,
    "lab"),
    concept: "Hibernate Statistics đếm câu lệnh được chuẩn bị trong phiên thử.~Hibernate Statistics counts prepared statements in the test.",
    guide: ["Quầy đã lưu phiếu ở chương 6. Khi mở danh sách, mỗi tên máy lại phát sinh một truy vấn.~The desk now stores loans. Every label lookup adds a query on the list screen.","Bạn dự đoán bao nhiêu câu khi đọc hai tên?~How many statements will two label reads need?","page đặt lại bộ đếm sau khi nạp dữ liệu. occupied thử mượn hai lần.~page resets the counter after setup. occupied attempts a second checkout.","Loans tìm phiếu, Desk đọc tên qua liên kết device.~Loans retrieves tickets and Desk reads names through device.","Hai mã Mic và Lens xuất hiện trong một truy vấn. Lượt mượn trùng giữ số phiếu ở 1.~Mic and Lens appear in one query. The duplicate attempt leaves one ticket."] }
]);
