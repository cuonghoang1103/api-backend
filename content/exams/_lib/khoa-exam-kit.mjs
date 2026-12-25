/**
 * Khuôn đề thi chung cho khoá Courses, dữ liệu thuần (25/12/2026): PT = trắc nghiệm + lập trình, FE = trắc nghiệm, PE = lập trình nộp .zip.
 * Câu trắc nghiệm { en, vi, pa: [[en, vi] đúng trước…], so_dung, gtEn, gtVi }; câu lập trình { cho, viet, chay, giai, ket_qua, rubric, sai, dung }.
 * Mốc trong mã dùng dấu chú thích của ngôn ngữ (# hoặc //) để scripts/exam-check.mjs ghép và chạy được lời giải.
 */
import { B, EX, rubric, xep } from './api-design-exam-kit.mjs';

const gon = (s) => String(s).replace(/^\n+/, '').replace(/\s+$/, '');
const mcq = (q) => ({
  kind: 'MCQ', points: 1, prompt: B(q.en, q.vi), options: q.pa.map(([a, b]) => ({ text: B(a, b) })),
  correctIndexes: Array.from({ length: q.so_dung ?? 1 }, (_, i) => i), explanation: EX(`<p>${q.gtEn}</p>`, `<p>${q.gtVi}</p>`),
});
function lapTrinh(q, ngon) {
  const c = ['python', 'bash'].includes(ngon) ? '#' : '//'; const CHO = `${c} ── ĐỀ CHO SẴN — KHÔNG SỬA ──`; const VIET = `${c} ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ──`;
  return { kind: 'CODE', points: q.points, prompt: B(q.en, q.vi), language: ngon, starterCode: [CHO, gon(q.cho), '', VIET, gon(q.viet), '', CHO, gon(q.chay), ''].join('\n'), expectedOutput: q.ket_qua, sampleSolution: `${gon(q.giai)}\n`, rubric: rubric(q.rubric) };
}
const HUONG_DAN = {
  PT: (d) => EX(`<p><b>Progress Test.</b> ${d.cau.length} multiple-choice questions, graded automatically, and ${d.lap_trinh.length} coding questions written in the exam room (${d.may[0]}). Keep the given blocks and write between them; the output must match line by line. You need 5.0 out of 10. When the time ends, your answers are submitted.</p>`,
    `<p><b>Kiểm tra tiến độ.</b> ${d.cau.length} câu trắc nghiệm chấm tự động và ${d.lap_trinh.length} câu lập trình viết ngay trong phòng thi (${d.may[1]}). Giữ nguyên các khối cho sẵn, viết vào giữa; output phải khớp từng dòng. Đạt từ 5,0 trên 10. Hết giờ hệ thống tự nộp.</p>`),
  FE: (d) => EX(`<p><b>Final Exam.</b> ${d.cau.length} multiple-choice questions in 60 minutes, one point each. You need 5.0 out of 10. Read the whole situation before the options. You can mark a question and come back to it; after you submit, every question shows its explanation.</p>`,
    `<p><b>Thi cuối khoá.</b> ${d.cau.length} câu trắc nghiệm trong 60 phút, mỗi câu một điểm. Đạt từ 5,0 trên 10. Đọc hết tình huống rồi mới đọc phương án. Có thể đánh dấu câu để quay lại; nộp bài xong, câu nào cũng có lời giải thích.</p>`),
  PE: (d) => EX(`<p><b>How to take this exam.</b></p><ol><li>Create five files <code>Q1${d.duoi}</code> to <code>Q5${d.duoi}</code>. Copy the starter of each question and write only between the given blocks.</li><li>${d.may[0]}, no network.</li><li>Run <code>${d.lenh}</code>. The output must match the expected output line by line.</li><li>Zip the five files and upload the .zip.</li></ol><p>You have 240 minutes; three complete questions are enough to pass, so read all five first and begin with the one you know best.</p><p>2 points per question, 5.0 out of 10 to pass. A question whose output differs can still earn points for the parts that are right. Code that prints the expected text without computing it earns nothing.</p>`,
    `<p><b>Cách làm bài.</b></p><ol><li>Tạo năm tệp <code>Q1${d.duoi}</code> tới <code>Q5${d.duoi}</code>. Chép mã khởi đầu của từng câu, chỉ viết vào giữa các khối cho sẵn.</li><li>${d.may[1]}, không gọi mạng.</li><li>Chạy <code>${d.lenh}</code>. Output phải khớp kết quả mong đợi từng dòng.</li><li>Nén năm tệp thành một .zip rồi tải lên.</li></ol><p>Bạn có 240 phút; làm trọn ba câu là đủ đạt, nên đọc cả năm câu trước rồi bắt đầu từ câu mình chắc nhất.</p><p>Mỗi câu 2 điểm, đạt từ 5,0 trên 10. Câu có output lệch vẫn được điểm cho phần làm đúng. Code in sẵn chữ mong đợi mà không tính toán thì không được điểm.</p>`),
};
export function khoaExam(d) {
  const pe = d.loai === 'PE'; const cau = [...d.cau.map(mcq), ...d.lap_trinh.map((q) => lapTrinh(q, d.ngon))];
  return { course: { slug: d.slug }, exams: [{
    kind: pe ? 'PE' : 'FE', ...(pe && { peType: 'CODE' }), code: d.ma, source: 'SAMPLE', sortOrder: d.thuTu, title: B(d.tenEn, d.tenVi), description: B(d.moTaEn, d.moTaVi),
    durationMinutes: { PT: 120, FE: 60, PE: 240 }[d.loai], totalPoints: 10, passMark: 5, shuffleQuestions: d.loai === 'FE', shuffleOptions: false, isPublished: true,
    instructions: HUONG_DAN[d.loai](d), questions: d.cau.length ? xep(cau) : cau,
  }] };
}
