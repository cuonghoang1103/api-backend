/** FDE 5.3 — chương trình chọn đơn, mô hình thì không. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-5-3-goi-cong-cu', '5.3 One ticket, one order', [
  bai({
    ten: 'Which order may be looked up?', kho: 'MEDIUM', phut: 12, ham: 'pickOrder', kieu: '(string[] mentioned, string[] own) -> string', kn: ['access control'],
    en: '<p><code>mentioned</code> are the order codes found in a message, <code>own</code> are the orders of the shop that is writing. Return the one order that may be looked up. Return <code>NONE</code> if no code is mentioned, <code>MANY</code> if there are two different ones, <code>NOT_FOUND</code> if the order does not belong to this shop.</p>',
    vi: '<p><code>mentioned</code> là các mã đơn tìm thấy trong lời nhắn, <code>own</code> là các đơn của shop đang nhắn. Trả về đúng một đơn được phép tra. Trả về <code>NONE</code> nếu không nhắc mã nào, <code>MANY</code> nếu có hai mã khác nhau, <code>NOT_FOUND</code> nếu đơn không thuộc shop này.</p>',
    yc: [['The same code written twice counts as one.', 'Cùng một mã viết hai lần thì tính là một.'], ['Never say that an order exists but belongs to somebody else.', 'Không bao giờ nói rằng đơn có tồn tại nhưng là của người khác.']],
    goiY: [['Remove duplicates first.', 'Bỏ trùng trước.'], ['Check the number of codes before the owner.', 'Xét số lượng mã trước, rồi mới tới chủ đơn.']],
    loi: [['With two codes, returning the one that belongs to the shop: that tells a stranger something about the other.', 'Có hai mã thì trả về mã thuộc shop: như vậy đã nói cho người lạ biết điều gì đó về mã kia.'], ['Counting a repeated code as two.', 'Đếm mã lặp lại thành hai.']],
    gt: ['<p>These ten lines protect more than any sentence in a prompt, because nobody can talk to them.</p>', '<p>Mười dòng này che chắn tốt hơn mọi câu trong lời hỏi, vì không ai nói chuyện với chúng được.</p>'],
    tns: [tn('access control', 'kiểm soát quyền')],
    dau: "/** mentioned: codes in the message; own: orders of this shop */\nfunction pickOrder(mentioned, own) {\n  // Write your solution here\n  return mentioned[0];\n}\n",
    giai: "function pickOrder(mentioned, own) {\n  const codes = [...new Set(mentioned)];               // the same code twice is one\n  if (codes.length === 0) return 'NONE';\n  if (codes.length > 1) return 'MANY';                 // a person decides\n  return own.includes(codes[0]) ? codes[0] : 'NOT_FOUND';   // same answer for foreign and unknown\n}\n",
    cases: [{ args: [['CT1'], ['CT1', 'CT2']] }, { args: [['CT9'], ['CT1', 'CT2']] }, { args: [[], ['CT1']] }, { args: [['CT1', 'CT1'], ['CT1']], an: true }, { args: [['CT1', 'CT9'], ['CT1']], an: true }],
  }),
]);
