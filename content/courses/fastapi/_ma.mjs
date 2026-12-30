/**
 * fastapi/_ma.mjs: mã dùng lại qua nhiều bài. Nguồn là tệp thật trong _ma/ (soạn, ruff, chạy thử ngay trên tệp đó).
 * `bai` = bài đầu tiên cho người học xem tệp. Chú thích hai thứ tiếng viết ⟦EN|||VI⟧.
 */
import fs from 'node:fs';

/** Tệp đi sẵn trong gói tải về (Bài 0.1); người học không phải gõ. */
const SAN = ['fresh.py', 'world.py', 'ask.py', 'many.py', 'label.py', 'check_lab1.py', 'check_lab2.py', 'desk.py', 'check_lab3.py', 'pg.py', 'stock.py', 'check_lab4.py', 'login.py', 'check_lab5.py', 'check_lab6.py', 'listen.py', 'model.py', 'check_lab7.py', 'shelf.py', 'check_lab8.py', 'breaker.py', 'tour.py', 'check_lab9.py', 'serve.py', 'gate.py', 'check_lab11.py', 'house.py', 'check_lab12.py', 'load.py', 'gauges.py', 'slow.py', 'partner.py', 'check_lab13.py'];
const BAI = {
  'fresh.py': '0.1', 'world.py': '0.1', 'ask.py': '0.1', 'many.py': '1.6', 'label.py': '1.7', 'check_lab1.py': '1.7', 'check_lab2.py': '2.5', 'desk.py': '3.2', 'check_lab3.py': '3.5', 'pg.py': '4.1', 'stock.py': '4.2', 'check_lab4.py': '4.6', 'login.py': '5.1', 'check_lab5.py': '5.6', 'check_lab6.py': '6.5', 'listen.py': '7.1', 'model.py': '7.3', 'check_lab7.py': '7.6', 'shelf.py': '8.6', 'check_lab8.py': '8.7', 'breaker.py': '9.1', 'tour.py': '9.5', 'check_lab9.py': '9.5', 'serve.py': '10.1', 'gate.py': '10.4', 'check_lab11.py': '11.3', 'house.py': '12.5', 'check_lab12.py': '12.5', 'load.py': '13.1', 'gauges.py': '13.2', 'slow.py': '13.4', 'partner.py': '13.4', 'check_lab13.py': '13.4',
};
export default Object.fromEntries(Object.entries(BAI).map(([ten, bai]) => [ten, { bai, san: SAN.includes(ten), ma: `\n${fs.readFileSync(new URL(`./_ma/${ten}`, import.meta.url), 'utf8')}` }]));
