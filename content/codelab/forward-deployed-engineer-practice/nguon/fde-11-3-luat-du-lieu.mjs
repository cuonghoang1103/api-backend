/** FDE 11.3 — hạn chót: giờ thì đếm giờ, ngày làm việc thì bỏ cuối tuần và ngày nghỉ. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-11-3-luat-du-lieu', '11.3 Two kinds of days', [
  bai({
    ten: 'Until when must we answer?', kho: 'MEDIUM', phut: 14, ham: 'answerBy', kieu: '(int weekday, int workingDays, int[] holidays) -> int', kn: ['simulation', 'modulo'],
    en: '<p>A request arrives today, day 0. <code>weekday</code> says which day of the week that is: 0 is Monday, 6 is Sunday. You must answer within <code>workingDays</code> <strong>working</strong> days, counted from tomorrow. Saturdays, Sundays and the days in <code>holidays</code> (days from today, 1 is tomorrow) do not count. Return on which day (counted from today) the last working day falls.</p>',
    vi: '<p>Một yêu cầu tới hôm nay, ngày 0. <code>weekday</code> cho biết hôm nay là thứ mấy: 0 là thứ Hai, 6 là Chủ nhật. Bạn phải trả lời trong <code>workingDays</code> ngày <strong>làm việc</strong>, tính từ ngày mai. Thứ Bảy, Chủ nhật và những ngày trong <code>holidays</code> (đếm từ hôm nay, 1 là ngày mai) không tính. Trả về ngày làm việc cuối cùng rơi vào ngày thứ mấy kể từ hôm nay.</p>',
    yc: [['<code>workingDays</code> is at least 1.', '<code>workingDays</code> ít nhất là 1.'], ['A holiday may fall on a weekend, and may be listed twice.', 'Ngày nghỉ có thể rơi vào cuối tuần, và có thể bị ghi hai lần.']],
    goiY: [['Walk day by day and count only the days that are worked.', 'Đi từng ngày một, chỉ đếm ngày có làm việc.'], ['The weekday of day <em>d</em> is <code>(weekday + d) % 7</code>.', 'Ngày thứ <em>d</em> rơi vào thứ <code>(weekday + d) % 7</code>.']],
    loi: [['Adding the holidays to the end. If one of them is a Sunday, it is counted twice.', 'Cộng số ngày nghỉ vào cuối. Có ngày nghỉ rơi vào Chủ nhật thì bị tính hai lần.'], ['Using this function for "72 hours". Hours run through the weekend and through Tet.', 'Dùng hàm này cho "72 giờ". Giờ thì chạy qua cả cuối tuần lẫn ngày Tết.']],
    gt: ['<p>In a text of law look first at the unit: hours, days or working days. With Tet in between, two working days can last twelve days, and 72 hours are still three.</p>', '<p>Đọc luật thì nhìn đơn vị trước: giờ, ngày, hay ngày làm việc. Có Tết ở giữa thì hai ngày làm việc có khi kéo thành mười hai ngày, còn 72 giờ vẫn là ba ngày.</p>'],
    tns: [tn('working day', 'ngày làm việc')],
    dau: "/** Returns the day (from today) on which the last working day falls */\nfunction answerBy(weekday, workingDays, holidays) {\n  // Write your solution here\n  return 0;\n}\n",
    giai: "function answerBy(weekday, workingDays, holidays) {\n  const off = new Set(holidays);\n  let day = 0;\n  let left = workingDays;\n  while (left > 0) {\n    day++;\n    const weekend = (weekday + day) % 7 >= 5;\n    if (!weekend && !off.has(day)) left--;\n  }\n  return day;\n}\n",
    cases: [{ args: [0, 2, []] }, { args: [3, 2, []] }, { args: [2, 2, [1, 2, 3, 4, 5, 6, 7, 8]] }, { args: [4, 1, [1, 2, 3, 3]], an: true }, { args: [6, 5, []], an: true }, { args: [5, 1, [2]], an: true }],
  }),
]);
