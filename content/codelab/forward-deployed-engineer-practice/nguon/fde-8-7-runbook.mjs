/** FDE 8.7 — khôi phục từ bản nào, mất bao nhiêu. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-8-7-runbook', '8.7 Back from a backup', [
  bai({
    ten: 'Which backup, and what is lost?', kho: 'EASY', phut: 12, ham: 'chooseBackup', kieu: '(int[] times, int[] usable, int[] answers, int broken) -> int[]', kn: ['recovery point'],
    en: '<p><code>times[i]</code> is the minute in which backup <em>i</em> was made, <code>usable[i]</code> is 1 if it can still be opened. <code>answers</code> are the minutes in which somebody answered a ticket. At minute <code>broken</code> the database is damaged. Return <code>[time of the newest usable backup made before broken, number of answers lost]</code>, or an empty list if there is no such backup.</p>',
    vi: '<p><code>times[i]</code> là phút mà bản sao thứ <em>i</em> được tạo, <code>usable[i]</code> là 1 nếu còn mở được. <code>answers</code> là những phút có người trả lời phiếu. Tới phút <code>broken</code> thì CSDL hỏng. Trả về <code>[giờ của bản mới nhất còn dùng được, tạo trước broken; số câu trả lời bị mất]</code>, hoặc danh sách rỗng nếu không có bản nào.</p>',
    yc: [['Lost: every answer after the backup and not later than <code>broken</code>.', 'Bị mất: mọi câu trả lời sau lúc sao lưu và không muộn hơn <code>broken</code>.'], ['The backups are in no particular order.', 'Các bản sao không theo thứ tự nào.']],
    goiY: [['First find the time, then count the answers.', 'Tìm giờ trước, rồi mới đếm câu trả lời.'], ['A backup made in the very minute of the damage may already contain it. Do not take it.', 'Bản sao tạo đúng phút bị hỏng có thể đã mang theo chỗ hỏng. Đừng lấy.']],
    loi: [['Taking the newest backup without asking whether it opens.', 'Lấy bản mới nhất mà không hỏi nó có mở được không.'], ['Taking a backup that was made after the damage: it is a perfect copy of the broken file.', 'Lấy bản được tạo sau khi hỏng: nó là bản sao hoàn hảo của một tệp hỏng.']],
    gt: ['<p>The second number is what Hanh wants to hear. "Restored" is only half of the message.</p>', '<p>Con số thứ hai mới là điều chị Hạnh cần nghe. "Khôi phục rồi" chỉ là nửa câu.</p>'],
    tns: [tn('recovery point', 'khôi phục về được tới lúc nào')],
    dau: "/** Returns [time of the backup, answers lost] or [] */\nfunction chooseBackup(times, usable, answers, broken) {\n  // Write your solution here\n  return [0, 0];\n}\n",
    giai: "function chooseBackup(times, usable, answers, broken) {\n  let best = -1;\n  for (let i = 0; i < times.length; i++) {\n    if (usable[i] === 1 && times[i] < broken && times[i] > best) best = times[i];\n  }\n  if (best < 0) return [];\n  const lost = answers.filter((a) => a > best && a <= broken).length;\n  return [best, lost];\n}\n",
    cases: [{ args: [[720, 1080, 360], [1, 1, 1], [700, 730, 900, 1090], 1000] }, { args: [[720, 1080], [1, 0], [800, 1100], 1200] }, { args: [[720], [0], [800], 900] }, { args: [[500, 900], [1, 1], [500, 501, 899], 900], an: true }, { args: [[], [], [1], 5], an: true }, { args: [[100, 50], [1, 1], [], 200], an: true }],
  }),
]);
