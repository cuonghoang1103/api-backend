// Tổng hợp ghi chú đã gắn nhãn từ 5 buổi phỏng vấn: tách sự thật và vật chứng khỏi ý kiến.
const sessions = [
  {
    id: 'P1', interviewerWords: 140, userWords: 490,
    lines: [
      { claim: 'deadlines', text: '[FACT] Lỡ hạn nộp lab 3 tối thứ Ba tuần rồi vì tin nhắn chìm trong nhóm Zalo' },
      { claim: 'workaround', text: '[ARTIFACT] Cho xem tờ giấy note vàng dán mép laptop ghi 4 hạn nộp' },
      { claim: 'workaround', text: '[QUOTE] "Kỳ trước mình cài hai app lịch rồi gỡ cả hai sau 3 ngày"' },
      { claim: 'ai_coach', text: '[OPINION] "Trợ lý học tập AI nghe hay đấy"' },
    ],
  },
  {
    id: 'P2', interviewerWords: 115, userWords: 430,
    lines: [
      { claim: 'workaround', text: '[FACT] Chép 6 ngày kiểm tra từ LMS vào tin nhắn tự gửi và ghim lên đầu' },
      { claim: 'workaround', text: '[ARTIFACT] Cho xem khung tự nhắn tin lưu ảnh chụp đề cương các môn' },
      { claim: 'workaround', text: '[QUOTE] "Mở LMS trên điện thoại phải đăng nhập bốn bước nên mình chụp ảnh cho nhanh"' },
      { claim: 'workaround', text: '[INTERPRETATION] Bước đăng nhập rườm rà đẩy sinh viên rời khỏi cổng trường' },
    ],
  },
  {
    id: 'P3', interviewerWords: 280, userWords: 320,
    lines: [
      { claim: null, text: '[OPINION] "Ừ chắc chắn mình sẽ tải app nhắc hạn nộp"' },
      { claim: 'ai_coach', text: '[OPINION] "Có chế độ tối với tóm tắt AI thì tuyệt"' },
      { claim: null, text: '[FACT] Mở Google Calendar mỗi tối Chủ nhật để xem lịch trực câu lạc bộ' },
    ],
  },
  {
    id: 'P4', interviewerWords: 130, userWords: 470,
    lines: [
      { claim: 'deadlines', text: '[FACT] Nộp slide nhóm trễ 2 tiếng tuần rồi vì bỏ sót tin nhắn gọi tên trong chat' },
      { claim: 'workaround', text: '[ARTIFACT] Cho xem bảng Google Sheet chung có các ô tô đỏ' },
      { claim: 'workaround', text: '[QUOTE] "Qua tuần 4 chẳng ai cập nhật bảng nữa, cả nhóm chỉ hoảng lên trong chat"' },
      { claim: 'ai_coach', text: '[OPINION] "Có trợ lý AI chắc sẽ đỡ hơn"' },
    ],
  },
  {
    id: 'P5', interviewerWords: 120, userWords: 460,
    lines: [
      { claim: 'deadlines', text: '[FACT] Lỡ một bài kiểm tra tháng trước vì giảng viên báo đổi giờ trong nhóm chat' },
      { claim: 'deadlines', text: '[QUOTE] "Cứ không hiện thông báo trên điện thoại là mình quên luôn"' },
      { claim: 'deadlines', text: '[INTERPRETATION] Hạn nộp nằm rải rác giữa LMS và nhóm chat khiến sinh viên sót bài' },
    ],
  },
];

const claims = [
  { id: 'deadlines', topic: 'mất hạn nộp giữa nhóm chat và LMS' },
  { id: 'workaround', topic: 'chữa cháy thủ công (giấy note, tự nhắn, sheet)' },
  { id: 'ai_coach', topic: 'muốn trợ lý AI hoặc tóm tắt bài' },
];

const counts = { FACT: 0, QUOTE: 0, ARTIFACT: 0, OPINION: 0, INTERPRETATION: 0 };
const claimStats = Object.fromEntries(
  claims.map((c) => [c.id, { FACT: 0, ARTIFACT: 0, OPINION: 0 }])
);
const overTalk = [];

for (const s of sessions) {
  const ratio = Math.round((s.interviewerWords / (s.interviewerWords + s.userWords)) * 100);
  if (ratio > 30) overTalk.push(`${s.id} (${ratio}%)`);
  for (const { claim, text } of s.lines) {
    const m = text.match(/^\[(FACT|QUOTE|ARTIFACT|OPINION|INTERPRETATION)\]/);
    if (!m) continue;
    const tag = m[1];
    counts[tag]++;
    if (claim && claimStats[claim] && tag in claimStats[claim]) {
      claimStats[claim][tag]++;
    }
  }
}

console.log(`Số buổi: ${sessions.length} | buổi nói quá 30%: ${overTalk.join(', ') || 'không có'}`);
console.log(
  `Số dòng theo nhãn: [FACT] ${counts.FACT}, [QUOTE] ${counts.QUOTE}, [ARTIFACT] ${counts.ARTIFACT}, [OPINION] ${counts.OPINION}, [INTERPRETATION] ${counts.INTERPRETATION}`
);

for (const c of claims) {
  const st = claimStats[c.id];
  const status = st.FACT + st.ARTIFACT >= 2 ? 'đã kiểm chứng' : 'mới là ý kiến (chưa làm vội)';
  console.log(
    `Nhận định: ${c.topic.padEnd(46)} | sự thật: ${st.FACT}, vật chứng: ${st.ARTIFACT}, ý kiến: ${st.OPINION} | kết luận: ${status}`
  );
}
