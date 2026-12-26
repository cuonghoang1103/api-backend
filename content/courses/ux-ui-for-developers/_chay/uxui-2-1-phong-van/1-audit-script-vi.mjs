// Soát hai kịch bản phỏng vấn 20 phút giả định theo quy tắc The Mom Test (chỉ dùng thư viện chuẩn của Node).
// Số từ interviewerWords và participantWords dưới đây là số minh hoạ tự đặt, không đo từ phỏng vấn thật.
const RULES = [
  { name: 'future', re: /nếu mình làm|sẽ dùng|sẽ trả|sẽ giới thiệu|bạn có hay|bạn có thường|thêm tính năng gì/i },
  { name: 'compliment', re: /hay không|nhìn gọn|hữu ích không/i },
  { name: 'leading', re: /có ghét|có thấy phiền|có thấy bực/i },
];
const PAST_ANCHOR = /tuần rồi|lần gần nhất|kể mình nghe|cho mình xem|đã làm gì|bằng cách nào|từng/i;

const scripts = [
  {
    name: 'Kịch bản hỏng',
    questions: [
      { min: 4, text: 'Bạn thấy ý tưởng app nhắc hạn nộp cho sinh viên này hay không?' },
      { min: 4, text: 'Nếu mình làm app này, bạn sẽ dùng mỗi ngày chứ?' },
      { min: 3, text: 'Bạn có ghét cảnh lỡ hạn bài lab trong nhóm chat không?' },
      { min: 3, text: 'Màn hình tổng quan này nhìn gọn và hữu ích không?' },
      { min: 3, text: 'Bạn sẽ trả 30.000 đồng mỗi tháng cho lời nhắc AI chứ?' },
      { min: 3, text: 'Bạn sẽ giới thiệu app này cho bạn cùng lớp chứ?' },
    ],
    interviewerWords: 310,
    participantWords: 190,
  },
  {
    name: 'Kịch bản Mom Test',
    questions: [
      { min: 2, text: 'Tuần rồi bạn theo dõi hạn nộp các môn bằng cách nào?' },
      { min: 4, text: 'Kể mình nghe lần gần nhất bạn nộp trễ hoặc suýt trễ bài.' },
      { min: 4, text: 'Ngay lúc phát hiện sắp đến hạn, bạn đã làm gì?' },
      { min: 4, text: 'Cho mình xem tờ ghi chú, app hoặc đoạn chat bạn đang dùng hôm nay.' },
      { min: 3, text: 'Trong tháng qua bạn từng thử cách nào để khắc phục chuyện này chưa?' },
      { min: 3, text: 'Còn ai trong lớp xử lý việc này khác bạn để mình hỏi thăm không?' },
    ],
    interviewerWords: 125,
    participantWords: 455,
  },
];

for (const s of scripts) {
  let future = 0, compliment = 0, leading = 0, pastAnchored = 0;
  for (const q of s.questions) {
    if (RULES[0].re.test(q.text)) future++;
    if (RULES[1].re.test(q.text)) compliment++;
    if (RULES[2].re.test(q.text)) leading++;
    if (PAST_ANCHOR.test(q.text)) pastAnchored++;
  }
  const totalMin = s.questions.reduce((sum, q) => sum + q.min, 0);
  const talkPct = Math.round((s.interviewerWords / (s.interviewerWords + s.participantWords)) * 100);
  const badFlags = future + compliment + leading;
  const verdict = badFlags === 0 && pastAnchored >= 4 && talkPct <= 30 ? 'đạt' : 'chưa đạt';
  console.log(
    `${s.name.padEnd(18)} ${totalMin} phút | câu neo quá khứ: ${pastAnchored}/6 | bẫy: ${badFlags} (tương lai: ${future}, xin khen: ${compliment}, dẫn dắt: ${leading}) | tỉ lệ bạn nói: ${talkPct}% | ${verdict}`
  );
}
