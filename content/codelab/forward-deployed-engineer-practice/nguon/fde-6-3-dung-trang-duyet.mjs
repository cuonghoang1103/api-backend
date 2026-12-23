/** FDE 6.3 — hai người một phiếu; nháp đã cũ. */
import { kq, kqAn, mod, pg, tn } from './_chung.mjs';

const PHIEU = {
  tenCsdl: 'duyet-mini',
  csdl: `CREATE TABLE tickets (id int PRIMARY KEY, state text, held_by text, held_until timestamp, drafted_at timestamp);
CREATE TABLE scans (ticket_id int, event text, at timestamp);
INSERT INTO tickets VALUES
 (6044, 'waiting', NULL, NULL, '2026-11-24 09:56'), (6048, 'waiting', 'Phuc', '2026-11-24 10:41', '2026-11-24 10:28'),
 (6052, 'waiting', 'Linh', '2026-11-24 10:36', '2026-11-24 10:35'), (6054, 'done', 'Linh', '2026-11-24 10:50', '2026-11-24 10:39');
INSERT INTO scans VALUES (6044, 'DELIVERED', '2026-11-23 18:30'), (6048, 'ARRIVED_DEPOT', '2026-11-23 21:49'), (6048, 'OUT_FOR_DELIVERY', '2026-11-24 10:33'), (6052, 'ARRIVED_DEPOT', '2026-11-23 18:32');`,
  ld: {
    en: '<p><b>Tables</b> <code>tickets(id, state, held_by, held_until, drafted_at)</code> · <code>scans(ticket_id, event, at)</code>. It is <code>2026-11-24 10:40</code>.</p>',
    vi: '<p><b>Các bảng</b> <code>tickets(id, state, held_by, held_until, drafted_at)</code> · <code>scans(ticket_id, event, at)</code>. Bây giờ là <code>2026-11-24 10:40</code>.</p>',
  },
};
export default mod('fde-6-3-dung-trang-duyet', '6.3 Two people, one ticket', [
  pg({
    ...PHIEU, t: 'Take a ticket, but only if it is free', k: 'MEDIUM', p: 12, kn: ['conditional UPDATE'], tag: ['locking', 'update'],
    en: '<p>Hanh wants to open ticket <strong>6052</strong>. In <strong>one</strong> statement give it to her until <code>2026-11-24 10:43</code> and return <code>id, held_by</code>. It is free if it is <code>waiting</code> and nobody holds it, Hanh herself holds it, or the time of the other person has run out (before <code>10:40</code>).</p>',
    vi: '<p>Chị Hạnh muốn mở phiếu <strong>6052</strong>. Trong <strong>một</strong> câu, giao phiếu cho chị (<code>Hanh</code>) tới <code>2026-11-24 10:43</code> và trả về <code>id, held_by</code>. Phiếu rảnh khi đang <code>waiting</code> và chưa ai giữ, hoặc chính Hanh đang giữ, hoặc người kia đã hết giờ (trước <code>10:40</code>).</p>',
    yc: [['If the ticket is not free, no row comes back.', 'Phiếu không rảnh thì không trả về dòng nào.'], ['Tickets that are <code>done</code> are never given out.', 'Phiếu đã <code>done</code> thì không bao giờ giao nữa.']],
    giai: `UPDATE tickets
SET held_by = 'Hanh', held_until = '2026-11-24 10:43'
WHERE id = 6052
  AND state = 'waiting'
  AND (held_by IS NULL OR held_by = 'Hanh' OR held_until < '2026-11-24 10:40')   -- the condition IS the lock
RETURNING id, held_by;`,
    kiem: [kq(['Linh’s time has run out', 'Linh đã hết giờ giữ']), kqAn(['Nobody holds it', 'Chưa ai giữ'], 'UPDATE tickets SET held_by = NULL, held_until = NULL WHERE id = 6052'), kqAn(['Linh still holds it', 'Linh vẫn còn giữ'], "UPDATE tickets SET held_until = '2026-11-24 10:42' WHERE id = 6052", { choPhepRong: true }), kqAn(['Already sent', 'Đã gửi rồi'], "UPDATE tickets SET state = 'done' WHERE id = 6052", { choPhepRong: true })],
    sai: ["UPDATE tickets SET held_by = 'Hanh', held_until = '2026-11-24 10:43' WHERE id = 6052 RETURNING id, held_by", "UPDATE tickets SET held_by = 'Hanh', held_until = '2026-11-24 10:43' WHERE id = 6052 AND held_by IS NULL RETURNING id, held_by"],
    gy: [['Put all conditions into the WHERE of the UPDATE.', 'Đưa mọi điều kiện vào WHERE của UPDATE.'], ['Three ways to be free, connected with OR, in brackets.', 'Ba cách để rảnh, nối bằng OR, đặt trong ngoặc.']],
    lhg: [['Reading first, then writing: between the two somebody else takes the ticket.', 'Đọc trước rồi mới ghi: giữa hai bước, người khác lấy mất phiếu.'], ['No time limit: a ticket whose agent went home stays locked for ever.', 'Không có hạn: người giữ về nhà rồi thì phiếu bị khoá mãi.']],
    gt: ['<p>The number of rows is the answer. One row: it is yours. No row: somebody was faster, and the page says who.</p>', '<p>Số dòng chính là câu trả lời. Một dòng: phiếu là của bạn. Không dòng nào: có người nhanh hơn, và trang web nói đó là ai.</p>'],
    tn: [tn('lock with expiry', 'giữ có hạn')],
  }),
  pg({
    ...PHIEU, t: 'Which drafts are out of date?', k: 'EASY', p: 10, kn: ['EXISTS'], tag: ['freshness', 'exists'],
    en: '<p>A draft is out of date if there is a scan <strong>after</strong> it was written. Return the <code>id</code> of all <code>waiting</code> tickets with an outdated draft, ordered by <code>id</code>.</p>',
    vi: '<p>Câu nháp đã cũ nếu có lượt quét <strong>sau</strong> lúc nó được soạn. Trả về <code>id</code> của mọi phiếu <code>waiting</code> có câu nháp đã cũ, sắp theo <code>id</code>.</p>',
    yc: [['Each ticket appears once, however many scans came later.', 'Mỗi phiếu hiện một lần, dù có bao nhiêu lượt quét tới sau.']],
    giai: `SELECT t.id
FROM tickets t
WHERE t.state = 'waiting'
  AND EXISTS (SELECT 1 FROM scans s WHERE s.ticket_id = t.id AND s.at > t.drafted_at)   -- something happened since
ORDER BY t.id;`,
    kiem: [kq(['One draft is old', 'Một câu nháp đã cũ'], { thuTu: true }), kqAn(['Two later scans', 'Hai lượt quét tới sau'], "INSERT INTO scans VALUES (6048, 'DELIVERED', '2026-11-24 10:39'), (6044, 'FAILED', '2026-11-24 10:00')", { thuTu: true }), kqAn(['A sent ticket gets a new scan', 'Phiếu đã gửi có lượt quét mới'], "INSERT INTO scans VALUES (6054, 'DELIVERED', '2026-11-24 12:06')", { thuTu: true })],
    sai: ['SELECT t.id FROM tickets t JOIN scans s ON s.ticket_id = t.id WHERE s.at > t.drafted_at ORDER BY t.id', 'SELECT DISTINCT t.id FROM tickets t JOIN scans s ON s.ticket_id = t.id ORDER BY t.id'],
    gy: [['EXISTS answers yes or no and never multiplies rows.', 'EXISTS trả lời có hay không, và không bao giờ nhân dòng.'], ['Compare s.at with t.drafted_at.', 'So s.at với t.drafted_at.']],
    lhg: [['A JOIN lists a ticket once per scan.', 'JOIN thì mỗi lượt quét ra một dòng.'], ['Forgetting the state: sent tickets come back.', 'Quên trạng thái: phiếu đã gửi hiện lại.']],
    gt: ['<p>The sentence was true when it was written. This query finds the moment in which it stopped being true.</p>', '<p>Câu đó đúng vào lúc nó được viết. Truy vấn này tìm ra lúc nó thôi đúng.</p>'],
    tn: [tn('out of date', 'đã cũ')],
  }),
]);
