/** FDE 5.2 — không tin câu trả lời của mô hình. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-5-2-dau-ra-co-cau-truc', '5.2 Do not trust the answer', [
  bai({
    ten: 'Accept only labels from the table', kho: 'EASY', phut: 10, ham: 'acceptLabel', kieu: '(string answer, string[] table) -> string', kn: ['validation'],
    en: '<p>A model answered with <code>answer</code>. Sometimes there are spaces around it or small letters. Return the label exactly as it stands in <code>table</code>. If it is not in the table, return <code>KHONG_RO</code> (unclear), so that a person looks at the ticket.</p>',
    vi: '<p>Mô hình trả lời <code>answer</code>. Có khi thừa dấu cách hai đầu, có khi viết chữ thường. Trả về nhãn đúng như trong <code>table</code>. Không có trong bảng thì trả về <code>KHONG_RO</code>, để có người xem phiếu đó.</p>',
    yc: [['Only spaces at both ends and upper/lower case are forgiven.', 'Chỉ bỏ qua dấu cách hai đầu và chữ hoa, chữ thường.'], ['Never return something that is not in the table, except <code>KHONG_RO</code>.', 'Không bao giờ trả về thứ ngoài bảng, trừ <code>KHONG_RO</code>.']],
    goiY: [['Trim, then compare in upper case.', 'Cắt dấu cách, rồi so bằng chữ hoa.'], ['Return the entry of the table, not the answer.', 'Trả về phần tử của bảng, không phải câu trả lời.']],
    loi: [['Accepting an answer that merely contains a label: "not COD" would become COD.', 'Nhận câu trả lời chỉ vì có chứa nhãn: "not COD" sẽ thành COD.'], ['Falling back to the first label of the table.', 'Không khớp thì lấy đại nhãn đầu bảng.']],
    gt: ['<p>Forgive the form, never the content. An unclear ticket costs a glance, a wrong label sends a wrong reply.</p>', '<p>Bỏ qua cho hình thức, đừng bỏ qua cho nội dung. Phiếu không rõ thì tốn một cái liếc, nhãn sai thì gửi đi một câu trả lời sai.</p>'],
    tns: [tn('validate', 'kiểm hợp lệ')],
    dau: "/** answer: what the model wrote; table: allowed labels (upper case) */\nfunction acceptLabel(answer, table) {\n  // Write your solution here\n  return answer;\n}\n",
    giai: "function acceptLabel(answer, table) {\n  const clean = answer.trim().toUpperCase();     // forgive the form\n  for (const label of table) {\n    if (label === clean) return label;           // exact match only\n  }\n  return 'KHONG_RO';                             // a person will look at it\n}\n",
    cases: [{ args: [' cod ', ['DON_O_DAU', 'COD', 'KHAC']] }, { args: ['DON_O_DAU', ['DON_O_DAU', 'COD']] }, { args: ['ANGRY', ['DON_O_DAU', 'COD']] }, { args: ['not COD', ['COD']], an: true }, { args: ['', ['COD']], an: true }],
  }),
]);
