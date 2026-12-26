// chay/2-vi.mjs — Kiểm bằng chứng persona và câu Job Story (bản tiếng Việt)
const personas = [
  {
    name: 'Persona A (tự bịa)',
    traits: [
      { label: '21 tuổi, thích cà phê sữa đá và nhạc lo-fi', participants: [] },
      { label: 'Dùng MacBook Air và hay xem TikTok công nghệ', participants: [] },
      { label: 'Thích ứng dụng ghi chú hiện đại, mượt mắt', participants: ['P2'] },
      { label: 'Mơ làm việc ở tập đoàn công nghệ lớn', participants: [] }
    ]
  },
  {
    name: 'Persona B (từ dữ liệu)',
    traits: [
      { label: 'Theo 4 đến 5 môn rải khắp LMS, Zalo và email', participants: ['P1', 'P3', 'P4', 'P5'] },
      { label: 'Chữa cháy thủ công bằng cách chép lịch hoặc chụp màn hình', participants: ['P1', 'P4'] },
      { label: 'Xem lịch một tay trên điện thoại trước giờ vào lớp', participants: ['P3', 'P4', 'P5'] },
      { label: 'Cần xem trọng số điểm trước khi nộp bài cuối', participants: ['P1', 'P5'] }
    ]
  }
];

console.log('Kiểm bằng chứng persona (mỗi đặc điểm cần ít nhất 2 người):');
for (const p of personas) {
  const backed = p.traits.filter((t) => new Set(t.participants).size >= 2).length;
  const pct = p.traits.length ? Math.round((backed / p.traits.length) * 100) : 0;
  const verdict = p.traits.length > 0 && backed === p.traits.length ? 'Đạt' : 'Chưa đạt (thiếu người chứng minh)';
  console.log(`  ${p.name.padEnd(24)} có nguồn: ${backed}/${p.traits.length} (${String(pct).padStart(3)}%)   Kết quả: ${verdict}`);
}

const uiLeakWords = /(?<![\p{L}\p{N}])(button|dropdown|modal|sidebar|tab|dark mode|widget|calendar grid|filter bar|icon|nút|thanh bên|hộp thoại|lưới lịch|bộ lọc|chế độ tối)(?![\p{L}\p{N}])/iu;
const vagueOutcome = /(?<![\p{L}\p{N}])(enjoy|be happy|feel good|nice ui|better experience|thấy thích|đẹp hơn|đẹp mắt|hài lòng|trải nghiệm tốt hơn)(?![\p{L}\p{N}])/iu;

function lintJobStory(job) {
  const issues = [];
  if (!/^(When|Khi)\s+.{10,}/i.test(job.when)) issues.push('thiếu tình huống cụ thể');
  if (!/^(I want to|tôi muốn)\s+.{8,}/i.test(job.want)) issues.push('thiếu động lực');
  if (uiLeakWords.test(job.want)) issues.push('lọt tên giao diện ở vế muốn');
  if (!/^(so I can|để)\s+.{8,}/i.test(job.so)) issues.push('thiếu kết quả');
  else if (vagueOutcome.test(job.so)) issues.push('kết quả quá mơ hồ');
  return issues;
}

const jobs = [
  {
    label: 'Job Story 1 (yếu)',
    when: 'Khi mở ứng dụng',
    want: 'tôi muốn bấm tab lưới lịch có thanh bên chế độ tối',
    so: 'để thấy thích giao diện'
  },
  {
    label: 'Job Story 2 (mạnh)',
    when: 'Khi giảng viên đăng bài kiểm tra trên LMS hoặc nhóm chat',
    want: 'tôi muốn thấy mọi việc đến hạn trong 72 giờ tới theo thứ tự gần nhất trước',
    so: 'để nộp đúng hạn mà không phải mở ba ứng dụng mỗi tối'
  }
];

console.log('');
console.log('Kiểm câu Job Story (Khi / tôi muốn / để):');
for (const j of jobs) {
  const issues = lintJobStory(j);
  const status = issues.length === 0 ? 'Đạt' : `Chưa đạt (${issues.join(', ')})`;
  console.log(`  ${j.label.padEnd(24)} Kết quả: ${status}`);
}
