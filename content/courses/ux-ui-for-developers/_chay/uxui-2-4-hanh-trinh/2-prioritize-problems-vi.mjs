// Chấm điểm ưu tiên theo công thức (Mức nghiêm trọng x Tần suất) / Công sức và kiểm câu HMW (VI).
const candidates = [
  { id: 'P1', label: 'Bước 3: form xoá sạch cả 4 mã SV khi sai 1 ô',         severity: 4, frequency: 4, effortDays: 1.5 },
  { id: 'P2', label: 'Bước 2: thiếu bộ lọc khung giờ giữa các phòng',         severity: 4, frequency: 5, effortDays: 3.0 },
  { id: 'P3', label: 'Bước 4: màn xác nhận chung chung, thiếu mã chia sẻ',    severity: 2, frequency: 2, effortDays: 1.0 },
  { id: 'P4', label: 'Thẻ phòng: đánh bóng hiệu ứng di chuột và chế độ tối',  severity: 1, frequency: 0, effortDays: 2.0 },
];

const vi = (n, d = 2) => n.toFixed(d).replace('.', ',');

const ranked = candidates
  .map((c) => ({ ...c, score: (c.severity * c.frequency) / c.effortDays }))
  .sort((a, b) => b.score - a.score);

console.log('Hạng  Mã   Điểm   NT x TS / Ngày  Ứng viên');
ranked.forEach((c, i) => {
  console.log(
    `#${i + 1}    ${c.id}  ${vi(c.score, 2).padStart(5)}   ${c.severity} x ${c.frequency} / ${vi(c.effortDays, 1)}     ${c.label}`
  );
});

const bannedWidgets = /\b(dropdowns?|modals?|popups?|chatbots?|tooltips?|sliders?|buttons?|redesign)\b/i;
const bannedAi = /\bAI\b/;
const tooBroad = /(tốt hơn|hay hơn|đẹp hơn)/i;
const hmws = [
  'Làm sao để việc đặt phòng tốt hơn?',
  'Làm sao để thêm chatbot AI và tooltip regex cho mã sinh viên?',
  'Làm sao để một nhóm xác nhận bốn thành viên mà không mất dữ liệu khi gõ nhầm một mã?',
];

console.log('---');
for (const q of hmws) {
  const words = q.trim().split(/\s+/).length;
  let verdict = 'Vừa tầm: rõ điểm đau và vẫn mở';
  if (bannedWidgets.test(q) || bannedAi.test(q)) verdict = 'Quá hẹp: gài sẵn giải pháp';
  else if (tooBroad.test(q) || words < 9) verdict = 'Quá rộng: chưa nêu điểm đau cụ thể';
  console.log(`[${verdict}] ${q}`);
}
