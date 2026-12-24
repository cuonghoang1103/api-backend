/**
 * ai-agents/_ma.mjs: mã dùng lại qua nhiều bài. Nguồn là tệp thật trong _ma/ (soạn, ruff, chạy thử ngay trên tệp đó).
 * `bai` = bài đầu tiên cho người học xem tệp. Chú thích hai thứ tiếng viết ⟦EN|||VI⟧.
 */
import fs from 'node:fs';

/** Tệp đi sẵn trong gói tải về (Bài 0.3); người học không phải gõ. */
const SAN = ['world.py', 'tools.py', 'tasks.py', 'playback.py', 'mcp_night.py', 'claim.py', 'recorded.py', 'literal.py', 'bad_tools.py', 'check_tools.py', 'check_gate.py', 'tracing.py', 'check_desk.py', 'recipes.py'];
const BAI = {
  'world.py': '0.3', 'recorded.py': '0.3', 'literal.py': '2.6', 'bad_tools.py': '2.6', 'check_tools.py': '2.6', 'check_gate.py': '7.6', 'tracing.py': '8.3', 'check_desk.py': '4.6', 'recipes.py': '0.2', 'team.py': '5.2', 'bill.py': '9.1', 'tools.py': '0.3', 'playback.py': '0.3', 'turns.py': '1.1', 'wire.py': '1.1', 'claude.py': '1.1', 'gpt.py': '1.1', 'model.py': '1.1', 'loop.py': '1.1', 'agent.py': '1.3', 'careful.py': '1.6', 'doors.py': '6.1', 'gate.py': '6.2', 'sandbox.py': '6.3', 'night_limits.py': '6.4', 'attacks.py': '6.5', 'new_attacks.py': '6.7', 'later_doors.py': '6.7', 'journal.py': '11.1', 'durable.py': '11.1', 'plug.py': '11.1', 'postman.py': '11.2', 'overnight.py': '11.3', 'outgoing.py': '6.6', 'form.py': '6.1', 'choices.py': '6.6', 'mcp_night.py': '3.2', 'remote.py': '3.3', 'mcp_http.py': '3.5', 'pins.py': '3.6', 'tasks.py': '0.3', 'claim.py': '0.3',
};
export default Object.fromEntries(Object.entries(BAI).map(([ten, bai]) => [ten, { bai, san: SAN.includes(ten), ma: `\n${fs.readFileSync(new URL(`./_ma/${ten}`, import.meta.url), 'utf8')}` }]));
