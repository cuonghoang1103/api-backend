// chay/1-vi.mjs — Gom nhóm affinity map: so tổng số thẻ với số người khác nhau (bản tiếng Việt)
const notes = [
  { id: 'N01', p: 'P1', cluster: 'Hạn nộp chia lẻ ở 3 cổng', text: 'Tối Chủ nhật nào cũng mở LMS, Zalo và email để chép hạn nộp vào Notion.' },
  { id: 'N02', p: 'P2', cluster: 'Giao diện tối và màu nhấn riêng', text: 'Muốn giao diện tím neon kèm biểu tượng thanh bên chuyển động.' },
  { id: 'N03', p: 'P2', cluster: 'Giao diện tối và màu nhấn riêng', text: 'Hỏi thêm ảnh bìa hồ sơ và bộ chọn phông chữ riêng.' },
  { id: 'N04', p: 'P3', cluster: 'Hạn nộp chia lẻ ở 3 cổng', text: 'Lỡ bài kiểm tra 10% vì chỉ đăng trong mục thông báo môn.' },
  { id: 'N05', p: 'P4', cluster: 'Hạn nộp chia lẻ ở 3 cổng', text: 'Chụp màn hình bảng đề cương rồi ghim ra màn hình máy tính.' },
  { id: 'N06', p: 'P2', cluster: 'Giao diện tối và màu nhấn riêng', text: 'Nói thích ứng dụng cho tự chỉnh độ bo góc từng thẻ.' },
  { id: 'N07', p: 'P1', cluster: 'Không rõ ai phụ trách phần việc nào', text: 'Hai bạn làm trùng form đăng nhập vì bảng Trello không được cập nhật.' },
  { id: 'N08', p: 'P5', cluster: 'Hạn nộp chia lẻ ở 3 cổng', text: 'Quên giờ nộp bài thực hành tính theo múi giờ UTC thay vì giờ địa phương.' },
  { id: 'N09', p: 'P3', cluster: 'Không rõ ai phụ trách phần việc nào', text: 'Nhắn nhóm lúc 11 giờ đêm để hỏi ai giữ bộ slide thuyết trình.' },
  { id: 'N10', p: 'P2', cluster: 'Giao diện tối và màu nhấn riêng', text: 'Thấy giao diện xám đơn giản hơi chán khi ngồi học lâu.' },
  { id: 'N11', p: 'P4', cluster: 'Không rõ ai phụ trách phần việc nào', text: 'Tự theo dõi ai xong phần nào bằng một tệp Google Sheet ghim sẵn.' },
  { id: 'N12', p: 'P5', cluster: 'Tiêu chí chấm giấu sâu trong thư mục', text: 'Bấm qua 4 lớp thư mục mới xem được trọng số điểm trước lúc nộp.' },
  { id: 'N13', p: 'P2', cluster: 'Giao diện tối và màu nhấn riêng', text: 'Nhắc lại chuyện làm kho giao diện ngay cuối buổi phỏng vấn.' },
  { id: 'N14', p: 'P1', cluster: 'Tiêu chí chấm giấu sâu trong thư mục', text: 'Tải nhầm bản tiêu chí chấm điểm từ học kỳ trước.' },
  { id: 'N15', p: 'P4', cluster: 'Xem lịch bằng điện thoại trước giờ', text: 'Mở lịch trên xe buýt bằng một tay, các liên kết nhỏ rất khó bấm.' },
  { id: 'N16', p: 'P3', cluster: 'Xem lịch bằng điện thoại trước giờ', text: 'Phải phóng to tệp lịch PDF trên điện thoại ngay trước cửa giảng đường.' },
  { id: 'N17', p: 'P5', cluster: 'Không rõ ai phụ trách phần việc nào', text: 'Không ai phát hiện nhánh gộp bị lỗi cho tới 2 giờ trước buổi demo.' },
  { id: 'N18', p: 'P5', cluster: 'Xem lịch bằng điện thoại trước giờ', text: 'Xem số phòng học trên điện thoại ngoài hành lang lúc đang đeo ba lô.' }
];

const totalParticipants = new Set(notes.map((n) => n.p)).size;
const groups = new Map();

for (const n of notes) {
  if (!groups.has(n.cluster)) groups.set(n.cluster, { cluster: n.cluster, count: 0, people: new Set() });
  const g = groups.get(n.cluster);
  g.count += 1;
  g.people.add(n.p);
}

const rows = [...groups.values()].map((g) => {
  const reach = g.people.size;
  const pct = Math.round((reach / totalParticipants) * 100);
  const perPersonMax = Math.max(...[...g.people].map((p) => notes.filter((n) => n.cluster === g.cluster && n.p === p).length));
  const dominated = perPersonMax / g.count > 0.5 || reach < 2;
  return { ...g, reach, pct, dominated };
});

console.log(`Tổng số thẻ: ${notes.length} | Số người tham gia: ${totalParticipants}`);
console.log('');
console.log('Xếp theo tổng số thẻ (dễ bị lệch):');
[...rows]
  .sort((a, b) => b.count - a.count || b.reach - a.reach)
  .forEach((r, i) => {
    const flag = r.dominated ? '  [Cảnh báo: lệch 1 người]' : '';
    console.log(`  ${i + 1}. ${r.cluster.padEnd(38)} ${String(r.count).padStart(2)} thẻ   ${r.reach}/${totalParticipants} người (${String(r.pct).padStart(3)}%)${flag}`);
  });

console.log('');
console.log('Xếp theo số người khác nhau (ưu tiên bằng chứng):');
[...rows]
  .sort((a, b) => b.reach - a.reach || b.count - a.count)
  .forEach((r, i) => {
    const status = r.reach >= 3 ? 'Ưu tiên' : r.reach === 2 ? 'Theo dõi' : 'Tạm gác';
    console.log(`  ${i + 1}. ${r.cluster.padEnd(38)} ${r.reach}/${totalParticipants} người (${String(r.pct).padStart(3)}%)   ${String(r.count).padStart(2)} thẻ   Mức: ${status}`);
  });
