// chay/2-vi.mjs — Phân loại lỗi Vòng 1 và đối chiếu chỉ số giữa Vòng 1 với Vòng 2
const issuesR1 = [
  { id: 'I1', desc: 'Bỏ sót nút Tiếp tục màu xám mờ', severity: 4, freq: 4 },
  { id: 'I2', desc: 'Bất ngờ vì VAT chỉ hiện ở bước cuối', severity: 4, freq: 5 },
  { id: 'I3', desc: 'Nhập mã sai im lặng, không báo lý do', severity: 3, freq: 3 },
  { id: 'I4', desc: 'Không đổi gói được nếu không bấm Quay lại', severity: 3, freq: 4 },
  { id: 'I5', desc: 'Hỏi liên kết Câu hỏi thường gặp có bấm được không', severity: 1, freq: 1 },
];

const scored = issuesR1
  .map((x) => ({
    ...x,
    score: x.severity * x.freq,
    action: x.severity === 4 || x.severity * x.freq >= 9 ? 'Sửa trước V2' : 'Để sau',
  }))
  .sort((a, b) => b.score - a.score);

console.log('Phân loại Vòng 1 (ưu tiên = mức nghiêm trọng x tần suất, tối đa 4 x 5 = 20)');
console.log('Mã  Mức  Gặp  Điểm  Quyết định      Vấn đề');
for (const x of scored) {
  console.log(
    `${x.id}   ${x.severity}   ${x.freq}/5   ${String(x.score).padStart(2)}   ${x.action.padEnd(14)}  ${x.desc}`
  );
}

// Nhật ký từng người tham gia (3 tác vụ trong luồng thanh toán cuối khoá)
const round1 = [
  { task: 'T1 Chọn gói',            runs: [{ status: 'pass', sec: 18 }, { status: 'pass', sec: 22 }, { status: 'hesitate', sec: 31 }, { status: 'pass', sec: 19 }, { status: 'pass', sec: 24 }] },
  { task: 'T2 Nhập mã giảm giá',    runs: [{ status: 'fail', sec: 95 }, { status: 'hesitate', sec: 68 }, { status: 'fail', sec: 84 }, { status: 'fail', sec: 90 }, { status: 'hesitate', sec: 61 }] },
  { task: 'T3 Xác nhận thanh toán', runs: [{ status: 'fail', sec: 72 }, { status: 'fail', sec: 64 }, { status: 'hesitate', sec: 58 }, { status: 'pass', sec: 41 }, { status: 'fail', sec: 77 }] },
];

const round2 = [
  { task: 'T1 Chọn gói',            runs: [{ status: 'pass', sec: 16 }, { status: 'pass', sec: 19 }, { status: 'pass', sec: 20 }, { status: 'pass', sec: 17 }, { status: 'pass', sec: 21 }] },
  { task: 'T2 Nhập mã giảm giá',    runs: [{ status: 'pass', sec: 24 }, { status: 'pass', sec: 29 }, { status: 'hesitate', sec: 34 }, { status: 'pass', sec: 26 }, { status: 'pass', sec: 28 }] },
  { task: 'T3 Xác nhận thanh toán', runs: [{ status: 'pass', sec: 27 }, { status: 'pass', sec: 31 }, { status: 'pass', sec: 25 }, { status: 'hesitate', sec: 38 }, { status: 'pass', sec: 29 }] },
];

const median = (arr) => {
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

const summarize = (runs) => {
  const done = runs.filter((r) => r.status !== 'fail').length;
  return {
    rate: Math.round((done / runs.length) * 100),
    med: median(runs.map((r) => r.sec)),
  };
};

console.log('');
console.log('Đối chiếu Vòng 1 (5 người) và Vòng 2 (5 người mới)');
console.log('Tác vụ                  Xong V1  Xong V2  Trung vị V1  Trung vị V2  Thụt lùi?');
for (let i = 0; i < round1.length; i++) {
  const a = summarize(round1[i].runs);
  const b = summarize(round2[i].runs);
  const reg = b.rate < a.rate || b.med > a.med ? 'Có' : 'Không';
  console.log(
    `${round1[i].task.padEnd(23)} ${String(a.rate).padStart(6)}%  ${String(b.rate).padStart(6)}%  ${String(a.med).padStart(6)} giây  ${String(b.med).padStart(6)} giây  ${reg}`
  );
}
